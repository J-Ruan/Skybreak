"""Reproduce three Beta 7 touch cases from a review checkout. No game writes."""
import argparse
import hashlib
import json
import shutil
import sys
from pathlib import Path

from playwright.sync_api import sync_playwright

sys.path.insert(0, str(Path("tests").resolve()))
from rig8 import rig

# Read bounds as the real HUD draws. Avoid sampling the canvas backing store as CSS px.
# Captures one frame, retains fillText, does not intervene in layout or hit testing.
TEXT = r"""() => {
  const original = ctx.fillText, rows = [], canvas = ctx.canvas;
  const rect = canvas.getBoundingClientRect();
  const controls = [...document.querySelectorAll('[data-touch],#ability,#commands9 button')];
  const own = Object.hasOwn(ctx, 'fillText');
  ctx.fillText = function(...args) {
    const [str,x,y] = args, m = this.measureText(str), t = this.getTransform();
    const a = t.transformPoint({x:x-m.actualBoundingBoxLeft,y:y-m.actualBoundingBoxAscent});
    const b = t.transformPoint({x:x+m.actualBoundingBoxRight,y:y+m.actualBoundingBoxDescent});
    const l = rect.left + a.x*rect.width/canvas.width, r = rect.left + b.x*rect.width/canvas.width;
    const u = rect.top + a.y*rect.height/canvas.height, d = rect.top + b.y*rect.height/canvas.height;
    const hits = controls.filter(el=>{
      const v = el.getBoundingClientRect(), css = getComputedStyle(el);
      return v.width && v.height && css.visibility==='visible' && css.opacity!=='0'
        && v.left<r && v.right>l && v.top<d && v.bottom>u;
    }).map(e=>e.dataset.touch || e.dataset.key || e.id);
    rows.push({text:String(str),bounds:[l,u,r,d],hits});
    return original.apply(this,args);
  };
  try { drawHUD() }
  finally { if (own) ctx.fillText = original; else delete ctx.fillText }
  return rows;
}"""

BUTTON = """selector => {
  const button = document.querySelector(selector);
  const {left:x,top:y,width:w,height:h} = button.getBoundingClientRect();
  const points = [[w/2,h/2],[3,h/2],[w-3,h/2],[w/2,3],[w/2,h-3]].map(([dx,dy])=>{
    const e = document.elementFromPoint(x+dx,y+dy);
    return {ok:!!e && button.contains(e),target:e?.closest('button')?.outerHTML.slice(0,85)};
  });
  return {center:[x+w/2,y+h/2],rect:[x,y,w,h],points};
}"""


def swipe(t, x, y, tx, ty):
    session = t.context.new_cdp_session(t)
    try:
        for i in range(9):
            session.send("Input.dispatchTouchEvent", {
                "type": "touchMove" if i else "touchStart",
                "touchPoints": [{"id": 1, "x": x+(tx-x)*i/8, "y": y+(ty-y)*i/8}],
            })
            t.wait_for_timeout(40)
        session.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []})
        t.wait_for_timeout(500)
    finally:
        session.detach()


def move(t, key, x, y):
    b = t.evaluate(BUTTON, "[data-move="+key+"]")
    swipe(t, *b["center"], x, y)
    return t.inner_text("#layout7 output")


def visible(b):
    return all(pt["ok"] for pt in b["points"])


def clear(lines):
    return bool(lines) and all(not line["hits"] for line in lines)


