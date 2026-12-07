/**
 * Optional API key management bridged to DSH's host `credentials` service.
 *
 * Security invariants:
 *   - Only whitelisted env-var refs can be inspected, written, or deleted.
 *   - Status responses NEVER return raw secret values — only `configured` + `source`.
 *   - Resolution priority: DSH credentials center -> process.env.
 */

export const CREDENTIAL_SPECS = Object.freeze([
  Object.freeze({
    id: "exa",
    ref: "EXA_API_KEY",
    label: "Exa",
    role: "search+fetch",
    docsUrl: "https://dashboard.exa.ai/api-keys",
  }),
  Object.freeze({
    id: "tavily",
    ref: "TAVILY_API_KEY",
    label: "Tavily",
    role: "search",
    docsUrl: "https://app.tavily.com/home",
  }),
  Object.freeze({
    id: "firecrawl",
    ref: "FIRECRAWL_API_KEY",
    label: "Firecrawl",
    role: "search+fetch",
    docsUrl: "https://www.firecrawl.dev/app/api-keys",
  }),
  Object.freeze({
    id: "serper",
    ref: "SERPER_API_KEY",
    label: "Serper (Google)",
    role: "search",
    docsUrl: "https://serper.dev/api-key",
  }),
  Object.freeze({
    id: "brave",
    ref: "BRAVE_API_KEY",
    label: "Brave Search",
    role: "search",
    docsUrl: "https://api-dashboard.search.brave.com/",
  }),
  Object.freeze({
    id: "jina",
    ref: "JINA_API_KEY",
    label: "Jina Reader",
    role: "fetch",
    docsUrl: "https://jina.ai/reader/",
  }),
  Object.freeze({
    id: "bocha",
    ref: "BOCHA_API_KEY",
    label: "Bocha (博查)",
    role: "search",
    docsUrl: "https://open.bochaai.com/",
  }),
  Object.freeze({
    id: "parallel",
    ref: "PARALLEL_API_KEY",
    label: "Parallel",
    role: "search+fetch",
    docsUrl: "https://platform.parallel.ai/",
  }),
  Object.freeze({
    id: "perplexity",
    ref: "PERPLEXITY_API_KEY",
    label: "Perplexity",
    role: "search",
    docsUrl: "https://www.perplexity.ai/settings/api",
  }),
  Object.freeze({
    id: "googleApiKey",
    ref: "GOOGLE_API_KEY",
    label: "Google CSE Key",
    role: "search",
    docsUrl: "https://console.cloud.google.com/apis/credentials",
  }),
  Object.freeze({
    id: "googleCx",
    ref: "GOOGLE_CX",
    label: "Google CSE CX",
    role: "search",
    docsUrl: "https://programmablesearchengine.google.com/",
  }),
]);

export const ALLOWED_CREDENTIAL_REFS = Object.freeze(
  new Set(CREDENTIAL_SPECS.map((spec) => spec.ref)),
);

export function isAllowedCredentialRef(ref) {
  return typeof ref === "string" && ALLOWED_CREDENTIAL_REFS.has(ref);
}

/**
 * Inspect all whitelisted credential refs without ever exposing secret values.
 */
export async function getCredentialStatus(credentials, env = process.env) {
  const hasService = Boolean(credentials && typeof credentials.describe === "function");
  const items = [];
  for (const spec of CREDENTIAL_SPECS) {
    let credConfigured = false;
    let writable = false;
    if (hasService) {
      try {
        const info = await credentials.describe(spec.ref);
        credConfigured = Boolean(info && info.configured === true);
        writable = Boolean(info && info.writable !== false);
      } catch {
        credConfigured = false;
        writable = false;
      }
    }
    const envConfigured = typeof env?.[spec.ref] === "string" && env[spec.ref].trim().length > 0;
    const source = credConfigured ? "credentials" : envConfigured ? "env" : "none";
    items.push({
      id: spec.id,
      ref: spec.ref,
      label: spec.label,
      role: spec.role,
      docsUrl: spec.docsUrl,
      configured: source !== "none",
      source,
      writable: hasService && typeof credentials.set === "function" ? writable : false,
    });
  }
  return {
    available: hasService,
    writable: hasService && typeof credentials.set === "function",
    items,
  };
}

/**
 * Save a secret value to DSH's credentials center for a whitelisted ref.
 */
export async function setCredential(credentials, ref, value) {
  if (!isAllowedCredentialRef(ref)) {
    const err = new Error(`Unsupported credential ref: ${String(ref)}`);
    err.code = "CREDENTIAL_REF_DENIED";
    throw err;
  }
  if (!credentials || typeof credentials.set !== "function") {
    const err = new Error("DSH credentials service is unavailable");
    err.code = "CREDENTIALS_UNAVAILABLE";
    throw err;
  }
  const trimmed = typeof value === "string" ? value.trim() : "";
  if (!trimmed) {
    const err = new Error("Credential value must be a non-empty string");
    err.code = "INVALID_CREDENTIAL_VALUE";
    throw err;
  }
  await credentials.set(ref, trimmed);
  return { ok: true, ref };
}

/**
 * Remove a secret from DSH's credentials center for a whitelisted ref.
 */
export async function unsetCredential(credentials, ref) {
  if (!isAllowedCredentialRef(ref)) {
    const err = new Error(`Unsupported credential ref: ${String(ref)}`);
    err.code = "CREDENTIAL_REF_DENIED";
    throw err;
  }
  if (!credentials || typeof credentials.unset !== "function") {
    const err = new Error("DSH credentials service is unavailable");
    err.code = "CREDENTIALS_UNAVAILABLE";
    throw err;
  }
  await credentials.unset(ref);
  return { ok: true, ref };
}

/**
 * Resolve configured secrets from DSH's credentials center into an isolated env
 * map (DSH credentials center takes precedence over process.env).
 */
export async function resolveCredentialEnv(credentials) {
  const resolved = {};
  if (!credentials || typeof credentials.resolve !== "function") return resolved;
  for (const spec of CREDENTIAL_SPECS) {
    try {
      const entry = await credentials.resolve(spec.ref);
      const val = typeof entry === "string" ? entry : entry?.value;
      if (typeof val === "string" && val.trim()) {
        resolved[spec.ref] = val.trim();
      }
    } catch {
      // Skip unreadable credentials without failing search/fetch.
    }
  }
  return resolved;
}
