# dsh-easysearch · 插件市场上架指南 / Marketplace Submission Guide

`dsh-easysearch`（UI 名称 **Easy WebSearch / 易搜**）是 DeepSeek Harness (DSH) 的原生插件：零密钥多引擎 RRF 联网搜索、保留代码结构的网页抓取、以及深度调研。本文档说明如何把它提交到四个 DSH 插件市场，并附带可直接粘贴的元数据与发帖模板。

- 仓库：<https://github.com/xinghe-labs/dsh-easysearch>
- 自建索引：<https://raw.githubusercontent.com/xinghe-labs/dsh-easysearch/main/market-index.json>
- npm 包名：`dsh-easysearch` · 最低宿主版本：DSH `>=0.2.0`

---

## 0. 上架前检查（Pre-flight）

```bash
node scripts/verify-package.mjs          # 包契约 + client-src 防漂移 + market-index.json 格式 1 + npm tarball
npm test                                 # 后端 + client-src 前端 + 浏览器沙箱/SPA 全量测试
node scripts/release-bump.mjs <version> --verify
python scripts/e2e-web.py --screenshots-dir artifacts/e2e --dark-mode
```

`verify-package.mjs` 必须全绿；它能提前捕获大部分市场方的格式驳回原因（SemVer 不合法、时间戳不是整数秒、`source.type` 缺失、tarball 泄漏 `tests/` 或 `market-index.json` 等）。

---

## 1. DSH 原生 Discover（自建索引 URL）

DSH 的插件市场支持自定义索引：用户填写一个索引 URL 即可看到你的插件，无需等待任何第三方审核。

| 字段 | 值 |
| --- | --- |
| 索引 URL | `https://raw.githubusercontent.com/xinghe-labs/dsh-easysearch/main/market-index.json` |
| 格式 | plugin market index **format 1** |
| 插件名 | `dsh-easysearch` |

**步骤**

1. 每次发版运行 `node scripts/release-bump.mjs <version>`，它会把 `plugins[0].versions` 幂等地前置新条目（`publishTimestamp` 为整数 Unix 秒，`engines.dsh`、`source.type: "npm"` 自动带好）。
2. `git add market-index.json package.json index.js src/bridge.js client.js package-lock.json && git commit -m "release: v<version>"`，推送后确认 raw URL 已刷新（CDN 缓存约 1–5 分钟）：
   ```bash
   curl -s https://raw.githubusercontent.com/xinghe-labs/dsh-easysearch/main/market-index.json \
     | node -e "let s='';process.stdin.on('data',d=>s+=d).on('end',()=>{const i=JSON.parse(s);console.log(i.plugins[0].versions.map(v=>v.version).join(', '))})"
   ```
3. 在 README 顶部固定展示该索引 URL，并在用户侧说明：DSH → Plugins → 自定义索引 / Custom Plugin Index → 粘贴 URL → 安装 `dsh-easysearch`。

**English**: Publish `market-index.json` at the URL above and ask users to add it as a Custom Plugin Index in DSH → Plugins. No third-party review is involved; the index is validated by DSH's own `parseMarketIndex`.

---

## 2. NanmiCoder/dsh-plugin-market

- 仓库：<https://github.com/NanmiCoder/dsh-plugin-market>
- 方式：Fork → 在插件条目中新增 `dsh-easysearch` → 提 PR。

**PR 标题**：`feat: add dsh-easysearch (zero-key multi-engine web search + code-preserving fetch)`

**PR 正文（可直接用）**

```markdown
## Plugin

- name: `dsh-easysearch`
- homepage: https://github.com/xinghe-labs/dsh-easysearch
- npm: https://www.npmjs.com/package/dsh-easysearch
- license: MIT
- engines.dsh: >=0.2.0
- index entry: https://raw.githubusercontent.com/xinghe-labs/dsh-easysearch/main/market-index.json

## What it does

Easy WebSearch registers `easy-websearch` as both a DSH **Search Provider** and **Fetch Provider**,
so the built-in `web_search` / `web_fetch` tools work with zero API keys:

- 9 keyless engines + 15 intent-routed verticals (74 engines total with optional keys / SearXNG)
- code-preserving page reader (`<pre><code>` + tables kept, SSRF-guarded, 5-step fallback)
- persistent local research cache exposed as `search_cache`
- optional `deep_research`, `advanced_search`, `domain_search` tools (live-toggled in settings)

## Verification

- [ ] `node scripts/verify-package.mjs` passes (markets index format, tarball contents)
- [ ] `node --test tests/plugin.test.mjs` passes
- [ ] `python scripts/e2e-web.py --dark-mode` passes (0 pageerrors, 0 console errors)
```

