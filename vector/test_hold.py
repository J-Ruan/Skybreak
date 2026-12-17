"""Old hold mode. No stat or position overrides during play."""
from test_bundle import bundle,root
with bundle() as t:
    js=t.evaluate
    js("()=>{requestAnimationFrame=()=>{};build();live=true}")
    for tactical in (False,True):
        js("""value=>{
          setTestSeed(3517);pref.tactical=value;pref.advance=false;pref.difficulty=0;
          pref.primary=13;drop=0;resetInput();resetGame();proceed()
        }""",tactical)
        for wave in range(1,6):
            r=js((root/'test_advance.js').read_text(),True)
            print('HOLD',tactical,wave,r['panel'],r['hp'],r['kills'],r['time'],flush=True)
            assert r['wave']==wave and not r['captures'] and r['remaining']==0,r
            if wave<5:
                assert r['panel']=='upgrade'
                if tactical:js("act('ration-ammo')")
                js("act('boost'+(s.offers.includes(0)?s.offers.indexOf(0):0))")
            else:assert r['panel']=='victory' and r['guards']
