/** Visual 74-engine matrix, tier filtering, cooldown badges, and allowlist toggle card. */
import { h, useState, useEffect, noop } from "../react-runtime.js";
import { tOf } from "../i18n.js";
import { bridgePost } from "../api.js";
import {
  parseAllowlist,
  engineRowsFromResponse,
  engineSummaryFromResponse,
  engineTierGroup,
  engineMatchesFilter,
} from "../config.js";
import { SettingsCard } from "./primitives.js";
export const ENGINE_FILTERS = Object.freeze([
  { value: "all", labelKey: "enginesFilterAll" },
  { value: "keyless", labelKey: "enginesFilterKeyless" },
  { value: "vertical", labelKey: "enginesFilterVertical" },
  { value: "keyed", labelKey: "enginesFilterKeyed" },
  { value: "cooling", labelKey: "enginesFilterCooling" },
]);

export function engineTierClass(tier) {
  const group = engineTierGroup(tier);
  if (group === "keyless") return "dsh-es-pill dsh-es-pill--ok";
  if (group === "vertical") return "dsh-es-pill dsh-es-pill--warn";
  return "dsh-es-pill";
}

export function engineTierLabel(tier, t) {
  const group = engineTierGroup(tier);
  if (group === "keyless") return t("enginesTierKeyless");
  if (group === "vertical") return t("enginesTierVertical");
  return t("enginesTierKeyed");
}

