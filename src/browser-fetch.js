/**
 * Local headless-browser fallback for `web_fetch`.
 *
 * Some sites render their body client-side, so a plain HTTP fetch returns an
 * empty shell. This module drives a locally installed Chrome/Edge in
 * `--dump-dom` mode, converts the dumped DOM into compact Markdown, and applies
 * the same SSRF / credential guards as the HTTP fetch path before a browser
 * process is ever spawned.
 *
 * Zero external dependencies: Node built-ins plus `./safe-text.js` only.
 */
import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { stripLoneSurrogates, truncateCodePoints } from "./safe-text.js";

const MAX_STDOUT_BYTES = 4 * 1024 * 1024;
const MAX_STDERR_CHARS = 2_000;
const DEFAULT_MAX_CHARS = 20_000;
const DEFAULT_TIMEOUT_SEC = 20;
const BROWSER_MISSING_REASON = "No local Chrome/Edge binary found";
const CUSTOM_BROWSER_MISSING_REASON = "Configured browserPath does not exist; skipping local browser fallback";

const BROWSER_ARGS = Object.freeze([
  "--headless=new",
  "--disable-gpu",
  "--no-first-run",
  "--no-default-browser-check",
  "--disable-extensions",
  "--virtual-time-budget=6000",
  "--dump-dom",
]);

const DARWIN_BROWSERS = Object.freeze([
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
  "/Applications/Chromium.app/Contents/MacOS/Chromium",
  "/Applications/Brave Browser.app/Contents/MacOS/Brave Browser",
]);

const LINUX_BROWSERS = Object.freeze([
  "/usr/bin/google-chrome",
  "/usr/bin/google-chrome-stable",
  "/usr/bin/chromium",
  "/usr/bin/chromium-browser",
  "/usr/bin/microsoft-edge",
  "/usr/bin/brave-browser",
  "/snap/bin/chromium",
]);

/** Read the first non-empty environment value, falling back to a case-insensitive lookup. */
function readEnvValue(env, ...names) {
  if (!env || typeof env !== "object") return "";
  for (const name of names) {
    const value = env[name];
    if (typeof value === "string" && value.trim()) return value.trim();
  }
  const lowered = new Map();
  for (const key of Object.keys(env)) {
    const value = env[key];
    if (typeof value === "string") lowered.set(key.toLowerCase(), value);
  }
  for (const name of names) {
    const value = lowered.get(name.toLowerCase());
    if (typeof value === "string" && value.trim()) return value.trim();
  }
  return "";
}

/** Chrome first, then Edge, matching the documented fallback preference. */
function windowsBrowserCandidates(env) {
  const programFiles = readEnvValue(env, "ProgramFiles") || "C:\\Program Files";
  const programFilesX86 = readEnvValue(env, "ProgramFiles(x86)") || "C:\\Program Files (x86)";
  const localAppData = readEnvValue(env, "LOCALAPPDATA");
  const specs = [
    [programFiles, "Google", "Chrome", "Application", "chrome.exe"],
    [programFilesX86, "Google", "Chrome", "Application", "chrome.exe"],
  ];
  if (localAppData) specs.push([localAppData, "Google", "Chrome", "Application", "chrome.exe"]);
  specs.push([programFilesX86, "Microsoft", "Edge", "Application", "msedge.exe"]);
  specs.push([programFiles, "Microsoft", "Edge", "Application", "msedge.exe"]);
  if (localAppData) specs.push([localAppData, "Microsoft", "Edge", "Application", "msedge.exe"]);

  const seen = new Set();
  const out = [];
  for (const parts of specs) {
    const candidate = path.win32.join(...parts);
    if (seen.has(candidate)) continue;
    seen.add(candidate);
    out.push(candidate);
  }
  return out;
}

/**
 * Locate a Chrome/Edge binary for the local browser fallback.
 *
 * An explicitly configured path is authoritative: when it is missing we never
 * silently fall back to another browser, because the user asked for that one.
 */
