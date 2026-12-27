// Disposable field tools. The preview and live throw use the same swept
// segment step. Only a released capsule can play sounds or affect actors.
const veil=(()=>{
  const types=[
    {title:'烟幕',mark:'MIST',tint:'#6fffe4',hint:'隔断视线 · 5 秒',event:'mist'},
    {title:'声诱',mark:'ECHO',tint:'#ffbf69',hint:'模拟脚步 · 引开失去视野的步兵',event:'lure'},
    {title:'震荡',mark:'WAVE',tint:'#a5b6ff',hint:'打断步兵 · 掩体可阻挡',event:'shock'}
  ];
  const step=.025;
  let kit,guide;
  const controls=[0,1,2].map(i=>document.querySelector('[data-touch="veil'+i+'"]'));
  const pool=[[],[],[]];
  function reset(){
    if(kit)for(const q of kit.live)release(q);
    guide?.removeFromParent();
    for(const el of controls)el.hidden=true;
    kit=null
  }
  function issue(){
    if(s.hunt||s.raid&&!s.raid.lesson||s.mode==='classic'&&s.tactical){
      kit={counts:s.hunt?[2,2,2]:[1,1,1],held:-1,live:[],until:0,last:-1,used:0}
    }
  }
  function available(){
    return !!kit&&!s.driver&&!s.board&&!s.raid?.lesson&&!s.raid?.ends&&!s.hunt?.ends&&p.hp>0
  }
  function cancel(){
    guide?.removeFromParent();
    if(kit)kit.held=-1
  }
  function busy(){
    return p.reload||p.swap||p.melee||p.vault||G.med||s.skill?.preview||s.skill?.rush||pouch.open
  }
  function select(i){
    if(!available()||state!=='play')return false;
    if(kit.held===i){cancel();return true}
    if(!kit.counts[i]){notice(types[i].title+'已用完',1);return true}
    if(busy()||s.time<kit.until){notice('当前动作结束后再投掷',.8);return true}
    p.inspect=p.finger=p.burst=0;
    p.zoom=input.aim=input.fire=p.shot=false;
    s.msgT=0;kit.held=i;kit.ready=s.time;
    Sound.cue('mode');return true
  }
  function wheel(delta){
    if(!holding())return false;
    for(let n=1;n<3;n++){
      const i=(kit.held+n*delta+3)%3;
      if(kit.counts[i]){select(i);break}
    }
    return true
  }
  function holding(){return !!kit&&kit.held>=0}
  function blocked(){return holding()||!!kit&&s.time<kit.until}
  function pose(){
    if(!available())return null;
    if(holding())return {kind:kit.held,t:0,rise:clamp((s.time-kit.ready)*8)};
    if(s.time<kit.until)return {kind:kit.last,t:clamp(1-(kit.until-s.time)/.38)};
    return null
  }
  function build(i,detail){
    const root=new T.Group(),color=types[i].tint;
    const metal=new T.MeshStandardMaterial({color:0x37464e,roughness:.43,metalness:.58});
    const shell=new T.MeshStandardMaterial({color:[0x206462,0x9a5420,0x354777][i],roughness:.57,metalness:.32});
    const rubber=new T.MeshStandardMaterial({color:0x11191f,roughness:.92});
    const strip=new T.MeshBasicMaterial({color});
    function part(geometry,material,x,y,z){
      const m=new T.Mesh(geometry,material);m.position.set(x,y,z);root.add(m);return m
    }
    const drum=(y,r,h,m)=>part(new T.CylinderGeometry(r,r,h,detail?40:12),m,0,y,0);
    drum(0,.067,.235,shell);drum(.127,.055,.037,metal);
    drum(.101,.069,.011,strip);drum(-.115,.069,.027,rubber);
    if(!detail&&i){
      root.ripple=new T.Mesh(new T.RingGeometry(.93,1,48),
        new T.MeshBasicMaterial({color,transparent:true,side:T.DoubleSide,depthWrite:false}));
      root.ripple.rotation.x=-PI/2;root.ripple.visible=false;
      root.add(root.ripple)
    }
    if(detail){
      for(const y of [-.088,-.076,.083,.116])drum(y,.069,.006,metal);
      drum(.149,.032,.012,strip);
      if(i===1){
        // Rubber antenna and a pair of ceramic transducers.
        part(new T.CylinderGeometry(.004,.008,.095,12),rubber,.031,.19,0).rotation.z=-.11;
        for(const y of [.169,.181])part(new T.CylinderGeometry(.009,.009,.003,12),strip,.029,y,0)
      }
      if(i===2)for(let j=2;j<=6;j++){
        const angle=j*PI/4;
        const arm=part(new T.BoxGeometry(.014,.094,.012),metal,.07*sin(angle),.056,.07*cos(angle));
        arm.rotation.y=angle
      }
      const pin=part(new T.TorusGeometry(.032,.0035,8,28),metal,-.068,.138,.008);
      pin.rotation.y=-.43;
      part(new T.BoxGeometry(.028,.017,.1),rubber,0,.163,.013);
      part(new T.BoxGeometry(.028,.094,.012),metal,0,.124,.062).rotation.x=-.09;
      const c=document.createElement('canvas');c.width=384;c.height=172;
      const a=c.getContext('2d');
      a.fillStyle='#111c22';a.fillRect(0,0,384,172);
      a.fillStyle=color;a.fillRect(0,5,384,9);
      a.font='900 68px sans-serif';a.textAlign='center';a.fillText(types[i].mark,192,85);
      a.fillStyle='#e7ece8';a.font='bold 26px monospace';a.fillText('SKY   /   T-0'+(i+1),192,127);
      for(let j=0;j<36;j++)a.fillRect(54+j*8,142,1+(j*7)%5,18);
      const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
      part(new T.CylinderGeometry(.0675,.0675,.092,32,1,true,-1.36,2.72),
        new T.MeshBasicMaterial({map}),0,.027,0);
      for(let j=0;j<16;j++){
        const a=j*PI/8;
        part(new T.BoxGeometry(.009,.021,.009),rubber,.054*sin(a),.133,.054*cos(a)).rotation.y=a
      }
    }
    return root
  }
  function launch(i){
    const dir=forward(),vel=dir.multiplyScalar(16);vel.y+=3.9;
    const pos=p.eye.clone(),offset=sideVec().multiplyScalar(.29*p.shoulder);
    offset.y=-.19;
    const distance=offset.length(),unit=offset.normalize();
    const hit=materialHit(p.eye,unit,distance);
    pos.addScaledVector(unit,hit?max(0,hit.distance-.04):distance);
    return {i,pos,vel,dir:new V(),steps:0,bounces:0,carry:0,age:0,pulse:0}
  }
  function travel(q){
    q.steps++;q.vel.y-=16*step;
    const d=q.vel.length()*step,dir=q.dir.copy(q.vel).normalize();
    const hit=materialHit(q.pos,dir,d);
    if(!hit)q.pos.addScaledVector(dir,d);
    else{
      q.pos.addScaledVector(dir,max(0,hit.distance-.02));
      if(hit.normal.y>.7||q.bounces===2)return true;
      q.vel.reflect(hit.normal).multiplyScalar(.44);q.bounces++;
      if(q.obj)Sound.cue('bounce',pan(q.pos))
    }
    return q.steps>=100
  }
  function predict(i){
    const q=launch(i),points=[q.pos.clone()];
    do{
      const done=travel(q);
      points.push(q.pos.clone());
      if(done)break
    }while(true);
    return {points,pos:q.pos,bounces:q.bounces}
  }
  function fire(){
    if(!holding())return false;
    if(!available()||busy()){cancel();return true}
    const i=kit.held,q=launch(i);
    q.obj=pool[i].pop()||build(i,false);
    if(q.obj.ripple)q.obj.ripple.visible=false;
    q.obj.position.copy(q.pos);q.obj.rotation.set(0,0,0);q.obj.visible=false;scene.add(q.obj);
    kit.live.push(q);kit.used++;kit.counts[i]--;kit.last=i;kit.until=s.time+.38;
    Sound.cue('throw');cancel();return true
  }
  function release(q){
    q.obj.removeFromParent();pool[q.i].push(q.obj)
  }
  function pulse(q){
    const pos=q.pos;
    Sound.step(pos,q,4.8,false,false);
    for(const e of enemies){
      if(e.type!==4||e.hidden||e.hp<=0||!e.ai||e.ai.visible||e.healing||
        range(pos,e.pos)>18||abs(pos.y-e.base)>3||e.age<e.ai.stunUntil)continue;
      const b=e.ai;
      if(e.age-b.lastSeen<.55||e.age-b.heard<.36)continue;
      groundAI.alert(e,pos,'sound');
      if(b.source==='sound'){
        b.source='lure';b.plan=0;
        if(!q.responders.has(e)){hunt.record('drawn',e);q.responders.add(e)}
      }
    }
    q.pulse++
  }
  function land(q){
    q.landed=true;
    const o=q.pos;
    q.obj.position.copy(o);q.obj.rotation.set(0,0,0);
    hunt.record(types[q.i].event,null,0,null,o);
    if(q.i===0){
      smokeAt(o);q.life=0
    }else if(q.i===1){
      q.life=3.6;q.responders=new Set();pulse(q)
    }else{
      q.life=.54;
      const at=o.clone();at.y+=.17;
      Sound.spot('bounce',at,'detonate',.43,1.29);
      nova(at,0x799fff,2,.42);
      for(const e of enemies){
        if(e.type!==4||e.hp<=0||!e.ai||e.hidden||e.pos.distanceTo(at)>6||!lineOfFire(at,e.pos))continue;
        const b=e.ai;
        if(e.age<b.stunResist)continue;
        b.stunUntil=e.age+(e.guardHp>0?.95:2.45);b.stunResist=e.age+4;
        b.route.length=0;b.order='';b.packet=b.lock=null;b.plan=b.burst=e.charge=0;
        b.fire=max(.54,b.fire);e.healing=null;e.aid=0;b.medCooldown=2.6;
        hunt.record('stunned',e)
      }
    }
  }
  function tick(dt){
    if(!kit)return;
    if(!available()||busy())cancel();
    for(let i=kit.live.length-1;i>=0;i--){
      const q=kit.live[i];
      if(!q.landed){
        q.carry+=dt;
        while(q.carry>=step&&!q.landed){
          q.carry-=step;
          if(travel(q))land(q)
        }
        q.obj.visible=q.steps>1;q.obj.position.copy(q.pos);
        if(!q.landed){q.obj.rotation.x+=dt*10;continue}
      }
      q.age+=dt;
      if(q.age>=q.life){release(q);kit.live.splice(i,1);continue}
      if(q.i===1&&q.age>=q.pulse*.63)pulse(q);
      const ring=q.obj.ripple;
      const phase=q.i===1?q.age%.63/.63:q.age/q.life;
      ring.visible=true;
      ring.scale.setScalar(.1+phase*(q.i===1?1.35:5.9));
      ring.material.opacity=(1-phase)*.76
    }
  }
  function draw(){
    if(!holding())return;
    const i=kit.held,q=kit.preview=predict(i);
    if(!guide){
      const geo=new T.BufferGeometry();
      geo.setAttribute('position',new T.BufferAttribute(new Float32Array(303),3));
      geo.setAttribute('lineDistance',new T.BufferAttribute(new Float32Array(101),1));
      guide=new T.Line(geo,new T.LineDashedMaterial({dashSize:.26,gapSize:.13,transparent:true,depthWrite:false}));
      guide.frustumCulled=false
    }
    const g=guide.geometry,{position,lineDistance}=g.attributes;
    let d=0;
    q.points.forEach((v,k)=>{
      if(k)d+=v.distanceTo(q.points[k-1]);
      position.setXYZ(k,v.x,v.y,v.z);lineDistance.setX(k,d)
    });
    position.needsUpdate=lineDistance.needsUpdate=true;
    const start=min(2,q.points.length-1);
    g.setDrawRange(start,q.points.length-start);guide.material.color.set(types[i].tint);
    if(!guide.parent)scene.add(guide)
  }
  function hud({a,text,box,project,c,b,w,h,mob,vertical}){
    if(!kit)return;
    if(mob)for(let i=0;i<3;i++)hudControl(controls[i],!available(),types[i].title+' '+kit.counts[i]);
    if(!available())return;
    if(!holding()){
      if(!mob&&!pref.simple&&!pref.immersion&&!vertical&&p.aim<.3&&!p.inspect&&w>955){
        const x=w-269,y=h-142;
        for(let i=0;i<3;i++){
          const u=x+i*84,col=kit.counts[i]?types[i].tint:'#819198';
          box(u,y,80,26,'#081923de');box(u,y,2,26,col);
          text(clarity.key('Digit'+(i+4))+' '+types[i].title+' '+kit.counts[i],u+41,y+13,13,col,'center',true)
        }
      }
      return
    }
    const i=kit.held,k=types[i],q=kit.preview;
    if(!q)return;
    const [x,y,back]=project(q.pos);
    a.save();a.lineWidth=2.5;a.strokeStyle=k.tint;
    if(!back&&lineOfFire(p.eye,q.pos)){
      a.beginPath();a.ellipse(x,y,17,7,0,0,tau);a.stroke();
      a.fillStyle=k.tint+'40';a.fill();
      text(range(p.pos,q.pos).toFixed(1)+' m',x,y-23,15,k.tint,'center',false,true)
    }
    a.restore();
    const width=min(w-20,344),top=b+min(122,b*.48);
    box(c-width/2,top,width,63,'#05191bf2');box(c-width/2,top,width,3,k.tint);
    text(k.title+'  ×'+kit.counts[i]+'    /    '+k.hint,c,top+20,15,k.tint,'center',true);
    text((q.bounces?'反弹  ·  ':'')+(mob?'开火键投出　瞄准键取消':'左键投出　右键取消　滚轮切换'),c,top+45,14,'#e3eeee','center',true)
  }
  return {reset,issue,select,cancel,fire,holding,blocked,pose,wheel,tick,draw,hud,build}
})();
