const price9=[1450,2250,2350,2500,3200,2150,2650,1750,700,3850,3100,2900,3350,3650,0];
const reasons9=['守住时限','清除攻方','清除守方','装置生效','解除信号','双方全灭 · 守方守住'];
function verdict9(live,attack,defend,deadline,now,complete=Infinity){
  // 1e-8 shields only floating point accumulation. A full millisecond is decisive.
  if(!live&&(!attack||!defend))return !attack&&!defend?5:attack?2:1;
  if(live&&!defend)return 2;
  if(complete<deadline-1e-8&&complete<=now+1e-8)return live?4:-1;
  if(now>=deadline-1e-8)return live?3:0;
  return null
}
function defuse9(m){
  const {players,me,world:w}=m;
  const device=portArt.batch('jammer9',b=>{
    b(0,.25,0,.77,.46,.53,0x182932);
    for(const k of [-1,1]){
      b(k*.27,.28,0,.055,.52,.56,0xed952a);b(k*.31,.64,-.19,.035,.66,.035,0xc6d5cc);
      for(let i=0;i<4;i++)b(k*.27,.15+i*.055,.29,.06,.027,.02,0xffd36d)
    }
    b(0,.49,0,.36,.03,.21,0x15f8ff);b(0,.28,.277,.31,.13,.02,0x008590)
  });
  const beacon=new T.PointLight(0xff8833,0,5);device.add(beacon);scene.add(device);
  Object.assign(m,{round:0,score:[0,0],history:[],plant:0,disarm:0,goal,death,rules,buy,command,drop:release,skip,art,
    fallback:u=>m.gun(u,14),report:()=>({map:'gate',n:10,score:m.score,plant:m.plant,disarm:m.disarm,rounds:m.history})});
  const first=floor(m.rnd(44,854)*2);
  const alive=side=>players.filter(u=>!u.dead&&u.side===side);
  const site=o=>w.pads.findIndex(q=>abs(o.x-q.x)<4.54&&abs(o.z-q.z)<4.48&&abs(o.y)<.3);
  const attackers=()=>alive(m.attack),defenders=()=>alive(1-m.attack);
  function roundStart(){
    m.round++;
    const r=m.round;
    m.attack=first^(r>=5&&r<=8||r===10?1:0);m.plan=+(m.rnd(318+r,772)>.5);m.order=null;
    m.observe=0;m.phase='buy';m.live=false;m.deadline=s.time+15;m.start=s.time;m.feed=[];m.door=null;
    clearObjects();flights.length=m.bodies.length=0;impacts.clear();
    for(const d of w.doors)d.b.off=false;
    portDamage.reset();w.nav.invalidate();
    for(const u of players){
      const reset=r===1||r===5||r>=9;
      if(reset){u.cash=r>=9?4000:800;u.loss=0}
      const saved=reset||u.dead||u.weapon===14?null:u.weapon;
      const side=+(u.side!==m.attack);
      u.budget=u.cash;u.saved=saved;u.role=u.id%5;
      m.life(u,w.starts[side][u.role],side?PI:0,saved);
      if(u.id&&saved==null){
        const options=price9.map((price,i)=>i).filter(i=>i!==14&&price9[i]<=u.cash);
        if(options.length){
          const id=options[floor(m.rnd(r*25+u.id,817)*options.length)];
          u.cash-=price9[id];m.gun(u,id,{sight:'dot'})
        }
      }
    }
    m.bomb={state:'carry',owner:attackers()[r%3===1?0:1],site:-1,pos:new V(),task:null};
    notice('第 '+r+' 回合 · '+(m.attack?'防守':'进攻')+'　B 购买装备',3)
  }
  function buy(i){
    if(m.phase!=='buy'||!Number.isInteger(i)||i<0||i>14||price9[i]>me.budget)return false;
    me.cash=me.budget-price9[i];G.slots.main=null;G.bag.fill(null);m.gun(me,14);
    if(i!==14||me.saved!=null)m.gun(me,i===14?me.saved:i,{sight:'dot'});
    resetAmmo();return true
  }
  function command(i){
    if(me.dead||m.phase==='brief')return;
    m.order={id:i,pos:me.pos.clone(),time:s.time};
    if(i<2&&!m.attack&&!m.armed)m.plan=i;
    for(const u of alive(0))u.plan=0;
    announce(['集合 A','集合 B','原地防守','跟我来'][i])
  }
  function skip(){
    if(m.phase==='buy'&&m.practice)m.deadline=s.time
  }
  function cancel(){
    const b=m.bomb;
    if(!b.task)return;
    b.task.u.hold=0;b.task=null;b.state=m.armed?'armed':'carry';
    Sound.cue('alert')
  }
  function release(u){
    const b=m.bomb;
    if(b.owner!==u||!m.live||m.armed)return;
    cancel();b.owner=null;b.state='drop';b.pos.copy(w.nav.nearest(u.pos));b.lock=u;b.at=s.time;
    notice('干扰器已落地 · 靠近按 F');Sound.cue('ping')
  }
  function death(u){
    const b=m.bomb;
    if(b.task?.u===u)cancel();
    release(u);
    for(const v of players)v.plan=0
  }
  function goal(u,rand){
    const b=m.bomb,off=u.side===m.attack;
    const order=!u.side&&!me.dead&&s.time-m.order?.time<11?m.order:null;
    u.urgent=false;
    if(m.armed){
      if(!off){
        // One responder works on the device. Others watch their approach.
        const first=b.task?.u||defenders().filter(v=>v.id).sort((a,c)=>range(a.pos,b.pos)-range(c.pos,b.pos))[0];
        if(first===u||m.deadline-s.time<11){u.urgent=true;return b.pos}
        if(u.memory&&u.expire>s.time)return u.memory;
        return point9(b.pos.x+4*(u.role%2?1:-1),b.pos.z+2-u.role)
      }
      return u.memory&&u.expire>s.time?u.memory:point9(b.pos.x+(u.role-2)*2,b.pos.z+(off?1:-1)*(u.role%2?4:7))
    }
    if(off&&b.state==='drop'){u.urgent=true;return b.pos}
    if(order?.id>=2&&m.deadline-s.time>26&&u!==b.owner)return order.id===3?me.pos:order.pos;
    const t=off?m.plan:order?.id<2?order.id:u.role%2;
    if(off&&b.owner===u){
      u.urgent=m.deadline-s.time<28;
      if(!u.urgent&&s.time-m.go<6&&u.role===1)return point9(t?35:-36,17);
      return w.pads[t]
    }
    if(u.memory&&u.expire>s.time)return u.memory;
    if(!off&&u.role===2&&s.time-m.go<19)return point9(3,2);
    if(!off&&u.role!==2&&s.time-m.go<17)return point9(w.pads[t].x+(u.role>1?4:-4),-9);
    if(off&&u.role===4&&s.time-m.go<11)return point9(t?49:-49,7);
    if(off&&b.owner===me&&!order&&u.role===1&&s.time-m.go<17)return me.pos;
    const v=w.pads[t],dir=off?1:-1;
    return point9(v.x+(u.role-2)*2.5,v.z+dir*(u.role%2?4:7)+rand()*2)
  }
  function allowed(u){
    const b=m.bomb;
    if(u.dead||!u.id&&(!input.use||!p.ground||p.reload||input.fire))return false;
    return m.armed?u.side!==m.attack&&u.pos.distanceTo(b.pos)<2.16&&lineOfFire(u.actor.pos,b.pos.clone().add(new V(0,.35,0))):
      u===b.owner&&site(u.pos)>=0
  }
  function rules(dt){
    const b=m.bomb;m.used=false;
    if(m.phase==='brief'){
      if(s.time>=m.deadline-1e-8){
        const [a,c]=m.score;
        if(m.round>=10||m.round<=8&&max(a,c)>=5)return m.finish(a===c?'平局':a>c?'胜利':'战败');
        m.armed=false;roundStart()
      }
      return
    }
    if(!m.live){
      if(s.time>=m.deadline-1e-8){
        m.live=true;m.phase='action';m.go=s.time;m.deadline=s.time+m.format.clock;
        notice(b.owner===me?'你携带干扰器 · 到 A / B 长按 F　G 放下':'行动开始');Sound.cue('ping')
      }
      return
    }
    const a=attackers(),d=defenders();
    if(b.owner===me&&s.time-m.go>9&&s.time-m.go<10&&range(me.pos,w.starts[0][0])<4)notice('G 交接干扰器 · 队友将接替部署');
    if(!m.armed&&s.time-m.go>=21&&!m.switched&&b.owner?.id&&site(b.owner.pos)<0&&b.owner.focus){
      m.plan^=1;m.switched=true
    }
    if(b.state==='drop'){
      if(abs(b.pos.x)>edge||abs(b.pos.z)>south||abs(b.pos.y)>5||!Number.isFinite(b.pos.lengthSq())){
        b.pos.copy(w.nav.nearest(a[0]?.pos||w.pads[0]));notice('干扰器已找回')
      }
      for(const u of a)if(u.pos.distanceTo(b.pos)<1.95&&(u.id||input.use)&&(b.lock!==u||s.time-b.at>.9)){
        b.owner=u;b.state='carry';u.plan=0;m.used=!u.id;Sound.cue('ping');break
      }
    }
    if(b.task&&(!allowed(b.task.u)||b.task.origin.distanceTo(b.task.u.pos)>.58))cancel();
    if(!b.task){
      const u=(m.armed?d:a).find(allowed);
      if(u){
        b.state=m.armed?'disarm':'plant';u.hold=1;
        b.task={u,origin:u.pos.clone(),start:s.time-dt,end:s.time-dt+(m.armed?5:3)};
        if(!u.id||range(u.pos,p.pos)<14)Sound.cue('shield')
      }
    }
    m.used||=b.task?.u===me;
    if(m.armed&&s.time>=m.beep){Sound.cue('ping');m.beep=s.time+clamp((m.deadline-s.time)/23,.22,1.15)}
    const why=verdict9(m.armed,a.length,d.length,m.deadline,s.time,b.task?.end);
    if(why===null)return;
    if(why===-1){
      const u=b.task.u;
      if(!u.id)m.plant++;
      b.pos.copy(u.pos);b.site=site(u.pos);m.deadline=b.task.end+35;m.armed=true;m.beep=s.time;m.phase='signal';
      u.hold=0;b.task=null;b.owner=null;b.state='armed';
      for(const v of players)v.plan=0;
      announce('信号已部署 · '+(b.site?'B':'A')+' 站');return
    }
    if(why===4&&b.task.u===me)m.disarm++;
    const win=why===2||why===3?m.attack:1-m.attack;
    m.score[win]++;m.phase='brief';m.live=false;m.deadline=s.time+5;
    for(const u of players){
      const bonus=u.side===win?2500:1800+300*min(3,u.loss);
      u.loss=u.side===win?0:u.loss+1;u.cash=min(8000,u.cash+bonus);u.hold=0
    }
    m.history.push([m.attack,win,why,round(s.time-m.go),me.budget,me.cash]);m.switched=false;
    b.state='done';b.task=b.owner=null;flights.length=0;
    notice((win?'本回合失利':'本回合胜利')+' · '+reasons9[why],5);
    Sound.cue(win?'alert':'shield')
  }
  function art(){
    const b=m.bomb;
    device.visible=m.live&&(m.armed||b.state==='drop'||!!b.owner?.id);
    device.position.copy(b.owner?b.owner.actor.pos:b.pos);
    if(b.owner&&m.observe===b.owner.id&&me.dead)device.visible=false;
    if(b.owner){device.position.z-=cos(b.owner.actor.facing)*.39;device.position.x-=sin(b.owner.actor.facing)*.39}
    beacon.intensity=m.armed?3+sin(s.time*8)*2:0
  }
  roundStart()
}
