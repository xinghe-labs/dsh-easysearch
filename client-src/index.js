/** DSH client plugin entry point: registers slots, slash commands, and right-sidebar tabs. */
import { h, noop } from "./react-runtime.js";
import { NS, PLUGIN_KEYS, WEB_KEYS, PLUGIN_DEFAULTS, WEB_DEFAULTS } from "./constants.js";
import { en, zh, fallbackT } from "./i18n.js";
import { BRIDGE_PREFIX, bridgeUrl } from "./api.js";
import {
  draftFromSnapshots,
  validateDraft,
  buildMutationOps,
  getForm,
  readSnapshot,
  runEffect,
  registerSlot,
  QUICK_PRESETS,
  resolveActivitySessionSelection,
} from "./config.js";
import { GlobeSearchIcon, VersionBadge, CacheControls } from "./components/primitives.js";
import { CredentialsCard } from "./components/credentials.js";
import { EngineMatrixCard } from "./components/engine-matrix.js";
import { DiagnosticsCard } from "./components/diagnostics.js";
import { EasySearchRowSummary, EasySearchActivityTitle, EasySearchActivityPanel } from "./components/activity.js";
import { EasySearchWorkspacePanel, EasySearchSettingsPage } from "./components/settings-page.js";
export function apply(ctx) {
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

export const CLIENT_EXPORTS = {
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