/** Shared schema keys, defaults, validation bounds, and provider tables. */
export const NS = "dsh-easysearch";

export const PLUGIN_KEYS = Object.freeze([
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

export const WEB_KEYS = Object.freeze(["searchProvider", "fetchProvider"]);

export const PLUGIN_DEFAULTS = Object.freeze({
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

export const WEB_DEFAULTS = Object.freeze({
  searchProvider: "deepseek-official",
  fetchProvider: "http",
});

export const DEFAULTS = Object.freeze({ ...PLUGIN_DEFAULTS, ...WEB_DEFAULTS });

export const NUMBER_RULES = Object.freeze({
  maxPerDomain: { min: 0, max: 50 },
  timeoutSec: { min: 2, max: 60 },
  maxFetchChars: { min: 500, max: 100000 },
  cacheTtlSec: { min: 0, max: 300 },
});

export const SEARCH_PROVIDERS = Object.freeze([
  { value: "easy-websearch", labelKey: "providerEasy" },
  { value: "deepseek-official", labelKey: "providerDeepseekOfficial" },
  { value: "deepseek-search-api", labelKey: "providerDeepseekSearchApi" },
]);

export const FETCH_PROVIDERS = Object.freeze([
  { value: "easy-websearch", labelKey: "providerEasy" },
  { value: "http", labelKey: "providerHttp" },
  { value: "deepseek-fetch-api", labelKey: "providerDeepseekFetchApi" },
]);

export const EMPTY_SNAPSHOT = Object.freeze({
  status: "unavailable",
  value: undefined,
  base: undefined,
  user: undefined,
  revision: undefined,
  writable: false,
});

export const FALLBACK_VERSION = "v0.1.9";