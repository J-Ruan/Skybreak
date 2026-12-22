"""Trusted pointer sequences on all 52 viewports, resize, rotation, adjacent breakpoints.
Isolated layout pass uses rig8 (held game tick). Kit probe covers normal clock separately.
"""
import csv,json,sys,hashlib
from pathlib import Path
from rig8 import rig,root
sys.path.insert(0,'docs/handoff/player-experience-revision')
from probe import MEASURE,HERE
out=Path(sys.argv[1]);out.mkdir(parents=True)
html=Path(sys.argv[2]) if len(sys.argv)>2 else root/'Skybreak.html'
sizes=[(int(w),int(h),0,0,0,0) for w,h,_ in list(csv.reader((HERE/'baseline/sizes.csv').open(encoding='utf-8-sig')))[1:]]
assert len(set(sizes))==52
sizes.extend((w,h,0,0,0,0)for w in [600,640,740,844] for h in [549,550,551])
sizes.extend([(844,390,37,7,0,14),(390,844,0,0,23,12),(844,390,6,32,0,12),
              (720,560,42,10,8,12),(320,512,0,0,17,10),(568,320,22,4,0,10)])
data=dict(html=hashlib.sha256(html.read_bytes()).hexdigest(),sizes=[],errors=[],motion=[],resize=[],clock='rig8')
def save():(out/'edges.json').write_text(json.dumps(data,ensure_ascii=False))
with rig((640,560),True,html,auto=False) as (t,js,_):
 t.set_default_timeout(8000)
 t.tap('#enterGame');t.wait_for_selector('#introGate',state='detached')
 js("""()=>{window.delivered=[];
  for(const type of ['pointerdown','pointerup','click'])document.addEventListener(type,e=>{
   const b=e.target.closest('button');delivered.push([type,b?.dataset.do||b?.dataset.base,e.isTrusted,e.clientX,e.clientY])
  },true)
 }""")
 for i,(w,h,*safe) in enumerate(sizes):
  t.set_viewport_size(dict(width=w,height=h))
  js("a=>['west','east','north','south'].forEach((k,i)=>document.documentElement.style.setProperty('--'+k,a[i]+'px'))",safe)
  t.wait_for_timeout(100)
  rows=js(MEASURE)
  failures=[r['id']for r in rows if not r['ok']]
  if failures:data['errors'].append([i,w,h,failures])
  if (w,h) in [(640,560),(600,560),(320,530),(320,512),(640,551)]:
   t.screenshot(path=out/f'layout-{i}-{w}x{h}.png')
  b,=filter(lambda r:r['id']=='creative',rows)
  a,c=b['w'],b['h'];taps=[]
  for x,y in [(a/2,c/2),(3,c/2),(a-3,c/2),(a/2,3),(a/2,c-3)]:
   js('delivered.length=0')
   t.touchscreen.tap(b['x']+x,b['y']+y)
   seq=js('delivered.slice()')
   modes=js("""()=>[...document.querySelectorAll('dialog[open] [data-do^="mode-"]')].filter(b=>b.offsetHeight).map(b=>b.dataset.do)""")
   taps.append([seq,modes])
   if [r[:3]for r in seq]!=[[k,'creative',True]for k in ('pointerdown','pointerup','click')] or modes!=['mode-defuse','mode-royale']:
    data['errors'].append([i,w,h,seq,modes])
   if js('modal.open'):t.keyboard.press('Escape');t.wait_for_selector('dialog[open]',state='detached')
  data['sizes'].append([w,h,safe,rows,taps]);save()
  if (w,h) in [(640,560),(600,560),(320,530),(320,512),(1024,768),(640,551)]:
   for k in ['turn','inspect','portrait','reset']:
    js('delivered.length=0')
    if not t.locator('#pose:visible').count():t.tap('[data-do=extras]:visible')
    t.tap('[data-base="'+k+'"]:visible')
    t.wait_for_function("!modal.open")
    seq=js("delivered.filter(r=>r[0]==='click')")
    data['motion'].append([i,k,seq]);save()
    assert [row[1]for row in seq] in [[k],['extras',k]] and all(row[2] for row in seq)
  print(i,w,h,failures,flush=True)
 js("document.documentElement.style.cssText=''")
 for w,h in [(640,y)for y in range(540,564)]+[(x,560) for x in range(577,915,5)]+[(560,640),(640,560)]:
  t.set_viewport_size(dict(width=w,height=h))
  bad=[r for r in js(MEASURE) if not r['ok']]
  data['resize'].append([w,h,bad])
  if bad:data['errors'].append(['resize',w,h,[r['id']for r in bad]])
save();print('errors',data['errors'])
assert not data['errors'] and len(data['sizes'])==len(sizes)
