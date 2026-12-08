/**
 * dsh-easysearch — browser half.
 *
 * GENERATED FILE — edit modules under `client-src/` and run:
 *   node scripts/build-client.mjs
 *
 * Native, zero-build Visual Settings UI for DeepSeek Harness. Only `react` is
 * required; the component tree uses `React.createElement` directly.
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
      const useState = typeof React.useState === "function" ? React.useState : (initial) => [typeof initial === "function" ? initial() : initial, noop];
      const useEffect = typeof React.useEffect === "function" ? React.useEffect : noop;
      const HAS_USE_SYNC_EXTERNAL_STORE = typeof React.useSyncExternalStore === "function";

      // ── client-src/constants.js ───────────────────────────────────────────
      /** Shared schema keys, defaults, validation bounds, and provider tables. */
      const NS = "dsh-easysearch";

      const PLUGIN_KEYS = Object.freeze([
        "defaultLang",
        "promptLang",
        "fast",
        "direct",
        "maxPerDomain",
        "timeoutSec",
        "maxFetchChars",
        "enableDeepResearch",
        "enableAdvancedSearch",
        "enableDomainSearch",
        "enableCacheSearch",
        "showSidebarEntry",
        "enableSlashCommands",
        "cacheTtlSec",
        "excludeSites",
        "proxyUrl",
        "engines",
        "searxngBaseUrl",
        "enableBrowserFetch",
        "browserPath",
      ]);

      const WEB_KEYS = Object.freeze(["searchProvider", "fetchProvider"]);

      const PLUGIN_DEFAULTS = Object.freeze({
        defaultLang: "auto",
        promptLang: "auto",
        fast: false,
        direct: false,
        maxPerDomain: 3,
        timeoutSec: 12,
        maxFetchChars: 20000,
        enableDeepResearch: true,
        enableAdvancedSearch: true,
        enableDomainSearch: true,
        enableCacheSearch: true,
        showSidebarEntry: true,
        enableSlashCommands: true,
        cacheTtlSec: 60,
        excludeSites: "",
        proxyUrl: "",
        engines: "",
        searxngBaseUrl: "",
        enableBrowserFetch: false,
        browserPath: "",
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
        cacheTtlSec: { min: 0, max: 300 },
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

      const FALLBACK_VERSION = "v0.1.9";

      // ── client-src/i18n.js ───────────────────────────────────────────
      /** Bilingual EN/ZH string tables and translation helpers. */
      const en = {
        nav: "Easy WebSearch",
        title: "Easy WebSearch",
        subtitle: "Live search, fetch, and research settings for the native easy-websearch plugin.",
        bundleHint: "Changes apply live — no DSH restart required.",
        pluginVersion: "Plugin version",
        checkUpdates: "Check updates",
        checkingUpdates: "Checking…",
        upToDate: "Up to date",
        updateAvailable: "Update available",
        updateCheckFailed: "Update check failed.",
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
        promptLang: "Prompt language",
        promptLangHint: "Language of the injected plugin guide. Auto follows the default language.",
        fast: "Fast mode",
        fastHint: "Uses a smaller engine pool and a shorter timeout for quick lookups.",
        direct: "Direct connections",
        directHint: "Bypass HTTP(S)_PROXY for every search and fetch request.",
        enableDeepResearch: "Deep research tool",
        enableDeepResearchHint: "Registers deep_research on ctx.tools. Toggling applies live on the next turn — no restart.",
        enableAdvancedSearch: "Advanced search tool",
        enableAdvancedSearchHint: "Registers advanced_search (since / site / verticals) on ctx.tools. Applies live on the next turn.",
        enableDomainSearch: "Domain search tool",
        enableDomainSearchHint: "Registers the domain_search vertical tool. Applies live on the next turn.",
        enableCacheSearch: "Cached search tool",
        enableCacheSearchHint: "Registers the persistent search_cache tool. Applies live on the next turn.",
        showSidebarEntry: "Sidebar entry",
        showSidebarEntryHint: "Shows the Easy WebSearch entry in the left sidebar panel list.",
        enableSlashCommands: "Slash commands",
        enableSlashCommandsHint: "Registers /easy-search-engine and /easy-search in the command palette.",
        maxPerDomain: "Max results per domain",
        maxPerDomainHint: "Head-of-results cap per domain. 0 = unlimited (0–50).",
        timeoutSec: "Per-engine timeout",
        timeoutSecHint: "Seconds per engine request (2–60).",
        maxFetchChars: "Max fetch characters",
        maxFetchCharsHint: "Maximum characters returned by web_fetch (500–100000).",
        cacheTtlSec: "Search cache TTL",
        cacheTtlSecHint: "Seconds to keep in-process search results (0–300). 0 disables the cache.",
        clearCache: "Clear cache",
        clearingCache: "Clearing…",
        cacheClearFailed: "Could not clear the cache.",
        cacheEntries: "Cached entries",
        cacheHits: "Hits",
        advancedTitle: "Advanced routing",
        advancedHint: "Optional routing controls for power users.",
        engines: "Engine allowlist",
        enginesHint: "Comma-separated engines. Leave blank for automatic intent routing.",
        enginesPresetAuto: "Auto (blank)",
        enginesPresetEn: "EN Dev",
        enginesPresetCn: "CN",
        searxngBaseUrl: "SearXNG base URL",
        searxngBaseUrlHint: "Optional self-hosted SearXNG URL. Leave blank to disable. http:// or https:// only.",
        excludeSites: "Excluded domains",
        excludeSitesHint: "Comma-separated domains removed from every search result.",
        excludeSitesClear: "Clear",
        excludeSitesCnNoise: "CN Noise",
        proxyUrl: "HTTP(S) proxy",
        proxyUrlHint: "Optional proxy for search and fetch requests. Leave blank to use the environment.",
        enableBrowserFetch: "Local browser fallback",
        enableBrowserFetchHint: "Falls back to a local headless Chrome/Edge when the primary fetch returns an empty shell.",
        browserPath: "Browser executable",
        browserPathHint: "Optional explicit path to a Chromium-based browser. Leave blank to auto-detect.",
        browserDetected: "Detected",
        browserNotFound: "Not found",
        browserMissing: "Configured path not found",
        browserChecking: "Checking…",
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
        errCacheTtl: "Enter an integer from 0 to 300.",
        errExcludeSites: "Enter a comma-separated list of domains, or leave it blank.",
        errProxyUrl: "Enter a valid http:// or https:// proxy URL, or leave it blank.",
        errPromptLang: "Choose Auto, Chinese, or English.",
        errBrowserPath: "Enter a valid executable path, or leave it blank.",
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
        activityFilterAll: "All",
        activityFilterSearch: "search",
        activityFilterFetch: "fetch",
        activityFilterResearch: "research",
        activityNoMatch: "No activity matches this filter.",
        activityStatsTotal: "Total",
        activityStatsCacheHits: "Cache hits",
        activityStatsAvg: "Avg",
        activitySessionLabel: "Session",
        activitySessionAll: "All sessions",
        engineStatsTitle: "Engine performance",
        engineStatsRate: "success",
        engineStatsAvg: "avg",
        engineStatsCalls: "calls",
        cacheHit: "Cache hit",
        enginesTitle: "Engine matrix",
        engineMatrixHint: "Live readiness, cooldowns, and capability flags for every easy-websearch engine.",
        enginesRefresh: "Refresh",
        enginesRefreshing: "Refreshing…",
        enginesLoading: "Loading engines…",
        enginesLoadFailed: "Could not load the engine matrix.",
        enginesSummaryTotal: "Total",
        enginesSummaryReady: "Ready",
        enginesSummaryCooling: "Cooling",
        enginesClearAll: "Clear all cooldowns",
        enginesClearingAll: "Clearing…",
        enginesFilterPlaceholder: "Filter engines…",
        enginesFilterAll: "All",
        enginesFilterKeyless: "Keyless",
        enginesFilterVertical: "Vertical",
        enginesFilterKeyed: "Keyed",
        enginesFilterCooling: "Cooling",
        enginesEmpty: "No engines match this filter.",
        enginesTierKeyless: "Keyless",
        enginesTierVertical: "Vertical",
        enginesTierKeyed: "Keyed",
        enginesSince: "since",
        enginesCoolingFor: "cooling",
        enginesClearOne: "Clear cooldown",
        enginesToggleHint: "Click an engine to add or remove it from the allowlist.",
        enginesAllowlistEmpty: "Auto routing (no allowlist).",
        enginesClearFailed: "Could not clear the cooldown.",
        fetchTitle: "Live fetch test",
        fetchHint: "Fetch a real page through the configured provider and preview the Markdown output.",
        fetchUseBrowser: "Use local browser",
        fetchUrlPlaceholder: "https://example.com",
        fetchRun: "Test fetch",
        fetchRunning: "Fetching…",
        fetchVia: "via",
        fetchStatus: "HTTP",
        fetchChars: "chars",
        fetchDuration: "duration",
        fetchPreview: "Markdown preview",
        fetchPreviewTruncated: "Content was truncated by the configured fetch character limit.",
        fetchNoPreview: "No preview returned.",
        fetchFailed: "Fetch test failed.",
        researchCacheTitle: "Local research cache",
        researchCacheHint: "Pages indexed locally by deep research. Search titles and URLs, or clear the cache.",
        researchCachePages: "Pages",
        researchCacheSize: "Size",
        researchCacheSearchPlaceholder: "Search cached pages…",
        researchCacheSearching: "Searching…",
        researchCacheClear: "Clear cache",
        researchCacheClearing: "Clearing…",
        researchCacheEmpty: "No cached pages yet.",
        researchCacheNoMatch: "No cached pages match this query.",
        researchCachePrompt: "Type a query to preview cached pages.",
        researchCacheLoadFailed: "Could not load the research cache.",
        researchCacheClearFailed: "Could not clear the research cache.",
        researchCacheCleared: "Research cache cleared.",
        workspaceSubtitle: "Search, engines, diagnostics, and activity in one workspace.",
        tabSettings: "Settings",
        tabEngines: "Engines",
        tabDiagnostics: "Diagnostics & Fetch",
        tabActivity: "Activity & Cache",
        cachePanelTitle: "Search cache",
        cachePanelHint: "In-process search result cache shared by every tool.",
        presetsLabel: "Quick presets",
        presetBalanced: "Balanced Auto",
        presetCnResearch: "CN Research",
        presetEnDev: "EN Dev",
        presetFastDirect: "Fast Direct",
        openEnginesTab: "Open Engine Matrix →",
        researchCachePreview: "Preview",
        researchCacheHidePreview: "Hide",
        researchCacheDelete: "Delete",
        researchCacheDeleteFailed: "Could not delete this cached page.",
        diagExport: "Export diagnostics",
        diagExporting: "Exporting…",
        diagExported: "Diagnostics copied & downloaded (redacted).",
        diagExportCopied: "Diagnostics copied to clipboard (redacted).",
        diagExportFailed: "Could not export diagnostics.",
        activityRerun: "Re-run",
        activityRerunning: "Running…",
        activityFailedEngines: "Failed",
        activitySessionCurrent: "Current session",
        activityFollowSession: "Follow active",
        activityStagePreparing: "Preparing",
        activityStageSearching: "Searching",
        activityStageFetching: "Fetching",
        activityStageBrowserFallback: "Browser SPA fallback",
        activityStageIndexing: "Indexing evidence",
      };

      const zh = {
        nav: "Easy WebSearch",
        title: "Easy WebSearch",
        subtitle: "原生 easy-websearch 插件的搜索、抓取与深度调研设置，修改后即时生效。",
        bundleHint: "所有修改即时生效，无需重启 DSH。",
        pluginVersion: "插件版本",
        checkUpdates: "检查更新",
        checkingUpdates: "检查中…",
        upToDate: "已是最新版本",
        updateAvailable: "可更新",
        updateCheckFailed: "检查更新失败。",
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
        promptLang: "提示词语言",
        promptLangHint: "注入的插件指南所用语言；自动模式跟随默认语言。",
        fast: "极速模式",
        fastHint: "缩小引擎池并缩短超时，适合快速查证。",
        direct: "直连网络",
        directHint: "所有搜索与抓取请求绕过 HTTP(S)_PROXY。",
        enableDeepResearch: "深度调研工具",
        enableDeepResearchHint: "向 ctx.tools 注册 deep_research；下一轮对话即时生效，无需重启。",
        enableAdvancedSearch: "高级搜索工具",
        enableAdvancedSearchHint: "向 ctx.tools 注册 advanced_search（since / site / verticals）；下一轮对话即时生效。",
        enableDomainSearch: "域名搜索工具",
        enableDomainSearchHint: "向 ctx.tools 注册 domain_search 垂直工具；下一轮对话即时生效。",
        enableCacheSearch: "持久缓存搜索工具",
        enableCacheSearchHint: "向 ctx.tools 注册持久化 search_cache 工具；下一轮对话即时生效。",
        showSidebarEntry: "侧边栏入口",
        showSidebarEntryHint: "在左侧边栏面板列表中显示 Easy WebSearch 入口。",
        enableSlashCommands: "斜杠命令",
        enableSlashCommandsHint: "注册 /easy-search-engine 与 /easy-search 斜杠命令。",
        maxPerDomain: "单域名结果上限",
        maxPerDomainHint: "融合结果头部每个域名最多保留的条数，0 表示不限制（0–50）。",
        timeoutSec: "单引擎超时",
        timeoutSecHint: "每个引擎请求的超时秒数（2–60）。",
        maxFetchChars: "抓取最大字符数",
        maxFetchCharsHint: "web_fetch 单页最多返回的字符数（500–100000）。",
        cacheTtlSec: "搜索缓存 TTL",
        cacheTtlSecHint: "搜索结果在进程内缓存的秒数（0–300）；0 表示关闭缓存。",
        clearCache: "清空缓存",
        clearingCache: "清理中…",
        cacheClearFailed: "清空缓存失败。",
        cacheEntries: "缓存条目",
        cacheHits: "命中",
        advancedTitle: "高级路由",
        advancedHint: "面向进阶用户的可选路由控制。",
        engines: "引擎白名单",
        enginesHint: "逗号分隔的引擎列表；留空则按查询意图自动路由。",
        enginesPresetAuto: "自动（留空）",
        enginesPresetEn: "英文开发",
        enginesPresetCn: "中文",
        searxngBaseUrl: "SearXNG 基础地址",
        searxngBaseUrlHint: "可选的自建 SearXNG 地址；留空即禁用，仅支持 http:// 或 https://。",
        excludeSites: "排除域名",
        excludeSitesHint: "逗号分隔的域名，会从所有搜索结果中剔除。",
        excludeSitesClear: "清空",
        excludeSitesCnNoise: "中文噪音",
        proxyUrl: "HTTP(S) 代理",
        proxyUrlHint: "可选，供搜索与抓取请求使用的代理；留空则沿用环境变量。",
        enableBrowserFetch: "本地浏览器兜底",
        enableBrowserFetchHint: "主抓取链路返回空白页面时，回退到本地无头 Chrome/Edge 渲染。",
        browserPath: "浏览器可执行文件",
        browserPathHint: "可选，指定 Chromium 系浏览器的完整路径；留空则自动探测。",
        browserDetected: "已探测",
        browserNotFound: "未找到",
        browserMissing: "配置的路径不存在",
        browserChecking: "检测中…",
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
        errCacheTtl: "请输入 0–300 的整数。",
        errExcludeSites: "请输入逗号分隔的域名列表，或留空。",
        errProxyUrl: "请输入有效的 http:// 或 https:// 代理地址，或留空。",
        errPromptLang: "请选择自动、中文或英文。",
        errBrowserPath: "请输入有效的可执行文件路径，或留空。",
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
        activityFilterAll: "全部",
        activityFilterSearch: "搜索",
        activityFilterFetch: "抓取",
        activityFilterResearch: "调研",
        activityNoMatch: "当前筛选条件下暂无记录。",
        activityStatsTotal: "总请求",
        activityStatsCacheHits: "缓存命中",
        activityStatsAvg: "平均耗时",
        activitySessionLabel: "会话",
        activitySessionAll: "全部会话",
        engineStatsTitle: "引擎性能",
        engineStatsRate: "成功率",
        engineStatsAvg: "平均",
        engineStatsCalls: "调用",
        cacheHit: "命中缓存",
        enginesTitle: "引擎矩阵",
        engineMatrixHint: "实时查看每个 easy-websearch 引擎的就绪状态、冷却与能力标记。",
        enginesRefresh: "刷新",
        enginesRefreshing: "刷新中…",
        enginesLoading: "正在加载引擎…",
        enginesLoadFailed: "加载引擎矩阵失败。",
        enginesSummaryTotal: "总数",
        enginesSummaryReady: "就绪",
        enginesSummaryCooling: "冷却中",
        enginesClearAll: "清除全部冷却",
        enginesClearingAll: "清理中…",
        enginesFilterPlaceholder: "筛选引擎…",
        enginesFilterAll: "全部",
        enginesFilterKeyless: "免 Key",
        enginesFilterVertical: "垂直",
        enginesFilterKeyed: "需 Key",
        enginesFilterCooling: "冷却中",
        enginesEmpty: "当前筛选条件下没有引擎。",
        enginesTierKeyless: "免 Key",
        enginesTierVertical: "垂直",
        enginesTierKeyed: "需 Key",
        enginesSince: "支持 since",
        enginesCoolingFor: "冷却中",
        enginesClearOne: "清除冷却",
        enginesToggleHint: "点击引擎可将其加入或移出引擎白名单。",
        enginesAllowlistEmpty: "自动路由（未设置白名单）。",
        enginesClearFailed: "清除冷却失败。",
        fetchTitle: "实时抓取实测",
        fetchHint: "通过当前抓取提供方抓取真实页面，并预览 Markdown 输出。",
        fetchUseBrowser: "启用无头浏览器渲染",
        fetchUrlPlaceholder: "https://example.com",
        fetchRun: "测试抓取",
        fetchRunning: "抓取中…",
        fetchVia: "通道",
        fetchStatus: "HTTP 状态",
        fetchChars: "字符数",
        fetchDuration: "耗时",
        fetchPreview: "Markdown 预览",
        fetchPreviewTruncated: "内容已按抓取字符上限截断。",
        fetchNoPreview: "未返回预览内容。",
        fetchFailed: "抓取测试失败。",
        researchCacheTitle: "本地研究缓存",
        researchCacheHint: "深度调研在本地索引的页面；可搜索标题与 URL，或清空缓存。",
        researchCachePages: "页面数",
        researchCacheSize: "体积",
        researchCacheSearchPlaceholder: "搜索缓存页面…",
        researchCacheSearching: "搜索中…",
        researchCacheClear: "清空研究缓存",
        researchCacheClearing: "清空中…",
        researchCacheEmpty: "暂无缓存页面。",
        researchCacheNoMatch: "没有匹配此关键词的缓存页面。",
        researchCachePrompt: "输入关键词即可预览缓存页面。",
        researchCacheLoadFailed: "加载研究缓存失败。",
        researchCacheClearFailed: "清空研究缓存失败。",
        researchCacheCleared: "研究缓存已清空。",
        workspaceSubtitle: "在一个工作区中完成搜索、引擎、诊断与活动查看。",
        tabSettings: "设置",
        tabEngines: "引擎矩阵",
        tabDiagnostics: "诊断与实测",
        tabActivity: "活动与缓存",
        cachePanelTitle: "搜索缓存",
        cachePanelHint: "所有工具共享的进程内搜索结果缓存。",
        presetsLabel: "场景预设",
        presetBalanced: "均衡自动",
        presetCnResearch: "中文科研",
        presetEnDev: "英文开发",
        presetFastDirect: "极速直连",
        openEnginesTab: "前往引擎矩阵 →",
        researchCachePreview: "预览",
        researchCacheHidePreview: "收起",
        researchCacheDelete: "删除",
        researchCacheDeleteFailed: "删除缓存页面失败。",
        diagExport: "导出脱敏诊断",
        diagExporting: "导出中…",
        diagExported: "已复制并下载脱敏诊断 JSON。",
        diagExportCopied: "已复制脱敏诊断 JSON 到剪贴板。",
        diagExportFailed: "导出诊断信息失败。",
        activityRerun: "重跑",
        activityRerunning: "执行中…",
        activityFailedEngines: "失败引擎",
        activitySessionCurrent: "当前会话",
        activityFollowSession: "跟随当前会话",
        activityStagePreparing: "准备子查询",
        activityStageSearching: "并行检索中",
        activityStageFetching: "抓取正文",
        activityStageBrowserFallback: "无头浏览器渲染中",
        activityStageIndexing: "整理证据与缓存",
      };

      const ERROR_LABEL = {
        defaultLang: "errDefaultLang",
        promptLang: "errPromptLang",
        fast: "errBoolean",
        direct: "errBoolean",
        enableDeepResearch: "errBoolean",
        enableAdvancedSearch: "errBoolean",
        enableDomainSearch: "errBoolean",
        enableCacheSearch: "errBoolean",
        showSidebarEntry: "errBoolean",
        enableSlashCommands: "errBoolean",
        maxPerDomain: "errMaxPerDomain",
        timeoutSec: "errTimeoutSec",
        maxFetchChars: "errMaxFetchChars",
        cacheTtlSec: "errCacheTtl",
        excludeSites: "errExcludeSites",
        proxyUrl: "errProxyUrl",
        engines: "errEngines",
        searxngBaseUrl: "errSearxng",
        enableBrowserFetch: "errBoolean",
        browserPath: "errBrowserPath",
        searchProvider: "errProvider",
        fetchProvider: "errProvider",
      };

      function fallbackT(key) {
        return Object.prototype.hasOwnProperty.call(en, key) ? en[key] : key;
      }

      function tOf(props) {
        return props && typeof props.t === "function" ? props.t : fallbackT;
      }

      // ── client-src/styles.js ───────────────────────────────────────────
      /** Scoped component stylesheet injected into DSH web views. */
      const CSS = `
      .dsh-es-root, .dsh-es-activity-root, .dsh-es-workspace {
        /* Follow DSH's own theme switch instead of guessing from prefers-color-scheme. */
        color-scheme: inherit;
        --dsh-es-bg: var(--dsw-alias-bg-layer-1, #ffffff);
        --dsh-es-bg-2: var(--dsw-alias-bg-layer-2, #f7f7f8);
        --dsh-es-card: var(--dsw-alias-bg-layer-2, #f7f7f8);
        --dsh-es-border: var(--dsw-alias-border-l2, #e4e6eb);
        --dsh-es-text: var(--dsw-alias-label-primary, #111827);
        --dsh-es-muted: var(--dsw-alias-label-secondary, #4b5563);
        --dsh-es-faint: var(--dsw-alias-label-tertiary, #6b7280);
        --dsh-es-on-primary: var(--dsw-alias-label-primary-foreground, #ffffff);
        --dsh-es-thumb: var(--dsw-alias-switch-thumb, #ffffff);
        --dsh-es-brand: var(--dsw-alias-brand-primary, #2563eb);
        --dsh-es-primary: var(--dsw-alias-button-primary-fill, #2563eb);
        --dsh-es-primary-hover: var(--dsw-alias-button-primary-hover, #1d4ed8);
        --dsh-es-error: var(--dsw-alias-state-error-primary, #dc2626);
        --dsh-es-success: var(--dsw-alias-state-success-primary, #16a34a);
        --dsh-es-business: var(--dsw-alias-state-business-primary, #7c3aed);
      }
      .dsh-es-root {
        max-width: 720px;
        margin: 0;
        padding: 2px 0 8px;
        color: var(--dsh-es-text);
        font: inherit;
        font-size: 14px;
        line-height: 1.5;
      }
      .dsh-es-root, .dsh-es-root *, .dsh-es-root *::before, .dsh-es-root *::after,
      .dsh-es-workspace, .dsh-es-workspace *, .dsh-es-workspace *::before, .dsh-es-workspace *::after,
      .dsh-es-activity-root, .dsh-es-activity-root *, .dsh-es-activity-root *::before, .dsh-es-activity-root *::after {
        box-sizing: border-box;
      }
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
        box-shadow: 0 1px 2px color-mix(in srgb, var(--dsh-es-text) 5%, transparent);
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
        border-color: var(--dsh-es-border); background-color: var(--dsh-es-bg);
        color: var(--dsh-es-text); color-scheme: inherit;
        font: inherit; font-size: 13px;
        transition: border-color 140ms ease, box-shadow 140ms ease;
      }
      .dsh-es-input::placeholder { color: var(--dsh-es-faint); opacity: 1; }
      .dsh-es-select option { background-color: var(--dsh-es-bg); color: var(--dsh-es-text); }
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
        border-radius: 50%; background-color: var(--dsh-es-thumb);
        box-shadow: 0 1px 2px color-mix(in srgb, var(--dsh-es-text) 22%, transparent);
        transition: transform 150ms ease;
      }
      .dsh-es-switch[aria-checked="true"] .dsh-es-switch-thumb { transform: translateX(18px); background-color: var(--dsh-es-on-primary); }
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
      .dsh-es-segment[aria-checked="true"] { background-color: var(--dsh-es-primary); color: var(--dsh-es-on-primary); }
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
        padding: 3px 9px; background-color: var(--dsh-es-bg); color: var(--dsh-es-muted);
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
        white-space: nowrap; flex-shrink: 0;
        cursor: pointer; transition: background 140ms ease, border-color 140ms ease, color 140ms ease, opacity 140ms ease;
      }
      .dsh-es-btn:focus-visible { outline: 2px solid var(--dsh-es-brand); outline-offset: 2px; }
      .dsh-es-btn:disabled { opacity: 0.48; cursor: not-allowed; }
      .dsh-es-btn--primary { background-color: var(--dsh-es-primary); color: var(--dsh-es-on-primary); }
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
        background-color: var(--dsh-es-bg);
      }
      .dsh-es-browser-status { justify-self: start; max-width: 100%; white-space: normal; overflow-wrap: anywhere; }
      .dsh-es-pill--ok { color: var(--dsh-es-success); border-color: color-mix(in srgb, var(--dsh-es-success) 32%, transparent); background: color-mix(in srgb, var(--dsh-es-success) 10%, transparent); }
      .dsh-es-pill--warn { color: var(--dsh-es-business); border-color: color-mix(in srgb, var(--dsh-es-business) 32%, transparent); background: color-mix(in srgb, var(--dsh-es-business) 10%, transparent); }
      .dsh-es-pill--err { color: var(--dsh-es-error); border-color: color-mix(in srgb, var(--dsh-es-error) 32%, transparent); background: color-mix(in srgb, var(--dsh-es-error) 10%, transparent); }
      .dsh-es-diag-toolbar { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; }
      .dsh-es-check { display: inline-flex; align-items: center; gap: 6px; font-size: 12.5px; color: var(--dsh-es-muted); cursor: pointer; }
      .dsh-es-check input { accent-color: var(--dsh-es-brand); color-scheme: inherit; }
      .dsh-es-check input:focus-visible { outline: 2px solid var(--dsh-es-brand); outline-offset: 2px; }
      .dsh-es-check--compact { font-size: 12px; }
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
      .dsh-es-fetch-form { grid-template-columns: minmax(0, 1fr) auto auto; }
      .dsh-es-fetch-form .dsh-es-input { min-width: 0; }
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
      .dsh-es-btn--sm { min-height: 26px; padding: 0 10px; font-size: 12px; }
      .dsh-es-header-meta { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; margin-top: 8px; }
      .dsh-es-version { font-variant-numeric: tabular-nums; letter-spacing: 0.01em; }
      .dsh-es-update-note { font-size: 12px; font-weight: 600; color: var(--dsh-es-faint); }
      .dsh-es-update-note--ok { color: var(--dsh-es-success); }
      .dsh-es-update-note--warn { color: var(--dsh-es-business); }
      .dsh-es-update-note--err { color: var(--dsh-es-error); }
      .dsh-es-update-link { color: var(--dsh-es-brand); font-weight: 600; text-decoration: none; }
      .dsh-es-update-link:hover { text-decoration: underline; }
      .dsh-es-cache-row {
        display: flex; flex-wrap: wrap; align-items: center; gap: 8px;
        padding: 8px 10px; border: 1px dashed var(--dsh-es-border); border-radius: 9px;
        background: var(--dsh-es-bg);
      }
      .dsh-es-chip[aria-pressed="true"] {
        border-color: var(--dsh-es-brand); color: var(--dsh-es-brand);
        background: color-mix(in srgb, var(--dsh-es-brand) 10%, transparent);
      }
      .dsh-es-activity-filters { display: flex; flex-wrap: wrap; gap: 6px; }
      .dsh-es-session-filter { display: flex; align-items: center; gap: 8px; min-width: 0; color: var(--dsh-es-muted); }
      .dsh-es-session-filter-label { flex: 0 0 auto; margin: 0; }
      .dsh-es-select--compact { min-width: 0; max-width: 320px; height: 30px; font-size: 12px; }
      .dsh-es-leaderboard {
        display: grid; gap: 5px; padding: 10px;
        color: var(--dsh-es-text); background: var(--dsh-es-bg);
        border: 1px solid var(--dsh-es-border); border-radius: 10px;
        font-size: 12px; font-variant-numeric: tabular-nums;
      }
      .dsh-es-leaderboard-title { color: var(--dsh-es-muted); font-size: 11.5px; font-weight: 650; margin-bottom: 3px; }
      .dsh-es-leader {
        display: grid; grid-template-columns: minmax(0, 1fr) 42px minmax(20px, 72px) 64px 64px;
        align-items: center; gap: 8px;
      }
      .dsh-es-leader-engine { color: var(--dsh-es-text); font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .dsh-es-leader-rate { color: var(--dsh-es-success); text-align: right; }
      .dsh-es-leader-track { display: block; height: 4px; border-radius: 999px; background: color-mix(in srgb, var(--dsh-es-text) 10%, transparent); overflow: hidden; }
      .dsh-es-leader-fill { display: block; height: 100%; border-radius: inherit; background: var(--dsh-es-success); }
      .dsh-es-leader-avg, .dsh-es-leader-calls { color: var(--dsh-es-faint); text-align: right; white-space: nowrap; }
      .dsh-es-statsbar { display: flex; flex-wrap: wrap; gap: 8px; }
      .dsh-es-activity-root {
        display: grid; gap: 12px; padding: 12px;
        height: 100%; min-height: 0; overflow-y: auto; align-content: start;
        overscroll-behavior: contain;
        color: var(--dsh-es-text); background-color: transparent;
        font: inherit; font-size: 13px;
      }
      .dsh-es-activity-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
      .dsh-es-activity-title { display: inline-flex; align-items: center; gap: 6px; font-weight: 650; min-width: 0; }
      .dsh-es-activity-title > span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .dsh-es-activity-list { display: grid; gap: 8px; }
      .dsh-es-activity-item {
        display: grid; gap: 5px; padding: 9px 10px;
        border: 1px solid var(--dsh-es-border); border-color: var(--dsh-es-border);
        border-radius: 10px; background-color: var(--dsh-es-card); color: var(--dsh-es-text);
      }
      .dsh-es-activity-meta { display: flex; align-items: center; justify-content: space-between; gap: 6px; font-size: 11.5px; color: var(--dsh-es-faint); }
      .dsh-es-activity-target { font-weight: 600; overflow-wrap: anywhere; line-height: 1.35; }
      .dsh-es-workspace {
        width: 100%; height: 100%; min-height: 0; flex: 1 1 auto;
        overflow-y: auto; overflow-x: hidden; overscroll-behavior: contain;
        color: var(--dsh-es-text); font: inherit; font-size: 14px; line-height: 1.5;
      }
      .dsh-es-workspace-inner {
        width: 100%; max-width: 1120px; margin: 0 auto; padding: 18px 20px 36px;
      }
      .dsh-es-workspace .dsh-es-root { max-width: none; }
      .dsh-es-workspace .dsh-es-activity-root { height: auto; overflow: visible; padding: 0; }
      .dsh-es-workspace-head { display: flex; align-items: flex-start; gap: 12px; margin: 0 0 16px; }
      .dsh-es-workspace-head-copy { min-width: 0; flex: 1 1 auto; }
      .dsh-es-tabs {
        display: flex; flex-wrap: wrap; gap: 6px; margin: 0 0 16px;
        padding-bottom: 10px; border-bottom: 1px solid var(--dsh-es-border);
      }
      .dsh-es-tab {
        appearance: none; border: 1px solid var(--dsh-es-border); border-radius: 8px;
        padding: 7px 12px; background-color: var(--dsh-es-bg); color: var(--dsh-es-muted);
        font: inherit; font-size: 13px; font-weight: 600; cursor: pointer;
        transition: background 140ms ease, color 140ms ease, border-color 140ms ease;
      }
      .dsh-es-tab:hover { color: var(--dsh-es-text); background: var(--dsh-es-bg-2); }
      .dsh-es-tab[aria-selected="true"] {
        color: var(--dsh-es-brand); border-color: color-mix(in srgb, var(--dsh-es-brand) 30%, transparent);
        background: color-mix(in srgb, var(--dsh-es-brand) 10%, transparent);
      }
      .dsh-es-tab:focus-visible { outline: 2px solid var(--dsh-es-brand); outline-offset: 2px; }
      .dsh-es-tabpanel[hidden] { display: none !important; }
      .dsh-es-matrix-toolbar { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
      .dsh-es-matrix-toolbar .dsh-es-input { flex: 1 1 180px; min-width: 140px; }
      .dsh-es-matrix-grid {
        display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
        gap: 8px; max-height: 420px; overflow-y: auto; padding: 2px;
      }
      .dsh-es-engine-card {
        display: grid; gap: 6px; padding: 8px;
        border: 1px solid var(--dsh-es-border); border-color: var(--dsh-es-border);
        background-color: var(--dsh-es-bg); color: var(--dsh-es-text);
        border-radius: 9px;
        transition: border-color 140ms ease, background 140ms ease;
      }
      .dsh-es-engine-card:hover { border-color: color-mix(in srgb, var(--dsh-es-brand) 35%, var(--dsh-es-border)); }
      .dsh-es-engine-card[data-selected="true"] {
        border-color: var(--dsh-es-brand);
        background: color-mix(in srgb, var(--dsh-es-brand) 8%, var(--dsh-es-bg));
        box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--dsh-es-brand) 28%, transparent);
      }
      .dsh-es-engine-card-main {
        appearance: none; display: flex; flex-wrap: wrap; align-items: center; gap: 6px;
        width: 100%; padding: 0; border: 0; background: transparent;
        color: inherit; font: inherit; text-align: left; cursor: pointer;
      }
      .dsh-es-engine-card-main:focus-visible { outline: 2px solid var(--dsh-es-brand); outline-offset: 2px; border-radius: 4px; }
      .dsh-es-engine-card-main .dsh-es-engine-name { flex: 1 1 auto; min-width: 0; }
      .dsh-es-engine-cooling { display: flex; align-items: center; justify-content: space-between; gap: 6px; }
      .dsh-es-chip--tiny { padding: 1px 7px; font-size: 11px; }
      .dsh-es-subhead { margin: 0; font-size: 13px; font-weight: 650; }
      .dsh-es-section-divider { border: 0; border-top: 1px dashed var(--dsh-es-border); margin: 2px 0; }
      .dsh-es-fetch-preview, .dsh-es-pre {
        margin: 0; max-height: 320px; overflow: auto; padding: 10px;
        border: 1px solid var(--dsh-es-border); border-color: var(--dsh-es-border);
        border-radius: 8px; background-color: var(--dsh-es-bg); color: var(--dsh-es-text);
        color-scheme: inherit;
        font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
        font-size: 12px; line-height: 1.5; white-space: pre-wrap; overflow-wrap: anywhere;
      }
      .dsh-es-cache-search { display: flex; align-items: center; gap: 8px; }
      .dsh-es-cache-search .dsh-es-input { flex: 1 1 auto; }
      .dsh-es-cache-list { list-style: none; margin: 0; padding: 0; display: grid; gap: 8px; max-height: 360px; overflow: auto; }
      .dsh-es-cache-item-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; }
      .dsh-es-cache-item-actions { display: inline-flex; align-items: center; gap: 6px; flex: 0 0 auto; }
      .dsh-es-presets { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; padding-bottom: 10px; border-bottom: 1px dashed var(--dsh-es-border); }
      .dsh-es-presets-label { color: var(--dsh-es-faint); font-size: 12px; font-weight: 600; margin-right: 4px; }
      .dsh-es-progress-wrap { display: grid; gap: 4px; }
      .dsh-es-progress-head { display: flex; align-items: center; justify-content: space-between; gap: 6px; font-size: 11px; color: var(--dsh-es-muted); }
      .dsh-es-progress-track { height: 5px; border-radius: 999px; background: var(--dsh-es-track); overflow: hidden; }
      .dsh-es-progress-fill { height: 100%; border-radius: 999px; background: var(--dsh-es-accent); transition: width 0.25s ease; }
      .dsh-es-stage-detail { font-size: 11px; color: var(--dsh-es-muted); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .dsh-es-sidebar-entry { display: inline-flex; align-items: center; justify-content: center; }
      @media (max-width: 600px) {
        .dsh-es-cred-row { grid-template-columns: 1fr; }
        .dsh-es-test-form { grid-template-columns: 1fr; }
        .dsh-es-leader { grid-template-columns: minmax(0, 1fr) 38px 60px 64px; gap: 6px; }
        .dsh-es-leader-track { display: none; }
      }
      `;

      // ── client-src/api.js ───────────────────────────────────────────
      /** Authenticated local HTTP bridge helpers. */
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

      // ── client-src/config.js ───────────────────────────────────────────
      /** Pure config draft/validation/mutation logic, form hooks, and response normalizers. */
      function isObject(value) {
        return value !== null && typeof value === "object" && !Array.isArray(value);
      }

      function hasOwn(object, key) {
        return Boolean(object) && Object.prototype.hasOwnProperty.call(object, key);
      }

      function normalizeFieldValue(key, value) {
        if (key === "maxPerDomain" || key === "timeoutSec" || key === "maxFetchChars" || key === "cacheTtlSec") {
          if (value === null || value === undefined || value === "") return Number.NaN;
          return Number(value);
        }
        if (key === "fast" || key === "direct" || key === "enableDeepResearch" || key === "enableAdvancedSearch"
          || key === "enableDomainSearch" || key === "enableCacheSearch"
          || key === "showSidebarEntry" || key === "enableSlashCommands"
          || key === "enableBrowserFetch") {
          if (typeof value === "boolean") return value;
          if (value === "true") return true;
          if (value === "false") return false;
          return value;
        }
        if (key === "defaultLang" || key === "promptLang" || key === "engines" || key === "searxngBaseUrl"
          || key === "excludeSites" || key === "proxyUrl" || key === "browserPath"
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
        const promptLang = typeof draft.promptLang === "string" ? draft.promptLang.trim() : draft.promptLang;
        if (promptLang !== "auto" && promptLang !== "zh" && promptLang !== "en") {
          errors.promptLang = "promptLang must be auto, zh, or en.";
        }
        for (const key of ["fast", "direct", "enableDeepResearch", "enableAdvancedSearch",
          "enableDomainSearch", "enableCacheSearch", "showSidebarEntry", "enableSlashCommands",
          "enableBrowserFetch"]) {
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
        if (typeof draft.excludeSites !== "string") {
          errors.excludeSites = "excludeSites must be a string.";
        }
        if (typeof draft.proxyUrl !== "string") {
          errors.proxyUrl = "proxyUrl must be a string.";
        } else {
          const proxyText = draft.proxyUrl.trim();
          if (proxyText) {
            let parsedProxy;
            try {
              parsedProxy = new URL(proxyText);
            } catch {
              parsedProxy = null;
            }
            if (!parsedProxy || (parsedProxy.protocol !== "http:" && parsedProxy.protocol !== "https:")
              || !parsedProxy.hostname) {
              errors.proxyUrl = "proxyUrl must be an http(s) URL.";
            }
          }
        }
        if (typeof draft.browserPath !== "string") {
          errors.browserPath = "browserPath must be a string.";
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

      function firstString(source, keys) {
        if (!isObject(source)) return "";
        for (const key of keys) {
          const value = source[key];
          if (typeof value === "string" && value.trim()) return value.trim();
          if (typeof value === "number" && Number.isFinite(value)) return String(value);
        }
        return "";
      }

      function firstNumber(source, keys, fallback) {
        const miss = fallback === undefined ? null : fallback;
        if (!isObject(source)) return miss;
        for (const key of keys) {
          const value = source[key];
          if (value === null || value === undefined || value === "") continue;
          const num = Number(value);
          if (Number.isFinite(num)) return num;
        }
        return miss;
      }

      function parseAllowlist(value) {
        return String(value || "")
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean);
      }

      function toggleAllowlist(value, name) {
        const target = String(name || "").trim();
        if (!target) return String(value || "");
        const list = parseAllowlist(value);
        const index = list.findIndex((item) => item.toLowerCase() === target.toLowerCase());
        if (index >= 0) list.splice(index, 1);
        else list.push(target);
        return list.join(",");
      }

      function normalizeEngineRow(raw) {
        if (!raw) return null;
        if (typeof raw === "string") {
          const name = raw.trim();
          return name ? { name, tier: "", since: false, cooling: false, coolingSec: 0 } : null;
        }
        if (!isObject(raw)) return null;
        const name = firstString(raw, ["name", "engine", "id", "slug"]);
        if (!name) return null;
        const tier = firstString(raw, ["tier", "kind", "category", "type"]).toLowerCase();
        const since = raw.since === true || raw.since === "true"
          || raw.supportsSince === true || raw.sinceSupported === true;
        const coolingUntil = firstNumber(raw, ["coolingUntil", "cooldownUntil", "until"]);
        let coolingMs = firstNumber(raw, ["coolingMs", "cooldownMs", "remainingMs", "coolingRemainingMs"]);
        if (coolingMs === null && coolingUntil !== null) coolingMs = Math.max(0, coolingUntil - Date.now());
        let coolingSec = firstNumber(raw, ["cooldownRemainingSec", "coolingSec", "cooldownSec", "remainingSec", "coolingSeconds"]);
        if (coolingSec === null && coolingMs !== null) coolingSec = Math.ceil(coolingMs / 1000);
        if (coolingSec === null) coolingSec = 0;
        const cooling = raw.cooling === true || raw.cooling === "true" || raw.cooling === "cooling"
          || coolingSec > 0;
        return {
          name,
          tier,
          since,
          cooling,
          coolingSec: cooling ? Math.max(1, Math.ceil(coolingSec)) : 0,
        };
      }

      function engineRowsFromResponse(res) {
        const raw = Array.isArray(res && res.engines) ? res.engines
          : Array.isArray(res && res.items) ? res.items
            : Array.isArray(res && res.matrix) ? res.matrix
              : Array.isArray(res && res.rows) ? res.rows
                : Array.isArray(res) ? res : [];
        const rows = [];
        const seen = new Set();
        for (const item of raw) {
          const row = normalizeEngineRow(item);
          if (!row || seen.has(row.name)) continue;
          seen.add(row.name);
          rows.push(row);
        }
        return rows;
      }

      function engineSummaryFromResponse(res, rows) {
        const summary = isObject(res && res.summary) ? res.summary : {};
        const total = firstNumber(summary, ["total", "count"]);
        const ready = firstNumber(summary, ["ready", "readyCount", "ok"]);
        const cooling = firstNumber(summary, ["cooling", "coolingCount"]);
        const directReady = firstNumber(res, ["readyCount", "ready"]);
        const directCooling = firstNumber(res, ["coolingCount", "cooling"]);
        return {
          total: total === null ? (firstNumber(res, ["total"]) ?? rows.length) : total,
          ready: ready === null
            ? (directReady === null ? rows.filter((row) => !row.cooling).length : directReady)
            : ready,
          cooling: cooling === null
            ? (directCooling === null ? rows.filter((row) => row.cooling).length : directCooling)
            : cooling,
        };
      }

      function engineTierGroup(tier) {
        if (tier === "vertical") return "vertical";
        if (tier === "keyed" || tier === "self-hosted" || tier === "local-cli") return "keyed";
        return "keyless";
      }

      function engineMatchesFilter(row, filter, query) {
        if (filter === "cooling") {
          if (!row.cooling) return false;
        } else if (filter !== "all" && engineTierGroup(row.tier) !== filter) {
          return false;
        }
        if (query) {
          const haystack = `${row.name} ${row.tier}`.toLowerCase();
          if (!haystack.includes(query)) return false;
        }
        return true;
      }

      function cachePagesFromResponse(res) {
        const raw = Array.isArray(res && res.pages) ? res.pages
          : Array.isArray(res && res.matches) ? res.matches
            : Array.isArray(res && res.results) ? res.results
              : Array.isArray(res && res.items) ? res.items
                : Array.isArray(res) ? res : [];
        const pages = [];
        for (let index = 0; index < raw.length; index += 1) {
          const item = raw[index];
          if (!item) continue;
          if (typeof item === "string") {
            pages.push({ key: `${item}#${index}`, title: item, url: item, snippet: "" });
            continue;
          }
          if (!isObject(item)) continue;
          const url = firstString(item, ["url", "href", "link"]);
          const title = firstString(item, ["title", "name", "heading"]) || url;
          const snippet = firstString(item, ["snippet", "summary", "excerpt", "description"]);
          const contentPreview = firstString(item, ["contentPreview", "content", "markdown"]);
          const via = firstString(item, ["via", "kind"]);
          if (!title && !url) continue;
          pages.push({
            key: url || `${title}#${index}`,
            title: title || url,
            url,
            snippet,
            contentPreview,
            via,
          });
        }
        return pages;
      }

      function cacheSummaryFromResponse(res, pages) {
        const stats = isObject(res && res.stats) ? res.stats : {};
        const count = firstNumber(stats, ["pages", "pageCount", "count", "total", "entries"]);
        const directCount = firstNumber(res, ["totalIndexed", "pageCount", "count", "total", "indexedPages"]);
        const sizeBytes = firstNumber(stats, ["sizeBytes", "bytes", "totalBytes"]);
        const directBytes = firstNumber(res, ["sizeBytes", "bytes"]);
        const sizeKb = firstNumber(stats, ["sizeKb", "kb", "kilobytes"]);
        const directKb = firstNumber(res, ["sizeKb", "kb"]);
        const bytes = sizeBytes === null ? directBytes : sizeBytes;
        let kb = sizeKb === null ? directKb : sizeKb;
        if (kb === null && bytes !== null) kb = bytes / 1024;
        return {
          count: count === null ? (directCount === null ? pages.length : directCount) : count,
          sizeKb: kb === null ? 0 : Math.max(0, kb),
        };
      }

      function formatCacheSize(kb) {
        const value = Number(kb);
        if (!Number.isFinite(value) || value <= 0) return "0 KB";
        if (value >= 1024) return `${(value / 1024).toFixed(1)} MB`;
        return `${value.toFixed(1)} KB`;
      }

      /** Curated one-click settings presets with full cross-preset field isolation. */
      const QUICK_PRESETS = Object.freeze([
        Object.freeze({
          id: "balanced",
          labelKey: "presetBalanced",
          patch: Object.freeze({
            defaultLang: "auto",
            promptLang: "auto",
            fast: false,
            direct: false,
            engines: "",
            excludeSites: "",
            cacheTtlSec: 60,
          }),
        }),
        Object.freeze({
          id: "cn-research",
          labelKey: "presetCnResearch",
          patch: Object.freeze({
            defaultLang: "zh",
            promptLang: "zh",
            fast: false,
            direct: false,
            engines: "",
            excludeSites: "csdn.net,baijiahao.baidu.com,jianshu.com",
            cacheTtlSec: 60,
            enableDeepResearch: true,
            enableDomainSearch: true,
            enableCacheSearch: true,
          }),
        }),
        Object.freeze({
          id: "en-dev",
          labelKey: "presetEnDev",
          patch: Object.freeze({
            defaultLang: "en",
            promptLang: "en",
            fast: false,
            direct: false,
            engines: "ddg,bing,github,examcp,context7,deepwiki",
            excludeSites: "",
            cacheTtlSec: 60,
            enableAdvancedSearch: true,
            enableDomainSearch: true,
          }),
        }),
        Object.freeze({
          id: "fast-direct",
          labelKey: "presetFastDirect",
          patch: Object.freeze({
            defaultLang: "auto",
            promptLang: "auto",
            fast: true,
            direct: true,
            engines: "",
            excludeSites: "",
            cacheTtlSec: 120,
          }),
        }),
      ]);

      /**
       * Resolve effective session filter when the host reports an active chat session.
       * Auto-follows `activeSessionId` unless the user explicitly overrode the selector.
       */
      function resolveActivitySessionSelection({
        activeSessionId = "",
        selectedSessionId = "",
        manualOverride = false,
      } = {}) {
        const active = String(activeSessionId || "").trim();
        const selected = String(selectedSessionId || "").trim();
        if (!manualOverride && active) return active;
        return selected;
      }

      /** Format a session option label, highlighting the active chat session cleanly. */
      function formatSessionOptionLabel(id, activeSessionId, t) {
        const clean = String(id || "").trim();
        const active = String(activeSessionId || "").trim();
        if (!clean) return t("activitySessionAll");
        if (active && clean === active) {
          const shortId = clean.length > 18 ? `${clean.slice(0, 15)}…` : clean;
          return `${t("activitySessionCurrent")} (${shortId})`;
        }
        return clean;
      }

      /** Translate an in-flight run stage identifier into a localized badge label. */
      function formatRunStageLabel(stage, t) {
        const clean = String(stage || "").trim().toLowerCase();
        if (clean === "preparing") return t("activityStagePreparing");
        if (clean === "searching") return t("activityStageSearching");
        if (clean === "fetching") return t("activityStageFetching");
        if (clean === "browser-fallback") return t("activityStageBrowserFallback");
        if (clean === "indexing") return t("activityStageIndexing");
        return clean;
      }

      // ── client-src/components/primitives.js ───────────────────────────────────────────
      /** Shared UI primitives: icons, inputs, switches, status pills, version & cache controls. */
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

      /**
       * Live `/status` pill for the local-browser fallback: green when a binary is
       * detected, red when the configured path is missing, muted otherwise.
       */
      function BrowserStatusPill(props) {
        const t = tOf(props);
        const state = useState({ loaded: false, found: false, explicitMissing: false, path: "" });
        const info = state[0] || { loaded: false, found: false, explicitMissing: false, path: "" };
        const setInfo = typeof state[1] === "function" ? state[1] : noop;
        const watched = String(props.browserPath || "");
        const mountedRefState = useState({ initialized: false });
        const mountedRef = mountedRefState[0] || { initialized: false };

        useEffect(() => {
          let cancelled = false;
          const delayMs = mountedRef.initialized ? 350 : 0;
          mountedRef.initialized = true;
          const runCheck = () => {
            bridgePost("status", {}).then((res) => {
              if (cancelled) return;
              const browser = res && res.ok && isObject(res.browserStatus) ? res.browserStatus : {};
              setInfo({
                loaded: true,
                found: browser.found === true,
                explicitMissing: browser.explicitMissing === true,
                path: typeof browser.path === "string" ? browser.path : "",
              });
            });
          };
          if (delayMs === 0) {
            runCheck();
            return () => { cancelled = true; };
          }
          const timer = setTimeout(runCheck, delayMs);
          return () => {
            cancelled = true;
            clearTimeout(timer);
          };
        }, [watched]);

        if (!info.loaded) {
          return h(
            "span",
            { className: "dsh-es-pill dsh-es-browser-status", role: "status" },
            t("browserChecking"),
          );
        }
        const fileName = String(info.path || "").split(/[\\/]/).filter(Boolean).pop() || "";
        if (info.explicitMissing) {
          return h(
            "span",
            { className: "dsh-es-pill dsh-es-pill--err dsh-es-browser-status", role: "status" },
            t("browserMissing"),
          );
        }
        if (info.found) {
          return h(
            "span",
            { className: "dsh-es-pill dsh-es-pill--ok dsh-es-browser-status", role: "status" },
            fileName ? `${t("browserDetected")}: ${fileName}` : t("browserDetected"),
          );
        }
        return h(
          "span",
          { className: "dsh-es-pill dsh-es-browser-status", role: "status" },
          t("browserNotFound"),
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

      function versionLabel(value) {
        const text = String(value ?? "").trim();
        if (!text) return FALLBACK_VERSION;
        return /^v/i.test(text) ? text : `v${text}`;
      }

      function VersionBadge(props) {
        const t = tOf(props);
        const versionState = useState({ version: FALLBACK_VERSION, loaded: false });
        const updateState = useState({ running: false, result: null, error: "" });
        const version = versionState[0] || { version: FALLBACK_VERSION, loaded: false };
        const setVersion = typeof versionState[1] === "function" ? versionState[1] : noop;
        const update = updateState[0] || { running: false, result: null, error: "" };
        const setUpdate = typeof updateState[1] === "function" ? updateState[1] : noop;

        useEffect(() => {
          let cancelled = false;
          bridgePost("status", {}).then((res) => {
            if (cancelled || !res || !res.ok) return;
            setVersion({ version: versionLabel(res.version), loaded: true });
          });
          return () => { cancelled = true; };
        }, []);

        const checkUpdates = async () => {
          if (update.running) return;
          setUpdate({ running: true, result: null, error: "" });
          const res = await bridgePost("check-update", {});
          if (res && res.ok) {
            setUpdate({
              running: false,
              result: {
                latest: versionLabel(res.latestVersion || res.currentVersion),
                updateAvailable: Boolean(res.updateAvailable),
                releaseUrl: typeof res.releaseUrl === "string" ? res.releaseUrl : "",
              },
              error: "",
            });
          } else {
            setUpdate({ running: false, result: null, error: (res && res.error) || t("updateCheckFailed") });
          }
        };

        const result = update.result;
        const note = update.error
          ? { kind: "err", text: update.error }
          : result
            ? result.updateAvailable
              ? { kind: "warn", text: t("updateAvailable") }
              : { kind: "ok", text: t("upToDate") }
            : null;

        return h(
          "div",
          { className: "dsh-es-header-meta" },
          h(
            "span",
            { className: "dsh-es-pill dsh-es-version", "aria-label": t("pluginVersion"), title: version.version },
            version.version,
          ),
          h(
            "button",
            {
              type: "button",
              className: "dsh-es-btn dsh-es-btn--secondary dsh-es-btn--sm",
              disabled: update.running,
              onClick: checkUpdates,
            },
            update.running ? t("checkingUpdates") : t("checkUpdates"),
          ),
          note
            ? h(
              "span",
              {
                className: `dsh-es-update-note dsh-es-update-note--${note.kind}`,
                role: note.kind === "err" ? "alert" : "status",
                "aria-live": note.kind === "err" ? "assertive" : "polite",
              },
              note.text,
              result && result.updateAvailable
                ? h(
                  "span",
                  null,
                  ": ",
                  result.releaseUrl
                    ? h(
                      "a",
                      {
                        className: "dsh-es-update-link",
                        href: result.releaseUrl,
                        target: "_blank",
                        rel: "noreferrer noopener",
                      },
                      result.latest,
                    )
                    : result.latest,
                )
                : null,
            )
            : null,
        );
      }

      function CacheControls(props) {
        const t = tOf(props);
        const state = useState({ loaded: false, stats: null, running: false, error: "" });
        const data = state[0] || { loaded: false, stats: null, running: false, error: "" };
        const setData = typeof state[1] === "function" ? state[1] : noop;

        useEffect(() => {
          let cancelled = false;
          bridgePost("status", {}).then((res) => {
            if (cancelled || !res || !res.ok) return;
            setData({ loaded: true, stats: res.cacheStats || null, running: false, error: "" });
          });
          return () => { cancelled = true; };
        }, []);

        const clearCache = async () => {
          if (data.running) return;
          setData({ ...data, running: true, error: "" });
          const res = await bridgePost("cache-clear", {});
          if (res && res.ok) {
            setData({ loaded: true, stats: res.cacheStats || null, running: false, error: "" });
          } else {
            setData({ ...data, running: false, error: (res && res.error) || t("cacheClearFailed") });
          }
        };

        const stats = data.stats || {};
        const size = Number.isFinite(Number(stats.size)) ? Number(stats.size) : 0;
        const max = Number.isFinite(Number(stats.maxEntries)) ? Number(stats.maxEntries) : 0;
        const hits = Number.isFinite(Number(stats.hits)) ? Number(stats.hits) : 0;

        return h(
          "div",
          { className: "dsh-es-cache-row" },
          h(
            "button",
            {
              type: "button",
              className: "dsh-es-btn dsh-es-btn--ghost dsh-es-btn--sm",
              disabled: data.running,
              onClick: clearCache,
            },
            data.running ? t("clearingCache") : t("clearCache"),
          ),
          data.stats
            ? h(
              "div",
              { className: "dsh-es-metrics", "aria-live": "polite" },
              h("span", { className: "dsh-es-metric" }, h("strong", null, `${size}/${max}`), t("cacheEntries")),
              h("span", { className: "dsh-es-metric" }, h("strong", null, hits), t("cacheHits")),
            )
            : h("span", { className: "dsh-es-hint" }, t("loading")),
          data.error ? h("p", { className: "dsh-es-error", role: "alert" }, data.error) : null,
        );
      }

      // ── client-src/components/credentials.js ───────────────────────────────────────────
      /** DSH Credentials Center UI card for optional API-keyed engines. */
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
                      onKeyDown: (ev) => {
                        if (ev.key === "Enter" && item.writable && !isBusy && String(drafts[item.ref] || "").trim()) {
                          ev.preventDefault();
                          saveKey(item.ref);
                        }
                      },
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

      // ── client-src/components/engine-matrix.js ───────────────────────────────────────────
      /** Visual 74-engine matrix, tier filtering, cooldown badges, and allowlist toggle card. */
      const ENGINE_FILTERS = Object.freeze([
        { value: "all", labelKey: "enginesFilterAll" },
        { value: "keyless", labelKey: "enginesFilterKeyless" },
        { value: "vertical", labelKey: "enginesFilterVertical" },
        { value: "keyed", labelKey: "enginesFilterKeyed" },
        { value: "cooling", labelKey: "enginesFilterCooling" },
      ]);

      function engineTierClass(tier) {
        const group = engineTierGroup(tier);
        if (group === "keyless") return "dsh-es-pill dsh-es-pill--ok";
        if (group === "vertical") return "dsh-es-pill dsh-es-pill--warn";
        return "dsh-es-pill";
      }

      function engineTierLabel(tier, t) {
        const group = engineTierGroup(tier);
        if (group === "keyless") return t("enginesTierKeyless");
        if (group === "vertical") return t("enginesTierVertical");
        return t("enginesTierKeyed");
      }

      function EngineMatrixCard(props) {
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

      // ── client-src/components/diagnostics.js ───────────────────────────────────────────
      /** Engine health doctor, redacted diagnostics export, live search/fetch tester, and local research cache manager. */
      function DiagnosticsCard(props) {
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

      // ── client-src/components/activity.js ───────────────────────────────────────────
      /** Row summary badges and live Activity Panel (right sidebar & workspace tab). */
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

      const ACTIVITY_FILTERS = Object.freeze([
        { value: "all", labelKey: "activityFilterAll" },
        { value: "search", labelKey: "activityFilterSearch" },
        { value: "fetch", labelKey: "activityFilterFetch" },
        { value: "research", labelKey: "activityFilterResearch" },
      ]);

      function EasySearchActivityPanel(props) {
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

      // ── client-src/components/settings-page.js ───────────────────────────────────────────
      /** Standalone Workspace panel (4 tabs) and Settings / Plugins configuration form. */
      const WORKSPACE_TABS = Object.freeze([
        { id: "settings", labelKey: "tabSettings", mode: "panel" },
        { id: "engines", labelKey: "tabEngines", mode: "engines" },
        { id: "diagnostics", labelKey: "tabDiagnostics", mode: "diagnostics" },
        { id: "activity", labelKey: "tabActivity", mode: null },
      ]);

      function EasySearchWorkspacePanel(props) {
        const t = tOf(props);
        const tabState = useState("settings");
        const tab = tabState[0] || "settings";
        const setTab = typeof tabState[1] === "function" ? tabState[1] : noop;
        // Share unsaved form edits across workspace tabs so peeking at Engines/Diagnostics
        // never silently discards edits made on Settings (or vice versa).
        const sharedEditsState = useState({});
        const sharedFeedbackState = useState({ kind: "idle", message: "" });
        const sharedErrorsState = useState({});
        const sharedState = {
          editsState: sharedEditsState,
          feedbackState: sharedFeedbackState,
          errorsState: sharedErrorsState,
        };

        const tabIds = WORKSPACE_TABS.map((entry) => entry.id);
        const activeTab = tabIds.includes(tab) ? tab : "settings";
        const active = WORKSPACE_TABS.find((entry) => entry.id === activeTab) || WORKSPACE_TABS[0];

        const moveTab = (event, direction) => {
          const index = tabIds.indexOf(activeTab);
          const nextIndex = (index + direction + tabIds.length) % tabIds.length;
          if (nextIndex === index) return;
          event.preventDefault();
          setTab(tabIds[nextIndex]);
        };

        return h(
          "div",
          { className: "dsh-es-workspace", "data-dsh-easysearch-workspace": "true" },
          h("style", { key: "style" }, CSS),
          h(
            "div",
            { className: "dsh-es-workspace-inner" },
            h(
              "header",
              { className: "dsh-es-workspace-head" },
              h("span", { className: "dsh-es-mark", "aria-hidden": "true" }, h(GlobeSearchIcon, { size: 22 })),
              h(
                "div",
                { className: "dsh-es-workspace-head-copy" },
                h("h2", { className: "dsh-es-title" }, t("title")),
                h("p", { className: "dsh-es-subtitle" }, t("workspaceSubtitle")),
                h(VersionBadge, { key: "version", t }),
              ),
            ),
            h(
              "div",
              { className: "dsh-es-tabs", role: "tablist", "aria-label": t("title"), onKeyDown: (ev) => {
                if (ev.key === "ArrowRight") moveTab(ev, 1);
                if (ev.key === "ArrowLeft") moveTab(ev, -1);
              } },
              ...WORKSPACE_TABS.map((entry) => h(
                "button",
                {
                  key: entry.id,
                  type: "button",
                  role: "tab",
                  id: `dsh-es-tab-${entry.id}`,
                  className: "dsh-es-tab",
                  "aria-selected": activeTab === entry.id ? "true" : "false",
                  "aria-controls": `dsh-es-tabpanel-${entry.id}`,
                  tabIndex: activeTab === entry.id ? 0 : -1,
                  onClick: () => setTab(entry.id),
                },
                t(entry.labelKey),
              )),
            ),
            h(
              "div",
              {
                key: activeTab,
                className: "dsh-es-tabpanel",
                role: "tabpanel",
                id: `dsh-es-tabpanel-${active.id}`,
                "aria-labelledby": `dsh-es-tab-${active.id}`,
              },
              active.mode
                ? h(EasySearchSettingsPage, {
                  ...(props || {}),
                  mode: active.mode,
                  sharedState,
                  onOpenEngines: () => setTab("engines"),
                  t,
                })
                : h(
                  "div",
                  { className: "dsh-es-stack" },
                  h(EasySearchActivityPanel, { ...(props || {}), t }),
                  h(CacheControls, { t }),
                ),
            ),
          ),
        );
      }

      function EasySearchSettingsPage(props) {
        const requestedMode = props && props.mode;
        const mode = requestedMode === "bundle" || requestedMode === "panel"
          || requestedMode === "engines" || requestedMode === "diagnostics"
          ? requestedMode
          : "section";
        const pluginForm = (props && props.pluginForm) || null;
        const webForm = (props && props.webForm) || null;
        const t = tOf(props);

        const pluginSnap = useFormSnapshot(pluginForm);
        const webSnap = useFormSnapshot(webForm);
        const serverDraft = draftFromSnapshots(pluginSnap, webSnap);

        const localEditsState = useState({});
        const localFeedbackState = useState({ kind: "idle", message: "" });
        const localErrorsState = useState({});
        const savingState = useState(false);

        const shared = props && props.sharedState ? props.sharedState : null;
        const editsState = (shared && shared.editsState) || localEditsState;
        const feedbackState = (shared && shared.feedbackState) || localFeedbackState;
        const errorsState = (shared && shared.errorsState) || localErrorsState;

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

        const toggleEngine = (name) => {
          if (pluginDisabled) return;
          updateField("engines", toggleAllowlist(draft.engines, name));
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
              h(VersionBadge, { key: "version", t }),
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

        const prefsSwitches = [
          { key: "fast", label: "fast", hint: "fastHint" },
          { key: "direct", label: "direct", hint: "directHint" },
          { key: "enableDeepResearch", label: "enableDeepResearch", hint: "enableDeepResearchHint" },
          { key: "enableAdvancedSearch", label: "enableAdvancedSearch", hint: "enableAdvancedSearchHint" },
          { key: "enableDomainSearch", label: "enableDomainSearch", hint: "enableDomainSearchHint" },
          { key: "enableCacheSearch", label: "enableCacheSearch", hint: "enableCacheSearchHint" },
          { key: "showSidebarEntry", label: "showSidebarEntry", hint: "showSidebarEntryHint" },
          { key: "enableSlashCommands", label: "enableSlashCommands", hint: "enableSlashCommandsHint" },
        ];

        const applyPreset = (patch) => {
          if (pluginDisabled) return;
          setEdits({ ...edits, ...patch });
          setFieldErrors({});
          setFeedback({ kind: "idle", message: "" });
        };

        const quickPresetsBar = h(
          "div",
          { className: "dsh-es-presets", role: "group", "aria-label": t("presetsLabel") },
          h("span", { className: "dsh-es-presets-label" }, t("presetsLabel")),
          ...QUICK_PRESETS.map((preset) => h(
            "button",
            {
              key: preset.id,
              type: "button",
              className: "dsh-es-chip",
              disabled: pluginDisabled,
              onClick: () => applyPreset(preset.patch),
            },
            t(preset.labelKey),
          )),
        );

        const langId = fieldId(mode, "defaultLang");
        const promptLangId = fieldId(mode, "promptLang");
        const prefsCard = h(
          SettingsCard,
          {
            key: "prefs",
            titleId: `${mode}-prefs-title`,
            title: t("prefsTitle"),
            hint: t("prefsHint"),
          },
          quickPresetsBar,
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
              key: "promptLang",
              label: t("promptLang"),
              hint: t("promptLangHint"),
              labelId: promptLangId + "-label",
              hintId: promptLangId + "-hint",
              overridden: isOverridden(pluginSnap, "promptLang"),
              overriddenLabel,
              resetLabel,
              onReset: () => resetField("promptLang"),
              disabled: pluginDisabled,
              error: errorFor("promptLang"),
            },
            h(Segmented, {
              value: draft.promptLang,
              labelId: promptLangId + "-label",
              disabled: pluginDisabled,
              onChange: (value) => updateField("promptLang", value),
              options: [
                { value: "auto", label: t("langAuto") },
                { value: "zh", label: t("langZh") },
                { value: "en", label: t("langEn") },
              ],
            }),
          ),
          ...prefsSwitches.map((entry) => h(
            FieldRow,
            {
              key: entry.key,
              label: t(entry.label),
              hint: t(entry.hint),
              labelId: fieldId(mode, entry.key) + "-label",
              overridden: isOverridden(pluginSnap, entry.key),
              overriddenLabel,
              resetLabel,
              onReset: () => resetField(entry.key),
              disabled: pluginDisabled,
              error: errorFor(entry.key),
            },
            h(Switch, {
              id: fieldId(mode, entry.key),
              labelId: fieldId(mode, entry.key) + "-label",
              checked: Boolean(draft[entry.key]),
              disabled: pluginDisabled,
              onChange: (value) => updateField(entry.key, value),
            }),
          )),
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
          h(
            FieldRow,
            {
              key: "cacheTtlSec",
              htmlFor: fieldId(mode, "cacheTtlSec"),
              label: t("cacheTtlSec"),
              hint: t("cacheTtlSecHint"),
              hintId: fieldId(mode, "cacheTtlSec") + "-hint",
              overridden: isOverridden(pluginSnap, "cacheTtlSec"),
              overriddenLabel,
              resetLabel,
              onReset: () => resetField("cacheTtlSec"),
              disabled: pluginDisabled,
              error: errorFor("cacheTtlSec"),
            },
            h(TextInput, {
              id: fieldId(mode, "cacheTtlSec"),
              numeric: true,
              min: 0,
              max: 300,
              step: 1,
              value: draft.cacheTtlSec,
              disabled: pluginDisabled,
              invalid: Boolean(fieldErrors.cacheTtlSec),
              describedBy: fieldId(mode, "cacheTtlSec") + "-hint",
              onChange: (value) => updateField("cacheTtlSec", value),
            }),
          ),
          mode === "section" || mode === "panel" ? h(CacheControls, { key: "cache", t }) : null,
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
                mode === "panel" && typeof props.onOpenEngines === "function"
                  ? h(
                    "button",
                    {
                      key: "open-matrix",
                      type: "button",
                      className: "dsh-es-chip",
                      onClick: props.onOpenEngines,
                    },
                    t("openEnginesTab"),
                  )
                  : null,
              ),
            ),
          ),
          h(
            FieldRow,
            {
              key: "excludeSites",
              htmlFor: fieldId(mode, "excludeSites"),
              label: t("excludeSites"),
              hint: t("excludeSitesHint"),
              hintId: fieldId(mode, "excludeSites") + "-hint",
              overridden: isOverridden(pluginSnap, "excludeSites"),
              overriddenLabel,
              resetLabel,
              onReset: () => resetField("excludeSites"),
              disabled: pluginDisabled,
              error: errorFor("excludeSites"),
            },
            h(
              "div",
              { className: "dsh-es-stack" },
              h(TextInput, {
                id: fieldId(mode, "excludeSites"),
                value: draft.excludeSites,
                placeholder: "csdn.net,baijiahao.baidu.com,jianshu.com",
                disabled: pluginDisabled,
                invalid: Boolean(fieldErrors.excludeSites),
                describedBy: fieldId(mode, "excludeSites") + "-hint",
                onChange: (value) => updateField("excludeSites", value),
              }),
              h(
                "div",
                { className: "dsh-es-chips", role: "group", "aria-label": t("excludeSites") },
                ...[
                  { label: t("excludeSitesClear"), value: "" },
                  { label: t("excludeSitesCnNoise"), value: "csdn.net,baijiahao.baidu.com,jianshu.com" },
                ].map((preset) => h(
                  "button",
                  {
                    key: preset.label,
                    type: "button",
                    className: "dsh-es-chip",
                    "aria-pressed": String(draft.excludeSites ?? "") === preset.value ? "true" : "false",
                    disabled: pluginDisabled,
                    onClick: () => updateField("excludeSites", preset.value),
                  },
                  preset.label,
                )),
              ),
            ),
          ),
          h(
            FieldRow,
            {
              key: "proxyUrl",
              htmlFor: fieldId(mode, "proxyUrl"),
              label: t("proxyUrl"),
              hint: t("proxyUrlHint"),
              hintId: fieldId(mode, "proxyUrl") + "-hint",
              overridden: isOverridden(pluginSnap, "proxyUrl"),
              overriddenLabel,
              resetLabel,
              onReset: () => resetField("proxyUrl"),
              disabled: pluginDisabled,
              error: errorFor("proxyUrl"),
            },
            h(TextInput, {
              id: fieldId(mode, "proxyUrl"),
              value: draft.proxyUrl,
              placeholder: "http://127.0.0.1:7890",
              disabled: pluginDisabled,
              invalid: Boolean(fieldErrors.proxyUrl),
              describedBy: fieldId(mode, "proxyUrl") + "-hint",
              onChange: (value) => updateField("proxyUrl", value),
            }),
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
          h(
            FieldRow,
            {
              key: "enableBrowserFetch",
              label: t("enableBrowserFetch"),
              hint: t("enableBrowserFetchHint"),
              labelId: fieldId(mode, "enableBrowserFetch") + "-label",
              overridden: isOverridden(pluginSnap, "enableBrowserFetch"),
              overriddenLabel,
              resetLabel,
              onReset: () => resetField("enableBrowserFetch"),
              disabled: pluginDisabled,
              error: errorFor("enableBrowserFetch"),
            },
            h(Switch, {
              id: fieldId(mode, "enableBrowserFetch"),
              labelId: fieldId(mode, "enableBrowserFetch") + "-label",
              checked: Boolean(draft.enableBrowserFetch),
              disabled: pluginDisabled,
              onChange: (value) => updateField("enableBrowserFetch", value),
            }),
          ),
          h(
            FieldRow,
            {
              key: "browserPath",
              htmlFor: fieldId(mode, "browserPath"),
              label: t("browserPath"),
              hint: t("browserPathHint"),
              hintId: fieldId(mode, "browserPath") + "-hint",
              overridden: isOverridden(pluginSnap, "browserPath"),
              overriddenLabel,
              resetLabel,
              onReset: () => resetField("browserPath"),
              disabled: pluginDisabled,
              error: errorFor("browserPath"),
            },
            h(
              "div",
              { className: "dsh-es-stack" },
              h(TextInput, {
                id: fieldId(mode, "browserPath"),
                value: draft.browserPath,
                placeholder: "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
                disabled: pluginDisabled,
                invalid: Boolean(fieldErrors.browserPath),
                describedBy: fieldId(mode, "browserPath") + "-hint",
                onChange: (value) => updateField("browserPath", value),
              }),
              h(BrowserStatusPill, { browserPath: serverDraft.browserPath, t }),
            ),
          ),
        );

        const engineMatrix = h(EngineMatrixCard, {
          key: "engine-matrix",
          t,
          allowlist: draft.engines,
          onToggleEngine: toggleEngine,
          disabled: pluginDisabled,
        });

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

        const showWebPrefs = mode === "section" || mode === "bundle" || mode === "panel";
        const showAdvanced = showWebPrefs || mode === "engines";
        const showMatrix = mode === "section" || mode === "engines";
        const showActionBar = mode !== "diagnostics";

        return h(
          "div",
          { className: "dsh-es-root", "data-dsh-easysearch-settings": mode },
          h("style", { key: "style" }, CSS),
          h(FeedbackBanner, { key: "banner", kind: banner ? banner.kind : "idle", message: banner ? banner.message : "" }),
          mode === "section" ? header : null,
          showWebPrefs ? webCard : null,
          showWebPrefs ? prefsCard : null,
          showAdvanced ? advancedCard : null,
          showMatrix ? engineMatrix : null,
          showActionBar ? actionBar : null,
          mode === "section" || mode === "panel" ? h(CredentialsCard, { key: "creds", t }) : null,
          mode === "section" || mode === "diagnostics" ? h(DiagnosticsCard, { key: "diag", t }) : null,
        );
      }

      // ── client-src/index.js ───────────────────────────────────────────
      /** DSH client plugin entry point: registers slots, slash commands, and right-sidebar tabs. */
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

        const workspacePage = function EasySearchWorkspace(props) {
          return h(EasySearchWorkspacePanel, {
            ...(props || {}),
            pluginForm,
            webForm,
            t,
          });
        };

        const SidebarEntry = function EasySearchSidebarEntry(props) {
          const snap = useFormSnapshot(pluginForm);
          const draft = draftFromSnapshots(snap, null);
          if (draft.showSidebarEntry === false) return null;
          return h(
            "span",
            { className: "dsh-es-sidebar-entry", "aria-hidden": "true" },
            h(GlobeSearchIcon, { size: 18 }),
          );
        };

        registerSlot(
          ctx,
          "main",
          {
            name: "main",
            key: "dsh-easysearch",
            locale: NS,
          },
          workspacePage,
          "dsh-easysearch: main workspace panel",
        );

        runEffect(ctx, () => {
          if (!ctx || !ctx.slots
            || typeof ctx.slots.inject !== "function"
            || typeof ctx.slots.register !== "function") {
            return noop;
          }
          let dispose = null;
          let off = null;
          const sync = () => {
            const draft = draftFromSnapshots(readSnapshot(pluginForm), readSnapshot(webForm));
            const enabled = draft.showSidebarEntry !== false;
            if (enabled && !dispose) {
              const registered = ctx.slots.inject("sidebar.panellist", () => ctx.slots.register({
                name: "sidebar.panellist",
                id: "dsh-easysearch",
                order: 60,
                label: () => t("nav"),
                locale: NS,
              }, SidebarEntry));
              dispose = typeof registered === "function" ? registered : noop;
            } else if (!enabled && dispose) {
              try { dispose(); } catch { /* ignore */ }
              dispose = null;
            }
          };
          sync();
          if (pluginForm && typeof pluginForm.subscribe === "function") {
            try {
              off = pluginForm.subscribe(sync);
            } catch {
              off = null;
            }
          }
          return () => {
            if (typeof off === "function") {
              try { off(); } catch { /* ignore */ }
            }
            if (typeof dispose === "function") {
              try { dispose(); } catch { /* ignore */ }
            }
          };
        }, "dsh-easysearch: sidebar panel entry");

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
          let layoutRef = null;
          ctx.inject(["layout"], (lctx) => {
            try {
              layoutRef = typeof lctx.get === "function" ? lctx.get("layout") : lctx.layout;
            } catch {
              layoutRef = null;
            }
            return () => { layoutRef = null; };
          });

          const slashAvailable = () => {
            if (!pluginForm) return false;
            const draft = draftFromSnapshots(readSnapshot(pluginForm), readSnapshot(webForm));
            return draft.enableSlashCommands !== false;
          };

          ctx.inject(["commandUi"], (cctx) => {
            const commandUi = typeof cctx.get === "function" ? cctx.get("commandUi") : cctx.commandUi;
            if (!commandUi || typeof commandUi.register !== "function") return;

            runEffect(cctx, () => {
              const disposeEngine = commandUi.register({
                name: "easy-search-engine",
                description: () => t("slashSwitchEngine"),
                available: slashAvailable,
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
                available: slashAvailable,
                ui: {
                  kind: "action",
                  run: () => {
                    try {
                      const layout = layoutRef
                        || (typeof cctx.get === "function" ? cctx.get("layout") : null)
                        || (typeof ctx.get === "function" ? ctx.get("layout") : null);
                      if (layout && typeof layout.selectPanel === "function") {
                        layout.selectPanel("dsh-easysearch");
                        return;
                      }
                    } catch {
                      // Fall through to the settings shortcut.
                    }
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
                  icon: GlobeSearchIcon,
                },
              ],
            }), "dsh-easysearch: activity sidebar tab type");

            const ActivityBody = function EasySearchActivityBody(props) {
              const activeSessionId = typeof props?.sessionId === "string" ? props.sessionId.trim() : "";
              return h(EasySearchActivityPanel, { ...(props || {}), activeSessionId, t });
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

      const CLIENT_EXPORTS = {
        NS,
        BRIDGE_PREFIX,
        bridgeUrl,
        inject: ["slots", "locale", "configForms"],
        apply,
        validateDraft,
        buildMutationOps,
        QUICK_PRESETS,
        resolveActivitySessionSelection,
        PLUGIN_KEYS,
        WEB_KEYS,
        PLUGIN_DEFAULTS,
        WEB_DEFAULTS,
        EasySearchSettingsPage,
        EasySearchWorkspacePanel,
        EasySearchRowSummary,
        EasySearchActivityPanel,
        VersionBadge,
        CacheControls,
        CredentialsCard,
        DiagnosticsCard,
        EngineMatrixCard,
        GlobeSearchIcon,
      };

      return CLIENT_EXPORTS;
    },
  });
})();
