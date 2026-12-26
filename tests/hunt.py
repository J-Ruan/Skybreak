"""Hunt exercises, with real rounds and offline save checks. Optional --capture."""
from pathlib import Path
import sys

from modes import start
from rig9 import enter, rig

out = Path(__file__).resolve().parents[1] / 'test-output'
save = "JSON.stringify([manifest.data.stock,manifest.data.kit,manifest.data.coins,manifest.data.book,manifest.data.active,manifest.data.flight])"


def capture(t, name):
    if '--capture' in sys.argv:
        out.mkdir(exist_ok=True)
        if t.evaluate("state==='play'"):
            t.evaluate('render(.016)')
        t.screenshot(path=out / ('r6-' + name + '.jpg'), quality=94)


def choose(t, key):
    t.locator('#modal [data-do="' + key + '"]').click()
    if key != 'hunt-menu':
        t.wait_for_function("state==='play'")


# Simulate aim and trigger only. No HP edits, spawn overrides or instant kills.
fire = """steps=>{
  for(let i=0;i<steps&&state==='play';i++){
    const e=enemies.slice().sort((a,b)=>(a.code!=='m')-(b.code!=='m')||
      range(p.pos,a.pos)-range(p.pos,b.pos)).find(q=>clearLine(p.eye,q.pos))||enemies[0];
    if(!e){tick(.01);continue}
    const v=e.pos.clone().sub(p.eye);
    v.x+=cos(e.facing)*.276*e.lean;v.z-=sin(e.facing)*.276*e.lean;
    p.yaw=atan2(v.x,-v.z)-p.swayX;
    p.pitch=atan2(v.y+.522,Math.hypot(v.x,v.z))-p.swayY;
    input.aim=true;input.fire=true;
    if(!p.ammo[p.mode]&&!p.reload)reload();
    tick(.01)
  }
  return [state,s.time,p.hp,s.bullets,s.hits,enemies.map(e=>[e.code,e.hp]),s.hunt.bonus]
}"""


def desktop():
    with rig((1152, 648), auto=False) as (t, js, _):
        enter(t)
        start(t, "range")
        old = js(save)
        t.keyboard.press('g')
        assert t.locator('.hc6').count() == 3
        for i in range(3):
            choose(t, 'hunt-' + str(i))
            assert js('s.hunt && !s.lab && s.run.practice && !s.registered && enemies.length===3')
            js('advance8(68)')
            if i == 0:
                assert js("enemies.filter(e=>e.ai.order==='move').length===1 && enemies.some(e=>e.ai.order==='cover')")
                t.keyboard.down('d')
                js('advance8(32)')
                t.keyboard.up('d')
                assert js('p.pos.x>.15')
            capture(t, 'start' + str(i))
            print(i, js(fire, 39))
            capture(t, 'burst' + str(i))
            print(i, js(fire, 6000))
            assert js("state==='result' && s.hunt.complete && s.hunt.events.some(q=>q.type==='shot')")
            assert js("s.hunt.events.filter(q=>q.type==='kill').length===3 && s.hits>0 && s.hits<=s.bullets")
            capture(t, 'win' + str(i))
            t.locator('#seek6').press('Home')
            assert js("document.querySelector('#time6').textContent==='0.0 s'")
            t.locator('[data-event6]').first.click()
            assert js("Number(document.querySelector('#seek6').value)>0")
            assert js(save) == old
            choose(t, 'hunt-menu')
        choose(t, 'hunt-0')
        t.keyboard.press('p')
        assert js("state==='paused'")
        choose(t, 'hunt-0')
        js('advance8(369)')
        capture(t, 'cross')
        js('advance8(7600)')
        assert js("state==='result' && p.hp===0 && !s.hunt.complete")
        assert js("s.hunt.events.some(e=>e.type==='hurt' && e.unit && e.ray?.length===4)")
        capture(t, 'defeat')
        t.click('#play6')
        t.wait_for_function("Number($('#seek6').value)>0 && $('#play6').textContent==='暂停'")
        t.click('#play6')
        t.locator('#events6 button').filter(has_text='击中你').first.click()
        assert js("$('#events6 .live6').textContent.includes('击中你')")
        capture(t, 'impact')
        choose(t, 'hunt-0')
        js('p.safe=100;advance8(7600)')
        assert js("state==='result' && p.hp>0 && !s.hunt.complete && s.hunt.samples.length<695")
        choose(t, 'hunt-lab')
        assert js("!!s.lab && !s.hunt && enemies.length>0 && enemies.every(e=>e.dummy)")
        assert js(save) == old
        print("PASS exercises, replay, retry, defeat, timeout, exit and progress isolation")


if __name__ == '__main__':
    desktop()
