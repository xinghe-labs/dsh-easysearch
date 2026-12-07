#!/usr/bin/env python3
"""End-to-end browser check for the dsh-easysearch web surface.

The script is intentionally self-contained: it boots an isolated DSH_HOME, installs
this repository into a throwaway `web` profile, starts `dsh web` on loopback, and
drives the real UI with Playwright + Google Chrome.

Checks
------
- The bridge fails closed: an unauthenticated POST to
  `/api/dsh-easysearch/status` returns HTTP 401.
- Settings -> Easy WebSearch renders runtime provider adoption, switches, the
  version badge, cache controls, the credentials card (save / redact / clear),
  a live search test, a live fetch test, and a research-cache hit.
- The left-sidebar Easy WebSearch workspace renders all four tabs
  (Settings, Engines / Engine Matrix, Diagnostics & Fetch, Activity & Cache).
- Plugins -> Easy WebSearch renders the compact bundle form and does NOT render
  the full-page credentials card.
- Light and (with `--dark-mode`) dark themes produce zero uncaught pageerrors and
  zero console errors.

Usage
-----
    python scripts/e2e-web.py
    python scripts/e2e-web.py --port 13870 --screenshots-dir ./artifacts/e2e
    python scripts/e2e-web.py --dark-mode --dsh-bin "C:/path/to/dsh/lib/bin.js"

Requirements: Python 3.9+, Playwright, and Google Chrome.
    python -m pip install playwright
    python -m playwright install chrome

The temporary DSH_HOME and the `dsh web` child process are removed on exit.
"""

from __future__ import annotations

import argparse
import atexit
import json
import os
import queue
import re
import shutil
import signal
import socket
import subprocess
import sys
import tempfile
import threading
import time
import urllib.error
import urllib.request
from pathlib import Path

REPO = Path(__file__).resolve().parent.parent
BRIDGE_PREFIX = "/api/dsh-easysearch"
STARTUP_URL = re.compile(r"http://127\.0\.0\.1:(?P<port>\d+)/\?token=[A-Za-z0-9._~-]+")
TOKEN_IN_TEXT = re.compile(r"(token=)[A-Za-z0-9._~-]+")
DEFAULT_TIMEOUT = 60

SERVER_LOG: list[str] = []
SERVER_LOG_LOCK = threading.Lock()
CLEANUP: dict[str, object] = {"proc": None, "home": None}


class E2EFailure(RuntimeError):
    """A failed assertion or an environment problem with a human-readable reason."""


def fail(message: str) -> None:
    raise E2EFailure(message)


def check(condition: object, message: str) -> None:
    if not condition:
        raise E2EFailure(message)


def log(message: str) -> None:
    print(f"[e2e] {message}", flush=True)


def mark(message: str) -> None:
    log(f"ok  {message}")


def redact(text: str) -> str:
    return TOKEN_IN_TEXT.sub(r"\1<redacted>", text)


def remember(line: str) -> None:
    with SERVER_LOG_LOCK:
        SERVER_LOG.append(redact(line.rstrip()))
        del SERVER_LOG[:-120]


def server_tail(lines: int = 40) -> str:
    with SERVER_LOG_LOCK:
        return "\n".join(SERVER_LOG[-lines:])


# ---------------------------------------------------------------------------
# Process / environment helpers
# ---------------------------------------------------------------------------

def resolve_node() -> str:
    node = shutil.which("node")
    if not node:
        fail("Node.js was not found on PATH.")
    return node


