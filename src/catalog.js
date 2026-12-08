/**
 * Engine catalog & cooldown introspection for the DSH settings / doctor surface.
 *
 * Reads the same `scripts/engines/catalog.json` and `cooldowns.json` that the
 * easy-websearch CLI uses, so the plugin can never disagree with `doctor` about
 * which engines exist, what they need, or why one is benched.
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createRequire } from "node:module";
import { redactSensitiveText } from "./runner.js";
import { stripLoneSurrogates, truncateCodePoints } from "./safe-text.js";

/** Engines whose providers honour the `--since` time window. */
export const SINCE_SUPPORTED_ENGINES = Object.freeze(new Set([
  "baidu",
  "bing",
  "bocha",
  "brave",
  "ddg",
  "exa",
  "googlecse",
  "keenable",
  "searxng",
  "serper",
  "serpapi",
  "so360",
  "sogouweb",
  "tavily",
  "you",
  "yandex",
  "zhihu",
]));

/** Curated engine groupings for the domain-search picker. */
export const DOMAIN_CATEGORIES = Object.freeze({
  code: { label: "Code & Repositories", engines: "github,gitee,deepwiki" },
  docs: { label: "Technical Docs", engines: "context7,deepwiki,stackexchange,wikipedia" },
  academic: { label: "Academic Papers", engines: "arxiv,openalex,crossref,semanticscholar,pubmed" },
  news: { label: "News & Current Events", engines: "bingnews,ddg,bing" },
  cn_dev: { label: "Chinese Dev Community", engines: "juejin,csdn,baidu,sogouweb" },
  ai_ml: { label: "AI & ML", engines: "huggingface,arxiv,github,hn" },
  qa: { label: "Developer Q&A", engines: "stackexchange,hn,wikipedia" },
});

const CATALOG_SPECIFIER = "easy-websearch/scripts/engines/catalog.json";
const TIER_ORDER = Object.freeze([
  "always",
  "vertical",
  "keyed",
  "self-hosted",
  "opt-in",
  "local-cli",
]);
const TIER_RANK = Object.freeze(Object.fromEntries(
  TIER_ORDER.map((tier, index) => [tier, index]),
));

/** Cache base shared with `easy-websearch/scripts/state.mjs`. */
function cacheBase(env) {
  if (env?.XDG_CACHE_HOME) return env.XDG_CACHE_HOME;
  try {
    const home = os.homedir();
    if (home) return path.join(home, ".cache");
  } catch { /* minimal container with no HOME */ }
  return path.join(os.tmpdir(), "easy-websearch-cache");
}

/** Absolute path of easy-websearch's per-engine cooldown state file. */
export function cooldownFilePath(env = process.env) {
  return path.join(cacheBase(env), "easy-websearch", "cooldowns.json");
}

