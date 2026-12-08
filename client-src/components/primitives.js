/** Shared UI primitives: icons, inputs, switches, status pills, version & cache controls. */
import { h, useState, useEffect, noop } from "../react-runtime.js";
import { FALLBACK_VERSION } from "../constants.js";
import { tOf } from "../i18n.js";
import { bridgePost } from "../api.js";
import { asChildren, isObject } from "../config.js";
export function GlobeSearchIcon(props) {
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

export function SettingsCard(props) {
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

export function FieldRow(props) {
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

export function Switch(props) {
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

export function Segmented(props) {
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

export function TextInput(props) {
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

export function SelectControl(props) {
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
export function BrowserStatusPill(props) {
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

export function FeedbackBanner(props) {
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

export function versionLabel(value) {
  const text = String(value ?? "").trim();
  if (!text) return FALLBACK_VERSION;
  return /^v/i.test(text) ? text : `v${text}`;
}

export function VersionBadge(props) {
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

export function CacheControls(props) {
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