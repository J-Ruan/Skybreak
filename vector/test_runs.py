"""Standard tactical runs, using the real interaction timers and inventory UI."""
from enter8 import enter8
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright
from sys import argv
import json

root = Path(__file__).resolve().parent
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path=which("chromium"))
    t = b.new_page(offline=True, viewport=dict(width=1600, height=900))
    errors = []
    t.on("pageerror", lambda e: errors.append(str(e)))
    t.on("request", lambda e: errors.append(e.url[:80]))
    t.on("console", lambda e: errors.append(e.text[:300]) if e.type == "error" else None)
    js = t.evaluate
    js("""()=>{
      let seed=0;
      window.setSeed=n=>seed=n;
      Math.random=()=>(seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
      crypto.getRandomValues=a=>{a[0]=window.lootSeed;return a}
    }""")
    t.set_content((root / "Skybreak.html").read_text())
    js("""()=>{
      requestAnimationFrame=()=>{};build();live=true;
      pref.tactical=pref.advance=true;pref.primary=13;pref.difficulty=1
    }""")
    enter8(t)
    passed = 0
    for index in range(7):
        seed = 4700 + index
        js("""([i,n])=>{
          drop=i;setSeed(n);window.lootSeed=9000+n;
          resetInput();resetGame();proceed();
          input.use=true;
          for(let j=0;j<150&&state==='play';j++)tick(.01)
        }""", [index, seed])
        assert js("pouch.open&&G.focus.starter&&G.counts.search===1"), (index,js("p.supply?.name"))
        # Use the same cell and action buttons as a touch player.
        js("""()=>{
          const take=(key,action)=>{
            const o=G.focus.items.find(q=>q.key===key);
            $('#pouch [data-cell=n'+o.uid+']').click();
            $('#pouch [data-bag='+action+']').click()
          };
          take('belt','take');take('v2','ebody');take('aid','take');take('dot','take');
          $('#pouch [data-cell=b'+G.bag.findIndex(o=>o?.key==='dot')+']').click();
          $('#pouch [data-bag=fit]').click();$('#pouch [data-bag=close]').click()
        }""")
        assert js("wield().cfg.sight==='dot'&&G.slots.body.key==='v2'&&p.reserve[13]===140&&state==='play'")
        for wave in range(1,6):
            r = js((root / 'test_advance.js').read_text(), True)
            print(json.dumps(dict(drop=index,seed=seed,lootSeed=seed+9000,**r), ensure_ascii=False), flush=True)
            if r["panel"] == "victory" and wave == 5 and r["guards"] and r["captures"] == 4:
                passed += 1
                if '--capture' in argv and index==0:
                    js('render(.016)')
                    t.screenshot(path=str(root/'phase4/result.jpg'),quality=94)
                break
            if r["panel"] != "upgrade":
                break
            js("""()=>{
              act('ration-ammo');
              act('boost'+[0,3,1,5,2,4].map(id=>s.offers.indexOf(id)).find(i=>i>=0))
            }""")
    assert not errors, errors
    assert passed==7,passed
    b.close()
