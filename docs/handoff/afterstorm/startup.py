"""Measure the first default '准备出发' click. Offline, fresh contexts, no RAF hook.
Usage: python startup.py OLD.html NEW.html NEW_DIRECTORY [--settled] [--pilot]
The optional delay and single-pair pilot are for diagnosis only.
"""
import argparse
import hashlib
import json
from pathlib import Path
import shutil

OBSERVE = """() => {
 const now=()=>performance.now(), log=window.readiness={counts:[0,0]};
 document.addEventListener('click',e=>{
   const b=e.target.closest('button');
   if (b?.id==='enterGame' && e.isTrusted) {
     log.counts[0]++; log.tap=e.timeStamp; log.click=now();
   }
   if (b?.id==='start' && e.isTrusted) {
     log.counts[1]++; log.tapStart=e.timeStamp; log.clickStart=now();
   }
 },true);
 const r=new MutationObserver(()=>{
   if(!log.click)return;
   if(!log.cover&&!document.querySelector('#introGate'))log.cover=now();
   if(!log.live&&document.querySelector('#front.live'))log.live=now();
   if(log.live&&!log.hit){
     const el=document.querySelector('#start'),d=el.getBoundingClientRect();
     const x=d.x+d.width/2,y=d.y+d.height/2;
     if(!el.disabled&&el.contains(document.elementFromPoint(x,y))){
       log.hit=now();log.pt=[x,y];
     }
   }
   if(log.clickStart&&document.querySelector('dialog[open] [data-do=launchRaid]')){
     log.plan=now();r.disconnect();
   }
 });
 r.observe(document.body,{attributes:true,childList:true,subtree:true});
}"""
READY = """() => {
 const el=document.querySelector('dialog[open] [data-do=launchRaid]');
 if(!el||el.disabled||!el.innerText.includes('免费出发'))return false;
 const b=el.getBoundingClientRect();
 return el.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2));
}"""


def run(pw, src, index, name, out, delay, pilot):
    browser = pw.chromium.launch(executable_path=shutil.which("chromium"))
    page = browser.new_page(viewport={"width":844,"height":390}, has_touch=True, offline=True)
    errors = []
    page.on("pageerror", lambda e:errors.append(str(e)))
    row = dict(idx=index, version=name, html=hashlib.sha256(src).hexdigest(),
               browser=browser.version, delay=delay, pilot=pilot, errors=errors)
    try:
        page.set_default_timeout(60000)
        url = "https://audit.test/"
        page.route(url, lambda r:r.fulfill(content_type="text/html;charset=utf-8", body=src))
        page.goto(url)
        page.wait_for_selector("#enterGame")
        if page.evaluate("localStorage.length"):
            raise ValueError("non-empty profile")
        page.evaluate(OBSERVE)
        page.tap("#enterGame")
        page.wait_for_function("window.readiness.hit>0")
        if delay:
            page.wait_for_timeout(delay)
        page.touchscreen.tap(*page.evaluate("readiness.pt"))
        page.wait_for_function("readiness.plan>0")
        page.wait_for_function(READY)
        row.update(page.evaluate("({...readiness,quality:pref.quality,ready:performance.now()})"))
        if errors or row["counts"] != [1,1]:
            raise ValueError("browser error or duplicate input")
        print(index, name, "enter→hit", round(row["hit"]-row["tap"],1),
              "start→DOM", round(row["plan"]-row["tapStart"],1), flush=True)
        return row
    except Exception as e:
        errors.append(str(e))
        raise
    finally:
        with (out / f"{name}-{index}.json").open("x") as f:
            json.dump(row, f, ensure_ascii=False)
        browser.close()


if __name__ == "__main__":
    from playwright.sync_api import sync_playwright
    p=argparse.ArgumentParser(description=__doc__)
    for opt in ("old","new","out"):
        p.add_argument(opt,type=Path)
    p.add_argument("--settled",action="store_true")
    p.add_argument("--pilot",action="store_true")
    args=p.parse_args()
    inputs={"old":args.old.read_bytes(),"new":args.new.read_bytes()}
    args.out.mkdir(parents=True,exist_ok=False)
    with sync_playwright() as engine:
        for i in range(1 if args.pilot else 3):
            for name in (["new","old"] if i==1 else ["old","new"]):
                run(engine, inputs[name], i, name, args.out, 6000 if args.settled else 0, args.pilot)