export function EngineMatrixCard(props) {
  const t = tOf(props);
  const dataState = useState({
    loaded: false,
    running: false,
    rows: [],
    summary: { total: 0, ready: 0, cooling: 0 },
    error: "",
  });
  const filterState = useState("all");
  const queryState = useState("");
  const clearState = useState({ all: false, one: "" });

  const data = dataState[0] || { loaded: false, running: false, rows: [], summary: { total: 0, ready: 0, cooling: 0 }, error: "" };
  const setData = typeof dataState[1] === "function" ? dataState[1] : noop;
  const filter = filterState[0] || "all";
  const setFilter = typeof filterState[1] === "function" ? filterState[1] : noop;
  const query = String(queryState[0] || "");
  const setQuery = typeof queryState[1] === "function" ? queryState[1] : noop;
  const clearing = clearState[0] || { all: false, one: "" };
  const setClearing = typeof clearState[1] === "function" ? clearState[1] : noop;

  const applyResponse = (res) => {
    if (res && res.ok) {
      const rows = engineRowsFromResponse(res);
      setData({
        loaded: true,
        running: false,
        rows,
        summary: engineSummaryFromResponse(res, rows),
        error: "",
      });
    } else {
      setData({
        loaded: true,
        running: false,
        rows: [],
        summary: { total: 0, ready: 0, cooling: 0 },
        error: (res && res.error) || t("enginesLoadFailed"),
      });
    }
  };

  const refresh = async () => {
    if (data.running) return;
    setData((prev) => ({ ...prev, running: true, error: "" }));
    const res = await bridgePost("engines", {});
    applyResponse(res);
  };

  useEffect(() => {
    let alive = true;
    bridgePost("engines", {}).then((res) => {
      if (alive) applyResponse(res);
    });
    return () => { alive = false; };
  }, []);

  const clearAll = async () => {
    if (clearing.all) return;
    setClearing({ all: true, one: "" });
    const res = await bridgePost("cooldown-clear", {});
    setClearing({ all: false, one: "" });
    if (res && res.ok) {
      if (Array.isArray(res.engines)) applyResponse(res);
      else applyResponse(await bridgePost("engines", {}));
    } else {
      setData((prev) => ({ ...prev, error: (res && res.error) || t("enginesClearFailed") }));
    }
  };

  const clearOne = async (name) => {
    if (clearing.one) return;
    setClearing({ all: false, one: name });
    const res = await bridgePost("cooldown-clear", { engine: name });
    setClearing({ all: false, one: "" });
    if (res && res.ok) {
      if (Array.isArray(res.engines)) applyResponse(res);
      else applyResponse(await bridgePost("engines", {}));
    } else {
      setData((prev) => ({ ...prev, error: (res && res.error) || t("enginesClearFailed") }));
    }
  };

  const canToggle = typeof props.onToggleEngine === "function" && !props.disabled;
  const selectedNames = new Set(parseAllowlist(props.allowlist).map((name) => name.toLowerCase()));
  const normalizedQuery = query.trim().toLowerCase();
  const visibleRows = data.rows.filter((row) => engineMatchesFilter(row, filter, normalizedQuery));
  const summary = data.summary || { total: 0, ready: 0, cooling: 0 };

  return h(
    SettingsCard,
    {
      titleId: "section-engines-title",
      title: t("enginesTitle"),
      hint: t("engineMatrixHint"),
      actions: h(
        "button",
        {
          type: "button",
          className: "dsh-es-btn dsh-es-btn--secondary dsh-es-btn--sm",
          disabled: data.running,
          onClick: refresh,
        },
        data.running ? t("enginesRefreshing") : t("enginesRefresh"),
      ),
    },
    h(
      "div",
      { className: "dsh-es-metrics", "aria-live": "polite" },
      h("span", { className: "dsh-es-metric" }, h("strong", null, summary.total), t("enginesSummaryTotal")),
      h("span", { className: "dsh-es-metric" }, h("strong", null, summary.ready), t("enginesSummaryReady")),
      h("span", { className: "dsh-es-metric" }, h("strong", null, summary.cooling), t("enginesSummaryCooling")),
      h(
        "button",
        {
          type: "button",
          className: "dsh-es-btn dsh-es-btn--ghost dsh-es-btn--sm",
          disabled: clearing.all || summary.cooling === 0,
          onClick: clearAll,
        },
        clearing.all ? t("enginesClearingAll") : t("enginesClearAll"),
      ),
    ),
    h(
      "div",
      { className: "dsh-es-matrix-toolbar" },
      h("input", {
        type: "search",
        className: "dsh-es-input",
        value: query,
        placeholder: t("enginesFilterPlaceholder"),
        "aria-label": t("enginesFilterPlaceholder"),
        onChange: (ev) => setQuery(ev.target.value),
      }),
      h(
        "div",
        { className: "dsh-es-chips", role: "group", "aria-label": t("enginesFilterPlaceholder") },
        ...ENGINE_FILTERS.map((entry) => h(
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
    ),
    data.error ? h("p", { className: "dsh-es-error", role: "alert" }, data.error) : null,
    !data.loaded
      ? h("p", { className: "dsh-es-hint" }, t("enginesLoading"))
      : visibleRows.length === 0
        ? h("p", { className: "dsh-es-hint" }, t("enginesEmpty"))
        : h(
          "div",
          { className: "dsh-es-matrix-grid" },
          ...visibleRows.map((row) => {
            const selected = selectedNames.has(row.name.toLowerCase());
            const busy = clearing.one === row.name;
            return h(
              "div",
              {
                key: row.name,
                className: "dsh-es-engine-card",
                "data-selected": selected ? "true" : "false",
              },
              h(
                "button",
                {
                  type: "button",
                  className: "dsh-es-engine-card-main",
                  "aria-pressed": selected ? "true" : "false",
                  disabled: !canToggle,
                  title: t("enginesToggleHint"),
                  onClick: () => {
                    if (canToggle) props.onToggleEngine(row.name);
                  },
                },
                h("span", { className: "dsh-es-engine-name" }, row.name),
                h("span", { className: engineTierClass(row.tier) }, engineTierLabel(row.tier, t)),
                row.since ? h("span", { className: "dsh-es-badge" }, t("enginesSince")) : null,
              ),
              row.cooling
                ? h(
                  "div",
                  { className: "dsh-es-engine-cooling" },
                  h(
                    "span",
                    { className: "dsh-es-pill dsh-es-pill--warn" },
                    `${t("enginesCoolingFor")} (${row.coolingSec}s)`,
                  ),
                  h(
                    "button",
                    {
                      type: "button",
                      className: "dsh-es-chip dsh-es-chip--tiny",
                      disabled: Boolean(clearing.one) || clearing.all,
                      "aria-label": `${t("enginesClearOne")}: ${row.name}`,
                      title: t("enginesClearOne"),
                      onClick: () => clearOne(row.name),
                    },
                    busy ? "…" : "×",
                  ),
                )
                : null,
            );
          }),
        ),
    h("p", { className: "dsh-es-hint" }, t("enginesToggleHint")),
  );
}