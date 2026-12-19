"""Re-run the original input controller with a shared browser RNG, allowing AI outcomes to change."""
import sys
from pathlib import Path
from rig8 import root
# Reuse the original controller and initialization without the Beta 4 graphics-only equality check.
code=(root.parent/'tests/active4.py').read_text().split("if '--paired'")[0]
exec(code)
for name,path in [('before',Path(sys.argv[2])),('after',root/'Skybreak.html')]:
 with rig((640,360),touch=True,source=path,auto=False) as (t,js,_):
  t.add_init_script('let rng4=41;Math.random=()=>((rng4=Math.imul(1664525,rng4)+1013904223>>>0)/4294967296)')
  t.reload();t.keyboard.press('Enter');t.wait_for_selector('#introGate',state='detached')
  js("async()=>{await manifest.refresh();pref.quality='low';await prepare();resize()}")
  play_four(js,{'html':hashlib.sha256(path.read_bytes()).hexdigest(),'matches':[]},out/(name+'.json'))