**检查清单**：确认对方仓库要求的字段名（`name` / `description` / `repository` / `keywords`）与其现有条目完全一致；若对方要求 README 徽章或分类标签（如 `category: search`），使用第 5 节的卡片元数据。

---

## 3. dshplugin-app/deepseek-harness-plugins（<https://dshplugin.app>）

- 方式：优先走站点的 **Submit a plugin** 表单；没有表单时改用 GitHub Issue / PR 模板。

**提交字段**

| 字段 | 值 |
| --- | --- |
| Plugin name | `dsh-easysearch` |
| Display name | Easy WebSearch / 易搜 |
| Package / install | `dsh plugin --profile web add dsh-easysearch` |
| Repository | `https://github.com/xinghe-labs/dsh-easysearch` |
| Homepage | `https://github.com/xinghe-labs/dsh-easysearch#readme` |
| Icon | `https://raw.githubusercontent.com/xinghe-labs/dsh-easysearch/main/icon.svg` |
| Category | `search` |
| Tags | `search, web-search, web-fetch, deep-research, zero-key, easy-websearch` |
| License | MIT |
| Min DSH | `>=0.2.0` |
| Index URL | `https://raw.githubusercontent.com/xinghe-labs/dsh-easysearch/main/market-index.json` |

**Issue / PR 正文**

```markdown
### Plugin submission: dsh-easysearch

**Summary**: Zero-key multi-engine RRF web search, code-preserving web fetch, and deep research
for DeepSeek Harness. Registers `easy-websearch` as a native Search + Fetch provider on `@deepseek-ai/dsh-web`.

**Install**: `dsh plugin --profile web add dsh-easysearch`

**Repo**: https://github.com/xinghe-labs/dsh-easysearch
**Index**: https://raw.githubusercontent.com/xinghe-labs/dsh-easysearch/main/market-index.json
**Icon**: https://raw.githubusercontent.com/xinghe-labs/dsh-easysearch/main/icon.svg

**Highlights**
- 9 keyless engines / 15 verticals / 74 engines total (optional keys or self-hosted SearXNG)
- 5-step code-preserving fetch chain, SSRF-guarded, tables and `<pre><code>` preserved
- Settings → Easy WebSearch, Plugins bundle form, standalone workspace panel, slash commands
- Optional tools: `deep_research`, `advanced_search`, `domain_search`, `search_cache`
- Bridges are POST-only, loopback-Host-checked, session-admission gated, and never echo secrets

**Checklist**
- [x] `node scripts/verify-package.mjs` green
- [x] `node --test tests/plugin.test.mjs` green
- [x] Playwright E2E (light + dark) green, zero console errors
- [x] MIT licensed, no required credentials
```

---

## 4. DshMarketPlace/awesome-dsh-plugin（<https://dshmarketplace.dev>）

awesome 类仓库通常是一个 JSON/TS 列表 + 一段 Markdown 表格。**先看它当前的条目形态**，再二选一提交。

**JSON 条目（若仓库使用数据文件）**

