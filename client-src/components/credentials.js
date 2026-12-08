/** DSH Credentials Center UI card for optional API-keyed engines. */
import { h, useState, useEffect, noop } from "../react-runtime.js";
import { tOf } from "../i18n.js";
import { bridgePost } from "../api.js";
import { SettingsCard } from "./primitives.js";
export function CredentialsCard(props) {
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