/**
 * Direct unit & component render tests for modular `client-src/` ES modules.
 *
 * Uses a tiny zero-dependency React runtime mock injected via
 * `client-src/react-runtime.js` so frontend logic and component trees can be
 * unit-tested directly in Node (`node --test`) alongside Playwright E2E.
 */
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { buildClientSource, CLIENT_MODULES } from "../scripts/build-client.mjs";
import { setReactRuntime } from "../client-src/react-runtime.js";
import {
  NS,
  PLUGIN_KEYS,
  WEB_KEYS,
  PLUGIN_DEFAULTS,
  WEB_DEFAULTS,
  FALLBACK_VERSION,
} from "../client-src/constants.js";
import { en, zh, fallbackT, tOf } from "../client-src/i18n.js";
import { BRIDGE_PREFIX, bridgeUrl } from "../client-src/api.js";
import {
  draftFromSnapshots,
  validateDraft,
  buildMutationOps,
  parseAllowlist,
  toggleAllowlist,
  engineMatchesFilter,
  formatCacheSize,
  QUICK_PRESETS,
  resolveActivitySessionSelection,
  formatSessionOptionLabel,
  formatRunStageLabel,
} from "../client-src/config.js";
import { EasySearchActivityPanel } from "../client-src/components/activity.js";
import { EasySearchSettingsPage } from "../client-src/components/settings-page.js";

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function createMockReact(initialStates = []) {
  let cursor = 0;
  const states = [...initialStates];
  const effects = [];
  const runtime = {
    createElement(type, props, ...children) {
      return { type, props: props || {}, children: children.flat(Infinity).filter((c) => c !== null && c !== undefined && c !== false) };
    },
    useState(initial) {
      const idx = cursor++;
      if (!(idx in states)) {
        states[idx] = typeof initial === "function" ? initial() : initial;
      }
      return [states[idx], (next) => { states[idx] = typeof next === "function" ? next(states[idx]) : next; }];
    },
    useEffect(fn, deps) {
      effects.push({ fn, deps });
    },
    reset() {
      cursor = 0;
    },
    states,
    effects,
  };
  return runtime;
}

function walkTree(node, visit) {
  if (!node || typeof node !== "object") return;
  visit(node);
  if (Array.isArray(node.children)) {
    for (const child of node.children) walkTree(child, visit);
  }
}

function collectText(node) {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (!node || typeof node !== "object") return "";
  const parts = [];
  if (node.props && typeof node.props.label === "string") parts.push(node.props.label);
  if (node.props && typeof node.props.title === "string") parts.push(node.props.title);
  if (node.props && node.props.children) parts.push(collectText(node.props.children));
  if (Array.isArray(node.children)) parts.push(...node.children.map(collectText));
  else if (Array.isArray(node)) parts.push(...node.map(collectText));
  return parts.filter(Boolean).join(" ");
}

test("client-src bundle matches generated client.js with zero drift", () => {
  const built = buildClientSource(REPO_ROOT);
  const actual = fs.readFileSync(path.join(REPO_ROOT, "client.js"), "utf8").replace(/\r\n/g, "\n");
  assert.equal(actual, built, "client.js must be generated cleanly from client-src/ via `node scripts/build-client.mjs`");
  assert.ok(CLIENT_MODULES.length >= 12);
});

test("client-src/i18n maintains 100% EN/ZH key parity and non-empty strings", () => {
  const enKeys = Object.keys(en).sort();
  const zhKeys = Object.keys(zh).sort();
  assert.deepEqual(enKeys, zhKeys);
  assert.ok(enKeys.length >= 280);
  for (const key of enKeys) {
    assert.equal(typeof en[key], "string");
    assert.equal(typeof zh[key], "string");
    assert.ok(en[key].trim().length > 0, `en.${key} must not be empty`);
    assert.ok(zh[key].trim().length > 0, `zh.${key} must not be empty`);
  }
  assert.equal(fallbackT("activitySessionCurrent"), en.activitySessionCurrent);
  assert.equal(tOf({ t: (k) => zh[k] || k })("activitySessionCurrent"), zh.activitySessionCurrent);
});

test("client-src/constants and api helpers expose expected metadata", () => {
  assert.equal(NS, "dsh-easysearch");
  assert.equal(BRIDGE_PREFIX, "/api/dsh-easysearch");
  assert.match(FALLBACK_VERSION, /^v\d+\.\d+\.\d+/);
  assert.equal(bridgeUrl("/activity"), "/api/dsh-easysearch/activity");
  assert.equal(bridgeUrl("diagnostics-export"), "/api/dsh-easysearch/diagnostics-export");
  assert.ok(PLUGIN_KEYS.includes("enableBrowserFetch"));
  assert.deepEqual(WEB_KEYS, ["searchProvider", "fetchProvider"]);
});

