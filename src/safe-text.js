/**
 * Unicode-safe text sanitization and untrusted-content boundary helpers.
 *
 * Prevents lone UTF-16 surrogates from entering persistent DSH session history
 * and neutralizes forged `<untrusted-web-content>` tags inside external pages.
 */

const DEFAULT_TAG = "untrusted-web-content";

/**
 * Remove lone UTF-16 surrogates while preserving valid surrogate pairs (emoji, CJK Ext-B+).
 */
export function stripLoneSurrogates(input) {
  const str = String(input ?? "");
  if (!str) return "";
  let out = "";
  let lastIndex = 0;
  for (let i = 0; i < str.length; i += 1) {
    const code = str.charCodeAt(i);
    if (code >= 0xd800 && code <= 0xdbff) {
      const next = i + 1 < str.length ? str.charCodeAt(i + 1) : 0;
      if (next >= 0xdc00 && next <= 0xdfff) {
        i += 1;
        continue;
      }
      out += str.slice(lastIndex, i);
      lastIndex = i + 1;
    } else if (code >= 0xdc00 && code <= 0xdfff) {
      out += str.slice(lastIndex, i);
      lastIndex = i + 1;
    }
  }
  if (lastIndex === 0) return str;
  return out + str.slice(lastIndex);
}

/**
 * Truncate text by Unicode code points without splitting surrogate pairs.
 */
export function truncateCodePoints(input, maxCodePoints, ellipsis = "…") {
  const clean = stripLoneSurrogates(input);
  const limit = Number.isFinite(maxCodePoints) ? Math.max(0, Math.trunc(maxCodePoints)) : 0;
  if (limit === 0) return "";
  let count = 0;
  let cutIndex = clean.length;
  for (let i = 0; i < clean.length; ) {
    const cp = clean.codePointAt(i);
    const step = cp > 0xffff ? 2 : 1;
    if (count === limit) {
      cutIndex = i;
      break;
    }
    count += 1;
    i += step;
  }
  if (cutIndex >= clean.length) return clean;
  return clean.slice(0, cutIndex) + ellipsis;
}

/**
 * Sanitize external text and strip any forged boundary tags matching `tagName`.
 */
export function sanitizeUntrustedContent(input, tagName = DEFAULT_TAG) {
  const clean = stripLoneSurrogates(input);
  const escaped = String(tagName || DEFAULT_TAG).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const forgedRe = new RegExp(`<\\s*\\/?\\s*${escaped}(?:\\s[^>]*)?>`, "gi");
  return clean.replace(forgedRe, "");
}

/**
 * Wrap external tool output in an explicit untrusted boundary tag after stripping
 * lone surrogates and forged tags.
 */
export function wrapUntrustedContent(input, tagName = DEFAULT_TAG) {
  const safeTag = String(tagName || DEFAULT_TAG).replace(/[^a-zA-Z0-9_-]/g, "") || DEFAULT_TAG;
  const body = sanitizeUntrustedContent(input, safeTag);
  return `<${safeTag}>\n${body}\n</${safeTag}>`;
}
