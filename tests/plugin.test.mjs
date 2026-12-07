import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import * as plugin from "../index.js";
import {
  buildChildEnv,
  normalizeFetchResult,
  normalizeResearchResult,
  normalizeSearchResult,
  resolveConfig,
  resolveScript,
  runEasyWebsearchScript,
  unwrapUntrustedFence,
} from "../src/runner.js";
import {
  PROVIDER_ID,
  createDeepResearchTool,
  createFetchProvider,
  createSearchProvider,
} from "../src/providers.js";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

test("manifest, cordis.patch.yml, locales, and icon satisfy DSH bundle contract", () => {
  const pkg = JSON.parse(fs.readFileSync(path.join(rootDir, "package.json"), "utf8"));
  assert.equal(pkg.name, "dsh-easysearch");
  assert.equal(pkg.type, "module");
  assert.equal(pkg.dsh?.bundle?.patch, "./cordis.patch.yml");
  assert.equal(pkg.exports?.["."], "./index.js");
  assert.equal(pkg.exports?.["./locale/*.json"], "./locale/*.json");
  assert.equal(pkg.exports?.["./icon"], "./icon.svg");
  assert.ok(pkg.dependencies?.["easy-websearch"], "depends on easy-websearch");
  assert.equal(Object.keys(pkg.dependencies).length, 1, "only depends on easy-websearch");

  const patch = fs.readFileSync(path.join(rootDir, "cordis.patch.yml"), "utf8");
  assert.match(patch, /id:\s*dsh-easysearch/);
  assert.match(patch, /searchProvider:\s*easy-websearch/);
  assert.match(patch, /fetchProvider:\s*easy-websearch/);

  for (const lang of ["en", "zh"]) {
    const loc = JSON.parse(fs.readFileSync(path.join(rootDir, "locale", `${lang}.json`), "utf8"));
    assert.ok(typeof loc.meta?.title === "string" && loc.meta.title.length > 0);
    assert.ok(typeof loc.meta?.description === "string" && loc.meta.description.length > 20);
  }

  const iconBuf = fs.readFileSync(path.join(rootDir, "icon.svg"));
  assert.ok(iconBuf.length > 50 && iconBuf.length < 256 * 1024);
  assert.match(iconBuf.toString("utf8"), /^<svg\b[\s\S]*<\/svg>\s*$/);
});

test("buildConfigSchema builds all fields with expected volatility", () => {
  const mkNode = (kind) => {
    const node = { kind, volatileFlag: false };
    node.default = (v) => { node.defaultValue = v; return node; };
    node.description = (d) => { node.desc = d; return node; };
    node.volatile = () => { node.volatileFlag = true; return node; };
    return node;
  };
  const mockZ = {
    object: (shape) => ({ kind: "object", shape }),
    string: () => mkNode("string"),
    boolean: () => mkNode("boolean"),
    number: () => mkNode("number"),
    const: (v) => ({ kind: "const", value: v }),
    union: (opts) => ({ ...mkNode("union"), opts }),
  };

  const schema = plugin.buildConfigSchema(mockZ);
  assert.equal(schema.kind, "object");
  assert.equal(schema.shape.defaultLang.defaultValue, "auto");
  assert.equal(schema.shape.defaultLang.volatileFlag, true);
  assert.equal(schema.shape.fast.volatileFlag, true);
  assert.equal(schema.shape.enableDeepResearch.defaultValue, true);
  assert.equal(schema.shape.enableDeepResearch.volatileFlag, false);
  assert.equal(schema.shape.searxngBaseUrl.volatileFlag, true);
});

test("resolveConfig unwraps Volatile getters and clamps bounds", () => {
  let lang = "zh";
  const cfg = resolveConfig({
    defaultLang: { get: () => lang },
    fast: { get: () => true },
    timeoutSec: { get: () => 999 },
    maxPerDomain: { get: () => -5 },
    maxFetchChars: { get: () => 50 },
    searxngBaseUrl: { get: () => " http://localhost:8080 " },
  });
  assert.equal(cfg.defaultLang, "zh");
  assert.equal(cfg.fast, true);
  assert.equal(cfg.timeoutSec, 60);
  assert.equal(cfg.maxPerDomain, 0);
  assert.equal(cfg.maxFetchChars, 500);
  assert.equal(cfg.searxngBaseUrl, "http://localhost:8080");
  assert.equal(buildChildEnv(cfg).SEARXNG_BASE_URL, "http://localhost:8080");

  lang = "en";
  assert.equal(resolveConfig({ defaultLang: { get: () => lang } }).defaultLang, "en");
});