export function detectBrowserBinary(customPath = "", {
  platform = process.platform,
  env = process.env,
  existsSync = fs.existsSync,
} = {}) {
  const check = (target) => {
    try {
      return Boolean(existsSync(target));
    } catch {
      return false;
    }
  };

  const explicit = String(customPath ?? "").trim();
  if (explicit) {
    if (check(explicit)) {
      return { found: true, path: explicit, source: "custom", explicitMissing: false, reason: "" };
    }
    return {
      found: false,
      path: explicit,
      source: "custom",
      explicitMissing: true,
      reason: CUSTOM_BROWSER_MISSING_REASON,
    };
  }

  const os = String(platform || "").trim().toLowerCase();
  const candidates = os === "win32"
    ? windowsBrowserCandidates(env)
    : os === "darwin"
      ? DARWIN_BROWSERS
      : os === "linux"
        ? LINUX_BROWSERS
        : [];

  for (const candidate of candidates) {
    if (check(candidate)) {
      return { found: true, path: candidate, source: "auto", explicitMissing: false, reason: "" };
    }
  }
  return { found: false, path: "", source: "auto", explicitMissing: false, reason: BROWSER_MISSING_REASON };
}

/** Remove one invisible element (including unclosed variants) from the document. */
function stripInvisibleElement(html, tag) {
  const selfClosing = new RegExp(`<${tag}\\b[^>]*\\/\\s*>`, "gi");
  const paired = new RegExp(`<${tag}\\b[^>]*>[\\s\\S]*?<\\/${tag}\\s*>`, "gi");
  const unclosed = new RegExp(`<${tag}\\b[^>]*>[\\s\\S]*$`, "gi");
  const orphanClose = new RegExp(`<\\/${tag}\\s*>`, "gi");

  let out = html.replace(selfClosing, " ");
  for (let i = 0; i < 8; i += 1) {
    const next = out.replace(paired, " ");
    if (next === out) break;
    out = next;
  }
  out = out.replace(unclosed, " ");
  return out.replace(orphanClose, " ");
}

/**
 * Strip invisible bloat (scripts, styles, templates, noscript, inline SVG, comments)
 * so it never consumes the content budget.
 */
export function slimHtml(html) {
  let out = String(html ?? "");
  if (!out) return "";
  out = out.replace(/<!--[\s\S]*?-->/g, " ");
  out = out.replace(/<!--[\s\S]*$/, " ");
  for (const tag of ["script", "style", "template", "noscript", "svg"]) {
    out = stripInvisibleElement(out, tag);
  }
  return out;
}

const NAMED_ENTITIES = Object.freeze({
  amp: "&",
  lt: "<",
  gt: ">",
  quot: "\"",
  apos: "'",
  nbsp: " ",
  hellip: "…",
  mdash: "—",
  ndash: "–",
  lsquo: "‘",
  rsquo: "’",
  ldquo: "“",
  rdquo: "”",
  laquo: "«",
  raquo: "»",
  middot: "·",
  bull: "•",
  copy: "©",
  reg: "®",
  trade: "™",
  times: "×",
  divide: "÷",
  deg: "°",
  euro: "€",
  pound: "£",
  yen: "¥",
  cent: "¢",
});

/** Decode the common HTML entities in a single pass (so `&amp;lt;` stays `&lt;`). */
function decodeEntities(input) {
  const str = String(input ?? "");
  if (!str.includes("&")) return str;
  return str.replace(/&(#x[0-9a-f]+|#\d+|[a-z][a-z0-9]*);/gi, (match, body) => {
    if (body[0] === "#") {
      const hex = body[1] === "x" || body[1] === "X";
      const code = Number.parseInt(hex ? body.slice(2) : body.slice(1), hex ? 16 : 10);
      if (!Number.isInteger(code) || code <= 0 || code > 0x10ffff) return match;
      if (code >= 0xd800 && code <= 0xdfff) return match;
      try {
        return String.fromCodePoint(code);
      } catch {
        return match;
      }
    }
    const decoded = NAMED_ENTITIES[body.toLowerCase()];
    return decoded === undefined ? match : decoded;
  });
}

function stripTags(input) {
  return String(input ?? "").replace(/<[^>]*>/g, "");
}

/** Inline text for headings: no tags, no run of spaces. */
function plainText(input) {
  return stripTags(input).replace(/\s+/g, " ").trim();
}

/** Code block body: tags stripped, entities decoded, outer newlines trimmed. */
function codeText(input) {
  return decodeEntities(stripTags(input))
    .replace(/\r\n?/g, "\n")
    .replace(/^\n+/, "")
    .replace(/\n+$/, "");
}

