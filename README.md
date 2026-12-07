# dsh-easysearch

English | [简体中文](README.zh-CN.md)

**Native [DeepSeek Harness (DSH)](https://github.com/deepseek-ai/deepseek-harness) plugin powered by [easy-websearch](https://github.com/xinghe-labs/easy-websearch) — zero-key multi-engine RRF web search, 5-step code-preserving web fetch, and multi-round `deep_research`.**

- **Native `ctx.web` integration**: registers `easy-websearch` as both a **Search Provider** and a **Fetch Provider** on `@deepseek-ai/dsh-web` — DSH's built-in `web_search` and `web_fetch` tools work immediately with native UI cards, permissions, and `AbortSignal` cancellation.
- **Zero API keys required**: 9 keyless general search engines out of the box (`ddg`, `bing`, `baidu`, `sogouweb`, `so360`, `mwmbl`, `degoog`, `examcp`, `parallelmcp`) + 15 intent-routed verticals (GitHub, DeepWiki, Context7, arXiv, Crossref/DOI, OpenAlex, Wikipedia, Stack Exchange, HN, HuggingFace, Juejin, CSDN, Bing News) + 74 engines total with optional keys or self-hosted SearXNG.
- **Code-preserving page reader**: 5-step fallback chain (`direct` → Exa MCP → Parallel MCP → Firecrawl → `r.jina.ai`), preserves `<pre><code>` blocks and tables with SSRF protection.
- **Optional `deep_research` tool**: multi-round sub-query decomposition, 6h page cache, and cross-hit corroboration registered on `ctx.tools` (live-toggleable in DSH settings; the volatile flag takes effect on the next turn without a restart).
- **Native Visual Settings UI & Observability**:
  - **Settings → Easy WebSearch** and **Plugins → Easy WebSearch** edit all 9 plugin options and switch providers live, with EN/ZH copy, validation, per-field reset, and save/discard/revert controls.
  - **DSH Credentials Center** integration for optional API keys (never echoed to the browser; priority: Credentials Center → Environment).
  - **Engine Health Doctor & Live Search Test** (clearly distinguishes direct engine hits from fallbacks).
  - **Slash commands** (`/easy-search-engine`, `/easy-search`) and a **Right-Sidebar live Activity tab** (on DSH `0.2.2-rc.1+`).
- **Non-invasive adoption & safe recovery**: adopts `web.searchProvider` / `fetchProvider` at runtime only when still at DSH factory defaults (yielding to other third-party search plugins), leaves no dangling static `web` patch, and ships a standalone `npx dsh-easysearch-restore` CLI.
- **Pure ESM, zero build step**: depends only on `easy-websearch` (which itself has zero dependencies).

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

### Option 2: DSH Web / Desktop UI

Open **Plugins → Add plugin**, paste `dsh-easysearch` or `github:xinghe-labs/dsh-easysearch` (or a local checkout directory), and click install.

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

- **Settings → Easy WebSearch** — standalone bilingual settings page, DSH Credentials Center API key management, Doctor diagnostics, and Live Search Test.
- **Plugins → Easy WebSearch** — compact configuration form and row summary inside the Plugins manager.
- **Slash commands** — `/easy-search-engine` (quick preset/fast-mode picker) and `/easy-search`.
- **Right-sidebar Activity tab** — live in-flight and recent search/fetch/research activity stream.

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

All 9 options are live-editable from the Visual Settings UI:

- **Settings → Easy WebSearch** (standalone page), or
- **Plugins → Easy WebSearch** (compact bundle form).

The page validates inputs inline, marks overridden fields with a **Reset** action, and provides **Save**, **Discard**, and **Reset to defaults**. Saving writes only the changed fields through `ctx.configForms` for the `dsh-easysearch` and `web` namespaces — no restart is required. Switching `searchProvider` / `fetchProvider` takes effect immediately for the next `web_search` / `web_fetch` call.

For declarative, CLI, or TUI profiles, the same options remain available in your profile's `cordis.patch.yml` (or the file passed with `--patch`):

| Field | Default | Description |
| --- | --- | --- |
| `defaultLang` | `"auto"` | Default language/region boost (`"auto"`, `"zh"`, `"en"`) |
| `fast` | `false` | Smaller engine pool and shorter timeout for quick lookups |
| `direct` | `false` | Bypass `HTTP(S)_PROXY` for all search and fetch requests |
| `maxPerDomain` | `3` | Max results per domain in the head of fused results (`0` = unlimited) |
| `timeoutSec` | `12` | Per-engine timeout in seconds (`2`–`60`) |
| `maxFetchChars` | `20000` | Maximum characters returned by `web_fetch` (`500`–`100000`) |
| `enableDeepResearch` | `true` | Register the multi-round `deep_research` tool on `ctx.tools`; toggling is live and applies on the next turn |
| `engines` | `""` | Optional comma-separated engine allowlist (blank = auto routing) |
| `searxngBaseUrl` | `""` | Optional self-hosted SearXNG URL (e.g. `http://localhost:8080`) |

Optional engine API keys (`BRAVE_API_KEY`, `TAVILY_API_KEY`, `SERPER_API_KEY`, `EXA_API_KEY`, `FIRECRAWL_API_KEY`, `BOCHA_API_KEY`, `METASO_API_KEY`, etc.) are automatically picked up from the DSH host environment when set. See [easy-websearch providers](https://github.com/xinghe-labs/easy-websearch/blob/main/references/providers.md) for all 74 engines.

---

## Community

This project recognizes and supports the open-source sharing spirit of the [LINUX DO](https://linux.do/) community. Feedback, bug reports, and contributions are welcome via GitHub Issues or on [LINUX DO](https://linux.do/).

## License

MIT
