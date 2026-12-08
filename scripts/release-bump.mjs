#!/usr/bin/env node
/**
 * dsh-easysearch release bump — keep every version declaration in lockstep.
 *
 * Zero external dependencies and pure ESM, so it runs on every CI runner.
 *
 * Usage:
 *   node scripts/release-bump.mjs <version> [--dry-run] [--skip-lock] [--verify]
 *
 * The script validates `<version>` as exact SemVer (no leading `v`) and updates:
 *   - package.json        "version"
 *   - index.js            the two PKG_VERSION fallback literals
 *   - src/bridge.js       the createBridgeRoutes({ version }) default
 *   - client.js           FALLBACK_VERSION ("v" + version)
 *   - market-index.json   plugins[0].versions, idempotently prepended
 *
 * Unless --dry-run or --skip-lock is passed it also refreshes package-lock.json
 * with `npm install --package-lock-only`. With --verify it runs the package gate
 * and the plugin test suite.
 */

import { spawnSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildClientSource } from "./build-client.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SEMVER = /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/u;
const VERSION_LITERAL = /\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?/gu;

const OPTIONS = {
  dryRun: false,
  skipLock: false,
  verify: false,
  help: false,
};

class ReleaseBumpError extends Error {}

function fail(message) {
  throw new ReleaseBumpError(message);
}

function parseArgs(argv) {
  const positionals = [];
  for (const arg of argv) {
    if (arg === "--help" || arg === "-h") {
      OPTIONS.help = true;
    } else if (arg === "--dry-run") {
      OPTIONS.dryRun = true;
    } else if (arg === "--skip-lock") {
      OPTIONS.skipLock = true;
    } else if (arg === "--verify") {
      OPTIONS.verify = true;
    } else if (arg.startsWith("-")) {
      fail(`Unknown option: ${arg}`);
    } else {
      positionals.push(arg);
    }
  }
  if (OPTIONS.help) return;
  if (positionals.length === 0) fail("Missing <version> argument.");
  if (positionals.length > 1) fail(`Expected one <version> argument, got ${positionals.length}.`);
  return positionals[0];
}

function printHelp() {
  console.log(`dsh-easysearch release bump

Usage:
  node scripts/release-bump.mjs <version> [options]

Arguments:
  <version>       Exact SemVer to release, e.g. 0.2.0 or 0.2.0-rc.1.
                  A leading "v" is rejected.

Options:
  --dry-run       Show the planned changes without writing files or running npm.
  --skip-lock     Do not run \`npm install --package-lock-only\`.
  --verify        After writing, run:
                    node scripts/verify-package.mjs
                    node --test tests/plugin.test.mjs
  -h, --help      Show this help.

Files updated:
  package.json        "version"
  index.js            PKG_VERSION fallback literals
  src/bridge.js       createBridgeRoutes({ version }) default
  client.js           FALLBACK_VERSION ("v" + version)
  market-index.json   plugins[0].versions (idempotent prepend)

Examples:
  node scripts/release-bump.mjs 0.2.0 --verify
  node scripts/release-bump.mjs 0.2.0-rc.1 --dry-run
`);
}

function readText(file) {
  try {
    return readFileSync(path.join(ROOT, file), "utf8");
  } catch (error) {
    fail(`Cannot read ${file}: ${error instanceof Error ? error.message : String(error)}`);
  }
}

function writeText(file, content) {
  writeFileSync(path.join(ROOT, file), content, "utf8");
}

function parseJson(file, text) {
  try {
    return JSON.parse(text);
  } catch (error) {
    fail(`${file} is not valid JSON: ${error instanceof Error ? error.message : String(error)}`);
  }
}

/** Replace one match; refuse to guess when the expected anchor is missing or duplicated. */
function replaceExactlyOnce(text, regex, replacement, label) {
  const matches = text.match(new RegExp(regex.source, regex.flags.includes("g") ? regex.flags : `${regex.flags}g`));
  if (!matches || matches.length !== 1) {
    fail(`Expected exactly one ${label}, found ${matches ? matches.length : 0}.`);
  }
  return text.replace(regex, replacement);
}

