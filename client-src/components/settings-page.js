/** Standalone Workspace panel (4 tabs) and Settings / Plugins configuration form. */
import { h, useState, noop } from "../react-runtime.js";
import {
  PLUGIN_KEYS,
  WEB_KEYS,
  PLUGIN_DEFAULTS,
  NUMBER_RULES,
} from "../constants.js";
import { ERROR_LABEL, tOf } from "../i18n.js";
import { CSS } from "../styles.js";
import {
  isObject,
  normalizeFieldValue,
  draftFromSnapshots,
  validateDraft,
  buildMutationOps,
  useFormSnapshot,
  formStatus,
  formWritable,
  isOverridden,
  inheritedValue,
  fieldId,
  providerOptions,
  toggleAllowlist,
  QUICK_PRESETS,
} from "../config.js";
import {
  GlobeSearchIcon,
  SettingsCard,
  FieldRow,
  Switch,
  Segmented,
  TextInput,
  SelectControl,
  BrowserStatusPill,
  FeedbackBanner,
  VersionBadge,
  CacheControls,
} from "./primitives.js";
import { CredentialsCard } from "./credentials.js";
import { EngineMatrixCard } from "./engine-matrix.js";
import { DiagnosticsCard } from "./diagnostics.js";
import { EasySearchActivityPanel } from "./activity.js";
export const WORKSPACE_TABS = Object.freeze([
  { id: "settings", labelKey: "tabSettings", mode: "panel" },
  { id: "engines", labelKey: "tabEngines", mode: "engines" },
  { id: "diagnostics", labelKey: "tabDiagnostics", mode: "diagnostics" },
  { id: "activity", labelKey: "tabActivity", mode: null },
]);

export function EasySearchWorkspacePanel(props) {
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

export function EasySearchSettingsPage(props) {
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