test("QUICK_PRESETS are cross-isolated and every preset passes validateDraft", () => {
  const isolatedKeys = ["defaultLang", "promptLang", "fast", "direct", "engines", "excludeSites", "cacheTtlSec"];
  assert.equal(QUICK_PRESETS.length, 4);

  let current = { ...PLUGIN_DEFAULTS, ...WEB_DEFAULTS };
  for (const preset of QUICK_PRESETS) {
    for (const key of isolatedKeys) {
      assert.ok(
        Object.prototype.hasOwnProperty.call(preset.patch, key),
        `preset ${preset.id} must explicitly set ${key}`,
      );
    }
    current = { ...current, ...preset.patch };
    const validated = validateDraft(current);
    assert.equal(validated.ok, true, `preset ${preset.id} failed validation: ${JSON.stringify(validated.errors)}`);
  }

  // Switching CN Research -> EN Dev -> Fast Direct -> Balanced Auto leaves zero stale fields
  const cn = QUICK_PRESETS.find((p) => p.id === "cn-research");
  const enDev = QUICK_PRESETS.find((p) => p.id === "en-dev");
  const fast = QUICK_PRESETS.find((p) => p.id === "fast-direct");
  const balanced = QUICK_PRESETS.find((p) => p.id === "balanced");

  let state = { ...PLUGIN_DEFAULTS, ...WEB_DEFAULTS, ...cn.patch };
  assert.ok(state.excludeSites.includes("csdn.net"));
  state = { ...state, ...enDev.patch };
  assert.equal(state.excludeSites, "");
  assert.ok(state.engines.includes("github"));
  state = { ...state, ...fast.patch };
  assert.equal(state.engines, "");
  assert.equal(state.fast, true);
  assert.equal(state.direct, true);
  state = { ...state, ...balanced.patch };
  assert.equal(state.fast, false);
  assert.equal(state.direct, false);
  assert.equal(state.engines, "");
  assert.equal(state.excludeSites, "");
});

test("config helpers validate drafts, compute mutations, and format allowlist/cache", () => {
  const snap = { status: "ready", value: { ...PLUGIN_DEFAULTS, timeoutSec: 15 }, base: PLUGIN_DEFAULTS, user: { timeoutSec: 15 } };
  const webSnap = { status: "ready", value: { searchProvider: "easy-websearch", fetchProvider: "easy-websearch" }, base: WEB_DEFAULTS, user: {} };
  const draft = draftFromSnapshots(snap, webSnap);
  assert.equal(draft.timeoutSec, 15);
  assert.equal(draft.searchProvider, "easy-websearch");

  const ops = buildMutationOps(snap, { timeoutSec: 20, fast: true }, PLUGIN_KEYS);
  assert.equal(ops.length, 2);
  assert.deepEqual(parseAllowlist("ddg, bing"), ["ddg", "bing"]);
  assert.equal(toggleAllowlist("ddg,bing", "github"), "ddg,bing,github");
  assert.equal(toggleAllowlist("ddg,bing", "bing"), "ddg");
  assert.equal(formatCacheSize(0), "0 KB");
  assert.equal(formatCacheSize(1536), "1.5 MB");
  assert.equal(engineMatchesFilter({ name: "github", tier: "vertical", cooling: false }, "vertical", "git"), true);
  assert.equal(engineMatchesFilter({ name: "github", tier: "vertical", cooling: false }, "cooling", ""), false);
});

test("resolveActivitySessionSelection and stage/session formatters behave consistently", () => {
  assert.equal(
    resolveActivitySessionSelection({ activeSessionId: "session-abc", selectedSessionId: "", manualOverride: false }),
    "session-abc",
  );
  assert.equal(
    resolveActivitySessionSelection({ activeSessionId: "session-abc", selectedSessionId: "", manualOverride: true }),
    "",
  );
  assert.equal(
    resolveActivitySessionSelection({ activeSessionId: "", selectedSessionId: "session-old", manualOverride: false }),
    "session-old",
  );

  const zhT = (k) => zh[k] || k;
  const enT = (k) => en[k] || k;
  assert.match(formatSessionOptionLabel("session-2ff3ef7d-22b7-4f40", "session-2ff3ef7d-22b7-4f40", zhT), /^当前会话 \(session-2ff3ef7…\)$/);
  assert.equal(formatSessionOptionLabel("", "session-abc", enT), "All sessions");
  assert.equal(formatRunStageLabel("preparing", enT), "Preparing");
  assert.equal(formatRunStageLabel("searching", zhT), "并行检索中");
  assert.equal(formatRunStageLabel("browser-fallback", zhT), "无头浏览器渲染中");
  assert.equal(formatRunStageLabel("indexing", enT), "Indexing evidence");
});

