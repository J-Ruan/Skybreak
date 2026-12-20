"""Repeat active4 unchanged except for switching back from the keyboard to touch on site B."""
from pathlib import Path
src=Path('tests/active4.py').read_text()
key="  box=t.locator('#commands9 button[data-key=KeyF]').bounding_box()"
assert src.count(key)==1
src=src.replace(key,"""  if site:
   print('after keyboard',js('touch()'),flush=True)
   t.touchscreen.tap(w//2,h//2)
   js('render(.016)')
   print('after screen gesture',js('touch()'),flush=True)
   assert js('touch()&&!input.fire&&!input.use&&!heldPointers.size')
"""+key)
exec(compile(src,'tests/active4.py','exec'))
