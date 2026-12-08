/** Engine health doctor, redacted diagnostics export, live search/fetch tester, and local research cache manager. */
import { h, useState, useEffect, noop } from "../react-runtime.js";
import { tOf } from "../i18n.js";
import { bridgePost } from "../api.js";
import {
  isObject,
  firstString,
  firstNumber,
  cachePagesFromResponse,
  cacheSummaryFromResponse,
  formatCacheSize,
} from "../config.js";
import { SettingsCard } from "./primitives.js";
export function DiagnosticsCard(props) {
  const t = tOf(props);
  const docState = useState({ running: false, report: null, error: "" });
  const clearCoolState = useState(false);
  const queryState = useState("DeepSeek Harness");
  const engineState = useState("");
  const testState = useState({ running: false, result: null, error: "" });
  const fetchUrlState = useState("https://example.com");
  const fetchState = useState({ running: false, result: null, error: "" });
  const fetchBrowserState = useState(false);
  const cacheState = useState({ loaded: false, running: false, summary: { count: 0, sizeKb: 0 }, pages: [], error: "" });
  const cacheQueryState = useState("");
  const cacheFirstQueryState = useState(true);
  const cacheRequestState = useState({ seq: 0 });
  const cacheExpandedState = useState({});
  const cacheDeletingState = useState("");
  const exportState = useState({ running: false, kind: "idle", message: "" });

  const doc = docState[0];
  const setDoc = typeof docState[1] === "function" ? docState[1] : noop;
  const clearCooldown = Boolean(clearCoolState[0]);
  const setClearCooldown = typeof clearCoolState[1] === "function" ? clearCoolState[1] : noop;
  const testQuery = queryState[0];
  const setTestQuery = typeof queryState[1] === "function" ? queryState[1] : noop;
  const testEngine = engineState[0];
  const setTestEngine = typeof engineState[1] === "function" ? engineState[1] : noop;
  const testRes = testState[0];
  const setTestRes = typeof testState[1] === "function" ? testState[1] : noop;
  const fetchUrl = String(fetchUrlState[0] || "");
  const setFetchUrl = typeof fetchUrlState[1] === "function" ? fetchUrlState[1] : noop;
  const fetchRes = fetchState[0] || { running: false, result: null, error: "" };
  const setFetchRes = typeof fetchState[1] === "function" ? fetchState[1] : noop;
  const useBrowser = Boolean(fetchBrowserState[0]);
  const setUseBrowser = typeof fetchBrowserState[1] === "function" ? fetchBrowserState[1] : noop;
  const researchCache = cacheState[0] || { loaded: false, running: false, summary: { count: 0, sizeKb: 0 }, pages: [], error: "" };
  const setResearchCache = typeof cacheState[1] === "function" ? cacheState[1] : noop;
  const cacheQuery = String(cacheQueryState[0] || "");
  const setCacheQuery = typeof cacheQueryState[1] === "function" ? cacheQueryState[1] : noop;
  const cacheFirstQuery = Boolean(cacheFirstQueryState[0]);
  const setCacheFirstQuery = typeof cacheFirstQueryState[1] === "function" ? cacheFirstQueryState[1] : noop;
  const cacheRequestRef = cacheRequestState[0] || { seq: 0 };
  const cacheExpanded = cacheExpandedState[0] || {};
  const setCacheExpanded = typeof cacheExpandedState[1] === "function" ? cacheExpandedState[1] : noop;
  const cacheDeleting = String(cacheDeletingState[0] || "");
  const setCacheDeleting = typeof cacheDeletingState[1] === "function" ? cacheDeletingState[1] : noop;
  const exportStatus = exportState[0] || { running: false, kind: "idle", message: "" };
  const setExportStatus = typeof exportState[1] === "function" ? exportState[1] : noop;

  const runDoctorCheck = async () => {
    if (doc.running) return;
    setDoc({ running: true, report: doc.report, error: "" });
    const res = await bridgePost("doctor", { clearCooldown });
    if (res && res.ok && res.report) {
      setDoc({ running: false, report: res.report, error: "" });
    } else {
      setDoc({ running: false, report: null, error: (res && res.error) || t("saveFailed") });
    }
  };

  const runLiveTest = async () => {
    if (testRes.running || !String(testQuery || "").trim()) return;
    setTestRes({ running: true, result: null, error: "" });
    const res = await bridgePost("test-search", {
      query: String(testQuery).trim(),
      engine: String(testEngine || "").trim(),
      fast: true,
    });
    if (res && res.status === 200) {
      setTestRes({ running: false, result: res, error: "" });
    } else {
      setTestRes({ running: false, result: null, error: (res && res.error) || t("saveFailed") });
    }
  };

  const report = doc.report;
  const summary = (report && report.summary) || {};
  const tr = testRes.result;

  const loadResearchCache = async (queryText) => {
    const text = String(queryText || "").trim();
    const seq = cacheRequestRef.seq + 1;
    cacheRequestRef.seq = seq;
    const res = await bridgePost("research-cache", text ? { query: text } : {});
    if (seq !== cacheRequestRef.seq) return;
    if (res && res.ok) {
      const pages = cachePagesFromResponse(res);
      setResearchCache({
        loaded: true,
        running: false,
        summary: cacheSummaryFromResponse(res, pages),
        pages,
        error: "",
      });
    } else {
      setResearchCache({
        loaded: true,
        running: false,
        summary: { count: 0, sizeKb: 0 },
        pages: [],
        error: (res && res.error) || t("researchCacheLoadFailed"),
      });
    }
  };

  useEffect(() => {
    if (cacheFirstQuery) {
      setCacheFirstQuery(false);
      return undefined;
    }
    const timer = setTimeout(() => {
      setResearchCache((prev) => ({ ...prev, running: true, error: "" }));
      loadResearchCache(cacheQuery);
    }, 300);
    return () => clearTimeout(timer);
  }, [cacheQuery]);

  useEffect(() => {
    let alive = true;
    bridgePost("research-cache", {}).then((res) => {
      if (!alive) return;
      if (res && res.ok) {
        const pages = cachePagesFromResponse(res);
        setResearchCache({
          loaded: true,
          running: false,
          summary: cacheSummaryFromResponse(res, pages),
          pages,
          error: "",
        });
      } else {
        setResearchCache({
          loaded: true,
          running: false,
          summary: { count: 0, sizeKb: 0 },
          pages: [],
          error: (res && res.error) || t("researchCacheLoadFailed"),
        });
      }
    });
    return () => { alive = false; };
  }, []);

  const runFetchTest = async () => {
    const url = String(fetchUrl || "").trim();
    if (fetchRes.running || !url) return;
    setFetchRes({ running: true, result: null, error: "" });
    const res = await bridgePost("test-fetch", useBrowser ? { url, useBrowser: true } : { url });
    if (res && res.ok !== false && res.status !== 0) {
      setFetchRes({ running: false, result: res, error: "" });
      // Keep the Local Research Cache summary in sync with pages newly saved by fetch.
      loadResearchCache(cacheQuery);
    } else {
      setFetchRes({ running: false, result: null, error: (res && res.error) || t("fetchFailed") });
    }
  };

  const deleteResearchCachePage = async (url) => {
    if (!url || cacheDeleting) return;
    setCacheDeleting(url);
    const res = await bridgePost("research-cache-delete", { url });
    setCacheDeleting("");
    if (res && res.ok) {
      await loadResearchCache(cacheQuery);
    } else {
      setResearchCache((prev) => ({
        ...prev,
        error: (res && res.error) || t("researchCacheDeleteFailed"),
      }));
    }
  };

  const exportDiagnostics = async () => {
    if (exportStatus.running) return;
    setExportStatus({ running: true, kind: "idle", message: "" });
    const res = await bridgePost("diagnostics-export", {});
    if (!res || !res.ok || !res.bundle) {
      setExportStatus({ running: false, kind: "err", message: (res && res.error) || t("diagExportFailed") });
      return;
    }
    const payload = doc.report ? { ...res.bundle, lastDoctorReport: doc.report } : res.bundle;
    const text = JSON.stringify(payload, null, 2);
    let downloaded = false;
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
        await navigator.clipboard.writeText(text);
      }
    } catch {
      // Clipboard may be restricted; still offer file download below.
    }
    try {
      if (typeof document !== "undefined" && typeof Blob === "function" && typeof URL !== "undefined" && typeof URL.createObjectURL === "function") {
        const blob = new Blob([text], { type: "application/json;charset=utf-8" });
        const objUrl = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = objUrl;
        link.download = "dsh-easysearch-diagnostics.json";
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        setTimeout(() => URL.revokeObjectURL(objUrl), 2000);
        downloaded = true;
      }
    } catch {
      downloaded = false;
    }
    setExportStatus({
      running: false,
      kind: "ok",
      message: downloaded ? t("diagExported") : t("diagExportCopied"),
    });
  };

  const clearResearchCache = async () => {
    if (researchCache.running) return;
    setResearchCache({ ...researchCache, running: true, error: "" });
    const res = await bridgePost("research-cache-clear", {});
    if (res && res.ok) {
      setCacheQuery("");
      await loadResearchCache("");
    } else {
      setResearchCache({ ...researchCache, running: false, error: (res && res.error) || t("researchCacheClearFailed") });
    }
  };

  const fetchResult = fetchRes.result;
  const fetchVia = fetchResult ? firstString(fetchResult, ["via", "provider", "engine"]) : "";
  const fetchStatus = fetchResult ? firstNumber(fetchResult, ["statusCode", "httpStatus", "status"]) : null;
  const fetchChars = fetchResult ? firstNumber(fetchResult, ["chars", "length", "charCount", "size"]) : null;
  const fetchMs = fetchResult ? firstNumber(fetchResult, ["durationMs", "ms", "elapsedMs"]) : null;
  const fetchPreview = fetchResult ? firstString(fetchResult, ["preview", "markdown", "content", "text"]) : "";
  const fetchPreviewTruncated = Boolean(fetchResult && (fetchResult.truncated === true || fetchResult.previewTruncated === true))
    || fetchPreview.length > 20000;
  const fetchPreviewText = fetchPreview.length > 20000 ? fetchPreview.slice(0, 20000) : fetchPreview;
  const cacheSummary = researchCache.summary || { count: 0, sizeKb: 0 };

  const fetchSection = h(
    "div",
    { className: "dsh-es-stack" },
    h("hr", { className: "dsh-es-section-divider" }),
    h("h4", { className: "dsh-es-subhead" }, t("fetchTitle")),
    h("p", { className: "dsh-es-hint" }, t("fetchHint")),
    h(
      "div",
      { className: "dsh-es-test-form dsh-es-fetch-form" },
      h("input", {
        type: "url",
        className: "dsh-es-input",
        value: fetchUrl,
        placeholder: t("fetchUrlPlaceholder"),
        disabled: fetchRes.running,
        "aria-label": t("fetchUrlPlaceholder"),
        onChange: (ev) => setFetchUrl(ev.target.value),
        onKeyDown: (ev) => {
          if (ev.key === "Enter" && !fetchRes.running && String(fetchUrl || "").trim()) {
            ev.preventDefault();
            runFetchTest();
          }
        },
      }),
      h(
        "label",
        { className: "dsh-es-check dsh-es-check--compact" },
        h("input", {
          type: "checkbox",
          checked: useBrowser,
          disabled: fetchRes.running,
          onChange: (ev) => setUseBrowser(Boolean(ev.target.checked)),
        }),
        h("span", null, t("fetchUseBrowser")),
      ),
      h(
        "button",
        {
          type: "button",
          className: "dsh-es-btn dsh-es-btn--primary",
          disabled: fetchRes.running || !String(fetchUrl || "").trim(),
          onClick: runFetchTest,
        },
        fetchRes.running ? t("fetchRunning") : t("fetchRun"),
      ),
    ),
    fetchRes.error ? h("p", { className: "dsh-es-error", role: "alert" }, fetchRes.error) : null,
    fetchResult
      ? h(
        "div",
        { className: "dsh-es-test-box" },
        h(
          "div",
          { className: "dsh-es-test-head" },
          fetchVia ? h("span", { className: "dsh-es-pill dsh-es-pill--ok" }, `${t("fetchVia")} ${fetchVia}`) : null,
          fetchStatus !== null ? h("span", null, `${t("fetchStatus")} ${fetchStatus}`) : null,
          fetchChars !== null ? h("span", null, `${fetchChars} ${t("fetchChars")}`) : null,
          fetchMs !== null ? h("span", null, `${t("fetchDuration")} ${fetchMs}ms`) : null,
        ),
        fetchPreviewText
          ? h("pre", { className: "dsh-es-fetch-preview dsh-es-pre", "aria-label": t("fetchPreview") }, fetchPreviewText)
          : h("p", { className: "dsh-es-hint" }, t("fetchNoPreview")),
        fetchPreviewTruncated
          ? h("p", { className: "dsh-es-hint" }, t("fetchPreviewTruncated"))
          : null,
      )
      : null,
  );

  const cacheSection = h(
    "div",
    { className: "dsh-es-stack" },
    h("hr", { className: "dsh-es-section-divider" }),
    h("h4", { className: "dsh-es-subhead" }, t("researchCacheTitle")),
    h("p", { className: "dsh-es-hint" }, t("researchCacheHint")),
    h(
      "div",
      { className: "dsh-es-metrics", "aria-live": "polite" },
      h("span", { className: "dsh-es-metric" }, h("strong", null, cacheSummary.count), t("researchCachePages")),
      h("span", { className: "dsh-es-metric" }, h("strong", null, formatCacheSize(cacheSummary.sizeKb)), t("researchCacheSize")),
      h(
        "button",
        {
          type: "button",
          className: "dsh-es-btn dsh-es-btn--ghost dsh-es-btn--sm",
          disabled: researchCache.running || cacheSummary.count === 0,
          onClick: clearResearchCache,
        },
        researchCache.running ? t("researchCacheClearing") : t("researchCacheClear"),
      ),
    ),
    h(
      "div",
      { className: "dsh-es-cache-search" },
      h("input", {
        type: "search",
        className: "dsh-es-input",
        value: cacheQuery,
        placeholder: t("researchCacheSearchPlaceholder"),
        "aria-label": t("researchCacheSearchPlaceholder"),
        onChange: (ev) => setCacheQuery(ev.target.value),
        onKeyDown: (ev) => {
          if (ev.key === "Enter" && !researchCache.running) {
            ev.preventDefault();
            setResearchCache((prev) => ({ ...prev, running: true, error: "" }));
            loadResearchCache(cacheQuery);
          }
        },
      }),
      h(
        "button",
        {
          type: "button",
          className: "dsh-es-btn dsh-es-btn--secondary dsh-es-btn--sm",
          disabled: researchCache.running,
          onClick: () => {
            setResearchCache((prev) => ({ ...prev, running: true, error: "" }));
            loadResearchCache(cacheQuery);
          },
        },
        researchCache.running ? t("researchCacheSearching") : t("testRun"),
      ),
    ),
    researchCache.error ? h("p", { className: "dsh-es-error", role: "alert" }, researchCache.error) : null,
    researchCache.loaded
      ? researchCache.pages.length === 0
        ? h(
          "p",
          { className: "dsh-es-hint" },
          String(cacheQuery || "").trim()
            ? t("researchCacheNoMatch")
            : (cacheSummary.count > 0 ? t("researchCachePrompt") : t("researchCacheEmpty")),
        )
        : h(
          "ul",
          { className: "dsh-es-cache-list" },
          ...researchCache.pages.slice(0, 50).map((page) => {
            const isExpanded = Boolean(cacheExpanded[page.key]);
            const previewText = page.contentPreview || page.snippet;
            const isDeleting = cacheDeleting === page.url;
            return h(
              "li",
              { key: page.key, className: "dsh-es-result-item" },
              h(
                "div",
                { className: "dsh-es-cache-item-head" },
                page.url
                  ? h(
                    "a",
                    {
                      className: "dsh-es-result-link",
                      href: page.url,
                      target: "_blank",
                      rel: "noreferrer noopener",
                    },
                    page.title,
                  )
                  : h("span", { className: "dsh-es-result-link" }, page.title),
                h(
                  "span",
                  { className: "dsh-es-cache-item-actions" },
                  page.via ? h("span", { className: "dsh-es-pill" }, page.via) : null,
                  previewText
                    ? h(
                      "button",
                      {
                        type: "button",
                        className: "dsh-es-chip dsh-es-chip--tiny",
                        "aria-expanded": isExpanded ? "true" : "false",
                        onClick: () => setCacheExpanded({ ...cacheExpanded, [page.key]: !isExpanded }),
                      },
                      isExpanded ? t("researchCacheHidePreview") : t("researchCachePreview"),
                    )
                    : null,
                  page.url
                    ? h(
                      "button",
                      {
                        type: "button",
                        className: "dsh-es-chip dsh-es-chip--tiny",
                        disabled: Boolean(cacheDeleting),
                        "aria-label": `${t("researchCacheDelete")}: ${page.title}`,
                        onClick: () => deleteResearchCachePage(page.url),
                      },
                      isDeleting ? "…" : t("researchCacheDelete"),
                    )
                    : null,
                ),
              ),
              !isExpanded && page.snippet
                ? h("span", { className: "dsh-es-result-snippet" }, page.snippet)
                : null,
              isExpanded && previewText
                ? h("pre", { className: "dsh-es-pre" }, previewText)
                : null,
            );
          }),
        )
      : h("p", { className: "dsh-es-hint" }, t("loading")),
  );

  return h(
    SettingsCard,
    {
      key: "diagnostics",
      titleId: "section-diag-title",
      title: t("diagTitle"),
      hint: t("diagHint"),
    },
    h(
      "div",
      { className: "dsh-es-diag-toolbar" },
      h(
        "button",
        {
          type: "button",
          className: "dsh-es-btn dsh-es-btn--secondary",
          disabled: doc.running,
          onClick: runDoctorCheck,
        },
        doc.running ? t("doctorRunning") : t("doctorRun"),
      ),
      h(
        "label",
        { className: "dsh-es-check" },
        h("input", {
          type: "checkbox",
          checked: clearCooldown,
          onChange: (ev) => setClearCooldown(Boolean(ev.target.checked)),
        }),
        h("span", null, t("doctorClearCooldown")),
      ),
      h(
        "button",
        {
          type: "button",
          className: "dsh-es-btn dsh-es-btn--ghost dsh-es-btn--sm",
          disabled: exportStatus.running,
          onClick: exportDiagnostics,
        },
        exportStatus.running ? t("diagExporting") : t("diagExport"),
      ),
    ),
    exportStatus.message
      ? h(
        "p",
        {
          className: exportStatus.kind === "err"
            ? "dsh-es-error"
            : "dsh-es-update-note dsh-es-update-note--ok",
          role: exportStatus.kind === "err" ? "alert" : "status",
        },
        exportStatus.message,
      )
      : null,
    doc.error ? h("p", { className: "dsh-es-error", role: "alert" }, doc.error) : null,
    report
      ? h(
        "div",
        { className: "dsh-es-stack" },
        h(
          "div",
          { className: "dsh-es-metrics" },
          h("span", { className: "dsh-es-metric" }, h("strong", null, summary.tested ?? 0), t("doctorTested")),
          h("span", { className: "dsh-es-metric" }, h("strong", null, summary.failed ?? 0), t("doctorFailed")),
          h("span", { className: "dsh-es-metric" }, h("strong", null, summary.warned ?? 0), t("doctorWarned")),
          h("span", { className: "dsh-es-metric" }, h("strong", null, summary.skipped ?? 0), t("doctorSkipped")),
          h(
            "span",
            { className: "dsh-es-metric" },
            h("strong", null, `${t("doctorProxy")}:`),
            report.proxy || t("doctorDirectProxy"),
          ),
        ),
        Array.isArray(report.engines) && report.engines.length > 0
          ? h(
            "div",
            { className: "dsh-es-engine-grid" },
            ...report.engines.slice(0, 30).map((row) => {
              const cls = row.status === "ok"
                ? "dsh-es-pill dsh-es-pill--ok"
                : row.status === "fail" || row.status === "error"
                  ? "dsh-es-pill dsh-es-pill--err"
                  : row.status === "warn"
                    ? "dsh-es-pill dsh-es-pill--warn"
                    : "dsh-es-pill";
              return h(
                "div",
                { key: row.engine, className: "dsh-es-engine-item", title: row.note || row.status },
                h("span", { className: "dsh-es-engine-name" }, row.engine),
                h(
                  "span",
                  { className: cls },
                  row.ms !== null && row.ms !== undefined ? `${row.status} ${row.ms}ms` : row.status,
                ),
              );
            }),
          )
          : null,
      )
      : null,
    h(
      "div",
      { className: "dsh-es-test-form" },
      h("input", {
        type: "text",
        className: "dsh-es-input",
        value: testQuery,
        placeholder: t("testQueryPlaceholder"),
        disabled: testRes.running,
        "aria-label": t("testQueryPlaceholder"),
        onChange: (ev) => setTestQuery(ev.target.value),
        onKeyDown: (ev) => {
          if (ev.key === "Enter" && !testRes.running && String(testQuery || "").trim()) {
            ev.preventDefault();
            runLiveTest();
          }
        },
      }),
      h("input", {
        type: "text",
        className: "dsh-es-input",
        value: testEngine,
        placeholder: t("testEnginePlaceholder"),
        disabled: testRes.running,
        "aria-label": t("testEnginePlaceholder"),
        onChange: (ev) => setTestEngine(ev.target.value),
        onKeyDown: (ev) => {
          if (ev.key === "Enter" && !testRes.running && String(testQuery || "").trim()) {
            ev.preventDefault();
            runLiveTest();
          }
        },
      }),
      h(
        "button",
        {
          type: "button",
          className: "dsh-es-btn dsh-es-btn--primary",
          disabled: testRes.running || !String(testQuery || "").trim(),
          onClick: runLiveTest,
        },
        testRes.running ? t("testRunning") : t("testRun"),
      ),
    ),
    testRes.error ? h("p", { className: "dsh-es-error", role: "alert" }, testRes.error) : null,
    tr
      ? h(
        "div",
        { className: "dsh-es-test-box" },
        h(
          "div",
          { className: "dsh-es-test-head" },
          h(
            "span",
            {
              className: tr.resultCount === 0
                ? "dsh-es-pill dsh-es-pill--err"
                : tr.fallbackUsed
                  ? "dsh-es-pill dsh-es-pill--warn"
                  : "dsh-es-pill dsh-es-pill--ok",
            },
            tr.resultCount === 0
              ? t("testNoResults")
              : tr.fallbackUsed
                ? t("testFallback")
                : t("testDirectHit"),
          ),
          h("span", null, `${tr.resultCount} ${t("activityResults")} · ${tr.durationMs}ms`),
          Array.isArray(tr.enginesUsed) && tr.enginesUsed.length > 0
            ? h("span", null, `${t("testEnginesUsed")}: ${tr.enginesUsed.join(", ")}`)
            : null,
          Array.isArray(tr.enginesFailed) && tr.enginesFailed.length > 0
            ? h("span", null, `${t("testFailedEngines")}: ${tr.enginesFailed.join(", ")}`)
            : null,
        ),
        Array.isArray(tr.results) && tr.results.length > 0
          ? h(
            "ul",
            { className: "dsh-es-result-list" },
            ...tr.results.map((item, idx) => h(
              "li",
              { key: item.url || idx, className: "dsh-es-result-item" },
              h(
                "a",
                {
                  className: "dsh-es-result-link",
                  href: item.url,
                  target: "_blank",
                  rel: "noreferrer noopener",
                },
                item.title || item.url,
              ),
              item.snippet ? h("span", { className: "dsh-es-result-snippet" }, item.snippet) : null,
            )),
          )
          : null,
      )
      : null,
    fetchSection,
    cacheSection,
  );
}