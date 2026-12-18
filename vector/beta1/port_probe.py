"""Diagnostic only. Benchmark a candidate skyline batch layout in memory."""
from pathlib import Path
import sys
root=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(root))
from rig8 import rig
from statistics import median
from subprocess import check_output
from tempfile import TemporaryDirectory
src=(root/'test_perf_b1.py').read_text()
init=src.split('init="""',1)[1].split('"""',1)[0]
old=check_output(['git','show','08654d3:vector/Skybreak.html'],cwd=root)
current=check_output(['git','show','9a4eb26:vector/Skybreak.html'],cwd=root)
def candidate(src):
 s=src.decode()
 s=s.replace('  function tower(x,z,top,w){','''  // Avoid submitting the rear half of the skyline to both cameras.
  // Preserve entire towers and every window light in spatial batches.
  function skyline(){
    bake(scene,lit.facade).renderOrder=3;
    for(const l of lamps)box(...l);
    lamps.length=0;
    bake(scene,glow).renderOrder=4
  }
  function tower(x,z,top,w){''')
 s=s.replace('    tower(61*i,38','    skyline();\n    tower(61*i,38')
 s=s.replace('      tower(i*(91','      if(!j)skyline();\n      tower(i*(91')
 s=s.replace('2,0x3a484c,4.1)','2,0x3a484c,4.1);skyline()')
 s=s.replace('  bake(scene,lit.facade);\n  const rotor','  skyline();\n  const rotor')
 return s.encode()
with TemporaryDirectory() as d:
 initial=Path(d)/'baseline.html'
 initial.write_bytes(old)
 with rig((640,360),source=initial,auto=False) as (t,js,_):
  pages=[t]
  for i,body in enumerate([current,candidate(current)]):
   p=t.context.new_page();pages.append(p)
   url=f'https://eval{i}.test/'
   p.route(url,(lambda data: lambda r:r.fulfill(content_type='text/html;charset=utf-8',body=data))(body))
   p.goto(url)
  for page in pages:
   page.add_init_script('let nB=14;window.syncB=(i=0)=>{nB=(Math.imul(i,2654435761)^14)>>>0};Math.random=()=>((nB=Math.imul(nB,1664525)+1013904223)>>>0)/4294967296')
   page.reload();page.keyboard.press('Enter');page.wait_for_selector('#introGate',state='detached')
   page.evaluate(init,'low')
   page.evaluate('stageB','port')
  records=[[],[],[]]
  for i in range(54):
   for k in range(3):
    j=(i+k)%3
    r=pages[j].evaluate('sampleB()')
    if i>=9:records[j].append(r)
  for name,rows in zip(['test9','B1','candidate'],records):
   print(name,[median(col) for col in zip(*rows)],flush=True)
