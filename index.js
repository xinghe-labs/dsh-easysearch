/**
 * dsh-easysearch — Native DeepSeek Harness (DSH) plugin powered by easy-websearch.
 *
 * Registers:
 *   - `ctx.web` search provider (`easy-websearch`): 9 keyless engines + 15 intent
 *     verticals out of the box (74 total with optional keys or SearXNG), RRF fusion,
 *     and typed failure cooldowns.
 *   - `ctx.web` fetch provider (`easy-websearch`): 5-step fallback URL-to-Markdown
 *     reader preserving `<pre><code>` blocks and tables with SSRF protection.
 *   - Optional `deep_research` tool on `ctx.tools` (live-toggleable via
 *     `enableDeepResearch`, which is registered with a step-time `when` predicate).
 */
import {
  PROVIDER_ID,
  createDeepResearchTool,
  createFetchProvider,
  createSearchProvider,
} from "./src/providers.js";
import { DEFAULT_CONFIG, resolveConfig } from "./src/runner.js";

export {
  PROVIDER_ID,
  DEFAULT_CONFIG,
  resolveConfig,
  createSearchProvider,
  createFetchProvider,
  createDeepResearchTool,
};

/** Cordis plugin name used by DSH loader diagnostics. */
export const name = "dsh-easysearch";

/** Required Cordis service; `tools` is injected optionally inside `apply`. */
export const inject = ["web"];

/**
 * Build the Schemastery config schema when `@deepseek-ai/schemastery` is available.
 * Kept as a pure helper so unit tests can validate schema construction offline.
 */
export function buildConfigSchema(z) {
  if (!z || typeof z.object !== "function") return undefined;
  const field = (schema, fallback, desc, volatile = true) => {
    let s = schema;
    if (typeof s.default === "function" && fallback !== undefined) s = s.default(fallback);
    if (typeof s.description === "function" && desc) s = s.description(desc);
    if (volatile && typeof s.volatile === "function") s = s.volatile();
    return s;
  };
  const langSchema = typeof z.union === "function" && typeof z.const === "function"
    ? z.union([z.const("auto"), z.const("zh"), z.const("en")])
    : z.string();
  return z.object({
    defaultLang: field(langSchema, DEFAULT_CONFIG.defaultLang, "Default search language boost (auto / zh / en)."),
    fast: field(z.boolean(), DEFAULT_CONFIG.fast, "Use a smaller engine pool and shorter timeout for faster lookups."),
    direct: field(z.boolean(), DEFAULT_CONFIG.direct, "Bypass HTTP(S)_PROXY for all search and fetch requests."),
    maxPerDomain: field(z.number(), DEFAULT_CONFIG.maxPerDomain, "Max results per domain in the head of fused results (0 = unlimited)."),
    timeoutSec: field(z.number(), DEFAULT_CONFIG.timeoutSec, "Per-engine request timeout in seconds (2-60)."),
    maxFetchChars: field(z.number(), DEFAULT_CONFIG.maxFetchChars, "Maximum characters returned by web_fetch (500-100000)."),
    enableDeepResearch: field(z.boolean(), DEFAULT_CONFIG.enableDeepResearch, "Register the multi-round deep_research tool on ctx.tools.", true),
    engines: field(z.string(), DEFAULT_CONFIG.engines, "Optional comma-separated engine allowlist (leave blank for automatic routing)."),
    searxngBaseUrl: field(z.string(), DEFAULT_CONFIG.searxngBaseUrl, "Optional self-hosted SearXNG base URL (e.g. http://localhost:8080)."),
  });
}

async function loadConfigSchema() {
  try {
    const mod = await import("@deepseek-ai/schemastery");
    return buildConfigSchema(mod.default || mod);
  } catch {
    return undefined;
  }
}

export const Config = await loadConfigSchema();

/**
 * Cordis plugin entry point.
 * All registrations are effect-scoped by Cordis and cleanly removed on unload/HMR.
 */
export function apply(ctx, config = {}) {
  const searchProvider = createSearchProvider(config);
  const fetchProvider = createFetchProvider(config);

  ctx.web.registerSearchProvider(searchProvider);
  ctx.web.registerFetchProvider(fetchProvider);

  const tool = createDeepResearchTool(config);
  const registerOptions = { when: () => resolveConfig(config).enableDeepResearch };
  if (typeof ctx.inject === "function") {
    ctx.inject(["tools"], (toolCtx) => {
      if (toolCtx.tools && typeof toolCtx.tools.register === "function") {
        toolCtx.tools.register(tool, registerOptions);
      }
    });
  } else if (ctx.tools && typeof ctx.tools.register === "function") {
    ctx.tools.register(tool, registerOptions);
  }
}
