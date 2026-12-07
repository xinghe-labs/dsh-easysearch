/**
 * Standalone DSH provider restoration helper.
 *
 * Surgically removes `searchProvider: easy-websearch` and
 * `fetchProvider: easy-websearch` from DSH profile `cordis.patch.yml` files
 * without touching any third-party providers or disturbing comments/formatting.
 * Safe to invoke even after `dsh-easysearch` has been disabled or uninstalled.
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

export const OWNED_PROVIDER_IDS = Object.freeze({
  searchProvider: Object.freeze(["easy-websearch"]),
  fetchProvider: Object.freeze(["easy-websearch"]),
});

export function dshHomeDir(env = process.env) {
  return env.DSH_HOME && String(env.DSH_HOME).trim()
    ? String(env.DSH_HOME).trim()
    : path.join(os.homedir(), ".dsh");
}

/**
 * List DSH profile directories containing a `cordis.patch.yml` file.
 */
export function listProfiles(home = dshHomeDir()) {
  const profilesRoot = path.join(home, "profiles");
  if (!fs.existsSync(profilesRoot)) return [];
  const entries = fs.readdirSync(profilesRoot, { withFileTypes: true });
  const result = [];
  for (const entry of entries) {
    if (!entry.isDirectory()) continue;
    const patchPath = path.join(profilesRoot, entry.name, "cordis.patch.yml");
    if (fs.existsSync(patchPath)) {
      result.push({ profile: entry.name, patchPath });
    }
  }
  return result.sort((a, b) => a.profile.localeCompare(b.profile));
}

function unquoteYamlScalar(raw) {
  const trimmed = String(raw || "").trim();
  const commentIdx = trimmed.search(/\s+#/);
  const withoutComment = commentIdx >= 0 ? trimmed.slice(0, commentIdx).trim() : trimmed;
  if (
    (withoutComment.startsWith('"') && withoutComment.endsWith('"'))
    || (withoutComment.startsWith("'") && withoutComment.endsWith("'"))
  ) {
    return withoutComment.slice(1, -1).trim();
  }
  return withoutComment;
}

/**
 * Remove only `easy-websearch` provider lines under `- id: web` -> `config:`.
 * Returns `{ changed, removedKeys, content }`.
 */
export function stripOwnedProvidersFromPatch(text) {
  const eol = text.includes("\r\n") ? "\r\n" : "\n";
  const lines = text.split(/\r?\n/);
  const out = [];
  const removedKeys = [];

  let inWebBlock = false;
  let webBlockIndent = -1;
  let inWebConfig = false;
  let webConfigIndent = -1;

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    const trimmed = line.trim();
    const indent = line.length - line.trimStart().length;

    // Detect start of a new top-level/list item block
    const listItemMatch = line.match(/^(\s*)-\s+(.*)$/);
    if (listItemMatch) {
      const itemIndent = listItemMatch[1].length;
      const rest = listItemMatch[2].trim();
      if (inWebBlock && itemIndent <= webBlockIndent) {
        inWebBlock = false;
        inWebConfig = false;
      }
      const idMatch = rest.match(/^id:\s*(.+)$/);
      if (idMatch && unquoteYamlScalar(idMatch[1]) === "web") {
        inWebBlock = true;
        webBlockIndent = itemIndent;
        inWebConfig = false;
        webConfigIndent = -1;
      }
      out.push(line);
      continue;
    }

    if (inWebBlock && trimmed && !trimmed.startsWith("#")) {
      if (indent <= webBlockIndent) {
        inWebBlock = false;
        inWebConfig = false;
      } else if (inWebConfig && indent <= webConfigIndent) {
        inWebConfig = false;
      }
    }

    if (inWebBlock && !inWebConfig) {
      const idMatch = trimmed.match(/^id:\s*(.+)$/);
      if (idMatch && unquoteYamlScalar(idMatch[1]) !== "web") {
        inWebBlock = false;
        out.push(line);
        continue;
      }
      if (/^config:\s*(?:#.*)?$/.test(trimmed)) {
        inWebConfig = true;
        webConfigIndent = indent;
        out.push(line);
        continue;
      }
    }

    if (inWebBlock && inWebConfig && trimmed && !trimmed.startsWith("#")) {
      const kvMatch = trimmed.match(/^(searchProvider|fetchProvider):\s*(.+)$/);
      if (kvMatch) {
        const key = kvMatch[1];
        const value = unquoteYamlScalar(kvMatch[2]);
        if (OWNED_PROVIDER_IDS[key]?.includes(value)) {
          removedKeys.push(key);
          continue;
        }
      }
    }

    out.push(line);
  }

  const changed = removedKeys.length > 0;
  return {
    changed,
    removedKeys,
    content: changed ? out.join(eol) : text,
  };
}

/**
 * Restore one or all DSH profiles under `home`.
 */
export function restoreProfiles({
  home = dshHomeDir(),
  profile = "",
  dryRun = false,
  backup = true,
} = {}) {
  const candidates = profile
    ? [{ profile, patchPath: path.join(home, "profiles", profile, "cordis.patch.yml") }]
    : listProfiles(home);

  const results = [];
  for (const item of candidates) {
    if (!fs.existsSync(item.patchPath)) {
      results.push({
        profile: item.profile,
        patchPath: item.patchPath,
        status: "missing",
        removedKeys: [],
        backupPath: null,
      });
      continue;
    }
    const before = fs.readFileSync(item.patchPath, "utf8");
    const stripped = stripOwnedProvidersFromPatch(before);
    if (!stripped.changed) {
      results.push({
        profile: item.profile,
        patchPath: item.patchPath,
        status: "clean",
        removedKeys: [],
        backupPath: null,
      });
      continue;
    }
    let backupPath = null;
    if (!dryRun) {
      if (backup) {
        backupPath = `${item.patchPath}.bak.${Date.now()}`;
        fs.writeFileSync(backupPath, before, "utf8");
      }
      fs.writeFileSync(item.patchPath, stripped.content, "utf8");
    }
    results.push({
      profile: item.profile,
      patchPath: item.patchPath,
      status: dryRun ? "would-restore" : "restored",
      removedKeys: stripped.removedKeys,
      backupPath,
    });
  }
  return results;
}