```json
{
  "name": "dsh-easysearch",
  "displayName": "Easy WebSearch",
  "description": "Zero-key multi-engine RRF web search, code-preserving web fetch, and deep research for DeepSeek Harness.",
  "descriptionZh": "零密钥多引擎 RRF 联网搜索、保留代码结构的网页抓取与深度调研，原生集成 DeepSeek Harness。",
  "author": "xinghe-labs",
  "repository": "https://github.com/xinghe-labs/dsh-easysearch",
  "npm": "https://www.npmjs.com/package/dsh-easysearch",
  "icon": "https://raw.githubusercontent.com/xinghe-labs/dsh-easysearch/main/icon.svg",
  "category": "search",
  "tags": ["search", "web-search", "web-fetch", "deep-research", "zero-key"],
  "license": "MIT",
  "minDshVersion": ">=0.2.0",
  "install": "dsh plugin --profile web add dsh-easysearch",
  "marketIndex": "https://raw.githubusercontent.com/xinghe-labs/dsh-easysearch/main/market-index.json"
}
```

**Markdown 表格行（若仓库使用 README 列表）**

```markdown
| [Easy WebSearch](https://github.com/xinghe-labs/dsh-easysearch) | Zero-key multi-engine RRF search + code-preserving fetch + deep research | `dsh plugin --profile web add dsh-easysearch` | MIT |
```

**PR 标题**：`Add dsh-easysearch — zero-key multi-engine web search for DSH`

---

## 5. 可直接粘贴的插件卡片元数据

**market-index.json 片段（与仓库现有条目一致）**

```json
{
  "name": "dsh-easysearch",
  "title": { "en": "Easy WebSearch", "zh": "易搜 · 零密钥联网搜索" },
  "description": {
    "en": "Zero-key multi-engine RRF web search, code-preserving web fetch, and deep research for DeepSeek Harness.",
    "zh": "零密钥多引擎 RRF 联网搜索、保留代码结构的网页抓取与深度研究，原生集成 DeepSeek Harness。"
  },
  "icon": "https://raw.githubusercontent.com/xinghe-labs/dsh-easysearch/main/icon.svg",
  "author": "xinghe-labs",
  "homepage": "https://github.com/xinghe-labs/dsh-easysearch",
  "repository": { "url": "https://github.com/xinghe-labs/dsh-easysearch" },
  "metadata": {
    "category": "search",
    "keywords": ["search", "web-search", "web-fetch", "deep-research", "zero-key", "easy-websearch"]
  },
  "versions": [
    {
      "version": "0.1.8",
      "publishTimestamp": 1796694100,
      "engines": { "dsh": ">=0.2.0" },
      "source": { "type": "npm" }
    }
  ]
}
```

> `publishTimestamp` 必须是**整数 Unix 秒**；`versions` 建议按时间倒序，最新版在首位；同版本重复条目会导致校验失败（`release-bump.mjs` 已幂等处理）。

**短句宣传语（各平台字数限制通用）**

- EN: *Zero-key multi-engine web search + code-preserving fetch for DeepSeek Harness — install once, `web_search` and `web_fetch` just work.*
- 中文：*一条命令给 DSH 装上零密钥联网能力：多引擎 RRF 搜索、保留代码块的网页抓取、深度调研，内置可视设置页。*

---

## 6. 发帖模板

### 6.1 LINUX DO 发布帖

````markdown
# [开源] dsh-easysearch — 给 DeepSeek Harness 装上零密钥联网搜索（多引擎 RRF + 保代码块抓取）

## TL;DR

