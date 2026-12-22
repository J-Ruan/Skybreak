"""Audit early decorative UUID consumption. No count balancing or fixed RNG in the game.
Take the same opening action as the cost driver, recording the positions at
which the public test generator is called. Supplied HTML files remain unchanged.
"""
from pathlib import Path
import sys,hashlib,json,difflib
from rig8 import rig
out=Path(sys.argv[1]);out.mkdir(parents=True)
source=Path('dist/Skybreak.html')
legacy=Path(sys.argv[2])
trial=legacy.with_name('atlas-check.html')
text=source.read_text()
a="function preload(i){for(const [key] of layout[i])texture(key)}"
b="function preload(i){sceneryObjects(()=>{for(const [key] of layout[i])texture(key)})}"
assert text.count(a)==1 and not trial.exists()
trial.write_text(text.replace(a,b))
p=Path('src/portraits.js')
s=p.read_text()
(out/'atlas.patch').write_text(''.join(difflib.unified_diff(s.splitlines(True),s.replace(a,b).splitlines(True),'a/'+str(p),'b/'+str(p))))
setup=Path('tests/cost5.py').read_text().split('meta=js("""')[1].split('""",mode)')[0]
for action,label in [('await prepare();','prepare'),('resetGame(wide?', 'reset'),('const startTime=', 'spawn')]:
 assert setup.count(action)==1
 setup=setup.replace(action,'sample("'+label+'");'+action)
obs={}
for side,html in [('original',legacy),('frozen',source),('isolated',trial)]:
 with rig((480,270),source=html,auto=False) as (page,js,_):
  page.add_init_script("""let rng=41;window.callsAS=0;window.countsAS=[];
   window.sample=k=>countsAS.push([k,callsAS,rng,portraits.maps.size]);
   Math.random=()=>{callsAS++;return (rng=Math.imul(1664525,rng)+1013904223>>>0)/4294967296}""")
  page.reload();js("sample('loaded')")
  page.keyboard.press('Enter');page.wait_for_selector('#introGate',state='detached');js("sample('activated')")
  meta=js(setup,'town')
  js("sample('ready')")
  rows=js('batch4()')
  js("sample('first10')")
  counts=js("countsAS")
  print(side,counts,rows[0][14:16],flush=True)
  obs[side]=dict(html=hashlib.sha256(html.read_bytes()).hexdigest(),sample=counts,meta=meta,actions=[r[8:13]+r[14:16] for r in rows])
  (out/'results.json').write_text(json.dumps(obs,indent=1))
print('original==isolated',obs['original']['actions']==obs['isolated']['actions'])
assert obs['original']['actions']==obs['isolated']['actions']
