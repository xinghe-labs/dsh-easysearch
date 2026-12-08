/** Scoped component stylesheet injected into DSH web views. */
export const CSS = `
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