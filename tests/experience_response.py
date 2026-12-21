"""B7F native comparison. Keep the RAF clock, shared checkpoints and real input.
usage: OUT OLD NEW [--rapid] [--trace] [--pilot] [--free]
"""
from pathlib import Path
import sys
rapid='--rapid' in sys.argv
trace='--trace' in sys.argv
pilot='--pilot' in sys.argv
free='--free' in sys.argv
monitor=Path('tests/native7f.py').read_text()
exec(monitor.split('prefix=Path(')[0])
exec(Path('tests/respond7r.py').read_text().split('exec(compile(')[0])
if not rapid:
 inject('for k in range(3):','for k in range(1):')
 inject("act('mode-classic');act('mode-raid')","act('mode-classic');mark('classic');act('mode-raid');mark('chosen')")
if trace:
 exec(monitor[monitor.index('inject("   t.goto'):monitor.rindex('exec(compile(src')])
 inject("dom('#seed')?'outfit'", "dom('[data-do=launchRaid]')?'outfit'")
 inject("stage==='outfit'?'#seed'", "stage==='outfit'?'[data-do=launchRaid]'")
inject("e.target.closest('button')?.dataset?.edit||e.target.id","e.target.closest('button')?.dataset?.edit||e.target.id||(e.target.closest('summary')?'scenario':'')")
inject('   for attempt in range(2):',"""   for attempt in range(1):""")
route='''
   act('start')
   t.wait_for_selector('[data-do=launchRaid]')
   js("survey7.outfitAt=performance.now()")
   assert js("panel==='outfit'")
   if n:
    assert not t.locator('#seed').count() and '免费出发' in t.inner_text('#modal footer')
'''
if not free:
 route+="""
    act('practice')
    tap_scenario=lambda:t.tap('.scenario summary')
    %s
    t.wait_for_function("document.activeElement.id==='seed'",timeout=10000)
    js('survey7.scenarioAt=performance.now()')
   %s
   assert js("document.activeElement.id==='seed' && $('#seed').value==='73'")
""" % ("timed('scenario',tap_scenario)" if trace else 'tap_scenario()',"""timed('seed',lambda:t.fill('#seed','73',timeout=20000))""" if trace else "t.fill('#seed','73',timeout=20000)")
route+="""   mark('plan')
   """
src=src[:src.index("   for attempt in range(1):")]+route+src[src.index("act('launchRaid');"):]

end="""
   assert js("!!s.raid.practice")==(%r)
   js("survey7.returnInput=[touch(),!!document.pointerLockElement]")
   if n and '--mixed' in sys.argv:act('pause')
   else:t.keyboard.press('p')
   t.wait_for_function("panel==='pause'")
   act('menu');act('abandonRun');act('menu')
   t.wait_for_function("state==='menu'&&!modal.open")
   mark('home')
   assert js("!manifest.data.active&&!manifest.data.flight&&manifest.data.coins===10000")
   for k in ['start','launchRaid','abandonRun']:
    assert js("k=>survey7.events.filter(e=>e[0]==='click'&&e[1]===k).length",k)==1
""" % (not free)
pos=src.index("   finish_trace(dest)" if trace else "   b.close()")
src=src[:pos]+end+src[pos:]
if free:
 src=src[:src.index("   for j in range(2):")]+src[src.index("   act('start')"):]
if free or pilot:
 inject(' for i in range(3):',' for i in range(1):')
 inject('  for n in ([1,0] if i==1 else [0,1]):','  for n in [1]:')
exec(compile(src,'tests/raf7.py (experience)','exec'))
