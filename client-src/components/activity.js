/** Row summary badges and live Activity Panel (right sidebar & workspace tab). */
import { h, useState, useEffect, noop } from "../react-runtime.js";
import { tOf } from "../i18n.js";
import { CSS } from "../styles.js";
import { bridgePost } from "../api.js";
import {
  isObject,
  useFormSnapshot,
  draftFromSnapshots,
  resolveActivitySessionSelection,
  formatSessionOptionLabel,
  formatRunStageLabel,
} from "../config.js";
import { GlobeSearchIcon } from "./primitives.js";
export function EasySearchRowSummary(props) {
  const pluginSnap = useFormSnapshot(props && props.pluginForm);
  const webSnap = useFormSnapshot(props && props.webForm);
  const t = tOf(props);
  const draft = draftFromSnapshots(pluginSnap, webSnap);
  const easyActive = draft.searchProvider === "easy-websearch" && draft.fetchProvider === "easy-websearch";
  return h(
    "div",
    { className: "dsh-es-row-summary" },
    h(
      "span",
      { className: `dsh-es-status dsh-es-status--${easyActive ? "active" : "other"}` },
      easyActive ? t("active") : t("otherProvider"),
    ),
    h("span", { className: "dsh-es-pill" }, draft.fast ? t("rowSummaryFast") : t("rowSummaryAuto")),
    h(
      "span",
      { className: "dsh-es-pill" },
      draft.enableDeepResearch ? t("rowSummaryResearchOn") : t("rowSummaryResearchOff"),
    ),
  );
}

export function EasySearchActivityTitle(props) {
  const t = tOf(props);
  return h(
    "span",
    { className: "dsh-es-activity-title" },
    h(GlobeSearchIcon, { size: 14 }),
    h("span", null, t("activityTitle")),
  );
}

export const ACTIVITY_FILTERS = Object.freeze([
  { value: "all", labelKey: "activityFilterAll" },
  { value: "search", labelKey: "activityFilterSearch" },
  { value: "fetch", labelKey: "activityFilterFetch" },
  { value: "research", labelKey: "activityFilterResearch" },
]);