def alert(html, out, moved):
    name = "custom" if moved else "default"
    with rig((844, 390), True, html) as (t, js, _):
        js(Path("tests/fixtures4.js").read_text(encoding="utf-8"))
        t.tap("[data-do=settings]")
        if not js("pref.mute"):
            t.tap("[data-opt=mute]")
        notes = []
        if moved:
            t.tap("[data-do=layout]")
            for key, x in [("fire", 394), ("reload", 450)]:
                notes.append(move(t, key, x, 115))
            t.screenshot(path=out / "conflict.png")
            t.tap("[data-edit=save]")
        t.tap("[data-do=back]")
        state = js("""()=>{
          const m=boot4(43);
          Sound.set(0,0,0);Sound.stopRadio();signal4(m,0,4.95);m.step(.01);render(.01);
          return {caption:Sound.subtitle(),mute:pref.mute,mode:s.mode,
                  positions:pref.layout7?.landscape?.positions};
        }""")
        lines = [line for line in js(TEXT) if "最后五秒" in line["text"]]
        t.screenshot(path=out / (name+".png"))
        return dict(state=state, notes=notes, lines=lines)


def native(html, out):
    errors = []
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=shutil.which("chromium"))
        c = browser.new_context(offline=True, has_touch=True, viewport={"width":568,"height":320})
        url = "https://review.test/Skybreak.html"
        c.route(url, lambda route: route.fulfill(content_type="text/html;charset=utf-8",body=html.read_bytes()))
        t = c.new_page()
        t.set_default_timeout(45000)
        t.on("pageerror",lambda exc: errors.append(str(exc)))
        t.goto(url)
        t.tap("#enterGame")
        t.wait_for_selector("#front.live",state="attached")
        t.wait_for_selector("#introGate",state="detached")
        t.tap("[data-do=mode-classic]")
        t.wait_for_timeout(700)
        data = dict(browser=browser.version, errors=errors)
        for phase in ["classic","swiped"]:
            data[phase] = t.evaluate(BUTTON, "#start")
            data[phase]["scroll"] = t.evaluate("document.querySelector('#sortie').scrollTop")
            t.screenshot(path=out / (phase+".png"))
            if phase=="classic":
                swipe(t,455,221,455,96)
        t.set_viewport_size({"width":844,"height":390})
        t.wait_for_timeout(450)
        t.tap("[data-do=settings]")
        t.tap("[data-do=layout]")
        data["message"] = move(t, "fire", 425, 360)
        t.screenshot(path=out / "drop.png")
        t.tap("[data-edit=save]")
        t.tap("[data-do=layout]")
        data["reopen"] = t.evaluate(BUTTON, "[data-move=fire]")
        t.screenshot(path=out / "reopen.png")
        t.tap("[data-edit=cancel]")
        t.tap("[data-do=back]")
        t.tap("[data-do=warmup]")
        t.wait_for_function("state==='play' && s.mode==='range'")
        t.wait_for_timeout(400)
        data["ammo"] = [line for line in t.evaluate(TEXT) if " / " in line["text"] and "∞" in line["text"]]
        data["fire"] = t.evaluate(BUTTON, "[data-touch=fire]")
        t.screenshot(path=out / "range.png")
        initial = t.evaluate("s.bullets")
        t.touchscreen.tap(*data["fire"]["center"])
        t.wait_for_timeout(600)
        data["shots"] = t.evaluate("s.bullets") - initial
        browser.close()
        return data


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("html",type=Path)
    parser.add_argument("out",type=Path)
    parser.add_argument("--check",action="store_true",help="exit 1 on an unmet automated requirement")
    args = parser.parse_args()
    args.out.mkdir(parents=True,exist_ok=False)
    report = {"sha256": hashlib.sha256(args.html.read_bytes()).hexdigest()}
    checks = {}
    for flag in (False, True):
        name = "custom" if flag else "default"
        case = report[name] = alert(args.html, args.out, flag)
        checks[name] = case["state"]["mute"] and case["state"]["mode"]=="defuse" and clear(case["lines"])
    data = report["native"] = native(args.html, args.out)
    checks.update(editor=visible(data["reopen"]), ammo=clear(data["ammo"]),
                  fire=visible(data["fire"]) and data["shots"]>0, start=visible(data["classic"]),
                  noPageErrors=not data["errors"])
    report["checks"] = checks
    (args.out / "result.json").write_text(json.dumps(report,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
    print(report["sha256"], checks, flush=True)
    if args.check and not all(checks.values()):
        sys.exit(1)
