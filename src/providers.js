/**
 * DSH `ctx.web` search/fetch providers and optional `deep_research` tool
 * backed by `easy-websearch`.
 */
import {
  buildChildEnv,
  escapeLeadingDash,
  makeCodedError,
  normalizeFetchResult,
  normalizeResearchResult,
  normalizeSearchResult,
  redactSensitiveText,
  resolveConfig,
  runEasyWebsearchScript,
} from "./runner.js";

export const PROVIDER_ID = "easy-websearch";

function parseJsonOutput(stdout, stderr, code, label) {
  try {
    return JSON.parse(stdout);
  } catch (err) {
    const detail = redactSensitiveText((stderr || "").trim().slice(0, 300));
    throw makeCodedError(
      `easy-websearch ${label} failed (exit ${code})${detail ? `: ${detail}` : ""}`,
      "WEB_PROVIDER_ERROR",
      err,
    );
  }
}

/** Build the `WebSearchProvider` registered on `ctx.web`. */
export function createSearchProvider(
  rawConfig,
  { runScript = runEasyWebsearchScript, getExtraEnv, activity } = {},
) {
  return {
    id: PROVIDER_ID,
    title: "Easy WebSearch",
    description: {
      en: "Zero-key multi-engine RRF web search (9 keyless defaults + 15 intent verticals, 74 engines total with optional keys or SearXNG).",
      zh: "零 Key 多引擎 RRF 网页搜索（默认 9 个免 Key 通用引擎 + 15 个按意图垂直源，共 74 引擎可扩展或接自建 SearXNG）。",
    },
    available() {
      return true;
    },
    async search(request, signal) {
      const query = String(request?.query || "").trim();
      if (!query) {
        throw makeCodedError("search query must be a non-empty string", "WEB_INVALID_REQUEST");
      }
      const cfg = resolveConfig(rawConfig);
      const maxResults = Number.isFinite(request?.maxResults) && request.maxResults > 0
        ? Math.min(Math.trunc(request.maxResults), 50)
        : 10;

      const effectiveTimeoutSec = cfg.fast ? Math.min(cfg.timeoutSec, 4) : cfg.timeoutSec;
      const args = [escapeLeadingDash(query), "--json", "-n", String(maxResults), "--timeout", String(effectiveTimeoutSec)];
      if (cfg.defaultLang === "zh" || cfg.defaultLang === "en") args.push("--lang", cfg.defaultLang);
      if (cfg.fast) args.push("--fast");
      if (cfg.direct) args.push("--direct");
      if (cfg.engines) args.push("--engine", escapeLeadingDash(cfg.engines));
      args.push("--max-per-domain", String(cfg.maxPerDomain));

      const wallTimeoutMs = Math.max((effectiveTimeoutSec + 20) * 1000, cfg.fast ? 30_000 : 45_000);
      const extraEnv = typeof getExtraEnv === "function" ? await getExtraEnv() : {};
      const runId = activity ? activity.begin({ kind: "search", target: query }) : null;
      try {
        const { code, stdout, stderr } = await runScript("search.mjs", args, {
          signal,
          timeoutMs: wallTimeoutMs,
          env: buildChildEnv(cfg, extraEnv),
        });
        const payload = parseJsonOutput(stdout, stderr, code, "search");
        const normalized = normalizeSearchResult(payload, maxResults);
        if (activity && runId) {
          const engines = Array.isArray(payload?.engines_used)
            ? payload.engines_used
            : [...new Set((payload?.results || []).flatMap((r) => (Array.isArray(r?.engines) ? r.engines : [])))];
          activity.finish(runId, {
            resultCount: normalized.sources.length,
            engines,
            sources: normalized.sources,
          });
        }
        return normalized;
      } catch (err) {
        if (activity && runId) activity.fail(runId, err);
        throw err;
      }
    },
  };
}