def resolve_dsh(explicit: str | None) -> list[str]:
    """Return the argv prefix that runs the DSH CLI."""
    if explicit:
        candidate = Path(explicit).expanduser()
        if not candidate.exists():
            found = shutil.which(explicit)
            if not found:
                fail(f"--dsh-bin does not exist and is not on PATH: {explicit}")
            candidate = Path(found)
        candidate = candidate.resolve()
        if candidate.suffix.lower() in {".js", ".mjs", ".cjs"}:
            return [resolve_node(), str(candidate)]
        return [str(candidate)]

    npm = shutil.which("npm") or shutil.which("npm.cmd")
    if npm:
        try:
            result = subprocess.run(
                [npm, "root", "-g"],
                capture_output=True,
                text=True,
                timeout=30,
                shell=(os.name == "nt"),
            )
            global_root = result.stdout.strip().splitlines()[-1] if result.stdout.strip() else ""
            if result.returncode == 0 and global_root:
                candidate = Path(global_root) / "@deepseek-ai" / "dsh" / "lib" / "bin.js"
                if candidate.is_file():
                    return [resolve_node(), str(candidate)]
        except (OSError, subprocess.SubprocessError):
            pass

    dsh = shutil.which("dsh")
    if dsh:
        return [dsh]
    fail(
        "Could not find the DSH CLI. Install @deepseek-ai/dsh globally or pass "
        "--dsh-bin <path/to/dsh/lib/bin.js>."
    )
    raise AssertionError("unreachable")


def port_is_free(port: int) -> bool:
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as sock:
        sock.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
        try:
            sock.bind(("127.0.0.1", port))
        except OSError:
            return False
    return True


def _pump(stream, sink: "queue.Queue[str | None]") -> None:
    try:
        for line in iter(stream.readline, ""):
            sink.put(line)
    finally:
        sink.put(None)


def start_web(dsh: list[str], port: int, env: dict[str, str], timeout: int = 180):
    command = [*dsh, "web", "--host", "127.0.0.1", "--port", str(port), "--no-open"]
    log("starting: " + " ".join(command))
    proc = subprocess.Popen(
        command,
        cwd=str(REPO),
        env=env,
        stdout=subprocess.PIPE,
        stderr=subprocess.STDOUT,
        text=True,
        bufsize=1,
        start_new_session=(os.name != "nt"),
    )
    sink: "queue.Queue[str | None]" = queue.Queue()
    threading.Thread(target=_pump, args=(proc.stdout, sink), daemon=True).start()

    deadline = time.monotonic() + timeout
    while time.monotonic() < deadline:
        try:
            line = sink.get(timeout=0.5)
        except queue.Empty:
            if proc.poll() is not None:
                break
            continue
        if line is None:
            break
        remember(line)
        match = STARTUP_URL.search(line)
        if match:
            if int(match.group("port")) != port:
                fail(f"dsh web started on port {match.group('port')} instead of {port}.")
            return proc, match.group(0)

    terminate_process(proc)
    raise E2EFailure(
        f"dsh web did not print a token URL within {timeout}s (exit={proc.poll()}).\n"
        f"{server_tail()}"
    )


def terminate_process(proc) -> None:
    if proc is None or proc.poll() is not None:
        return
    log(f"stopping dsh web (pid {proc.pid})")
    if os.name == "nt":
        subprocess.run(
            ["taskkill", "/PID", str(proc.pid), "/T", "/F"],
            capture_output=True,
            text=True,
            check=False,
        )
    else:
        try:
            os.killpg(os.getpgid(proc.pid), signal.SIGTERM)
        except ProcessLookupError:
            return
    try:
        proc.wait(timeout=8)
    except subprocess.TimeoutExpired:
        if os.name == "nt":
            proc.kill()
        else:
            try:
                os.killpg(os.getpgid(proc.pid), signal.SIGKILL)
            except ProcessLookupError:
                pass
        proc.wait(timeout=5)


def cleanup() -> None:
    proc = CLEANUP.get("proc")
    CLEANUP["proc"] = None
    if proc is not None:
        terminate_process(proc)
    home = CLEANUP.get("home")
    CLEANUP["home"] = None
    if home is not None:
        shutil.rmtree(str(home), ignore_errors=True)


atexit.register(cleanup)


# ---------------------------------------------------------------------------
# Bridge / browser helpers
# ---------------------------------------------------------------------------

def post_json(url: str, payload: dict) -> tuple[int, str]:
    """POST JSON without a session cookie, bypassing any ambient HTTP proxy."""
    origin = re.sub(r"/\?token=.*$", "", url)
    request = urllib.request.Request(
        url,
        data=json.dumps(payload).encode("utf-8"),
        method="POST",
        headers={
            "Content-Type": "application/json",
            "Accept": "application/json",
            "Origin": origin,
        },
    )
    opener = urllib.request.build_opener(urllib.request.ProxyHandler({}))
    try:
        with opener.open(request, timeout=15) as response:
            return response.status, response.read().decode("utf-8", "replace")
    except urllib.error.HTTPError as error:
        return error.code, error.read().decode("utf-8", "replace")