/** Read cooldown state without ever throwing on a missing or corrupt file. */
export function readCooldownState(filePath = cooldownFilePath()) {
  try {
    const raw = fs.readFileSync(filePath, "utf8").replace(/^\uFEFF/, "");
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

function writeJsonFile(filePath, value) {
  try {
    fs.mkdirSync(path.dirname(filePath), { recursive: true });
    fs.writeFileSync(filePath, JSON.stringify(value), "utf8");
    return true;
  } catch {
    return false;
  }
}

function removeFile(filePath) {
  try {
    fs.rmSync(filePath, { force: true });
    return true;
  } catch {
    return false;
  }
}

/**
 * Clear all cooldowns, or only one engine's bench. Returns the names removed
 * and how many entries remain.
 */
export function clearCooldowns({ engine = "", filePath = cooldownFilePath() } = {}) {
  const target = typeof engine === "string" ? engine.trim() : "";
  const prev = readCooldownState(filePath);

  if (!target) {
    const cleared = Object.keys(prev);
    if (!removeFile(filePath)) writeJsonFile(filePath, {});
    return { cleared, remaining: 0 };
  }

  if (!Object.prototype.hasOwnProperty.call(prev, target)) {
    return { cleared: [], remaining: Object.keys(prev).length };
  }

  delete prev[target];
  const remaining = Object.keys(prev).length;
  if (remaining === 0) {
    if (!removeFile(filePath)) writeJsonFile(filePath, {});
  } else {
    writeJsonFile(filePath, prev);
  }
  return { cleared: [target], remaining };
}

/** Load the engine catalog from the installed easy-websearch package. */
function readEngineCatalog() {
  try {
    const require = createRequire(import.meta.url);
    const catalogPath = require.resolve(CATALOG_SPECIFIER);
    const parsed = JSON.parse(fs.readFileSync(catalogPath, "utf8").replace(/^\uFEFF/, ""));
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

/**
 * Mirror `engineTier()` from `easy-websearch/scripts/engines/registry.mjs`.
 * An empty catalog row is a bare baseline function and therefore always on.
 */
function engineTier(meta) {
  if (Object.keys(meta).length === 0) return "always";
  if (meta.backup) return "opt-in";
  if (meta.setup === "instance") return "self-hosted";
  if (meta.setup === "cli") return "local-cli";
  if (meta.key && (!meta.optionalKey || meta.keyedDefault)) return "keyed";
  if (meta.auto) return "vertical";
  return "always";
}

function envValue(env, name) {
  if (!env || typeof env !== "object" || !name) return "";
  const raw = env[name];
  return typeof raw === "string" ? raw.trim() : "";
}

function credentialConfigured(credentialStatus, name, key) {
  const items = credentialStatus && Array.isArray(credentialStatus.items)
    ? credentialStatus.items
    : [];
  if (!key) return false;
  return items.some((item) => Boolean(
    item
    && item.configured === true
    && (item.ref === key || item.id === name),
  ));
}

function cooldownInfo(state, name, now) {
  const idle = {
    cooling: false,
    cooldownRemainingSec: 0,
    cooldownKind: "",
    cooldownReason: "",
  };
  const entry = state[name];
  if (!entry || typeof entry !== "object") return idle;
  const until = Number(entry.until);
  if (!Number.isFinite(until) || until <= now) return idle;
  return {
    cooling: true,
    cooldownRemainingSec: Math.max(1, Math.ceil((until - now) / 1000)),
    cooldownKind: entry.kind ? String(entry.kind) : "unknown",
    cooldownReason: truncateCodePoints(
      stripLoneSurrogates(redactSensitiveText(entry.reason || "")),
      160,
    ),
  };
}

/**
 * Describe every engine in the catalog: tier, credential readiness, cooldown,
 * and whether it supports `--since`.
 */
export function listEngineCatalog({
  env = process.env,
  credentialStatus = null,
  cooldownFile = cooldownFilePath(),
  searxngBaseUrl = "",
} = {}) {
  const catalog = readEngineCatalog();
  const cooldownState = readCooldownState(cooldownFile);
  const now = Date.now();
  const engines = [];
  const configuredSearxng = typeof searxngBaseUrl === "string" && searxngBaseUrl.trim().length > 0;

  for (const [name, rawMeta] of Object.entries(catalog)) {
    const meta = rawMeta && typeof rawMeta === "object" && !Array.isArray(rawMeta)
      ? rawMeta
      : {};
    const tier = engineTier(meta);
    const key = typeof meta.key === "string" ? meta.key : "";
    const keyPool = `EASY_WEB_SEARCH_${name.toUpperCase()}_KEYS`;
    // Optional-key verticals and keyless backups stay usable without a key,
    // exactly like `isEngineAvailable()` in easy-websearch.
    const needsCredential = tier === "keyed" || tier === "self-hosted";
    const configured = needsCredential
      ? (name === "searxng" && configuredSearxng)
        || credentialConfigured(credentialStatus, name, key)
        || envValue(env, key) !== ""
        || envValue(env, keyPool) !== ""
      : true;
    const cooldown = cooldownInfo(cooldownState, name, now);

    engines.push({
      name,
      tier,
      configured,
      ready: configured && !cooldown.cooling && tier !== "local-cli",
      supportsSince: SINCE_SUPPORTED_ENGINES.has(name),
      ...cooldown,
      key,
      setup: typeof meta.setup === "string" ? meta.setup : "",
    });
  }

  engines.sort((a, b) => (
    (TIER_RANK[a.tier] ?? TIER_ORDER.length) - (TIER_RANK[b.tier] ?? TIER_ORDER.length)
    || a.name.localeCompare(b.name)
  ));

  return {
    total: engines.length,
    readyCount: engines.filter((engine) => engine.ready).length,
    coolingCount: engines.filter((engine) => engine.cooling).length,
    cooldownFile: String(cooldownFile || ""),
    engines,
  };
}