/** Build the `WebFetchProvider` registered on `ctx.web`. */
export function createFetchProvider(
  rawConfig,
  { runScript = runEasyWebsearchScript, getExtraEnv, activity } = {},
) {
  return {
    id: PROVIDER_ID,
    title: "Easy WebSearch",
    description: {
      en: "5-step fallback URL-to-Markdown reader (direct -> Exa MCP -> Parallel MCP -> Firecrawl -> Jina); preserves code blocks and tables with SSRF protection.",
      zh: "五级回退网页正文抽取（直连 → Exa MCP → Parallel MCP → Firecrawl → Jina），保留代码块与表格，带 SSRF 防护。",
    },
    available() {
      return true;
    },
    async fetch(request, signal) {
      const url = String(request?.url || "").trim();
      if (!url) {
        throw makeCodedError("fetch url must be a non-empty string", "WEB_FETCH_INVALID_URL");
      }
      let parsedUrl;
      try {
        parsedUrl = new URL(url);
      } catch {
        throw makeCodedError(`invalid URL: ${url}`, "WEB_FETCH_INVALID_URL");
      }
      if (parsedUrl.protocol !== "http:" && parsedUrl.protocol !== "https:") {
        throw makeCodedError(`disallowed URL scheme (want http/https): ${parsedUrl.protocol}`, "WEB_FETCH_INVALID_URL");
      }
      if (parsedUrl.username || parsedUrl.password) {
        throw makeCodedError("credentials in URLs are not allowed", "WEB_FETCH_BLOCKED");
      }
      const cfg = resolveConfig(rawConfig);
      const fetchTimeoutSec = Math.max(cfg.timeoutSec, 15);
      const args = [
        url,
        "--json",
        "--max-chars", String(cfg.maxFetchChars),
        "--timeout", String(fetchTimeoutSec),
      ];
      if (cfg.direct) args.push("--direct");

      const wallTimeoutMs = Math.max((fetchTimeoutSec * 3 + 15) * 1000, 60_000);
      const extraEnv = typeof getExtraEnv === "function" ? await getExtraEnv() : {};
      const runId = activity ? activity.begin({ kind: "fetch", target: url }) : null;
      try {
        const { code, stdout, stderr } = await runScript("fetch.mjs", args, {
          signal,
          timeoutMs: wallTimeoutMs,
          env: buildChildEnv(cfg, extraEnv),
        });
        const payload = parseJsonOutput(stdout, stderr, code, "fetch");
        const normalized = normalizeFetchResult(payload, url);
        if (activity && runId) {
          activity.finish(runId, {
            resultCount: 1,
            via: payload?.via || "direct",
            sources: [{ url: normalized.url, title: payload?.title || normalized.url }],
          });
        }
        return normalized;
      } catch (err) {
        if (activity && runId) activity.fail(runId, err);
        throw err;
      }
    },
  };
}

function pushCsvSites(cliArgs, flag, csv) {
  if (!csv) return;
  for (const part of String(csv).split(",")) {
    const s = part.trim();
    if (s) cliArgs.push(flag, escapeLeadingDash(s));
  }
}

const DEEP_RESEARCH_KEYS = new Set([
  "question",
  "queries",
  "depth",
  "lang",
  "since",
  "site",
  "exclude_site",
  "max_searches",
  "max_fetches",
  "excerpt_chars",
]);

const DEEP_RESEARCH_OPTIONAL_STRINGS = ["queries", "since", "site", "exclude_site"];

const DEEP_RESEARCH_BOUNDED_INTEGERS = {
  depth: [1, 5],
  max_searches: [1, 10],
  max_fetches: [0, 20],
  excerpt_chars: [200, 10000],
};

/** Validate `deep_research` arguments before any child process is spawned. */
function validateDeepResearchArgs(args) {
  if (!args || typeof args !== "object" || Array.isArray(args)) {
    throw makeCodedError("deep_research arguments must be an object", "INVALID_ARGS");
  }
  for (const key of Object.keys(args)) {
    if (!DEEP_RESEARCH_KEYS.has(key)) {
      throw makeCodedError(`unknown deep_research argument: ${key}`, "INVALID_ARGS");
    }
  }
  if (typeof args.question !== "string" || args.question.trim().length === 0) {
    throw makeCodedError("question must be a non-empty string", "INVALID_ARGS");
  }
  for (const key of DEEP_RESEARCH_OPTIONAL_STRINGS) {
    if (args[key] !== undefined && typeof args[key] !== "string") {
      throw makeCodedError(`${key} must be a string`, "INVALID_ARGS");
    }
  }
  if (args.lang !== undefined && args.lang !== "zh" && args.lang !== "en") {
    throw makeCodedError('lang must be "zh" or "en"', "INVALID_ARGS");
  }
  for (const [key, [min, max]] of Object.entries(DEEP_RESEARCH_BOUNDED_INTEGERS)) {
    if (args[key] === undefined) continue;
    const value = args[key];
    if (!Number.isInteger(value) || value < min || value > max) {
      throw makeCodedError(`${key} must be an integer between ${min} and ${max}`, "INVALID_ARGS");
    }
  }
}

