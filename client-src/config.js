/** Pure config draft/validation/mutation logic, form hooks, and response normalizers. */
import { React, useState, useEffect, noop, HAS_USE_SYNC_EXTERNAL_STORE } from "./react-runtime.js";
import {
  PLUGIN_KEYS,
  WEB_KEYS,
  PLUGIN_DEFAULTS,
  WEB_DEFAULTS,
  DEFAULTS,
  NUMBER_RULES,
  SEARCH_PROVIDERS,
  FETCH_PROVIDERS,
  EMPTY_SNAPSHOT,
} from "./constants.js";
export function isObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

export function hasOwn(object, key) {
  return Boolean(object) && Object.prototype.hasOwnProperty.call(object, key);
}

export function normalizeFieldValue(key, value) {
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

export function valuesEqual(left, right) {
  return left === right || (Number.isNaN(left) && Number.isNaN(right));
}

export function draftFromSnapshots(pluginSnap, webSnap) {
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

export function validateDraft(input) {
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
export function buildMutationOps(first, second, fields) {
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

export function isSnapshotLike(value) {
  return isObject(value)
    && (hasOwn(value, "value")
      || hasOwn(value, "user")
      || hasOwn(value, "revision")
      || hasOwn(value, "status")
      || hasOwn(value, "writable"));
}

export function getForm(ctx, id) {
  try {
    if (!ctx || !ctx.configForms || typeof ctx.configForms.get !== "function") return null;
    return ctx.configForms.get(id) || null;
  } catch {
    return null;
  }
}

export function readSnapshot(form) {
  if (!form || typeof form.getSnapshot !== "function") return EMPTY_SNAPSHOT;
  try {
    return form.getSnapshot() || EMPTY_SNAPSHOT;
  } catch {
    return EMPTY_SNAPSHOT;
  }
}

export function useFallbackSnapshot(form) {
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

export function useFormSnapshot(form) {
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

export function runEffect(ctx, callback, label) {
  if (ctx && typeof ctx.effect === "function") {
    return ctx.effect(callback, label);
  }
  try {
    return callback();
  } catch {
    return undefined;
  }
}

export function registerSlot(ctx, name, options, Component, label) {
  return runEffect(ctx, () => {
    if (!ctx || !ctx.slots
      || typeof ctx.slots.inject !== "function"
      || typeof ctx.slots.register !== "function") {
      return noop;
    }
    return ctx.slots.inject(name, () => ctx.slots.register(options, Component));
  }, label);
}

export function formStatus(snapshot, form) {
  if (!form) return "unavailable";
  if (!snapshot) return "loading";
  if (snapshot.status) return snapshot.status;
  return snapshot.value !== undefined ? "ready" : "loading";
}

export function formWritable(snapshot, form) {
  if (!form) return false;
  if (snapshot && snapshot.writable === false) return false;
  return true;
}

export function isOverridden(snapshot, key) {
  if (!snapshot || !hasOwn(snapshot.user, key)) return false;
  // DSH's configEditor copies the whole entry config into `user` when a
  // single field changes, so an own key equal to the inherited value is
  // not a real override and must not show a badge.
  return !valuesEqual(normalizeFieldValue(key, snapshot.user[key]), inheritedValue(snapshot, key));
}

export function inheritedValue(snapshot, key) {
  if (snapshot && isObject(snapshot.base) && hasOwn(snapshot.base, key)) {
    return normalizeFieldValue(key, snapshot.base[key]);
  }
  return hasOwn(DEFAULTS, key) ? DEFAULTS[key] : "";
}

export function fieldId(mode, key) {
  return `dsh-es-${mode}-${key}`;
}

export function providerOptions(kind, current, t) {
  const source = kind === "fetch" ? FETCH_PROVIDERS : SEARCH_PROVIDERS;
  const options = source.map((entry) => ({ value: entry.value, label: t(entry.labelKey) }));
  const value = String(current ?? "").trim();
  if (value && !options.some((option) => option.value === value)) {
    options.push({ value, label: `${t("customProvider")}: ${value}` });
  }
  return options;
}

export function asChildren(children) {
  if (children === undefined || children === null || children === false) return [];
  return Array.isArray(children) ? children : [children];
}

export function firstString(source, keys) {
  if (!isObject(source)) return "";
  for (const key of keys) {
    const value = source[key];
    if (typeof value === "string" && value.trim()) return value.trim();
    if (typeof value === "number" && Number.isFinite(value)) return String(value);
  }
  return "";
}

export function firstNumber(source, keys, fallback) {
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

export function parseAllowlist(value) {
  return String(value || "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

export function toggleAllowlist(value, name) {
  const target = String(name || "").trim();
  if (!target) return String(value || "");
  const list = parseAllowlist(value);
  const index = list.findIndex((item) => item.toLowerCase() === target.toLowerCase());
  if (index >= 0) list.splice(index, 1);
  else list.push(target);
  return list.join(",");
}

export function normalizeEngineRow(raw) {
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

export function engineRowsFromResponse(res) {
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

export function engineSummaryFromResponse(res, rows) {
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

export function engineTierGroup(tier) {
  if (tier === "vertical") return "vertical";
  if (tier === "keyed" || tier === "self-hosted" || tier === "local-cli") return "keyed";
  return "keyless";
}

export function engineMatchesFilter(row, filter, query) {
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

export function cachePagesFromResponse(res) {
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

export function cacheSummaryFromResponse(res, pages) {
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

export function formatCacheSize(kb) {
  const value = Number(kb);
  if (!Number.isFinite(value) || value <= 0) return "0 KB";
  if (value >= 1024) return `${(value / 1024).toFixed(1)} MB`;
  return `${value.toFixed(1)} KB`;
}

/** Curated one-click settings presets with full cross-preset field isolation. */
export const QUICK_PRESETS = Object.freeze([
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
export function resolveActivitySessionSelection({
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
export function formatSessionOptionLabel(id, activeSessionId, t) {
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
export function formatRunStageLabel(stage, t) {
  const clean = String(stage || "").trim().toLowerCase();
  if (clean === "preparing") return t("activityStagePreparing");
  if (clean === "searching") return t("activityStageSearching");
  if (clean === "fetching") return t("activityStageFetching");
  if (clean === "browser-fallback") return t("activityStageBrowserFallback");
  if (clean === "indexing") return t("activityStageIndexing");
  return clean;
}