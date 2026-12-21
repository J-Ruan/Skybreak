"""One true touch per case. Compare trigger, projectiles and target hit at every 10 ms physics step."""
from rig8 import rig
from pathlib import Path
import hashlib,json,sys
out=Path(sys.argv[1]);out.mkdir(parents=True)
src=Path(sys.argv[2]);d=dict(html=hashlib.sha256(src.read_bytes()).hexdigest(),rows=[])
with rig((844,390),True,src)as(t,js,_):
 c=t.context.new_cdp_session(t)
 js("""()=>{
  front.hidden=true;overlay.hidden=false;state='play';pref.mute=true;
  resetGame('range',{practice:true,id:2,cfg:{},seed:41});
  window.keys7=[];for(const k of ['pointerdown','pointerup','pointercancel'])
    addEventListener(k,e=>keys7.push([k,e.target.closest('[data-face]')?.dataset.face]),true);
 }""")
 for hand in ['left','right']:
  for action in ('End','Cancel'):
   for n in [0,37,60]:
    box=js("""([hand,n])=>{
     Object.assign(s.lab,{distance:5,noAssist:true});resetLab();advance8(60);
     document.body.classList.add('touch');pref.layout7={landscape:{hand,alpha:(100-n)/100}};
     p.pitch=-Math.atan(.44/5);p.yaw=0;touchPlan.mark();render(.016);keys7.length=0;
     const el=$('[data-touch=fire]'),r=el.getBoundingClientRect();
     return [r.x,r.y,r.width,r.height,+getComputedStyle(el).getPropertyValue('--opacity')]
    }""",[hand,n])
    x,y,w,h,a=box
    assert a==(100-n)/100 and min(w,h)>=44
    c.send('Input.dispatchTouchEvent',dict(type='touchStart',touchPoints=[dict(x=x+w/2,y=y+h/2,id=1)]))
    t.wait_for_function('keys7.length===1')
    step="n=>Array.from({length:n},()=>{advance8(1);return [s.bullets,s.hits,flights.length,!!input.fire,heldPointers.size]})"
    trace=js(step,5)
    c.send('Input.dispatchTouchEvent',dict(type='touch'+action,touchPoints=[]))
    t.wait_for_function('keys7.length===2')
    trace+=js(step,25)
    keys=js("keys7")
    row=dict(hand=hand,end=action,n=n,box=box,keys=keys,steps=trace)
    d['rows'].append(row);(out/'impact.json').write_text(json.dumps(d))
    print(hand,action,n,keys,trace[-1],flush=True)
    assert keys==[['pointerdown','fire'],['pointerup'if action=='End' else 'pointercancel','fire']]
    assert trace[-1]==[1,1,0,False,0]and all(q[3:] == [True,1] for q in trace[:5])
    if n==0:base=row
    else:assert base['box'][:4]==box[:4]and base['steps']==trace
