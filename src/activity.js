/**
 * In-memory search / fetch / deep_research activity tracker with AsyncLocalStorage
 * session & turn correlation for the DSH right-sidebar Activity panel.
 */
import { AsyncLocalStorage } from "node:async_hooks";
import { redactSensitiveText } from "./runner.js";
import { truncateCodePoints } from "./safe-text.js";

export const ACTIVITY_LIMITS = Object.freeze({
  HISTORY_MAX: 50,
  SOURCES_MAX: 8,
  ENGINES_MAX: 24,
});

const scopeStorage = new AsyncLocalStorage();

/** Bind sessionId/turn for async provider calls triggered inside a tool execution. */
export function withToolScope(scope, fn) {
  const normalized = {
    sessionId: String(scope?.sessionId ?? ""),
    turn: Number.isFinite(Number(scope?.turn)) ? Number(scope.turn) : 0,
  };
  return scopeStorage.run(normalized, fn);
}

/** Read the active session/turn scope, if any. */
export function currentToolScope() {
  const store = scopeStorage.getStore();
  return store ? { sessionId: store.sessionId, turn: store.turn } : { sessionId: "", turn: 0 };
}

function sanitizeSources(sources) {
  if (!Array.isArray(sources)) return [];
  const out = [];
  for (const src of sources.slice(0, ACTIVITY_LIMITS.SOURCES_MAX)) {
    if (!src || typeof src.url !== "string" || !src.url.trim()) continue;
    out.push({
      url: redactSensitiveText(src.url.trim()),
      title: truncateCodePoints(redactSensitiveText(src.title || src.url), 140),
    });
  }
  return out;
}

function sanitizeEngines(engines) {
  if (!Array.isArray(engines)) return [];
  const seen = new Set();
  const out = [];
  for (const name of engines) {
    const clean = String(name || "").trim();
    if (!clean || seen.has(clean)) continue;
    seen.add(clean);
    out.push(clean);
    if (out.length >= ACTIVITY_LIMITS.ENGINES_MAX) break;
  }
  return out;
}

/** Create an isolated activity tracker instance (one per plugin apply or test). */
export function createActivityTracker() {
  let seq = 0;
  const inFlight = new Map();
  const history = [];
  const totals = {
    total: 0,
    ok: 0,
    error: 0,
    aborted: 0,
    cacheHits: 0,
    totalDurationMs: 0,
  };

  function begin(meta = {}) {
    const scope = currentToolScope();
    seq += 1;
    const id = `es-${Date.now().toString(36)}-${seq}`;
    const kind = String(meta.kind || "search");
    const target = truncateCodePoints(redactSensitiveText(meta.target || meta.query || meta.url || ""), 180);
    const run = {
      id,
      kind,
      target,
      status: "running",
      sessionId: String(meta.sessionId ?? scope.sessionId ?? ""),
      turn: Number.isFinite(Number(meta.turn)) ? Number(meta.turn) : scope.turn,
      startedAt: Date.now(),
      finishedAt: null,
      durationMs: 0,
      resultCount: 0,
      engines: sanitizeEngines(meta.engines),
      via: "",
      quality: "",
      error: "",
      sources: [],
    };
    inFlight.set(id, run);
    return id;
  }

  function complete(id, outcome = {}) {
    const run = inFlight.get(id);
    if (!run) return null;
    inFlight.delete(id);
    const now = Date.now();
    const status = outcome.status === "aborted" || outcome.status === "error" ? outcome.status : "ok";
    const finished = {
      ...run,
      status,
      finishedAt: now,
      durationMs: Math.max(0, now - run.startedAt),
      resultCount: Number.isFinite(Number(outcome.resultCount)) ? Math.max(0, Math.trunc(Number(outcome.resultCount))) : 0,
      engines: outcome.engines ? sanitizeEngines(outcome.engines) : run.engines,
      via: outcome.via ? truncateCodePoints(String(outcome.via), 60) : "",
      quality: outcome.quality ? truncateCodePoints(String(outcome.quality), 40) : "",
      cacheHit: Boolean(outcome.cacheHit),
      error: outcome.error ? truncateCodePoints(redactSensitiveText(outcome.error), 220) : "",
      sources: sanitizeSources(outcome.sources),
    };
    totals.total += 1;
    totals[status] += 1;
    if (finished.cacheHit) totals.cacheHits += 1;
    totals.totalDurationMs += finished.durationMs;
    history.unshift(finished);
    if (history.length > ACTIVITY_LIMITS.HISTORY_MAX) {
      history.length = ACTIVITY_LIMITS.HISTORY_MAX;
    }
    return finished;
  }

  function finish(id, info = {}) {
    return complete(id, { ...info, status: "ok" });
  }

  function fail(id, err) {
    const code = err?.code || "";
    const status = code === "WEB_ABORTED" ? "aborted" : "error";
    const message = err && err.message ? err.message : String(err || "Request failed");
    return complete(id, { status, error: message });
  }

  function snapshot(sessionId = "") {
    const filter = String(sessionId || "").trim();
    const match = (item) => !filter || !item.sessionId || item.sessionId === filter;
    const active = [...inFlight.values()]
      .filter(match)
      .map((item) => ({ ...item, durationMs: Math.max(0, Date.now() - item.startedAt) }));
    const recent = history.filter(match);
    return {
      inFlight: active,
      history: recent,
      stats: {
        total: totals.total,
        ok: totals.ok,
        error: totals.error,
        aborted: totals.aborted,
        cacheHits: totals.cacheHits,
        avgDurationMs: totals.total > 0 ? Math.round(totals.totalDurationMs / totals.total) : 0,
        active: active.length,
        historyCount: recent.length,
      },
    };
  }

  function clear(sessionId = "") {
    const filter = String(sessionId || "").trim();
    if (!filter) {
      history.length = 0;
      return { cleared: true };
    }
    for (let i = history.length - 1; i >= 0; i -= 1) {
      if (history[i].sessionId === filter) history.splice(i, 1);
    }
    return { cleared: true };
  }

  return {
    begin,
    finish,
    fail,
    snapshot,
    clear,
    withToolScope,
    currentToolScope,
  };
}
