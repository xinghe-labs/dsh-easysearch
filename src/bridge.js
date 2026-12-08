/**
 * Authenticated local HTTP bridge for the dsh-easysearch browser UI.
 *
 * Security model (fail-closed):
 *   1. POST-only + JSON Content-Type + 64 KiB body cap.
 *   2. Loopback Host check (127.0.0.1 / localhost / [::1]) or trustedHosts.
 *   3. Host session admission via `connection.admit(req)` (falling back to
 *      `connection.requestRejection(req)`). Missing admission service -> 503.
 *   4. Credential operations strictly enforce the whitelisted ref set and
 *      never return secret values.
 */
import {
  getCredentialStatus,
  resolveCredentialEnv,
  setCredential,
  unsetCredential,
} from "./credentials.js";
import {
  buildChildEnv,
  assertFetchableUrl,
  escapeLeadingDash,
  normalizeFetchResult,
  redactSensitiveText,
  resolveConfig,
  runDoctor,
  runEasyWebsearchScript,
  unwrapUntrustedFence,
} from "./runner.js";
import { DOMAIN_CATEGORIES, clearCooldowns, listEngineCatalog } from "./catalog.js";
import { BROWSER_FALLBACK_SKIP_CODES, NEAR_EMPTY_BODY_CHARS } from "./providers.js";
import { detectBrowserBinary, fetchWithLocalBrowser } from "./browser-fetch.js";
import { stripLoneSurrogates, truncateCodePoints } from "./safe-text.js";

export const BRIDGE_PREFIX = "/api/dsh-easysearch";
const MAX_BODY_BYTES = 64 * 1024;

/**
 * Evaluate DSH connection admission for an incoming bridge request.
 * Fail-closed: returns 503 when no admission service is available.
 */
export function bridgeAuthRejection(request, connection) {
  if (!connection) return 503;
  if (typeof connection.admit === "function") {
    try {
      const decision = connection.admit(request);
      if (decision && typeof decision === "object" && "rejection" in decision) return decision.rejection;
      if (decision && typeof decision === "object" && "peer" in decision) return undefined;
      return 503;
    } catch {
      return 503;
    }
  }
  if (typeof connection.requestRejection === "function") {
    try {
      return connection.requestRejection(request) ?? undefined;
    } catch {
      return 503;
    }
  }
  return 503;
}

/**
 * Allow loopback hosts (and any explicitly trusted hosts passed by the host).
 */
export function isTrustedBridgeHost(hostHeader, trustedHosts = []) {
  const raw = String(hostHeader || "").trim().toLowerCase();
  if (!raw) return false;
  let hostname = raw;
  if (raw.startsWith("[")) {
    const close = raw.indexOf("]");
    if (close < 0) return false;
    hostname = raw.slice(0, close + 1);
  } else {
    hostname = raw.split(":")[0];
  }
  if (hostname === "localhost" || hostname === "127.0.0.1" || hostname === "[::1]" || hostname === "::1") {
    return true;
  }
  for (const trusted of trustedHosts || []) {
    const t = String(trusted || "").trim().toLowerCase();
    if (t && (hostname === t || raw === t)) return true;
  }
  return false;
}

function writeJson(res, statusCode, body) {
  const payload = JSON.stringify(body);
  res.statusCode = statusCode;
  res.setHeader("content-type", "application/json; charset=utf-8");
  res.setHeader("cache-control", "no-store");
  res.end(payload);
}

async function readJsonBody(req) {
  if (req && req.body && typeof req.body === "object") return req.body;
  return new Promise((resolve, reject) => {
    const chunks = [];
    let bytes = 0;
    let settled = false;
    req.on("data", (chunk) => {
      if (settled) return;
      const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
      bytes += buf.length;
      if (bytes > MAX_BODY_BYTES) {
        settled = true;
        chunks.length = 0;
        const err = new Error("Request body too large");
        err.statusCode = 413;
        reject(err);
        return;
      }
      chunks.push(buf);
    });
    req.on("end", () => {
      if (settled) return;
      settled = true;
      const raw = Buffer.concat(chunks).toString("utf8").trim();
      if (!raw) {
        resolve({});
        return;
      }
      try {
        const parsed = JSON.parse(raw);
        resolve(parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {});
      } catch {
        const err = new Error("Invalid JSON body");
        err.statusCode = 400;
        reject(err);
      }
    });
    req.on("error", (err) => {
      if (settled) return;
      settled = true;
      reject(err);
    });
  });
}