/** Build the optional `deep_research` native DSH `ToolDefinition`. */
export function createDeepResearchTool(
  rawConfig,
  { runScript = runEasyWebsearchScript, getExtraEnv, activity } = {},
) {
  return {
    name: "deep_research",
    description:
      "Multi-round web research evidence collector backed by easy-websearch. " +
      "Decomposes a complex question into sub-queries, runs parallel multi-engine searches, " +
      "fetches top pages with 6h caching, and returns cross-corroborated evidence with citations.",
    parameters: {
      type: "object",
      additionalProperties: false,
      properties: {
        question: { type: "string", description: "The research question to investigate." },
        queries: {
          type: "string",
          description: "Optional comma-separated sub-queries (recommended for highest precision).",
        },
        depth: {
          type: "integer",
          description: "Pages to fetch per sub-query (1-5, default 2).",
          default: 2,
        },
        lang: {
          type: "string",
          enum: ["zh", "en"],
          description: "Optional language/region boost.",
        },
        since: {
          type: "string",
          description: "Optional freshness window: day|week|month|year, 7d|30d, or YYYY-MM-DD.",
        },
        site: {
          type: "string",
          description: "Optional comma-separated domains to restrict results to.",
        },
        exclude_site: {
          type: "string",
          description: "Optional comma-separated domains to exclude.",
        },
        max_searches: {
          type: "integer",
          description: "Search budget across sub-queries (1-10, default 4).",
          default: 4,
        },
        max_fetches: {
          type: "integer",
          description: "Total page-fetch budget (0 = search only, default 6).",
          default: 6,
        },
        excerpt_chars: {
          type: "integer",
          description: "Max excerpt characters kept per fetched page (200-10000, default 2000).",
          default: 2000,
        },
      },
      required: ["question"],
    },
    output: {
      schema: {
        type: "object",
        additionalProperties: false,
        properties: {
          question: { type: "string" },
          quality: { type: "string" },
          summary: { type: "string" },
          sources: {
            type: "array",
            items: {
              type: "object",
              additionalProperties: true,
              properties: {
                url: { type: "string" },
                title: { type: "string" },
                snippet: { type: "string" },
                publishedAt: { type: "string" },
                fetched: { type: "boolean" },
              },
              required: ["url"],
            },
          },
        },
        required: ["question", "quality", "summary", "sources"],
      },
      render(_args, value) {
        return [{ type: "text", text: value.summary }];
      },
    },
    timeoutMs: 120_000,
    isConcurrencySafe: () => true,
    presentCall(args) {
      const title = typeof args?.question === "string" && args.question.trim()
        ? args.question.trim()
        : "deep_research";
      return { card: "generic", title, kind: "search", rawInput: title };
    },
    async execute(args, exec) {
      validateDeepResearchArgs(args);
      const question = String(args.question).trim();
      const cfg = resolveConfig(rawConfig);
      const depth = Math.min(Math.max(Number(args?.depth ?? 2) || 2, 1), 5);
      const maxSearches = Math.min(Math.max(Number(args?.max_searches ?? 4) || 4, 1), 10);
      const maxFetches = Math.min(Math.max(Number(args?.max_fetches ?? 6), 0), 20);
      const excerptChars = Math.min(Math.max(Number(args?.excerpt_chars ?? 2000) || 2000, 200), 10000);
      const lang = args?.lang || (cfg.defaultLang !== "auto" ? cfg.defaultLang : "");

      const cliArgs = [
        escapeLeadingDash(question),
        "--json",
        "--depth", String(depth),
        "--max-searches", String(maxSearches),
        "--max-fetches", String(Number.isFinite(maxFetches) ? Math.trunc(maxFetches) : 6),
        "--excerpt-chars", String(Math.trunc(excerptChars)),
        "--timeout", String(cfg.timeoutSec),
      ];
      if (args?.queries) cliArgs.push("--queries", escapeLeadingDash(args.queries));
      if (lang === "zh" || lang === "en") cliArgs.push("--lang", lang);
      if (args?.since) cliArgs.push("--since", escapeLeadingDash(args.since));
      if (cfg.engines) cliArgs.push("--engine", escapeLeadingDash(cfg.engines));
      if (cfg.direct) cliArgs.push("--direct");
      pushCsvSites(cliArgs, "--site", args?.site);
      pushCsvSites(cliArgs, "--exclude-site", args?.exclude_site);

      const extraEnv = typeof getExtraEnv === "function" ? await getExtraEnv() : {};
      const runId = activity ? activity.begin({ kind: "research", target: question }) : null;
      try {
        const { code, stdout, stderr } = await runScript("research.mjs", cliArgs, {
          signal: exec?.signal,
          timeoutMs: 115_000,
          env: buildChildEnv(cfg, extraEnv),
        });
        const payload = parseJsonOutput(stdout, stderr, code, "research");
        const normalized = normalizeResearchResult(payload, question);
        if (activity && runId) {
          activity.finish(runId, {
            resultCount: normalized.sources.length,
            quality: normalized.quality,
            sources: normalized.sources,
          });
        }
        return normalized;
      } catch (err) {
        if (activity && runId) activity.fail(runId, err);
        throw err;
      }
    },
  };
}
