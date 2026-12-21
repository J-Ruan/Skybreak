"""Offline interaction smoke test of Skybreak-Lobby.html, never the game.
Requires Playwright and chromium on PATH. No writes to the prototype directory.
"""
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright

HTML = Path(__file__).with_name("Skybreak-Lobby.html").read_bytes()
SIZES = [(1920,1080),(1440,900),(1366,768),(1280,720),(1024,768),(768,1024),
         (844,390),(812,375),(740,360),(640,360),(568,320),(390,844),(375,667),
         (360,800),(320,568),(1180,820),(915,412),(667,375),(854,480)]
URL = "https://prototype.test/"


def require(condition, message):
    if not condition:
        raise ValueError(message)


def check(browser, touch):
    page = browser.new_page(has_touch=touch, offline=True)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("request", lambda req: errors.append(req.url) if req.url != URL else None)
    page.route(URL, lambda r: r.fulfill(content_type="text/html; charset=utf-8", body=HTML))
    page.set_default_timeout(6000)
    page.goto(URL)
    panel = page.locator("dialog")
    require(page.locator("#scene").evaluate("e=>e.naturalWidth>0"), "scene missing")

    def act(*actions):
        for action in actions:
            scope = panel if panel.is_visible() else page
            control = scope.locator(f'[data-act="{action}"]:visible').first
            control.tap() if touch else control.click()

    def expect(*labels):
        text = panel.inner_text()
        for label in labels:
            require(label in text, (label, text))

    def visible(selector):
        bad = page.evaluate("""s => {
          const nodes = Array.from(document.querySelectorAll(s))
          if (!nodes.length) return ['no matches']
          return nodes.filter(e => {
            const r = e.getBoundingClientRect()
            return r.x < 0 || r.y < 0 || r.bottom > innerHeight || r.right > innerWidth ||
               (e.matches('button') && (r.width < 44 || r.height < 44)) ||
               [.08, .5, .92].some(f =>
                  !e.contains(document.elementFromPoint(r.x+r.width*f,r.y+r.height*.5)))
          }).map(e => e.dataset.act || e.className)
        }""", selector)
        require(not bad, (page.viewport_size, selector, bad))

    for w, h in SIZES:
        if (w < 950) != touch:
            continue
        page.set_viewport_size(dict(width=w, height=h))
        require(page.locator('#focus .mode:visible').count() == 3, "three main modes")
        visible('#focus button,#creative,header button:not([data-act=home])')
        for m, text in [(1, "开始竞技"), (2, "挑战五波"), (0, "准备出发")]:
            act(f"mode{m}")
            require(page.locator("#go").inner_text().strip() == text, text)
            visible("#go,#options button")
        act("go")
        expect("免费出发")
        visible(".dbottom button,.dtop button")
        act("load", "pick0", "pick1")
        expect("714")
        act("saveLoad")
        expect("714", "可能丢失", "确认带入并出发")
        visible(".dbottom button,.dtop button,.dbottom p")
        act("load", "basic", "prev")
        expect("714")
        act("load", "basic", "saveLoad")
        expect("免费出发")
        act("exit")
        print(w, h, "touch" if touch else "mouse", "OK", flush=True)

    page.set_viewport_size(dict(width=844, height=390) if touch else dict(width=1920, height=1080))
    act("warehouse", "view1", "mark1", "toRaid")
    expect("130")
    act("raidType1")
    expect("练习不扣")
    panel.locator("summary").last.click()
    panel.locator("#seed").fill("412")
    act("raidStart")
    expect("练习局", "412")
    act("exit", "go", "raidStart")
    expect("正式局", "自带 1 件")
    act("exit", "warehouse", "view1", "mark1", "exit", "guide", "touch1")
    expect("点「地图」")
    act("touch0")
    expect("M")
    act("range")
    expect("免费试枪")
    act("exit", "operators", "person2")
    require(page.locator("#name").inner_text() == "猎鹰", "operator")
    act("mode1", "guns", "weapon7", "go")
    expect("AA12")
    act("exit", "mode2", "rules", "style1", "diff1", "exit", "go")
    expect("战术", "标准")
    act("exit", "range")
    expect("训练靶场")
    act("exit", "workshop", "extra3", "extraType1", "extraStart")
    expect("练习", "5 对 5")
    act("exit", "workshop", "extra3")
    page.keyboard.press("Escape")
    expect("创意工坊")
    act("extra4", "pop1", "extraStart")
    expect("正式", "32 人")
    act("exit")
    require(page.evaluate("localStorage.length") == 0 and not errors, errors)
    print("prototype paths OK", "touch" if touch else "mouse", flush=True)
    page.close()


if __name__ == "__main__":
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=which("chromium"))
        for is_touch in (True, False):
            check(browser, is_touch)
        browser.close()
