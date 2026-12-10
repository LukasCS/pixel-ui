"""Opens the demo site in a headless Chrome and checks that the components really draw and react.

Use: node tools/build_site.mjs, then python tools/see_it_run.py [url]
Without a url the built site/ folder is served on 127.0.0.1:4059 for the time of the check.
Needs: pip install playwright. Ends with exit code 1 when a check fails. Pictures go to docs/.
"""
import functools
import http.server
import pathlib
import re
import sys
import threading

from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
checks = []


def check(name, good, detail=""):
    checks.append(bool(good))
    print(("ok   " if good else "FAIL ") + name, detail)


def themes():
    """The colours of src/themes.js, read from the file so that the check cannot disagree with the plugin."""
    text = (ROOT / "src" / "themes.js").read_text(encoding="utf-8")
    return {name: dict(re.findall(r'"?([a-z-]+)"?: "(#[0-9a-f]{6})"', body)) for name, body in re.findall(r"^  (\w+): \{(.*?)^  \},", text, re.S | re.M)}


def rgb(colour):
    return "rgb(%d, %d, %d)" % tuple(int(colour[i:i + 2], 16) for i in (1, 3, 5))


server = None
if len(sys.argv) > 1:
    url = sys.argv[1].rstrip("/") + "/"
else:
    class Quiet(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *arguments):
            pass

    handler = functools.partial(Quiet, directory=str(ROOT / "site"))
    server = http.server.ThreadingHTTPServer(("127.0.0.1", 4059), handler)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    url = "http://127.0.0.1:4059/"