test("apply registers search/fetch providers on ctx.web and optional deep_research on ctx.tools", () => {
  const registeredSearch = [];
  const registeredFetch = [];
  const registeredTools = [];

  const ctx = {
    web: {
      registerSearchProvider: (p) => registeredSearch.push(p),
      registerFetchProvider: (p) => registeredFetch.push(p),
    },
    tools: {
      register: (t) => registeredTools.push(t),
    },
    inject: (deps, cb) => {
      if (deps.includes("tools")) cb(ctx);
    },
  };

  assert.equal(plugin.name, "dsh-easysearch");
  assert.deepEqual(plugin.inject, ["web"]);

  plugin.apply(ctx, { enableDeepResearch: true });
  assert.equal(registeredSearch.length, 1);
  assert.equal(registeredFetch.length, 1);
  assert.equal(registeredTools.length, 1);
  assert.equal(registeredSearch[0].id, PROVIDER_ID);
  assert.equal(registeredFetch[0].id, PROVIDER_ID);
  assert.equal(registeredSearch[0].available(), true);
  assert.equal(registeredFetch[0].available(), true);
  assert.ok(registeredSearch[0].description.en && registeredSearch[0].description.zh);
  assert.ok(registeredFetch[0].description.en && registeredFetch[0].description.zh);
  assert.equal(registeredTools[0].name, "deep_research");
  assert.equal(registeredTools[0].environment, "independent");

  // With enableDeepResearch: false, no tool is registered.
  registeredTools.length = 0;
  plugin.apply(ctx, { enableDeepResearch: false });
  assert.equal(registeredTools.length, 0);
});

test("search provider maps args, normalizes results, and surfaces all-failed errors", async () => {
  const calls = [];
  const provider = createSearchProvider(
    { defaultLang: "zh", fast: true, direct: true, maxPerDomain: 2, timeoutSec: 9, engines: "bing,ddg" },
    {
      async runScript(script, args, opts) {
        calls.push({ script, args, opts });
        return {
          code: 0,
          stderr: "",
          stdout: JSON.stringify({
            ok: true,
            all_failed: false,
            results: [
              { rank: 1, title: "Tokio", url: "https://tokio.rs", snippet: "Async runtime", engines: ["bing", "ddg"], date: "2026-10-01" },
              { rank: 2, title: "Docs", url: "https://docs.rs/tokio", snippet: "API docs", engines: ["ddg"] },
              { rank: 3, title: "Extra", url: "https://example.com", snippet: "Dropped", engines: ["bing"] },
            ],
          }),
        };
      },
    },
  );

  const res = await provider.search({ query: "tokio async", maxResults: 2 });
  assert.equal(calls.length, 1);
  assert.equal(calls[0].script, "search.mjs");
  assert.deepEqual(calls[0].args, [
    "tokio async", "--json", "-n", "2", "--timeout", "9",
    "--lang", "zh", "--fast", "--direct", "--engine", "bing,ddg", "--max-per-domain", "2",
  ]);
  assert.equal(res.truncated, true);
  assert.equal(res.sources.length, 2);
  assert.equal(res.sources[0].url, "https://tokio.rs");
  assert.equal(res.sources[0].title, "Tokio");
  assert.equal(res.sources[0].snippet, "Async runtime [bing+ddg]");
  assert.equal(res.sources[0].publishedAt, "2026-10-01");

  assert.throws(
    () => normalizeSearchResult({ ok: false, all_failed: true, engines_failed: ["ddg", "bing"], results: [] }, 5),
    (err) => err.code === "WEB_PROVIDER_ERROR" && /ddg, bing/.test(err.message),
  );
  await assert.rejects(
    () => provider.search({ query: "   " }),
    (err) => err.code === "WEB_INVALID_REQUEST",
  );
});

