"""Compatibility with automatic input hints. Each transition from hardware keyboard
to touch is made via Chromium, without changing the simulated clock or result checks."""
from pathlib import Path
import sys
script=sys.argv.pop(1)
assert script in ('closing5','edges6')
p=Path('tests/'+script+'.py')
src=p.read_text()
if script=='closing5':
 key="    press(True,touch)"
 src=src.replace(key,"""    if touch:
     t.touchscreen.tap(422,195)
     js('render(.016)')
     assert js('touch()&&!input.fire&&!input.use&&!heldPointers.size')
"""+key)
else:
 key='  start=state(\'start\')'
 src=src.replace(key,"""  if method=='touch':
   page.touchscreen.tap(422,195)
   js('render(.016)')
"""+key)
 src=src.replace("  page.keyboard.press('b')","""  if method=='touch':
   page.locator('#commands9 [data-key=KeyB]').tap()
  else:page.keyboard.press('b')""")
 src=src.replace("  page.locator('[data-do=keep9]').click()","""  take=page.locator('[data-do=keep9]')
  if method=='touch':take.tap()
  else:take.click()""")
 # Playwright may pick an ancestor's clipped rectangle. Use the actual
 # CSS center only after hit-testing it against the currently displayed button.
 src=src.replace(' def touch(down):',""" def tap_command(code):
  xy=js(""" + repr("""code=>{
     render(.016);
     const e=document.querySelector('#commands9 [data-key='+code+']');
     const r=e.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2;
     if(r.width<44||r.height<44||!e.contains(document.elementFromPoint(x,y)))throw Error('unreachable '+code);
     return [x,y]}""") + """,code)
  print(code,xy,flush=True)
  page.touchscreen.tap(*xy)
 def touch(down):""")
 for code in ('KeyG','KeyB'):
  src=src.replace(f"page.locator('#commands9 [data-key={code}]').tap()",f"tap_command('{code}')")
assert src!=p.read_text()
exec(compile(src,str(p),'exec'))