function readActiveWebProviders(web) {
  const readOne = (key, fallbackKey) => {
    const ref = web?.config?.[key];
    if (ref && typeof ref.get === "function") return ref.get();
    return web?.[fallbackKey] ?? "";
  };
  return {
    searchProvider: String(readOne("searchProvider", "searchProviderId") || ""),
    fetchProvider: String(readOne("fetchProvider", "fetchProviderId") || ""),
  };
}

/** Never let a missing browser or a detection failure break `/status`. */
function safeDetectBrowser(browserPath) {
  try {
    const status = detectBrowserBinary(browserPath);
    if (status && typeof status === "object") return status;
    return { found: false, path: "", source: "none", explicitMissing: false, reason: "browser detection returned no status" };
  } catch (err) {
    return {
      found: false,
      path: "",
      source: "none",
      explicitMissing: false,
      reason: redactSensitiveText(err?.message || "browser detection failed"),
    };
  }
}

/**
 * Compare two basic SemVer strings (`a > b` -> 1, `a < b` -> -1, equal -> 0).
 */
export function compareSemver(a, b) {
  const parse = (v) => String(v || "").replace(/^v/i, "").split("-")[0].split(".").map((n) => Number.parseInt(n, 10) || 0);
  const pa = parse(a);
  const pb = parse(b);
  for (let i = 0; i < 3; i += 1) {
    if ((pa[i] || 0) > (pb[i] || 0)) return 1;
    if ((pa[i] || 0) < (pb[i] || 0)) return -1;
  }
  return 0;
}

/**
 * Create the exact-route definitions registered on `ctx.webServer`.
 */
