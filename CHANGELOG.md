# Changelog

All notable changes to `dsh-easysearch` are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.1.8] - 2026-12-08

### Added
- **One-click Quick Presets** in Settings (`Balanced Auto`, `CN Research`, `EN Dev`, `Fast Direct`) with full cross-preset field isolation (no stale `engines` or `excludeSites` leakage).
- **Redacted Diagnostics Export** (`POST /api/dsh-easysearch/diagnostics-export` + UI button) copying and downloading a secret-redacted JSON troubleshooting bundle.
- **Local Research Cache management**: immediate recent-page listing (`researchStore.list`), expandable inline Markdown preview (`Preview` / `Hide`), and single-page deletion (`POST /api/dsh-easysearch/research-cache-delete`).
- **Persistent Activity history & Re-run**: atomic on-disk persistence (`<DSH_HOME>/cache/dsh-easysearch/activity.json`), failed-engine badges (`enginesFailed`), and one-click **Re-run** (preserving `useBrowser: true` for `local-browser` fetches).
- **Linux/macOS browser fallback hardening**: added Brave Browser & `/snap/bin/chromium` candidates and automatic `--no-sandbox --disable-dev-shm-usage` for root/container Linux environments.
- **Custom Plugin Index quick-install docs** in `README.md` and `README.zh-CN.md`, plus `CHANGELOG.md`.

### Fixed
- `searxngBaseUrl` configured in plugin settings now syncs `searxng` readiness (`configured` / `ready`) in the Engine Matrix.
- `deep_research` now enforces local `excludeSites` post-filtering on both returned evidence and persisted research cache entries.
- Removed the duplicate nested 74-engine matrix from Workspace Tab 1 (`Settings`) to eliminate nested scroll traps, replacing it with an **Open Engine Matrix →** shortcut button.
- Single-session `activity.clear(sessionId)` now accurately decrements removed runs from the global Engine Performance Leaderboard.
- Upgraded CI & publish workflows to `actions/checkout@v5`, `actions/setup-node@v5`, Node 22, full 14-file syntax check, and pre-publish `verify-package.mjs` gate.

## [0.1.7] - 2026-12-07

### Fixed
- Fixed vertical scrolling in the standalone main workspace panel (`.dsh-es-workspace`) and right-sidebar activity panel (`.dsh-es-activity-root`).
- Extended `box-sizing: border-box` to workspace and activity containers to eliminate 40px horizontal clipping on 1280px and narrow viewports.
- Added local `excludeSites` post-filtering across `web_search`, `advanced_search`, and `domain_search` when upstream API/MCP engines ignore `-site:`.
- Included `test` and `cache` runs under the Activity panel's `search` filter chip.
- Preserved unsaved Settings edits when switching across Workspace tabs.
- Auto-refreshed Local Research Cache summary immediately after Live Fetch succeeds.
- Added `Enter`-key submission across Live Search, Live Fetch, Research Cache search, and Credentials inputs.
- Fixed broken relative README screenshot links in DSH Plugin Manager (switched to canonical raw GitHub HTTPS URLs), removed `BrowserStatusPill` initial `Checking…` flash, added `GlobeSearchIcon` to the Right Sidebar Start guide capsule, mapped `BROWSER_UNAVAILABLE` to HTTP `503`, and hardened `readJsonBody`.

## [0.1.6] - 2026-12-07

### Added
- Optional local headless Chrome/Edge SPA fetch fallback (`enableBrowserFetch`, `browserPath`, `src/browser-fetch.js`, `BrowserStatusPill`, Live Fetch `useBrowser` checkbox).
- Bilingual dynamic `systemPrompt` (`promptLang: auto|zh|en`).
- Activity panel session selector dropdown and per-engine success-rate/latency leaderboard (`engineStats`).
- `scripts/release-bump.mjs` lockstep version bumper, `scripts/e2e-web.py` Playwright Light+Dark E2E runner, Light & Dark screenshots, and `docs/MARKETPLACE_SUBMISSION.md`.

### Fixed
- Dark mode checked-switch thumb contrast, duplicate `enginesHint` i18n key (`engineMatrixHint`), and bridge `connection.admit()` fallback on DSH `0.2.2-rc.1`.

## [0.1.5] - 2026-12-07

### Added
- Standalone Workspace panel (`main` + `sidebar.panellist` slots, 4 tabs: Settings / Engines / Diagnostics & Fetch / Activity & Cache).
- 74-engine Visual Matrix & Cooldown Manager (`src/catalog.js`), vertical `domain_search` tool, persistent 7-day local research cache (`src/research-store.js`) + `search_cache` tool, and Live Fetch Markdown tester.
- Format 1 `market-index.json` and `scripts/verify-package.mjs` package contract verifier.

## [0.1.3] - 2026-12-07

### Added
- `advanced_search` tool (`since`, `site`, `exclude_site`, vertical targeting) with `<untrusted-web-content>` fencing and lone-surrogate sanitization.
- In-process LRU search cache (`src/cache.js`), DSH Credentials Center bridge (`src/credentials.js`), Engine Health Doctor & Live Search tester (`src/bridge.js`), Slash commands (`/easy-search`, `/easy-search-engine`), Right-Sidebar Activity panel (`src/activity.js`), and standalone `dsh-easysearch-restore` CLI (`bin/restore.js`).

## [0.1.1] - 2026-12-07

### Added
- Native zero-build Settings UI (`client.js`) for Settings modal & Plugins bundle config, non-invasive runtime `web` provider adoption, and initial npm publication with OIDC provenance.

## [0.1.0] - 2026-12-07

### Added
- Initial native DSH plugin registering `easy-websearch` Search & Fetch providers on `ctx.web` and optional `deep_research` tool on `ctx.tools`.
