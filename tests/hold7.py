"""Only initial positions/gear are fixtures. Dispatch real keys to the offline page."""
from pathlib import Path
import json,sys,hashlib
from rig8 import rig,root
out=Path(sys.argv[1]);out.mkdir(parents=True)
data=dict(html=hashlib.sha256((root/'Skybreak.html').read_bytes()).hexdigest(),runs=[])
with rig((844,390),True) as (t,js,_):
 for f in ['fixtures4','pilot5']:js(Path('tests/'+f+'.js').read_text())
 js("""()=>{
   window.view7=()=>({
      time:s.time,state,panel,pos:p.pos.toArray(),driver:!!s.driver,board:s.board,hp:p.hp,treat:G?.med?.left,
      aid:G?.bag?.filter(x=>x?.key==='aid').length,step:s.raid?.progress,exit:s.raid?.receipt?.reason,
      history:s.match?.history,task:s.match?.bomb?.task?.progress,caption:Sound.subtitle(),msg:s.msg,
      input:[!!input.use,!!input.board,!!input.fire,heldPointers.size]})
   window.deploy7=()=>{
     fresh5('raid',{id:uniqueId(),seed:3,contract:1,load:[],weather:2});
     const target=s.raid.pads[0];
     p.pos.copy(target.pos);p.eye.copy(p.pos);p.eye.y+=1.72;p.ground=true;p.pitch=-.18;
     p.yaw=atan2(-p.pos.x,p.pos.z+72)
   }
 }""")
 for i in range(5):
  run={'i':i};data['runs'].append(run)
  def note(key,n=0):
   if n:js(f'advance8({n})')
   r=js('view7()')
   run[key]=r
   print(i,key,r.get('step'),r.get('exit'),r.get('hp'),r.get('history'),r.get('driver'),r.get('treat'),flush=True)
   (out/'series.json').write_text(json.dumps(data,ensure_ascii=False))
   if i==0:
    js('render(.016)');t.screenshot(path=out/(key+'.jpg'),quality=92)
   return r
  key=t.keyboard
  js("""()=>{const m=fresh5('royale',{seed:41,n:16});keep4(m,[m.me,m.players[1]]);
     m.me.air=0;m.me.actor.hidden=false;
     const car=fleet.cars[0];Object.assign(car,{x:222,z:110,yaw:-PI/2});fleet.publish(car);
     place4(m.me,fleet.transform(car,-1.62));p.ground=true;advance8(3)}""")
  key.down('o');r=note('boarding',20);assert 0<r['board']<1
  key.up('o');assert not note('released',33)['driver']
  key.down('o');assert note('drive',46)['driver'];key.up('o')
  key.press('o');assert not note('dismount',4)['driver']
  js("""()=>{p.hp=38;G.bag.fill(null);G.bag[0]=makeItem('aid');refreshGear();advance8(50)}""")
  key.press('k');assert note('treat',25).get('treat')
  key.press('k');r=note('cancel',5);assert r['aid']==1 and not r.get('treat')
  key.press('k');r=note('healed',490);assert r['hp']>38 and not r['aid']
  js("i=>{closeModal();defense4(i%2,0,9,true);p.ground=true}",i)
  key.down('f');note('armed',60);key.up('f');note('stop',12)
  key.down('f');r=note('disarmed',505);key.up('f');assert r['history'][0][2]==4
  js('deploy7()');note('pad',40);key.down('f');js('advance8(4)');key.up('f')
  r=note('calling',50);assert r['step']>0
  key.down('w');r=note('left',150);key.up('w');assert r['step']==0
  js('deploy7()');note('retry',40);key.down('f');js('advance8(4)');key.up('f');r=note('evac',820);assert r['exit']=='撤离成功'
  js('home()');assert not any(js('[Sound.subtitle(),!!input.board,!!input.use,heldPointers.size]'))
