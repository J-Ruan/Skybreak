"""Controlled deployments with actual skills, mission items, checkpoints and receipts."""
from rig9 import rig, enter
import sys
from pathlib import Path

out = Path(__file__).resolve().parents[1] / "test-output"
out.mkdir(exist_ok=True)
# Move to test locations and freeze normal opposition. Never write a specialty or award.
deploy = """async ([id,chapter])=>{
 if(state!=='menu'||modal.open)home();
 await manifest.update(manifest.data.rev,d=>{
   d.book.story=5;d.book.track=chapter;d.operator=id;d.induction='done';return d
 });
 if(!await manifest.acquire())throw Error('lease');
 await start('raid',{id:uniqueId(),load:[],practice:false,seed:0,contract:chapter>=2&&chapter<=4?chapter-2:0});
 if(state!=='play')throw Error('start '+manifest.status());
 if(id!==7&&id!==1)clearObjects();
 p.safe=0;
}"""
scenario = """([id,negative])=>{
 const a=s.skill,m=s.mission,r=s.raid,pad=r.pads[0],base=pad.pos;
 const ok=(cond,desc)=>{if(!cond)throw Error(desc+' '+JSON.stringify([s.msg,p.pos.toArray(),a.reason,a.point?.toArray(),m.stage,m.stop]))};
 const move=(q,yaw=0,pitch=0)=>{
   p.pos.copy(q);p.eye.copy(q);p.eye.y+=1.72;p.vel.set(0,0,0);
   p.yaw=yaw;p.pitch=pitch;p.ground=true
 };
 function stand(q){
   for(let i=0;i<8;i++){
     const d=i*PI/4;
     move(new V(q.pos.x+1.5*sin(d),q.floor,q.pos.z+1.5*cos(d)),-d,-.39);
     if(accessible(q))return
   }
   throw Error('cannot reach '+q.name)
 }
 function hold(q){
   input.use=true;
   for(let i=0;i<120;i++)missions.interact(.01);
   ok(!input.use,'hold '+q.name)
 }
 function take(n){
   const bin=sites.find(b=>b.items?.some(o=>o.proof===n));
   stand(bin);bin.open=true;
   ok(!transact('n'+bin.items.find(o=>o.proof===n).uid,'take',true).error,'proof '+n)
 }
 function call(){move(base);input.use=true;reception(.01);ok(r.holding,'call')}
 function place(){
   abilityKit.activate();
   for(let i=0;i<32;i++){
     p.yaw=i*PI/16;
     if(abilityKit.activate())return
   }
   ok(false,'placement')
 }
 if(id===0){
   move(base.clone().add(new V(0,0,negative?1.2:4)));
   ok(abilityKit.activate(),'rush');
   for(let j=0;j<32;j++)abilityKit.update(.01)
 }
 if(id===1){
   const q=m.objects[0];stand(q);
   ok(abilityKit.activate(),'drone');
   abilityKit.update(.01);
   ok(enemies.some(e=>e.droneUntil&&e.pos.distanceTo(q.pos)<=25),'scan natural patrol');
   if(negative)s.time+=3;
   hold(q)
 }
 if(id===2){
   stand(m.objects[0]);place();
   ok(a.life&&p.hp===100,'full health');
   if(negative)abilityKit.clear();
   hold(m.objects[0]);stand(m.objects[1]);hold(m.objects[1]);take(3)
 }
 if(id===3){
   let found=false;
   for(let i=0;i<16;i++){
     const t=i*PI/8;
     move(base.clone().add(new V(sin(t)*3.25,0,-cos(t)*3.25)),t);
     if(!a.preview)abilityKit.activate();
     if(abilityKit.activate()){found=true;break}
   }
   ok(found,'shield');call();
   abilityKit.damage(1);ok(!sortie.ready(),'own bullet');
   const to=a.point.clone();to.y+=.83;
   const origin=to.clone().addScaledVector(base.clone().sub(a.point).normalize(),-1);
   const e=postGuard(origin);e.pos.copy(origin);e.lean=0;launch(e,to);
   for(let i=0;i<12;i++)opponents(.01);
   ok(sortie.ready(),'hostile bullet');
   if(negative){move(base.clone().add(new V(0,0,5)));reception(.01);call()}
 }
 if(id===5){
   stand(m.objects[0]);ok(abilityKit.activate(),'pulse');
   if(negative)abilityKit.clear();
   hold(m.objects[0]);abilityKit.clear();
   for(let j=0;j<1201;j++)missions.tick(.01);
   ok(G.bag.some(o=>o?.evidence==='data'),'data')
 }
 if(id===4||id===6){
   stand(m.cart);hold(m.cart);
   const follow=()=>{move(m.cart.pos.clone().add(new V(0,-.8,1)));missions.tick(.01)};
   for(let i=0;i<3000&&!m.stop;i++)follow();
   const e=enemies.find(x=>x.ambush===s.run.id);ok(e,'ambush');
   if(negative)delete e.ambush;
   if(id===6){
     // Preview around the ambush. A legal placement behind a container has no shot.
     for(let j=0;j<16&&!a.life;j++){
       const theta=j*PI/8;
       move(new V(e.pos.x+sin(theta)*4,e.base,e.pos.z+cos(theta)*4),-theta);
       if(!a.preview)abilityKit.activate();
       abilityKit.update(.01);
       if(!a.reason&&clearLine(a.point.clone().add(new V(0,.77,0)),e.pos))abilityKit.activate()
     }
     ok(a.life,'turret site');abilityKit.update(.06)
   }else{
     let done=false;
     for(let i=0;i<32;i++){
       const t=i*PI/16;
       move(new V(e.pos.x-8*sin(t),e.base,e.pos.z+8*cos(t)),t,-Math.atan(1.65/8));
       if(!a.preview)abilityKit.activate();
       if(abilityKit.activate()){done=true;break}
     }
     ok(done,'airstrike');
     for(let i=0;i<322;i++)abilityKit.update(.01)
   }
   ok(a.log.length>1,'real hit');
   for(let j=0;j<3500&&m.active;j++)follow();
   ok(m.passed,'escort')
 }
 if(id===7){
   const e=r.elite;
   move(new V(e.pos.x,e.base,e.pos.z+3),0,Math.atan((e.pos.y-e.base-1.72)/3));
   if(!negative)ok(abilityKit.activate()&&e.measured===s.run.id,'rangefinder');
   strike(e,9999,false);take(4)
 }
 if(!r.holding)call();
 for(let j=0;j<802&&!r.ends;j++){s.time+=.01;reception(.01);raidEndStep(.01)}
 ok(state==='result'&&!manifest.data.flight,'settlement');
 const receipt=manifest.data.book.reports[0];
 ok(receipt.success&&receipt.specialty===!negative,'specialty '+id);
 return [receipt.specialty,receipt.newJournal||false]
}"""

