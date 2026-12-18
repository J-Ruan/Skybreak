"""Run after build.py. Browser-native geometry, AI, offline UI and campaign checks."""
from enter8 import enter8
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parent
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which('chromium'))
    t = browser.new_page(offline=True, viewport={'width': 1600, 'height': 900})
    errors = []
    t.on('pageerror', lambda e: errors.append(str(e)))
    t.on('console', lambda e: errors.append(e.text[:300]) if e.type == 'error' else None)
    t.on('request', lambda e: errors.append(e.url[:80]))
    t.evaluate('''()=>{
      let seed=917;
      Math.random=()=>(seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
      const Original=AudioContext;
      window.AudioContext=class extends Original{
        constructor(...args){super(...args);window.gameAudio=this}
      }
    }''')
    t.set_content((root / 'Skybreak.html').read_text());enter8(t)
    js = t.evaluate
    t.set_default_timeout(90000)
    t.click('[data-do=mode-classic]')
    t.click('#deploy')
    t.click('[data-do=drop1]')
    t.click('#start')
    t.wait_for_function("state==='play'")
    js('requestAnimationFrame=()=>{}')
    assert js("drop===1&&nearestLift().door&&Array.from(document.images).every(i=>i.naturalWidth)")
    js('pref.advance=false')
    for name, value in js((root / 'test_port.js').read_text()):
        print('PASS', name, value)
    assert js("gameAudio.state==='running'")
    # Campaign pilot uses normal movement, weapons, damage, AI and upgrades.
    # No direct kills, stat boosts, forced spawns or wave skips.
    for tactical in (True, False):
        js(f"pref.tactical={str(tactical).lower()};pref.difficulty=0;pref.primary=13;drop=0;resetGame();proceed()")
        for wave in range(1, 6):
            result = js((root / 'test_campaign.js').read_text())
            print('CAMPAIGN', tactical, result)
            assert result['wave'] == wave and result['hits'] > 0
            if wave < 5:
                assert result['panel'] == 'upgrade'
                if tactical:
                    js("act('ration-ammo')")
                js("act('boost'+(s.offers.includes(0)?s.offers.indexOf(0):0))")
            else:
                assert result['panel'] == 'victory' and result['guards']
                assert result['kills'] >= 42 and result['remaining'] == 0
    assert not errors, errors
    browser.close()
