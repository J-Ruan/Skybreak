"""Driving HUD hit tests. The two painted instrument bounds follow hud9 in CSS pixels."""
import hashlib,json,sys
from pathlib import Path
from rig8 import rig,root
out=Path(sys.argv[1]);out.mkdir(parents=True)
source=Path(sys.argv[2]) if len(sys.argv)>2 else root/'Skybreak.html'
data=dict(html=hashlib.sha256(source.read_bytes()).hexdigest(),views=[])
def save():
 (out/'matrix.json').write_text(json.dumps(data,ensure_ascii=False))
with rig((844,390),True,source) as (t,js,_):
 for f in ('fixtures4','pilot5'):js(Path('tests/'+f+'.js').read_text())
 js("""()=>{
   document.body.classList.add('touch');pref.mute=true;pref.simple=true;Sound.set(0,0,0);
   fresh5('royale',{seed:41,n:16,weather:2});advance8(30);const m=s.match;
   m.me.air=0;m.me.actor.hidden=false;
   const car=fleet.cars[0];Object.assign(car,{x:222,z:110,yaw:-PI/2});fleet.publish(car);
   place4(m.me,fleet.transform(car,-1.62));p.ground=true;advance8(3);
   input.board=true;advance8(48);input.board=false;
 }""")
 assert js("!!s.driver")
 for w,h in [(320,568),(360,800),(390,844),(568,320),(768,1024),(1280,720),(1366,768),(1920,1080),(844,390)]:
  t.set_viewport_size(dict(width=w,height=h))
  for hand in ['left','right']:
   row=js("""hand=>{
    const pad=hand==='left'?{west:10,east:12,north:18,south:12}:{west:0,east:0,north:0,south:0};
    for(const [k,x] of Object.entries(pad))document.documentElement.style.setProperty('--'+k,x+'px');
    pref.layout7={landscape:{hand},portrait:{hand}};resize();touchPlan.mark();render(.016);
    const v=W<H,k=clamp(min(W/1370,H/789),v?.75:.63,1.75),bar=(v?282:408)*k;
    const instruments={clock:[W/2-bar/2,13*k,bar,65*k],radar:[15*k,(v?96:15)*k,(v?118:161)*k,(v?118:161)*k]};
    const buttons=[],errors=[];
    for(const e of $$('#overlay button')){
     const {x,y,width:w,height:h}=e.getBoundingClientRect();
     if(!w||!h||getComputedStyle(e).visibility==='hidden')continue;
     const name=e.dataset.car||e.dataset.key||e.dataset.do||e.id;
     const hits=[[w/2,h/2],[3,h/2],[w-3,h/2],[w/2,3],[w/2,h-3]].map(([u,v])=>e.contains(document.elementFromPoint(x+u,y+v)));
     if(!hits.every(Boolean))errors.push(name+' tap');
     if(w<44||h<44||x<pad.west||y<pad.north||x+w>W-pad.east||y+h>H-pad.south)errors.push(name+' bounds');
     for(const [key,[a,b,c,d]] of Object.entries(instruments)){
       if(x<a+c&&x+w>a&&y<b+d&&y+h>b)errors.push(name+' over '+key)
     }
     buttons.push({name,x,y,w,h,hits})
    }
    if(!['ride','KeyM','pause','forward'].every(n=>buttons.some(b=>b.name===n)))errors.push('absent');
    return {W,H,hand,pad,instruments,buttons,errors}
   }""",hand)
   data['views'].append(row);save()
   if w in (320,568,844):t.screenshot(path=out/f'{w}-{hand}.jpg',quality=93)
   print(w,h,hand,row['errors'],flush=True)
 t.tap('#ride8');js("advance8(12);render(.016);void 0")
 data['exit']=js("()=>[!!s.driver,overlay.dataset.control,heldPointers.size]")
 save()
 print('exit',data['exit'])
 assert data['exit']==[False,'walk',0]
 assert not any(a['errors'] for a in data['views'])
