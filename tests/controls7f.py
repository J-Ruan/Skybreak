"""Native control events after applying a layout. No CSS overrides or synthetic hits."""
import hashlib,json,sys
from pathlib import Path
from rig8 import rig,root
out=Path(sys.argv[1]);out.mkdir(parents=True)
game=Path(sys.argv[2]) if len(sys.argv)>2 else root/'Skybreak.html'
data=dict(html=hashlib.sha256(game.read_bytes()).hexdigest(),rows=[])
def save():(out/'controls.json').write_text(json.dumps(data,ensure_ascii=False))
inspect="""key=>{
 const all=Array.from($$('#overlay [data-face='+key+']')).filter(e=>e.getBoundingClientRect().width);
 if(all.length!==1)throw Error(key+': '+all.length);
 const e=all[0],{x,y,width:w,height:h}=e.getBoundingClientRect(),s=getComputedStyle(e);
 return {rect:[x,y,w,h],alpha:+s.getPropertyValue('--opacity'),opacity:+s.opacity,color:s.backgroundColor,
   active:e.matches(':active'),pressed:e.classList.contains('pressed'),shadow:s.boxShadow,cool:e.classList.contains('cool'),
   label:e.innerText,held:heldPointers.size,fire:!!input.fire,use:!!input.use,recover:!!input.recover,zoom:!!p.zoom,
   events:events7.slice(-3),shots:s.bullets,
   hits:[[w/2,h/2],[3,h/2],[w-3,h/2],[w/2,3],[w/2,h-3]].map(([i,j])=>e.contains(document.elementFromPoint(x+i,y+j)))}
}"""
with rig((844,390),True,game) as (t,js,_):
 js(Path('tests/pilot5.js').read_text())
 js("""()=>{
  window.events7=[];
  for(const typ of ['pointerdown','pointerup','pointercancel'])
   window.addEventListener(typ,e=>events7.push([e.type,e.target.closest('[data-face]')?.dataset.face,e.pointerId]),true);
  document.body.classList.add('touch');
  fresh5('raid',{seed:41,id:4,contract:0,mod:false,load:[],cfg:{}});advance8(40);render(.016)
 }""")
 client=t.context.new_cdp_session(t)
 def event(kind,points=[]):
  client.send('Input.dispatchTouchEvent',dict(type='touch'+kind,touchPoints=points))
 def check(item,n,rect):
  assert item['rect']==rect and all(item['hits']) and item['opacity']==1,item
  assert item['alpha']==(100-n)/100,item
  parts=item['color'].removesuffix(')').split(',')
  assert (float(parts[-1]) if len(parts)==4 else 1)==item['alpha'],item
 for selector in ['all','fire','aim','reload','use','skill']:
  key='pause' if selector=='all' else selector
  rect=None
  for n in [0,1,10,37,55,59,60]:
   js("""([key,n])=>{const alpha=(100-n)/100;
     pref.layout7={landscape:key==='all'?{alpha}:{alpha:.87,overrides:{[key]:alpha}}};
     touchPlan.mark();render(.016);events7.length=0
   }""",[selector,n])
   # Native :active can outlive a tap even after pointerup (notably when
   # toggling aim back off). Check every down/up first; require a neutral
   # reference before starting the next, independent colour sample.
   t.wait_for_function("key=>!document.querySelector('#overlay [data-face='+key+']:active')",arg=key,timeout=4000)
   a=js(inspect,key)
   assert not a['pressed'] and not a['active']
   if rect is None:rect=a['rect']
   x,y,w,h=rect
   event('Start',[dict(x=x+w/2,y=y+h/2,id=7)])
   t.wait_for_function("events7.length>=1")
   if n==37:t.wait_for_timeout(380)
   b=js(inspect,key)
   if n==37:t.screenshot(path=out/(selector+'-down.png'))
   # Cancel avoids navigating away on the global Pause button.
   end='Cancel' if selector=='all' or n in (1,37,59) else 'End'
   event(end);t.wait_for_function('events7.length>=2')
   t.wait_for_timeout(100)
   z=js(inspect,key)
   data['rows'].append(dict(key=key,n=n,start=a,during=b,end=z,release=end));save()
   for sample in [a,b,z]:check(sample,n,rect)
   assert b['events'][-1][:2]==['pointerdown',key] and z['events'][-1][0]==('pointercancel' if end=='Cancel' else 'pointerup')
   assert not any(z[k] for k in ('held','use','fire','recover'))
   if selector in ('fire','aim','reload','use'):assert b['pressed'] and b['shadow']!=a['shadow']
   if key in ('fire','use'):assert b[key]
   if key=='reload':assert b['recover']
   if key=='aim' and z['zoom']:t.touchscreen.tap(x+w/2,y+h/2)
  print(key,len(data['rows']),flush=True)
 # Isolate the rendered cooldown indicator. No timing claims from this fixture.
 js("s.skill.cd=7;advance8(5);render(.016)")
 data['cool']=js(inspect,'skill');save()
 assert data['cool']['cool'] and data['cool']['alpha']==.4
 t.screenshot(path=out/'cooldown.png')
 assert len(data['rows'])==42 and js("state==='play'")
