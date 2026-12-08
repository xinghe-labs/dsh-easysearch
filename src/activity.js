/**
 * In-memory search / fetch / deep_research activity tracker with AsyncLocalStorage
 * session & turn correlation for the DSH right-sidebar Activity panel.
 */
import { AsyncLocalStorage } from "node:async_hooks";
import fs from "node:fs";
import path from "node:path";
import { dshHomeDir } from "./restore.js";
import { redactSensitiveText } from "./runner.js";
import { truncateCodePoints } from "./safe-text.js";

/** Default on-disk location for persisted activity history. */
export function defaultActivityStorePath(env = process.env) {
  return path.join(dshHomeDir(env), "cache", "dsh-easysearch", "activity.json");
}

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

function emptyEngineAggregate(engine) {
  return { engine, total: 0, ok: 0, error: 0, totalDurationMs: 0 };
}

/** Accumulate per-engine counters for one completed run (aborted runs count as errors). */
function accumulateEngineTotals(store, run) {
  for (const engine of run.engines) {
    let agg = store.get(engine);
    if (!agg) {
      agg = emptyEngineAggregate(engine);
      store.set(engine, agg);
    }
    agg.total += 1;
    if (run.status === "ok") agg.ok += 1;
    else agg.error += 1;
    agg.totalDurationMs += run.durationMs;
  }
}

/** Decrement per-engine counters when removing completed runs from a cleared session. */
function subtractEngineTotals(store, run) {
  if (!Array.isArray(run?.engines)) return;
  for (const engine of run.engines) {
    const agg = store.get(engine);
    if (!agg) continue;
    agg.total = Math.max(0, agg.total - 1);
    if (run.status === "ok") agg.ok = Math.max(0, agg.ok - 1);
    else agg.error = Math.max(0, agg.error - 1);
    agg.totalDurationMs = Math.max(0, agg.totalDurationMs - (Number(run.durationMs) || 0));
    if (agg.total === 0) store.delete(engine);
  }
}

