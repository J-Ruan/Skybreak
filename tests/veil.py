"""Seventh-round exercises, using actual input, a fixed clock and offline WebGL."""
from pathlib import Path
import sys

from hunt import choose, save
from modes import start
from rig9 import enter, rig

out = Path(__file__).resolve().parents[1] / "test-output"


def capture(t, name):
    if t.evaluate("state==='play'"):
        t.evaluate("render(.025)")
    if '--capture' in sys.argv:
        out.mkdir(exist_ok=True)
        t.screenshot(path=out / ('r7-' + name + '.jpg'), quality=94)


def main():
    with rig((1280, 720), auto=False) as (t, js, _):
        enter(t)
        start(t, "range")
        before = js(save)
        t.keyboard.press('g')
        capture(t, "menu")
        choose(t, "hunt-3")
        js('advance8(25)')
        capture(t, 'dock')
        t.keyboard.press('4')
        js('advance8(12)')
        capture(t, 'aim')
        t.keyboard.press('j')
        assert js("s.bullets===0&&!veil.holding()")
        js('advance8(136)')
        capture(t, 'fog')
        assert js("clouds.length && !clearLine(p.eye,new V(0,1.4,-4))")
        t.keyboard.down('w')
        js("for(let i=0;i<450&&!s.hunt.near;i++)tick(.01)")
        t.keyboard.up('w')
        print(js('[s.time,p.pos,p.hp,s.hunt.near,s.hunt.events.slice(-2)]'))
        assert js('s.hunt.near')
        t.keyboard.down('f')
        js('advance8(42);p.pitch=-.53')
        capture(t, 'collect')
        js('p.pitch=-.027')
        t.keyboard.up('f')
        js('advance8(4)')
        assert js('!s.hunt.take && !s.hunt.hold')
        t.keyboard.down('f')
        js('advance8(91)')
        t.keyboard.up('f')
        assert js('s.hunt.take')
        capture(t, 'retrieved')
        t.keyboard.down('s')
        js("for(let i=0;i<500&&!s.hunt.near;i++)tick(.01)")
        t.keyboard.up('s')
        js('advance8(80)')
        capture(t, 'exit')
        print(js('[state,p.pos,p.hp,s.time,s.hunt.hold]'))
        js('advance8(120)')
        capture(t, 'report')
        assert js("state==='result' && s.hunt.bonus && s.hunt.complete && !s.bullets && !s.kills")
        t.locator('#events6 button').filter(has_text='烟幕展开').first.click()
        capture(t, 'report-mist')
        assert js(save) == before
        print("PASS smoke, hold cancellation, recovery and return without firing")
        choose(t, 'hunt-menu')
        choose(t, 'hunt-0')
        assert js("!clouds.length && !veil.holding()")
        js("advance8(42)")
        t.keyboard.press('4')
        js('advance8(15)')
        capture(t, 'mist')
        t.mouse.click(630, 340, button="right")
        assert js('!veil.holding()')
        t.keyboard.press('4')
        t.mouse.click(630, 340)
        js('advance8(130)')
        capture(t, 'screen')
        t.keyboard.press('5')
        js('advance8(15)')
        capture(t, 'echo')
        t.keyboard.press('j')
        js('advance8(112)')
        capture(t, 'lure')
        t.keyboard.press('6')
        js('advance8(15)')
        capture(t, 'wave')
        t.keyboard.press('j')
        js('advance8(99)')
        capture(t, 'pulse')
        print(js('s.hunt.events.map(e=>e.type)'))
        assert js("!s.bullets && ['mist','lure','shock'].every(k=>s.hunt.events.some(e=>e.type===k))")
        js('advance8(240)')
        assert js("clouds.every(q=>q.age<5.4)")
        t.keyboard.press('4')
        t.keyboard.press('p')
        assert js("!veil.holding() && state==='paused'")
        choose(t, 'hunt-lab')
        assert js("s.lab && !s.hunt && !veil.holding() && !clouds.length")
        assert js(save) == before
        print("PASS three devices, cancel, pause and exit, progress unchanged")


if __name__ == '__main__':
    main()