def verify_bridge_fail_closed(base_url: str) -> None:
    status, body = post_json(f"{base_url}{BRIDGE_PREFIX}/status", {})
    check(
        status == 401,
        f"unauthenticated bridge POST must return 401, got {status}: {body[:300]}",
    )
    check("Unauthorized" in body, f"401 body did not say Unauthorized: {body[:300]}")
    mark("unauthenticated bridge POST is rejected fail-closed (401)")


class BrowserErrors:
    """Collect uncaught page errors and console.error calls for one page."""

    def __init__(self) -> None:
        self.page_errors: list[str] = []
        self.console_errors: list[str] = []

    def attach(self, page) -> None:
        page.on("pageerror", lambda error: self.page_errors.append(str(error)))
        page.on("console", self._on_console)

    def _on_console(self, message) -> None:
        if message.type == "error":
            self.console_errors.append(message.text)

    def reset(self) -> None:
        self.page_errors.clear()
        self.console_errors.clear()

    def assert_clean(self, theme: str) -> None:
        if self.page_errors:
            detail = " | ".join(item[:300] for item in self.page_errors[:5])
            fail(f"{theme}: {len(self.page_errors)} uncaught pageerror(s): {detail}")
        if self.console_errors:
            detail = " | ".join(item[:300] for item in self.console_errors[:5])
            fail(f"{theme}: {len(self.console_errors)} console error(s): {detail}")
        mark(f"{theme} theme: zero pageerrors and zero console errors")


def wait_visible(page, locator, timeout: int, description: str, panel=None):
    """Wait for a locator, failing fast when the UI shows an error alert."""
    deadline = time.monotonic() + timeout
    while time.monotonic() < deadline:
        if locator.count() > 0 and locator.first.is_visible():
            return locator.first
        alerts = (panel or page).locator('[role="alert"]')
        if alerts.count() > 0 and alerts.first.is_visible():
            fail(f"{description} failed: {alerts.first.inner_text()[:500]}")
        page.wait_for_timeout(400)
    fail(f"{description} did not render within {timeout}s")


def dismiss_intro(page) -> None:
    # A fresh DSH_HOME can show a short sequence of onboarding dialogs.
    for _ in range(8):
        dlg = page.locator('[role="dialog"]').first
        if dlg.count() == 0 or not dlg.is_visible():
            break
        dismissed = False
        for label in ("Continue", "继续", "Got it", "Next", "Skip"):
            button = dlg.get_by_role("button", name=label, exact=True)
            try:
                if button.count() > 0 and button.first.is_visible():
                    button.first.click(timeout=4000)
                    page.wait_for_timeout(500)
                    dismissed = True
                    break
            except Exception:
                continue
        if dismissed:
            continue
        close_btn = dlg.locator(
            'button[aria-label*="Close"], button[aria-label*="关闭"], '
            'button:not(:has-text("Add")):not(:has-text("Sign")):not(:has-text("添加")):not(:has-text("登录"))'
        ).first
        try:
            if close_btn.count() > 0 and close_btn.is_visible():
                close_btn.click(timeout=4000)
                page.wait_for_timeout(500)
                continue
        except Exception:
            pass
        page.keyboard.press("Escape")
        page.wait_for_timeout(400)


def wait_for_app(page, timeout: int = 30000) -> None:
    page.get_by_role("button", name="Easy WebSearch").first.wait_for(
        state="visible", timeout=timeout
    )
    # Give DSH's first-run preview/onboarding dialogs time to mount before dismissing.
    page.wait_for_timeout(2200)
    dismiss_intro(page)
    page.wait_for_timeout(600)


def open_app(page, url: str) -> None:
    page.goto(url, wait_until="domcontentloaded", timeout=60000)
    wait_for_app(page)