/** Shape raw engine aggregates for the Activity panel, best engines first. */
function toEngineStats(aggregates) {
  return aggregates
    .map((agg) => ({
      engine: agg.engine,
      total: agg.total,
      ok: agg.ok,
      error: agg.error,
      successRate: agg.total > 0 ? agg.ok / agg.total : 0,
      avgDurationMs: agg.total > 0 ? Math.round(agg.totalDurationMs / agg.total) : 0,
    }))
    .sort((a, b) => b.total - a.total || b.successRate - a.successRate || a.engine.localeCompare(b.engine));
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

function normalizeProgress(raw) {
  if (!raw || typeof raw !== "object") return null;
  const total = Number(raw.total);
  const completed = Number(raw.completed);
  if (!Number.isFinite(total) || total <= 0) return null;
  const safeTotal = Math.max(1, Math.trunc(total));
  const safeCompleted = Number.isFinite(completed)
    ? Math.min(Math.max(Math.trunc(completed), 0), safeTotal)
    : 0;
  return { completed: safeCompleted, total: safeTotal };
}

/** Create an isolated activity tracker instance (one per plugin apply or test). */
export function createActivityTracker({ filePath = "" } = {}) {
  const storePath = typeof filePath === "string" && filePath.trim() ? filePath.trim() : "";
  let loaded = !storePath;
  let seq = 0;
  const inFlight = new Map();
  const history = [];
  /** Per-engine lifetime aggregates, refreshed on every completed run. */
  const engineTotals = new Map();
  const totals = {
    total: 0,
    ok: 0,
    error: 0,
    aborted: 0,
    cacheHits: 0,
    totalDurationMs: 0,
  };

  function loadPersisted() {
    if (loaded) return;
    loaded = true;
    if (!storePath) return;
    let parsed = null;
    try {
      parsed = JSON.parse(fs.readFileSync(storePath, "utf8").replace(/^\uFEFF/, ""));
    } catch {
      return;
    }
    const items = Array.isArray(parsed?.history) ? parsed.history : Array.isArray(parsed) ? parsed : [];
    for (const raw of items.slice(0, ACTIVITY_LIMITS.HISTORY_MAX)) {
      if (!raw || typeof raw !== "object") continue;
      const status = raw.status === "aborted" || raw.status === "error" ? raw.status : "ok";
      const entry = {
        id: typeof raw.id === "string" && raw.id.trim() ? raw.id.trim() : `es-persisted-${++seq}`,
        kind: truncateCodePoints(String(raw.kind || "search"), 40),
        target: truncateCodePoints(redactSensitiveText(raw.target || ""), 180),
        status,
        sessionId: truncateCodePoints(String(raw.sessionId || ""), 80),
        turn: Number.isFinite(Number(raw.turn)) ? Math.max(0, Math.trunc(Number(raw.turn))) : 0,
        startedAt: Number.isFinite(Number(raw.startedAt)) ? Math.trunc(Number(raw.startedAt)) : 0,
        finishedAt: Number.isFinite(Number(raw.finishedAt)) ? Math.trunc(Number(raw.finishedAt)) : 0,
        durationMs: Number.isFinite(Number(raw.durationMs)) ? Math.max(0, Math.trunc(Number(raw.durationMs))) : 0,
        resultCount: Number.isFinite(Number(raw.resultCount)) ? Math.max(0, Math.trunc(Number(raw.resultCount))) : 0,
        engines: sanitizeEngines(raw.engines),
        enginesFailed: sanitizeEngines(raw.enginesFailed),
        via: raw.via ? truncateCodePoints(String(raw.via), 60) : "",
        quality: raw.quality ? truncateCodePoints(String(raw.quality), 40) : "",
        cacheHit: Boolean(raw.cacheHit),
        error: raw.error ? truncateCodePoints(redactSensitiveText(raw.error), 220) : "",
        sources: sanitizeSources(raw.sources),
      };
      history.push(entry);
      totals.total += 1;
      totals[status] += 1;
      if (entry.cacheHit) totals.cacheHits += 1;
      totals.totalDurationMs += entry.durationMs;
      accumulateEngineTotals(engineTotals, entry);
    }
  }

  function persistHistory() {
    if (!storePath) return;
    const payload = JSON.stringify({ history: history.slice(0, ACTIVITY_LIMITS.HISTORY_MAX) });
    try {
      fs.mkdirSync(path.dirname(storePath), { recursive: true });
      const tmp = `${storePath}.${process.pid}.${Date.now()}.tmp`;
      try {
        fs.writeFileSync(tmp, payload, "utf8");
        fs.renameSync(tmp, storePath);
      } catch {
        try { fs.rmSync(tmp, { force: true }); } catch { /* ignore */ }
        fs.writeFileSync(storePath, payload, "utf8");
      }
    } catch {
      // Activity persistence is advisory only; never fail a live request.
    }
  }

  function begin(meta = {}) {
    loadPersisted();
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
      enginesFailed: [],
      via: meta.via ? truncateCodePoints(String(meta.via), 60) : "",
      stage: meta.stage ? truncateCodePoints(String(meta.stage), 40) : "",
      detail: meta.detail ? truncateCodePoints(redactSensitiveText(meta.detail), 180) : "",
      progress: normalizeProgress(meta.progress),
      quality: "",
      error: "",
      sources: [],
    };
    inFlight.set(id, run);
    return id;
  }

  /** Update live stage/detail/progress on an active in-flight run. */
  function update(id, patch = {}) {
    loadPersisted();
    const run = inFlight.get(id);
    if (!run || !patch || typeof patch !== "object") return null;
    if (patch.stage !== undefined) {
      run.stage = truncateCodePoints(String(patch.stage || "").trim(), 40);
    }
    if (patch.detail !== undefined) {
      run.detail = truncateCodePoints(redactSensitiveText(patch.detail || ""), 180);
    }
    if (patch.progress !== undefined) {
      run.progress = normalizeProgress(patch.progress);
    }
    if (patch.via !== undefined) {
      run.via = truncateCodePoints(String(patch.via || "").trim(), 60);
    }
    if (Array.isArray(patch.engines)) {
      run.engines = sanitizeEngines(patch.engines);
    }
    return { ...run, durationMs: Math.max(0, Date.now() - run.startedAt) };
  }

  function complete(id, outcome = {}) {
    loadPersisted();
    const run = inFlight.get(id);
    if (!run) return null;
    inFlight.delete(id);
    const now = Date.now();
    const status = outcome.status === "aborted" || outcome.status === "error" ? outcome.status : "ok";
    const { stage: _stage, detail: _detail, progress: _progress, ...baseRun } = run;
    const finished = {
      ...baseRun,
      status,
      finishedAt: now,
      durationMs: Math.max(0, now - run.startedAt),
      resultCount: Number.isFinite(Number(outcome.resultCount)) ? Math.max(0, Math.trunc(Number(outcome.resultCount))) : 0,
      engines: outcome.engines ? sanitizeEngines(outcome.engines) : run.engines,
      enginesFailed: outcome.enginesFailed ? sanitizeEngines(outcome.enginesFailed) : [],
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
    accumulateEngineTotals(engineTotals, finished);
    history.unshift(finished);
    if (history.length > ACTIVITY_LIMITS.HISTORY_MAX) {
      history.length = ACTIVITY_LIMITS.HISTORY_MAX;
    }
    persistHistory();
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
    loadPersisted();
    const filter = String(sessionId || "").trim();
    const match = (item) => !filter || !item.sessionId || item.sessionId === filter;
    const active = [...inFlight.values()]
      .filter(match)
      .map((item) => ({ ...item, durationMs: Math.max(0, Date.now() - item.startedAt) }));
    const recent = history.filter(match);

    // Every session id the Activity panel can filter by (running + completed).
    const sessions = [...new Set(
      [...inFlight.values(), ...history]
        .map((item) => String(item.sessionId || "").trim())
        .filter(Boolean),
    )].sort();

    // Session filtering must stay accurate, so a filtered view re-derives engine
    // stats from the matched runs only; the unfiltered view reuses the lifetime
    // aggregates accumulated across completed runs.
    const engineAggregates = filter
      ? (() => {
        const scoped = new Map();
        for (const run of recent) accumulateEngineTotals(scoped, run);
        return [...scoped.values()];
      })()
      : [...engineTotals.values()];

    const durationTotalMs = recent.reduce((sum, item) => sum + item.durationMs, 0);
    return {
      inFlight: active,
      history: recent,
      sessions,
      engineStats: toEngineStats(engineAggregates),
      stats: {
        total: recent.length,
        ok: recent.filter((item) => item.status === "ok").length,
        error: recent.filter((item) => item.status === "error").length,
        aborted: recent.filter((item) => item.status === "aborted").length,
        cacheHits: recent.filter((item) => item.cacheHit).length,
        avgDurationMs: recent.length > 0 ? Math.round(durationTotalMs / recent.length) : 0,
        active: active.length,
        historyCount: recent.length,
      },
    };
  }

  function clear(sessionId = "") {
    loadPersisted();
    const filter = String(sessionId || "").trim();
    if (!filter) {
      history.length = 0;
      // A full clear also drops the lifetime aggregates so the panel reads empty.
      totals.total = 0;
      totals.ok = 0;
      totals.error = 0;
      totals.aborted = 0;
      totals.cacheHits = 0;
      totals.totalDurationMs = 0;
      engineTotals.clear();
      if (storePath) {
        try { fs.rmSync(storePath, { force: true }); } catch { persistHistory(); }
      }
      return { cleared: true };
    }
    for (let i = history.length - 1; i >= 0; i -= 1) {
      if (history[i].sessionId === filter) {
        const [removed] = history.splice(i, 1);
        subtractEngineTotals(engineTotals, removed);
        totals.total = Math.max(0, totals.total - 1);
        if (removed.status && typeof totals[removed.status] === "number") {
          totals[removed.status] = Math.max(0, totals[removed.status] - 1);
        }
        if (removed.cacheHit) totals.cacheHits = Math.max(0, totals.cacheHits - 1);
        totals.totalDurationMs = Math.max(0, totals.totalDurationMs - (Number(removed.durationMs) || 0));
      }
    }
    persistHistory();
    return { cleared: true };
  }

  return {
    begin,
    update,
    finish,
    fail,
    snapshot,
    clear,
    withToolScope,
    currentToolScope,
  };
}
