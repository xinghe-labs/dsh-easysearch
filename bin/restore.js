#!/usr/bin/env node
/**
 * dsh-easysearch-restore — Restore DSH `web` provider overrides written by dsh-easysearch.
 *
 * Usage:
 *   npx dsh-easysearch-restore [--profile <name>] [--home <dir>] [--dry-run] [--no-backup]
 */
import { dshHomeDir, restoreProfiles } from "../src/restore.js";

function parseArgs(argv) {
  const opts = {
    home: dshHomeDir(),
    profile: "",
    dryRun: false,
    backup: true,
    help: false,
  };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "-h" || arg === "--help") {
      opts.help = true;
    } else if (arg === "--dry-run") {
      opts.dryRun = true;
    } else if (arg === "--no-backup") {
      opts.backup = false;
    } else if (arg === "--profile" && argv[i + 1]) {
      opts.profile = argv[i + 1];
      i += 1;
    } else if (arg === "--home" && argv[i + 1]) {
      opts.home = argv[i + 1];
      i += 1;
    }
  }
  return opts;
}

const opts = parseArgs(process.argv.slice(2));
if (opts.help) {
  console.log(
    "Usage: dsh-easysearch-restore [--profile <name>] [--home <dir>] [--dry-run] [--no-backup]\n"
    + "\n"
    + "Surgically removes searchProvider/fetchProvider overrides set to \"easy-websearch\"\n"
    + "from DSH profile cordis.patch.yml files while leaving third-party providers untouched.",
  );
  process.exit(0);
}

const results = restoreProfiles(opts);
if (results.length === 0) {
  console.log(`[dsh-easysearch-restore] No DSH profiles found under ${opts.home}`);
  process.exit(0);
}

for (const r of results) {
  if (r.status === "restored") {
    console.log(
      `[dsh-easysearch-restore] Restored profile "${r.profile}": removed ${r.removedKeys.join(", ")}`
      + (r.backupPath ? ` (backup: ${r.backupPath})` : ""),
    );
  } else if (r.status === "would-restore") {
    console.log(
      `[dsh-easysearch-restore] [dry-run] Would restore profile "${r.profile}": remove ${r.removedKeys.join(", ")}`,
    );
  } else if (r.status === "missing") {
    console.log(`[dsh-easysearch-restore] Profile "${r.profile}" has no cordis.patch.yml at ${r.patchPath}`);
  } else {
    console.log(`[dsh-easysearch-restore] Profile "${r.profile}" is already clean`);
  }
}
