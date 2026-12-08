/**
 * Lightweight React runtime bridge for `client-src/` ES modules.
 *
 * When bundled into `client.js` by `scripts/build-client.mjs`, imports from this
 * file are stripped and satisfied by the host `require("react")` prologue.
 * When imported directly in Node unit tests (`tests/client.test.mjs`), callers
 * can inject a lightweight mock React via `setReactRuntime(mockReact)`.
 */
export const noop = () => {};

function defaultCreateElement(type, props, ...children) {
  return { type, props: props || null, children };
}

export let React = null;
export let h = defaultCreateElement;
export let useState = (initial) => [typeof initial === "function" ? initial() : initial, noop];
export let useEffect = noop;
export let HAS_USE_SYNC_EXTERNAL_STORE = false;

export function setReactRuntime(nextReact) {
  React = nextReact || null;
  h = React && typeof React.createElement === "function" ? React.createElement : defaultCreateElement;
  useState = React && typeof React.useState === "function"
    ? React.useState
    : (initial) => [typeof initial === "function" ? initial() : initial, noop];
  useEffect = React && typeof React.useEffect === "function" ? React.useEffect : noop;
  HAS_USE_SYNC_EXTERNAL_STORE = Boolean(React && typeof React.useSyncExternalStore === "function");
}
