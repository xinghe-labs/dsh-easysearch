#!/usr/bin/env node
/**
 * Zero-dependency deterministic bundler for `client-src/` -> `client.js`.
 *
 * DeepSeek Harness loads `dsh.client` (`./client.js`) as a single self-contained
 * browser file through `window.__ModuleLoader__.load(...)`. Keeping the authored
 * source split into focused ES modules under `client-src/` lets us maintain and
 * unit-test frontend code cleanly while shipping a zero-build runtime artifact.
 *
 * Usage:
 *   node scripts/build-client.mjs          # regenerate client.js
 *   node scripts/build-client.mjs --check  # exit 1 if client.js is out of sync
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

/** Ordered module manifest — dependency order matches runtime evaluation order. */
export const CLIENT_MODULES = Object.freeze([
  "client-src/constants.js",
  "client-src/i18n.js",
  "client-src/styles.js",
  "client-src/api.js",
  "client-src/config.js",
  "client-src/components/primitives.js",
  "client-src/components/credentials.js",
  "client-src/components/engine-matrix.js",
  "client-src/components/diagnostics.js",
  "client-src/components/activity.js",
  "client-src/components/settings-page.js",
  "client-src/index.js",
]);

/**
 * Strip inter-module ESM `import` / `export` syntax from a `client-src/` file so
 * it can live cleanly inside the single `window.__ModuleLoader__.load` factory.
 */
export function stripModuleWrapper(source, relPath) {
  const normalized = String(source || "").replace(/\r\n/g, "\n");
  const lines = normalized.split("\n");
  const out = [];
  let inImport = false;
  let inReExport = false;

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];

    if (inImport) {
      if (/\bfrom\s+["'][^"']+["']\s*;?\s*$/.test(line)) {
        inImport = false;
      }
      continue;
    }

    if (inReExport) {
      if (/\}\s*(?:from\s+["'][^"']+["'])?\s*;?\s*$/.test(line)) {
        inReExport = false;
      }
      continue;
    }

    if (/^\s*import\s+/.test(line)) {
      if (!/\bfrom\s+["'][^"']+["']\s*;?\s*$/.test(line) && !/^\s*import\s+["'][^"']+["']\s*;?\s*$/.test(line)) {
        inImport = true;
      }
      continue;
    }

    if (/^\s*export\s+\{/.test(line)) {
      if (!/\}\s*(?:from\s+["'][^"']+["'])?\s*;?\s*$/.test(line)) {
        inReExport = true;
      }
      continue;
    }

    if (/^\s*export\s+default\s+/.test(line)) {
      throw new Error(`${relPath}:${i + 1}: use named exports inside client-src/ (found export default)`);
    }

    out.push(line.replace(/^(\s*)export\s+(?=(?:async\s+)?function\b|const\b|let\b|var\b|class\b)/, "$1"));
  }

  return out.join("\n").trim();
}

function indentBlock(text, spaces = 6) {
  const prefix = " ".repeat(spaces);
  return text
    .split("\n")
    .map((line) => (line.length > 0 ? prefix + line : ""))
    .join("\n");
}

/** Assemble the deterministic `client.js` bundle string from `client-src/`. */
export function buildClientSource(rootDir = REPO_ROOT) {
  const sections = [];
  for (const relPath of CLIENT_MODULES) {
    const absPath = path.join(rootDir, relPath);
    if (!fs.existsSync(absPath)) {
      throw new Error(`Missing client source module: ${relPath}`);
    }
    const raw = fs.readFileSync(absPath, "utf8");
    const stripped = stripModuleWrapper(raw, relPath);
    sections.push(`      // ── ${relPath} ───────────────────────────────────────────\n${indentBlock(stripped, 6)}`);
  }

  return [
    "/**",
    " * dsh-easysearch — browser half.",
    " *",
    " * GENERATED FILE — edit modules under `client-src/` and run:",
    " *   node scripts/build-client.mjs",
    " *",
    " * Native, zero-build Visual Settings UI for DeepSeek Harness. Only `react` is",
    " * required; the component tree uses `React.createElement` directly.",
    " */",
    "(function () {",
    "  if (typeof window === \"undefined\" || !window.__ModuleLoader__ || typeof window.__ModuleLoader__.load !== \"function\") {",
    "    return;",
    "  }",
    "",
    "  window.__ModuleLoader__.load({",
    "    id: \"dsh-easysearch\",",
    "    factory(require) {",
    "      const React = require(\"react\");",
    "      const h = React.createElement;",
    "      const noop = () => {};",
    "      const useState = typeof React.useState === \"function\" ? React.useState : (initial) => [typeof initial === \"function\" ? initial() : initial, noop];",
    "      const useEffect = typeof React.useEffect === \"function\" ? React.useEffect : noop;",
    "      const HAS_USE_SYNC_EXTERNAL_STORE = typeof React.useSyncExternalStore === \"function\";",
    "",
    sections.join("\n\n"),
    "",
    "      return CLIENT_EXPORTS;",
    "    },",
    "  });",
    "})();",
    "",
  ].join("\n");
}

function main() {
  const checkOnly = process.argv.includes("--check");
  const outPath = path.join(REPO_ROOT, "client.js");
  const built = buildClientSource(REPO_ROOT);

  if (checkOnly) {
    if (!fs.existsSync(outPath)) {
      console.error("client.js is missing. Run `node scripts/build-client.mjs`.");
      process.exit(1);
    }
    const current = fs.readFileSync(outPath, "utf8").replace(/\r\n/g, "\n");
    if (current !== built) {
      console.error("client.js is out of sync with client-src/. Run `node scripts/build-client.mjs`.");
      process.exit(1);
    }
    console.log(`client.js is up to date (${CLIENT_MODULES.length} source modules, ${built.length} bytes).`);
    return;
  }

  fs.writeFileSync(outPath, built, "utf8");
  console.log(`Built client.js from ${CLIENT_MODULES.length} modules (${built.length} bytes).`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main();
}