try:
    with sync_playwright() as p:
        browser = p.chromium.launch(channel="chrome", headless=True)
        page = browser.new_page(viewport={"width": 1280, "height": 900})
        problems = []
        page.on("pageerror", lambda e: problems.append(str(e)))
        page.on("console", lambda m: problems.append(m.text) if m.type == "error" else None)
        page.on("requestfailed", lambda r: problems.append("failed: " + r.url))
        page.goto(url)
        page.evaluate("document.fonts.ready")
        unit = 4

        # 1. All 50 are there and each one draws something.
        cards = page.locator("article[data-component]")
        empty = page.evaluate("""() => [...document.querySelectorAll('article[data-component]')].filter(card => {
            const made = card.querySelector('[data-example] .' + card.dataset.component);
            if (!made) return true;
            const box = made.getBoundingClientRect();
            return box.width < 4 || box.height < 4;
        }).map(card => card.dataset.component)""")
        check("50 components on the page, each drawn with a size", cards.count() == 50 and not empty, f"{cards.count()} cards, without size: {empty}")
        check("the pixel font is loaded", page.evaluate("document.fonts.check('12px \"Press Start 2P\"')"))

        # 2. The frame is made of hard shadows in the ink colour, one pixel unit wide.
        shadow = page.evaluate("getComputedStyle(document.querySelector('[data-example] .pxl-btn')).boxShadow")
        check("a button's frame is four hard shadows of one unit, plus the bevel", shadow.count("0px 0px") >= 4 and "4px" in shadow and rgb(themes()["dusk"]["ink"]) in shadow, shadow[:70])

        # 3. Themes: one class on <html> changes every colour.
        for name, colours in themes().items():
            page.click(f"[data-theme=pxl-theme-{name}]")
            got = page.evaluate("""() => ({ bg: getComputedStyle(document.documentElement).backgroundColor, face: getComputedStyle(document.querySelector('.pxl-panel')).backgroundColor,
                                          title: getComputedStyle(document.querySelector('.pxl-title')).color })""")
            check(f"theme {name}", got == {"bg": rgb(colours["bg"]), "face": rgb(colours["face"]), "title": rgb(colours["accent"])}, str(got))
            page.evaluate("window.scrollTo(0, 0)")
            page.wait_for_timeout(700)      # until the blinking parts are visible again
            page.screenshot(path=str(ROOT / "docs" / f"{name}.png"), clip={"x": 0, "y": 0, "width": 1280, "height": 760})
        page.click("[data-theme=pxl-theme-dusk]")

        # 4. The values drive the bars.
        widths = page.evaluate("""() => [...document.querySelectorAll('#health-bar [data-example] .pxl-hp')].map(bar =>
            [parseFloat(getComputedStyle(bar, '::before').width) / bar.clientWidth, getComputedStyle(bar, '::before').backgroundColor])""")
        check("health bars are 90, 45 and 12 percent wide", [round(w * 100) for w, _ in widths] == [90, 45, 12], str([round(w * 100, 1) for w, _ in widths]))
        reds = [int(re.findall(r"[\d.]+", colour)[0].split(".")[0]) for _, colour in widths]
        greens = [int(re.findall(r"[\d.]+", colour)[1].split(".")[0]) for _, colour in widths]
        check("a full health bar is green and an empty one red", greens[0] > reds[0] and reds[2] > greens[2], str([c for _, c in widths]))
        hearts = page.evaluate("""() => { const h = document.querySelector('#hearts [data-example] .pxl-hearts');
            return [parseFloat(getComputedStyle(h, '::after').width), h.getBoundingClientRect().width, h.getBoundingClientRect().height]; }""")
        check("3.5 of 5 hearts are filled", hearts == [3.5 * 6 * unit, 5 * 6 * unit, 6 * unit], str(hearts))
        segments = page.evaluate("""() => { const s = document.querySelector('#segments [data-example] .pxl-segments'); return parseFloat(getComputedStyle(s, '::before').width) / s.clientWidth; }""")
        check("4 of 6 segments are filled", abs(segments - 4 / 6) < 0.01, f"{segments:.3f}")

        # 5. Things react.
        page.click("#strike")
        page.wait_for_timeout(600)
        boss = page.evaluate("""() => { const b = document.getElementById('boss'); return [b.getAttribute('aria-valuenow'), Math.round(parseFloat(getComputedStyle(b, '::after').width) / b.clientWidth * 100)]; }""")
        check("a strike takes 9 from the boss bar", boss == ["53", 53], str(boss))
        tabs = page.locator("#tabs [data-example] [role=tab]")
        tabs.nth(2).click()
        check("a pressed tab becomes the selected one", [tabs.nth(i).get_attribute("aria-selected") for i in range(3)] == ["false", "false", "true"])
        toggle = page.locator("#toggle [data-example] .pxl-toggle")
        before = toggle.evaluate("e => getComputedStyle(e).backgroundColor")
        toggle.click()
        check("the toggle switches off and changes colour", not toggle.is_checked() and toggle.evaluate("e => getComputedStyle(e).backgroundColor") != before)
        tip = page.locator("#tooltip [data-example] .pxl-tooltip")
        hidden = tip.evaluate("e => getComputedStyle(e, '::after').opacity")
        tip.hover()
        check("the tooltip shows on hover", (hidden, tip.evaluate("e => getComputedStyle(e, '::after').opacity")) == ("0", "1"))
        tip.focus()
        page.keyboard.press("Tab")
        page.keyboard.press("Shift+Tab")
        ring = tip.evaluate("e => { const s = getComputedStyle(e); return [s.outlineStyle, s.outlineWidth, s.outlineColor]; }")
        check("keyboard focus draws a ring of one unit in the focus colour", ring == ["solid", f"{unit}px", rgb(themes()["dusk"]["focus"])], str(ring))
        cursor = page.evaluate("""() => { const s = getComputedStyle(document.querySelector('#menu [data-example] [aria-current]'), '::before'); return [s.width, s.height, s.animationName]; }""")
        check("the menu cursor is a 3 by 5 pixel arrow that blinks", cursor == [f"{3 * unit}px", f"{5 * unit}px", "pxl-blink"], str(cursor))
        typed = page.evaluate("""() => { const t = document.querySelector('#typewriter [data-example] .pxl-type'); return [t.getBoundingClientRect().width, t.scrollWidth, t.textContent.length]; }""")
        check("the typewriter ends exactly as wide as its 18 letters", typed[2] == 18 and abs(typed[0] - unit - typed[1]) <= 1, str(typed))
        page.context.grant_permissions(["clipboard-read", "clipboard-write"])
        page.click("#panel [data-copy]")
        check("Copy puts the example's HTML on the clipboard", page.evaluate("navigator.clipboard.readText()") == '<div class="pxl-panel">A framed box.</div>')

        # 6. One variable scales everything.
        height = page.evaluate("document.querySelector('[data-example] .pxl-btn').getBoundingClientRect().height")
        page.fill("#unit", "6")
        bigger = page.evaluate("document.querySelector('[data-example] .pxl-btn').getBoundingClientRect().height")
        check("pixel size 6 makes a button one and a half times as high", (height, bigger) == (9 * 4, 9 * 6), f"{height} then {bigger}")
        page.fill("#unit", "4")
        check("no errors on the page", not problems, str(problems))

        # 7. A phone, and somebody who asked for less motion.
        phone = browser.new_page(viewport={"width": 390, "height": 800}, reduced_motion="reduce")
        phone.goto(url + "?theme=paper")
        phone.evaluate("document.fonts.ready")
        wide = phone.evaluate("[document.documentElement.scrollWidth, document.documentElement.clientWidth]")
        check("nothing sticks out sideways on a phone", wide[0] <= wide[1], str(wide))
        check("the address can ask for a theme", phone.evaluate("getComputedStyle(document.documentElement).backgroundColor") == rgb(themes()["paper"]["bg"]))
        still = phone.evaluate("""() => ['.pxl-blink', '.pxl-type', '.pxl-coins', '.pxl-spinner', '.pxl-loading', '.pxl-toast'].map(s => {
            const e = document.querySelector('[data-example] ' + s); return getComputedStyle(e).animationName + '/' + getComputedStyle(e, '::before').animationName; })""")
        check("with reduced motion nothing is animated", set(still) == {"none/none"}, str(still))
        phone.screenshot(path=str(ROOT / "docs" / "phone.png"))
        browser.close()
finally:
    if server:
        server.shutdown()
print(f"{sum(checks)} of {len(checks)} checks passed")
sys.exit(0 if all(checks) else 1)
