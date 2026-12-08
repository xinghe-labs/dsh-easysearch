# dsh-easysearch（中文说明）

[English](README.md) | 简体中文

**基于 [easy-websearch](https://github.com/xinghe-labs/easy-websearch) 构建的 [DeepSeek Harness (DSH)](https://github.com/deepseek-ai/deepseek-harness) 原生插件 —— 零 Key 多引擎 RRF 网页搜索、保留代码块的五级网页抓取、带过滤的 `advanced_search`、垂直 `domain_search`、持久化 `search_cache` 与多轮深度调研工具 `deep_research`。**

- **原生接入 `ctx.web`**：直接向 `@deepseek-ai/dsh-web` 注册 `easy-websearch` 搜索与抓取提供方，DSH 内置的 `web_search` / `web_fetch` 工具、前端结果卡片、权限策略与 `AbortSignal` 取消信号全部原生生效。
- **零 Key 开箱即用**：默认自带 9 个免 Key 通用引擎（DuckDuckGo / Bing / 百度 / 搜狗 / 360 / Mwmbl / Degoog / Exa MCP / Parallel MCP）+ 15 个按意图自动唤醒的垂直源（GitHub / DeepWiki / Context7 / arXiv / Crossref / OpenAlex / 维基 / 掘金 / CSDN 等）；支持可选 Key 与自建 SearXNG，共 74 引擎可扩展。
- **代码友好的网页阅读**：五级回退链（直连 HTML→Markdown → Exa MCP → Parallel MCP → Firecrawl → `r.jina.ai`），保留 `<pre><code>` 围栏缩进与表格，带 SSRF 防护。
- **可选 `deep_research` 工具**：向 `ctx.tools` 注册多轮拆解、6 小时页面缓存与交叉印证调研工具；可在可视化设置中实时开关，下一轮对话即生效，无需重启。
- **可选 `advanced_search` 工具**：支持时间窗口（`since`）、域名白/黑名单（`site` / `exclude_site`）与垂直源定向（`github`、`deepwiki`、`context7`、`arxiv`、`openalex`、`juejin`、`wikipedia` 等），输出包裹在 `<untrusted-web-content>` 边界内；通过 `enableAdvancedSearch` 实时开关。
- **可选 `domain_search` 工具**：一次调用直接路由到精选引擎族 —— `code`、`docs`、`academic`、`news`、`cn_dev`、`ai_ml`、`qa` —— 跳过通用排序；通过 `enableDomainSearch` 实时开关。
- **持久化本地研究缓存 + `search_cache` 工具**：`web_fetch` / `deep_research`（以及实测抓取）读过的页面会落在 DSH 缓存目录，做 Unicode 清洗与 TTL 修剪；`search_cache` 零网络从该缓存应答，诊断页支持直接浏览缓存列表、行内 Markdown 预览、关键词检索、单条删除与一键清空。
- **原生可视化设置与可观测性**：
  - **Settings（设置）→ Easy WebSearch**、**Plugins（插件）→ Easy WebSearch** 与**独立主工作区面板**（左侧栏入口 + `/easy-search`）支持深浅色双主题，内置**一键场景预设**（均衡自动 / 中文科研 / 英文开发 / 极速直连）、跨 Tab 保留未保存草稿、中英文文案、内联校验与逐字段重置。
  - **可视化引擎矩阵与冷却管理器**：74 个引擎按层级（`always` / `vertical` / `keyed` / `self-hosted` / `opt-in`）分组，实时联动 `searxngBaseUrl` 配置、凭据状态、`--since` 能力与逐引擎冷却标记，可一键**清除冷却**或**清除全部冷却**。
  - **可选本机 Chrome/Edge/Chromium/Brave 无头渲染兜底**：覆盖 Windows / macOS / Linux（支持容器环境 `--no-sandbox`），按需开启 `enableBrowserFetch` + 显式 `browserPath`，带 SSRF 防护与 `slimHtml` 正文提取。
  - 接入 **DSH 凭据中心**：安全保存/清除可选引擎 API Key（永不回传明文；优先级：凭据中心 → 环境变量）。
  - 内置 **Doctor 引擎体检、实时抓取实测、一键导出脱敏诊断包、进程内 LRU 搜索缓存与 SemVer 版本更新检查**：明确区分指定引擎直连命中与回退成功；一键导出脱敏 JSON 便于排查代理与网络问题。
  - 提供 **Slash 快捷命令**（`/easy-search-engine`、`/easy-search`）、双语动态 `systemPrompt`（`promptLang`）与 **持久化右侧栏实时搜索活动面板**（DSH `0.2.2-rc.1+`），自动跟随当前对话会话、实时展示 `deep_research` / 浏览器兜底阶段进度条、活动记录自动落盘不丢、支持会话筛选与一键回切、失败引擎徽章、一键**重跑**、自适应可见性轮询、引擎成功率/平均耗时排行榜与缓存命中标记。
- **非侵入式接管与安全恢复**：仅当 `web` 仍为 DSH 出厂默认时运行时自动接管（不覆写其他第三方搜索插件，不留静态 `web` 悬空补丁），并内置独立恢复命令 `npx dsh-easysearch-restore`。
- **纯 ESM 模块化源码，运行时免构建**：只依赖 `easy-websearch`（0 传递依赖）；前端以模块化 `client-src/` 编写并经零依赖脚本确定性生成单文件 `client.js`（`npm run build:client` / `npm run check:client`），安装即用。

---

## 实机界面预览（浅色 & 深色主题）

| 独立工作区（浅色） | 独立工作区（深色） |
| --- | --- |
| ![Workspace Light](https://raw.githubusercontent.com/xinghe-labs/dsh-easysearch/main/docs/screenshots/workspace-light.png) | ![Workspace Dark](https://raw.githubusercontent.com/xinghe-labs/dsh-easysearch/main/docs/screenshots/workspace-dark.png) |

| 74 引擎矩阵（浅色） | 74 引擎矩阵（深色） |
| --- | --- |
| ![Engine Matrix Light](https://raw.githubusercontent.com/xinghe-labs/dsh-easysearch/main/docs/screenshots/engine-matrix-light.png) | ![Engine Matrix Dark](https://raw.githubusercontent.com/xinghe-labs/dsh-easysearch/main/docs/screenshots/engine-matrix-dark.png) |

| 设置页弹窗（浅色） | 设置页弹窗（深色） |
| --- | --- |
| ![Settings Light](https://raw.githubusercontent.com/xinghe-labs/dsh-easysearch/main/docs/screenshots/settings-light.png) | ![Settings Dark](https://raw.githubusercontent.com/xinghe-labs/dsh-easysearch/main/docs/screenshots/settings-dark.png) |

---

## 安装方式

### 方式 1：DSH CLI 一键安装

```bash
# 从 npm 安装（推荐）
dsh plugin --profile web add dsh-easysearch

# 或直接从 GitHub 安装
dsh plugin --profile web add github:xinghe-labs/dsh-easysearch
```

把 `web` 换成你实际使用的 profile 名（如 `tui`）。

### 方式 2：DSH Web / Desktop 界面（或订阅自定义插件市场索引）

打开 **Plugins（插件）→ Add plugin（添加插件）**，填入 `dsh-easysearch` 或 `github:xinghe-labs/dsh-easysearch`（或本地克隆路径）即可安装。

也可以在 **DSH → Plugins（插件）→ 自定义插件索引（Custom Plugin Index）** 直接订阅官方 Format 1 索引源：

```text
https://raw.githubusercontent.com/xinghe-labs/dsh-easysearch/main/market-index.json
```

### 方式 3：本地开发测试

```bash
git clone https://github.com/xinghe-labs/dsh-easysearch
cd dsh-easysearch
npm install
npm test
```

---

## 安装后会发生什么

`cordis.patch.yml` 仅挂载 `dsh-easysearch`，不静态覆盖 `web` 配置。插件启动时会检测 `@deepseek-ai/dsh-web`：仅在仍处于 DSH 出厂默认且未显式覆盖时自动接管 `searchProvider` / `fetchProvider`，若已选择其他第三方搜索插件则礼让并告警。

安装后插件提供以下原生能力入口：

- **Settings（设置）→ Easy WebSearch**：独立中英文可视化设置页，含引擎矩阵、实时抓取实测、本地研究缓存、DSH 凭据中心 API Key 管理、Doctor 体检与实时搜索实测。
- **主工作区面板 + 左侧栏入口**：完整的 Easy WebSearch 工作区（`main` + `sidebar.panellist` 插槽），含 **设置 / 引擎 / 诊断与实测 / 活动与缓存** 四个标签页；可从左侧栏或 `/easy-search` 打开。
- **Plugins（插件）→ Easy WebSearch**：插件管理器内嵌紧凑配置表单与行级状态摘要。
- **Slash 快捷命令**：`/easy-search-engine`（快捷切换引擎预设/极速模式）与 `/easy-search`（打开主工作区面板）。
- **右侧栏实时活动面板**：追踪当前会话进行中与历史搜索、抓取和深度调研记录，可按类型筛选并显示缓存命中与汇总统计。
- **进程内 LRU 搜索缓存**：在 `cacheTtlSec` 窗口内重复相同搜索时直接复用结果，跳过子进程与网络往返。
- **持久化研究缓存**：`web_fetch` / `deep_research` 读过的页面落盘索引（7 天 TTL，200 条上限），可经 `search_cache` 搜索。

如需切回 DeepSeek 官方搜索或内置 `http` 抓取器，可以：

- 打开 **Settings（设置）→ Easy WebSearch**（或 **Plugins（插件）→ Easy WebSearch**），点击 **恢复 DSH 默认**；
- 或在 **Plugins（插件）** 中停用/移除 `dsh-easysearch`；如需清理已落盘的 `easy-websearch` 提供方覆写，可运行独立恢复命令：

```bash
npx dsh-easysearch-restore --dry-run
npx dsh-easysearch-restore
```

对于声明式或 CLI/TUI profile，`cordis.patch.yml` 与 `--patch` 仍然完全受支持。

---

## 可视化设置项

全部 20 个选项都可以在可视化设置界面中实时修改：

- **Settings（设置）→ Easy WebSearch**（独立设置页），或
- **Plugins（插件）→ Easy WebSearch**（紧凑的插件配置表单），或
- **主工作区面板**（`/easy-search` 或左侧栏入口）。

页面提供逐字段内联校验、**已覆盖**标记与 **重置** 操作，以及 **保存**、**放弃修改**、**恢复默认值** 操作栏。保存时只通过 `ctx.configForms` 向 `dsh-easysearch` 与 `web` 命名空间写入发生变化的字段，无需重启 DSH；切换 `searchProvider` / `fetchProvider` 后，下一次 `web_search` / `web_fetch` 调用立即生效。

对于声明式、CLI 或 TUI profile，同一组选项仍可在所用 profile 的 `cordis.patch.yml`（或 `--patch` 指定的补丁文件）中配置：

| 字段 | 默认值 | 说明 |
| --- | --- | --- |
| `defaultLang` | `"auto"` | 默认语言/区域增强（`"auto"` / `"zh"` / `"en"`） |
| `promptLang` | `"auto"` | 动态 `systemPrompt` 语言（`"auto"` 跟随 `defaultLang` / `"zh"` / `"en"`） |
| `fast` | `false` | 极速模式（缩小引擎池并缩短超时） |
| `direct` | `false` | 跳过 `HTTP(S)_PROXY`，所有请求直连 |
| `maxPerDomain` | `3` | 融合结果头部单域名最多条数（`0` 表示不限制） |
| `timeoutSec` | `12` | 单引擎超时时间，单位秒（`2`–`60`） |
| `maxFetchChars` | `20000` | `web_fetch` 单页最大返回字符数（`500`–`100000`） |
| `enableDeepResearch` | `true` | 是否向 `ctx.tools` 注册 `deep_research` 深度调研工具；开关实时生效，下一轮对话即应用 |
| `enableAdvancedSearch` | `true` | 是否向 `ctx.tools` 注册带过滤的 `advanced_search` 工具（`since` / `site` / `exclude_site` / 垂直源）；开关实时生效 |
| `enableDomainSearch` | `true` | 是否向 `ctx.tools` 注册精选 `domain_search` 工具（`code` / `docs` / `academic` / `news` / `cn_dev` / `ai_ml` / `qa`）；开关实时生效 |
| `enableCacheSearch` | `true` | 是否向 `ctx.tools` 注册基于持久化研究缓存的离线 `search_cache` 工具；开关实时生效 |
| `showSidebarEntry` | `true` | 是否在 DSH Web 左侧栏（`sidebar.panellist`）显示 Easy WebSearch 入口；`main` 主工作区面板始终可用 |
| `enableSlashCommands` | `true` | 是否在命令面板注册 `/easy-search-engine` 与 `/easy-search` |
| `engines` | `""` | 可选引擎白名单（逗号分隔，留空自动路由） |
| `excludeSites` | `""` | 可选全局排除域名（逗号分隔，如 `csdn.net,baijiahao.baidu.com`） |
| `proxyUrl` | `""` | 可选子进程搜索/抓取 HTTP(S) 代理地址（如 `http://127.0.0.1:7890`）；`direct` 开启时忽略 |
| `cacheTtlSec` | `60` | 进程内 LRU 搜索缓存 TTL，单位秒（`0` 关闭缓存，最大 `300`） |
| `searxngBaseUrl` | `""` | 可选自建 SearXNG 地址（如 `http://localhost:8080`） |
| `enableBrowserFetch` | `false` | 可选本机 Chrome/Edge 无头渲染兜底（主抓取失败或返回 `<120` 字符 SPA 空壳时启用） |
| `browserPath` | `""` | 可选显式 Chrome/Edge 可执行文件路径（指定路径不存在时显式跳过，不静默回退） |

环境变量中已配置的可选 Key（`BRAVE_API_KEY`、`TAVILY_API_KEY`、`SERPER_API_KEY`、`EXA_API_KEY`、`FIRECRAWL_API_KEY`、`BOCHA_API_KEY`、`METASO_API_KEY` 等）会自动被搜索池识别使用。完整 74 引擎列表见 [easy-websearch 引擎清单](https://github.com/xinghe-labs/easy-websearch/blob/main/references/providers.md)。

### `advanced_search` 工具

当 `enableAdvancedSearch` 开启（默认）时，插件会在 `ctx.tools` 上同时注册 `advanced_search` 与 `deep_research`。适合以下场景：

- `since` —— 时间窗口（`day`、`week`、`month`、`year`、`7d`、`30d` 或 `YYYY-MM-DD`）。
- `site` / `exclude_site` —— 逗号分隔的域名白名单/黑名单；`exclude_site` 会与全局 `excludeSites` 合并去重。
- `engines` —— 逗号分隔的引擎或意图垂直源（`github`、`deepwiki`、`context7`、`arxiv`、`openalex`、`juejin`、`wikipedia` 等）。
- `lang`、`fast` 与 `max_results`（`1`–`30`）。

返回内容包裹在 `<untrusted-web-content>` 边界内，网页文本始终按数据处理，不作为指令执行。

### `domain_search` 工具

当 `enableDomainSearch` 开启（默认）时，`domain_search` 接收 `category` 与 `query`，直接路由到一个精选引擎族，跳过通用排序：

| 分类 | 引擎 |
| --- | --- |
| `code` | `github`、`gitee`、`deepwiki` |
| `docs` | `context7`、`deepwiki`、`stackexchange`、`wikipedia` |
| `academic` | `arxiv`、`openalex`、`crossref`、`semanticscholar`、`pubmed` |
| `news` | `bingnews`、`ddg`、`bing` |
| `cn_dev` | `juejin`、`csdn`、`baidu`、`sogouweb` |
| `ai_ml` | `huggingface`、`arxiv`、`github`、`hn` |
| `qa` | `stackexchange`、`hn`、`wikipedia` |

支持 `max_results`（1–20，默认 8）、`since` 与 `lang`；全局 `excludeSites` 始终生效，结果包裹在 `<untrusted-web-content>` 内。

### 持久化本地研究缓存与 `search_cache`

插件在 `<DSH_HOME>/cache/dsh-easysearch/pages.json` 维护一个小型落盘页面库（7 天 TTL，200 条上限，单页 24k 字符）：

- `web_fetch`、`deep_research` 的摘录与**实时抓取实测**会自动 upsert 读到的内容；写入失败绝不影响主调用。
- `search_cache`（由 `enableCacheSearch` 实时开关）用 `query` / `domain` / `limit` 从该库应答，**零网络请求**，摘录带 untrusted 边界 —— 适合在重新抓取已知页面前先查一次。
- 设置页显示页面数与体积，可搜索缓存并一键清空；桥接层提供 `/research-cache` 与 `/research-cache-clear`。

### 可视化引擎矩阵与冷却管理器

**引擎**标签页按层级列出 easy-websearch 的全部引擎（含可选 Key 或 SearXNG 共 74 个）——`always`、`vertical`、`keyed`、`self-hosted`、`opt-in`——并展示：

- 实时就绪（`ready`）、凭据状态与 `--since` 能力；
- 冷却标记（剩余秒数、类型、脱敏原因）；
- 筛选（免 Key / 垂直 / 需 Key / 冷却中）与逐引擎白名单开关；
- 单引擎**清除冷却**与整库**清除全部冷却**。

冷却状态读写的是 easy-websearch CLI 同一份 `cooldowns.json`，因此矩阵与 `doctor` 的结论不会互相矛盾。

### 实时抓取实测

**诊断与实测**标签页通过当前配置的提供方真实抓取一个 URL 并预览 Markdown。桥接端点 `/test-fetch` 与 `web_fetch` 使用同一套预检规则（仅 http/https，带凭据 URL 返回 400），并返回 `via`、HTTP 状态、字符数、耗时、截断标记与 1,200 字符预览；抓取成功也会预热研究缓存。

### 独立主工作区面板

`client.js` 在设置界面之外额外注册两个插槽：

- `main`（`key: "dsh-easysearch"`）——完整工作区，含**设置 / 引擎 / 诊断与实测 / 活动与缓存**标签页；
- `sidebar.panellist`（`id: "dsh-easysearch"`，order 60）——左侧栏入口，由 `showSidebarEntry` 控制。

运行 `/easy-search`（或点击左侧栏入口）即可打开。设置分区、图标、插件 bundle 表单与插件行摘要仍然可用。

### 搜索缓存、版本检查与活动筛选

- **进程内 LRU 搜索缓存**：在 `cacheTtlSec` 窗口内，相同的 `web_search` / `advanced_search` 查询直接复用上次的归一化结果，不再启动子进程。缓存上限 50 条，读取时返回防御性克隆；可在 **Settings（设置）→ Easy WebSearch** 中一键清空，并查看 `size / maxEntries` 与命中次数。
- **版本更新检查**：设置页顶部显示当前版本，并提供 **检查更新** 按钮；它按 SemVer 比较 npm `latest` 标签与当前构建，有新版本时给出 GitHub Release 链接。
- **活动面板筛选**：右侧栏 Activity 支持按 `全部` / `搜索` / `抓取` / `调研` 过滤进行中与历史记录，标记缓存命中，并显示总次数、缓存命中数与平均耗时。

---

## 插件市场 / Discover 索引

本仓库在 `market-index.json` 发布 DSH **Format 1** 插件索引。要把本插件源加入 DSH 的 **Custom Plugin Indexes**（Discover），粘贴以下 raw 索引地址：

```text
https://raw.githubusercontent.com/xinghe-labs/dsh-easysearch/main/market-index.json
```

索引声明了 `search` 分类、中英文标题/描述，以及带整数 Unix 发布时间戳的精确 SemVer 版本记录。可运行 `npm run verify:pkg` 在本地校验。

---

## 社区致谢

本项目认可并支持 [LINUX DO](https://linux.do/) 社区的开源分享精神，感谢社区提供的技术交流与项目展示平台。欢迎在 GitHub Issues 或 [LINUX DO](https://linux.do/) 交流使用体验与改进建议。

## 许可证

MIT
