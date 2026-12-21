"""Use the same native-loop logger. Fast input with no extra seven-RAF
settling delay after mode selection. Keep error panels and exact event targets."""
from pathlib import Path
src=Path('tests/raf7.py').read_text()
def inject(old,new):
 global src
 assert src.count(old)==1
 src=src.replace(old,new)
inject("e.target.closest('button')?.dataset?.do||e.target.id","e.target.closest('button')?.dataset?.do||e.target.closest('button')?.dataset?.edit||e.target.id")
inject("act('mode-raid');mark('chosen')","""act('settings')
   for k in range(3):
    act('layout');mark('edit'+str(k))
    for name in ['size','undo','cancel']:
     t.tap('[data-edit='+name+']')
    print('close',k,js("[document.activeElement.dataset.do,document.activeElement.id]"),flush=True)
    mark('close'+str(k))
   t.keyboard.press('Escape');t.wait_for_function("!modal.open")
   act('mode-classic');act('mode-raid')
   print('chosen',js("[state,panel,menuMode,document.activeElement.dataset.do]"),flush=True)""")
exec(compile(src,'tests/raf7.py','exec'))
