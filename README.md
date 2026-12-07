# dsh-easysearch

English | [简体中文](README.zh-CN.md)

**Native [DeepSeek Harness (DSH)](https://github.com/deepseek-ai/deepseek-harness) plugin powered by [easy-websearch](https://github.com/xinghe-labs/easy-websearch) — zero-key multi-engine RRF web search, 5-step code-preserving web fetch, and multi-round `deep_research`.**

- **Native `ctx.web` integration**: registers `easy-websearch` as both a **Search Provider** and a **Fetch Provider** on `@deepseek-ai/dsh-web` — DSH's built-in `web_search` and `web_fetch` tools work immediately with native UI cards, permissions, and `AbortSignal` cancellation.
- **Zero API keys required**: 9 keyless general search engines out of the box (`ddg`, `bing`, `baidu`, `sogouweb`, `so360`, `mwmbl`, `degoog`, `examcp`, `parallelmcp`) + 15 intent-routed verticals (GitHub, DeepWiki, Context7, arXiv, Crossref/DOI, OpenAlex, Wikipedia, Stack Exchange, HN, HuggingFace, Juejin, CSDN, Bing News) + 74 engines total with optional keys or self-hosted SearXNG.
- **Code-preserving page reader**: 5-step fallback chain (`direct` → Exa MCP → Parallel MCP → Firecrawl → `r.jina.ai`), preserves `<pre><code>` blocks and tables with SSRF protection.
- **Optional `deep_research` tool**: multi-round sub-query decomposition, 6h page cache, and cross-hit corroboration registered on `ctx.tools` (toggleable in DSH Settings).
- **Pure ESM, zero build step**: depends only on `easy-websearch` (which itself has zero dependencies).

---

## Install

### Option 1: DSH CLI

```bash
# From npm (recommended)
dsh plugin add dsh-easysearch

# Or directly from GitHub
dsh plugin add github:xinghe-labs/dsh-easysearch
```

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

`cordis.patch.yml` mounts `dsh-easysearch` and selects `easy-websearch` as the default `searchProvider` and `fetchProvider` on `@deepseek-ai/dsh-web` so it works immediately with zero extra configuration.

- You can switch back to DeepSeek Official search or the built-in `http` fetcher anytime under **Settings → Web search and fetch**.
- Removing or disabling the bundle cleanly restores DSH's original providers and removes `deep_research`.

---

## Settings

All options are configurable in DSH's Plugin Settings UI (or in `cordis.patch.yml`):

| Field | Default | Description |
| --- | --- | --- |
| `defaultLang` | `"auto"` | Default language/region boost (`"auto"`, `"zh"`, `"en"`) |
| `fast` | `false` | Smaller engine pool and shorter timeout for quick lookups |
| `direct` | `false` | Bypass `HTTP(S)_PROXY` for all search and fetch requests |
| `maxPerDomain` | `3` | Max results per domain in the head of fused results (`0` = unlimited) |
| `timeoutSec` | `12` | Per-engine timeout in seconds (`2`–`60`) |
| `maxFetchChars` | `20000` | Maximum characters returned by `web_fetch` (`500`–`100000`) |
| `enableDeepResearch` | `true` | Register the multi-round `deep_research` tool on `ctx.tools` |
| `engines` | `""` | Optional comma-separated engine allowlist (blank = auto routing) |
| `searxngBaseUrl` | `""` | Optional self-hosted SearXNG URL (e.g. `http://localhost:8080`) |

Optional engine API keys (`BRAVE_API_KEY`, `TAVILY_API_KEY`, `SERPER_API_KEY`, `EXA_API_KEY`, `FIRECRAWL_API_KEY`, `BOCHA_API_KEY`, `METASO_API_KEY`, etc.) are automatically picked up from the DSH host environment when set. See [easy-websearch providers](https://github.com/xinghe-labs/easy-websearch/blob/main/references/providers.md) for all 74 engines.

---

## Community

This project recognizes and supports the open-source sharing spirit of the [LINUX DO](https://linux.do/) community. Feedback, bug reports, and contributions are welcome via GitHub Issues or on [LINUX DO](https://linux.do/).

## License

MIT