def open_settings(page) -> None:
    dialog_selector = '[data-shortcut-modal="settings"]'
    if page.locator(dialog_selector).count() > 0:
        return
    dismiss_intro(page)

    # DSH 0.2.2+ nests Settings under the bottom-left "... More" / "... 更多" menu.
    more_btn = page.locator('button:has-text("More"), button:has-text("更多")').last
    if more_btn.count() > 0 and more_btn.is_visible():
        try:
            more_btn.click(timeout=5000)
            page.wait_for_timeout(500)
            item = page.locator(
                'button:has-text("Settings"), [role="menuitem"]:has-text("Settings"), '
                'button:has-text("设置"), [role="menuitem"]:has-text("设置")'
            ).first
            if item.count() > 0 and item.is_visible():
                item.click(timeout=5000)
                page.wait_for_selector(dialog_selector, state="visible", timeout=5000)
                mark("opened Settings dialog via More menu")
                return
        except Exception as err:
            log(f"More menu attempt did not open settings: {err}")

    for pattern in (re.compile(r"^(Settings|设置)$"), re.compile(r"^(Settings|设置)\b")):
        trigger = page.get_by_role("button", name=pattern)
        if trigger.count() == 0:
            continue
        try:
            trigger.first.click(timeout=3000)
        except Exception:
            continue
        try:
            page.wait_for_selector(dialog_selector, state="visible", timeout=5000)
            mark("opened Settings dialog")
            return
        except Exception:
            pass

    for keys in ("Control+Alt+Comma", "Control+,"):
        page.keyboard.press(keys)
        try:
            page.wait_for_selector(dialog_selector, state="visible", timeout=3000)
            mark(f"opened Settings dialog via {keys}")
            return
        except Exception:
            pass
    fail("Could not open the Settings dialog (no Settings trigger and no shortcut worked).")


def close_settings(page) -> None:
    dialog_selector = '[data-shortcut-modal="settings"]'
    if page.locator(dialog_selector).count() == 0:
        return
    page.keyboard.press("Escape")
    try:
        page.wait_for_selector(dialog_selector, state="detached", timeout=4000)
        return
    except Exception:
        pass
    close = page.locator(f'{dialog_selector}').get_by_role("button", name="Close")
    if close.count() > 0:
        close.first.click()
        page.wait_for_selector(dialog_selector, state="detached", timeout=5000)


def select_easy_section(page):
    dialog = page.locator('[data-shortcut-modal="settings"]')
    nav = dialog.get_by_role("button", name=re.compile(r"Easy WebSearch"))
    check(nav.count() > 0, "Settings dialog has no Easy WebSearch nav entry.")
    nav.first.click()
    page.wait_for_timeout(600)
    panel = dialog.locator(".dsh-es-root")
    check(panel.count() > 0, "Settings -> Easy WebSearch did not render the plugin panel.")
    return dialog, panel.first


def screenshot(page, directory: Path | None, name: str) -> None:
    if directory is None:
        return
    path = directory / name
    page.screenshot(path=str(path), animations="disabled")
    log(f"saved {path}")


