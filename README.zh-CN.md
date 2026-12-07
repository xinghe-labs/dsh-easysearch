# dsh-easysearch（中文说明）

[English](README.md) | 简体中文

**基于 [easy-websearch](https://github.com/xinghe-labs/easy-websearch) 构建的 [DeepSeek Harness (DSH)](https://github.com/deepseek-ai/deepseek-harness) 原生插件 —— 零 Key 多引擎 RRF 网页搜索、保留代码块的五级网页抓取与多轮深度调研工具 `deep_research`。**

- **原生接入 `ctx.web`**：直接向 `@deepseek-ai/dsh-web` 注册 `easy-websearch` 搜索与抓取提供方，DSH 内置的 `web_search` / `web_fetch` 工具、前端结果卡片、权限策略与 `AbortSignal` 取消信号全部原生生效。
- **零 Key 开箱即用**：默认自带 9 个免 Key 通用引擎（DuckDuckGo / Bing / 百度 / 搜狗 / 360 / Mwmbl / Degoog / Exa MCP / Parallel MCP）+ 15 个按意图自动唤醒的垂直源（GitHub / DeepWiki / Context7 / arXiv / Crossref / OpenAlex / 维基 / 掘金 / CSDN 等）；支持可选 Key 与自建 SearXNG，共 74 引擎可扩展。
- **代码友好的网页阅读**：五级回退链（直连 HTML→Markdown → Exa MCP → Parallel MCP → Firecrawl → `r.jina.ai`），保留 `<pre><code>` 围栏缩进与表格，带 SSRF 防护。
- **可选 `deep_research` 工具**：向 `ctx.tools` 注册多轮拆解、6 小时页面缓存与交叉印证调研工具；可在可视化设置中实时开关，下一轮对话即生效，无需重启。
- **原生可视化设置与可观测性**：
  - **Settings（设置）→ Easy WebSearch** 与 **Plugins（插件）→ Easy WebSearch** 实时编辑全部 9 个选项并切换提供方，支持中英文文案、内联校验与逐字段重置。
  - 接入 **DSH 凭据中心**：安全保存/清除可选引擎 API Key（永不回传明文；优先级：凭据中心 → 环境变量）。
  - 内置 **Doctor 引擎体检与实时搜索实测**（明确区分指定引擎直连命中与回退成功）。
  - 提供 **Slash 快捷命令**（`/easy-search-engine`、`/easy-search`）与 **右侧栏实时搜索活动面板**（DSH `0.2.2-rc.1+`）。
- **非侵入式接管与安全恢复**：仅当 `web` 仍为 DSH 出厂默认时运行时自动接管（不覆写其他第三方搜索插件，不留静态 `web` 悬空补丁），并内置独立恢复命令 `npx dsh-easysearch-restore`。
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

`cordis.patch.yml` 仅挂载 `dsh-easysearch`，不静态覆盖 `web` 配置。插件启动时会检测 `@deepseek-ai/dsh-web`：仅在仍处于 DSH 出厂默认且未显式覆盖时自动接管 `searchProvider` / `fetchProvider`，若已选择其他第三方搜索插件则礼让并告警。

安装后插件提供以下原生能力入口：

- **Settings（设置）→ Easy WebSearch**：独立中英文可视化设置页、DSH 凭据中心 API Key 管理、Doctor 体检与实时搜索实测。
- **Plugins（插件）→ Easy WebSearch**：插件管理器内嵌紧凑配置表单与行级状态摘要。
- **Slash 快捷命令**：`/easy-search-engine`（快捷切换引擎预设/极速模式）与 `/easy-search`。
- **右侧栏实时活动面板**：追踪当前会话进行中与历史搜索、抓取和深度调研记录。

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