export function EasySearchActivityPanel(props) {
  const t = tOf(props);
  const activeSessionId = String((props && (props.activeSessionId || props.sessionId)) || "").trim();
  const dataState = useState({
    loaded: false,
    inFlight: [],
    history: [],
    stats: null,
    engineStats: [],
    sessions: [],
    error: "",
  });
  const filterState = useState("all");
  const sessionState = useState(activeSessionId);
  const manualSessionState = useState(false);
  const requestState = useState({ seq: 0 });
  const rerunState = useState("");
  const requestRef = requestState[0];
  const rerunningId = String(rerunState[0] || "");
  const setRerunningId = typeof rerunState[1] === "function" ? rerunState[1] : noop;
  const data = dataState[0] || {
    loaded: false,
    inFlight: [],
    history: [],
    stats: null,
    engineStats: [],
    sessions: [],
    error: "",
  };
  const setData = typeof dataState[1] === "function" ? dataState[1] : noop;
  const filter = filterState[0] || "all";
  const setFilter = typeof filterState[1] === "function" ? filterState[1] : noop;
  const selectedSessionId = String(sessionState[0] || "");
  const setSelectedSessionId = typeof sessionState[1] === "function" ? sessionState[1] : noop;
  const manualSessionOverride = Boolean(manualSessionState[0]);
  const setManualSessionOverride = typeof manualSessionState[1] === "function" ? manualSessionState[1] : noop;
  const sessionId = resolveActivitySessionSelection({
    activeSessionId,
    selectedSessionId,
    manualOverride: manualSessionOverride,
  });

  // Follow chat session switches automatically until the user manually picks another filter.
  useEffect(() => {
    if (!manualSessionOverride && activeSessionId && selectedSessionId !== activeSessionId) {
      setSelectedSessionId(activeSessionId);
    }
  }, [activeSessionId, manualSessionOverride]);

  const refresh = () => {
    const seq = ++requestRef.seq;
    bridgePost("activity", sessionId ? { sessionId } : {}).then((res) => {
      if (seq !== requestRef.seq) return;
      if (res && res.ok) {
        setData({
          loaded: true,
          inFlight: Array.isArray(res.inFlight) ? res.inFlight : [],
          history: Array.isArray(res.history) ? res.history : [],
          stats: isObject(res.stats) ? res.stats : null,
          engineStats: Array.isArray(res.engineStats) ? res.engineStats : [],
          sessions: Array.isArray(res.sessions)
            ? res.sessions.map((id) => String(id || "").trim()).filter(Boolean)
            : [],
          error: "",
        });
      } else {
        setData({
          loaded: true,
          inFlight: [],
          history: [],
          stats: null,
          engineStats: [],
          sessions: [],
          error: (res && res.error) || "",
        });
      }
    });
  };

  const clearHistory = () => {
    bridgePost("activity-clear", sessionId ? { sessionId } : {}).then(() => refresh());
  };

  const rerunItem = async (run) => {
    if (!run || rerunningId) return;
    const rawTarget = String(run.target || "").trim();
    if (!rawTarget) return;
    setRerunningId(run.id);
    try {
      if (run.kind === "fetch") {
        await bridgePost("test-fetch", run.via === "local-browser" ? { url: rawTarget, useBrowser: true } : { url: rawTarget });
      } else if (run.kind === "search" || run.kind === "test") {
        const cleaned = rawTarget.replace(/^\[[^\]]+\]\s*/, "").trim();
        if (cleaned) await bridgePost("test-search", { query: cleaned, fast: true });
      }
    } finally {
      setRerunningId("");
      refresh();
    }
  };

  // Visibility-aware adaptive polling: 1s while runs are in-flight for live
  // deep_research / browser-fallback progress, 2.5s when idle, paused when hidden.
  const hasInFlight = Array.isArray(data.inFlight) && data.inFlight.length > 0;
  useEffect(() => {
    const doc = typeof document !== "undefined" ? document : null;
    const hidden = () => Boolean(doc && doc.visibilityState === "hidden");
    let timer = null;
    const intervalMs = hasInFlight ? 1000 : 2500;
    const stop = () => {
      if (timer !== null) {
        clearInterval(timer);
        timer = null;
      }
    };
    const start = () => {
      if (timer !== null) return;
      timer = setInterval(() => {
        if (!hidden()) refresh();
      }, intervalMs);
    };
    const onVisibility = () => {
      if (!doc) return;
      if (doc.visibilityState === "visible") {
        refresh();
        start();
      } else {
        stop();
      }
    };

    refresh();
    if (!hidden()) start();
    if (doc && typeof doc.addEventListener === "function") {
      doc.addEventListener("visibilitychange", onVisibility);
    }
    return () => {
      requestRef.seq += 1;
      stop();
      if (doc && typeof doc.removeEventListener === "function") {
        doc.removeEventListener("visibilitychange", onVisibility);
      }
    };
  }, [sessionId, hasInFlight]);

  const renderRun = (run) => {
    const badgeClass = run.status === "ok"
      ? "dsh-es-pill dsh-es-pill--ok"
      : run.status === "running"
        ? "dsh-es-pill dsh-es-pill--warn"
        : "dsh-es-pill dsh-es-pill--err";
    const statusLabel = run.status === "ok"
      ? t("activityStatusOk")
      : run.status === "running"
        ? t("activityStatusRunning")
        : run.status === "aborted"
          ? t("activityStatusAborted")
          : t("activityStatusError");
    const canRerun = run.status !== "running"
      && (run.kind === "search" || run.kind === "test" || run.kind === "fetch")
      && Boolean(String(run.target || "").trim());
    return h(
      "article",
      { key: run.id, className: "dsh-es-activity-item" },
      h(
        "div",
        { className: "dsh-es-activity-meta" },
        h(
          "span",
          { className: "dsh-es-label-line" },
          h("span", { className: "dsh-es-pill" }, run.kind),
          run.cacheHit === true ? h("span", { className: "dsh-es-pill dsh-es-pill--ok" }, t("cacheHit")) : null,
        ),
        h(
          "span",
          { className: "dsh-es-label-line" },
          canRerun
            ? h(
              "button",
              {
                type: "button",
                className: "dsh-es-chip dsh-es-chip--tiny",
                disabled: Boolean(rerunningId),
                onClick: () => rerunItem(run),
              },
              rerunningId === run.id ? t("activityRerunning") : t("activityRerun"),
            )
            : null,
          h("span", { className: badgeClass }, `${statusLabel} · ${run.durationMs || 0}ms`),
        ),
      ),
      h("div", { className: "dsh-es-activity-target" }, run.target || run.kind),
      run.status === "running" && (run.stage || run.detail || isObject(run.progress))
        ? (() => {
          const stageLabel = formatRunStageLabel(run.stage, t);
          const prog = isObject(run.progress) ? run.progress : null;
          const total = prog && Number(prog.total) > 0 ? Math.trunc(Number(prog.total)) : 0;
          const completed = prog && Number.isFinite(Number(prog.completed)) ? Math.min(Math.max(Math.trunc(Number(prog.completed)), 0), total) : 0;
          const pct = total > 0 ? Math.max(8, Math.round((completed / total) * 100)) : 0;
          return h(
            "div",
            { className: "dsh-es-progress-wrap", "data-dsh-easysearch-progress": run.stage || "running" },
            h(
              "div",
              { className: "dsh-es-progress-head" },
              stageLabel ? h("span", { className: "dsh-es-pill dsh-es-pill--warn" }, stageLabel) : null,
              total > 0 ? h("span", null, `${completed}/${total}`) : null,
            ),
            total > 0
              ? h(
                "div",
                { className: "dsh-es-progress-track", "aria-hidden": "true" },
                h("div", { className: "dsh-es-progress-fill", style: { width: `${pct}%` } }),
              )
              : null,
            run.detail ? h("div", { className: "dsh-es-stage-detail", title: run.detail }, run.detail) : null,
          );
        })()
        : null,
      Array.isArray(run.engines) && run.engines.length > 0
        ? h("div", { className: "dsh-es-activity-meta" }, h("span", null, run.engines.join(" · ")))
        : null,
      Array.isArray(run.enginesFailed) && run.enginesFailed.length > 0
        ? h(
          "div",
          { className: "dsh-es-activity-meta" },
          h("span", { className: "dsh-es-pill dsh-es-pill--warn" }, `${t("activityFailedEngines")}: ${run.enginesFailed.join(", ")}`),
        )
        : null,
      run.via
        ? h("div", { className: "dsh-es-activity-meta" }, h("span", null, `via ${run.via}`))
        : null,
      run.error ? h("p", { className: "dsh-es-error" }, run.error) : null,
      Array.isArray(run.sources) && run.sources.length > 0
        ? h(
          "ul",
          { className: "dsh-es-result-list" },
          ...run.sources.slice(0, 4).map((src, i) => h(
            "li",
            { key: src.url || i, className: "dsh-es-result-item" },
            h(
              "a",
              {
                className: "dsh-es-result-link",
                href: src.url,
                target: "_blank",
                rel: "noreferrer noopener",
              },
              src.title || src.url,
            ),
          )),
        )
        : null,
    );
  };

  const matchesFilter = (run) => {
    if (filter === "all") return true;
    const kind = run && run.kind;
    if (filter === "search") {
      return kind === "search" || kind === "test" || kind === "cache" || kind === "advanced" || kind === "domain";
    }
    return kind === filter;
  };
  const inFlightRows = data.inFlight.filter(matchesFilter);
  const historyRows = data.history.filter(matchesFilter);
  const stats = isObject(data.stats) ? data.stats : null;
  const rawSessions = Array.isArray(data.sessions) ? data.sessions : [];
  const sessions = activeSessionId
    ? [activeSessionId, ...rawSessions.filter((id) => id !== activeSessionId)]
    : rawSessions;
  const engineStats = Array.isArray(data.engineStats) ? data.engineStats : [];
  const engineLeaders = engineStats
    .slice()
    .sort((left, right) => (Number(right.total) || 0) - (Number(left.total) || 0)
      || (Number(right.successRate) || 0) - (Number(left.successRate) || 0))
    .slice(0, 6);

  return h(
    "div",
    { className: "dsh-es-activity-root", "data-dsh-easysearch-activity": "true" },
    h("style", { key: "style" }, CSS),
    h(
      "div",
      { className: "dsh-es-activity-head" },
      h("span", { className: "dsh-es-activity-title" }, h(GlobeSearchIcon, { size: 15 }), t("activityTitle")),
      h(
        "div",
        { className: "dsh-es-cred-actions" },
        h("button", { type: "button", className: "dsh-es-btn dsh-es-btn--ghost", onClick: refresh }, t("activityRefresh")),
        h("button", { type: "button", className: "dsh-es-btn dsh-es-btn--ghost", onClick: clearHistory }, t("activityClear")),
      ),
    ),
    h(
      "div",
      { className: "dsh-es-activity-filters", role: "group", "aria-label": t("activityRecent") },
      ...ACTIVITY_FILTERS.map((entry) => h(
        "button",
        {
          key: entry.value,
          type: "button",
          className: "dsh-es-chip",
          "aria-pressed": filter === entry.value ? "true" : "false",
          onClick: () => setFilter(entry.value),
        },
        t(entry.labelKey),
      )),
    ),
    sessions.length > 0
      ? h(
        "label",
        { className: "dsh-es-session-filter" },
        h("span", { className: "dsh-es-hint dsh-es-session-filter-label" }, t("activitySessionLabel")),
        h(
          "select",
          {
            className: "dsh-es-select dsh-es-select--compact",
            value: sessionId,
            "aria-label": t("activitySessionLabel"),
            onChange: (ev) => {
              const next = String(ev && ev.target ? ev.target.value : "");
              setSelectedSessionId(next);
              setManualSessionOverride(Boolean(activeSessionId && next !== activeSessionId));
            },
          },
          h("option", { value: "" }, t("activitySessionAll")),
          ...sessions.map((id) => h("option", { key: id, value: id }, formatSessionOptionLabel(id, activeSessionId, t))),
        ),
        activeSessionId && sessionId !== activeSessionId
          ? h(
            "button",
            {
              type: "button",
              className: "dsh-es-chip dsh-es-chip--tiny",
              onClick: () => {
                setSelectedSessionId(activeSessionId);
                setManualSessionOverride(false);
              },
            },
            t("activityFollowSession"),
          )
          : null,
      )
      : null,
    engineLeaders.length > 0
      ? h(
        "div",
        { className: "dsh-es-leaderboard", "aria-label": t("engineStatsTitle") },
        h("span", { className: "dsh-es-leaderboard-title" }, t("engineStatsTitle")),
        ...engineLeaders.map((row) => {
          const rate = Number(row.successRate);
          const pct = Number.isFinite(rate) ? Math.round(Math.min(Math.max(rate, 0), 1) * 100) : 0;
          const avg = Math.round(Number(row.avgDurationMs) || 0);
          const calls = Math.max(0, Math.round(Number(row.total) || 0));
          return h(
            "div",
            { key: row.engine, className: "dsh-es-leader" },
            h("span", { className: "dsh-es-leader-engine" }, String(row.engine || "")),
            h("span", { className: "dsh-es-leader-rate", title: t("engineStatsRate") }, `${pct}%`),
            h(
              "span",
              { className: "dsh-es-leader-track", "aria-hidden": "true" },
              h("span", { className: "dsh-es-leader-fill", style: { width: `${pct}%` } }),
            ),
            h("span", { className: "dsh-es-leader-avg", title: t("engineStatsAvg") }, `${avg}ms`),
            h("span", { className: "dsh-es-leader-calls" }, `${calls} ${t("engineStatsCalls")}`),
          );
        }),
      )
      : null,
    stats
      ? h(
        "div",
        { className: "dsh-es-statsbar", "aria-live": "polite" },
        h("span", { className: "dsh-es-metric" }, h("strong", null, Number(stats.total) || 0), t("activityStatsTotal")),
        h("span", { className: "dsh-es-metric" }, h("strong", null, Number(stats.cacheHits) || 0), t("activityStatsCacheHits")),
        h("span", { className: "dsh-es-metric" }, h("strong", null, `${Number(stats.avgDurationMs) || 0}ms`), t("activityStatsAvg")),
      )
      : null,
    inFlightRows.length > 0
      ? h(
        "section",
        { className: "dsh-es-activity-list" },
        h("span", { className: "dsh-es-hint" }, `${t("activityInFlight")} (${inFlightRows.length})`),
        ...inFlightRows.map(renderRun),
      )
      : null,
    historyRows.length > 0
      ? h(
        "section",
        { className: "dsh-es-activity-list" },
        h("span", { className: "dsh-es-hint" }, `${t("activityRecent")} (${historyRows.length})`),
        ...historyRows.map(renderRun),
      )
      : h(
        "p",
        { className: "dsh-es-hint" },
        data.loaded
          ? (data.history.length > 0 ? t("activityNoMatch") : t("activityEmpty"))
          : t("loading"),
      ),
  );
}