test("fetch provider unwraps untrusted fence and classifies SSRF / fetch errors", async () => {
  assert.equal(
    unwrapUntrustedFence("<<<UNTRUSTED PAGE CONTENT source=\"https://a.test\">>>\n# Hello\n<<<END UNTRUSTED PAGE CONTENT>>>\n"),
    "# Hello",
  );

  const provider = createFetchProvider(
    { maxFetchChars: 12000, timeoutSec: 10, direct: true },
    {
      async runScript(script, args) {
        assert.equal(script, "fetch.mjs");
        assert.deepEqual(args, ["https://docs.python.org/3/", "--json", "--max-chars", "12000", "--timeout", "15", "--direct"]);
        return {
          code: 0,
          stderr: "",
          stdout: JSON.stringify({
            ok: true,
            url: "https://docs.python.org/3/",
            via: "direct",
            chars: 12,
            truncated: false,
            date: "2026-11-01",
            date_kind: "updated",
            content: "<<<UNTRUSTED PAGE CONTENT source=\"https://docs.python.org/3/\">>>\n# Python Docs\n<<<END UNTRUSTED PAGE CONTENT>>>",
          }),
        };
      },
    },
  );

  const page = await provider.fetch({ url: "https://docs.python.org/3/" });
  assert.equal(page.url, "https://docs.python.org/3/");
  assert.equal(page.statusCode, 200);
  assert.equal(page.body.kind, "text");
  assert.equal(page.body.content, "[via direct · updated 2026-11-01]\n\n# Python Docs");
  assert.equal(page.truncated, false);

  assert.throws(
    () => normalizeFetchResult({ ok: false, error: "Blocked private/loopback address (SSRF guard)" }, "http://127.0.0.1"),
    (err) => err.code === "WEB_FETCH_BLOCKED",
  );
  assert.throws(
    () => normalizeFetchResult({ ok: false, error: "Invalid URL: ftp://x" }, "ftp://x"),
    (err) => err.code === "WEB_FETCH_INVALID_URL",
  );
  assert.throws(
    () => normalizeFetchResult({ ok: false, error: "HTTP 503" }, "https://down.test"),
    (err) => err.code === "WEB_FETCH_FAILED",
  );
});

test("deep_research tool passes flags (including max_fetches=0) and formats evidence", async () => {
  const seen = [];
  const tool = createDeepResearchTool(
    { defaultLang: "en", timeoutSec: 10 },
    {
      async runScript(script, args) {
        seen.push({ script, args });
        return {
          code: 0,
          stderr: "",
          stdout: JSON.stringify({
            question: "pgvector vs qdrant",
            sub_queries: ["pgvector benchmarks", "qdrant benchmarks"],
            cross_hits: [{ url: "https://bench.test/1", title: "Vector DB Bench", count: 2 }],
            quality: { level: "strong", sources: 4, domains: 3, fetched: 0 },
            budget_used: { searches: 2, fetches: 0, cache_hits: 0 },
            evidence: [
              {
                query: "pgvector benchmarks",
                results: [
                  { url: "https://bench.test/1", title: "Vector DB Bench", snippet: "Comparison", engines: ["bing", "ddg"] },
                ],
              },
            ],
          }),
        };
      },
    },
  );

  const out = await tool.execute({
    question: "pgvector vs qdrant",
    queries: "pgvector benchmarks,qdrant benchmarks",
    site: "github.com,postgres.org",
    exclude_site: "csdn.net",
    max_fetches: 0,
  });

  assert.equal(seen[0].script, "research.mjs");
  assert.ok(seen[0].args.includes("--max-fetches"));
  const mfIdx = seen[0].args.indexOf("--max-fetches");
  assert.equal(seen[0].args[mfIdx + 1], "0");
  assert.ok(seen[0].args.includes("--site") && seen[0].args.includes("github.com") && seen[0].args.includes("postgres.org"));
  assert.ok(seen[0].args.includes("--exclude-site") && seen[0].args.includes("csdn.net"));

  assert.equal(out.quality, "strong");
  assert.equal(out.sources.length, 1);
  const rendered = tool.output.render({}, out);
  assert.equal(rendered[0].type, "text");
  assert.match(rendered[0].text, /Cross-corroborated sources/);
  assert.match(rendered[0].text, /Vector DB Bench/);
  assert.equal(tool.presentCall({ question: "pgvector vs qdrant" }).title, "pgvector vs qdrant");

  // Direct helper coverage
  const normalized = normalizeResearchResult({ question: "q", evidence: [] }, "q");
  assert.equal(normalized.sources.length, 0);
});

test("runEasyWebsearchScript honors AbortSignal and resolves real easy-websearch scripts", async () => {
  const preAborted = new AbortController();
  preAborted.abort("cancelled");
  await assert.rejects(
    () => runEasyWebsearchScript("search.mjs", ["--help"], { signal: preAborted.signal }),
    (err) => err.code === "WEB_ABORTED",
  );

  // Verify real installed easy-websearch dependency resolves and runs cleanly
  const fetchPath = resolveScript("fetch.mjs");
  assert.ok(fs.existsSync(fetchPath), `resolved fetch.mjs exists at ${fetchPath}`);
  const helpRun = await runEasyWebsearchScript("fetch.mjs", ["--help"], { timeoutMs: 10_000 });
  assert.equal(helpRun.code, 0);
  assert.match(helpRun.stdout, /Usage:/);
});
