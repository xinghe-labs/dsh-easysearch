/**
 * Real local headless browser & Linux/container sandbox verification for `src/browser-fetch.js`.
 *
 * Offline tests always run in `node --test`:
 *   - Verifies Linux container/root `--no-sandbox --disable-dev-shm-usage` flag injection.
 *   - Verifies SSRF protection blocks loopback/private/file URLs before launching any browser.
 *   - Verifies real local Chrome/Chromium `--headless=new --dump-dom` execution on a
 *     real JS-rendered SPA HTML page when a Chromium binary is installed on the host.
 *
 * Opt-in live network check (`EASY_WEB_SEARCH_LIVE_BROWSER_TEST=1`):
 *   - Calls `fetchWithLocalBrowser("https://example.com")` end-to-end against real Chrome.
 */
import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";

import {
  detectBrowserBinary,
  fetchWithLocalBrowser,
  htmlToReadableMarkdown,
} from "../src/browser-fetch.js";

test("browser-fetch enforces Linux root/container --no-sandbox flags and SSRF guard", async () => {
  const captured = [];
  const fakeSpawn = (bin, args) => {
    captured.push({ bin, args });
    const handlers = {};
    const makeStream = () => ({ setEncoding() {}, on() {} });
    queueMicrotask(() => {
      handlers.close?.(0);
    });
    return {
      stdout: makeStream(),
      stderr: makeStream(),
      on(ev, fn) { handlers[ev] = fn; },
      kill() {},
    };
  };

  // Explicit container env opt-in on Linux injects --no-sandbox + --disable-dev-shm-usage
  await fetchWithLocalBrowser("https://example.com", {
    platform: "linux",
    env: { EASY_WEB_SEARCH_BROWSER_NO_SANDBOX: "1" },
    existsSync: (p) => p === "/snap/bin/chromium",
    spawnImpl: fakeSpawn,
  });
  assert.equal(captured.length, 1);
  assert.equal(captured[0].bin, "/snap/bin/chromium");
  assert.ok(captured[0].args.includes("--no-sandbox"));
  assert.ok(captured[0].args.includes("--disable-dev-shm-usage"));

  // Root container (uid === 0) on Linux injects --no-sandbox automatically without env flag
  await fetchWithLocalBrowser("https://example.com", {
    platform: "linux",
    env: {},
    getuid: () => 0,
    existsSync: (p) => p === "/usr/bin/brave-browser",
    spawnImpl: fakeSpawn,
  });
  assert.equal(captured.length, 2);
  assert.equal(captured[1].bin, "/usr/bin/brave-browser");
  assert.ok(captured[1].args.includes("--no-sandbox"));
  assert.ok(captured[1].args.includes("--disable-dev-shm-usage"));

  // SSRF guard blocks loopback & file:// before ever spawning a browser
  const blockedLocal = await fetchWithLocalBrowser("http://127.0.0.1:8080/secret", {
    existsSync: () => true,
    spawnImpl: () => { throw new Error("must never spawn for loopback"); },
  });
  assert.equal(blockedLocal.ok, false);
  assert.equal(blockedLocal.code, "WEB_FETCH_BLOCKED");

  const blockedFile = await fetchWithLocalBrowser("file:///etc/passwd", {
    existsSync: () => true,
    spawnImpl: () => { throw new Error("must never spawn for file://"); },
  });
  assert.equal(blockedFile.ok, false);
  assert.equal(blockedFile.code, "WEB_FETCH_INVALID_URL");
});

test("real local Chrome/Chromium renders JS-hydrated SPA DOM via --headless=new --dump-dom", (t) => {
  const detected = detectBrowserBinary("");
  if (!detected.found) {
    t.skip("No local Chrome/Edge/Chromium binary detected on this runner");
    return;
  }

  const spaHtml = [
    "<!doctype html><html><head><title>SPA Test</title></head><body>",
    "<div id='app'>Loading shell...</div>",
    "<script>",
    "document.getElementById('app').innerHTML = '<h1>Hydrated SPA Heading</h1><p>Rendered dynamically by client-side JavaScript.</p><pre><code>const answer = 42;</code></pre>';",
    "</script></body></html>",
  ].join("");
  const dataUrl = `data:text/html;charset=utf-8,${encodeURIComponent(spaHtml)}`;
  const args = [
    "--headless=new",
    "--disable-gpu",
    "--no-first-run",
    "--no-default-browser-check",
    "--disable-extensions",
    "--virtual-time-budget=4000",
    ...(process.platform === "linux" ? ["--no-sandbox", "--disable-dev-shm-usage"] : []),
    "--dump-dom",
    dataUrl,
  ];

  const proc = spawnSync(detected.path, args, {
    encoding: "utf8",
    timeout: 20_000,
    windowsHide: true,
  });
  assert.equal(proc.status, 0, `browser exited ${proc.status}: ${(proc.stderr || "").slice(0, 300)}`);
  const md = htmlToReadableMarkdown(proc.stdout || "");
  assert.ok(md.includes("# Hydrated SPA Heading"), `expected hydrated heading in Markdown, got:\n${md}`);
  assert.ok(md.includes("Rendered dynamically by client-side JavaScript."));
  assert.ok(md.includes("const answer = 42;"));
});

test("live network fetchWithLocalBrowser against https://example.com (opt-in)", async (t) => {
  if (process.env.EASY_WEB_SEARCH_LIVE_BROWSER_TEST !== "1") {
    t.skip("Set EASY_WEB_SEARCH_LIVE_BROWSER_TEST=1 to run live network browser fetch");
    return;
  }
  const detected = detectBrowserBinary("");
  if (!detected.found) {
    t.skip("No local Chrome/Edge/Chromium binary detected");
    return;
  }
  const res = await fetchWithLocalBrowser("https://example.com", { timeoutSec: 25 });
  assert.equal(res.ok, true, res.error || "expected ok");
  assert.equal(res.via, "local-browser");
  assert.ok(res.content.includes("Example Domain"));
});