DSH 自带的 `web_search` / `web_fetch` 需要配置搜索供应商。**Easy WebSearch** 把
[easy-websearch](https://github.com/xinghe-labs/easy-websearch) 注册成 DSH 原生的
Search Provider + Fetch Provider，**不填任何 API Key** 就能联网。

```bash
dsh plugin --profile web add dsh-easysearch
# 重启 web profile 后：设置 → Easy WebSearch → 一键 "使用 Easy WebSearch"
```

或者添加自定义插件索引直接装：

```
https://raw.githubusercontent.com/xinghe-labs/dsh-easysearch/main/market-index.json
```

## 它做了什么

- **零密钥**：默认 9 个免密钥通用引擎（ddg / bing / baidu / sogouweb / so360 / mwmbl / degoog / examcp / parallelmcp），RRF 融合排序
- **意图路由垂类**：GitHub、DeepWiki、Context7、arXiv、Crossref、OpenAlex、Wikipedia、Stack Exchange、HN、HuggingFace、掘金、CSDN、Bing News，共 74 个引擎
- **保代码块抓取**：5 步降级链（直连 → Exa MCP → Parallel MCP → Firecrawl → r.jina.ai），保留 `<pre><code>` 与表格，带 SSRF 防护
- **内置调研能力**：`deep_research`、`advanced_search`（时间窗 / 站点白黑名单 / 垂类直达）、`domain_search`、`search_cache`
- **可视化设置**：设置页 + 插件页表单 + 独立工作区面板（引擎矩阵、健康体检、实测搜索、实测抓取、活动与缓存），中英双语
- **安全**：本地桥仅 POST、校验 loopback Host、走 DSH 会话准入，密钥永不回传浏览器

## 截图

<!-- 用脚本生成，避免手动截图失真 -->
`python scripts/e2e-web.py --screenshots-dir artifacts/e2e --dark-mode`

（在此贴 settings-light / workspace-light / engine-matrix-light / settings-dark 四张图）

## 安装与验证

```bash
node scripts/verify-package.mjs          # 包与索引校验
node --test tests/plugin.test.mjs        # 行为测试
python scripts/e2e-web.py --dark-mode    # 真实浏览器 E2E（0 pageerror / 0 console error）
```

## 已知边界

- 免密钥引擎会限流，偶尔需要重试或换引擎预设
- `deep_research` / `advanced_search` / `domain_search` 默认开启，可在设置页实时关闭
- 需要 DSH `>=0.2.0`；右栏 Activity 标签需要 `0.2.2-rc.1+`，老宿主会自动跳过

仓库：<https://github.com/xinghe-labs/dsh-easysearch> · License: MIT

欢迎反馈：引擎可用性、抓取失败的域名、以及你希望新增的垂类。
````

### 6.2 GitHub Discussions 发布帖（Releases / Show and tell）

````markdown
<!-- Title: dsh-easysearch v0.1.5 — zero-key web search & code-preserving fetch for DSH -->
## dsh-easysearch v0.1.5

Easy WebSearch brings zero-key multi-engine search to DeepSeek Harness. It registers
`easy-websearch` as a native **Search Provider** and **Fetch Provider**, so the built-in
`web_search` and `web_fetch` tools work immediately with native UI cards, permissions, and
`AbortSignal` cancellation.

### Install

```bash
dsh plugin --profile web add dsh-easysearch
# then: Settings → Easy WebSearch → "Use Easy WebSearch"
```

Custom plugin index:
`https://raw.githubusercontent.com/xinghe-labs/dsh-easysearch/main/market-index.json`

### Highlights

| Area | What you get |
| --- | --- |
| Search | 9 keyless engines, 15 intent-routed verticals, 74 engines total, RRF fusion |
| Fetch | 5-step code-preserving chain, SSRF-guarded, `<pre><code>` + tables intact |
| Tools | `deep_research`, `advanced_search`, `domain_search`, `search_cache` (live-toggleable) |
| UI | Settings page, Plugins bundle form, standalone workspace panel, slash commands |
| Safety | POST-only loopback bridge, session admission, secrets never echoed to the browser |

### Verification

- `node scripts/verify-package.mjs` — package contract, market index format, tarball hygiene
- `node --test tests/plugin.test.mjs` — plugin behaviour
- `python scripts/e2e-web.py --dark-mode` — Playwright + Chrome E2E, 0 pageerrors, 0 console errors

### Feedback

Report engine outages or fetch failures with the URL and the `via` value shown in the fetch
test card. Feature requests: open an issue with the `enhancement` label.

**Full changelog**: https://github.com/xinghe-labs/dsh-easysearch/compare/v0.1.3...v0.1.5
````

---

## 7. 发版后的收尾清单

- [ ] npm 已发布同版本（`npm view dsh-easysearch version` 与 `package.json` 一致）
- [ ] `market-index.json` 已推送且 raw URL 返回新版本
- [ ] GitHub Release 附上 `settings-light.png` 与 `engine-matrix-light.png`
- [ ] LINUX DO / Discussions 帖子里的版本号与索引 URL 已更新
- [ ] 四个市场的条目状态记录在仓库 issue 中，便于下次发版核对
