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
  Object.assign(m,{round:0,score:[0,0],history:[],plant:0,disarm:0,coordinate,goal,death,rules,buy,command,drop:release,skip,art,
    fallback:u=>m.gun(u,14),report:()=>({map:'gate',n:10,score:m.score,plant:m.plant,disarm:m.disarm,rounds:m.history})});
  const first=floor(m.rnd(44,854)*2);
  const alive=side=>players.filter(u=>!u.dead&&u.side===side);
  const site=o=>w.pads.findIndex(q=>abs(o.x-q.x)<4.54&&abs(o.z-q.z)<4.48&&abs(o.y)<.3);
  const attackers=()=>alive(m.attack),defenders=()=>alive(1-m.attack);
  function roundStart(){
    m.round++;
    const r=m.round;
    m.attack=first^(r>=5&&r<=8||r===10?1:0);m.plan=+(m.rnd(318+r,772)>.5);m.order=null;m.radio=null;m.radioAt=0;m.reassign=true;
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
    notice('第 '+r+' 回合 · '+(m.attack?'防守':'进攻')+(touch()?'　点购买':'　B 购买装备'),3)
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
    m.radioAt=0;
    call(null,(m.armed||m.bomb.state==='drop'?'目标优先，暂缓':'已收到 · ')+['集合 A','集合 B','原地防守','跟我来'][i]);
    Sound.say(m.armed||m.bomb.state==='drop'?'priority':['toA','toB','hold','follow'][i],'order',4);
    m.audit?.('order',me,i)
  }
  function skip(){
    if(m.phase==='buy'&&m.practice)m.deadline=s.time
  }
  function cancel(reason){
    const b=m.bomb;
    if(!b.task)return;
    const u=b.task.u;
    if(u===m.me&&reason==='invalid'&&!u.dead)notice(input.use?'已中断 · 靠近目标并保持静止':'已松开 · 按住互动重新开始',1.4);
    Sound.stopRadio('task');m.audit?.('cancel',u,reason);
    if(reason==='threat')u.taskDelay=s.time+.65;
    m.reassign=true;
    b.task.u.hold=0;b.task=null;b.state=m.armed?'armed':'carry';
    Sound.cue('alert')
  }
  function release(u){
    const b=m.bomb;
    if(b.owner!==u||!m.live||m.armed)return;
    cancel('drop');b.lead=null;m.reassign=true;b.owner=null;b.state='drop';b.pos.copy(w.nav.nearest(u.pos));b.lock=u;b.at=s.time;
    if(!u.side)Sound.say('drop','device',6);
    notice('干扰器已落地 · 靠近按 F');Sound.cue('ping')
  }
  // Allocate a route once per handoff or map change. Reconsider a risky route
  // at a much slower cadence than movement, with hysteresis for the incumbent.
  function call(u,text){
    if(u?.side||s.time<m.radioAt||m.radio?.text===text&&s.time<m.radio.until+2)return;
    m.radio={name:u?.name||'小队',text,until:s.time+2};m.radioAt=s.time+1.25
  }
  function assign(u,job){
    if(u.assignment===job)return;
    u.assignment=job;u.plan=0;u.path=[];u.watch=u.cover=null;
    m.audit?.('role',u,job)
  }
  function approach(u,at){
    const path=w.nav.path(u.pos,at),last=path.at(-1);
    if(!last||last.distanceTo(at)>=1.95)return Infinity;
    return routeTime9(u.pos,path,5.52,1.75)
  }
  function coordinate(){
    const b=m.bomb,at=m.armed||b.state==='drop';
    if(!at)return;
    const now=s.time,left=m.deadline-now,side=m.armed?1-m.attack:m.attack;
    const old=b.lead,changed=m.reassign||b.rev!==navVersion||old?.dead||b.task&&b.task.u!==old;
    if(!changed&&now<b.next)return;
    b.rev=navVersion;b.next=now+.55;m.reassign=false;
    const team=alive(side),need=m.armed?5:3;
    let chosen=b.task?.u,score=Infinity;
    if(!chosen){
      for(const u of team){
        if(!u.id||u===b.lock&&now-b.at<=.9)continue;
        const eta=u.eta=approach(u,b.pos);
        const risk=(!!u.focus)*.65+(u.hp<40?.45:0)+(u.reload?.35:0);
        const cost=eta+(eta+need>=left?8:risk)+(now<u.blockedUntil?6:0)+(now<u.taskDelay?3:0);
        const value=cost-(u===old?1.55:0);
        if(changed||!old)m.audit?.('route',u,eta,cost,left);
        if(value<score){score=value;chosen=u}
      }
    }
    if(old!==chosen){
      if(old&&old.blockedUntil>now)call(old,'路线受阻，换人');
      b.lead=chosen;
      if(chosen){
        m.audit?.('handoff',chosen,old?.id,chosen.eta,left);
        if(chosen.id)call(chosen,old?'我来接替':m.armed?'我去解除，掩护入口':'我去取回装置')
      }
    }
    let slot=0;
    for(const u of team)if(u.id){
      assign(u,u===chosen?(m.armed?'disarm':'recover'):'guard'+slot++);
      if(changed)u.plan=0
    }
    if(chosen===me&&team.length>1)call(team.find(v=>v.id),'你来操作，我掩护')
  }
  // Choose a firing lane near the objective, with space for the next responder.
  function post(u,center,slot,dir){
    const key=[navVersion,round(center.x),round(center.z),slot,dir].join('/');
    if(u.cover?.key===key&&s.time>=u.blockedUntil){u.watch=u.cover.watch;return u.cover.pos}
    const side=slot%2?1:-1,depth=slot<2?1:-1;
    const watch=point9(center.x+side*(slot<2?6:15),center.z+dir*(slot<2?16:5));
    let pos,best=-Infinity;
    for(const [dx,dz] of [[5,3],[4,1],[6,-2],[3,5],[7,4],[4,-4]]){
      const v=w.nav.nearest(point9(center.x+side*dx,center.z+dir*depth*dz));
      if(!v||range(center,v)<3.25)continue;
      const eye=v.clone();eye.y+=1.22;
      const score=2*lineOfFire(eye,watch.clone().add(new V(0,1.2,0)))+
        2*lineOfFire(eye,center.clone().add(new V(0,1,0)))+
        nearby(v).some(b=>!b.off&&b.h>1&&!b.floor&&overlaps(b,v,2.1))-
        5*players.some(x=>x!==u&&!x.dead&&x.side===u.side&&range(x.cover?.pos||x.pos,v)<2.4)-
        .08*range(u.pos,v);
      if(score>best){best=score;pos=v}
    }
    u.watch=watch;u.cover={key,watch,pos:pos||w.nav.nearest(watch)};
    return u.cover.pos
  }
  function death(u){
    const b=m.bomb;
    if(b.task?.u===u)cancel('death');
    if(!u.id)m.order=null;
    release(u);m.reassign=true;
    for(const v of players)v.plan=0
  }
  function goal(u,rand){
    const b=m.bomb,off=u.side===m.attack,left=m.deadline-s.time;
    const order=!u.side&&!me.dead&&s.time-m.order?.time<11?m.order:null;
    const clue=u.memory&&u.expire>s.time?u.memory:null;
    u.urgent=false;u.watch=null;
    if(m.armed){
      if(!off&&b.lead===u){
        const slack=left-5-(u.eta||0);
        u.urgent=slack<.85||!u.focus||range(u.pos,clue)>18;
        if(slack<=0&&!u.late){u.late=true;m.audit?.('late',u,left,u.eta)}
        return b.pos
      }
      if(off&&u.alertUntil>s.time&&u.checkSignal){
        assign(u,'check');u.watch=b.pos;
        return b.pos
      }
      const slot=off?u.role:parseInt(u.assignment?.slice(5))||0;
      if(off)assign(u,'defend'+slot);
      if(clue&&!u.focus&&range(clue,b.pos)<13&&range(clue,b.pos)>3&&slot<2)return clue;
      return post(u,b.pos,slot,off?-1:1)
    }
    if(off&&b.state==='drop'){
      if(b.lead===u){u.urgent=true;return b.pos}
      return post(u,b.pos,parseInt(u.assignment?.slice(5))||0,-1)
    }
    const t=off?m.plan:order?.id<2?order.id:u.role%2;
    if(off&&b.owner===u){
      assign(u,'plant');
      u.urgent=left<10||!u.focus;
      return w.pads[t]
    }
    if(order?.id>=2&&left>26){
      assign(u,'order'+order.id);
      return post(u,order.id===3?me.pos:order.pos,u.role-1,off?-1:1)
    }
    assign(u,off?'escort'+t:'screen'+t);
    if(clue&&!u.focus)return clue;
    if(!order&&!off&&u.role===2&&s.time-m.go<19)return point9(3,2);
    if(!order&&off&&u.role===4&&s.time-m.go<11)return point9(t?49:-49,7);
    return post(u,w.pads[t],u.role,off?-1:1)
  }
  // Eligibility is mechanical. Willingness depends only on observed danger,
  // support, the operator's condition and the remaining uninterrupted window.
  function willing(u,dt,continuing){
    const left=m.deadline-s.time+dt,need=m.armed?5:3;
    if(continuing&&left<=need+.35)return true;
    if(left<=need+1e-8)return false;
    if(!continuing&&(u.lastFire===s.time||s.time<u.taskDelay&&left>need+.2))return false;
    if(!u.focus||left<=need+.35)return true;
    const covered=players.some(v=>v!==u&&v.side===u.side&&!v.dead&&v.focus&&v.mag&&!v.reload&&range(v.pos,u.pos)<11);
    if(continuing)return covered&&u.hp>=50||m.bomb.task.end-s.time<1.15;
    return covered&&u.hp>=60&&range(u.pos,u.memory)>16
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
        Sound.say(m.attack?'defend':'attack','device',4);
        notice(b.owner===me?'你携带干扰器 · 到 A / B 长按 F　G 放下':'行动开始');Sound.cue('ping')
      }
      return
    }
    const a=attackers(),d=defenders();
    if(m.armed&&(m.reassign||b.rev!==navVersion))coordinate();
    if(m.order&&(me.dead||s.time-m.order.time>=11)){
      m.order=null;call(null,'指令结束，恢复分工');
      for(const v of players)if(!v.side)v.plan=0
    }
    if(b.owner===me&&s.time-m.go>9&&s.time-m.go<10&&range(me.pos,w.starts[0][0])<4)notice('G 交接干扰器 · 队友将接替部署');
    if(!m.armed&&s.time-m.go>=21&&!m.switched&&b.owner?.id&&site(b.owner.pos)<0&&b.owner.focus){
      m.plan^=1;m.switched=true
    }
    if(b.state==='drop'){
      if(abs(b.pos.x)>edge||abs(b.pos.z)>south||abs(b.pos.y)>5||!Number.isFinite(b.pos.lengthSq())){
        b.pos.copy(w.nav.nearest(a[0]?.pos||w.pads[0]));notice('干扰器已找回')
      }
      for(const u of a)if(u.pos.distanceTo(b.pos)<1.95&&(u.id?u===b.lead:input.use)&&(b.lock!==u||s.time-b.at>.9)){
        Sound.stopRadio('device');b.owner=u;b.state='carry';b.lead=null;for(const v of a)v.plan=0;m.used=!u.id;Sound.cue('ping');break
      }
    }
    const manual=allowed(me);
    if(b.task){
      const u=b.task.u;
      if(!allowed(u)||b.task.origin.distanceTo(u.pos)>.58)cancel('invalid');
      else if(u.id&&manual){
        // Progress begins at the start of the input tick. The original
        // operator owns a legal completion, including this very tick.
        if(b.task.end<m.deadline-1e-8&&
          (b.task.end<=s.time+1e-8||s.time-dt+(m.armed?5:3)>=m.deadline-1e-8)){
          m.used=true;
          if(!b.task.warned){
            b.task.warned=true;Sound.say('protect','task',9);
            m.radio={name:'小队',text:'队友解除中 · 接管时间不足',until:s.time+1.6};
            m.radioAt=s.time+1.25;m.audit?.('protected',u,b.task.end,m.deadline)
          }
        }else cancel('player')
      }
      else if(u.id&&!willing(u,dt,true))cancel('threat')
    }
    if(!b.task){
      const u=manual?me:m.armed?b.lead:b.owner;
      if(u&&allowed(u)&&(!u.id||willing(u,dt,false))){
        b.state=m.armed?'disarm':'plant';u.hold=1;
        b.task={u,origin:u.pos.clone(),start:s.time-dt,end:s.time-dt+(m.armed?5:3)};
        m.audit?.('start',u,b.task.end,m.deadline);m.reassign=true;
        if(!u.side)Sound.say(m.armed?'cut':'plant','task',6);
        if(!u.id||range(u.pos,p.pos)<14)Sound.cue('shield');
        let closest;
        if(m.armed)for(const v of a)if(v.id&&range(v.pos,b.pos)<14){
          v.checkSignal=false;
          if(!closest||range(v.pos,b.pos)<range(closest.pos,b.pos))closest=v;
          v.alertUntil=s.time+4;v.plan=0;m.audit?.('device sound',v)
        }
        if(closest)closest.checkSignal=true
      }
    }
    m.used||=b.task?.u===me;
    if(m.armed&&s.time<m.deadline&&m.deadline-s.time<=5&&!b.lastCall){
      b.lastCall=true;Sound.say('last','device',8)
    }
    if(m.armed&&s.time>=m.beep){Sound.cue('ping');m.beep=s.time+clamp((m.deadline-s.time)/23,.22,1.15)}
    const why=verdict9(m.armed,a.length,d.length,m.deadline,s.time,b.task?.end);
    if(why===null)return;
    if(why===-1){
      const u=b.task.u;
      if(!u.id)m.plant++;
      b.pos.copy(u.pos);b.site=site(u.pos);m.deadline=b.task.end+35;m.armed=true;m.beep=s.time;m.phase='signal';
      u.hold=0;b.task=null;b.owner=b.lead=null;b.state='armed';m.reassign=true;
      for(const v of players)v.plan=0;
      Sound.stopRadio();b.lastCall=false;
      announce('信号已部署 · '+(b.site?'B':'A')+' 站',b.site?'armB':'armA','device',9);return
    }
    if(why===4&&b.task.u===me)m.disarm++;
    Sound.reset();
    if(why===4||why===3)Sound.say(why===4?'safe':'lost','device',10);
    const win=why===2||why===3?m.attack:1-m.attack;
    m.score[win]++;m.phase='brief';m.live=false;m.deadline=s.time+5;
    for(const u of players){
      const bonus=u.side===win?2500:1800+300*min(3,u.loss);
      u.loss=u.side===win?0:u.loss+1;u.cash=min(8000,u.cash+bonus);u.hold=0
    }
    m.history.push([m.attack,win,why,round(s.time-m.go),me.budget,me.cash]);m.switched=false;
    m.audit?.('verdict',null,why);
    m.radio=m.order=null;b.lead=null;
    m.sounds.length=0;
    for(const v of players)v.pulse=v.memory=v.focus=v.assignment=null;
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
