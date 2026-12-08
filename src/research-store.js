/**
 * Persistent research page store for deep research / fetch results.
 *
 * Keeps fetched pages on disk under DSH's cache directory so a later research
 * turn can search what was already read instead of re-fetching the web. Text is
 * Unicode-sanitized and bounded before it touches the filesystem, URLs are
 * credential-redacted, and writes go through a temp file + rename so a crash
 * cannot leave a half-written `pages.json` behind.
 */
import fs from "node:fs";
import path from "node:path";
import { dshHomeDir } from "./restore.js";
import { stripLoneSurrogates, truncateCodePoints } from "./safe-text.js";
import { makeCodedError, redactSensitiveText } from "./runner.js";

const DEFAULT_TTL_DAYS = 7;
const DEFAULT_MAX_ENTRIES = 200;
const DEFAULT_MAX_CONTENT_CHARS = 24000;
const TITLE_MAX_CHARS = 300;
const QUERY_MAX_CHARS = 500;
const VIA_MAX_CHARS = 200;
const EXCERPT_CHARS = 360;
const DAY_MS = 86400000;
const CJK_RE = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/u;
const TOKEN_RE = /[\p{L}\p{N}]+/gu;

/** Default on-disk location: `<DSH_HOME>/cache/dsh-easysearch/pages.json`. */
export function defaultResearchStorePath(env = process.env) {
  return path.join(dshHomeDir(env), "cache", "dsh-easysearch", "pages.json");
}

function isHighSurrogate(code) {
  return code >= 0xd800 && code <= 0xdbff;
}

function isLowSurrogate(code) {
  return code >= 0xdc00 && code <= 0xdfff;
}

function cleanText(value, maxChars) {
  const text = stripLoneSurrogates(
    typeof value === "string" ? value : value == null ? "" : String(value),
  );
  return maxChars > 0 ? truncateCodePoints(text, maxChars) : text;
}

function cleanOneLine(value, maxChars) {
  return cleanText(value, maxChars).replace(/\s+/g, " ").trim();
}

function normalizeFetchedAt(value, fallback = Date.now()) {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? Math.trunc(n) : fallback;
}

/** Canonicalize a URL for dedupe while preserving path and query identity. */
function normalizeUrl(raw) {
  const text = String(raw ?? "").trim();
  if (!text) return "";
  try {
    const url = new URL(text);
    url.hash = "";
    url.protocol = url.protocol.toLowerCase();
    url.hostname = url.hostname.toLowerCase();
    if (
      (url.protocol === "http:" && url.port === "80")
      || (url.protocol === "https:" && url.port === "443")
    ) {
      url.port = "";
    }
    if (url.pathname.length > 1 && url.pathname.endsWith("/")) {
      url.pathname = url.pathname.replace(/\/+$/, "");
    }
    return url.toString();
  } catch {
    return text.toLowerCase();
  }
}