const CODE_TOKEN_PREFIX = "\u0000EASYSEARCH_PRE_";
const CODE_TOKEN_SUFFIX = "\u0000";

/** Convert a dumped DOM into compact, readable Markdown. */
export function htmlToReadableMarkdown(html) {
  const slim = slimHtml(html);
  if (!slim.trim()) return "";

  const codeBlocks = [];
  let text = slim.replace(/<pre\b[^>]*>([\s\S]*?)<\/pre\s*>/gi, (_match, inner) => {
    const token = `${CODE_TOKEN_PREFIX}${codeBlocks.length}${CODE_TOKEN_SUFFIX}`;
    codeBlocks.push({ token, code: codeText(inner) });
    return `\n\n${token}\n\n`;
  });

  text = text.replace(/<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1\s*>/gi, (_match, level, inner) => {
    const title = plainText(inner);
    return title ? `\n\n${"#".repeat(Number(level))} ${title}\n\n` : "\n\n";
  });

  text = text.replace(/<li\b[^>]*>/gi, "\n- ");
  text = text.replace(/<\/li\s*>/gi, " ");
  text = text.replace(/<br\b[^>]*>/gi, "\n");
  text = text.replace(/<\/(?:p|div|tr)\s*>/gi, "\n");

  text = stripTags(text);
  text = decodeEntities(text);
  text = text.replace(/\r\n?/g, "\n");
  text = text
    .split("\n")
    .map((line) => line.replace(/[ \t\f\v]+/g, " ").trim())
    .join("\n");
  text = text.replace(/\n{3,}/g, "\n\n");

  for (const block of codeBlocks) {
    text = text.replace(block.token, `\`\`\`\n${block.code}\n\`\`\``);
  }

  return stripLoneSurrogates(text).trim();
}

/** Expand an IPv6 literal into eight 16-bit groups; `null` when malformed. */
function expandIpv6(host) {
  let addr = host;
  if (addr.includes(".")) {
    const lastColon = addr.lastIndexOf(":");
    if (lastColon === -1) return null;
    const octets = addr.slice(lastColon + 1).split(".").map((part) => Number(part));
    if (octets.length !== 4 || octets.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) return null;
    const hi = ((octets[0] << 8) | octets[1]).toString(16);
    const lo = ((octets[2] << 8) | octets[3]).toString(16);
    addr = `${addr.slice(0, lastColon + 1)}${hi}:${lo}`;
  }

  const halves = addr.split("::");
  if (halves.length > 2) return null;
  const parseGroups = (part) => (part
    ? part.split(":").map((group) => (/^[0-9a-f]{1,4}$/.test(group) ? Number.parseInt(group, 16) : NaN))
    : []);
  const left = parseGroups(halves[0]);
  const right = halves.length === 2 ? parseGroups(halves[1]) : [];
  if ([...left, ...right].some((group) => !Number.isInteger(group))) return null;

  let groups;
  if (halves.length === 2) {
    const missing = 8 - left.length - right.length;
    if (missing < 0) return null;
    groups = [...left, ...new Array(missing).fill(0), ...right];
  } else {
    groups = [...left, ...right];
  }
  return groups.length === 8 ? groups : null;
}

/**
 * SSRF guard: true for loopback, private, link-local, and mDNS hostnames.
 * Run before spawning a browser or opening any socket.
 */
