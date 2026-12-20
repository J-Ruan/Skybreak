"""Check effective hit target against the browser pick result and dispatch CDP at the same point."""
from pathlib import Path
from rig8 import rig,root
import json,sys,hashlib
out=Path(sys.argv[1]);out.mkdir(parents=True)
html=Path(sys.argv[2]) if len(sys.argv)>2 else root/'Skybreak.html'
data={'html':hashlib.sha256(html.read_bytes()).hexdigest(),'screens':[]}
with rig((844,390),True,html) as (page,js,_):
 js(Path('tests/fixtures4.js').read_text())
 src=Path('tests/edges6.py').read_text().split(' js("""')[1].split('""")')[0]
 js(src)
 js('room6()')
 for w,h in [(844,390),(320,568),(568,320),(390,844),(768,1024),(360,800)]:
  page.set_viewport_size(dict(width=w,height=h))
  for hand in ('right','left'):
   row=js("""hand=>{
     pref.layout7={landscape:{hand},portrait:{hand}};resize();touchPlan.mark();render(.01);
     const name=e=>e?.dataset?.key||e?.dataset?.touch||e?.id||e?.tagName;
     let rows=[];
     for(let e of $$('#overlay button,#pad,#commands9')){
       const {x,y,width:w,height:h}=e.getBoundingClientRect();
       if(!w||!h||getComputedStyle(e).visibility==='hidden')continue;
       const hits=[[w/2,h/2],[3,h/2],[w-3,h/2],[w/2,3],[w/2,h-3]].map(([u,v])=>document.elementFromPoint(x+u,y+v));
       rows.push({k:name(e),label:e.textContent.slice(0,12),x,y,w,h,hits:hits.map(a=>e.contains(a)?1:name(a)),style:getComputedStyle(e).pointerEvents})
     }
     return {hand,w:innerWidth,h:innerHeight,rows}
   }""",hand)
   page.screenshot(path=out/f'{w}-{hand}.jpg',quality=88)
   data['screens'].append(row)
   (out/'hits.json').write_text(json.dumps(data,ensure_ascii=False))
   print(w,hand,[(r['k'],r['hits'])for r in row['rows'] if r['k']!='commands9' and r['hits']!=[1]*5],flush=True)
   if w==844 and hand=='right':
    q=next(v for v in row['rows'] if v['k']=='KeyG')
    print(q,flush=True);page.touchscreen.tap(q['x']+q['w']/2,q['y']+q['h']/2)
    print(js('()=>{step4(1);return read6()}'),flush=True)
