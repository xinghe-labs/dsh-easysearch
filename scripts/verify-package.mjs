#!/usr/bin/env node
/**
 * dsh-easysearch package verifier — the release gate for this DSH bundle.
 *
 * Zero external dependencies, pure ESM, so it runs identically on every CI runner:
 *   1. `package.json` declares the DSH bundle contract that DSH reads.
 *   2. `cordis.patch.yml` mounts `dsh-easysearch` and never statically overrides `- id: web`.
 *   3. `market-index.json` satisfies plugin market index format 1, and additionally passes
 *      `parseMarketIndex` when `@deepseek-ai/dsh-plugin-market-index` is resolvable.
 *   4. `client.js` keeps exact EN/ZH string-table parity and requires only `react`
 *      (never a DSH UI primitive package).
 *   5. `npm pack --dry-run --json` ships every runtime file and leaks no repository-only file.
 *
 * Usage:
 *   node scripts/verify-package.mjs
 *
 * Environment:
 *   DSH_MARKET_INDEX_PATH  Optional file path to the market index module's `lib/index.js`
 *                          when it is not resolvable from this package (for example a
 *                          global DSH install). The real validator is preferred when found.
 */

import { execSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { buildClientSource, CLIENT_MODULES } from "./build-client.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const PACKAGE_NAME = /^(?:@[a-z0-9][a-z0-9._~-]*\/)?[a-z0-9][a-z0-9._~-]*$/u;
const LANGUAGE_ID = /^[a-z]{2,8}(?:-[a-z0-9]{1,8})*$/u;
const NUMERIC = "(?:0|[1-9]\\d*)";
const PRERELEASE_PART = `(?:${NUMERIC}|\\d*[a-zA-Z-][0-9a-zA-Z-]*)`;
const SEMVER = new RegExp(
  `^${NUMERIC}\\.${NUMERIC}\\.${NUMERIC}(?:-${PRERELEASE_PART}(?:\\.${PRERELEASE_PART})*)?(?:\\+[0-9a-zA-Z-]+(?:\\.[0-9a-zA-Z-]+)*)?$`,
  "u",
);
const MAX_PUBLISH_TIMESTAMP = 1e11;

/** Runtime files the published tarball must carry. */
const REQUIRED_TARBALL_FILES = [
  "index.js",
  "client.js",
  "bin/restore.js",
  "cordis.patch.yml",
  "icon.svg",
  "locale/en.json",
  "locale/zh.json",
  "src/runner.js",
  "src/providers.js",
  "src/bridge.js",
  "src/catalog.js",
  "src/research-store.js",
  "src/credentials.js",
  "src/activity.js",
  "src/restore.js",
  "src/safe-text.js",
  "src/cache.js",
  "src/browser-fetch.js",
];

/** Repository-only paths that must never reach the tarball. */
const FORBIDDEN_TARBALL_DIRS = ["tests/", ".github/", "scripts/", "node_modules/", "docs/", "client-src/"];
const FORBIDDEN_TARBALL_FILES = ["market-index.json", "screenshots.json"];
const FORBIDDEN_TARBALL_EXTENSIONS = [".log", ".tgz", ".tgz.tmp"];

const results = [];

function record(status, label, detail = "") {
  results.push({ status, label, detail });
}

/** Run one assertion; `fn` throws to fail and may return a detail string to pass. */
function check(label, fn) {
  try {
    const detail = fn();
    record("ok", label, typeof detail === "string" ? detail : "");
  } catch (error) {
    record("fail", label, error instanceof Error ? error.message : String(error));
  }
}

function skip(label, detail) {
  record("skip", label, detail);
}

function readJson(relativePath) {
  const absolute = path.join(root, relativePath);
  let raw;
  try {
    raw = readFileSync(absolute, "utf8");
  } catch (error) {
    throw new Error(`cannot read ${relativePath}: ${error.message}`);
  }
  try {
    return JSON.parse(raw);
  } catch (error) {
    throw new Error(`${relativePath} is not valid JSON: ${error.message}`);
  }
}

function expect(condition, message) {
  if (!condition) throw new Error(message);
}

function isPlainObject(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function localizedEn(value, label) {
  if (typeof value === "string") {
    expect(value.trim() !== "", `${label} must be a non-empty string`);
    return value;
  }
  expect(isPlainObject(value), `${label} must be a string or a language map`);
  for (const [language, text] of Object.entries(value)) {
    expect(LANGUAGE_ID.test(language), `${label}.${language} must use a lowercase language id`);
    expect(typeof text === "string" && text.trim() !== "", `${label}.${language} must be a non-empty string`);
  }
  expect(typeof value.en === "string" && value.en.trim() !== "", `${label} must contain a non-empty "en"`);
  return value.en;
}

function canonicalHttpsUrl(value, label) {
  expect(typeof value === "string" && value.trim() !== "", `${label} must be a non-empty string`);
  let url;
  try {
    url = new URL(value);
  } catch {
    throw new Error(`${label} must be an absolute URL, got ${JSON.stringify(value)}`);
  }
  expect(url.protocol === "https:", `${label} must use https:, got ${url.protocol}`);
  expect(url.username === "" && url.password === "", `${label} must not embed credentials`);
  expect(url.href === value, `${label} must be canonical, expected ${JSON.stringify(url.href)}`);
  return url;
}

// ---------------------------------------------------------------------------
// 1. package.json — the DSH bundle contract
// ---------------------------------------------------------------------------

function verifyManifest() {
  let pkg;
  try {
    pkg = readJson("package.json");
  } catch (error) {
    record("fail", "package.json is readable JSON", error.message);
    return;
  }
  record("ok", "package.json is readable JSON");

  check("package.json: name is a valid npm package name", () => {
    expect(typeof pkg.name === "string" && PACKAGE_NAME.test(pkg.name), `got ${JSON.stringify(pkg.name)}`);
    return pkg.name;
  });

  check("package.json: version is an exact SemVer version", () => {
    expect(typeof pkg.version === "string" && SEMVER.test(pkg.version), `got ${JSON.stringify(pkg.version)}`);
    return pkg.version;
  });

  check("package.json: engines.node declares a Node range", () => {
    const range = pkg.engines?.node;
    expect(typeof range === "string" && range.trim() !== "", "engines.node is missing");
    return range;
  });

  check("package.json: dsh.bundle.patch is declared and exists", () => {
    const patch = pkg.dsh?.bundle?.patch;
    expect(typeof patch === "string" && patch.trim() !== "", "dsh.bundle.patch is missing");
    const absolute = path.resolve(root, patch);
    expect(existsSync(absolute), `dsh.bundle.patch points at a missing file: ${patch}`);
    expect(path.relative(root, absolute) === path.normalize(patch), `dsh.bundle.patch should be a repo-relative path, got ${patch}`);
    return patch;
  });

  check("package.json: dsh.client declares a client contribution", () => {
    const client = pkg.dsh?.client;
    expect(client !== undefined && client !== null, "dsh.client is missing");
    if (typeof client === "string") {
      expect(client.trim() !== "", "dsh.client is an empty string");
      return client;
    }
    expect(isPlainObject(client), "dsh.client must be a string or an object");
    expect(typeof client.platform === "string" && client.platform.trim() !== "", "dsh.client.platform is missing");
    return client.platform;
  });

  check("package.json: exports maps the package entry", () => {
    const exportsField = pkg.exports;
    expect(isPlainObject(exportsField), "exports must be an object");
    const entry = exportsField["."];
    expect(entry !== undefined, 'exports must declare "."');
    const target = typeof entry === "string" ? entry : entry?.default;
    expect(typeof target === "string" && target.trim() !== "", 'exports["."] must resolve to a file');
    expect(existsSync(path.resolve(root, target)), `exports["."] points at a missing file: ${target}`);
    return target;
  });

  check("package.json: exports targets exist on disk", () => {
    const missing = [];
    for (const [key, entry] of Object.entries(pkg.exports ?? {})) {
      const target = typeof entry === "string" ? entry : entry?.default;
      if (typeof target !== "string" || target.includes("*")) continue;
      if (!existsSync(path.resolve(root, target))) missing.push(`${key} -> ${target}`);
    }
    expect(missing.length === 0, `missing export targets: ${missing.join(", ")}`);
    return `${Object.keys(pkg.exports ?? {}).length} subpaths`;
  });

  check("package.json: bin declares dsh-easysearch-restore and the file exists", () => {
    expect(isPlainObject(pkg.bin), "bin must be an object");
    const target = pkg.bin["dsh-easysearch-restore"];
    expect(typeof target === "string" && target.trim() !== "", "bin.dsh-easysearch-restore is missing");
    expect(existsSync(path.resolve(root, target)), `bin target is missing: ${target}`);
    return target;
  });

  check("package.json: files lists every runtime file", () => {
    const files = pkg.files;
    expect(Array.isArray(files) && files.length > 0, "files must be a non-empty array");
    for (const entry of files) expect(typeof entry === "string" && entry.trim() !== "", `files entry must be a string, got ${JSON.stringify(entry)}`);
    const listed = new Set(files.map((entry) => entry.replace(/^\.\//u, "").replace(/\/$/u, "")));
    const required = ["index.js", "client.js", "bin", "src", "cordis.patch.yml", "locale/*.json", "icon.svg"];
    const missing = required.filter((entry) => !listed.has(entry));
    expect(missing.length === 0, `files omits: ${missing.join(", ")}`);
    return `${files.length} entries`;
  });

  check("package.json: files excludes repository-only paths", () => {
    const leaks = (pkg.files ?? []).filter((entry) =>
      /^(?:tests|\.github|scripts|node_modules|docs)\b/u.test(entry.replace(/^\.\//u, "")) || entry.includes("market-index.json"),
    );
    expect(leaks.length === 0, `files must not publish ${leaks.join(", ")}`);
    return "no tests/.github/scripts/docs/market-index.json";
  });

  check("package.json: dependencies is exactly the easy-websearch runtime dep", () => {
    const dependencies = pkg.dependencies ?? {};
    expect(isPlainObject(dependencies), "dependencies must be an object");
    const names = Object.keys(dependencies);
    expect(names.length === 1, `expected exactly one runtime dependency, got ${names.join(", ") || "(none)"}`);
    expect(names[0] === "easy-websearch", `expected easy-websearch, got ${names[0]}`);
    const devDependencies = Object.keys(pkg.devDependencies ?? {});
    expect(devDependencies.length === 0, `the verifier is dependency-free, but devDependencies declares ${devDependencies.join(", ")}`);
    return `${names[0]}@${dependencies[names[0]]}`;
  });
}

// ---------------------------------------------------------------------------
// 2. cordis.patch.yml — mount the plugin, never statically override `web`
// ---------------------------------------------------------------------------

/** Strip YAML comments so commented-out guidance never satisfies or breaks a rule. */
function activePatchLines(raw) {
  return raw
    .split(/\r?\n/u)
    .filter((line) => !/^\s*#/u.test(line))
    .join("\n");
}

function verifyBundlePatch() {
  const pkg = (() => {
    try {
      return readJson("package.json");
    } catch {
      return undefined;
    }
  })();
  const patchRelative = typeof pkg?.dsh?.bundle?.patch === "string" ? pkg.dsh.bundle.patch : "cordis.patch.yml";
  const patchAbsolute = path.resolve(root, patchRelative);

  let raw;
  try {
    raw = readFileSync(patchAbsolute, "utf8");
  } catch (error) {
    record("fail", `${patchRelative} is readable`, error.message);
    return;
  }
  const body = activePatchLines(raw);

  check(`${patchRelative}: mounts an entry with id dsh-easysearch`, () => {
    const mounted = /^[ \t]*-[ \t]*id:[ \t]*["']?dsh-easysearch["']?[ \t]*$/mu.test(body);
    expect(mounted, 'no "- id: dsh-easysearch" entry found');
    return "- id: dsh-easysearch";
  });

  check(`${patchRelative}: mounts an entry with name dsh-easysearch`, () => {
    const named = /^[ \t]*name:[ \t]*["']?dsh-easysearch["']?[ \t]*$/mu.test(body);
    expect(named, 'no "name: dsh-easysearch" entry found');
    return "name: dsh-easysearch";
  });

  check(`${patchRelative}: declares an insert patch section`, () => {
    const inserts = /^[ \t]*-[ \t]*insert:[ \t]*$/mu.test(body);
    expect(inserts, 'no "insert:" section found');
    return "insert:";
  });

  check(`${patchRelative}: does not statically overwrite "- id: web"`, () => {
    const override = /^[ \t]*-[ \t]*id:[ \t]*["']?web["']?[ \t]*$/mu.test(body);
    expect(!override, 'found a static "- id: web" override; provider adoption must stay runtime-only');
    return "no static web override";
  });
}

// ---------------------------------------------------------------------------
// 3. market-index.json — plugin market index format 1
// ---------------------------------------------------------------------------

function verifyMarketIndexShape(pkg) {
  let index;
  try {
    index = readJson("market-index.json");
  } catch (error) {
    record("fail", "market-index.json is readable JSON", error.message);
    return;
  }
  record("ok", "market-index.json is readable JSON");

  check("market-index.json: format is 1", () => {
    expect(index.format === 1, `got ${JSON.stringify(index.format)}`);
    return "format: 1";
  });

  check("market-index.json: title and description carry en", () => {
    const title = localizedEn(index.title, "$.title");
    const description = localizedEn(index.description, "$.description");
    return `${title} / ${description}`;
  });

  const categories = new Set();
  check("market-index.json: metadata.categories declares localized ids", () => {
    const declared = index.metadata?.categories;
    expect(isPlainObject(declared), "$.metadata.categories must be an object");
    for (const [id, category] of Object.entries(declared)) {
      expect(id !== "", "$.metadata.categories must not declare an empty id");
      expect(isPlainObject(category), `$.metadata.categories.${id} must be an object`);
      localizedEn(category.title, `$.metadata.categories.${id}.title`);
      categories.add(id);
    }
    return [...categories].join(", ");
  });

  check("market-index.json: plugins is a non-empty array with unique names", () => {
    expect(Array.isArray(index.plugins) && index.plugins.length > 0, "$.plugins must be a non-empty array");
    const names = index.plugins.map((plugin, position) => {
      expect(isPlainObject(plugin), `$.plugins[${position}] must be an object`);
      expect(typeof plugin.name === "string" && PACKAGE_NAME.test(plugin.name), `$.plugins[${position}].name is not a valid npm package name`);
      return plugin.name;
    });
    expect(new Set(names).size === names.length, "$.plugins repeats a package name");
    return names.join(", ");
  });

  // A malformed index must be reported, not crash the run, so every rule below reads a safe array.
  const plugins = Array.isArray(index.plugins) ? index.plugins : [];

  plugins.forEach((plugin, position) => {
    if (!isPlainObject(plugin)) return;
    const at = `$.plugins[${position}]`;

    check(`market-index.json: ${at} display metadata`, () => {
      localizedEn(plugin.title, `${at}.title`);
      localizedEn(plugin.description, `${at}.description`);
      expect(typeof plugin.author === "string" && plugin.author.trim() !== "", `${at}.author must be a non-empty string`);
      return plugin.author;
    });

    check(`market-index.json: ${at} icon is canonical https`, () => {
      const icon = plugin.icon;
      expect(typeof icon === "string" && icon.trim() !== "", `${at}.icon must be a non-empty string`);
      if (icon.startsWith("data:")) {
        expect(/^data:image\/(?:svg\+xml|png|jpeg|webp);base64,[A-Za-z0-9+/]*={0,2}$/u.test(icon), `${at}.icon must be a base64 SVG, PNG, JPEG, or WebP data URL`);
        return "inline data icon";
      }
      canonicalHttpsUrl(icon, `${at}.icon`);
      return icon;
    });

    check(`market-index.json: ${at} homepage and repository are canonical https`, () => {
      canonicalHttpsUrl(plugin.homepage, `${at}.homepage`);
      const repositoryUrl = canonicalHttpsUrl(plugin.repository?.url, `${at}.repository.url`);
      const segments = repositoryUrl.pathname.split("/").filter(Boolean);
      expect(segments.length >= 2, `${at}.repository.url must name a repository with at least two path segments`);
      return `${plugin.homepage} | ${plugin.repository.url}`;
    });

    check(`market-index.json: ${at} metadata.category is declared`, () => {
      const category = plugin.metadata?.category;
      if (category === undefined) return "no category";
      expect(typeof category === "string" && category.trim() !== "", `${at}.metadata.category must be a non-empty string`);
      expect(categories.has(category), `${at}.metadata.category references undeclared id ${JSON.stringify(category)}`);
      return category;
    });

    check(`market-index.json: ${at} metadata.keywords are strings`, () => {
      const keywords = plugin.metadata?.keywords ?? [];
      expect(Array.isArray(keywords), `${at}.metadata.keywords must be an array`);
      for (const keyword of keywords) expect(typeof keyword === "string", `${at}.metadata.keywords must contain only strings`);
      return `${keywords.length} keywords`;
    });

    check(`market-index.json: ${at} versions are unique exact SemVer`, () => {
      const versions = plugin.versions;
      expect(Array.isArray(versions) && versions.length > 0, `${at}.versions must be a non-empty array`);
      const seen = new Set();
      for (const [position, version] of versions.entries()) {
        const entryAt = `${at}.versions[${position}]`;
        expect(isPlainObject(version), `${entryAt} must be an object`);
        expect(typeof version.version === "string" && SEMVER.test(version.version), `${entryAt}.version must be an exact SemVer version, got ${JSON.stringify(version.version)}`);
        expect(!seen.has(version.version), `${entryAt}.version duplicates ${version.version}`);
        seen.add(version.version);
      }
      return [...seen].join(", ");
    });

    check(`market-index.json: ${at} publishTimestamp is integer Unix seconds`, () => {
      const versions = Array.isArray(plugin.versions) ? plugin.versions : [];
      for (const [position, version] of versions.entries()) {
        const stamp = version?.publishTimestamp;
        const entryAt = `${at}.versions[${position}].publishTimestamp`;
        expect(
          typeof stamp === "number" && Number.isInteger(stamp) && stamp >= 0 && stamp < MAX_PUBLISH_TIMESTAMP,
          `${entryAt} must be an integer number of Unix seconds in [0, 10^11), got ${JSON.stringify(stamp)}`,
        );
      }
      return versions.map((version) => version?.publishTimestamp).join(", ");
    });

    check(`market-index.json: ${at} sources and engines are well formed`, () => {
      const versions = Array.isArray(plugin.versions) ? plugin.versions : [];
      for (const [position, version] of versions.entries()) {
        const entryAt = `${at}.versions[${position}]`;
        const source = version?.source;
        expect(isPlainObject(source), `${entryAt}.source must be an object`);
        expect(source.type === "npm" || source.type === "git", `${entryAt}.source.type must be "npm" or "git", got ${JSON.stringify(source.type)}`);
        if (source.type === "git") {
          canonicalHttpsUrl(source.url, `${entryAt}.source.url`);
          expect(/^[0-9a-f]{40}$/u.test(source.commit ?? ""), `${entryAt}.source.commit must be a lowercase 40-hex-digit commit SHA`);
        } else if (source.registry !== undefined) {
          canonicalHttpsUrl(source.registry, `${entryAt}.source.registry`);
        }
        const range = version?.engines?.dsh;
        if (range !== undefined) {
          expect(typeof range === "string" && range.trim() !== "", `${entryAt}.engines.dsh must be a non-empty string`);
          expect(!range.startsWith("workspace:"), `${entryAt}.engines.dsh must not be a workspace: range`);
        }
      }
      return versions.map((version) => version?.source?.type).join(", ");
    });
  });

  // Advisory, not fatal: the parallel release track may bump package.json before the
  // new version is indexed, so a lagging index is reported without turning the gate red.
  check("market-index.json: lists the package version from package.json (advisory)", () => {
    const version = pkg?.version;
    if (typeof version !== "string") return "package version unknown";
    const entry = plugins.find((plugin) => plugin?.name === pkg.name);
    if (entry === undefined) return `no index entry for ${pkg.name} yet`;
    const versions = (entry.versions ?? []).map((item) => item?.version);
    if (!versions.includes(version)) return `index lists ${versions.join(", ")}; ${pkg.name}@${version} is not indexed yet`;
    return `${pkg.name}@${version}`;
  });
}

/** Run the real validator when it is resolvable, so the gate matches what DSH reads. */
async function verifyWithParseMarketIndex() {
  const label = "market-index.json: passes parseMarketIndex";
  const candidates = ["@deepseek-ai/dsh-plugin-market-index"];
  const override = process.env.DSH_MARKET_INDEX_PATH;
  if (typeof override === "string" && override.trim() !== "") {
    candidates.push(pathToFileURL(path.resolve(root, override)).href);
  }

  let module;
  let resolvedWith;
  for (const candidate of candidates) {
    try {
      module = await import(candidate);
      resolvedWith = candidate;
      break;
    } catch (error) {
      if (candidate === candidates[candidates.length - 1]) {
        skip(label, `@deepseek-ai/dsh-plugin-market-index is not resolvable (${error.code ?? error.message})`);
        return;
      }
    }
  }
  if (typeof module?.parseMarketIndex !== "function") {
    record("fail", label, `${resolvedWith} does not export parseMarketIndex`);
    return;
  }

  let index;
  try {
    index = readJson("market-index.json");
  } catch (error) {
    record("fail", label, error.message);
    return;
  }

  const indexUrl = "https://raw.githubusercontent.com/xinghe-labs/dsh-easysearch/main/market-index.json";
  try {
    const parsed = module.parseMarketIndex(index, indexUrl);
    record("ok", label, `${resolvedWith} accepted ${parsed.plugins.length} plugin(s)`);
  } catch (error) {
    const where = error?.path ? `${error.path}: ` : "";
    record("fail", label, `${where}${error?.reason ?? error.message}`);
  }
}

// ---------------------------------------------------------------------------
// 4. client.js — browser bundle hygiene
// ---------------------------------------------------------------------------

/** Packages the DSH web host does not hand to client bundles. */
const CLIENT_FORBIDDEN_REQUIRES = [
  "@deepseek-ai/dsh-client-ui-primitives",
  "@deepseek-ai/dsh-client-ui-components",
  "@deepseek-ai/dsh-client-ui-core",
  "@deepseek-ai/dsh-client-ui-kit",
  "@deepseek-ai/dsh-client-react",
];
/** The only module the DSH web client sandbox provides to a bundle. */
const CLIENT_ALLOWED_REQUIRES = new Set(["react"]);
const JS_KEY = /^[A-Za-z_$][\w$]*$/u;

/** Slice `const <name> = { ... }` out of a source file with a string/comment-aware scan. */
function extractObjectLiteral(source, varName) {
  const marker = `const ${varName} = {`;
  const start = source.indexOf(marker);
  if (start === -1) throw new Error(`client.js is missing \`const ${varName} = {\``);
  let depth = 0;
  let quote = null;
  let escaped = false;
  for (let i = start + marker.length - 1; i < source.length; i += 1) {
    const ch = source[i];
    if (quote !== null) {
      if (escaped) { escaped = false; continue; }
      if (ch === "\\") { escaped = true; continue; }
      if (ch === quote) quote = null;
      continue;
    }
    if (ch === "/" && source[i + 1] === "/") {
      const newline = source.indexOf("\n", i);
      if (newline === -1) break;
      i = newline;
      continue;
    }
    if (ch === "\"" || ch === "'" || ch === "`") { quote = ch; continue; }
    if (ch === "{") depth += 1;
    else if (ch === "}") {
      depth -= 1;
      if (depth === 0) return source.slice(start + marker.length - 1, i + 1);
    }
  }
  throw new Error(`client.js \`${varName}\` object literal is not closed`);
}

/** Collect the top-level keys of a flat object literal (values are skipped). */
function extractObjectKeys(literal) {
  const inner = literal.slice(1, -1);
  const keys = [];
  let depth = 0;
  let quote = null;
  let escaped = false;
  let token = "";
  for (let i = 0; i < inner.length; i += 1) {
    const ch = inner[i];
    if (quote !== null) {
      if (escaped) { escaped = false; continue; }
      if (ch === "\\") { escaped = true; continue; }
      if (ch === quote) quote = null;
      continue;
    }
    if (ch === "/" && inner[i + 1] === "/") {
      const newline = inner.indexOf("\n", i);
      if (newline === -1) break;
      i = newline;
      token = "";
      continue;
    }
    if (ch === "\"" || ch === "'" || ch === "`") { quote = ch; continue; }
    if (ch === "{" || ch === "[" || ch === "(") { depth += 1; token = ""; continue; }
    if (ch === "}" || ch === "]" || ch === ")") { depth -= 1; token = ""; continue; }
    if (depth === 0 && ch === ":") {
      const key = token.trim();
      if (JS_KEY.test(key)) keys.push(key);
      token = "";
      continue;
    }
    if (depth === 0 && ch === ",") { token = ""; continue; }
    token += ch;
  }
  return keys;
}

function verifyClientHygiene() {
  let source;
  try {
    source = readFileSync(path.join(root, "client.js"), "utf8");
  } catch (error) {
    record("fail", "client.js is readable", error.message);
    return;
  }
  record("ok", "client.js is readable");

  check("client.js: matches deterministic build from client-src/", () => {
    const built = buildClientSource(root);
    const normalized = source.replace(/\r\n/g, "\n");
    expect(normalized === built, "client.js is out of sync with client-src/ (run `node scripts/build-client.mjs`)");
    return `${CLIENT_MODULES.length} source modules`;
  });

  check("client.js: en and zh string tables declare identical keys", () => {
    const enKeys = extractObjectKeys(extractObjectLiteral(source, "en"));
    const zhKeys = extractObjectKeys(extractObjectLiteral(source, "zh"));
    expect(enKeys.length > 0, "the en string table declares no keys");
    expect(zhKeys.length > 0, "the zh string table declares no keys");
    const enOnly = enKeys.filter((key) => !zhKeys.includes(key));
    const zhOnly = zhKeys.filter((key) => !enKeys.includes(key));
    expect(enOnly.length === 0, `zh is missing: ${enOnly.join(", ")}`);
    expect(zhOnly.length === 0, `en is missing: ${zhOnly.join(", ")}`);
    return `${enKeys.length} keys in both`;
  });

  check("client.js: requires only react, never a DSH UI primitive package", () => {
    const specifiers = [...source.matchAll(/\brequire\(\s*["'`]([^"'`]+)["'`]\s*\)/gu)].map((match) => match[1]);
    const banned = specifiers.filter((specifier) =>
      CLIENT_FORBIDDEN_REQUIRES.some((pkg) => specifier === pkg || specifier.startsWith(`${pkg}/`)),
    );
    expect(banned.length === 0, `client.js requires DSH UI primitives: ${[...new Set(banned)].join(", ")}`);
    const unexpected = specifiers.filter((specifier) => !CLIENT_ALLOWED_REQUIRES.has(specifier));
    expect(unexpected.length === 0, `client.js requires packages the DSH web host does not provide: ${[...new Set(unexpected)].join(", ")}`);
    return specifiers.length > 0 ? [...new Set(specifiers)].join(", ") : "no require() calls";
  });
}

// ---------------------------------------------------------------------------
// 5. npm pack — the published tarball contents
// ---------------------------------------------------------------------------

function packTarballPaths() {
  let raw;
  try {
    raw = execSync("npm pack --dry-run --json", {
      cwd: root,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
      env: { ...process.env, npm_config_loglevel: "silent" },
    });
  } catch (error) {
    const stderr = typeof error.stderr === "string" ? error.stderr.trim() : "";
    throw new Error(`npm pack --dry-run --json failed${stderr ? `: ${stderr}` : `: ${error.message}`}`);
  }
  const start = raw.indexOf("[");
  const end = raw.lastIndexOf("]");
  if (start === -1 || end === -1) throw new Error("npm pack --dry-run --json produced no JSON array");
  let parsed;
  try {
    parsed = JSON.parse(raw.slice(start, end + 1));
  } catch (error) {
    throw new Error(`cannot parse npm pack output: ${error.message}`);
  }
  const files = parsed?.[0]?.files;
  if (!Array.isArray(files)) throw new Error("npm pack output has no files array");
  return files.map((file) => String(file.path).replaceAll("\\", "/"));
}

function verifyTarball() {
  let packed;
  try {
    packed = packTarballPaths();
  } catch (error) {
    record("fail", "npm pack --dry-run --json succeeds", error.message);
    return;
  }
  record("ok", "npm pack --dry-run --json succeeds", `${packed.length} files`);
  const published = new Set(packed);

  check("tarball: ships every required runtime file", () => {
    const missing = REQUIRED_TARBALL_FILES.filter((file) => !published.has(file));
    expect(missing.length === 0, `missing from the tarball: ${missing.join(", ")}`);
    return `${REQUIRED_TARBALL_FILES.length} files`;
  });

  check("tarball: leaks no repository-only file", () => {
    const leaked = packed.filter((file) => {
      const normalized = file.replace(/^\.\//u, "");
      if (FORBIDDEN_TARBALL_DIRS.some((dir) => normalized.startsWith(dir))) return true;
      if (FORBIDDEN_TARBALL_FILES.includes(normalized)) return true;
      if (normalized === ".env" || path.posix.basename(normalized).startsWith(".env.")) return true;
      return FORBIDDEN_TARBALL_EXTENSIONS.some((extension) => normalized.endsWith(extension));
    });
    expect(leaked.length === 0, `forbidden paths in the tarball: ${leaked.join(", ")}`);
    return "no tests/.github/.env/scripts/docs/market-index.json/*.log/*.tgz";
  });
}

// ---------------------------------------------------------------------------
// Report
// ---------------------------------------------------------------------------

function report() {
  // Sections are derived from each label's prefix, so the order of checks stays readable.
  const width = Math.max(...results.map((entry) => entry.label.length), 10);
  console.log(`\ndsh-easysearch package verification — ${root}\n`);
  let lastSection = "";
  for (const entry of results) {
    const section = sectionOf(entry.label);
    if (section !== lastSection) {
      console.log(`  ${section}`);
      lastSection = section;
    }
    const marker = entry.status === "ok" ? "ok  " : entry.status === "skip" ? "skip" : "FAIL";
    const detail = entry.detail ? `  —  ${entry.detail}` : "";
    console.log(`    ${marker}  ${entry.label.padEnd(width)}${detail}`);
  }

  const failed = results.filter((entry) => entry.status === "fail");
  const skipped = results.filter((entry) => entry.status === "skip");
  const passed = results.filter((entry) => entry.status === "ok");
  console.log(`\n${passed.length} passed, ${failed.length} failed, ${skipped.length} skipped\n`);
  if (failed.length > 0) {
    for (const entry of failed) console.error(`FAILED: ${entry.label}${entry.detail ? ` — ${entry.detail}` : ""}`);
    process.exitCode = 1;
  }
}

function sectionOf(label) {
  const normalized = label.replace(/^\.\//u, "");
  if (normalized.startsWith("package.json")) return "package.json — DSH bundle contract";
  if (normalized.startsWith("cordis.patch.yml")) return "cordis.patch.yml — bundle patch";
  if (normalized.startsWith("market-index.json")) return "market-index.json — plugin market index format 1";
  if (normalized.startsWith("client.js")) return "client.js — browser bundle hygiene";
  if (normalized.startsWith("tarball") || normalized.startsWith("npm pack")) return "npm tarball — published contents";
  return "other";
}

verifyManifest();
verifyBundlePatch();
const manifest = (() => {
  try {
    return readJson("package.json");
  } catch {
    return undefined;
  }
})();
verifyMarketIndexShape(manifest);
await verifyWithParseMarketIndex();
verifyClientHygiene();
verifyTarball();
report();
