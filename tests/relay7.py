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
assert src!=p.read_text()
exec(compile(src,str(p),'exec'))