def run(t,js):
    enter(t)
    failed=[]
    for i,ch in enumerate([0,2,3,0,5,2,5,4]):
        if '--only' in sys.argv and str(i) not in sys.argv:continue
        try:
            for negative in (True,False):
                js(deploy,[i,ch])
                assert js(scenario,[i,negative])==[not negative]*2
            if i==5:
                before=js('JSON.stringify(manifest.data.book)')
                if '--capture' in sys.argv:
                    t.screenshot(path=out/'r3-unlock.jpg',quality=94)
                t.click('[data-do="d7:readNote:5"]')
                t.wait_for_selector('.journalText')
                assert '床号' in t.locator('.journalText').inner_text()
                assert before==js('JSON.stringify(manifest.data.book)')
            print('PASS',i,flush=True)
        except Exception as e:
            print('FAIL',i,str(e)[:340],flush=True)
            failed.append(i)
            js("if(state==='play')settleRaid('放弃')")
    assert not failed,failed
    if '--only' in sys.argv:return
    js(deploy,[5,2])
    assert js(scenario,[5,False])==[True,False]
    assert js("manifest.preview(archive.pack(manifest.data)).book.journals.length===8")
    print("PASS duplicate and backup")

if __name__=='__main__':
    with rig((960,540),auto=False) as (t,js,_):
        run(t,js)
