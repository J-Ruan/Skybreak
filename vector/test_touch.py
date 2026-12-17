"""Offline touch emulation. Use the actual buttons and check their hit targets."""
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright

html = Path(__file__).with_name('Skybreak.html').read_text()
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which('chromium'))
    for width, height in [(844, 390), (390, 844)]:
        t = browser.new_page(offline=True, viewport={'width': width, 'height': height}, has_touch=True)
        errors = []
        t.on('pageerror', lambda e: errors.append(str(e)))
        t.on('console', lambda e: errors.append(e.text[:300]) if e.type == 'error' else None)
        t.set_content(html)
        js = t.evaluate
        js('document.fonts.ready')
        assert js("""()=>{
          const a=$('#deploy').getBoundingClientRect(),b=$('#level').getBoundingClientRect();
          return a.right<=b.left||a.left>=b.right||a.bottom<=b.top||a.top>=b.bottom
        }""")
        t.tap('#deploy')
        t.tap('[data-do=drop1]')
        t.tap('#start')
        t.wait_for_function("state==='play'")
        js("requestAnimationFrame=()=>{};s.banner=0;render(.01)")
        t.tap('[data-touch=gate]')
        assert js("()=>{for(let i=0;i<100;i++)tick(.01);return nearestLift().off}")
        js("p.pos.set(31,0,-70);walk(.01);render(.01)")
        t.tap('[data-touch=gate]')
        assert js("()=>{for(let i=0;i<100;i++)tick(.01);return !nearestLift().door&&nearestLift().f===1}")
        t.tap('[data-do=pause]')
        t.tap('#modal [data-do=chart]')
        assert js("state==='paused'&&$$('.chart button').length===15")
        t.tap('[data-do=pincrane]')
        assert js("state==='play'&&town.target.id==='crane'")
        js("p.pos.set(36,0,-69);walk(.01);render(.01)")
        t.tap('[data-touch=station]')
        assert js("cargo.goal===1")
        t.tap('[data-do=pause]')
        t.tap('#modal [data-do=chart]')
        t.tap('[data-do=continue]')
        t.tap('[data-do=pause]')
        t.tap('[data-do=restart]')
        t.wait_for_function("state==='play'")
        assert js('lifts.every(b=>!b.f)&&!cargo.f&&!cargo.goal')
        t.tap('[data-do=pause]')
        t.tap('[data-do=menu]')
        t.tap('#start')
        t.wait_for_function("state==='play'")
        assert not errors, errors
        print('PASS touch', width, height)
        t.close()
    browser.close()