export function createBridgeRoutes({
  version = "0.1.9",
  rawConfig = {},
  web = null,
  getSettings = () => null,
  getCredentials = () => null,
  getConnection = () => null,
  trustedHosts = [],
  activity = null,
  cache = null,
  researchStore = null,
  fetchImpl = typeof fetch === "function" ? fetch : null,
  runScript = runEasyWebsearchScript,
} = {}) {
  const guard = (fn) => async (req, res) => {
    const method = String(req?.method || "GET").toUpperCase();
    if (method !== "POST") {
      writeJson(res, 405, { ok: false, error: "Method Not Allowed" });
      return;
    }
    const host = req?.headers?.host;
    if (!isTrustedBridgeHost(host, trustedHosts)) {
      writeJson(res, 403, { ok: false, error: "Untrusted host" });
      return;
    }
    const rejection = bridgeAuthRejection(req, getConnection());
    if (rejection !== undefined) {
      writeJson(res, rejection, {
        ok: false,
        error: rejection === 503 ? "Authentication service unavailable" : "Unauthorized",
      });
      return;
    }
    let body;
    try {
      body = await readJsonBody(req);
    } catch (err) {
      writeJson(res, err?.statusCode || 400, { ok: false, error: err?.message || "Bad request" });
      return;
    }
    try {
      const result = await fn(body, req);
      writeJson(res, 200, result);
    } catch (err) {
      const status = err?.code === "CREDENTIAL_REF_DENIED" ? 403
        : err?.code === "INVALID_CREDENTIAL_VALUE" || err?.code === "INVALID_ARGS"
          || err?.code === "WEB_FETCH_INVALID_URL" || err?.code === "WEB_FETCH_BLOCKED" ? 400
          : err?.code === "CREDENTIALS_UNAVAILABLE" || err?.code === "CACHE_UNAVAILABLE"
            || err?.code === "BROWSER_UNAVAILABLE" ? 503
            : 500;
      writeJson(res, status, {
        ok: false,
        code: err?.code || "BRIDGE_ERROR",
        error: redactSensitiveText(err?.message || String(err || "Bridge request failed")),
      });
    }
  };

  return [
    {
      kind: "exact",
      path: `${BRIDGE_PREFIX}/status`,
      handler: guard(async () => {
        const credentials = await getCredentialStatus(getCredentials());
        const providers = readActiveWebProviders(web);
        const cfg = resolveConfig(rawConfig);
        const activitySnap = activity ? activity.snapshot() : { inFlight: [], history: [], stats: { total: 0, active: 0 } };
        return {
          ok: true,
          version,
          providers,
          config: cfg,
          browserStatus: safeDetectBrowser(cfg.browserPath),
          credentials,
          activityStats: activitySnap.stats,
          cacheStats: cache ? cache.stats() : null,
          researchCacheStats: researchStore ? researchStore.stats() : null,
        };
      }),
    },
    {
      kind: "exact",
      path: `${BRIDGE_PREFIX}/credentials-set`,
      handler: guard(async (body) => {
        const res = await setCredential(getCredentials(), body?.ref, body?.value);
        const credentials = await getCredentialStatus(getCredentials());
        return { ...res, credentials };
      }),
    },
    {
      kind: "exact",
      path: `${BRIDGE_PREFIX}/credentials-unset`,
      handler: guard(async (body) => {
        const res = await unsetCredential(getCredentials(), body?.ref);
        const credentials = await getCredentialStatus(getCredentials());
        return { ...res, credentials };
      }),
    },
    {
      kind: "exact",
      path: `${BRIDGE_PREFIX}/doctor`,
      handler: guard(async (body) => {
        const cfg = resolveConfig(rawConfig);
        const extraEnv = await resolveCredentialEnv(getCredentials());
        const runId = activity ? activity.begin({ kind: "doctor", target: body?.clearCooldown ? "doctor --clear-cooldown" : "doctor" }) : null;
        try {
          const report = await runDoctor(cfg, {
            direct: body?.direct !== undefined ? Boolean(body.direct) : cfg.direct,
            clearCooldown: Boolean(body?.clearCooldown),
            extraEnv,
            runScript,
          });
          if (activity && runId) {
            activity.finish(runId, {
              resultCount: report.summary?.tested || 0,
              engines: (report.engines || []).filter((e) => e.status === "ok").map((e) => e.engine),
            });
          }
          return { ok: true, report };
        } catch (err) {
          if (activity && runId) activity.fail(runId, err);
          throw err;
        }
      }),
    },
    {
      kind: "exact",
      path: `${BRIDGE_PREFIX}/test-search`,
      handler: guard(async (body) => {
        const query = String(body?.query || "OpenAI").trim();
        if (!query) {
          const err = new Error("Test query must be non-empty");
          err.code = "INVALID_ARGS";
          throw err;
        }
        const cfg = resolveConfig(rawConfig);
        const requestedEngine = String(body?.engine || "").trim();
        const fast = body?.fast !== undefined ? Boolean(body.fast) : true;
        const direct = body?.direct !== undefined ? Boolean(body.direct) : cfg.direct;
        const timeoutSec = fast ? Math.min(cfg.timeoutSec, 6) : cfg.timeoutSec;

        const args = [escapeLeadingDash(query), "--json", "-n", "5", "--timeout", String(timeoutSec)];
        if (cfg.defaultLang === "zh" || cfg.defaultLang === "en") args.push("--lang", cfg.defaultLang);
        if (fast) args.push("--fast");
        if (direct) args.push("--direct");
        if (requestedEngine) args.push("--engine", escapeLeadingDash(requestedEngine));
        else if (cfg.engines) args.push("--engine", escapeLeadingDash(cfg.engines));

        const extraEnv = await resolveCredentialEnv(getCredentials());
        const started = Date.now();
        const runId = activity
          ? activity.begin({
            kind: "test",
            target: requestedEngine ? `[${requestedEngine}] ${query}` : query,
            engines: requestedEngine ? [requestedEngine] : [],
          })
          : null;
        try {
          const { code, stdout, stderr } = await runScript("search.mjs", args, {
            timeoutMs: Math.max((timeoutSec + 15) * 1000, 25_000),
            env: buildChildEnv(cfg, extraEnv),
          });
          let payload;
          try {
            payload = JSON.parse(stdout);
          } catch {
            throw new Error(`search.mjs failed (exit ${code}): ${redactSensitiveText(stderr.slice(0, 240))}`);
          }
          const durationMs = Date.now() - started;
          const results = Array.isArray(payload.results) ? payload.results : [];
          const enginesUsed = Array.isArray(payload.engines_used)
            ? payload.engines_used
            : [...new Set(results.flatMap((r) => (Array.isArray(r?.engines) ? r.engines : [])))];
          const enginesFailed = Array.isArray(payload.engines_failed) ? payload.engines_failed : [];

          const reqList = requestedEngine
            ? requestedEngine.split(",").map((s) => s.trim().toLowerCase()).filter(Boolean)
            : [];
          const usedLower = new Set(enginesUsed.map((e) => String(e).toLowerCase()));
          const directHit = reqList.length > 0
            ? reqList.some((e) => usedLower.has(e))
            : enginesUsed.length > 0;
          const fallbackUsed = reqList.length > 0 && !directHit && results.length > 0;

          const preview = results.slice(0, 5).map((r) => ({
            title: truncateCodePoints(stripLoneSurrogates(r?.title || r?.url || ""), 120),
            url: redactSensitiveText(String(r?.url || "")),
            engines: Array.isArray(r?.engines) ? r.engines : [],
            snippet: truncateCodePoints(stripLoneSurrogates(r?.snippet || ""), 180),
          }));

          if (activity && runId) {
            activity.finish(runId, {
              resultCount: results.length,
              engines: enginesUsed,
              enginesFailed,
              sources: preview,
            });
          }
          return {
            ok: !payload.all_failed || results.length > 0,
            query,
            requestedEngine,
            durationMs,
            resultCount: results.length,
            enginesUsed,
            enginesFailed,
            directHit,
            fallbackUsed,
            results: preview,
          };
        } catch (err) {
          if (activity && runId) activity.fail(runId, err);
          throw err;
        }
      }),
    },
    {
      kind: "exact",
      path: `${BRIDGE_PREFIX}/activity`,
      handler: guard(async (body) => {
        const snap = activity
          ? activity.snapshot(body?.sessionId)
          : { inFlight: [], history: [], stats: {}, engineStats: [], sessions: [] };
        return { ok: true, ...snap };
      }),
    },
    {
      kind: "exact",
      path: `${BRIDGE_PREFIX}/activity-clear`,
      handler: guard(async (body) => {
        if (activity) activity.clear(body?.sessionId);
        return { ok: true };
      }),
    },
    {
      kind: "exact",
      path: `${BRIDGE_PREFIX}/cache-clear`,
      handler: guard(async () => {
        const res = cache ? cache.clear() : { cleared: 0 };
        return {
          ok: true,
          cleared: res.cleared,
          cacheStats: cache ? cache.stats() : null,
        };
      }),
    },
    {
      kind: "exact",
      path: `${BRIDGE_PREFIX}/engines`,
      handler: guard(async () => {
        const cfg = resolveConfig(rawConfig);
        const credentials = await getCredentialStatus(getCredentials());
        const catalog = await listEngineCatalog({
          credentialStatus: credentials,
          searxngBaseUrl: cfg.searxngBaseUrl,
        });
        return { ok: true, ...catalog, domainCategories: DOMAIN_CATEGORIES };
      }),
    },
    {
      kind: "exact",
      path: `${BRIDGE_PREFIX}/cooldown-clear`,
      handler: guard(async (body) => {
        let engine;
        if (body?.engine !== undefined && body?.engine !== null) {
          if (typeof body.engine !== "string") {
            const err = new Error("engine must be a string");
            err.code = "INVALID_ARGS";
            throw err;
          }
          engine = body.engine.trim() || undefined;
        }
        const cfg = resolveConfig(rawConfig);
        const cleared = await clearCooldowns({ engine });
        const credentials = await getCredentialStatus(getCredentials());
        const catalog = await listEngineCatalog({
          credentialStatus: credentials,
          searxngBaseUrl: cfg.searxngBaseUrl,
        });
        return { ok: true, cleared, ...catalog, domainCategories: DOMAIN_CATEGORIES };
      }),
    },
    {
      kind: "exact",
      path: `${BRIDGE_PREFIX}/test-fetch`,
      handler: guard(async (body) => {
        // Same pre-flight rules as the ctx.web fetch provider (http/https, no credentials).
        const url = assertFetchableUrl(body?.url);
        const cfg = resolveConfig(rawConfig);
        const direct = body?.direct !== undefined ? Boolean(body.direct) : cfg.direct;
        const requestedMaxChars = Number(body?.maxChars);
        const maxChars = Number.isFinite(requestedMaxChars)
          ? Math.min(Math.max(Math.trunc(requestedMaxChars), 500), 100000)
          : cfg.maxFetchChars;
        const fetchTimeoutSec = Math.max(cfg.timeoutSec, 15);
        const browserDirect = body?.useBrowser === true;
        const browserFallback = !browserDirect && cfg.enableBrowserFetch === true;
        const args = [url, "--json", "--max-chars", String(maxChars), "--timeout", String(fetchTimeoutSec)];
        if (direct) args.push("--direct");

        const extraEnv = await resolveCredentialEnv(getCredentials());
        const started = Date.now();
        const runId = activity ? activity.begin({ kind: "fetch", target: url }) : null;

        /** Run the local-browser path and shape it exactly like a primary fetch result. */
        const runBrowser = async () => {
          const bRes = await fetchWithLocalBrowser(url, {
            browserPath: cfg.browserPath,
            maxChars,
            timeoutSec: fetchTimeoutSec,
            direct,
            proxyUrl: cfg.proxyUrl,
          });
          if (!bRes?.ok) {
            const err = new Error(bRes?.error || "Local browser fetch failed");
            err.code = bRes?.code || "WEB_FETCH_FAILED";
            throw err;
          }
          const content = String(bRes.content ?? "");
          if (!content.trim()) {
            const err = new Error("Local browser returned an empty body");
            err.code = "WEB_FETCH_FAILED";
            throw err;
          }
          const resultUrl = bRes.url || url;
          if (researchStore && typeof researchStore.upsert === "function") {
            try {
              researchStore.upsert({ url: resultUrl, title: resultUrl, content, kind: "fetch", via: "local-browser" });
            } catch {
              // Research cache is advisory only; a storage failure must not fail the fetch.
            }
          }
          if (activity && runId) {
            activity.finish(runId, {
              resultCount: 1,
              via: "local-browser",
              sources: [{ url: resultUrl, title: resultUrl }],
            });
          }
          const plainBrowserText = stripLoneSurrogates(content);
          return {
            ok: true,
            url: resultUrl,
            statusCode: bRes.statusCode || 200,
            via: "local-browser",
            browserPath: bRes.browserPath || cfg.browserPath,
            chars: Array.from(plainBrowserText).length,
            truncated: Boolean(bRes.truncated),
            durationMs: Date.now() - started,
            preview: truncateCodePoints(plainBrowserText, 1200),
          };
        };

        if (browserDirect) {
          try {
            return await runBrowser();
          } catch (err) {
            if (activity && runId) activity.fail(runId, err);
            throw err;
          }
        }

        try {
          const { code, stdout, stderr } = await runScript("fetch.mjs", args, {
            timeoutMs: Math.max((fetchTimeoutSec * 3 + 15) * 1000, 60_000),
            env: buildChildEnv(cfg, extraEnv),
          });
          let payload;
          try {
            payload = JSON.parse(stdout);
          } catch {
            throw new Error(`fetch.mjs failed (exit ${code}): ${redactSensitiveText(stderr.slice(0, 240))}`);
          }
          const normalized = normalizeFetchResult(payload, url);
          const durationMs = Date.now() - started;
          const via = payload?.via || "direct";
          const plainText = stripLoneSurrogates(unwrapUntrustedFence(payload?.content || ""));

          // A near-empty primary body means the fallback chain returned a shell page.
          if (browserFallback && plainText.trim().length < NEAR_EMPTY_BODY_CHARS) {
            try {
              return await runBrowser();
            } catch {
              // Keep the primary result when the browser retry also fails.
            }
          }

          if (researchStore && typeof researchStore.upsert === "function") {
            try {
              researchStore.upsert({
                url: normalized.url,
                title: payload?.title || normalized.url,
                content: normalized.body.content,
                kind: "fetch",
                via,
              });
            } catch {
              // Research cache is advisory only; a storage failure must not fail the fetch.
            }
          }

          if (activity && runId) {
            activity.finish(runId, {
              resultCount: 1,
              via,
              sources: [{ url: normalized.url, title: payload?.title || normalized.url }],
            });
          }
          return {
            ok: true,
            url: normalized.url,
            statusCode: normalized.statusCode,
            via,
            chars: Array.from(plainText).length,
            truncated: normalized.truncated,
            durationMs,
            preview: truncateCodePoints(plainText, 1200),
          };
        } catch (err) {
          if (browserFallback && !BROWSER_FALLBACK_SKIP_CODES.has(String(err?.code || ""))) {
            try {
              return await runBrowser();
            } catch {
              // Keep reporting the primary failure when the browser retry also fails.
            }
          }
          if (activity && runId) activity.fail(runId, err);
          throw err;
        }
      }),
    },
    {
      kind: "exact",
      path: `${BRIDGE_PREFIX}/research-cache`,
      handler: guard(async (body) => {
        if (!researchStore || typeof researchStore.search !== "function") {
          const err = new Error("Research cache is unavailable");
          err.code = "CACHE_UNAVAILABLE";
          throw err;
        }
        const query = String(body?.query ?? "").trim();
        const domain = typeof body?.domain === "string" ? body.domain.trim() : "";
        const rawLimit = body?.limit;
        const limit = rawLimit === undefined || rawLimit === null ? (query ? 10 : 20) : Number(rawLimit);
        if (!Number.isInteger(limit) || limit < 1 || limit > 50) {
          const err = new Error("limit must be an integer between 1 and 50");
          err.code = "INVALID_ARGS";
          throw err;
        }
        const payload = query
          ? researchStore.search(query, { domain: domain || undefined, limit })
          : typeof researchStore.list === "function"
            ? researchStore.list({ domain: domain || undefined, limit })
            : { matches: [] };
        return {
          ok: true,
          stats: researchStore.stats(),
          ...payload,
        };
      }),
    },
    {
      kind: "exact",
      path: `${BRIDGE_PREFIX}/research-cache-delete`,
      handler: guard(async (body) => {
        if (!researchStore || typeof researchStore.remove !== "function") {
          const err = new Error("Research cache is unavailable");
          err.code = "CACHE_UNAVAILABLE";
          throw err;
        }
        const url = typeof body?.url === "string" ? body.url.trim() : "";
        if (!url) {
          const err = new Error("url must be a non-empty string");
          err.code = "INVALID_ARGS";
          throw err;
        }
        const res = researchStore.remove(url);
        return { ok: true, ...res, stats: researchStore.stats() };
      }),
    },
    {
      kind: "exact",
      path: `${BRIDGE_PREFIX}/research-cache-clear`,
      handler: guard(async () => {
        if (!researchStore || typeof researchStore.clear !== "function") {
          const err = new Error("Research cache is unavailable");
          err.code = "CACHE_UNAVAILABLE";
          throw err;
        }
        const cleared = researchStore.clear();
        return { ok: true, ...cleared, stats: researchStore.stats() };
      }),
    },
    {
      kind: "exact",
      path: `${BRIDGE_PREFIX}/diagnostics-export`,
      handler: guard(async () => {
        const cfg = resolveConfig(rawConfig);
        const credentials = await getCredentialStatus(getCredentials());
        const catalog = await listEngineCatalog({
          credentialStatus: credentials,
          searxngBaseUrl: cfg.searxngBaseUrl,
        });
        const activitySnap = activity
          ? activity.snapshot()
          : { stats: {}, engineStats: [], sessions: [] };
        const safeConfig = {
          ...cfg,
          proxyUrl: cfg.proxyUrl ? redactSensitiveText(cfg.proxyUrl) : "",
          searxngBaseUrl: cfg.searxngBaseUrl ? redactSensitiveText(cfg.searxngBaseUrl) : "",
        };
        const safeCreds = Array.isArray(credentials?.items)
          ? credentials.items.map((item) => ({
            id: item.id,
            ref: item.ref,
            configured: Boolean(item.configured),
            source: item.source || "none",
          }))
          : [];
        return {
          ok: true,
          bundle: {
            exportedAt: new Date().toISOString(),
            pluginVersion: version,
            nodeVersion: process.version,
            platform: process.platform,
            arch: process.arch,
            providers: readActiveWebProviders(web),
            config: safeConfig,
            browserStatus: safeDetectBrowser(cfg.browserPath),
            credentials: safeCreds,
            engineSummary: {
              total: catalog.total,
              readyCount: catalog.readyCount,
              coolingCount: catalog.coolingCount,
              coolingEngines: (catalog.engines || [])
                .filter((e) => e.cooling)
                .map((e) => ({ name: e.name, kind: e.cooldownKind, remainingSec: e.cooldownRemainingSec })),
            },
            cacheStats: cache ? cache.stats() : null,
            researchCacheStats: researchStore ? researchStore.stats() : null,
            activityStats: activitySnap.stats || null,
            engineStats: activitySnap.engineStats || [],
          },
        };
      }),
    },
    {
      kind: "exact",
      path: `${BRIDGE_PREFIX}/check-update`,
      handler: guard(async () => {
        if (typeof fetchImpl !== "function") {
          return { ok: false, currentVersion: version, error: "fetch unavailable" };
        }
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 8000);
        if (typeof timer.unref === "function") timer.unref();
        try {
          const resp = await fetchImpl("https://registry.npmjs.org/dsh-easysearch/latest", {
            headers: { accept: "application/json" },
            signal: controller.signal,
          });
          if (!resp.ok) {
            return { ok: false, currentVersion: version, error: `Registry returned HTTP ${resp.status}` };
          }
          const data = await resp.json();
          const latestVersion = typeof data?.version === "string" ? data.version.trim() : "";
          const updateAvailable = Boolean(latestVersion) && compareSemver(latestVersion, version) > 0;
          return {
            ok: true,
            currentVersion: version,
            latestVersion: latestVersion || version,
            updateAvailable,
            releaseUrl: latestVersion
              ? `https://github.com/xinghe-labs/dsh-easysearch/releases/tag/v${latestVersion}`
              : "https://github.com/xinghe-labs/dsh-easysearch/releases",
          };
        } catch (err) {
          return {
            ok: false,
            currentVersion: version,
            error: redactSensitiveText(err?.message || "Update check failed"),
          };
        } finally {
          clearTimeout(timer);
        }
      }),
    },
    {
      kind: "exact",
      path: `${BRIDGE_PREFIX}/restore-providers`,
      handler: guard(async () => {
        const settings = getSettings();
        if (!settings || typeof settings.mutate !== "function") {
          const err = new Error("DSH settings service is unavailable");
          err.code = "CREDENTIALS_UNAVAILABLE";
          throw err;
        }
        const active = readActiveWebProviders(web);
        const ops = [];
        if (active.searchProvider === "easy-websearch") {
          ops.push({ op: "unset", path: ["searchProvider"] });
        }
        if (active.fetchProvider === "easy-websearch") {
          ops.push({ op: "unset", path: ["fetchProvider"] });
        }
        if (ops.length > 0) {
          await settings.mutate("web", ops);
        }
        return {
          ok: true,
          restoredKeys: ops.map((o) => o.path[0]),
          providers: readActiveWebProviders(web),
        };
      }),
    },
  ];
}