def verify_settings(page, dialog, panel, shots: Path | None, theme: str, full: bool) -> None:
    text = panel.inner_text()
    required = [
        "Easy WebSearch",
        "Active web providers",
        "Search provider",
        "Fetch provider",
        "Optional API keys (DSH Credentials Center)",
        "Engine health & live test",
        "Live fetch test",
        "Local research cache",
    ]
    for needle in required:
        check(needle in text, f"{theme}: Settings page is missing {needle!r}")

    facts = panel.locator('dl[aria-label="Currently active"]')
    check(facts.count() > 0, f"{theme}: runtime provider summary is missing")
    check(
        "easy-websearch" in facts.first.inner_text().lower(),
        f"{theme}: runtime adoption failed; active providers were {facts.first.inner_text()!r}",
    )
    mark(f"{theme}: runtime adoption shows easy-websearch")

    switches = panel.locator('[role="switch"]')
    check(switches.count() >= 5, f"{theme}: expected plugin switches, found {switches.count()}")
    mark(f"{theme}: {switches.count()} settings switches render")

    badge = panel.locator('[aria-label="Plugin version"]')
    check(badge.count() == 1, f"{theme}: version badge is missing")
    version_text = badge.first.inner_text().strip()
    check(
        re.match(r"^v\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$", version_text) is not None,
        f"{theme}: unexpected version badge {version_text!r}",
    )
    mark(f"{theme}: version badge renders {version_text}")

    cache_row = panel.locator(".dsh-es-cache-row")
    check(cache_row.count() > 0, f"{theme}: cache controls are missing")
    cache_row.first.get_by_text("Cached entries", exact=False).wait_for(timeout=20000)
    check("Hits" in cache_row.first.inner_text(), f"{theme}: cache stats are missing")

    credential_input = panel.locator('input[aria-label="EXA_API_KEY"]')
    check(credential_input.count() == 1, f"{theme}: credentials card input is missing")

    screenshot(page, shots, f"settings-{theme}.png")

    if not full:
        mark(f"{theme}: settings structure verified")
        return

    # --- credentials: save, redact, clear -----------------------------------
    secret = "sk-e2e-redaction-check-0123456789"
    credential_input.fill(secret)
    row = credential_input.locator(
        "xpath=ancestor::div[contains(@class,'dsh-es-cred-row')][1]"
    )
    row.get_by_role("button", name="Save key").click()
    try:
        panel.get_by_text(re.compile(r"EXA_API_KEY: Credential saved\.")).wait_for(
            state="visible", timeout=20000
        )
    except Exception:
        alerts = panel.locator('[role="alert"]')
        detail = alerts.first.inner_text() if alerts.count() > 0 else text[-500:]
        fail(f"credential save failed: {detail}")

    leaked = page.evaluate(
        """(secret) => {
            const html = document.documentElement.outerHTML;
            const inputs = Array.from(document.querySelectorAll('input'));
            return html.includes(secret) || inputs.some((input) => String(input.value).includes(secret));
        }""",
        secret,
    )
    check(not leaked, "credential value was echoed back into the DOM")
    mark("credentials card saved and redacted the value")

    row.get_by_role("button", name="Clear").click()
    try:
        panel.get_by_text(re.compile(r"EXA_API_KEY: Credential removed\.")).wait_for(
            state="visible", timeout=20000
        )
    except Exception:
        fail("credential clear did not confirm removal")
    mark("credentials card cleared the value")

    # --- live search --------------------------------------------------------
    query = panel.locator('input[aria-label="Test query (e.g. OpenAI release notes)"]')
    check(query.count() == 1, "live search query input is missing")
    query.fill("DeepSeek Harness")
    search_form = query.locator(
        "xpath=ancestor::div[contains(@class,'dsh-es-test-form')][1]"
    )
    search_form.get_by_role("button", name="Test search").click()
    result_box = panel.locator(".dsh-es-test-box").first
    wait_visible(page, panel.locator(".dsh-es-test-box"), 120, "live search test", panel)
    result_text = result_box.inner_text()
    check("results" in result_text, f"live search produced no result summary: {result_text[:300]}")
    check("No results" not in result_text, f"live search returned zero results: {result_text[:300]}")
    check(
        "Direct hit" in result_text or "Fallback used" in result_text,
        f"live search result state is unclear: {result_text[:300]}",
    )
    mark("live search test returned results")

    # --- live fetch ---------------------------------------------------------
    fetch_form = panel.locator(".dsh-es-fetch-form")
    check(fetch_form.count() == 1, "live fetch form is missing")
    fetch_form.get_by_role("button", name="Test fetch").click()
    preview = panel.locator('pre[aria-label="Markdown preview"]')
    wait_visible(page, preview, 120, "live fetch test", panel)
    check(preview.first.inner_text().strip() != "", "live fetch preview is empty")
    fetch_box = preview.first.locator(
        "xpath=ancestor::div[contains(@class,'dsh-es-test-box')][1]"
    )
    check("HTTP" in fetch_box.inner_text(), "live fetch result has no HTTP status")
    mark("live fetch test returned a Markdown preview")

    # --- research cache hit -------------------------------------------------
    cache_form = panel.locator(".dsh-es-cache-search")
    check(cache_form.count() == 1, "research cache search is missing")
    cache_input = cache_form.locator('input[aria-label="Search cached pages…"]')
    cache_input.fill("example")
    cache_form.get_by_role("button", name="Test search").click()
    cache_items = panel.locator(".dsh-es-cache-list .dsh-es-result-item")
    wait_visible(page, cache_items, 30, "research cache search", panel)
    check(cache_items.count() > 0, "research cache search returned no pages")
    mark("research cache hit returned the fetched page")


