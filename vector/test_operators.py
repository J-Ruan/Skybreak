"""Rig geometry, controlled exercises and mode isolation. No edits to player profiles."""
from test_bundle import bundle,root
with bundle() as t:
 js=t.evaluate
 js("""async()=>{requestAnimationFrame=()=>{};build();live=true;await manifest.refresh();
   window.check=(ok,what)=>{if(!ok)throw Error(what+' '+JSON.stringify([s.skill?.id,s.skill?.reason,s.msg]))};
   window.room6=makeHangar()
 }""")
 for i in range(8):
  print('rig',i,js("""i=>{
    let count=0,maxError=0;
    for(let j=0;j<15;j++){
      const sights=['',...Object.keys(parts).filter(k=>parts[k].slot==='sight'&&compatible(j,k))];
      for(const sight of sights){
        const a=room6.show(i,j,sight?{sight}:{}),h=a.userData.hold;
        check(h.id===j&&h.cfg.sight===(sight||undefined),'gun');
        for(const inspect of [0,1]){
         a.userData.update(4,0,0,1,0,{inspect});a.updateMatrixWorld(true);
         for(const [side,point] of [['.L',h.left],['.R',h.right]]){
           const target=a.getObjectByName('stock').localToWorld(point.clone()),actual=a.getObjectByName('wrist'+side).getWorldPosition(new V());
           const e=actual.distanceTo(target);maxError=max(maxError,e);check(e<.012,'wrist '+i+'/'+j+' '+e)
         }
        }
        count++
      }
    }
    return [count,maxError]
  }""",i),flush=True)
 print('grips',js("""()=>{
    let variants=0,samples=0,maxSlip=0,maxStep=0;
    for(let i=0;i<8;i++)for(let j=0;j<15;j++){
      const grips=['',...Object.keys(parts).filter(k=>parts[k].slot==='grip'&&compatible(j,k))];
      for(const grip of grips){
        const actor=room6.show(i,j,grip?{grip}:{}),h=actor.userData.hold;
        const wrap=!!grip||j===14;
        check(actor.getObjectByName('cradle').visible===!wrap&&actor.getObjectByName('grasp').visible===wrap,'hand pose');
        const ankle=actor.getObjectByName('ankle.L');
        let start;
        variants++;
        for(let f=0;f<=16;f++){
          actor.userData.update(f*.57,0,0,1,0,{inspect:f<=8?f/8:0,depart:f>8?(f-8)/8:0});
          actor.updateMatrixWorld(true);
          const pos=ankle.getWorldPosition(new V());
          start||=pos;
          maxStep=max(maxStep,pos.distanceTo(start));
          for(const [side,point] of [['.L',h.left],['.R',h.right]]){
            const target=actor.getObjectByName('stock').localToWorld(point.clone()),actual=actor.getObjectByName('wrist'+side).getWorldPosition(new V());
            const error=actual.distanceTo(target);
            maxSlip=max(maxSlip,error);
            check(error<.012,'grip '+[i,j,grip,f,side,error]);
            samples++
          }
        }
      }
    }
    check(maxStep<.01,'foot slide '+maxStep);
    return {variants,samples,maxSlip,maxStep}
 }"""),flush=True)
 for i in range(8):
  print('exercise',i,js("""async i=>{
   await confirmDeal(quoteDeal({op:'operator',id:i}));
   resetGame('raid',{seed:i,load:[],practice:true,id:'walk'+i});proceed();
   check(s.skill.id===i,'raid');home();
   resetGame('range',{training:true,id:3});proceed();
   const a=s.skill,e=enemies[0],origin=p.pos.clone(),old=p.hp;
   check(a.id===i,'id');
   if(i===0)p.stamina=3;
   if(i===1)p.vault=.1;
   if(i===2)p.hp=100;
   if(i===5)G.med={};
   if(i===7)p.yaw=PI;
   if([3,4,6].includes(i))p.ground=false;
   check(!abilityKit.activate()&&!a.used,'denied');
   if(a.preview){check(!abilityKit.activate()&&!a.used,'invalid confirm');abilityKit.abort()}
   p.ground=true;p.stamina=100;p.hp=old;p.vault=0;G.med=null;p.yaw=0;
   if(i===4)p.pitch=-Math.atan(1.65/s.lab.distance);
   const place=[2,3,4,6].includes(i);
   if(place){check(!abilityKit.activate()&&a.preview,'preview');abilityKit.abort();check(!a.used&&!a.unit,'cancel');abilityKit.activate()}
   check(abilityKit.activate()&&a.used===1&&a.cd>0,'activate');
   check(!abilityKit.activate()&&a.used===1,'cooldown');
   const cd=a.cd;pause();check(s.skill.cd===cd,'pause');proceed();
   if(i===3){
     check(!clearLine(new V(0,1,10),new V(0,1,5)),'block');
     abilityKit.damage(245);check(clearLine(new V(0,1,10),new V(0,1,5))&&!a.box,'destroyed')
   }
   if(i===5)check(jammed(p.pos)&&!jammed(new V(0,0,-100)),'jam');
   steps(i===4?331:42);
   if(i===0)check(p.pos.distanceTo(origin)>3&&p.stamina<100,'dash');
   if(i===1)check(e.intel?.device===a.run,'drone');
   if(i===2)check(p.hp>old,'heal');
   if(i===4||i===6)check(a.log.length>1,'damage');
   if(i===7)check(a.distance>1&&a.mark!==e.pos,'mark');
   const unit=a.unit;
   resetLab();check(!unit?.parent&&!a.box&&!s.skill.used,'clean');
   resetGame('range');check(!s.skill,'standard');resetGame('team');check(!s.skill,'team');
   resetGame();check(!s.skill,'classic');home();return a.log
  }""",i),flush=True)
 print('PASS exercises, costs, failed placements, cooldown and cleanup')
