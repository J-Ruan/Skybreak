"""Touch selection, cancellation, throw, retrieval and narrow viewport checks."""
from veil import capture
from hunt import save
from rig9 import rig, enter

with rig((915, 480), touch=True, auto=False) as (t, js, _):
    enter(t)
    t.tap('[data-do=warmup]')
    t.wait_for_function("state==='play'")
    original = js(save)
    t.tap('[data-do=pause]')
    t.tap('#modal [data-do=hunt-menu]')
    capture(t, "touch-menu")
    t.tap('#modal [data-do=hunt-3]')
    t.wait_for_function("state==='play'")
    js("advance8(35)")
    capture(t, "touch-dock")

    def tap(k):
        t.tap('[data-touch="' + k + '"]', timeout=5000)

    tap("more")
    capture(t, "touch-tools")
    tap("veil2")
    assert js("veil.pose().kind===2")
    tap("aim")
    assert js("!veil.holding() && !p.zoom")
    tap("more")
    tap("veil0")
    js("advance8(15)")
    capture(t, "touch-aim")
    tap("fire")
    js("advance8(140)")
    assert js("!s.bullets && clouds.length")
    # Position next to the recorder to isolate the touch hitbox.
    js("p.pos.set(0,0,1.7);p.pitch=-.45;advance8(12)")
    capture(t, "touch-case")
    el=t.locator('[data-touch=use]')
    assert el.inner_text() == '回收'
    pt=el.bounding_box()
    cd=t.context.new_cdp_session(t)
    cd.send('Input.dispatchTouchEvent', {'type':'touchStart','touchPoints':[{'x':pt['x']+pt['width']/2,'y':pt['y']+pt['height']/2}]})
    js('advance8(96)')
    cd.send('Input.dispatchTouchEvent', {'type':'touchEnd','touchPoints':[]})
    assert js('s.hunt.take')
    js("p.pos.set(0,0,15);advance8(195)")
    assert js("s.hunt.complete && s.hunt.bonus")
    capture(t, "touch-report")
    t.tap('#modal [data-do=hunt-menu]')
    t.set_viewport_size({'width': 390, 'height': 844})
    assert js("modal.scrollWidth<=modal.clientWidth+1")
    capture(t, "portrait")
    t.tap('#modal [data-do=menu]')
    assert js(save) == original
    print('PASS touch selection, cancel, throw, hold to collect, return and portrait menu')
