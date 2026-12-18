"""Check 3.5 gameplay, navigation and two full advance campaigns offline."""
from enter8 import enter8
from pathlib import Path
from shutil import which
from sys import argv
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parent
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which('chromium'))
    t = browser.new_page(offline=True, viewport={'width': 1280, 'height': 720})
    t.set_default_timeout(90000)  # allow first WebGL shader compilation under shared CI load
    errors = []
    t.on('pageerror', lambda e: errors.append(str(e)))
    t.on('console', lambda e: errors.append(e.text[:300]) if e.type == 'error' else None)
    t.on('request', lambda e: errors.append(e.url[:80]))
    # world.js caches Math.random during bundle initialization.
    t.evaluate("""()=>{
      let seed=3517;
      window.seedCampaign=n=>{seed=n};
      Math.random=()=>(seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
    }""")
    t.set_content((root / 'Skybreak.html').read_text());enter8(t)
    js = t.evaluate
    t.click('[data-do=mode-classic]')
    t.click('#deploy')
    t.click('[data-do=hold]')
    assert js('!pref.advance')
    t.click('[data-do=advance]')
    t.click('[data-do=drop0]')
    t.click('#start')
    t.wait_for_function("state==='play'")
    js('requestAnimationFrame=()=>{}')
    assert js("pref.advance&&s.advance")
    t.keyboard.press('m')
    t.click('[data-do=pinpower]')
    assert js("state==='play'&&town.target.id==='power'&&town.route.length>10")
    t.keyboard.press('m')
    t.click('[data-do=autoRoute]')
    assert js("!town.target&&town.guide.kind==='site'")
    for name, detail in js((root / 'test_fronts.js').read_text()):
        print('PASS', name, detail)
    for tactical in (True, False):
        js("""tactical=>{
          seedCampaign(tactical?3517:3518);
          pref.tactical=tactical;pref.difficulty=0;pref.primary=13;drop=0;resetInput();resetGame();proceed()
        }""", tactical)
        for wave in range(1, 6):
            result = js((root / 'test_advance.js').read_text())
            print('ADVANCE', tactical, result)
            assert result['wave'] == wave and result['hits'] > 0
            assert result['captures'] == min(wave, 4) and result['remaining'] == 0
            if wave == 3:
                assert result['shotsAtRelay'] > 0 and result['relayHP'] == 0
            if wave < 5:
                assert result['panel'] == 'upgrade'
                if tactical:
                    js("act('ration-ammo')")
                js("act('boost'+(s.offers.includes(0)?s.offers.indexOf(0):0))")
            else:
                assert result['panel'] == 'victory' and result['guards'] and result['kills'] >= 42
                if tactical and '--capture' in argv:
                    js('render(.01)')
                    t.wait_for_timeout(350)
                    t.screenshot(path=str(root / 'phase4/advance.jpg'), quality=91)
    assert not errors, errors
    browser.close()