function normalizeDomain(domain) {
  const text = String(domain ?? "").trim().toLowerCase();
  if (!text) return "";
  let host = text;
  try {
    host = new URL(text.includes("://") ? text : `https://${text}`).hostname;
  } catch {
    host = text.split(/[/?#]/, 1)[0] || "";
  }
  return host.replace(/^\.+/, "").replace(/\.+$/, "");
}

function hostnameOf(url) {
  try {
    return new URL(url).hostname.toLowerCase();
  } catch {
    return "";
  }
}

function domainMatches(url, domain) {
  const host = hostnameOf(url);
  if (!host) return false;
  return host === domain || host.endsWith(`.${domain}`);
}

/**
 * Split a query into lowercase words plus CJK bigrams. Bigrams let a Chinese
 * query match text that only shares part of the phrase, while the whole run is
 * kept so exact phrases still score.
 */
function tokenizeQuery(query) {
  const text = String(query ?? "").toLowerCase();
  const tokens = new Set();
  for (const run of text.match(TOKEN_RE) || []) {
    if (CJK_RE.test(run)) {
      tokens.add(run);
      const chars = Array.from(run);
      if (chars.length > 2) {
        for (let i = 0; i + 1 < chars.length; i += 1) {
          tokens.add(chars[i] + chars[i + 1]);
        }
      }
    } else if (run.length >= 2) {
      tokens.add(run);
    }
  }
  if (tokens.size === 0) {
    const fallback = text.trim();
    if (fallback) tokens.add(fallback);
  }
  return [...tokens];
}

function scoreEntry(entry, tokens) {
  if (tokens.length === 0) return 0;
  const title = entry.title.toLowerCase();
  const url = entry.url.toLowerCase();
  const query = entry.query.toLowerCase();
  const content = entry.content.toLowerCase();
  let score = 0;
  for (const token of tokens) {
    if (title.includes(token)) score += 4;
    if (url.includes(token)) score += 2;
    if (query.includes(token)) score += 2;
    if (content.includes(token)) score += 1;
  }
  return score;
}

function buildExcerpt(entry, tokens) {
  const content = entry.content;
  if (!content) return "";
  const lower = content.toLowerCase();
  let first = -1;
  for (const token of tokens) {
    const at = lower.indexOf(token);
    if (at >= 0 && (first < 0 || at < first)) first = at;
  }
  if (first < 0) first = 0;

  let start = Math.max(0, first - Math.floor(EXCERPT_CHARS / 3));
  let end = Math.min(content.length, start + EXCERPT_CHARS);
  if (end - start < EXCERPT_CHARS) start = Math.max(0, end - EXCERPT_CHARS);
  // Never slice through a surrogate pair at either edge.
  if (start > 0 && isLowSurrogate(content.charCodeAt(start))) start += 1;
  if (end < content.length && isHighSurrogate(content.charCodeAt(end - 1))) end -= 1;
  if (end <= start) return "";

  return `${start > 0 ? "…" : ""}${content.slice(start, end)}${end < content.length ? "…" : ""}`;
}

/**
 * Create a lazily-loaded research page store backed by one JSON file.
 */
export function createResearchStore({
  filePath = defaultResearchStorePath(),
  ttlDays = DEFAULT_TTL_DAYS,
  maxEntries = DEFAULT_MAX_ENTRIES,
  maxContentChars = DEFAULT_MAX_CONTENT_CHARS,
} = {}) {
  const storePath = typeof filePath === "string" && filePath.trim()
    ? filePath
    : defaultResearchStorePath();
  const ttl = Number.isFinite(Number(ttlDays)) && Number(ttlDays) > 0
    ? Number(ttlDays)
    : DEFAULT_TTL_DAYS;
  const cap = Number.isFinite(Number(maxEntries)) && Number(maxEntries) > 0
    ? Math.trunc(Number(maxEntries))
    : DEFAULT_MAX_ENTRIES;
  const contentLimit = Number.isFinite(Number(maxContentChars)) && Number(maxContentChars) > 0
    ? Math.trunc(Number(maxContentChars))
    : DEFAULT_MAX_CONTENT_CHARS;

  const pages = new Map();
  let loaded = false;

  function prune(now = Date.now()) {
    const cutoff = now - ttl * DAY_MS;
    for (const [key, entry] of pages) {
      const fetchedAt = Number(entry?.fetchedAt);
      if (!Number.isFinite(fetchedAt) || fetchedAt < cutoff) pages.delete(key);
    }
  }

  function enforceCap() {
    if (pages.size <= cap) return;
    const oldestFirst = [...pages.values()]
      .sort((a, b) => (Number(a.fetchedAt) || 0) - (Number(b.fetchedAt) || 0));
    for (let i = 0; i < pages.size - cap; i += 1) {
      pages.delete(oldestFirst[i].url);
    }
  }

  function toObject() {
    const out = {};
    for (const [key, entry] of pages) out[key] = entry;
    return out;
  }

  function entryFrom(rawUrl, value) {
    if (!value || typeof value !== "object") return null;
    const url = normalizeUrl(redactSensitiveText(cleanText(rawUrl, 0)));
    if (!url) return null;
    const content = cleanText(value.content, contentLimit);
    if (!content.trim()) return null;
    return {
      url,
      title: cleanOneLine(value.title, TITLE_MAX_CHARS) || url,
      content,
      kind: cleanOneLine(value.kind, 40) || "fetch",
      query: cleanOneLine(value.query, QUERY_MAX_CHARS),
      via: cleanOneLine(value.via, VIA_MAX_CHARS),
      fetchedAt: normalizeFetchedAt(value.fetchedAt, 0),
    };
  }

  function load() {
    if (loaded) return;
    loaded = true;
    let parsed = null;
    try {
      parsed = JSON.parse(fs.readFileSync(storePath, "utf8").replace(/^\uFEFF/, ""));
    } catch {
      parsed = null;
    }
    const raw = parsed && typeof parsed === "object" && !Array.isArray(parsed)
      ? (parsed.pages && typeof parsed.pages === "object" && !Array.isArray(parsed.pages)
        ? parsed.pages
        : parsed)
      : {};
    for (const [key, value] of Object.entries(raw)) {
      const entry = entryFrom(
        value && typeof value.url === "string" && value.url ? value.url : key,
        value,
      );
      if (entry) pages.set(entry.url, entry);
    }
    prune(Date.now());
    enforceCap();
  }

  function persist() {
    prune(Date.now());
    enforceCap();
    const json = JSON.stringify(toObject());
    try {
      fs.mkdirSync(path.dirname(storePath), { recursive: true });
    } catch {
      return false;
    }
    const tmpPath = `${storePath}.${process.pid}.${Date.now()}.tmp`;
    try {
      fs.writeFileSync(tmpPath, json, "utf8");
      fs.renameSync(tmpPath, storePath);
      return true;
    } catch {
      try {
        fs.rmSync(tmpPath, { force: true });
      } catch { /* temp cleanup is best effort */ }
      try {
        fs.writeFileSync(storePath, json, "utf8");
        return true;
      } catch {
        return false;
      }
    }
  }

  function upsert({
    url,
    title = "",
    content,
    kind = "fetch",
    query = "",
    via = "",
    fetchedAt = Date.now(),
  } = {}) {
    const rawUrl = typeof url === "string" ? url.trim() : "";
    if (!rawUrl) {
      throw makeCodedError(
        "research store url must be a non-empty string",
        "RESEARCH_STORE_INVALID_URL",
      );
    }
    const rawContent = typeof content === "string" ? content : "";
    if (!rawContent.trim()) {
      throw makeCodedError(
        "research store content must be a non-empty string",
        "RESEARCH_STORE_INVALID_CONTENT",
      );
    }

    load();
    const normalized = normalizeUrl(redactSensitiveText(cleanText(rawUrl, 0)));
    if (!normalized) {
      throw makeCodedError(
        "research store url could not be normalized",
        "RESEARCH_STORE_INVALID_URL",
      );
    }

    const entry = {
      url: normalized,
      title: cleanOneLine(title, TITLE_MAX_CHARS) || normalized,
      content: cleanText(rawContent, contentLimit),
      kind: cleanOneLine(kind, 40) || "fetch",
      query: cleanOneLine(query, QUERY_MAX_CHARS),
      via: cleanOneLine(via, VIA_MAX_CHARS),
      fetchedAt: normalizeFetchedAt(fetchedAt, Date.now()),
    };
    // Map.set on an existing key replaces in place, so dedupe is by URL.
    pages.delete(entry.url);
    pages.set(entry.url, entry);
    persist();
    return { ...entry };
  }

  function search(query, { domain = "", limit = 5 } = {}) {
    load();
    prune(Date.now());

    const tokens = tokenizeQuery(query);
    const wantedDomain = normalizeDomain(domain);
    const max = Number.isFinite(Number(limit)) && Number(limit) >= 0
      ? Math.trunc(Number(limit))
      : 5;

    const scored = [];
    for (const entry of pages.values()) {
      if (wantedDomain && !domainMatches(entry.url, wantedDomain)) continue;
      const score = scoreEntry(entry, tokens);
      if (tokens.length > 0 && score === 0) continue;
      scored.push({ entry, score });
    }

    scored.sort((a, b) => (
      b.score - a.score
      || (b.entry.fetchedAt || 0) - (a.entry.fetchedAt || 0)
      || a.entry.url.localeCompare(b.entry.url)
    ));

    return {
      totalIndexed: pages.size,
      matches: scored.slice(0, max).map(({ entry, score }) => ({
        url: entry.url,
        title: entry.title,
        kind: entry.kind,
        via: entry.via,
        fetchedAt: entry.fetchedAt,
        score,
        excerpt: buildExcerpt(entry, tokens),
        contentPreview: truncateCodePoints(entry.content, 2000),
      })),
    };
  }

  function list({ domain = "", limit = 20 } = {}) {
    load();
    prune(Date.now());
    const wantedDomain = normalizeDomain(domain);
    const max = Number.isFinite(Number(limit)) && Number(limit) >= 0
      ? Math.trunc(Number(limit))
      : 20;
    const rows = [];
    for (const entry of pages.values()) {
      if (wantedDomain && !domainMatches(entry.url, wantedDomain)) continue;
      rows.push(entry);
    }
    rows.sort((a, b) => ((b.fetchedAt || 0) - (a.fetchedAt || 0)) || a.url.localeCompare(b.url));
    return {
      totalIndexed: pages.size,
      matches: rows.slice(0, max).map((entry) => ({
        url: entry.url,
        title: entry.title,
        kind: entry.kind,
        via: entry.via,
        fetchedAt: entry.fetchedAt,
        score: 0,
        excerpt: buildExcerpt(entry, []),
        contentPreview: truncateCodePoints(entry.content, 2000),
      })),
    };
  }

  function remove(rawUrl) {
    load();
    prune(Date.now());
    const normalized = normalizeUrl(redactSensitiveText(cleanText(rawUrl, 0)));
    if (!normalized) return { removed: false, url: "", remaining: pages.size };
    const existed = pages.delete(normalized);
    if (existed) persist();
    return { removed: existed, url: normalized, remaining: pages.size };
  }

  function stats() {
    load();
    prune(Date.now());

    let newestAt = null;
    let oldestAt = null;
    for (const entry of pages.values()) {
      const fetchedAt = Number(entry.fetchedAt);
      if (!Number.isFinite(fetchedAt)) continue;
      if (newestAt === null || fetchedAt > newestAt) newestAt = fetchedAt;
      if (oldestAt === null || fetchedAt < oldestAt) oldestAt = fetchedAt;
    }

    let bytes = 0;
    try {
      bytes = Buffer.byteLength(JSON.stringify(toObject()), "utf8");
    } catch {
      bytes = 0;
    }

    return {
      count: pages.size,
      bytes,
      maxEntries: cap,
      ttlDays: ttl,
      filePath: storePath,
      newestAt,
      oldestAt,
    };
  }

  function clear() {
    load();
    const cleared = pages.size;
    pages.clear();
    try {
      fs.rmSync(storePath, { force: true });
    } catch {
      try {
        fs.writeFileSync(storePath, "{}", "utf8");
      } catch { /* best effort */ }
    }
    return { cleared };
  }

  return { upsert, search, list, remove, stats, clear };
}
