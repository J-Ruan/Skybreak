"""Controlled poses for A/B comparison. Chromium screenshots of the offline HTML."""
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright

root=Path(__file__).resolve().parent
folder=root/'phase4'
folder.mkdir(exist_ok=True)
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=which('chromium'))
    t=b.new_page(offline=True,viewport={'width':1600,'height':900})
    errors=[]
    t.on('pageerror',lambda e: errors.append(str(e)))
    t.on('console',lambda e: errors.append(e.text[:300]) if e.type=='error' else None)
    t.set_content((root/'Skybreak.html').read_text())
    js=t.evaluate
    def shot(name):
        js('document.fonts.ready')
        t.wait_for_timeout(300)
        t.screenshot(path=str(folder/(name+'.jpg')),quality=94)
        print(name,errors,flush=True)
    js("""()=>{
      const frame=requestAnimationFrame.bind(window);
      requestAnimationFrame=fn=>fn.name==='loop'?0:frame(fn);
      pref.quality='high';pref.primary=3;sync()
    }""")
    t.click('#rackLaunch')
    t.wait_for_selector('#inventory [data-id="3"]')
    t.click('#forge')
    shot('stock')
    js("""()=>{
      for(const [k,v] of Object.entries({sight:'x4',muzzle:'suppress',magazine:'combo',rail:'laser',grip:'angle',stock:'fixed',skin:'camo'})){
        $('[data-socket='+k+']').click();$('[data-mod='+v+']').click()
      }
      $('[data-socket=sight]').click()
    }""")
    shot('custom')
    t.click('#equip')
    js("""()=>{
      window.config=bench.read(3);
      window.frameAt=(config,aim=0)=>{
        bench.save(3,config);resetGame();clearObjects();proceed();s.time=8;s.banner=0;
        p.pitch=.018;walk(.01);p.aim=aim;fieldTick(.01);render(aim?.5:.016)
      };frameAt({})
    }""")
    shot('carbine')
    js("frameAt(config)")
    shot('kit')
    js("frameAt(config,1)")
    shot('optic')
    js("""()=>{
      frameAt(config);input.use=true;
      for(let i=0;state==='play'&&i<130;i++)fieldTick(.01);
      $('#pouch [data-cell=n'+G.focus.items[1].uid+']').click()
    }""")
    shot('inventory')
    js("""()=>{
      closePack();resetGame();proceed();
      for(let i=0;i<213;i++)tick(.01);
      render(.016)
    }""")
    shot('contact')
    assert not errors,errors
    b.close()
