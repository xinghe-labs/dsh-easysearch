# dsh-easysearch（中文说明）

[English](README.md) | 简体中文

**基于 [easy-websearch](https://github.com/xinghe-labs/easy-websearch) 构建的 [DeepSeek Harness (DSH)](https://github.com/deepseek-ai/deepseek-harness) 原生插件 —— 零 Key 多引擎 RRF 网页搜索、保留代码块的五级网页抓取与多轮深度调研工具 `deep_research`。**

- **原生接入 `ctx.web`**：直接向 `@deepseek-ai/dsh-web` 注册 `easy-websearch` 搜索与抓取提供方，DSH 内置的 `web_search` / `web_fetch` 工具、前端结果卡片、权限策略与 `AbortSignal` 取消信号全部原生生效。
- **零 Key 开箱即用**：默认自带 9 个免 Key 通用引擎（DuckDuckGo / Bing / 百度 / 搜狗 / 360 / Mwmbl / Degoog / Exa MCP / Parallel MCP）+ 15 个按意图自动唤醒的垂直源（GitHub / DeepWiki / Context7 / arXiv / Crossref / OpenAlex / 维基 / 掘金 / CSDN 等）；支持可选 Key 与自建 SearXNG，共 74 引擎可扩展。
- **代码友好的网页阅读**：五级回退链（直连 HTML→Markdown → Exa MCP → Parallel MCP → Firecrawl → `r.jina.ai`），保留 `<pre><code>` 围栏缩进与表格，带 SSRF 防护。
- **可选 `deep_research` 工具**：向 `ctx.tools` 注册多轮拆解、6 小时页面缓存与交叉印证调研工具，可在插件设置中一键开关。
- **纯 ESM 免构建**：只依赖 `easy-websearch`（0 传递依赖），安装即用。

---

## 安装方式

### 方式 1：DSH CLI 一键安装

```bash
# 从 npm 安装（推荐）
dsh plugin add dsh-easysearch

# 或直接从 GitHub 安装
dsh plugin add github:xinghe-labs/dsh-easysearch
```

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

`cordis.patch.yml` 会挂载 `dsh-easysearch`，并将 `@deepseek-ai/dsh-web` 的默认 `searchProvider` 和 `fetchProvider` 指向 `easy-websearch`，实现零配置开箱即用：

- 随时可在 **Settings（设置）→ Web search and fetch（网页搜索与抓取）** 中自由切回 DeepSeek 官方搜索或内置 `http` 抓取器；
- 停用或卸载本插件会自动还原 DSH 原有配置，并干净移除 `deep_research` 工具。

---

## 可视化设置项

在 DSH 插件设置页（或 `cordis.patch.yml`）中可直接调整：

| 字段 | 默认值 | 说明 |
| --- | --- | --- |
| `defaultLang` | `"auto"` | 默认语言/区域增强（`"auto"` / `"zh"` / `"en"`） |
| `fast` | `false` | 极速模式（缩小引擎池并缩短超时） |
| `direct` | `false` | 跳过 `HTTP(S)_PROXY`，所有请求直连 |
| `maxPerDomain` | `3` | 融合结果头部单域名最多条数（`0` 表示不限制） |
| `timeoutSec` | `12` | 单引擎超时时间，单位秒（`2`–`60`） |
| `maxFetchChars` | `20000` | `web_fetch` 单页最大返回字符数（`500`–`100000`） |
| `enableDeepResearch` | `true` | 是否向 `ctx.tools` 注册 `deep_research` 深度调研工具 |
| `engines` | `""` | 可选引擎白名单（逗号分隔，留空自动路由） |
| `searxngBaseUrl` | `""` | 可选自建 SearXNG 地址（如 `http://localhost:8080`） |

环境变量中已配置的可选 Key（`BRAVE_API_KEY`、`TAVILY_API_KEY`、`SERPER_API_KEY`、`BOCHA_API_KEY`、`METASO_API_KEY` 等）会自动被搜索池识别使用。完整 74 引擎列表见 [easy-websearch 引擎清单](https://github.com/xinghe-labs/easy-websearch/blob/main/references/providers.md)。

---

## 社区致谢

本项目认可并支持 [LINUX DO](https://linux.do/) 社区的开源分享精神，感谢社区提供的技术交流与项目展示平台。欢迎在 GitHub Issues 或 [LINUX DO](https://linux.do/) 交流使用体验与改进建议。

## 许可证

MIT