export function isPrivateOrLoopbackHost(hostname) {
  let host = String(hostname ?? "").trim().toLowerCase();
  if (!host) return true;

  if (host.startsWith("[")) {
    const end = host.indexOf("]");
    if (end !== -1) host = host.slice(1, end);
  }
  const zone = host.indexOf("%");
  if (zone !== -1) host = host.slice(0, zone);
  if (host.endsWith(".")) host = host.slice(0, -1);
  if (!host) return true;

  const withPort = /^([^:]+):(\d+)$/.exec(host);
  if (withPort) host = withPort[1];

  if (host === "localhost" || host.endsWith(".localhost")) return true;
  if (host === "local" || host.endsWith(".local")) return true;
  if (host === "0.0.0.0") return true;

  if (host.includes(":")) {
    const groups = expandIpv6(host);
    if (!groups) return false;
    const [g0, g1, g2, g3, g4, g5, g6, g7] = groups;
    if (groups.every((group) => group === 0)) return true; // ::
    if (g0 === 0 && g1 === 0 && g2 === 0 && g3 === 0 && g4 === 0 && g5 === 0 && g6 === 0 && g7 === 1) return true; // ::1
    if (g0 >= 0xfc00 && g0 <= 0xfdff) return true; // fc00::/7 unique-local
    if (g0 >= 0xfe80 && g0 <= 0xfebf) return true; // fe80::/10 link-local
    const mapped = g0 === 0 && g1 === 0 && g2 === 0 && g3 === 0 && g4 === 0 && (g5 === 0xffff || g5 === 0);
    if (mapped) {
      const ipv4 = `${g6 >> 8}.${g6 & 0xff}.${g7 >> 8}.${g7 & 0xff}`;
      return isPrivateOrLoopbackHost(ipv4);
    }
    return false;
  }

  const ipv4 = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(host);
  if (!ipv4) return false;
  const a = Number(ipv4[1]);
  const b = Number(ipv4[2]);
  if (a === 0 || a === 10 || a === 127) return true;
  if (a === 192 && b === 168) return true;
  if (a === 169 && b === 254) return true;
  if (a === 172 && b >= 16 && b <= 31) return true;
  return false;
}

function chunkToText(chunk) {
  if (typeof chunk === "string") return chunk;
  if (Buffer.isBuffer(chunk)) return chunk.toString("utf8");
  return String(chunk ?? "");
}

/**
 * Fetch a page through a local headless Chrome/Edge and return readable Markdown.
 *
 * Never throws for network/runtime failures: callers get `{ ok: false, code, error }`
 * so the provider can fall back or surface a coded error to DSH.
 */
