"""Unchanged survival driver, against a chosen build. Usage: outputFolder pinned.html [--retry]."""
import sys
from pathlib import Path
src=Path('tests/survive5.py').read_text()
assert src.count('rig((640,360))')==src.count("(root/'Skybreak.html')")==1
src=src.replace('rig((640,360))','rig((640,360),source=Path(sys.argv[2]))').replace("(root/'Skybreak.html')","Path(sys.argv[2])")
if '--lock' in sys.argv:
 src=src.replace(' for k in [', ''' t.add_init_script("let rng6=41;Math.random=()=>((rng6=Math.imul(1664525,rng6)+1013904223>>>0)/4294967296);")
 t.reload();t.keyboard.press('Enter');t.wait_for_selector('#introGate',state='detached')
 js("async()=>{await manifest.refresh();pref.quality='low';await prepare();resize()}")
 for k in [''')
 assert src.count('rng6=41')==1
exec(compile(src,'tests/survive5.py','exec'))
