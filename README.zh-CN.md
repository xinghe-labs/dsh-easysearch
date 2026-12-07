# dsh-easysearch（中文说明）

[English](README.md) | 简体中文

**基于 [easy-websearch](https://github.com/xinghe-labs/easy-websearch) 构建的 [DeepSeek Harness (DSH)](https://github.com/deepseek-ai/deepseek-harness) 原生插件 —— 零 Key 多引擎 RRF 网页搜索、保留代码块的五级网页抓取与多轮深度调研工具 `deep_research`。**

- **原生接入 `ctx.web`**：直接向 `@deepseek-ai/dsh-web` 注册 `easy-websearch` 搜索与抓取提供方，DSH 内置的 `web_search` / `web_fetch` 工具、前端结果卡片、权限策略与 `AbortSignal` 取消信号全部原生生效。
- **零 Key 开箱即用**：默认自带 9 个免 Key 通用引擎（DuckDuckGo / Bing / 百度 / 搜狗 / 360 / Mwmbl / Degoog / Exa MCP / Parallel MCP）+ 15 个按意图自动唤醒的垂直源（GitHub / DeepWiki / Context7 / arXiv / Crossref / OpenAlex / 维基 / 掘金 / CSDN 等）；支持可选 Key 与自建 SearXNG，共 74 引擎可扩展。
- **代码友好的网页阅读**：五级回退链（直连 HTML→Markdown → Exa MCP → Parallel MCP → Firecrawl → `r.jina.ai`），保留 `<pre><code>` 围栏缩进与表格，带 SSRF 防护。
- **可选 `deep_research` 工具**：向 `ctx.tools` 注册多轮拆解、6 小时页面缓存与交叉印证调研工具；可在可视化设置中实时开关，下一轮对话即生效，无需重启。
- **原生可视化设置界面**：**Settings（设置）→ Easy WebSearch** 与 **Plugins（插件）→ Easy WebSearch** 可实时编辑全部 9 个插件选项并切换提供方，内置中英文文案、输入校验、逐字段重置与保存/放弃/恢复默认操作；纯 ESM 免构建。
- **纯 ESM 免构建**：只依赖 `easy-websearch`（0 传递依赖），安装即用。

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

### 方式 2：DSH Web / Desktop 界面安装

打开 **Plugins（插件）→ Add plugin（添加插件）**，填入 `dsh-easysearch` 或 `github:xinghe-labs/dsh-easysearch`（或本地克隆路径）即可安装。

### 方式 3：本地开发测试

```bash
git clone https://github.com/xinghe-labs/dsh-easysearch
cd dsh-easysearch
npm install
npm test
```

---

## 安装后会发生什么

`cordis.patch.yml` 会挂载 `dsh-easysearch`，并将 `@deepseek-ai/dsh-web` 的默认 `searchProvider` 和 `fetchProvider` 指向 `easy-websearch`，实现零配置开箱即用。

安装后插件会提供两个原生界面：

- **Settings（设置）→ Easy WebSearch**：独立的中英文可视化设置页。
- **Plugins（插件）→ Easy WebSearch**：插件管理器中内嵌的紧凑配置表单。

两个界面都可实时编辑全部 9 个插件选项，并在 `easy-websearch`、DeepSeek 官方提供方与内置 `http` 抓取器之间切换 `web.searchProvider` / `web.fetchProvider`。设置通过 `ctx.configForms` 写入，保存后无需重启 DSH；`enableDeepResearch` 由工具的 step-time `when` 谓词实时读取，同样下一轮对话即生效。

如需切回 DeepSeek 官方搜索或内置 `http` 抓取器，可以：

- 打开 **Settings（设置）→ Easy WebSearch**（或 **Plugins（插件）→ Easy WebSearch**），点击 **Restore DSH defaults（恢复 DSH 默认）**；
- 或在 **Plugins（插件）** 中停用/移除 `dsh-easysearch`（会还原 DSH 原有提供方并移除 `deep_research` 工具）。

对于声明式或 CLI/TUI profile，`cordis.patch.yml` 与 `--patch` 仍然完全受支持。

---

## 可视化设置项

全部 9 个选项都可以在可视化设置界面中实时修改：

- **Settings（设置）→ Easy WebSearch**（独立设置页），或
- **Plugins（插件）→ Easy WebSearch**（紧凑的插件配置表单）。

页面提供逐字段内联校验、**已覆盖**标记与 **重置** 操作，以及 **保存**、**放弃修改**、**恢复默认值** 操作栏。保存时只通过 `ctx.configForms` 向 `dsh-easysearch` 与 `web` 命名空间写入发生变化的字段，无需重启 DSH；切换 `searchProvider` / `fetchProvider` 后，下一次 `web_search` / `web_fetch` 调用立即生效。

对于声明式、CLI 或 TUI profile，同一组选项仍可在所用 profile 的 `cordis.patch.yml`（或 `--patch` 指定的补丁文件）中配置：

| 字段 | 默认值 | 说明 |
| --- | --- | --- |
| `defaultLang` | `"auto"` | 默认语言/区域增强（`"auto"` / `"zh"` / `"en"`） |
| `fast` | `false` | 极速模式（缩小引擎池并缩短超时） |
| `direct` | `false` | 跳过 `HTTP(S)_PROXY`，所有请求直连 |
| `maxPerDomain` | `3` | 融合结果头部单域名最多条数（`0` 表示不限制） |
| `timeoutSec` | `12` | 单引擎超时时间，单位秒（`2`–`60`） |
| `maxFetchChars` | `20000` | `web_fetch` 单页最大返回字符数（`500`–`100000`） |
| `enableDeepResearch` | `true` | 是否向 `ctx.tools` 注册 `deep_research` 深度调研工具；开关实时生效，下一轮对话即应用 |
| `engines` | `""` | 可选引擎白名单（逗号分隔，留空自动路由） |
| `searxngBaseUrl` | `""` | 可选自建 SearXNG 地址（如 `http://localhost:8080`） |

环境变量中已配置的可选 Key（`BRAVE_API_KEY`、`TAVILY_API_KEY`、`SERPER_API_KEY`、`BOCHA_API_KEY`、`METASO_API_KEY` 等）会自动被搜索池识别使用。完整 74 引擎列表见 [easy-websearch 引擎清单](https://github.com/xinghe-labs/easy-websearch/blob/main/references/providers.md)。

---

## 社区致谢

本项目认可并支持 [LINUX DO](https://linux.do/) 社区的开源分享精神，感谢社区提供的技术交流与项目展示平台。欢迎在 GitHub Issues 或 [LINUX DO](https://linux.do/) 交流使用体验与改进建议。

## 许可证

MIT