def open_workspace(page):
    entry = page.locator('button[aria-label="Easy WebSearch"]')
    check(entry.count() > 0, "left sidebar has no Easy WebSearch entry")
    entry.first.click()
    workspace = page.locator('[data-dsh-easysearch-workspace="true"]')
    workspace.first.wait_for(state="visible", timeout=15000)
    return workspace.first


def verify_workspace(page, shots: Path | None, theme: str, full: bool) -> None:
    workspace = open_workspace(page)
    tab_ids = ("settings", "engines", "diagnostics", "activity")
    for tab_id in tab_ids:
        tab = workspace.locator(f"#dsh-es-tab-{tab_id}")
        check(tab.count() == 1, f"{theme}: workspace tab {tab_id!r} is missing")
        check(tab.inner_text().strip() != "", f"{theme}: workspace tab {tab_id!r} has no label")
    mark(f"{theme}: workspace renders all 4 tabs")

    screenshot(page, shots, f"workspace-{theme}.png")

    # Verify the standalone workspace actually scrolls vertically via mouse wheel!
    scroll_box = workspace.bounding_box()
    if scroll_box:
        page.mouse.move(scroll_box["x"] + scroll_box["width"] / 2, scroll_box["y"] + scroll_box["height"] / 2)
        page.mouse.wheel(0, 800)
        page.wait_for_timeout(300)
    scroll_metrics = workspace.evaluate(
        "el => ({ scrollHeight: el.scrollHeight, clientHeight: el.clientHeight, scrollTop: el.scrollTop, scrollWidth: el.scrollWidth, clientWidth: el.clientWidth })"
    )
    check(
        scroll_metrics["scrollHeight"] > scroll_metrics["clientHeight"] and scroll_metrics["scrollTop"] > 100,
        f"{theme}: workspace panel did not scroll via wheel ({scroll_metrics})",
    )
    check(
        scroll_metrics["scrollWidth"] <= scroll_metrics["clientWidth"] + 1,
        f"{theme}: workspace panel overflowed horizontally ({scroll_metrics})",
    )
    workspace.evaluate("el => { el.scrollTop = 0; }")
    mark(f"{theme}: workspace panel scrolls cleanly ({scroll_metrics['scrollTop']}px / {scroll_metrics['scrollHeight']}px, no horizontal overflow)")

    workspace.locator("#dsh-es-tab-engines").click()
    matrix_card = workspace.locator('section[aria-labelledby="section-engines-title"]')
    matrix = workspace.locator(".dsh-es-matrix-grid")
    wait_visible(page, matrix, 30, "engine matrix", workspace)
    matrix_text = matrix_card.first.inner_text()
    check("Total" in matrix_text and "Ready" in matrix_text, f"engine matrix summary is incomplete: {matrix_text[:200]}")
    mark(f"{theme}: engine matrix renders")
    screenshot(page, shots, f"engine-matrix-{theme}.png")

    workspace.locator("#dsh-es-tab-diagnostics").click()
    diagnostics = workspace.inner_text()
    for needle in ("Engine health & live test", "Live fetch test", "Local research cache"):
        check(needle in diagnostics, f"{theme}: Diagnostics tab is missing {needle!r}")
    mark(f"{theme}: Diagnostics & Fetch tab renders")

    workspace.locator("#dsh-es-tab-activity").click()
    page.wait_for_timeout(400)
    check(
        workspace.locator(".dsh-es-activity-root").count() > 0,
        f"{theme}: Activity tab did not render the activity panel",
    )
    check(
        workspace.locator(".dsh-es-cache-bar").count() > 0 or "Clear cache" in workspace.inner_text(),
        f"{theme}: Activity tab is missing cache controls",
    )
    mark(f"{theme}: Activity & Cache tab renders")

    workspace.locator("#dsh-es-tab-settings").click()
    if full:
        mark(f"{theme}: workspace panel verified")


