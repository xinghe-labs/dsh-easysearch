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
  escapeLeadingDash,
  redactSensitiveText,
  resolveConfig,
  runDoctor,
  runEasyWebsearchScript,
} from "./runner.js";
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
    req.on("data", (chunk) => {
      const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
      bytes += buf.length;
      if (bytes > MAX_BODY_BYTES) {
        const err = new Error("Request body too large");
        err.statusCode = 413;
        reject(err);
        return;
      }
      chunks.push(buf);
    });
    req.on("end", () => {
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
    req.on("error", (err) => reject(err));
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

/**
 * Create the exact-route definitions registered on `ctx.webServer`.
 */
export function createBridgeRoutes({
  version = "0.1.3",
  rawConfig = {},
  web = null,
  getSettings = () => null,
  getCredentials = () => null,
  getConnection = () => null,
  trustedHosts = [],
  activity = null,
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
        : err?.code === "INVALID_CREDENTIAL_VALUE" || err?.code === "INVALID_ARGS" ? 400
          : err?.code === "CREDENTIALS_UNAVAILABLE" ? 503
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
        const activitySnap = activity ? activity.snapshot() : { inFlight: [], history: [], stats: { total: 0, active: 0 } };
        return {
          ok: true,
          version,
          providers,
          config: resolveConfig(rawConfig),
          credentials,
          activityStats: activitySnap.stats,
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
        const snap = activity ? activity.snapshot(body?.sessionId) : { inFlight: [], history: [], stats: {} };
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