test("EasySearchActivityPanel auto-follows activeSessionId and renders live inFlight progress", () => {
  const mockReact = createMockReact([
    {
      loaded: true,
      inFlight: [
        {
          id: "es-live-1",
          kind: "research",
          target: "Node.js 24 LTS release schedule",
          status: "running",
          sessionId: "session-active-42",
          durationMs: 2400,
          stage: "searching",
          detail: "sub-queries: nodejs lts",
          progress: { completed: 1, total: 3 },
          engines: [],
          enginesFailed: [],
          sources: [],
        },
      ],
      history: [],
      stats: { total: 0, ok: 0, error: 0, aborted: 0, cacheHits: 0, avgDurationMs: 0, active: 1, historyCount: 0 },
      engineStats: [],
      sessions: ["session-older-1"],
      error: "",
    },
    "all",
    "session-active-42",
    false,
    { seq: 0 },
    "",
  ]);
  setReactRuntime(mockReact);
  try {
    const tree = EasySearchActivityPanel({ activeSessionId: "session-active-42", t: (k) => en[k] || k });
    let selectNode = null;
    let progressNode = null;
    let progressFill = null;
    walkTree(tree, (node) => {
      if (node.type === "select") selectNode = node;
      if (node.props && node.props["data-dsh-easysearch-progress"]) progressNode = node;
      if (node.props && node.props.className === "dsh-es-progress-fill") progressFill = node;
    });
    assert.ok(selectNode, "session <select> should render");
    assert.equal(selectNode.props.value, "session-active-42");
    const selectText = collectText(selectNode);
    assert.ok(selectText.includes("Current session"), `expected Current session label, got: ${selectText}`);

    assert.ok(progressNode, "in-flight progress block should render");
    assert.equal(progressNode.props["data-dsh-easysearch-progress"], "searching");
    const progressText = collectText(progressNode);
    assert.ok(progressText.includes("Searching"));
    assert.ok(progressText.includes("1/3"));
    assert.ok(progressText.includes("sub-queries: nodejs lts"));
    assert.equal(progressFill.props.style.width, "33%");
  } finally {
    setReactRuntime(null);
  }
});

test("EasySearchActivityPanel shows Follow active snap-back button when manually switched to All sessions", () => {
  const mockReact = createMockReact([
    { loaded: true, inFlight: [], history: [], stats: null, engineStats: [], sessions: ["session-active-42"], error: "" },
    "all",
    "",
    true,
    { seq: 0 },
    "",
  ]);
  setReactRuntime(mockReact);
  try {
    const tree = EasySearchActivityPanel({ activeSessionId: "session-active-42", t: (k) => en[k] || k });
    let followBtn = null;
    walkTree(tree, (node) => {
      if (node.type === "button" && collectText(node).trim() === "Follow active") followBtn = node;
    });
    assert.ok(followBtn, "Follow active button should appear when manually viewing All sessions");
  } finally {
    setReactRuntime(null);
  }
});

test("EasySearchSettingsPage renders presets and Open Engine Matrix shortcut in panel mode", () => {
  const mockReact = createMockReact();
  setReactRuntime(mockReact);
  try {
    const formStub = (val) => ({
      getSnapshot: () => ({ status: "ready", value: val, base: val, user: {}, writable: true, revision: 1 }),
      subscribe: () => () => {},
    });
    const tree = EasySearchSettingsPage({
      mode: "panel",
      pluginForm: formStub(PLUGIN_DEFAULTS),
      webForm: formStub({ searchProvider: "easy-websearch", fetchProvider: "easy-websearch" }),
      onOpenEngines: () => {},
      t: (k) => en[k] || k,
    });
    const text = collectText(tree);
    assert.ok(text.includes("Balanced Auto"));
    assert.ok(text.includes("CN Research"));
    assert.ok(text.includes("EN Dev"));
    assert.ok(text.includes("Fast Direct"));
    assert.ok(text.includes("Open Engine Matrix"));
  } finally {
    setReactRuntime(null);
  }
});