def verify_bundle(page) -> None:
    plugins = page.get_by_role("button", name=re.compile(r"^Plugins$"))
    check(plugins.count() > 0, "left sidebar has no Plugins entry")
    plugins.first.click()
    page.get_by_text(re.compile(r"^(Installed plugins|已安装插件)$")).wait_for(
        state="visible", timeout=15000
    )
    page.wait_for_timeout(1500)

    candidates = page.get_by_text(re.compile(r"^(Easy WebSearch|dsh-easysearch)$"))
    clicked = False
    for index in range(candidates.count()):
        candidate = candidates.nth(index)
        try:
            if not candidate.is_visible():
                continue
            box = candidate.bounding_box()
            # Skip the left sidebar Easy WebSearch entry (x < 260px)
            if box and box["x"] < 260:
                continue
            candidate.click(timeout=4000)
            clicked = True
            break
        except Exception:
            continue
    check(clicked, "could not find the Easy WebSearch card in Plugins")

    bundle = page.locator('[data-dsh-easysearch-settings="bundle"]')
    try:
        bundle.first.wait_for(state="visible", timeout=15000)
    except Exception:
        excerpt = page.locator("body").inner_text()[:800]
        fail(f"Plugins -> Easy WebSearch did not render the bundle form. Page text: {excerpt!r}")

    check(bundle.count() > 0, "bundle form root is missing")
    check(
        bundle.locator('section[aria-labelledby="section-creds-title"]').count() == 0,
        "bundle form unexpectedly rendered the full-page credentials card",
    )
    check(page.locator('[data-dsh-easysearch-workspace="true"]').count() == 0, "workspace leaked into Plugins")
    mark("Plugins -> Easy WebSearch renders the compact bundle form without credentials card")


def assert_dark_surface(page) -> None:
    colors = page.evaluate(
        """() => {
            const start = document.querySelector('.dsh-es-card')
                || document.querySelector('.dsh-es-root')
                || document.body;
            let element = start;
            while (element) {
                const color = getComputedStyle(element).backgroundColor;
                if (color && color !== 'transparent' && color !== 'rgba(0, 0, 0, 0)') {
                    return { selector: element.tagName.toLowerCase(), color };
                }
                element = element.parentElement;
            }
            return { selector: 'body', color: getComputedStyle(document.body).backgroundColor };
        }"""
    )
    color = str(colors.get("color", ""))
    match = re.match(r"rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)", color)
    check(match is not None, f"could not parse the dark background color {color!r}")
    red, green, blue = (float(match.group(index)) for index in (1, 2, 3))
    luminance = (0.2126 * red + 0.7152 * green + 0.0722 * blue) / 255.0
    check(
        luminance < 0.5,
        f"dark mode did not apply; {colors.get('selector')} background is {color}",
    )
    mark(f"dark color_scheme applied ({colors.get('selector')} background {color})")


def launch_chrome(playwright):
    try:
        return playwright.chromium.launch(channel="chrome", headless=True)
    except Exception as error:
        fail(
            "Could not launch Google Chrome through Playwright. Install it with "
            f"`python -m playwright install chrome`. Original error: {error}"
        )
    raise AssertionError("unreachable")


# ---------------------------------------------------------------------------
# Main flow
# ---------------------------------------------------------------------------

def install_profile(dsh: list[str], env: dict[str, str]) -> None:
    command = [*dsh, "plugin", "--profile", "web", "add", f"file:{REPO.as_posix()}"]
    log("installing the local repo into the isolated web profile")
    result = subprocess.run(
        command,
        cwd=str(REPO),
        env=env,
        capture_output=True,
        text=True,
        timeout=300,
    )
    if result.returncode != 0:
        output = (result.stdout + result.stderr).strip()
        fail(f"dsh plugin add failed (exit {result.returncode}):\n{output[-2000:]}")
    mark("local repo installed into the isolated web profile")


