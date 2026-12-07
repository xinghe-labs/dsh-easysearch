/**
 * dsh-easysearch — browser half.
 *
 * Native, zero-build Visual Settings UI for DeepSeek Harness. It registers:
 *   - a standalone Settings page (`settings.section` + `settings.section.icon`), and
 *   - a compact configuration form inside Plugins (`plugins.bundle.config`).
 *
 * Only `react` is required. The component tree is built with
 * `React.createElement`; no JSX runtime or UI primitive package is imported.
 */
(function () {
  if (typeof window === "undefined" || !window.__ModuleLoader__ || typeof window.__ModuleLoader__.load !== "function") {
    return;
  }

  window.__ModuleLoader__.load({
    id: "dsh-easysearch",
    factory(require) {
      const React = require("react");
      const h = React.createElement;
      const noop = () => {};
      const useState = typeof React.useState === "function" ? React.useState : (initial) => [initial, noop];
      const useEffect = typeof React.useEffect === "function" ? React.useEffect : noop;
      const HAS_USE_SYNC_EXTERNAL_STORE = typeof React.useSyncExternalStore === "function";

      const NS = "dsh-easysearch";

      const PLUGIN_KEYS = Object.freeze([
        "defaultLang",
        "fast",
        "direct",
        "maxPerDomain",
        "timeoutSec",
        "maxFetchChars",
        "enableDeepResearch",
        "engines",
        "searxngBaseUrl",
      ]);

      const WEB_KEYS = Object.freeze(["searchProvider", "fetchProvider"]);

      const PLUGIN_DEFAULTS = Object.freeze({
        defaultLang: "auto",
        fast: false,
        direct: false,
        maxPerDomain: 3,
        timeoutSec: 12,
        maxFetchChars: 20000,
        enableDeepResearch: true,
        engines: "",
        searxngBaseUrl: "",
      });

      const WEB_DEFAULTS = Object.freeze({
        searchProvider: "deepseek-official",
        fetchProvider: "http",
      });

      const DEFAULTS = Object.freeze({ ...PLUGIN_DEFAULTS, ...WEB_DEFAULTS });

      const NUMBER_RULES = Object.freeze({
        maxPerDomain: { min: 0, max: 50 },
        timeoutSec: { min: 2, max: 60 },
        maxFetchChars: { min: 500, max: 100000 },
      });

      const SEARCH_PROVIDERS = Object.freeze([
        { value: "easy-websearch", labelKey: "providerEasy" },
        { value: "deepseek-official", labelKey: "providerDeepseekOfficial" },
        { value: "deepseek-search-api", labelKey: "providerDeepseekSearchApi" },
      ]);

      const FETCH_PROVIDERS = Object.freeze([
        { value: "easy-websearch", labelKey: "providerEasy" },
        { value: "http", labelKey: "providerHttp" },
        { value: "deepseek-fetch-api", labelKey: "providerDeepseekFetchApi" },
      ]);

      const EMPTY_SNAPSHOT = Object.freeze({
        status: "unavailable",
        value: undefined,
        base: undefined,
        user: undefined,
        revision: undefined,
        writable: false,
      });

      const en = {
        nav: "Easy WebSearch",
        title: "Easy WebSearch",
        subtitle: "Live search, fetch, and research settings for the native easy-websearch plugin.",
        bundleHint: "Changes apply live — no DSH restart required.",
        webCardTitle: "Active web providers",
        webCardHint: "Choose which providers DSH uses for web_search and web_fetch. Switching applies immediately after Save.",
        currentActive: "Currently active",
        active: "Easy WebSearch active",
        otherProvider: "Other provider",
        searchProvider: "Search provider",
        fetchProvider: "Fetch provider",
        searchProviderHint: "Used by the built-in web_search tool.",
        fetchProviderHint: "Used by the built-in web_fetch tool.",
        providerEasy: "Easy WebSearch (multi-engine RRF)",
        providerDeepseekOfficial: "DeepSeek official",
        providerDeepseekSearchApi: "DeepSeek Search API",
        providerHttp: "Built-in HTTP reader",
        providerDeepseekFetchApi: "DeepSeek Fetch API",
        customProvider: "Custom provider",
        quickActions: "Quick actions",
        useEasy: "Use Easy WebSearch",
        restoreDefaults: "Restore DSH defaults",
        prefsTitle: "Search & research preferences",
        prefsHint: "These values are read live by the plugin on the next request.",
        defaultLang: "Default language",
        defaultLangHint: "Language/region boost for searches. Auto lets easy-websearch decide.",
        langAuto: "Auto",
        langZh: "Chinese",
        langEn: "English",
        fast: "Fast mode",
        fastHint: "Uses a smaller engine pool and a shorter timeout for quick lookups.",
        direct: "Direct connections",
        directHint: "Bypass HTTP(S)_PROXY for every search and fetch request.",
        enableDeepResearch: "Deep research tool",
        enableDeepResearchHint: "Registers deep_research on ctx.tools. Toggling applies live on the next turn — no restart.",
        maxPerDomain: "Max results per domain",
        maxPerDomainHint: "Head-of-results cap per domain. 0 = unlimited (0–50).",
        timeoutSec: "Per-engine timeout",
        timeoutSecHint: "Seconds per engine request (2–60).",
        maxFetchChars: "Max fetch characters",
        maxFetchCharsHint: "Maximum characters returned by web_fetch (500–100000).",
        advancedTitle: "Advanced routing",
        advancedHint: "Optional routing controls for power users.",
        engines: "Engine allowlist",
        enginesHint: "Comma-separated engines. Leave blank for automatic intent routing.",
        enginesPresetAuto: "Auto (blank)",
        enginesPresetEn: "EN Dev",
        enginesPresetCn: "CN",
        searxngBaseUrl: "SearXNG base URL",
        searxngBaseUrlHint: "Optional self-hosted SearXNG URL. Leave blank to disable. http:// or https:// only.",
        overridden: "Overridden",
        reset: "Reset",
        save: "Save",
        saving: "Saving…",
        saved: "Settings saved. Changes are live.",
        discard: "Discard",
        resetDefaults: "Reset to defaults",
        readOnly: "This deployment stores settings read-only.",
        unavailable: "The settings namespace is unavailable. Install or enable the plugin, then reopen this page.",
        loading: "Loading current settings…",
        invalid: "Fix the highlighted fields before saving.",
        saveFailed: "The Host did not accept these settings. Review the values and try again.",
        unchanged: "No changes to save.",
        unsaved: "Unsaved changes",
        noChanges: "All changes saved",
        actions: "Settings actions",
        errDefaultLang: "Choose Auto, Chinese, or English.",
        errBoolean: "This switch must be on or off.",
        errMaxPerDomain: "Enter an integer from 0 to 50.",
        errTimeoutSec: "Enter an integer from 2 to 60.",
        errMaxFetchChars: "Enter an integer from 500 to 100000.",
        errEngines: "Enter a comma-separated string, or leave it blank.",
        errSearxng: "Enter a valid http:// or https:// URL without credentials, or leave it blank.",
        errProvider: "Choose a provider or enter a custom provider id.",
        errGeneric: "Check this value.",
        // v0.1.3: Credentials, Diagnostics, Live Test, Row Summary, Slash, Activity
        credsTitle: "Optional API keys (DSH Credentials Center)",
        credsHint: "Stored securely in DSH Credentials Center. Values are never echoed back to the browser; priority is Credentials Center → Environment.",
        credsUnavailable: "Credentials bridge is unavailable in this session.",
        credsSourceCred: "Credentials",
        credsSourceEnv: "Env",
        credsSourceNone: "Not set",
        credsPlaceholder: "Paste API key…",
        credsSave: "Save key",
        credsClear: "Clear",
        credsSaved: "Credential saved.",
        credsCleared: "Credential removed.",
        credsDocs: "Get key",
        credsShowMore: "Show all keys",
        credsShowLess: "Show fewer",
        diagTitle: "Engine health & live test",
        diagHint: "Run easy-websearch doctor diagnostics or test a real query (distinguishes direct engine hits from fallbacks).",
        doctorRun: "Run Doctor",
        doctorRunning: "Running doctor…",
        doctorClearCooldown: "Clear cooldowns first",
        doctorTested: "Tested",
        doctorFailed: "Failed",
        doctorWarned: "Warned",
        doctorSkipped: "Skipped",
        doctorProxy: "Proxy",
        doctorDirectProxy: "Direct / none",
        testQueryPlaceholder: "Test query (e.g. OpenAI release notes)",
        testEnginePlaceholder: "Engine (blank = auto)",
        testRun: "Test search",
        testRunning: "Testing…",
        testDirectHit: "Direct hit",
        testFallback: "Fallback used",
        testNoResults: "No results",
        testEnginesUsed: "Engines",
        testFailedEngines: "Failed",
        rowSummaryFast: "Fast",
        rowSummaryAuto: "Auto",
        rowSummaryResearchOn: "Deep Research on",
        rowSummaryResearchOff: "Deep Research off",
        slashSwitchEngine: "Switch Easy WebSearch engine preset or fast mode",
        slashOpenSettings: "Open Easy WebSearch settings",
        slashPresetAuto: "Auto routing (recommended)",
        slashPresetAutoDesc: "Let easy-websearch route by query intent across keyless & configured engines",
        slashPresetEn: "EN Dev (ddg, bing, github, examcp)",
        slashPresetEnDesc: "English developer & documentation focused pool",
        slashPresetCn: "CN (baidu, bing, sogouweb, juejin)",
        slashPresetCnDesc: "Chinese web & developer focused pool",
        slashToggleFastOn: "Enable Fast mode",
        slashToggleFastOff: "Disable Fast mode",
        slashToggleFastDesc: "Toggle smaller engine pool and 4s fast timeout",
        activityTitle: "Easy WebSearch",
        activitySubtitle: "Live search, fetch, and deep research activity",
        activityInFlight: "In progress",
        activityRecent: "Recent activity",
        activityEmpty: "No search, fetch, or research activity recorded yet.",
        activityRefresh: "Refresh",
        activityClear: "Clear",
        activityStatusOk: "OK",
        activityStatusRunning: "Running",
        activityStatusError: "Error",
        activityStatusAborted: "Aborted",
        activityResults: "results",
      };

      const zh = {
        nav: "Easy WebSearch",
        title: "Easy WebSearch",
        subtitle: "原生 easy-websearch 插件的搜索、抓取与深度调研设置，修改后即时生效。",
        bundleHint: "所有修改即时生效，无需重启 DSH。",
        webCardTitle: "当前网页提供方",
        webCardHint: "选择 DSH 的 web_search 与 web_fetch 使用哪个提供方；保存后立即切换。",
        currentActive: "当前生效",
        active: "Easy WebSearch 已启用",
        otherProvider: "其他提供方",
        searchProvider: "搜索提供方",
        fetchProvider: "抓取提供方",
        searchProviderHint: "供内置 web_search 工具使用。",
        fetchProviderHint: "供内置 web_fetch 工具使用。",
        providerEasy: "Easy WebSearch（多引擎 RRF）",
        providerDeepseekOfficial: "DeepSeek 官方",
        providerDeepseekSearchApi: "DeepSeek 搜索 API",
        providerHttp: "内置 HTTP 阅读器",
        providerDeepseekFetchApi: "DeepSeek 抓取 API",
        customProvider: "自定义提供方",
        quickActions: "快捷操作",
        useEasy: "使用 Easy WebSearch",
        restoreDefaults: "恢复 DSH 默认",
        prefsTitle: "搜索与调研偏好",
        prefsHint: "插件会在下一次请求时实时读取这些设置。",
        defaultLang: "默认语言",
        defaultLangHint: "搜索结果的语言/区域增强；自动模式交由 easy-websearch 判断。",
        langAuto: "自动",
        langZh: "中文",
        langEn: "英文",
        fast: "极速模式",
        fastHint: "缩小引擎池并缩短超时，适合快速查证。",
        direct: "直连网络",
        directHint: "所有搜索与抓取请求绕过 HTTP(S)_PROXY。",
        enableDeepResearch: "深度调研工具",
        enableDeepResearchHint: "向 ctx.tools 注册 deep_research；下一轮对话即时生效，无需重启。",
        maxPerDomain: "单域名结果上限",
        maxPerDomainHint: "融合结果头部每个域名最多保留的条数，0 表示不限制（0–50）。",
        timeoutSec: "单引擎超时",
        timeoutSecHint: "每个引擎请求的超时秒数（2–60）。",
        maxFetchChars: "抓取最大字符数",
        maxFetchCharsHint: "web_fetch 单页最多返回的字符数（500–100000）。",
        advancedTitle: "高级路由",
        advancedHint: "面向进阶用户的可选路由控制。",
        engines: "引擎白名单",
        enginesHint: "逗号分隔的引擎列表；留空则按查询意图自动路由。",
        enginesPresetAuto: "自动（留空）",
        enginesPresetEn: "英文开发",
        enginesPresetCn: "中文",
        searxngBaseUrl: "SearXNG 基础地址",
        searxngBaseUrlHint: "可选的自建 SearXNG 地址；留空即禁用，仅支持 http:// 或 https://。",
        overridden: "已覆盖",
        reset: "重置",
        save: "保存",
        saving: "保存中…",
        saved: "设置已保存，修改已生效。",
        discard: "放弃修改",
        resetDefaults: "恢复默认值",
        readOnly: "本部署的设置为只读。",
        unavailable: "设置命名空间当前不可用。请安装或启用插件后重新打开此页面。",
        loading: "正在读取当前设置…",
        invalid: "请先修正高亮字段再保存。",
        saveFailed: "Host 未接受这些设置，请检查数值后重试。",
        unchanged: "没有需要保存的修改。",
        unsaved: "有未保存的修改",
        noChanges: "所有修改已保存",
        actions: "设置操作",
        errDefaultLang: "请选择自动、中文或英文。",
        errBoolean: "此开关必须为开或关。",
        errMaxPerDomain: "请输入 0–50 的整数。",
        errTimeoutSec: "请输入 2–60 的整数。",
        errMaxFetchChars: "请输入 500–100000 的整数。",
        errEngines: "请输入逗号分隔的字符串，或留空。",
        errSearxng: "请输入不含凭据的 http:// 或 https:// 地址，或留空。",
        errProvider: "请选择提供方，或输入自定义提供方 ID。",
        errGeneric: "请检查此值。",
        // v0.1.3: Credentials, Diagnostics, Live Test, Row Summary, Slash, Activity
        credsTitle: "可选引擎 API Key（DSH 凭据中心）",
        credsHint: "安全保存至 DSH 凭据中心，浏览器仅读取配置状态、永不回传明文；优先级：凭据中心 → 环境变量。",
        credsUnavailable: "当前会话暂不可用凭据桥接接口。",
        credsSourceCred: "凭据中心",
        credsSourceEnv: "环境变量",
        credsSourceNone: "未配置",
        credsPlaceholder: "粘贴 API Key…",
        credsSave: "保存 Key",
        credsClear: "清除",
        credsSaved: "凭据已保存。",
        credsCleared: "凭据已移除。",
        credsDocs: "申请 Key",
        credsShowMore: "展开全部 Key",
        credsShowLess: "收起部分 Key",
        diagTitle: "引擎健康诊断与实时实测",
        diagHint: "运行 easy-websearch doctor 体检，或发起真实查询实测（明确区分指定引擎直连命中与回退成功）。",
        doctorRun: "运行 Doctor 体检",
        doctorRunning: "体检中…",
        doctorClearCooldown: "先清除冷却状态",
        doctorTested: "通过",
        doctorFailed: "失败",
        doctorWarned: "警告",
        doctorSkipped: "跳过",
        doctorProxy: "代理",
        doctorDirectProxy: "直连 / 无代理",
        testQueryPlaceholder: "测试关键词（如：DeepSeek 最新动态）",
        testEnginePlaceholder: "指定引擎（留空自动）",
        testRun: "发起实测",
        testRunning: "搜索中…",
        testDirectHit: "直连命中",
        testFallback: "触发回退",
        testNoResults: "无结果",
        testEnginesUsed: "命中引擎",
        testFailedEngines: "失败引擎",
        rowSummaryFast: "极速",
        rowSummaryAuto: "自动路由",
        rowSummaryResearchOn: "深度调研开",
        rowSummaryResearchOff: "深度调研关",
        slashSwitchEngine: "快捷切换 Easy WebSearch 引擎预设或极速模式",
        slashOpenSettings: "打开 Easy WebSearch 设置",
        slashPresetAuto: "自动路由（推荐）",
        slashPresetAutoDesc: "按查询意图自动在免 Key 与已配置引擎间调度",
        slashPresetEn: "英文开发（ddg, bing, github, examcp）",
        slashPresetEnDesc: "英文技术文档与代码搜索池",
        slashPresetCn: "中文搜索（baidu, bing, sogouweb, juejin）",
        slashPresetCnDesc: "中文网页与技术社区搜索池",
        slashToggleFastOn: "开启极速模式",
        slashToggleFastOff: "关闭极速模式",
        slashToggleFastDesc: "切换精简引擎池与 4 秒快速熔断",
        activityTitle: "Easy WebSearch",
        activitySubtitle: "实时搜索、抓取与深度调研活动流",
        activityInFlight: "进行中",
        activityRecent: "最近记录",
        activityEmpty: "暂无搜索、抓取或深度调研记录。",
        activityRefresh: "刷新",
        activityClear: "清空",
        activityStatusOk: "成功",
        activityStatusRunning: "运行中",
        activityStatusError: "失败",
        activityStatusAborted: "已中止",
        activityResults: "条结果",
      };

      const ERROR_LABEL = {
        defaultLang: "errDefaultLang",
        fast: "errBoolean",
        direct: "errBoolean",
        enableDeepResearch: "errBoolean",
        maxPerDomain: "errMaxPerDomain",
        timeoutSec: "errTimeoutSec",
        maxFetchChars: "errMaxFetchChars",
        engines: "errEngines",
        searxngBaseUrl: "errSearxng",
        searchProvider: "errProvider",
        fetchProvider: "errProvider",
      };

      const CSS = `
.dsh-es-root {
  --dsh-es-bg: var(--dsw-alias-bg-layer-1, #ffffff);
  --dsh-es-bg-2: var(--dsw-alias-bg-layer-2, #f7f7f8);
  --dsh-es-card: var(--dsw-alias-bg-layer-2, #f7f7f8);
  --dsh-es-border: var(--dsw-alias-border-l2, #e4e6eb);
  --dsh-es-text: var(--dsw-alias-label-primary, #111827);
  --dsh-es-muted: var(--dsw-alias-label-secondary, #4b5563);
  --dsh-es-faint: var(--dsw-alias-label-tertiary, #6b7280);
  --dsh-es-brand: var(--dsw-alias-brand-primary, #2563eb);
  --dsh-es-primary: var(--dsw-alias-button-primary-fill, #2563eb);
  --dsh-es-primary-hover: var(--dsw-alias-button-primary-hover, #1d4ed8);
  --dsh-es-error: var(--dsw-alias-state-error-primary, #dc2626);
  --dsh-es-success: var(--dsw-alias-state-success-primary, #16a34a);
  --dsh-es-business: var(--dsw-alias-state-business-primary, #7c3aed);
  max-width: 720px;
  margin: 0;
  padding: 2px 0 8px;
  color: var(--dsh-es-text);
  font: inherit;
  font-size: 14px;
  line-height: 1.5;
}
.dsh-es-root *, .dsh-es-root *::before, .dsh-es-root *::after { box-sizing: border-box; }
.dsh-es-header { display: flex; align-items: flex-start; gap: 12px; margin: 0 0 18px; }
.dsh-es-mark {
  display: inline-flex; align-items: center; justify-content: center;
  width: 38px; height: 38px; flex: 0 0 auto;
  border-radius: 11px; color: var(--dsh-es-brand);
  background: color-mix(in srgb, var(--dsh-es-brand) 12%, transparent);
  border: 1px solid color-mix(in srgb, var(--dsh-es-brand) 22%, transparent);
}
.dsh-es-title { margin: 0; font-size: 20px; line-height: 1.25; font-weight: 650; letter-spacing: -0.01em; }
.dsh-es-subtitle { margin: 4px 0 0; color: var(--dsh-es-muted); font-size: 13px; }
.dsh-es-bundle-hint { margin: 0 0 14px; color: var(--dsh-es-muted); font-size: 13px; }
.dsh-es-banner {
  display: flex; align-items: flex-start; gap: 9px;
  margin: 0 0 14px; padding: 10px 12px;
  border: 1px solid var(--dsh-es-border); border-radius: 10px;
  background: var(--dsh-es-card); color: var(--dsh-es-muted);
  font-size: 13px;
}
.dsh-es-banner-dot { width: 7px; height: 7px; flex: 0 0 auto; margin-top: 6px; border-radius: 50%; background: currentColor; }
.dsh-es-banner--saving { color: var(--dsh-es-brand); border-color: color-mix(in srgb, var(--dsh-es-brand) 30%, var(--dsh-es-border)); }
.dsh-es-banner--saved { color: var(--dsh-es-success); border-color: color-mix(in srgb, var(--dsh-es-success) 30%, var(--dsh-es-border)); }
.dsh-es-banner--error, .dsh-es-banner--invalid { color: var(--dsh-es-error); border-color: color-mix(in srgb, var(--dsh-es-error) 32%, var(--dsh-es-border)); }
.dsh-es-banner--readonly, .dsh-es-banner--unavailable, .dsh-es-banner--loading { color: var(--dsh-es-faint); }
.dsh-es-card {
  margin: 0 0 14px; padding: 18px;
  border: 1px solid var(--dsh-es-border); border-radius: 13px;
  background: var(--dsh-es-card);
  box-shadow: 0 1px 2px color-mix(in srgb, var(--dsw-alias-label-primary, #111827) 5%, transparent);
}
.dsh-es-card-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; margin-bottom: 14px; }
.dsh-es-card-title { margin: 0; font-size: 15px; line-height: 1.3; font-weight: 650; }
.dsh-es-card-hint { margin: 4px 0 0; color: var(--dsh-es-muted); font-size: 12.5px; }
.dsh-es-card-actions { flex: 0 0 auto; }
.dsh-es-card-body { display: grid; gap: 14px; }
.dsh-es-field { display: grid; gap: 6px; }
.dsh-es-field-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 16px; }
.dsh-es-field-copy { min-width: 0; flex: 1 1 auto; }
.dsh-es-label-line { display: flex; align-items: center; flex-wrap: wrap; gap: 7px; }
.dsh-es-field-label { font-size: 13.5px; font-weight: 600; color: var(--dsh-es-text); }
.dsh-es-hint { margin: 3px 0 0; color: var(--dsh-es-faint); font-size: 12px; line-height: 1.45; }
.dsh-es-control { flex: 0 0 auto; display: flex; align-items: center; gap: 8px; max-width: 300px; }
.dsh-es-stack { display: grid; gap: 8px; width: 100%; }
.dsh-es-badge {
  display: inline-flex; align-items: center; height: 19px; padding: 0 7px;
  border-radius: 999px; border: 1px solid color-mix(in srgb, var(--dsh-es-business) 30%, transparent);
  background: color-mix(in srgb, var(--dsh-es-business) 10%, transparent);
  color: var(--dsh-es-business); font-size: 11px; font-weight: 600; letter-spacing: 0.01em;
}
.dsh-es-reset {
  appearance: none; border: 0; background: transparent; padding: 0;
  color: var(--dsh-es-brand); font: inherit; font-size: 11.5px; font-weight: 600;
  cursor: pointer; text-decoration: underline; text-underline-offset: 2px;
}
.dsh-es-reset:hover { color: var(--dsh-es-primary-hover); }
.dsh-es-reset:focus-visible { outline: 2px solid var(--dsh-es-brand); outline-offset: 2px; border-radius: 3px; }
.dsh-es-error { margin: 0; color: var(--dsh-es-error); font-size: 12px; font-weight: 500; }
.dsh-es-input, .dsh-es-select {
  width: 100%; min-width: 180px; height: 34px; padding: 0 10px;
  border: 1px solid var(--dsh-es-border); border-radius: 8px;
  background: var(--dsh-es-bg); color: var(--dsh-es-text);
  font: inherit; font-size: 13px;
  transition: border-color 140ms ease, box-shadow 140ms ease;
}
.dsh-es-input:hover, .dsh-es-select:hover { border-color: color-mix(in srgb, var(--dsh-es-brand) 35%, var(--dsh-es-border)); }
.dsh-es-input:focus, .dsh-es-select:focus {
  outline: none; border-color: var(--dsh-es-brand);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--dsh-es-brand) 18%, transparent);
}
.dsh-es-input[aria-invalid="true"], .dsh-es-select[aria-invalid="true"] { border-color: var(--dsh-es-error); }
.dsh-es-input:disabled, .dsh-es-select:disabled { opacity: 0.55; cursor: not-allowed; }
.dsh-es-input--number { min-width: 110px; max-width: 150px; font-variant-numeric: tabular-nums; }
.dsh-es-switch {
  position: relative; width: 42px; height: 24px; flex: 0 0 auto;
  padding: 0; border: 1px solid var(--dsh-es-border); border-radius: 999px;
  background: color-mix(in srgb, var(--dsh-es-faint) 20%, var(--dsh-es-bg));
  cursor: pointer; transition: background 150ms ease, border-color 150ms ease;
}
.dsh-es-switch[aria-checked="true"] { background: var(--dsh-es-primary); border-color: var(--dsh-es-primary); }
.dsh-es-switch:focus-visible { outline: 2px solid var(--dsh-es-brand); outline-offset: 2px; }
.dsh-es-switch:disabled { opacity: 0.5; cursor: not-allowed; }
.dsh-es-switch-thumb {
  position: absolute; top: 2px; left: 2px; width: 18px; height: 18px;
  border-radius: 50%; background: var(--dsw-alias-switch-thumb, #ffffff);
  box-shadow: 0 1px 2px color-mix(in srgb, var(--dsw-alias-label-primary, #111827) 22%, transparent);
  transition: transform 150ms ease;
}
.dsh-es-switch[aria-checked="true"] .dsh-es-switch-thumb { transform: translateX(18px); }
.dsh-es-segmented {
  display: inline-flex; padding: 3px; gap: 2px;
  border: 1px solid var(--dsh-es-border); border-radius: 9px;
  background: var(--dsh-es-bg);
}
.dsh-es-segment {
  appearance: none; border: 0; border-radius: 6px; padding: 4px 11px;
  background: transparent; color: var(--dsh-es-muted);
  font: inherit; font-size: 12.5px; font-weight: 550; cursor: pointer;
  transition: background 140ms ease, color 140ms ease;
}
.dsh-es-segment:hover { color: var(--dsh-es-text); }
.dsh-es-segment[aria-checked="true"] { background: var(--dsh-es-primary); color: var(--dsw-alias-label-primary-foreground, #ffffff); }
.dsh-es-segment:focus-visible { outline: 2px solid var(--dsh-es-brand); outline-offset: 1px; }
.dsh-es-segment:disabled { opacity: 0.5; cursor: not-allowed; }
.dsh-es-provider-summary {
  display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px;
  padding: 11px 12px; border: 1px solid var(--dsh-es-border); border-radius: 10px;
  background: var(--dsh-es-bg);
}
.dsh-es-provider-facts { display: flex; flex-wrap: wrap; gap: 6px 18px; min-width: 0; }
.dsh-es-provider-fact { display: flex; align-items: baseline; gap: 6px; min-width: 0; }
.dsh-es-provider-fact dt { color: var(--dsh-es-faint); font-size: 11.5px; }
.dsh-es-provider-fact dd { margin: 0; font-size: 12.5px; font-weight: 600; overflow-wrap: anywhere; }
.dsh-es-status {
  display: inline-flex; align-items: center; gap: 6px;
  padding: 3px 9px; border-radius: 999px;
  font-size: 11.5px; font-weight: 650; white-space: nowrap;
}
.dsh-es-status::before { content: ""; width: 6px; height: 6px; border-radius: 50%; background: currentColor; }
.dsh-es-status--active { color: var(--dsh-es-success); background: color-mix(in srgb, var(--dsh-es-success) 12%, transparent); }
.dsh-es-status--other { color: var(--dsh-es-faint); background: color-mix(in srgb, var(--dsh-es-faint) 12%, transparent); }
.dsh-es-quick { display: flex; flex-wrap: wrap; gap: 8px; }
.dsh-es-chips { display: flex; flex-wrap: wrap; gap: 6px; }
.dsh-es-chip {
  appearance: none; border: 1px solid var(--dsh-es-border); border-radius: 999px;
  padding: 3px 9px; background: var(--dsh-es-bg); color: var(--dsh-es-muted);
  font: inherit; font-size: 11.5px; font-weight: 550; cursor: pointer;
  transition: border-color 140ms ease, color 140ms ease, background 140ms ease;
}
.dsh-es-chip:hover { border-color: var(--dsh-es-brand); color: var(--dsh-es-brand); }
.dsh-es-chip:focus-visible { outline: 2px solid var(--dsh-es-brand); outline-offset: 1px; }
.dsh-es-chip:disabled { opacity: 0.5; cursor: not-allowed; }
.dsh-es-btn {
  appearance: none; display: inline-flex; align-items: center; justify-content: center;
  min-height: 34px; padding: 0 14px; border-radius: 8px;
  border: 1px solid transparent; font: inherit; font-size: 13px; font-weight: 600;
  cursor: pointer; transition: background 140ms ease, border-color 140ms ease, color 140ms ease, opacity 140ms ease;
}
.dsh-es-btn:focus-visible { outline: 2px solid var(--dsh-es-brand); outline-offset: 2px; }
.dsh-es-btn:disabled { opacity: 0.48; cursor: not-allowed; }
.dsh-es-btn--primary { background: var(--dsh-es-primary); color: var(--dsw-alias-label-primary-foreground, #ffffff); }
.dsh-es-btn--primary:hover:not(:disabled) { background: var(--dsh-es-primary-hover); }
.dsh-es-btn--secondary { background: var(--dsh-es-bg); color: var(--dsh-es-text); border-color: var(--dsh-es-border); }
.dsh-es-btn--secondary:hover:not(:disabled) { border-color: var(--dsh-es-brand); color: var(--dsh-es-brand); }
.dsh-es-btn--ghost { background: transparent; color: var(--dsh-es-muted); }
.dsh-es-btn--ghost:hover:not(:disabled) { background: color-mix(in srgb, var(--dsh-es-faint) 10%, transparent); color: var(--dsh-es-text); }
.dsh-es-actionbar {
  display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 10px;
  background: var(--dsh-es-bg-2); border: 1px solid var(--dsh-es-border);
  border-radius: 12px; padding: 12px 14px; margin: 16px 0;
}
.dsh-es-actionbar-info { color: var(--dsh-es-faint); font-size: 12px; }
.dsh-es-actionbar-info--dirty { color: var(--dsh-es-business); font-weight: 600; }
.dsh-es-actionbar-buttons { display: flex; flex-wrap: wrap; gap: 8px; margin-left: auto; }
.dsh-es-icon { display: block; }
.dsh-es-sr-only {
  position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px;
  overflow: hidden; clip: rect(0, 0, 0, 0); white-space: nowrap; border: 0;
}
@media (max-width: 560px) {
  .dsh-es-card { padding: 15px; }
  .dsh-es-field-head { flex-direction: column; gap: 8px; }
  .dsh-es-control { max-width: none; width: 100%; }
  .dsh-es-input, .dsh-es-select { min-width: 0; }
  .dsh-es-actionbar-buttons { width: 100%; }
  .dsh-es-actionbar-buttons .dsh-es-btn { flex: 1 1 auto; }
}
@media (prefers-reduced-motion: reduce) {
  .dsh-es-root *, .dsh-es-root *::before, .dsh-es-root *::after {
    transition-duration: 0.01ms !important; animation-duration: 0.01ms !important;
  }
}
.dsh-es-cred-list { display: grid; gap: 8px; }
.dsh-es-cred-row {
  display: grid; grid-template-columns: minmax(140px, 1fr) minmax(170px, 1.4fr) auto;
  align-items: center; gap: 8px; padding: 9px 10px;
  border: 1px solid var(--dsh-es-border); border-radius: 9px; background: var(--dsh-es-bg);
}
.dsh-es-cred-meta { min-width: 0; display: grid; gap: 2px; }
.dsh-es-cred-name { display: flex; align-items: center; flex-wrap: wrap; gap: 6px; font-size: 13px; font-weight: 600; }
.dsh-es-cred-ref { font-size: 11px; color: var(--dsh-es-faint); font-family: ui-monospace, SFMono-Regular, Menlo, monospace; }
.dsh-es-cred-link { color: var(--dsh-es-brand); font-size: 11px; text-decoration: none; }
.dsh-es-cred-link:hover { text-decoration: underline; }
.dsh-es-cred-actions { display: flex; align-items: center; gap: 6px; }
.dsh-es-pill {
  display: inline-flex; align-items: center; padding: 1px 7px; border-radius: 999px;
  font-size: 11px; font-weight: 600; white-space: nowrap;
  border: 1px solid var(--dsh-es-border); color: var(--dsh-es-faint);
}
.dsh-es-pill--ok { color: var(--dsh-es-success); border-color: color-mix(in srgb, var(--dsh-es-success) 32%, transparent); background: color-mix(in srgb, var(--dsh-es-success) 10%, transparent); }
.dsh-es-pill--warn { color: var(--dsh-es-business); border-color: color-mix(in srgb, var(--dsh-es-business) 32%, transparent); background: color-mix(in srgb, var(--dsh-es-business) 10%, transparent); }
.dsh-es-pill--err { color: var(--dsh-es-error); border-color: color-mix(in srgb, var(--dsh-es-error) 32%, transparent); background: color-mix(in srgb, var(--dsh-es-error) 10%, transparent); }
.dsh-es-diag-toolbar { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; }
.dsh-es-check { display: inline-flex; align-items: center; gap: 6px; font-size: 12.5px; color: var(--dsh-es-muted); cursor: pointer; }
.dsh-es-metrics { display: flex; flex-wrap: wrap; gap: 8px; }
.dsh-es-metric {
  padding: 5px 10px; border-radius: 8px; border: 1px solid var(--dsh-es-border);
  background: var(--dsh-es-bg); font-size: 12px; color: var(--dsh-es-muted);
}
.dsh-es-metric strong { color: var(--dsh-es-text); margin-right: 4px; font-variant-numeric: tabular-nums; }
.dsh-es-engine-grid {
  display: grid; grid-template-columns: repeat(auto-fill, minmax(175px, 1fr));
  gap: 6px; max-height: 240px; overflow-y: auto; padding-right: 2px;
}
.dsh-es-engine-item {
  display: flex; align-items: center; justify-content: space-between; gap: 6px;
  padding: 6px 8px; border: 1px solid var(--dsh-es-border); border-radius: 8px;
  background: var(--dsh-es-bg); font-size: 12px;
}
.dsh-es-engine-name { font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dsh-es-test-form { display: grid; grid-template-columns: 1.5fr 1fr auto; gap: 8px; align-items: center; }
.dsh-es-test-box {
  display: grid; gap: 8px; padding: 10px 12px;
  border: 1px solid var(--dsh-es-border); border-radius: 10px; background: var(--dsh-es-bg);
}
.dsh-es-test-head { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; font-size: 12px; color: var(--dsh-es-muted); }
.dsh-es-result-list { list-style: none; margin: 0; padding: 0; display: grid; gap: 6px; }
.dsh-es-result-item { display: grid; gap: 2px; font-size: 12.5px; }
.dsh-es-result-link { color: var(--dsh-es-brand); font-weight: 600; text-decoration: none; overflow-wrap: anywhere; }
.dsh-es-result-link:hover { text-decoration: underline; }
.dsh-es-result-snippet { color: var(--dsh-es-faint); font-size: 11.5px; line-height: 1.4; }
.dsh-es-row-summary { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; font-size: 12px; }
.dsh-es-activity-root {
  display: grid; gap: 12px; padding: 12px; color: var(--dsw-alias-label-primary, #111827);
  font: inherit; font-size: 13px;
}
.dsh-es-activity-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.dsh-es-activity-title { display: inline-flex; align-items: center; gap: 6px; font-weight: 650; }
.dsh-es-activity-list { display: grid; gap: 8px; }
.dsh-es-activity-item {
  display: grid; gap: 5px; padding: 9px 10px;
  border: 1px solid var(--dsw-alias-border-l2, #e4e6eb); border-radius: 10px;
  background: var(--dsw-alias-bg-layer-2, #f7f7f8);
}
.dsh-es-activity-meta { display: flex; align-items: center; justify-content: space-between; gap: 6px; font-size: 11.5px; color: var(--dsw-alias-label-tertiary, #6b7280); }
.dsh-es-activity-target { font-weight: 600; overflow-wrap: anywhere; line-height: 1.35; }
@media (max-width: 600px) {
  .dsh-es-cred-row { grid-template-columns: 1fr; }
  .dsh-es-test-form { grid-template-columns: 1fr; }
}
`;

      const BRIDGE_PREFIX = "/api/dsh-easysearch";

      function bridgeUrl(endpoint) {
        const clean = String(endpoint || "").replace(/^\/+/, "");
        const rel = `${BRIDGE_PREFIX}/${clean}`;
        try {
          if (typeof document !== "undefined" && document.baseURI) {
            return new URL(rel, document.baseURI).toString();
          }
          if (typeof window !== "undefined" && window.location && window.location.origin) {
            return new URL(rel, window.location.origin).toString();
          }
        } catch {
          // Fall back to relative path.
        }
        return rel;
      }

      async function bridgePost(endpoint, payload) {
        if (typeof fetch !== "function") {
          return { ok: false, status: 0, error: "fetch unavailable" };
        }
        try {
          const res = await fetch(bridgeUrl(endpoint), {
            method: "POST",
            credentials: "same-origin",
            headers: { "content-type": "application/json" },
            body: JSON.stringify(payload || {}),
          });
          let data = null;
          try {
            data = await res.json();
          } catch {
            data = null;
          }
          if (!res.ok) {
            return {
              ok: false,
              status: res.status,
              error: (data && data.error) || `HTTP ${res.status}`,
            };
          }
          return { ...(data || {}), ok: data ? data.ok !== false : true, status: res.status };
        } catch (err) {
          return { ok: false, status: 0, error: err && err.message ? err.message : String(err) };
        }
      }

      function isObject(value) {
        return value !== null && typeof value === "object" && !Array.isArray(value);
      }

      function hasOwn(object, key) {
        return Boolean(object) && Object.prototype.hasOwnProperty.call(object, key);
      }

      function normalizeFieldValue(key, value) {
        if (key === "maxPerDomain" || key === "timeoutSec" || key === "maxFetchChars") {
          if (value === null || value === undefined || value === "") return Number.NaN;
          return Number(value);
        }
        if (key === "fast" || key === "direct" || key === "enableDeepResearch") {
          if (typeof value === "boolean") return value;
          if (value === "true") return true;
          if (value === "false") return false;
          return value;
        }
        if (key === "defaultLang" || key === "engines" || key === "searxngBaseUrl"
          || key === "searchProvider" || key === "fetchProvider") {
          return String(value ?? "").trim();
        }
        return value;
      }

      function valuesEqual(left, right) {
        return left === right || (Number.isNaN(left) && Number.isNaN(right));
      }

      function draftFromSnapshots(pluginSnap, webSnap) {
        const pluginValue = isObject(pluginSnap && pluginSnap.value) ? pluginSnap.value : {};
        const webValue = isObject(webSnap && webSnap.value) ? webSnap.value : {};
        const draft = { ...PLUGIN_DEFAULTS, ...WEB_DEFAULTS };
        for (const key of PLUGIN_KEYS) {
          if (hasOwn(pluginValue, key)) draft[key] = normalizeFieldValue(key, pluginValue[key]);
        }
        for (const key of WEB_KEYS) {
          if (hasOwn(webValue, key)) draft[key] = normalizeFieldValue(key, webValue[key]);
        }
        return draft;
      }

      function validateDraft(input) {
        const draft = { ...PLUGIN_DEFAULTS, ...WEB_DEFAULTS, ...(isObject(input) ? input : {}) };
        const errors = {};

        const lang = typeof draft.defaultLang === "string" ? draft.defaultLang.trim() : draft.defaultLang;
        if (lang !== "auto" && lang !== "zh" && lang !== "en") {
          errors.defaultLang = "defaultLang must be auto, zh, or en.";
        }
        for (const key of ["fast", "direct", "enableDeepResearch"]) {
          if (typeof draft[key] !== "boolean") {
            errors[key] = `${key} must be a boolean.`;
          }
        }
        for (const [key, rule] of Object.entries(NUMBER_RULES)) {
          const raw = draft[key];
          const value = Number(raw);
          const invalidType = raw === null || raw === undefined || raw === ""
            || typeof raw === "boolean"
            || (typeof raw === "string" && raw.trim() === "")
            || (typeof raw !== "number" && typeof raw !== "string");
          if (invalidType || !Number.isInteger(value) || value < rule.min || value > rule.max) {
            errors[key] = `${key} must be an integer between ${rule.min} and ${rule.max}.`;
          }
        }
        if (typeof draft.engines !== "string") {
          errors.engines = "engines must be a string.";
        }
        if (typeof draft.searxngBaseUrl !== "string") {
          errors.searxngBaseUrl = "searxngBaseUrl must be a string.";
        } else {
          const urlText = draft.searxngBaseUrl.trim();
          if (urlText) {
            let parsed;
            try {
              parsed = new URL(urlText);
            } catch {
              parsed = null;
            }
            if (!parsed || (parsed.protocol !== "http:" && parsed.protocol !== "https:")
              || parsed.username || parsed.password) {
              errors.searxngBaseUrl = "searxngBaseUrl must be an http(s) URL without credentials.";
            }
          }
        }
        for (const key of WEB_KEYS) {
          if (typeof draft[key] !== "string" || draft[key].trim() === "") {
            errors[key] = `${key} must be a non-empty provider id.`;
          }
        }

        const errorKeys = Object.keys(errors);
        return {
          ok: errorKeys.length === 0,
          valid: errorKeys.length === 0,
          errors,
          errorKeys,
          messages: errorKeys.map((key) => errors[key]),
        };
      }

      /**
       * Return minimal SettingsPathOpView operations for a sparse edit draft.
       * An own property with value `undefined` explicitly resets the user layer.
       * Untouched fields, including overrides equal to their base, are left alone.
       * Accepts (snapshot, edits, fields?) or (edits, snapshot, fields?).
       */
      function buildMutationOps(first, second, fields) {
        let snapshot = first;
        let edits = second;
        let selectedFields = fields;

        if (isObject(first) && hasOwn(first, "snapshot") && isObject(first.draft)) {
          snapshot = first.snapshot;
          edits = first.draft;
          selectedFields = first.fields || first.keys || fields;
        } else if (!isSnapshotLike(first) && isSnapshotLike(second)) {
          snapshot = second;
          edits = first;
        }
        if (isObject(selectedFields) && !Array.isArray(selectedFields)) {
          selectedFields = selectedFields.fields || selectedFields.keys;
        }

        const snap = isObject(snapshot) ? snapshot : {};
        const value = isObject(snap.value) ? snap.value : {};
        const user = isObject(snap.user) ? snap.user : {};
        const draft = isObject(edits) ? edits : {};
        const fieldList = Array.isArray(selectedFields) ? selectedFields : [...PLUGIN_KEYS, ...WEB_KEYS];
        const ops = [];

        for (const key of fieldList) {
          if (!hasOwn(draft, key)) continue;
          const overridden = hasOwn(user, key);
          if (draft[key] === undefined) {
            if (overridden) ops.push({ op: "unset", path: [key] });
            continue;
          }
          const next = normalizeFieldValue(key, draft[key]);
          const current = normalizeFieldValue(key, hasOwn(value, key) ? value[key] : DEFAULTS[key]);
          if (valuesEqual(next, current)) continue;
          if (typeof next === "number" && !Number.isFinite(next)) continue;
          if (overridden && valuesEqual(next, inheritedValue(snap, key))) {
            ops.push({ op: "unset", path: [key] });
          } else {
            ops.push({ op: "set", path: [key], value: next });
          }
        }
        return ops;
      }

      function isSnapshotLike(value) {
        return isObject(value)
          && (hasOwn(value, "value")
            || hasOwn(value, "user")
            || hasOwn(value, "revision")
            || hasOwn(value, "status")
            || hasOwn(value, "writable"));
      }

      function getForm(ctx, id) {
        try {
          if (!ctx || !ctx.configForms || typeof ctx.configForms.get !== "function") return null;
          return ctx.configForms.get(id) || null;
        } catch {
          return null;
        }
      }

      function readSnapshot(form) {
        if (!form || typeof form.getSnapshot !== "function") return EMPTY_SNAPSHOT;
        try {
          return form.getSnapshot() || EMPTY_SNAPSHOT;
        } catch {
          return EMPTY_SNAPSHOT;
        }
      }

      function useFallbackSnapshot(form) {
        const [snapshot, setSnapshot] = useState(readSnapshot(form));
        useEffect(() => {
          if (!form || typeof form.subscribe !== "function") return undefined;
          let off;
          try {
            off = form.subscribe(() => setSnapshot(readSnapshot(form)));
          } catch {
            return undefined;
          }
          return typeof off === "function" ? off : undefined;
        }, [form]);
        return snapshot;
      }

      function useFormSnapshot(form) {
        if (HAS_USE_SYNC_EXTERNAL_STORE) {
          return React.useSyncExternalStore(
            (listener) => {
              if (form && typeof form.subscribe === "function") {
                try {
                  return form.subscribe(listener);
                } catch {
                  return noop;
                }
              }
              return noop;
            },
            () => readSnapshot(form),
          );
        }
        return useFallbackSnapshot(form);
      }

      function runEffect(ctx, callback, label) {
        if (ctx && typeof ctx.effect === "function") {
          return ctx.effect(callback, label);
        }
        try {
          return callback();
        } catch {
          return undefined;
        }
      }

      function registerSlot(ctx, name, options, Component, label) {
        return runEffect(ctx, () => {
          if (!ctx || !ctx.slots
            || typeof ctx.slots.inject !== "function"
            || typeof ctx.slots.register !== "function") {
            return noop;
          }
          return ctx.slots.inject(name, () => ctx.slots.register(options, Component));
        }, label);
      }

      function fallbackT(key) {
        return hasOwn(en, key) ? en[key] : key;
      }

      function tOf(props) {
        return props && typeof props.t === "function" ? props.t : fallbackT;
      }

      function formStatus(snapshot, form) {
        if (!form) return "unavailable";
        if (!snapshot) return "loading";
        if (snapshot.status) return snapshot.status;
        return snapshot.value !== undefined ? "ready" : "loading";
      }

      function formWritable(snapshot, form) {
        if (!form) return false;
        if (snapshot && snapshot.writable === false) return false;
        return true;
      }

      function isOverridden(snapshot, key) {
        if (!snapshot || !hasOwn(snapshot.user, key)) return false;
        // DSH's configEditor copies the whole entry config into `user` when a
        // single field changes, so an own key equal to the inherited value is
        // not a real override and must not show a badge.
        return !valuesEqual(normalizeFieldValue(key, snapshot.user[key]), inheritedValue(snapshot, key));
      }

      function inheritedValue(snapshot, key) {
        if (snapshot && isObject(snapshot.base) && hasOwn(snapshot.base, key)) {
          return normalizeFieldValue(key, snapshot.base[key]);
        }
        return hasOwn(DEFAULTS, key) ? DEFAULTS[key] : "";
      }

      function fieldId(mode, key) {
        return `dsh-es-${mode}-${key}`;
      }

      function providerOptions(kind, current, t) {
        const source = kind === "fetch" ? FETCH_PROVIDERS : SEARCH_PROVIDERS;
        const options = source.map((entry) => ({ value: entry.value, label: t(entry.labelKey) }));
        const value = String(current ?? "").trim();
        if (value && !options.some((option) => option.value === value)) {
          options.push({ value, label: `${t("customProvider")}: ${value}` });
        }
        return options;
      }

      function asChildren(children) {
        if (children === undefined || children === null || children === false) return [];
        return Array.isArray(children) ? children : [children];
      }

      function GlobeSearchIcon(props) {
        const size = props && Number.isFinite(props.size) ? props.size : 16;
        return h(
          "svg",
          {
            className: "dsh-es-icon",
            width: size,
            height: size,
            viewBox: "0 0 16 16",
            fill: "none",
            stroke: "currentColor",
            strokeWidth: 1.4,
            strokeLinecap: "round",
            strokeLinejoin: "round",
            "aria-hidden": "true",
            focusable: "false",
          },
          h("circle", { cx: 6.4, cy: 6.4, r: 4.4 }),
          h("path", { d: "M2.1 6.4h8.6" }),
          h("path", { d: "M6.4 2a6.5 6.5 0 0 1 0 8.8" }),
          h("path", { d: "M6.4 2a6.5 6.5 0 0 0 0 8.8" }),
          h("path", { d: "M9.7 9.7 14 14" }),
        );
      }

      function SettingsCard(props) {
        const t = tOf(props);
        const children = asChildren(props.children);
        const actions = props.actions ? [h("div", { key: "actions", className: "dsh-es-card-actions" }, props.actions)] : [];
        return h(
          "section",
          { className: "dsh-es-card", "aria-labelledby": props.titleId },
          h(
            "div",
            { className: "dsh-es-card-head" },
            h(
              "div",
              null,
              h("h3", { className: "dsh-es-card-title", id: props.titleId }, props.title),
              props.hint ? h("p", { className: "dsh-es-card-hint" }, props.hint) : null,
            ),
            ...actions,
          ),
          h("div", { className: "dsh-es-card-body" }, ...children),
        );
      }

      function FieldRow(props) {
        const labelNode = props.htmlFor
          ? h("label", { className: "dsh-es-field-label", htmlFor: props.htmlFor }, props.label)
          : h("span", { className: "dsh-es-field-label", id: props.labelId }, props.label);
        return h(
          "div",
          { className: "dsh-es-field" },
          h(
            "div",
            { className: "dsh-es-field-head" },
            h(
              "div",
              { className: "dsh-es-field-copy" },
              h(
                "div",
                { className: "dsh-es-label-line" },
                labelNode,
                props.overridden ? h("span", { className: "dsh-es-badge" }, props.overriddenLabel) : null,
                props.overridden && props.onReset
                  ? h(
                    "button",
                    {
                      type: "button",
                      className: "dsh-es-reset",
                      onClick: props.onReset,
                      disabled: props.disabled,
                      "aria-label": `${props.resetLabel}: ${props.label}`,
                    },
                    props.resetLabel,
                  )
                  : null,
              ),
              props.hint
                ? h("p", { className: "dsh-es-hint", id: props.hintId }, props.hint)
                : null,
            ),
            h("div", { className: "dsh-es-control" }, props.children),
          ),
          props.error
            ? h("p", { className: "dsh-es-error", role: "alert" }, props.error)
            : null,
        );
      }

      function Switch(props) {
        return h(
          "button",
          {
            type: "button",
            id: props.id,
            role: "switch",
            "aria-checked": props.checked ? "true" : "false",
            "aria-labelledby": props.labelId,
            className: "dsh-es-switch",
            disabled: props.disabled,
            onClick: () => {
              if (!props.disabled) props.onChange(!props.checked);
            },
          },
          h("span", { className: "dsh-es-switch-thumb", "aria-hidden": "true" }),
        );
      }

      function Segmented(props) {
        const options = props.options || [];
        const move = (event, direction) => {
          if (props.disabled) return;
          const index = options.findIndex((option) => option.value === props.value);
          const nextIndex = (index + direction + options.length) % options.length;
          if (options[nextIndex] && nextIndex !== index) {
            event.preventDefault();
            props.onChange(options[nextIndex].value);
          }
        };
        return h(
          "div",
          {
            className: "dsh-es-segmented",
            role: "radiogroup",
            "aria-labelledby": props.labelId,
            onKeyDown: (event) => {
              if (event.key === "ArrowRight" || event.key === "ArrowDown") move(event, 1);
              if (event.key === "ArrowLeft" || event.key === "ArrowUp") move(event, -1);
            },
          },
          ...options.map((option) => h(
            "button",
            {
              key: option.value,
              type: "button",
              role: "radio",
              "aria-checked": props.value === option.value ? "true" : "false",
              className: "dsh-es-segment",
              disabled: props.disabled,
              onClick: () => {
                if (!props.disabled) props.onChange(option.value);
              },
            },
            option.label,
          )),
        );
      }

      function TextInput(props) {
        return h("input", {
          id: props.id,
          className: `dsh-es-input${props.numeric ? " dsh-es-input--number" : ""}`,
          type: props.numeric ? "number" : "text",
          value: props.value,
          min: props.min,
          max: props.max,
          step: props.step,
          inputMode: props.numeric ? "numeric" : undefined,
          placeholder: props.placeholder,
          spellCheck: false,
          autoComplete: "off",
          disabled: props.disabled,
          "aria-invalid": props.invalid ? "true" : "false",
          "aria-describedby": props.describedBy,
          onChange: (event) => props.onChange(event.target.value),
        });
      }

      function SelectControl(props) {
        return h(
          "select",
          {
            id: props.id,
            className: "dsh-es-select",
            value: props.value,
            disabled: props.disabled,
            "aria-invalid": props.invalid ? "true" : "false",
            "aria-describedby": props.describedBy,
            onChange: (event) => props.onChange(event.target.value),
          },
          ...props.options.map((option) => h("option", { key: option.value, value: option.value }, option.label)),
        );
      }

      function FeedbackBanner(props) {
        if (!props.kind || props.kind === "idle") return null;
        const role = props.kind === "error" || props.kind === "invalid" ? "alert" : "status";
        return h(
          "div",
          {
            className: `dsh-es-banner dsh-es-banner--${props.kind}`,
            role,
            "aria-live": role === "alert" ? "assertive" : "polite",
          },
          h("span", { className: "dsh-es-banner-dot", "aria-hidden": "true" }),
          h("span", null, props.message),
        );
      }

      function CredentialsCard(props) {
        const t = tOf(props);
        const credsState = useState({ loaded: false, available: false, items: [], error: "" });
        const draftState = useState({});
        const busyState = useState("");
        const noteState = useState({ kind: "idle", message: "" });
        const expandState = useState(false);

        const creds = credsState[0];
        const setCreds = typeof credsState[1] === "function" ? credsState[1] : noop;
        const drafts = draftState[0] || {};
        const setDrafts = typeof draftState[1] === "function" ? draftState[1] : noop;
        const busyRef = busyState[0] || "";
        const setBusyRef = typeof busyState[1] === "function" ? busyState[1] : noop;
        const note = noteState[0] || { kind: "idle", message: "" };
        const setNote = typeof noteState[1] === "function" ? noteState[1] : noop;
        const expanded = Boolean(expandState[0]);
        const setExpanded = typeof expandState[1] === "function" ? expandState[1] : noop;

        useEffect(() => {
          let cancelled = false;
          bridgePost("status", {}).then((res) => {
            if (cancelled) return;
            if (res && res.ok && res.credentials && Array.isArray(res.credentials.items)) {
              setCreds({
                loaded: true,
                available: Boolean(res.credentials.available),
                items: res.credentials.items,
                error: "",
              });
            } else {
              setCreds({ loaded: true, available: false, items: [], error: (res && res.error) || "" });
            }
          });
          return () => { cancelled = true; };
        }, []);

        const saveKey = async (ref) => {
          const val = String(drafts[ref] || "").trim();
          if (!val || busyRef) return;
          setBusyRef(ref);
          setNote({ kind: "idle", message: "" });
          const res = await bridgePost("credentials-set", { ref, value: val });
          setBusyRef("");
          if (res && res.ok && res.credentials) {
            const nextDrafts = { ...drafts };
            delete nextDrafts[ref];
            setDrafts(nextDrafts);
            setCreds({
              loaded: true,
              available: Boolean(res.credentials.available),
              items: res.credentials.items || [],
              error: "",
            });
            setNote({ kind: "saved", message: `${ref}: ${t("credsSaved")}` });
          } else {
            setNote({ kind: "error", message: (res && res.error) || t("saveFailed") });
          }
        };

        const clearKey = async (ref) => {
          if (busyRef) return;
          setBusyRef(ref);
          setNote({ kind: "idle", message: "" });
          const res = await bridgePost("credentials-unset", { ref });
          setBusyRef("");
          if (res && res.ok && res.credentials) {
            setCreds({
              loaded: true,
              available: Boolean(res.credentials.available),
              items: res.credentials.items || [],
              error: "",
            });
            setNote({ kind: "saved", message: `${ref}: ${t("credsCleared")}` });
          } else {
            setNote({ kind: "error", message: (res && res.error) || t("saveFailed") });
          }
        };

        const visibleItems = expanded ? creds.items : creds.items.slice(0, 5);

        return h(
          SettingsCard,
          {
            key: "credentials",
            titleId: "section-creds-title",
            title: t("credsTitle"),
            hint: t("credsHint"),
          },
          note.kind !== "idle" ? h(FeedbackBanner, { kind: note.kind, message: note.message }) : null,
          !creds.loaded
            ? h("p", { className: "dsh-es-hint" }, t("loading"))
            : creds.items.length === 0
              ? h("p", { className: "dsh-es-hint" }, t("credsUnavailable"))
              : h(
                "div",
                { className: "dsh-es-cred-list" },
                ...visibleItems.map((item) => {
                  const pillClass = item.source === "credentials"
                    ? "dsh-es-pill dsh-es-pill--ok"
                    : item.source === "env"
                      ? "dsh-es-pill dsh-es-pill--warn"
                      : "dsh-es-pill";
                  const pillLabel = item.source === "credentials"
                    ? t("credsSourceCred")
                    : item.source === "env"
                      ? t("credsSourceEnv")
                      : t("credsSourceNone");
                  const isBusy = busyRef === item.ref;
                  return h(
                    "div",
                    { key: item.ref, className: "dsh-es-cred-row" },
                    h(
                      "div",
                      { className: "dsh-es-cred-meta" },
                      h(
                        "div",
                        { className: "dsh-es-cred-name" },
                        h("span", null, item.label),
                        h("span", { className: pillClass }, pillLabel),
                      ),
                      h(
                        "div",
                        { className: "dsh-es-label-line" },
                        h("span", { className: "dsh-es-cred-ref" }, item.ref),
                        item.docsUrl
                          ? h(
                            "a",
                            {
                              className: "dsh-es-cred-link",
                              href: item.docsUrl,
                              target: "_blank",
                              rel: "noreferrer noopener",
                            },
                            t("credsDocs"),
                          )
                          : null,
                      ),
                    ),
                    h("input", {
                      type: "password",
                      className: "dsh-es-input",
                      value: drafts[item.ref] || "",
                      placeholder: t("credsPlaceholder"),
                      autoComplete: "new-password",
                      disabled: !item.writable || isBusy,
                      "aria-label": item.ref,
                      onChange: (ev) => setDrafts({ ...drafts, [item.ref]: ev.target.value }),
                    }),
                    h(
                      "div",
                      { className: "dsh-es-cred-actions" },
                      h(
                        "button",
                        {
                          type: "button",
                          className: "dsh-es-btn dsh-es-btn--secondary",
                          disabled: !item.writable || isBusy || !String(drafts[item.ref] || "").trim(),
                          onClick: () => saveKey(item.ref),
                        },
                        t("credsSave"),
                      ),
                      item.source === "credentials"
                        ? h(
                          "button",
                          {
                            type: "button",
                            className: "dsh-es-btn dsh-es-btn--ghost",
                            disabled: !item.writable || isBusy,
                            onClick: () => clearKey(item.ref),
                          },
                          t("credsClear"),
                        )
                        : null,
                    ),
                  );
                }),
                creds.items.length > 5
                  ? h(
                    "button",
                    {
                      type: "button",
                      className: "dsh-es-btn dsh-es-btn--ghost",
                      onClick: () => setExpanded(!expanded),
                    },
                    expanded ? t("credsShowLess") : `${t("credsShowMore")} (${creds.items.length})`,
                  )
                  : null,
              ),
        );
      }

      function DiagnosticsCard(props) {
        const t = tOf(props);
        const docState = useState({ running: false, report: null, error: "" });
        const clearCoolState = useState(false);
        const queryState = useState("DeepSeek Harness");
        const engineState = useState("");
        const testState = useState({ running: false, result: null, error: "" });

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
          ),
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
            }),
            h("input", {
              type: "text",
              className: "dsh-es-input",
              value: testEngine,
              placeholder: t("testEnginePlaceholder"),
              disabled: testRes.running,
              "aria-label": t("testEnginePlaceholder"),
              onChange: (ev) => setTestEngine(ev.target.value),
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
        );
      }

      function EasySearchRowSummary(props) {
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

      function EasySearchActivityTitle(props) {
        const t = tOf(props);
        return h(
          "span",
          { className: "dsh-es-activity-title" },
          h(GlobeSearchIcon, { size: 14 }),
          h("span", null, t("activityTitle")),
        );
      }

      function EasySearchActivityPanel(props) {
        const t = tOf(props);
        const dataState = useState({ loaded: false, inFlight: [], history: [], error: "" });
        const data = dataState[0];
        const setData = typeof dataState[1] === "function" ? dataState[1] : noop;

        const refresh = () => {
          bridgePost("activity", {}).then((res) => {
            if (res && res.ok) {
              setData({
                loaded: true,
                inFlight: Array.isArray(res.inFlight) ? res.inFlight : [],
                history: Array.isArray(res.history) ? res.history : [],
                error: "",
              });
            } else {
              setData({
                loaded: true,
                inFlight: [],
                history: [],
                error: (res && res.error) || "",
              });
            }
          });
        };

        const clearHistory = () => {
          bridgePost("activity-clear", {}).then(() => refresh());
        };

        useEffect(() => {
          refresh();
          const timer = setInterval(refresh, 2500);
          return () => clearInterval(timer);
        }, []);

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
          return h(
            "article",
            { key: run.id, className: "dsh-es-activity-item" },
            h(
              "div",
              { className: "dsh-es-activity-meta" },
              h("span", { className: "dsh-es-pill" }, run.kind),
              h("span", { className: badgeClass }, `${statusLabel} · ${run.durationMs || 0}ms`),
            ),
            h("div", { className: "dsh-es-activity-target" }, run.target || run.kind),
            Array.isArray(run.engines) && run.engines.length > 0
              ? h("div", { className: "dsh-es-activity-meta" }, h("span", null, run.engines.join(" · ")))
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
          data.inFlight.length > 0
            ? h(
              "section",
              { className: "dsh-es-activity-list" },
              h("span", { className: "dsh-es-hint" }, `${t("activityInFlight")} (${data.inFlight.length})`),
              ...data.inFlight.map(renderRun),
            )
            : null,
          data.history.length > 0
            ? h(
              "section",
              { className: "dsh-es-activity-list" },
              h("span", { className: "dsh-es-hint" }, `${t("activityRecent")} (${data.history.length})`),
              ...data.history.map(renderRun),
            )
            : h("p", { className: "dsh-es-hint" }, data.loaded ? t("activityEmpty") : t("loading")),
        );
      }

      function EasySearchSettingsPage(props) {
        const mode = props && props.mode === "bundle" ? "bundle" : "section";
        const pluginForm = (props && props.pluginForm) || null;
        const webForm = (props && props.webForm) || null;
        const t = tOf(props);

        const pluginSnap = useFormSnapshot(pluginForm);
        const webSnap = useFormSnapshot(webForm);
        const serverDraft = draftFromSnapshots(pluginSnap, webSnap);

        const editsState = useState({});
        const feedbackState = useState({ kind: "idle", message: "" });
        const errorsState = useState({});
        const savingState = useState(false);

        const edits = editsState[0] || {};
        const setEdits = typeof editsState[1] === "function" ? editsState[1] : noop;
        const feedback = feedbackState[0] || { kind: "idle", message: "" };
        const setFeedback = typeof feedbackState[1] === "function" ? feedbackState[1] : noop;
        const fieldErrors = errorsState[0] || {};
        const setFieldErrors = typeof errorsState[1] === "function" ? errorsState[1] : noop;
        const saving = Boolean(savingState[0]);
        const setSaving = typeof savingState[1] === "function" ? savingState[1] : noop;

        // Sparse edit layer over the latest Host snapshots: untouched fields always
        // follow the Host. An edit value of `undefined` is an explicit reset marker.
        const draft = { ...serverDraft };
        for (const [key, value] of Object.entries(edits)) {
          if (value !== undefined) draft[key] = value;
        }
        const dirty = Object.keys(edits).length > 0;

        const pluginStatus = formStatus(pluginSnap, pluginForm);
        const webStatus = formStatus(webSnap, webForm);
        const pluginWritable = formWritable(pluginSnap, pluginForm);
        const webWritable = formWritable(webSnap, webForm);
        const unavailable = pluginStatus === "unavailable" || webStatus === "unavailable";
        const readOnly = (!pluginWritable && Boolean(pluginForm)) || (!webWritable && Boolean(webForm));
        const loading = pluginStatus === "loading" || webStatus === "loading";
        const pluginDisabled = saving || pluginStatus === "unavailable" || pluginStatus === "loading" || !pluginWritable;
        const webDisabled = saving || webStatus === "unavailable" || webStatus === "loading" || !webWritable;

        const activeSearch = normalizeFieldValue(
          "searchProvider",
          isObject(webSnap && webSnap.value) ? webSnap.value.searchProvider : draft.searchProvider,
        );
        const activeFetch = normalizeFieldValue(
          "fetchProvider",
          isObject(webSnap && webSnap.value) ? webSnap.value.fetchProvider : draft.fetchProvider,
        );
        const easyActive = activeSearch === "easy-websearch" && activeFetch === "easy-websearch";

        const banner = feedback.kind !== "idle"
          ? feedback
          : unavailable
            ? { kind: "unavailable", message: t("unavailable") }
            : readOnly
              ? { kind: "readonly", message: t("readOnly") }
              : loading
                ? { kind: "loading", message: t("loading") }
                : null;

        const updateField = (key, value) => {
          setEdits({ ...edits, [key]: value });
          if (fieldErrors[key]) {
            const next = { ...fieldErrors };
            delete next[key];
            setFieldErrors(next);
          }
          if (feedback.kind !== "idle") setFeedback({ kind: "idle", message: "" });
        };

        const resetField = (key) => {
          updateField(key, undefined);
        };

        const resetAll = () => {
          if (saving) return;
          const next = {};
          for (const key of PLUGIN_KEYS) {
            if (pluginSnap && hasOwn(pluginSnap.user, key)) next[key] = undefined;
          }
          for (const key of WEB_KEYS) {
            if (webSnap && hasOwn(webSnap.user, key)) next[key] = undefined;
          }
          setEdits(next);
          setFieldErrors({});
          setFeedback({ kind: "idle", message: "" });
        };

        const discard = () => {
          if (saving) return;
          setEdits({});
          setFieldErrors({});
          setFeedback({ kind: "idle", message: "" });
        };

        const save = async () => {
          if (saving) return;
          const validation = validateDraft(draft);
          if (!validation.ok) {
            setFieldErrors(validation.errors);
            setFeedback({ kind: "invalid", message: t("invalid") });
            return;
          }
          setFieldErrors({});

          const pluginOps = buildMutationOps(pluginSnap, edits, PLUGIN_KEYS);
          const webOps = buildMutationOps(webSnap, edits, WEB_KEYS);
          if (pluginOps.length === 0 && webOps.length === 0) {
            setEdits({});
            setFeedback({ kind: "saved", message: t("unchanged") });
            return;
          }
          if (pluginOps.length > 0 && (!pluginForm || !pluginWritable)) {
            setFeedback({ kind: "error", message: t("readOnly") });
            return;
          }
          if (webOps.length > 0 && (!webForm || !webWritable)) {
            setFeedback({ kind: "error", message: t("readOnly") });
            return;
          }

          setSaving(true);
          setFeedback({ kind: "saving", message: t("saving") });
          let accepted = true;
          let failure = "";
          try {
            if (pluginOps.length > 0) {
              const ok = await pluginForm.mutate(pluginOps, pluginSnap && pluginSnap.revision);
              if (!ok) accepted = false;
            }
            if (accepted && webOps.length > 0) {
              const ok = await webForm.mutate(webOps, webSnap && webSnap.revision);
              if (!ok) accepted = false;
            }
          } catch (error) {
            accepted = false;
            failure = error && error.message ? error.message : String(error || "");
          } finally {
            setSaving(false);
          }
          if (accepted) {
            setEdits({});
            setFeedback({ kind: "saved", message: t("saved") });
          } else setFeedback({ kind: "error", message: failure ? `${t("saveFailed")} ${failure}` : t("saveFailed") });
        };

        const errorFor = (key) => (fieldErrors[key] ? t(ERROR_LABEL[key] || "errGeneric") : null);
        const overriddenLabel = t("overridden");
        const resetLabel = t("reset");

        const header = mode === "section"
          ? h(
            "header",
            { className: "dsh-es-header" },
            h("span", { className: "dsh-es-mark", "aria-hidden": "true" }, h(GlobeSearchIcon, { size: 22 })),
            h(
              "div",
              null,
              h("h2", { className: "dsh-es-title" }, t("title")),
              h("p", { className: "dsh-es-subtitle" }, t("subtitle")),
            ),
          )
          : h("p", { className: "dsh-es-bundle-hint" }, t("bundleHint"));

        const webCard = h(
          SettingsCard,
          {
            key: "web",
            titleId: `${mode}-web-title`,
            title: t("webCardTitle"),
            hint: t("webCardHint"),
          },
          h(
            "div",
            { className: "dsh-es-provider-summary" },
            h(
              "dl",
              { className: "dsh-es-provider-facts", "aria-label": t("currentActive") },
              h(
                "div",
                { className: "dsh-es-provider-fact" },
                h("dt", null, t("searchProvider")),
                h("dd", null, h("code", null, activeSearch || "—")),
              ),
              h(
                "div",
                { className: "dsh-es-provider-fact" },
                h("dt", null, t("fetchProvider")),
                h("dd", null, h("code", null, activeFetch || "—")),
              ),
            ),
            h(
              "span",
              { className: `dsh-es-status dsh-es-status--${easyActive ? "active" : "other"}` },
              easyActive ? t("active") : t("otherProvider"),
            ),
          ),
          h(
            "div",
            { className: "dsh-es-quick", role: "group", "aria-label": t("quickActions") },
            h(
              "button",
              {
                type: "button",
                className: "dsh-es-btn dsh-es-btn--secondary",
                disabled: webDisabled,
                onClick: () => {
                  if (webDisabled) return;
                  setEdits({ ...edits, searchProvider: "easy-websearch", fetchProvider: "easy-websearch" });
                  setFieldErrors({});
                  setFeedback({ kind: "idle", message: "" });
                },
              },
              t("useEasy"),
            ),
            h(
              "button",
              {
                type: "button",
                className: "dsh-es-btn dsh-es-btn--ghost",
                disabled: webDisabled,
                onClick: () => {
                  if (webDisabled) return;
                  setEdits({ ...edits, ...WEB_DEFAULTS });
                  setFieldErrors({});
                  setFeedback({ kind: "idle", message: "" });
                },
              },
              t("restoreDefaults"),
            ),
          ),
          h(
            FieldRow,
            {
              key: "searchProvider",
              htmlFor: fieldId(mode, "searchProvider"),
              label: t("searchProvider"),
              hint: t("searchProviderHint"),
              hintId: fieldId(mode, "searchProvider") + "-hint",
              overridden: isOverridden(webSnap, "searchProvider"),
              overriddenLabel,
              resetLabel,
              onReset: () => resetField("searchProvider"),
              disabled: webDisabled,
              error: errorFor("searchProvider"),
            },
            h(SelectControl, {
              id: fieldId(mode, "searchProvider"),
              value: draft.searchProvider,
              options: providerOptions("search", draft.searchProvider, t),
              disabled: webDisabled,
              invalid: Boolean(fieldErrors.searchProvider),
              describedBy: fieldId(mode, "searchProvider") + "-hint",
              onChange: (value) => updateField("searchProvider", value),
            }),
          ),
          h(
            FieldRow,
            {
              key: "fetchProvider",
              htmlFor: fieldId(mode, "fetchProvider"),
              label: t("fetchProvider"),
              hint: t("fetchProviderHint"),
              hintId: fieldId(mode, "fetchProvider") + "-hint",
              overridden: isOverridden(webSnap, "fetchProvider"),
              overriddenLabel,
              resetLabel,
              onReset: () => resetField("fetchProvider"),
              disabled: webDisabled,
              error: errorFor("fetchProvider"),
            },
            h(SelectControl, {
              id: fieldId(mode, "fetchProvider"),
              value: draft.fetchProvider,
              options: providerOptions("fetch", draft.fetchProvider, t),
              disabled: webDisabled,
              invalid: Boolean(fieldErrors.fetchProvider),
              describedBy: fieldId(mode, "fetchProvider") + "-hint",
              onChange: (value) => updateField("fetchProvider", value),
            }),
          ),
        );

        const langId = fieldId(mode, "defaultLang");
        const prefsCard = h(
          SettingsCard,
          {
            key: "prefs",
            titleId: `${mode}-prefs-title`,
            title: t("prefsTitle"),
            hint: t("prefsHint"),
          },
          h(
            FieldRow,
            {
              key: "defaultLang",
              label: t("defaultLang"),
              hint: t("defaultLangHint"),
              labelId: langId + "-label",
              hintId: langId + "-hint",
              overridden: isOverridden(pluginSnap, "defaultLang"),
              overriddenLabel,
              resetLabel,
              onReset: () => resetField("defaultLang"),
              disabled: pluginDisabled,
              error: errorFor("defaultLang"),
            },
            h(Segmented, {
              value: draft.defaultLang,
              labelId: langId + "-label",
              disabled: pluginDisabled,
              onChange: (value) => updateField("defaultLang", value),
              options: [
                { value: "auto", label: t("langAuto") },
                { value: "zh", label: t("langZh") },
                { value: "en", label: t("langEn") },
              ],
            }),
          ),
          h(
            FieldRow,
            {
              key: "fast",
              label: t("fast"),
              hint: t("fastHint"),
              labelId: fieldId(mode, "fast") + "-label",
              overridden: isOverridden(pluginSnap, "fast"),
              overriddenLabel,
              resetLabel,
              onReset: () => resetField("fast"),
              disabled: pluginDisabled,
              error: errorFor("fast"),
            },
            h(Switch, {
              id: fieldId(mode, "fast"),
              labelId: fieldId(mode, "fast") + "-label",
              checked: Boolean(draft.fast),
              disabled: pluginDisabled,
              onChange: (value) => updateField("fast", value),
            }),
          ),
          h(
            FieldRow,
            {
              key: "direct",
              label: t("direct"),
              hint: t("directHint"),
              labelId: fieldId(mode, "direct") + "-label",
              overridden: isOverridden(pluginSnap, "direct"),
              overriddenLabel,
              resetLabel,
              onReset: () => resetField("direct"),
              disabled: pluginDisabled,
              error: errorFor("direct"),
            },
            h(Switch, {
              id: fieldId(mode, "direct"),
              labelId: fieldId(mode, "direct") + "-label",
              checked: Boolean(draft.direct),
              disabled: pluginDisabled,
              onChange: (value) => updateField("direct", value),
            }),
          ),
          h(
            FieldRow,
            {
              key: "enableDeepResearch",
              label: t("enableDeepResearch"),
              hint: t("enableDeepResearchHint"),
              labelId: fieldId(mode, "enableDeepResearch") + "-label",
              overridden: isOverridden(pluginSnap, "enableDeepResearch"),
              overriddenLabel,
              resetLabel,
              onReset: () => resetField("enableDeepResearch"),
              disabled: pluginDisabled,
              error: errorFor("enableDeepResearch"),
            },
            h(Switch, {
              id: fieldId(mode, "enableDeepResearch"),
              labelId: fieldId(mode, "enableDeepResearch") + "-label",
              checked: Boolean(draft.enableDeepResearch),
              disabled: pluginDisabled,
              onChange: (value) => updateField("enableDeepResearch", value),
            }),
          ),
          h(
            FieldRow,
            {
              key: "maxPerDomain",
              htmlFor: fieldId(mode, "maxPerDomain"),
              label: t("maxPerDomain"),
              hint: t("maxPerDomainHint"),
              hintId: fieldId(mode, "maxPerDomain") + "-hint",
              overridden: isOverridden(pluginSnap, "maxPerDomain"),
              overriddenLabel,
              resetLabel,
              onReset: () => resetField("maxPerDomain"),
              disabled: pluginDisabled,
              error: errorFor("maxPerDomain"),
            },
            h(TextInput, {
              id: fieldId(mode, "maxPerDomain"),
              numeric: true,
              min: 0,
              max: 50,
              step: 1,
              value: draft.maxPerDomain,
              disabled: pluginDisabled,
              invalid: Boolean(fieldErrors.maxPerDomain),
              describedBy: fieldId(mode, "maxPerDomain") + "-hint",
              onChange: (value) => updateField("maxPerDomain", value),
            }),
          ),
          h(
            FieldRow,
            {
              key: "timeoutSec",
              htmlFor: fieldId(mode, "timeoutSec"),
              label: t("timeoutSec"),
              hint: t("timeoutSecHint"),
              hintId: fieldId(mode, "timeoutSec") + "-hint",
              overridden: isOverridden(pluginSnap, "timeoutSec"),
              overriddenLabel,
              resetLabel,
              onReset: () => resetField("timeoutSec"),
              disabled: pluginDisabled,
              error: errorFor("timeoutSec"),
            },
            h(TextInput, {
              id: fieldId(mode, "timeoutSec"),
              numeric: true,
              min: 2,
              max: 60,
              step: 1,
              value: draft.timeoutSec,
              disabled: pluginDisabled,
              invalid: Boolean(fieldErrors.timeoutSec),
              describedBy: fieldId(mode, "timeoutSec") + "-hint",
              onChange: (value) => updateField("timeoutSec", value),
            }),
          ),
          h(
            FieldRow,
            {
              key: "maxFetchChars",
              htmlFor: fieldId(mode, "maxFetchChars"),
              label: t("maxFetchChars"),
              hint: t("maxFetchCharsHint"),
              hintId: fieldId(mode, "maxFetchChars") + "-hint",
              overridden: isOverridden(pluginSnap, "maxFetchChars"),
              overriddenLabel,
              resetLabel,
              onReset: () => resetField("maxFetchChars"),
              disabled: pluginDisabled,
              error: errorFor("maxFetchChars"),
            },
            h(TextInput, {
              id: fieldId(mode, "maxFetchChars"),
              numeric: true,
              min: 500,
              max: 100000,
              step: 1,
              value: draft.maxFetchChars,
              disabled: pluginDisabled,
              invalid: Boolean(fieldErrors.maxFetchChars),
              describedBy: fieldId(mode, "maxFetchChars") + "-hint",
              onChange: (value) => updateField("maxFetchChars", value),
            }),
          ),
        );

        const advancedCard = h(
          SettingsCard,
          {
            key: "advanced",
            titleId: `${mode}-advanced-title`,
            title: t("advancedTitle"),
            hint: t("advancedHint"),
          },
          h(
            FieldRow,
            {
              key: "engines",
              htmlFor: fieldId(mode, "engines"),
              label: t("engines"),
              hint: t("enginesHint"),
              hintId: fieldId(mode, "engines") + "-hint",
              overridden: isOverridden(pluginSnap, "engines"),
              overriddenLabel,
              resetLabel,
              onReset: () => resetField("engines"),
              disabled: pluginDisabled,
              error: errorFor("engines"),
            },
            h(
              "div",
              { className: "dsh-es-stack" },
              h(TextInput, {
                id: fieldId(mode, "engines"),
                value: draft.engines,
                placeholder: "ddg,bing,github,examcp",
                disabled: pluginDisabled,
                invalid: Boolean(fieldErrors.engines),
                describedBy: fieldId(mode, "engines") + "-hint",
                onChange: (value) => updateField("engines", value),
              }),
              h(
                "div",
                { className: "dsh-es-chips", role: "group", "aria-label": t("engines") },
                ...[
                  { label: t("enginesPresetAuto"), value: "" },
                  { label: t("enginesPresetEn"), value: "ddg,bing,github,examcp" },
                  { label: t("enginesPresetCn"), value: "baidu,bing,sogouweb,juejin" },
                ].map((preset) => h(
                  "button",
                  {
                    key: preset.label,
                    type: "button",
                    className: "dsh-es-chip",
                    disabled: pluginDisabled,
                    onClick: () => updateField("engines", preset.value),
                  },
                  preset.label,
                )),
              ),
            ),
          ),
          h(
            FieldRow,
            {
              key: "searxngBaseUrl",
              htmlFor: fieldId(mode, "searxngBaseUrl"),
              label: t("searxngBaseUrl"),
              hint: t("searxngBaseUrlHint"),
              hintId: fieldId(mode, "searxngBaseUrl") + "-hint",
              overridden: isOverridden(pluginSnap, "searxngBaseUrl"),
              overriddenLabel,
              resetLabel,
              onReset: () => resetField("searxngBaseUrl"),
              disabled: pluginDisabled,
              error: errorFor("searxngBaseUrl"),
            },
            h(TextInput, {
              id: fieldId(mode, "searxngBaseUrl"),
              value: draft.searxngBaseUrl,
              placeholder: "http://localhost:8080",
              disabled: pluginDisabled,
              invalid: Boolean(fieldErrors.searxngBaseUrl),
              describedBy: fieldId(mode, "searxngBaseUrl") + "-hint",
              onChange: (value) => updateField("searxngBaseUrl", value),
            }),
          ),
        );

        const actionBar = h(
          "div",
          { className: "dsh-es-actionbar", role: "group", "aria-label": t("actions") },
          h(
            "span",
            { className: `dsh-es-actionbar-info${dirty ? " dsh-es-actionbar-info--dirty" : ""}` },
            dirty ? t("unsaved") : t("noChanges"),
          ),
          h(
            "div",
            { className: "dsh-es-actionbar-buttons" },
            h(
              "button",
              {
                type: "button",
                className: "dsh-es-btn dsh-es-btn--ghost",
                disabled: saving || unavailable || readOnly,
                onClick: resetAll,
              },
              t("resetDefaults"),
            ),
            h(
              "button",
              {
                type: "button",
                className: "dsh-es-btn dsh-es-btn--secondary",
                disabled: saving || !dirty,
                onClick: discard,
              },
              t("discard"),
            ),
            h(
              "button",
              {
                type: "button",
                className: "dsh-es-btn dsh-es-btn--primary",
                disabled: saving || unavailable || readOnly || !dirty,
                onClick: save,
              },
              saving ? t("saving") : t("save"),
            ),
          ),
        );

        return h(
          "div",
          { className: "dsh-es-root", "data-dsh-easysearch-settings": mode },
          h("style", { key: "style" }, CSS),
          h(FeedbackBanner, { key: "banner", kind: banner ? banner.kind : "idle", message: banner ? banner.message : "" }),
          header,
          webCard,
          prefsCard,
          advancedCard,
          actionBar,
          mode === "section" ? h(CredentialsCard, { key: "creds", t }) : null,
          mode === "section" ? h(DiagnosticsCard, { key: "diag", t }) : null,
        );
      }

      function apply(ctx) {
        const pluginForm = getForm(ctx, "dsh-easysearch");
        const webForm = getForm(ctx, "web");
        const t = ctx && ctx.locale && typeof ctx.locale.bind === "function"
          ? ctx.locale.bind(NS)
          : fallbackT;

        runEffect(ctx, () => {
          if (!ctx || !ctx.locale || typeof ctx.locale.register !== "function") return noop;
          return ctx.locale.register(NS, { en, zh });
        }, "dsh-easysearch: locale dictionaries");

        const sectionPage = function EasySearchSettingsSection(props) {
          return h(EasySearchSettingsPage, {
            ...(props || {}),
            mode: "section",
            pluginForm,
            webForm,
            t,
          });
        };

        const bundlePage = function EasySearchSettingsBundle(props) {
          return h(EasySearchSettingsPage, {
            ...(props || {}),
            mode: "bundle",
            pluginForm,
            webForm,
            t,
          });
        };

        registerSlot(
          ctx,
          "settings.section",
          {
            name: "settings.section",
            id: "easy-websearch",
            order: 45,
            label: () => t("nav"),
            locale: NS,
          },
          sectionPage,
          "dsh-easysearch: settings section",
        );

        registerSlot(
          ctx,
          "settings.section.icon",
          {
            name: "settings.section.icon",
            id: "easy-websearch",
          },
          GlobeSearchIcon,
          "dsh-easysearch: settings section icon",
        );

        registerSlot(
          ctx,
          "plugins.bundle.config",
          {
            name: "plugins.bundle.config",
            key: "dsh-easysearch",
            locale: NS,
          },
          bundlePage,
          "dsh-easysearch: plugin bundle config",
        );

        const rowConfig = function EasySearchRowConfig(props) {
          if (props && props.view === "summary") {
            return h(EasySearchRowSummary, { pluginForm, webForm, t });
          }
          return h(EasySearchSettingsPage, {
            ...(props || {}),
            mode: "bundle",
            pluginForm,
            webForm,
            t,
          });
        };

        registerSlot(
          ctx,
          "plugins.row.config",
          {
            name: "plugins.row.config",
            key: "dsh-easysearch#dsh-easysearch",
            locale: NS,
          },
          rowConfig,
          "dsh-easysearch: plugin row config",
        );

        // Optional slash commands (`/easy-search-engine` popupSelect + `/easy-search` quick action).
        if (ctx && typeof ctx.inject === "function") {
          ctx.inject(["commandUi"], (cctx) => {
            const commandUi = typeof cctx.get === "function" ? cctx.get("commandUi") : cctx.commandUi;
            if (!commandUi || typeof commandUi.register !== "function") return;

            runEffect(cctx, () => {
              const disposeEngine = commandUi.register({
                name: "easy-search-engine",
                description: () => t("slashSwitchEngine"),
                available: () => Boolean(pluginForm),
                ui: {
                  kind: "popupSelect",
                  options: async () => {
                    const snap = readSnapshot(pluginForm);
                    const cur = draftFromSnapshots(snap, readSnapshot(webForm));
                    return [
                      {
                        id: "preset-auto",
                        value: "preset:",
                        label: t("slashPresetAuto"),
                        description: t("slashPresetAutoDesc"),
                        active: !cur.engines,
                      },
                      {
                        id: "preset-en",
                        value: "preset:ddg,bing,github,examcp",
                        label: t("slashPresetEn"),
                        description: t("slashPresetEnDesc"),
                        active: cur.engines === "ddg,bing,github,examcp",
                      },
                      {
                        id: "preset-cn",
                        value: "preset:baidu,bing,sogouweb,juejin",
                        label: t("slashPresetCn"),
                        description: t("slashPresetCnDesc"),
                        active: cur.engines === "baidu,bing,sogouweb,juejin",
                      },
                      {
                        id: "toggle-fast",
                        value: cur.fast ? "fast:false" : "fast:true",
                        label: cur.fast ? t("slashToggleFastOff") : t("slashToggleFastOn"),
                        description: t("slashToggleFastDesc"),
                        active: Boolean(cur.fast),
                      },
                    ];
                  },
                  onSelect: async (option) => {
                    if (!pluginForm || typeof pluginForm.mutate !== "function" || !option) return;
                    const snap = readSnapshot(pluginForm);
                    const val = String(option.value || "");
                    if (val.startsWith("preset:")) {
                      const engines = val.slice("preset:".length);
                      await pluginForm.mutate([{ op: "set", path: ["engines"], value: engines }], snap && snap.revision);
                    } else if (val === "fast:true" || val === "fast:false") {
                      await pluginForm.mutate([{ op: "set", path: ["fast"], value: val === "fast:true" }], snap && snap.revision);
                    }
                  },
                },
              });

              const disposeOpen = commandUi.register({
                name: "easy-search",
                description: () => t("slashOpenSettings"),
                available: () => true,
                ui: {
                  kind: "action",
                  run: () => {
                    try {
                      const shortcuts = typeof cctx.get === "function" ? cctx.get("shortcuts") : null;
                      if (shortcuts && typeof shortcuts.run === "function") {
                        shortcuts.run("settings.open");
                      }
                    } catch {
                      // Best-effort shortcut trigger; no-op if unavailable.
                    }
                  },
                },
              });

              return () => {
                try { disposeEngine && disposeEngine(); } catch { /* ignore */ }
                try { disposeOpen && disposeOpen(); } catch { /* ignore */ }
              };
            }, "dsh-easysearch: slash commands");
          });

          // Optional right-sidebar live Activity tab (DSH 0.2.2-rc.1+; silently skipped on older hosts).
          ctx.inject(["sidebarRightTabs"], (sctx) => {
            const tabs = typeof sctx.get === "function" ? sctx.get("sidebarRightTabs") : sctx.sidebarRightTabs;
            if (!tabs || typeof tabs.register !== "function") return;
            const TAB_ID = "dsh-easysearch-activity";
            const TAB_KIND = "dsh-easysearch-activity";

            runEffect(sctx, () => tabs.register({
              id: TAB_ID,
              kind: TAB_KIND,
              priority: "extension",
              title: () => t("activityTitle"),
              guide: [
                {
                  id: "easysearch-activity",
                  order: 35,
                  title: () => t("activityTitle"),
                  description: () => t("activitySubtitle"),
                },
              ],
            }), "dsh-easysearch: activity sidebar tab type");

            const ActivityBody = function EasySearchActivityBody(props) {
              return h(EasySearchActivityPanel, { ...(props || {}), t });
            };
            const ActivityHead = function EasySearchActivityHead(props) {
              return h(EasySearchActivityTitle, { ...(props || {}), t });
            };

            registerSlot(
              sctx,
              "sidebar.right.pane.tab",
              { name: "sidebar.right.pane.tab", key: TAB_ID },
              ActivityBody,
              "dsh-easysearch: activity sidebar body",
            );
            registerSlot(
              sctx,
              "sidebar.right.pane.tab.title",
              { name: "sidebar.right.pane.tab.title", key: TAB_ID },
              ActivityHead,
              "dsh-easysearch: activity sidebar title",
            );
          });
        }
      }

      return {
        NS,
        BRIDGE_PREFIX,
        bridgeUrl,
        inject: ["slots", "locale", "configForms"],
        apply,
        validateDraft,
        buildMutationOps,
        PLUGIN_KEYS,
        WEB_KEYS,
        PLUGIN_DEFAULTS,
        WEB_DEFAULTS,
        EasySearchSettingsPage,
        EasySearchRowSummary,
        EasySearchActivityPanel,
        CredentialsCard,
        DiagnosticsCard,
        GlobeSearchIcon,
      };
    },
  });
})();