function planPackageJson(version) {
  const before = readText("package.json");
  const pkg = parseJson("package.json", before);
  const after = replaceExactlyOnce(
    before,
    /("version"\s*:\s*")[^"]*(")/u,
    `$1${version}$2`,
    'package.json "version" field',
  );
  const parsed = parseJson("package.json", after);
  if (parsed.version !== version) fail(`package.json rewrite produced ${JSON.stringify(parsed.version)}.`);
  const detail = pkg.version === version ? `already ${version}` : `${pkg.version} -> ${version}`;
  return { file: "package.json", before, after, detail };
}

function planIndexJs(version) {
  const before = readText("index.js");
  const startMarker = "const PKG_VERSION = (() => {";
  const endMarker = "})();";
  const start = before.indexOf(startMarker);
  const end = start < 0 ? -1 : before.indexOf(endMarker, start);
  if (start < 0 || end < 0) fail("index.js: PKG_VERSION block not found.");

  const body = before.slice(start, end + endMarker.length);
  const found = body.match(VERSION_LITERAL);
  if (!found || found.length === 0) fail("index.js: PKG_VERSION fallback literal not found.");

  const nextBody = body.replace(VERSION_LITERAL, version);
  const after = `${before.slice(0, start)}${nextBody}${before.slice(end + endMarker.length)}`;
  const unique = [...new Set(found)].join(", ");
  const detail = found.every((item) => item === version)
    ? `already ${version} (${found.length} fallback literals)`
    : `${unique} -> ${version} (${found.length} fallback literals)`;
  return { file: "index.js", before, after, detail };
}

function planBridgeJs(version) {
  const before = readText("src/bridge.js");
  const regex = /(\n\s*version\s*=\s*")[^"]+("\s*,)/u;
  const match = before.match(regex);
  if (!match) fail("src/bridge.js: createBridgeRoutes({ version }) default not found.");
  const current = match[0].match(/"([^"]+)"/u)?.[1] ?? "unknown";
  const after = replaceExactlyOnce(before, regex, `$1${version}$2`, "src/bridge.js version default");
  const detail = current === version ? `already ${version}` : `${current} -> ${version}`;
  return { file: "src/bridge.js", before, after, detail };
}

function planClientConstantsJs(version) {
  const rel = "client-src/constants.js";
  const before = readText(rel);
  const regex = /(FALLBACK_VERSION\s*=\s*")v?\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?("\s*;)/u;
  const match = before.match(regex);
  if (!match) fail(`${rel}: FALLBACK_VERSION not found.`);
  const current = match[0].match(/"([^"]+)"/u)?.[1] ?? "unknown";
  const after = replaceExactlyOnce(before, regex, `$1v${version}$2`, `${rel} FALLBACK_VERSION`);
  const detail = current === `v${version}` ? `already v${version}` : `${current} -> v${version}`;
  return { file: rel, before, after, detail };
}

function planClientJs(version) {
  const before = readText("client.js");
  const regex = /(FALLBACK_VERSION\s*=\s*")v?\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?("\s*;)/u;
  const current = before.match(regex)?.[0]?.match(/"([^"]+)"/u)?.[1] ?? "unknown";
  const after = OPTIONS.dryRun
    ? replaceExactlyOnce(before, regex, `$1v${version}$2`, "client.js FALLBACK_VERSION")
    : buildClientSource(ROOT);
  const detail = current === `v${version}` && after === before
    ? `already v${version}`
    : `${current} -> v${version} (rebuilt from client-src/)`;
  return { file: "client.js", before, after, detail };
}

function planMarketIndex(version) {
  const before = readText("market-index.json");
  const index = parseJson("market-index.json", before);
  const plugin = Array.isArray(index?.plugins) ? index.plugins[0] : undefined;
  if (!plugin || typeof plugin !== "object") fail("market-index.json: plugins[0] not found.");
  if (!Array.isArray(plugin.versions)) fail("market-index.json: plugins[0].versions must be an array.");

  const existing = plugin.versions.find((entry) => entry && entry.version === version);
  const publishTimestamp = existing && Number.isInteger(existing.publishTimestamp)
    ? existing.publishTimestamp
    : Math.floor(Date.now() / 1000);
  const entry = {
    version,
    publishTimestamp,
    engines: { dsh: ">=0.2.0" },
    source: { type: "npm" },
  };

  // Deduplicate by version, then move the (possibly existing) entry to the front.
  // Reusing the existing timestamp makes a second run byte-identical.
  plugin.versions = [entry, ...plugin.versions.filter((item) => !(item && item.version === version))];
  const after = `${JSON.stringify(index, null, 2)}\n`;
  const detail = after === before
    ? `already at top (${version})`
    : existing
      ? `prepended ${version} (replaced existing entry)`
      : `prepended ${version}`;
  return { file: "market-index.json", before, after, detail };
}

function pad(value, width) {
  return String(value).padEnd(width, " ");
}

function printTable(title, rows) {
  const headers = ["FILE", "STATUS", "DETAIL"];
  const values = rows.map((row) => [row.file, row.status, row.detail]);
  const widths = headers.map((header, column) => Math.max(
    header.length,
    ...values.map((row) => String(row[column]).length),
  ));

  console.log(`\n${title}`);
  console.log(`  ${headers.map((header, column) => pad(header, widths[column])).join("  ")}`);
  console.log(`  ${widths.map((width) => "-".repeat(width)).join("  ")}`);
  for (const row of values) {
    console.log(`  ${row.map((value, column) => pad(value, widths[column])).join("  ")}`);
  }
}

