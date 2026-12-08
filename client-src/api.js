/** Authenticated local HTTP bridge helpers. */
export const BRIDGE_PREFIX = "/api/dsh-easysearch";

export function bridgeUrl(endpoint) {
  const clean = String(endpoint || "").replace(/^\/+/, "");
  const rel = `${BRIDGE_PREFIX}/${clean}`;
  try {
    if (typeof document !== "undefined" && document.baseURI) {
      return new URL(rel, document.baseURI).toString();
    }
    if (typeof window !== "undefined" && window.location && window.location.origin) {
      return new URL(rel, window.location.origin).toString();
    }
  } catch {
    // Fall back to relative path.
  }
  return rel;
}

export async function bridgePost(endpoint, payload) {
  if (typeof fetch !== "function") {
    return { ok: false, status: 0, error: "fetch unavailable" };
  }
  try {
    const res = await fetch(bridgeUrl(endpoint), {
      method: "POST",
      credentials: "same-origin",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload || {}),
    });
    let data = null;
    try {
      data = await res.json();
    } catch {
      data = null;
    }
    if (!res.ok) {
      return {
        ok: false,
        status: res.status,
        error: (data && data.error) || `HTTP ${res.status}`,
      };
    }
    return { ...(data || {}), ok: data ? data.ok !== false : true, status: res.status };
  } catch (err) {
    return { ok: false, status: 0, error: err && err.message ? err.message : String(err) };
  }
}