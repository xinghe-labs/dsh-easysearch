# dsh-easysearch

English | [简体中文](README.zh-CN.md)

**Native [DeepSeek Harness (DSH)](https://github.com/deepseek-ai/deepseek-harness) plugin powered by [easy-websearch](https://github.com/xinghe-labs/easy-websearch) — zero-key multi-engine RRF web search, 5-step code-preserving web fetch, filtered `advanced_search`, vertical `domain_search`, persistent `search_cache`, and multi-round `deep_research`.**

- **Native `ctx.web` integration**: registers `easy-websearch` as both a **Search Provider** and a **Fetch Provider** on `@deepseek-ai/dsh-web` — DSH's built-in `web_search` and `web_fetch` tools work immediately with native UI cards, permissions, and `AbortSignal` cancellation.
- **Zero API keys required**: 9 keyless general search engines out of the box (`ddg`, `bing`, `baidu`, `sogouweb`, `so360`, `mwmbl`, `degoog`, `examcp`, `parallelmcp`) + 15 intent-routed verticals (GitHub, DeepWiki, Context7, arXiv, Crossref/DOI, OpenAlex, Wikipedia, Stack Exchange, HN, HuggingFace, Juejin, CSDN, Bing News) + 74 engines total with optional keys or self-hosted SearXNG.
- **Code-preserving page reader**: 5-step fallback chain (`direct` → Exa MCP → Parallel MCP → Firecrawl → `r.jina.ai`), preserves `<pre><code>` blocks and tables with SSRF protection.
- **Optional `deep_research` tool**: multi-round sub-query decomposition, 6h page cache, and cross-hit corroboration registered on `ctx.tools` (live-toggleable in DSH settings; the volatile flag takes effect on the next turn without a restart).
- **Optional `advanced_search` tool**: freshness windows (`since`), domain allow/deny lists (`site` / `exclude_site`), and direct vertical targeting (`github`, `deepwiki`, `context7`, `arxiv`, `openalex`, `juejin`, `wikipedia`, …) with `<untrusted-web-content>` fencing — live-toggleable via `enableAdvancedSearch`.
- **Optional `domain_search` tool**: one call routes straight at a curated engine family — `code`, `docs`, `academic`, `news`, `cn_dev`, `ai_ml`, or `qa` — skipping generic ranking; live-toggleable via `enableDomainSearch`.
- **Persistent local research cache + `search_cache` tool**: pages fetched by `web_fetch` / `deep_research` (and the live fetch test) are stored under DSH's cache directory, Unicode-sanitized and TTL-pruned; `search_cache` answers from that store with zero network calls, and the Diagnostics UI browses recent cached pages with inline Markdown preview, search, single-page delete, and clear controls.
- **Native Visual Settings UI & Observability**:
  - **Settings → Easy WebSearch**, **Plugins → Easy WebSearch**, and a **standalone main workspace panel** (left sidebar entry + `/easy-search`) edit all 20 plugin options with **one-click Quick Presets** (Balanced Auto, CN Research, EN Dev, Fast Direct), cross-tab unsaved draft preservation, EN/ZH copy, validation, per-field reset, and save/discard/revert controls in Light and Dark themes.
  - **Visual Engine Matrix & Cooldown Manager**: all 74 engines grouped by tier (`always`, `vertical`, `keyed`, `self-hosted`, `opt-in`) with live readiness (including configured `searxngBaseUrl`), credential state, `--since` support, and per-engine cooldown badges; one-click **Clear cooldown** / **Clear all cooldowns**.
  - **Optional local Chrome/Edge/Chromium/Brave SPA fetch fallback**: opt-in `enableBrowserFetch` + explicit `browserPath` fallback across Windows, macOS, and Linux (including container `--no-sandbox` handling) with SSRF guard and `slimHtml` extraction.
  - **DSH Credentials Center** integration for optional API keys (never echoed to the browser; priority: Credentials Center → Environment).
  - **Engine Health Doctor, Live Fetch Test, Redacted Diagnostics Export, in-process LRU search cache, and SemVer version update check**: direct engine hits are distinguished from fallbacks; one-click **Export diagnostics** copies & downloads a secret-redacted JSON bundle for troubleshooting.
  - **Slash commands** (`/easy-search-engine`, `/easy-search`), bilingual dynamic `systemPrompt` (`promptLang`), and a **persistent Right-Sidebar live Activity tab** (on DSH `0.2.2-rc.1+`) with active-session auto-follow, live in-flight `deep_research` / browser-fallback progress bars, disk-backed history, session filtering, failed-engine badges, one-click **Re-run**, adaptive visibility-aware polling, per-engine success-rate/latency leaderboard, and cache-hit badges.
- **Non-invasive adoption & safe recovery**: adopts `web.searchProvider` / `fetchProvider` at runtime only when still at DSH factory defaults (yielding to other third-party search plugins), leaves no dangling static `web` patch, and ships a standalone `npx dsh-easysearch-restore` CLI.
- **Pure ESM, modular source, zero runtime build step**: depends only on `easy-websearch` (which itself has zero dependencies); authored in modular `client-src/` ES modules and deterministically assembled into zero-build `client.js` (`npm run build:client` / `npm run check:client`).

---

## Screenshots (Light & Dark Mode)

| Standalone Workspace (Light) | Standalone Workspace (Dark) |
| --- | --- |
| ![Workspace Light](https://raw.githubusercontent.com/xinghe-labs/dsh-easysearch/main/docs/screenshots/workspace-light.png) | ![Workspace Dark](https://raw.githubusercontent.com/xinghe-labs/dsh-easysearch/main/docs/screenshots/workspace-dark.png) |

| 74-Engine Matrix (Light) | 74-Engine Matrix (Dark) |
| --- | --- |
| ![Engine Matrix Light](https://raw.githubusercontent.com/xinghe-labs/dsh-easysearch/main/docs/screenshots/engine-matrix-light.png) | ![Engine Matrix Dark](https://raw.githubusercontent.com/xinghe-labs/dsh-easysearch/main/docs/screenshots/engine-matrix-dark.png) |

| Settings Modal (Light) | Settings Modal (Dark) |
| --- | --- |
| ![Settings Light](https://raw.githubusercontent.com/xinghe-labs/dsh-easysearch/main/docs/screenshots/settings-light.png) | ![Settings Dark](https://raw.githubusercontent.com/xinghe-labs/dsh-easysearch/main/docs/screenshots/settings-dark.png) |

---

## Install

### Option 1: DSH CLI

```bash
# From npm (recommended)
dsh plugin --profile web add dsh-easysearch

# Or directly from GitHub
dsh plugin --profile web add github:xinghe-labs/dsh-easysearch
```

Replace `web` with `tui` or any other profile name you use.

### Option 2: DSH Web / Desktop UI (or Custom Plugin Market Index)

Open **Plugins → Add plugin**, paste `dsh-easysearch` or `github:xinghe-labs/dsh-easysearch` (or a local checkout directory), and click install.

You can also subscribe to the official Format 1 plugin market index directly in **DSH → Plugins → Custom Plugin Index**:

```text
https://raw.githubusercontent.com/xinghe-labs/dsh-easysearch/main/market-index.json
```

### Option 3: Local development checkout

```bash
git clone https://github.com/xinghe-labs/dsh-easysearch
cd dsh-easysearch
npm install
npm test
```

Then install the local folder path via **Plugins → Add plugin**.

---

## What changes on install

`cordis.patch.yml` mounts `dsh-easysearch` cleanly without statically overwriting `web`. At startup, the plugin inspects `@deepseek-ai/dsh-web` and adopts `searchProvider` / `fetchProvider` automatically only when they are still at DSH factory defaults — if you already selected another third-party search plugin or explicitly pinned an override, it politely yields.

After install, the plugin adds:

- **Settings → Easy WebSearch** — standalone bilingual settings page with the Engine Matrix, Live Fetch Test, local research cache, DSH Credentials Center API key management, Doctor diagnostics, and Live Search Test.
- **Main workspace panel + left sidebar entry** — a full Easy WebSearch workspace (`main` + `sidebar.panellist` slots) with **Settings / Engines / Diagnostics & Fetch / Activity & Cache** tabs; open it from the left sidebar or run `/easy-search`.
- **Plugins → Easy WebSearch** — compact configuration form and row summary inside the Plugins manager.
- **Slash commands** — `/easy-search-engine` (quick preset/fast-mode picker) and `/easy-search` (opens the main workspace panel).
- **Right-sidebar Activity tab** — live in-flight and recent search/fetch/research activity stream, filterable by kind, with cache-hit badges and aggregate stats.
- **In-process LRU search cache** — repeated identical searches within `cacheTtlSec` skip the child process and network round-trip entirely.
- **Persistent research cache** — pages read by `web_fetch` / `deep_research` are indexed on disk (7-day TTL, 200 entries) and searchable through `search_cache`.

To switch back to DeepSeek search or the built-in `http` fetcher:

- Open **Settings → Easy WebSearch** (or **Plugins → Easy WebSearch**) and use **Restore DSH defaults**, or
- Disable/remove `dsh-easysearch` in **Plugins**, and (if you want to strip any persisted `easy-websearch` provider overrides from profile `cordis.patch.yml` files) run:

```bash
npx dsh-easysearch-restore --dry-run
npx dsh-easysearch-restore
```

For declarative or CLI/TUI profiles, `cordis.patch.yml` and `--patch` remain fully supported.

---

## Settings

All 20 options are live-editable from the Visual Settings UI:

- **Settings → Easy WebSearch** (standalone page), or
- **Plugins → Easy WebSearch** (compact bundle form), or
- the **main workspace panel** (`/easy-search` or the left sidebar entry).

The page validates inputs inline, marks overridden fields with a **Reset** action, and provides **Save**, **Discard**, and **Reset to defaults**. Saving writes only the changed fields through `ctx.configForms` for the `dsh-easysearch` and `web` namespaces — no restart is required. Switching `searchProvider` / `fetchProvider` takes effect immediately for the next `web_search` / `web_fetch` call.

For declarative, CLI, or TUI profiles, the same options remain available in your profile's `cordis.patch.yml` (or the file passed with `--patch`):

| Field | Default | Description |
| --- | --- | --- |
| `defaultLang` | `"auto"` | Default language/region boost (`"auto"`, `"zh"`, `"en"`) |
| `promptLang` | `"auto"` | Dynamic `systemPrompt` language (`"auto"` follows `defaultLang`, `"zh"`, `"en"`) |
| `fast` | `false` | Smaller engine pool and shorter timeout for quick lookups |
| `direct` | `false` | Bypass `HTTP(S)_PROXY` for all search and fetch requests |
| `maxPerDomain` | `3` | Max results per domain in the head of fused results (`0` = unlimited) |
| `timeoutSec` | `12` | Per-engine timeout in seconds (`2`–`60`) |
| `maxFetchChars` | `20000` | Maximum characters returned by `web_fetch` (`500`–`100000`) |
| `enableDeepResearch` | `true` | Register the multi-round `deep_research` tool on `ctx.tools`; toggling is live and applies on the next turn |
| `enableAdvancedSearch` | `true` | Register the filtered `advanced_search` tool (`since` / `site` / `exclude_site` / verticals) on `ctx.tools`; toggling is live |
| `enableDomainSearch` | `true` | Register the curated `domain_search` tool (`code` / `docs` / `academic` / `news` / `cn_dev` / `ai_ml` / `qa`) on `ctx.tools`; toggling is live |
| `enableCacheSearch` | `true` | Register the offline `search_cache` tool over the persistent research cache on `ctx.tools`; toggling is live |
| `showSidebarEntry` | `true` | Show the Easy WebSearch entry in the DSH web left sidebar (`sidebar.panellist`); the `main` workspace panel stays available |
| `enableSlashCommands` | `true` | Enable `/easy-search-engine` and `/easy-search` in the command palette |
| `engines` | `""` | Optional comma-separated engine allowlist (blank = auto routing) |
| `excludeSites` | `""` | Optional comma-separated domains excluded from every search (e.g. `csdn.net,baijiahao.baidu.com`) |
| `proxyUrl` | `""` | Optional HTTP(S) proxy URL for child search/fetch requests (e.g. `http://127.0.0.1:7890`); ignored when `direct` is on |
| `cacheTtlSec` | `60` | In-process LRU search cache TTL in seconds (`0` disables caching, max `300`) |
| `searxngBaseUrl` | `""` | Optional self-hosted SearXNG URL (e.g. `http://localhost:8080`) |
| `enableBrowserFetch` | `false` | Optional local Chrome/Edge headless SPA fallback when primary fetch fails or returns an empty shell (`<120` chars) |
| `browserPath` | `""` | Optional explicit Chrome/Edge executable path (if set and missing, browser fallback is explicitly skipped) |

Optional engine API keys (`BRAVE_API_KEY`, `TAVILY_API_KEY`, `SERPER_API_KEY`, `EXA_API_KEY`, `FIRECRAWL_API_KEY`, `BOCHA_API_KEY`, `METASO_API_KEY`, etc.) are automatically picked up from the DSH host environment when set. See [easy-websearch providers](https://github.com/xinghe-labs/easy-websearch/blob/main/references/providers.md) for all 74 engines.

### `advanced_search` tool

When `enableAdvancedSearch` is on (the default), the plugin registers `advanced_search` on `ctx.tools` alongside `deep_research`. Use it when a query needs:

- `since` — freshness window (`day`, `week`, `month`, `year`, `7d`, `30d`, or `YYYY-MM-DD`).
- `site` / `exclude_site` — comma-separated domain allow/deny lists; `exclude_site` is merged with the global `excludeSites` setting.
- `engines` — comma-separated engines or intent verticals (`github`, `deepwiki`, `context7`, `arxiv`, `openalex`, `juejin`, `wikipedia`, …).
- `lang`, `fast`, and `max_results` (`1`–`30`).

Results are returned inside an `<untrusted-web-content>` fence, so fetched web text is always treated as data rather than instructions.

### `domain_search` tool

When `enableDomainSearch` is on (the default), `domain_search` takes a `category` plus `query` and routes the call at one curated engine family — no generic ranking step:

| Category | Engines |
| --- | --- |
| `code` | `github`, `gitee`, `deepwiki` |
| `docs` | `context7`, `deepwiki`, `stackexchange`, `wikipedia` |
| `academic` | `arxiv`, `openalex`, `crossref`, `semanticscholar`, `pubmed` |
| `news` | `bingnews`, `ddg`, `bing` |
| `cn_dev` | `juejin`, `csdn`, `baidu`, `sogouweb` |
| `ai_ml` | `huggingface`, `arxiv`, `github`, `hn` |
| `qa` | `stackexchange`, `hn`, `wikipedia` |

It accepts `max_results` (1–20, default 8), `since`, and `lang`; the global `excludeSites` list is always applied, and results are wrapped in `<untrusted-web-content>`.

### Persistent local research cache & `search_cache`

The plugin keeps a small on-disk page store under `<DSH_HOME>/cache/dsh-easysearch/pages.json` (7-day TTL, 200 entries, 24k chars per page):

- `web_fetch`, `deep_research` excerpts, and the **Live Fetch Test** automatically upsert what they read. Store failures never break the main call.
- `search_cache` (live-toggleable via `enableCacheSearch`) answers `query` / `domain` / `limit` from that store with **zero network calls** and returns fenced excerpts — useful before re-fetching a known page.
- The settings page shows page count and size, lets you search the cache, and can clear it; the bridge exposes `/research-cache` and `/research-cache-clear`.

### Visual Engine Matrix & Cooldown Manager

The **Engines** tab lists every easy-websearch engine (74 with optional keys or SearXNG) grouped by tier — `always`, `vertical`, `keyed`, `self-hosted`, `opt-in` — with:

- live readiness (`ready`), credential state, and `--since` support;
- cooldown badges with remaining seconds, kind, and a redacted reason;
- filters (keyless / vertical / keyed / cooling) and an allowlist toggle per engine;
- **Clear cooldown** for one engine and **Clear all cooldowns** for the whole bench.

Cooldown state is read from and written to the same `cooldowns.json` the easy-websearch CLI uses, so the matrix can never disagree with `doctor`.

### Live Fetch Test

The **Diagnostics & Fetch** tab fetches a real URL through the configured provider and previews the Markdown output. The bridge endpoint `/test-fetch` applies the same pre-flight rules as `web_fetch` (http/https only, credentials rejected with 400) and reports `via`, HTTP status, character count, duration, truncation, and a 1,200-character preview; successful fetches also warm the research cache.

### Standalone main workspace panel

`client.js` registers two additional slots alongside the settings UI:

- `main` (`key: "dsh-easysearch"`) — the full workspace with **Settings / Engines / Diagnostics & Fetch / Activity & Cache** tabs;
- `sidebar.panellist` (`id: "dsh-easysearch"`, order 60) — the left-sidebar entry, gated by `showSidebarEntry`.

Run `/easy-search` (or click the sidebar entry) to open it. The settings section, icon, plugin bundle form, and plugin row summary remain available.

### Search cache, update check, and activity filters

- **In-process LRU search cache** — identical `web_search` / `advanced_search` queries within `cacheTtlSec` reuse the previous normalized result instead of spawning a child process. The cache is capped at 50 entries, returns defensive clones, and can be cleared from **Settings → Easy WebSearch**, where the button also reports `size / maxEntries` and hits.
- **Version update check** — the settings header shows the installed version and a **Check updates** button that compares the npm `latest` tag against the running build with SemVer ordering and links to the GitHub release when a newer version exists.
- **Activity panel filters** — the right-sidebar Activity tab filters in-flight and historical runs by `all`, `search`, `fetch`, or `research`, flags cache hits, and shows total runs, cache hits, and average duration.

---

## Plugin Marketplace / Discover Index

This repository publishes a DSH **Format 1** plugin index at `market-index.json`. To add this plugin source to DSH's **Custom Plugin Indexes** (Discover), paste the raw index URL:

```text
https://raw.githubusercontent.com/xinghe-labs/dsh-easysearch/main/market-index.json
```

The index declares the `search` category, bilingual titles/descriptions, and exact SemVer release entries with integer Unix publish timestamps. Validate it locally with `npm run verify:pkg`.

---

## Community

This project recognizes and supports the open-source sharing spirit of the [LINUX DO](https://linux.do/) community. Feedback, bug reports, and contributions are welcome via GitHub Issues or on [LINUX DO](https://linux.do/).

## License

MIT
