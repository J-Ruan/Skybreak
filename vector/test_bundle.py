"""Offline harness. A separate clock lets tests drive the 10 ms simulation."""
from enter8 import enter8
from pathlib import Path
from shutil import which
from contextlib import contextmanager
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parent

@contextmanager
def bundle():
    errors = []
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=which("chromium"))
        page = browser.new_page(offline=True,viewport={"width":1600,"height":900})
        page.on('request',lambda e:errors.append(e.url[:80]))
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.on('console',lambda e:errors.append(e.text[:300]) if e.type=='error' else None)
        page.evaluate("""()=>{
          let seed=4091;window.setTestSeed=n=>seed=n;
          Math.random=()=>(seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
          const memory=new Map([['skybreak.workshop','{!'],['skybreak.v1',
            JSON.stringify({primary:3,tacticalBest:[15,32,48],bests:[90,25,10]})]]);
          Object.defineProperty(window,'localStorage',{configurable:true,value:{
            getItem:k=>memory.get(k),setItem:(k,v)=>memory.set(k,v)
          }});
          const start=AudioBufferSourceNode.prototype.start;
          window.voices=[];
          AudioBufferSourceNode.prototype.start=function(...args){
            voices.push([this.buffer?.length,this.playbackRate.value]);
            return start.apply(this,args)
          }
        }""")
        page.set_content((root/'Skybreak.html').read_text())
        page.evaluate("""()=>{
          const frame=requestAnimationFrame.bind(window);
          requestAnimationFrame=fn=>fn.name==='loop'?0:frame(fn);
          window.steps=(n,fn=tick)=>{for(let i=0;i<n;i++)fn(.01)};
          window.isolate=(id=3)=>{
            pref.primary=id;pref.difficulty=1;drop=0;pref.tactical=pref.advance=true;
            resetInput();resetGame();clearObjects();s.spawn=0;s.queue='r';s.gap=999;s.banner=0;
            p.pitch=0;walk(.01)
          }
        }""")
        enter8(page)
        yield page
        browser.close()
    assert not errors,errors

def run(page, name):
    for result in page.evaluate((root/name).read_text()):
        print("PASS",*result)
