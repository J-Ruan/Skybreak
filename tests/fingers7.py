"""Real Chromium touches from CDP, with fixed simulation steps between input events."""
from rig8 import rig,root
from pathlib import Path
import json,sys,hashlib
out=Path(sys.argv[1]);out.mkdir(parents=True)
source=Path(sys.argv[2]) if len(sys.argv)>2 else root/'Skybreak.html'
data={'html':hashlib.sha256(source.read_bytes()).hexdigest(),'rows':[],'checks':[]}
with rig((844,390),touch=True,source=source) as (page,js,_):
 c=page.context.new_cdp_session(page)
 js("""()=>{
  window.ids7=[];for(const type of ['pointerdown','pointerup','pointercancel'])document.addEventListener(type,e=>ids7.push([e.pointerId,e.type,e.target.dataset.touch||e.target.id]),true);
  front.hidden=true;overlay.hidden=false;state='play';pref.mute=true;
  resetGame('range',{practice:true,id:2,cfg:{},seed:41});
  s.lab.infinite=true;advance8(60);render(.016)
 }""")
 def point(sel):
  return js("""sel=>{const el=$(sel),r=el.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2;
   if(!el.contains(document.elementFromPoint(x,y)))throw Error(sel+' hidden at '+x+','+y);
   return [x,y]}""",sel)
 fingers={}
 def send(action,i=None,xy=None):
  if xy:fingers[i]=dict(x=xy[0],y=xy[1],id=i)
  elif i:fingers.pop(i)
  if action=='Cancel':fingers.clear()
  c.send('Input.dispatchTouchEvent',dict(type='touch'+action,touchPoints=list(fingers.values())))
 for hand in ['right','left']:
  js("v=>{pref.layout7={landscape:{hand:v}};touchPlan.mark();render(.016)}",hand)
  page.screenshot(path=out/(hand+'.jpg'),quality=93)
  pad=point('#pad');trigger=point('[data-touch=fire]')
  for i in range(20):
   before=js('()=>{ids7=[];advance8(18);return [s.bullets,p.yaw,p.pos.toArray()]}')
   look=[390,196]
   send('Start',1,[pad[0],pad[1]-24]);send('Start',2,look);send('Start',3,trigger)
   send('Move',2,[look[0]+25,look[1]-8])
   held=js("()=>{advance8(7);return [s.bullets,p.yaw,input.y,!!input.fire,p.pos.toArray(),heldPointers.size]}")
   if i%3==0:send('Cancel')
   else:
    send('End',3);send('End',1);send('End',2)
   # Chromium can acknowledge Input.dispatchTouchEvent before the main
   # thread receives pointercancel. Wait for the DOM packets only, never for
   # the game's result. The next simulation step still begins immediately.
   page.wait_for_function("ids7.filter(e=>e[1]!=='pointerdown').length>=3",timeout=3000)
   after=js("()=>{advance8(3);return [!!input.fire,input.x,input.y,heldPointers.size,ids7]}")
   data['rows'].append([hand,i,before,held,after])
   print(hand,i,before[:2],held[:4],after[:4],flush=True)
   (out/'inputs.json').write_text(json.dumps(data,ensure_ascii=False))
   if js('p.ammo[p.mode]<7'):js('reload();advance8(420)')
  for k in ['blur','pause','rotate']:
   send('Start',1,pad);send('Start',3,trigger)
   if k=='blur':js("dispatchEvent(new Event('blur'))")
   if k=='pause':page.keyboard.press('p')
   if k=='rotate':
    page.set_viewport_size({'width':390,'height':844});page.wait_for_timeout(160)
   result=js("[state,heldPointers.size,!!input.fire,!!input.y]")
   send('Cancel')
   data['checks'].append([hand,k,result])
   if k=='rotate':
    js("render(.01)");page.screenshot(path=out/(hand+'-rotate.jpg'))
    page.set_viewport_size({'width':844,'height':390});page.wait_for_timeout(160);js('render(.01)')
   else:page.keyboard.press('p')
 (out/'inputs.json').write_text(json.dumps(data,ensure_ascii=False))
for hand,i,b,h,a in data['rows']:
 assert h[0]>b[0] and h[1]!=b[1] and h[2]>0 and h[3] and h[4]!=b[2] and h[5]==3 and not any(a[:4]),(hand,i,b,h,a)
for _,_,r in data['checks']:assert not any(r[1:])