function runCommand(label, command, args) {
  console.log(`\n$ ${[command, ...args].join(" ")}`);
  const result = spawnSync(command, args, {
    cwd: ROOT,
    stdio: "inherit",
    shell: process.platform === "win32" && command === "npm",
  });
  if (result.error) return { ok: false, detail: result.error.message };
  if (result.status !== 0) return { ok: false, detail: `exit code ${result.status}` };
  return { ok: true, detail: label };
}

function main() {
  const version = parseArgs(process.argv.slice(2));
  if (OPTIONS.help) {
    printHelp();
    return;
  }

  if (typeof version !== "string" || version.length === 0) fail("Missing <version> argument.");
  if (/^v/iu.test(version)) fail(`Version must not start with "v": ${version}`);
  if (!SEMVER.test(version)) {
    fail(`Invalid version ${JSON.stringify(version)}. Expected exact SemVer, e.g. 0.2.0 or 0.2.0-rc.1.`);
  }

  const plans = [
    planPackageJson(version),
    planIndexJs(version),
    planBridgeJs(version),
    planClientConstantsJs(version),
    planMarketIndex(version),
  ];

  const fileRows = [];
  for (const plan of plans) {
    const changed = plan.after !== plan.before;
    if (changed && !OPTIONS.dryRun) writeText(plan.file, plan.after);
    fileRows.push({
      file: plan.file,
      status: changed ? (OPTIONS.dryRun ? "planned" : "updated") : "unchanged",
      detail: plan.detail,
    });
  }
  const clientPlan = planClientJs(version);
  const clientChanged = clientPlan.after !== clientPlan.before;
  if (clientChanged && !OPTIONS.dryRun) writeText(clientPlan.file, clientPlan.after);
  fileRows.push({
    file: clientPlan.file,
    status: clientChanged ? (OPTIONS.dryRun ? "planned" : "updated") : "unchanged",
    detail: clientPlan.detail,
  });

  const verificationRows = [];
  let failed = "";

  if (OPTIONS.dryRun) {
    fileRows.push({ file: "package-lock.json", status: "skipped", detail: "dry run" });
  } else if (OPTIONS.skipLock) {
    fileRows.push({ file: "package-lock.json", status: "skipped", detail: "--skip-lock" });
  } else {
    const lock = runCommand("npm install --package-lock-only", "npm", ["install", "--package-lock-only"]);
    fileRows.push({
      file: "package-lock.json",
      status: lock.ok ? "updated" : "failed",
      detail: lock.ok ? "npm install --package-lock-only" : lock.detail,
    });
    if (!lock.ok) failed = "package-lock.json refresh failed";
  }

  if (OPTIONS.verify) {
    if (OPTIONS.dryRun) {
      verificationRows.push({ file: "scripts/verify-package.mjs", status: "skipped", detail: "dry run" });
      verificationRows.push({ file: "tests/plugin.test.mjs", status: "skipped", detail: "dry run" });
    } else {
      const packageGate = runCommand("verify-package.mjs", process.execPath, ["scripts/verify-package.mjs"]);
      verificationRows.push({
        file: "scripts/verify-package.mjs",
        status: packageGate.ok ? "passed" : "failed",
        detail: packageGate.detail,
      });
      const tests = runCommand("test suite", process.execPath, [
        "--test",
        "tests/plugin.test.mjs",
        "tests/client.test.mjs",
        "tests/browser-live.test.mjs",
      ]);
      verificationRows.push({
        file: "tests/*.test.mjs",
        status: tests.ok ? "passed" : "failed",
        detail: tests.detail,
      });
      if (!packageGate.ok && !failed) failed = "package verification failed";
      if (!tests.ok && !failed) failed = "plugin tests failed";
    }
  }

  console.log(`\ndsh-easysearch release bump${OPTIONS.dryRun ? " (dry run)" : ""} -> ${version}`);
  printTable("Files", fileRows);
  if (verificationRows.length > 0) printTable("Verification", verificationRows);

  if (failed) {
    console.error(`\nrelease-bump failed: ${failed}`);
    process.exitCode = 1;
    return;
  }
  console.log(OPTIONS.dryRun
    ? "\nDry run complete. No files were written and no commands were executed."
    : `\nDone. ${version} is consistent across the release surface.`);
}

try {
  main();
} catch (error) {
  const message = error instanceof Error ? error.message : String(error);
  console.error(`\nrelease-bump: ${message}`);
  if (error instanceof ReleaseBumpError) {
    console.error("Run `node scripts/release-bump.mjs --help` for usage.");
  }
  process.exitCode = 1;
}
