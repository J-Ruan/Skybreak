"""Map, finite supplies, persistence, death, visibility and the 3.5 regressions."""
from test_bundle import bundle, run,root

with bundle() as t:
    js=t.evaluate
    t.click('[data-do=mode-classic]')
    t.click('#start')
    t.wait_for_function("state==='play'")
    review=js((root/'test_review.js').read_text())
    assert review=={'wallAmmo':0,'-36':{'label':'绕至信标一侧','progress':0},
                    '-39':{'label':'坚守','progress':1},'memory':None,'remoteKill':False},review
    print("PASS hospital, stealth and storm", review)
    run(t,'test_loot.js')
