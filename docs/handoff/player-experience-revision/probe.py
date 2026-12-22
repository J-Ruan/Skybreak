"""Offline UI regression. Run with Python 3, Playwright and system Chromium.
Exit 0 = sampled controls passed, 1 = reproduced UX defects, 2 = incomplete.
A new output directory is required. No personal profiles or save edits.
"""
import argparse
import csv
from hashlib import sha256
import json
import re
from pathlib import Path
from shutil import which
import sys
from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parent
URL = "https://ux-revision.test/"
MEASURE = """() => {
  const visible = [...document.querySelectorAll('#front button')].filter(e =>
    e.getClientRects().length && e.offsetWidth && getComputedStyle(e).visibility !== 'hidden');
  return visible.map(e => {
    const {x,y,width:w,height:h}=e.getBoundingClientRect();
    const main=e.matches('#modes button,#start,[data-do=warmup]');
    const points=[[w/2,h/2],[3,h/2],[w-3,h/2],[w/2,3],[w/2,h-3]];
    const hits=points.map(([a,b])=>e.contains(document.elementFromPoint(x+a,y+b)));
    const ok=Math.min(w,h)>=(main?44:32) && x>=0 && y>=0 &&
       x+w<=innerWidth+.01 && y+h<=innerHeight+.01 && hits.every(Boolean);
    return {id:e.dataset.do||e.dataset.base||e.id, x,y,w,h,hits,ok};
  });
}"""


def require(ok, reason):
    if not ok:
        raise ValueError(reason)


def run(html, out):
    data = html.read_bytes()
    out.mkdir(parents=True, exist_ok=False)
    record = dict(html=sha256(data).hexdigest(), geometry=[], taps=[], items=[], issues=[], errors=[])
    with (HERE/"baseline/sizes.csv").open(encoding="utf-8-sig") as f:
        sizes = [(int(w), int(h)) for w,h,_ in list(csv.reader(f))[1:]]
    require(len(set(sizes)) == len(sizes) == 52, "viewport list")
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=which("chromium"))
        record["browser"] = browser.version

        def start(held):
            p = browser.new_page(has_touch=True, offline=True, viewport={"width":640,"height":560})
            p.set_default_timeout(60000)
            p.on("pageerror", lambda e: record["errors"].append(str(e)))
            p.route(URL, lambda r:r.fulfill(body=data, content_type="text/html;charset=utf-8"))
            if held:
                p.add_init_script("""const raf=requestAnimationFrame.bind(window);
                  requestAnimationFrame=f=>f.name==='loop'?0:raf(f)""")
            p.goto(URL)
            p.tap("#enterGame")
            p.wait_for_selector("#introGate",state="detached")
            p.wait_for_selector("#start:visible")
            return p

        # Geometry only. The following interaction pass uses an unmodified RAF loop.
        p = start(True)
        for w,h in sizes:
            p.set_viewport_size({"width":w,"height":h})
            p.wait_for_timeout(180)
            sample = p.evaluate(MEASURE)
            keys = [x["id"] for x in sample]
            for key in ("mode-raid","mode-team","mode-classic","creative","start","warmup"):
                require(keys.count(key)==1, f"{w}x{h} missing/duplicate {key}")
            record["geometry"].append([w,h,sample])
            for row in sample:
                if not row["ok"]:
                    record["issues"].append(["geometry",w,h,row["id"]])
        p.close()
        print("geometry",len(sizes),record["issues"],flush=True)

        p = start(False)
        p.evaluate("""()=>{ window.uxTaps=[];
          document.addEventListener('click',e=>{
            const b=e.target.closest('button');
            if(b)uxTaps.push([b.dataset.do||b.dataset.base,e.clientX,e.clientY,e.isTrusted]);
          },true);
        }""")
        for w,h in [(640,560),(600,560),(640,360)]:
            p.set_viewport_size({"width":w,"height":h})
            p.wait_for_timeout(600)
            p.screenshot(path=out/f"lobby-{w}x{h}.jpg",quality=90)
            for target in ("right","center","left","top","bottom"):
                box = p.locator("#creative").bounding_box()
                x,y,a,b = [box[k] for k in ("x","y","width","height")]
                dx,dy = {"right":(a-3,b/2),"center":(a/2,b/2),"left":(3,b/2),
                         "top":(a/2,3),"bottom":(a/2,b-3)}[target]
                prev=p.evaluate("uxTaps.length")
                p.touchscreen.tap(x+dx,y+dy)
                p.wait_for_timeout(200)
                events=p.evaluate("n=>uxTaps.slice(n)",prev)
                opened=all(p.locator(f'[data-do="mode-{name}"]:visible').count()==1
                           for name in ["defuse","royale"])
                ok=opened and len(events)==1 and events[0][0]=="creative" and events[0][3]
                record["taps"].append([w,h,target,box,events,opened,ok])
                if not ok:
                    record["issues"].append(["tap",w,h,target])
                if p.locator("dialog[open]").count():
                    p.keyboard.press("Escape")
                    p.wait_for_selector("dialog[open]",state="detached")
            print("taps",w,h,record["taps"][-5][4],flush=True)

        p.set_viewport_size({"width":1366,"height":768})
        p.tap("[data-base=shop]:visible")
        def stock(key):
            p.locator(f'[data-stock="{key}"]:visible').first.tap()
        for tab,key,n in [(2,"belt",73),(3,"drink",1)]:
            stock(f"filter:{tab}")
            stock("pick:"+key)
            p.fill("#quantity",str(n))
            stock("buy")
            stock("confirm")
            p.wait_for_selector(".veil",state="detached")
            if p.locator('[data-stock="tab:0"]:visible').count():
                stock("tab:0")
        stock("close")
        def action(key):
            p.locator(f'[data-do="{key}"]:visible').first.tap()
        action("start")
        action("adjustLoad")
        for i,(name,amount) in enumerate([("重型弹","584"),("能量饮料","130")]):
            action("look"+str(i))
            text = p.locator(".uxItem:visible").inner_text()
            ok = name in text and text.count("估值")==1 and re.findall(r"估值\s*([0-9]+)",text)==[amount]
            record["items"].append([name,text,ok])
            if not ok:
                record["issues"].append(["valuation",name])
            p.screenshot(path=out/f"item-{i}.jpg",quality=90)
            action("toggleLoad")
        action("applyLoad")
        footer = p.inner_text("#modal footer")
        record["risk"]=footer
        if not all(x in footer for x in ["714","实扣保费 0","确认带入并出发"]):
            record["issues"].append(["risk",footer])
        browser.close()
    (out/"probe.json").write_text(json.dumps(record,ensure_ascii=False,indent=1)+"\n")
    require(not record["errors"], record["errors"])
    print(record["html"],record["issues"])
    return int(bool(record["issues"]))


if __name__=="__main__":
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("html",type=Path)
    parser.add_argument("out",type=Path)
    args=parser.parse_args()
    try:
        sys.exit(run(args.html,args.out))
    except Exception as error:
        print("INCOMPLETE",error,file=sys.stderr)
        sys.exit(2)