def run(args) -> None:
    try:
        from playwright.sync_api import sync_playwright
    except ImportError as error:
        fail(
            "Playwright is not installed. Run `python -m pip install playwright` "
            f"and `python -m playwright install chrome`. Original error: {error}"
        )

    check(1 <= args.port <= 65535, f"--port must be 1-65535, got {args.port}")
    check(port_is_free(args.port), f"port {args.port} is already in use; pass another --port")
    check(REPO.joinpath("package.json").is_file(), f"repo root not found: {REPO}")

    dsh = resolve_dsh(args.dsh_bin)
    shots = None
    if args.screenshots_dir:
        shots = Path(args.screenshots_dir).expanduser().resolve()
        shots.mkdir(parents=True, exist_ok=True)

    # Screenshots always include both themes, producing the six named PNGs.
    run_dark = args.dark_mode or shots is not None
    home = Path(tempfile.mkdtemp(prefix="dsh-easysearch-e2e-"))
    CLEANUP["home"] = home
    env = os.environ.copy()
    env["DSH_HOME"] = str(home)
    env.setdefault("NO_COLOR", "1")

    proc = None
    try:
        install_profile(dsh, env)
        proc, token_url = start_web(dsh, args.port, env)
        CLEANUP["proc"] = proc
        base_url = f"http://127.0.0.1:{args.port}"
        verify_bridge_fail_closed(base_url)

        with sync_playwright() as playwright:
            browser = launch_chrome(playwright)
            try:
                context = browser.new_context(
                    viewport={"width": 1440, "height": 1000},
                    locale="en-US",
                    color_scheme="light",
                    device_scale_factor=2,
                )
                page = context.new_page()
                errors = BrowserErrors()
                errors.attach(page)

                # --- light theme, full functional pass -----------------------
                open_app(page, token_url)
                open_settings(page)
                dialog, panel = select_easy_section(page)
                verify_settings(page, dialog, panel, shots, "light", full=True)
                close_settings(page)
                verify_workspace(page, shots, "light", full=True)
                verify_bundle(page)
                errors.assert_clean("light")

                # --- dark theme, rendering pass ------------------------------
                if run_dark:
                    errors.reset()
                    page.emulate_media(color_scheme="dark")
                    page.reload(wait_until="domcontentloaded", timeout=60000)
                    wait_for_app(page)
                    assert_dark_surface(page)
                    open_settings(page)
                    dialog, panel = select_easy_section(page)
                    verify_settings(page, dialog, panel, shots, "dark", full=False)
                    assert_dark_surface(page)
                    close_settings(page)
                    verify_workspace(page, shots, "dark", full=False)
                    errors.assert_clean("dark")
            finally:
                browser.close()
    finally:
        CLEANUP["proc"] = None
        terminate_process(proc)
        CLEANUP["home"] = None
        shutil.rmtree(str(home), ignore_errors=True)

    print("\n" + "=" * 66)
    print(" dsh-easysearch web E2E — PASS")
    print("   bridge 401 fail-closed | settings | workspace (4 tabs) | plugins")
    print(f"   theme: light{' + dark' if run_dark else ''}")
    print(f"   screenshots: {shots if shots else 'disabled'}")
    print("=" * 66)


def parse_args(argv: list[str]) -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description="Playwright + Chrome E2E and screenshots for dsh-easysearch.",
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog=(
            "Examples:\n"
            "  python scripts/e2e-web.py\n"
            "  python scripts/e2e-web.py --screenshots-dir artifacts/e2e\n"
            "  python scripts/e2e-web.py --dark-mode --port 13871\n"
        ),
    )
    parser.add_argument("--port", type=int, default=13870, help="loopback port (default: 13870)")
    parser.add_argument(
        "--dsh-bin",
        default=None,
        help="DSH CLI or @deepseek-ai/dsh/lib/bin.js (default: auto-detect)",
    )
    parser.add_argument(
        "--screenshots-dir",
        default=None,
        help="save all six settings/workspace/engine-matrix PNGs (implies dark coverage)",
    )
    parser.add_argument(
        "--dark-mode",
        action="store_true",
        help="emulate color_scheme=dark, verify dark rendering and capture dark PNGs",
    )
    return parser.parse_args(argv)


def main(argv: list[str] | None = None) -> int:
    args = parse_args(list(argv if argv is not None else sys.argv[1:]))
    try:
        run(args)
    except E2EFailure as error:
        print(f"\nE2E FAILED: {error}", file=sys.stderr)
        tail = server_tail()
        if tail:
            print(f"\n--- dsh web log (tail) ---\n{tail}", file=sys.stderr)
        return 1
    except KeyboardInterrupt:
        print("\nE2E interrupted.", file=sys.stderr)
        return 130
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