export async function fetchWithLocalBrowser(url, {
  browserPath = "",
  maxChars = DEFAULT_MAX_CHARS,
  timeoutSec = DEFAULT_TIMEOUT_SEC,
  direct = false,
  proxyUrl = "",
  signal,
  platform = process.platform,
  env = process.env,
  existsSync = fs.existsSync,
  getuid = process.getuid,
  detectImpl = detectBrowserBinary,
  spawnImpl = spawn,
} = {}) {
  const target = String(url ?? "").trim();
  let parsed;
  try {
    parsed = new URL(target);
  } catch {
    return { ok: false, code: "WEB_FETCH_INVALID_URL", error: `invalid URL: ${target}` };
  }
  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    return {
      ok: false,
      code: "WEB_FETCH_INVALID_URL",
      error: `disallowed URL scheme (want http/https): ${parsed.protocol}`,
    };
  }
  if (parsed.username || parsed.password) {
    return { ok: false, code: "WEB_FETCH_BLOCKED", error: "credentials in URLs are not allowed" };
  }
  if (isPrivateOrLoopbackHost(parsed.hostname)) {
    return {
      ok: false,
      code: "WEB_FETCH_BLOCKED",
      error: `blocked private or loopback host: ${parsed.hostname}`,
    };
  }

  let detected;
  try {
    detected = typeof detectImpl === "function"
      ? detectImpl(browserPath, { platform, env, existsSync })
      : null;
  } catch (err) {
    return { ok: false, code: "BROWSER_UNAVAILABLE", error: err?.message || "Browser detection failed" };
  }
  if (!detected || detected.found !== true || !detected.path) {
    return { ok: false, code: "BROWSER_UNAVAILABLE", error: detected?.reason || BROWSER_MISSING_REASON };
  }

  if (signal?.aborted) {
    return { ok: false, code: "WEB_ABORTED", error: "Request aborted" };
  }

  const args = [...BROWSER_ARGS];
  if (
    platform === "linux"
    && (
      (typeof getuid === "function" && getuid() === 0)
      || env?.EASY_WEB_SEARCH_BROWSER_NO_SANDBOX === "1"
    )
  ) {
    args.push("--no-sandbox", "--disable-dev-shm-usage");
  }
  if (proxyUrl && !direct) args.push(`--proxy-server=${proxyUrl}`);
  args.push(target);

  const charLimit = Number.isFinite(Number(maxChars))
    ? Math.max(0, Math.trunc(Number(maxChars)))
    : DEFAULT_MAX_CHARS;
  const timeoutMs = Number.isFinite(Number(timeoutSec)) && Number(timeoutSec) > 0
    ? Math.round(Number(timeoutSec) * 1000)
    : DEFAULT_TIMEOUT_SEC * 1000;

  return new Promise((resolve) => {
    let child;
    try {
      child = spawnImpl(detected.path, args, { stdio: ["ignore", "pipe", "pipe"], windowsHide: true });
    } catch (err) {
      resolve({
        ok: false,
        code: "WEB_FETCH_FAILED",
        error: `Failed to start local browser: ${err?.message || err}`,
      });
      return;
    }
    if (!child || typeof child.on !== "function") {
      resolve({ ok: false, code: "WEB_FETCH_FAILED", error: "Failed to start local browser: invalid child process" });
      return;
    }

    let stdout = "";
    let stdoutBytes = 0;
    let stderr = "";
    let settled = false;
    let timer = null;
    let exitFallback = null;

    const killChild = () => {
      try {
        child.kill("SIGTERM");
      } catch {
        // Already gone.
      }
      const force = setTimeout(() => {
        try {
          child.kill("SIGKILL");
        } catch {
          // Already gone.
        }
      }, 500);
      if (typeof force.unref === "function") force.unref();
    };

    const finish = (result) => {
      if (settled) return;
      settled = true;
      if (timer) clearTimeout(timer);
      if (exitFallback) clearTimeout(exitFallback);
      if (signal && typeof signal.removeEventListener === "function") {
        signal.removeEventListener("abort", onAbort);
      }
      resolve(result);
    };

    const onAbort = () => {
      killChild();
      finish({ ok: false, code: "WEB_ABORTED", error: "Request aborted" });
    };

    timer = setTimeout(() => {
      killChild();
      finish({ ok: false, code: "WEB_TIMEOUT", error: `Local browser timed out after ${timeoutSec}s` });
    }, timeoutMs);

    if (signal && typeof signal.addEventListener === "function") {
      signal.addEventListener("abort", onAbort, { once: true });
    }

    const collect = (chunk) => {
      if (settled) return;
      const text = chunkToText(chunk);
      if (!text) return;
      const remaining = MAX_STDOUT_BYTES - stdoutBytes;
      if (remaining <= 0) return;
      const bytes = Buffer.byteLength(text, "utf8");
      if (bytes <= remaining) {
        stdout += text;
        stdoutBytes += bytes;
        return;
      }
      stdout += Buffer.from(text, "utf8").subarray(0, remaining).toString("utf8");
      stdoutBytes = MAX_STDOUT_BYTES;
      killChild();
    };

    if (child.stdout && typeof child.stdout.on === "function") {
      if (typeof child.stdout.setEncoding === "function") child.stdout.setEncoding("utf8");
      child.stdout.on("data", collect);
    }
    if (child.stderr && typeof child.stderr.on === "function") {
      if (typeof child.stderr.setEncoding === "function") child.stderr.setEncoding("utf8");
      child.stderr.on("data", (chunk) => {
        if (settled || stderr.length >= MAX_STDERR_CHARS) return;
        stderr = (stderr + chunkToText(chunk)).slice(0, MAX_STDERR_CHARS);
      });
    }

    const complete = (code) => {
      if (settled) return;
      if (!stdout.trim()) {
        const detail = stderr.trim().slice(0, 300);
        finish({
          ok: false,
          code: "WEB_FETCH_FAILED",
          error: `Local browser returned no DOM${code ? ` (exit ${code})` : ""}${detail ? `: ${detail}` : ""}`,
        });
        return;
      }
      let text;
      try {
        text = htmlToReadableMarkdown(stdout);
      } catch (err) {
        finish({
          ok: false,
          code: "WEB_FETCH_FAILED",
          error: `Failed to convert local browser DOM: ${err?.message || err}`,
        });
        return;
      }
      const content = truncateCodePoints(text, charLimit, "");
      finish({
        ok: true,
        url: target,
        statusCode: 200,
        via: "local-browser",
        browserPath: detected.path,
        content,
        chars: content.length,
        truncated: text.length > content.length,
      });
    };

    child.on("error", (err) => {
      finish({ ok: false, code: "WEB_FETCH_FAILED", error: `Local browser failed: ${err?.message || err}` });
    });
    child.on("close", (code) => complete(code));
    child.on("exit", (code) => {
      if (settled || exitFallback) return;
      exitFallback = setTimeout(() => complete(code), 25);
    });
  });
}
