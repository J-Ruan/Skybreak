const cycles9=[[200,85,65,1],[125,60,55,2],[75,45,45,3],[42,35,35,5],[20,25,30,8],[6,15,25,12],[0,10,20,20]];
function royale9(m){
  const {world:w,me,players,rnd}=m,{nav,own}=w;
  portDamage.reset();fleet.reset(m.seed^3731);
  const from=point9(-305,-74+148*rnd(31,135),136),to=point9(305,-85+170*rnd(33,135),136);
  const sites=[],deaths=[],places=[],zones=[],drops=[],circle={x:0,z:0,r:455};
  Object.assign(m,{stage:-1,phase:'flight',deadline:m.format.clock,dps:0,inside:0,flight:[from,to],live:true,sites,drops,circle,
    rules,goal,jump,death,art,take,discard,fallback,zone,weigh,report:()=>({map:'mist',n:m.n,rank:me.rank||0,lived:round(me.time??s.time),inside:m.inside,zones,places})});
  function open(o){
    const q=nav.nearest(o,1);
    return q&&ceiling(q,1)===Infinity&&abs(q.x)<307&&abs(q.z)<307&&!(q.x>145&&q.x<216)?q:null
  }
  // A chain of certified centres. Require ground access from two distinct approaches.
  function zone(prev,i){
    const radius=cycles9[i][0],limit=prev.r-radius;
    for(let j=0;j<64;j++){
      const d=limit*(.29+.64*rnd(512*i+j,1061)),a=tau*rnd(i*512+j,1022);
      const q=open(point9(prev.x+cos(a)*d,prev.z+sin(a)*d));
      if(!q||range(prev,q)>limit||abs(q.x)+radius>320||abs(q.z)+radius>320)continue;
      if(i>=4&&[1,-1].some(k=>!nav.path(point9(q.x+14*k,q.z),q).length))continue;
      return {x:q.x,z:q.z,r:radius}
    }
    return {x:prev.x,z:prev.z,r:radius}
  }
  function announceZone(i){
    m.stage=i;const [,,,dps]=cycles9[i],wait=m.n===16?round(cycles9[i][1]*.63):cycles9[i][1]+(i<4?20:0);
    m.dps=dps;m.origin={...circle};m.next=zone(circle,i);m.phase='wait';m.deadline+=wait;
    zones.push([round(s.time),m.next.x,m.next.z,m.next.r]);
    Sound.say('route','zone',5);notice('第 '+(i+1)+' 圈 · '+wait+' 秒后收缩');Sound.cue('alert')
  }
  function updateZone(dt){
    if(m.stage<0&&s.time>=m.deadline-1e-7)announceZone(0);
    if(m.stage<0)return;
    const shrink=cycles9[m.stage][2];
    if(m.phase==='wait'&&s.time>=m.deadline-1e-7){m.phase='closing';m.deadline+=shrink;notice('安全区正在收缩');Sound.say('close','zone',7)}
    if(m.phase==='closing'){
      const k=clamp(1-(m.deadline-s.time)/shrink);
      for(const a of ['x','z','r'])circle[a]=mix(m.origin[a],m.next[a],k);
      if(k>1-1e-8){
        Object.assign(circle,m.next);
        if(!me.dead&&range(me.pos,circle)<=circle.r)m.inside++;
        if(m.stage===6)m.phase='terminal';else announceZone(m.stage+1)
      }
    }
    for(const u of players)if(!u.dead&&!u.air&&range(u.pos,circle)>circle.r+1e-8)m.hit(u,null,m.dps*dt,'圈外',null,'圈外')
  }
  const wall=new T.Mesh(own(new T.CylinderGeometry(1,1,1,160,1,true)),own(new T.ShaderMaterial({
    depthWrite:false,transparent:true,side:T.DoubleSide,uniforms:{t:{value:0}},
    vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'varying vec2 v;uniform float t;void main(){float y=v.y;float s=smoothstep(.8,1.,sin(y*57.-t*3.+sin(v.x*290.)));gl_FragColor=vec4(.12,.59,1.,(.26+.26*s+.33*exp(-y*22.))*(1.-y));}'
  })));
  scene.add(wall);
  function cache(pos,items,kind='补给',id){
    const at=id?pos:kind==='遗物'||kind==='丢弃'?pos.clone():nav.nearest(pos);
    const color=kind==='空投'?0xf4521c:kind==='遗物'?0x40392d:0x146e70;
    const mesh=id?sceneryObjects(()=>cabinet5(kind,0)):portArt.batch('cargo9'+kind,b=>{
      b(0,.26,0,1.16,.5,.72,color);b(0,.54,0,1.21,.07,.74,0x202b30);
      for(const k of [-1,1])b(k*.39,.29,0,.07,.58,.78,0xd7ab53);
      b(0,.32,.376,.42,.14,.02,0xf5e7b6)
    });
    mesh.position.copy(at);scene.add(mesh);
    const q={pos:at,items,kind,mesh,lock:0};
    sites.push(q);return q
  }
  let seq=0;
  function kit(high=false){
    const i=seq++,gun=floor(rnd(i,7401)*14);
    return [makeItem('w'+gun,1,{sight:high?'x2':'dot',muzzle:'brake'}),makeItem(caliber(gun),min(weaponSpec[gun].reserve,def({key:caliber(gun)}).stack)),
      makeItem('v'+(high?4:1+floor(rnd(i,7703)*2))),makeItem(high?'h3':'h1'),makeItem('aid'),makeItem(high?'case':'wrap'),makeItem('light',24)]
  }
  distribute5(m,cache);
  function inspect(q){
    if(!q.id)return;
    const state=q.items.length?1:2;
    if(q.state===state)return;
    q.state=state;q.mesh.geometry=sceneryObjects(()=>cabinet5(q.kind,state).geometry)
  }
  function describe(q){
    const old=G.slots.main,g=q.items.find(o=>def(o).kind==='gun'&&o.key!=='w14');
    const keep=g&&old&&(q.returned===g);
    const lead=q.state?'余物':q.kind;
    const blocked=q.items.length&&q.items.every(o=>{
      const d=def(o),prev=d.kind==='gun'?old:d.max?G.slots[d.kind]:null;
      return G.kg+itemCost(o)-itemCost(prev)>40.00001
    })?' · 超重':q.items.length&&q.items.every(o=>!o.mods&&!def(o).max&&!applyBag(G.bag.slice(),o))?' · 已满':'';
    q.label=lead+' · '+(g?(old?(keep?'留 '+def(old).name+' / 跳过 ':def(old).name+' → '):'')+def(g).name+' '+g.rounds+'+'+
      (reserveOf(caliber(def(g).gun),q.items)+reserveOf(caliber(def(g).gun))):q.items.slice(0,2).map(o=>def(o).name+(def(o).max?' '+o.hp:' ×'+o.n)).join(' / '))+
      (m.targets?.length>1?' · G 切换':old&&g?' · B 选择':'')+blocked
  }
  function nearbyLoot(){
    const facing=q=>{const x=q.pos.x-p.pos.x,z=q.pos.z-p.pos.z;return (x*sin(p.yaw)-z*cos(p.yaw))/max(.01,hypot(x,z))};
    const score=q=>range(q.pos,p.pos)-1.8*facing(q);
    m.options=sites.filter(q=>range(q.pos,p.pos)<2.9&&reachable(me,q)).sort((a,b)=>score(a)-score(b));
    // Test the near face, not the centre behind the closed shutter.
    const gate=w.doors.find(({b})=>{
      if(p.pos.y>=2||range(b,p.pos)>=2.6)return false;
      const face=b.z+Math.sign(p.eye.z-b.z)*(b.d+.03);
      return lineOfFire(p.eye,point9(clamp(p.eye.x,b.x-b.w+.04,b.x+b.w-.04),face,clamp(p.eye.y,.25,b.h-.1)))
    });
    m.targets=m.options.slice();
    if(gate){
      const b=gate.b,dz=b.z-p.eye.z,d=-dz/cos(p.yaw);
      const hit=d>=0&&abs(p.eye.x+d*sin(p.yaw)-b.x)<=b.w+.04&&p.eye.y+d*Math.tan(p.pitch)>.28;
      if(hit&&p.pitch>-.52)m.targets.unshift(gate);else m.targets.push(gate)
    }
    if(!m.targets.includes(m.chosen))m.chosen=null;
    const target=m.chosen||m.targets[0];
    m.door=gate;
    m.near=target===gate?null:target;
    if(m.near)describe(m.near)
  }
  m.cycle=()=>{
    if(me.dead||me.air||s.driver||s.board)return;
    nearbyLoot();
    if(m.targets.length<2)return;
    m.chosen=m.targets[(m.targets.indexOf(m.near||m.door)+1)%m.targets.length];
    nearbyLoot()
  };
  m.openLoot=()=>{
    nearbyLoot();
    if(!m.near&&m.options.length){m.chosen=m.options[0];nearbyLoot()}
  };
  function weigh(u){
    const prev=u.drag;
    u.kg=burden('kg',u.bag,u.slots);
    u.drag=[1,.95,.86,.72][u.kg>32?3:u.kg>24?2:u.kg>16?1:0];
    if(prev&&prev!==u.drag){
      if(Number.isFinite(u.zoneEta))u.zoneEta*=prev/u.drag;
      u.checkRoute=0;u.plan=0
    }
  }
  function pack(u){
    const a=u.slots;
    if(u===me){refreshGear();return}
    const firearm=a.main||a.side;
    u.weapon=def(firearm).gun;u.stats=derive(u.weapon,configOf(firearm));u.mag=firearm.rounds;u.stock=reserveOf(caliber(u.weapon),u.bag);
    weigh(u)
  }
  function reachable(u,q){
    return q.items.length&&range(u.pos,q.pos)<2.9&&abs(q.pos.y-u.pos.y)<1.4&&lineOfFire(u.actor.pos,q.pos.clone().add(new V(0,.64,0)))
  }
  function take(u,q,policy){
    if(!q||u.air||u.dead||!reachable(u,q)||!u.id&&(s.driver||s.board||!canEdit()))return false;
    const spare=[],a=u.slots,bag=u.bag;let got=0,weapon=false;
    for(const o of q.items){
      const d=def(o),slot=d.kind==='gun'?d.gun===14?'side':'main':d.max?d.kind:null;
      if(slot){
        const prev=a[slot];
        if(!u.id&&prev&&slot==='main'&&policy!=='swap'&&(policy==='keep'||q.returned===o)){
          spare.push(o);continue
        }
        if(prev&&(slot==='side'||d.max&&prev.hp>=o.hp||slot==='main'&&(weapon||u.id&&u.weapon!==14&&u.mag+u.stock>10))||
          burden('kg',bag,a)-itemCost(prev)+itemCost(o)>40.00001){spare.push(o);continue}
        if(prev){spare.push(prev);if(!u.id&&slot==='main')q.returned=prev}a[slot]=o;
        if(slot==='main'){weapon=true;if(!u.id)G.active='main';u.reload=0}
      }else{
        if(burden('kg',bag,a)+itemCost(o)>40.00001||!applyBag(bag,o)){spare.push(o);continue}
      }
      got++
    }
    if(!got){
      if(!u.id)notice(q.items.includes(q.returned)||policy==='keep'?'保留主枪 · B 可选换枪':q.items.every(o=>G.kg+itemCost(o)>40)?'负重超过 40 kg':'背包空间不足或装备未提升');
      return false
    }
    q.items=spare;inspect(q);q.mesh.visible=!!q.id||!!spare.length;
    pack(u);
    Sound.spot('loot',u.pos.clone().add(new V(0,.8,0)),'links',.25,1.28,u,60,!u.id);
    if(!u.id){m.chosen=null;describe(q);notice('拾取 '+got+' 件　·　'+G.kg.toFixed(1)+' kg');Sound.cue('ping')}
    return true
  }
  function discard(i){
    const o=G.bag[i];if(!o||!canEdit()||me.dead||me.air||s.driver)return;
    G.bag[i]=null;cache(me.pos,[o],'丢弃');refreshGear()
  }
  function fallback(u){
    // The empty primary stays in the case. Only the actual sidearm can fire.
    const side=u.slots.side;
    u.weapon=14;u.stats=derive(14,configOf(side));u.mag=side.rounds;u.stock=reserveOf('light',u.bag);u.reload=0
  }
  function death(u){
    const q=cache(u.pos,[...Object.values(u.slots),...u.bag].filter(Boolean),'遗物');
    if(!u.id){
      places.push([round(s.time),round(u.pos.x),round(u.pos.z)]);
      // Keep only an empty view weapon for the renderer after possession transfers.
      G.bag=Array(18).fill(null);G.slots={side:makeItem('w14')};G.slots.side.rounds=0;G.active='side';refreshGear()
    }
    u.slots={};u.bag=[];if(u.id)weigh(u)
    deaths.push(u);describe(q)
  }
  const plane=portArt.batch('airlift9',b=>{
    b(0,0,0,3.86,27,3.86,0x48575d,0,0,PI/2,12);b(-2,.62,0,5,.47,29,0x667b85);
    b(-11,2.15,0,4,5,.77,0xc4552a,0,0,.27);
    for(const k of [-1,1]){
      b(-10,1,k*4,3,.34,7,0x303b40);
      for(let i=1;i<=2;i++)b(-1,-.59,k*i*5,1.67,4.8,1.67,0x354753,0,0,PI/2,10)
    }
  });scene.add(plane);
  const planePos=()=>from.clone().lerp(to,clamp(s.time/m.format.clock));
  function jump(u){
    if(u.air!==1||u.dead)return;
    u.air=2;u.fallStart=s.time;u.dest=(u.id?u.land:m.pin)?.clone()||point9(u.pos.x+25,u.pos.z-50);
    if(u===me){notice('离机 · WASD 滑翔　/　自动开伞');p.pitch=-.94}
  }
  function descend(u,dt){
    if(u.air===1){
      u.pos.copy(planePos());
      if(s.time>=u.jumpAt-1e-7)jump(u)
    }else{
      const pos=u.pos;
      if(!u.id&&pos.y>10){
        const [i,j]=axis();
        if(i||j){
          const reach=u.air===2?75:min(75,2.4*(pos.y-5));
          const wish=point9(pos.x+(i*cos(p.yaw)+j*sin(p.yaw))*reach,pos.z+(i*sin(p.yaw)-j*cos(p.yaw))*reach);
          if(u.air===2)u.dest=wish;
          else if(!u.trimAt||s.time>=u.trimAt){
            // Keep the last reachable approach when steering over water or roofs.
            // Reserve two seconds to settle over the new ground cell.
            u.trimAt=s.time+.09;
            const safe=nav.nearest(wish,1);
            if(safe&&ceiling(safe,1)===Infinity&&abs(safe.x)<308&&abs(safe.z)<308&&range(safe,pos)<17*(pos.y/6-2))u.dest=safe
          }
        }
      }
      if(pos.y<=46&&u.air===2){
        u.air=3;
        const v=pos.clone().lerp(u.dest,min(1,96/max(1,range(pos,u.dest))));
        u.dest=open(v)||open(pos)||nav.nearest(v,1);
        if(!u.id)notice('伞已张开 · 落点修正')
      }
      const dy=dt*(u.air===3?6:13.5),d=range(u.dest,pos),amount=min(1,dt*(u.air===3?17:30)/max(.01,d));
      pos.x=clamp(mix(pos.x,u.dest.x,amount),-309,309);pos.z=clamp(mix(pos.z,u.dest.z,amount),-309,309);
      pos.y=max(0,pos.y-dy);
      if(!pos.y){
        u.air=0;u.plan=0;u.sense=s.time+.36;
        if(!u.id){p.pitch=-.04;p.ground=true;p.vel.set(0,0,0);places.push([round(s.time),round(pos.x),round(pos.z)]);Sound.cue('land');notice('安全着陆 · F 拾取物资')}
      }
    }
    if(u===me){p.eye.copy(u.pos);p.eye.y+=1.72}
    u.actor.base=u.pos.y;u.actor.pos.copy(u.pos);u.actor.pos.y+=1.22;u.actor.hidden=!!u.air
  }
  for(const u of players){
    m.life(u,from,PI/2);
    if(u.id){
      u.slots.side=makeItem('w14');u.bag[0]=makeItem('light',12);pack(u);
      u.visits=new Map();
      u.land=landing5(m,u,m.flight,open);u.jumpAt=clamp((u.land.x+305)/610*40+3*rnd(u.id,654)-2,1,39)
    }else{u.jumpAt=40;p.pitch=-.86;p.ground=false}
    u.air=1;u.actor.hidden=true
  }
  function goal(u,rand){
    const next=m.next||circle,away=range(next,u.pos)-next.r;
    const outside=range(circle,u.pos)>circle.r;
    const med=u.bag.findIndex(o=>o&&['case','aid','wrap'].includes(o.key)&&u.hp<def(o).limit);
    // Estimate the walk to safety using the same graph that movement follows.
    // Cache the crossing, including impossible approaches, until it is stale.
    const threat=u.memory&&s.time<u.expire&&range(u.pos,u.memory)<32;
    const remaining=m.deadline-s.time;
    if(away>0&&(u.zoneStage!==m.stage||u.zoneRev!==navVersion&&s.time>u.checkRoute-3||s.time>=u.checkRoute)){
      const q=point9(next.x,next.z).lerp(u.pos,max(0,next.r-4)/(next.r+away));
      const path=islandRoute5(w,u.pos,q);
      u.zoneEta=routeTime9(u.pos,path,4.48*(u.drag||1));
      u.checkRoute=s.time+5+rand()*2;u.zoneStage=m.stage;u.zoneRev=navVersion
    }
    const travel=away>0?max(away/(4.48*(u.drag||1)),u.zoneEta||0):0;
    const window=m.phase==='wait'?remaining-travel:away>0?0:Infinity;
    u.urgent=outside||away>0&&window<(threat?12:7);
    // Crossing a boundary can make the travel estimate zero in one step.
    // Once forced to rotate, don't reverse back out for supplies in this phase.
    if(u.urgent)u.rotateForSafety=m.stage;
    if(u.heal&&(u.focus||u.urgent&&u.heal-s.time>window))u.heal=0;
    if(u.seek&&(threat||u.urgent)){
      m.audit?.('interrupt',u,u.seek.id,u.urgent?'zone':'contact');u.seek=null
    }
    if(!u.urgent&&u.hp<68&&med>=0&&!threat&&!u.heal&&
       (away<=0||window>def(u.bag[med]).seconds+4)){
      u.heal=s.time+def(u.bag[med]).seconds;u.healing=med
    }
    if(u.heal){u.intent='heal';return null}
    if(!u.urgent){
      if(threat){
        u.intent=u.focus?'fight':'search';
        if(u.hp<45||u.reload){
          for(let i=0;i<6;i++){
            const q=nav.nearest(point9(u.pos.x+rand()*16-8,u.pos.z+rand()*16-8));
            if(q&&range(q,circle)<circle.r&&!lineOfFire(q.clone().add(new V(0,1.2,0)),u.memory.clone().add(new V(0,1.2,0)))){
              u.intent='shelter';return q
            }
          }
        }
        return u.memory
      }
      u.intent='patrol';
      const armed=u.weapon!==14&&u.slots.main&&u.mag+u.stock>=10;
      const medKit=u.bag.some(o=>o&&def(o).kind==='med');
      if(!armed||!u.slots.body||!medKit||!u.searched){
        let best=null,cost=Infinity;
        for(const q of sites){
          // Locations and job signs are public. Discards and remains are not.
          const d=range(q.pos,u.pos);
          if(d>175||away>0&&d/2.24+4>window||(u.visits.get(q)||0)>s.time)continue;
          // A safe bot must also budget the return trip. Use only the
          // announced circles and public site position, never its contents.
          if(m.next){
            if(range(circle,q.pos)>circle.r)continue;
            if(range(next,q.pos)>next.r&&
              (m.phase!=='wait'||u.rotateForSafety===m.stage||d/2.24+7>window))continue
          }
          if(!q.id&&q.kind!=='空投'){
            const dx=q.pos.x-u.pos.x,dz=q.pos.z-u.pos.z;
            if(d>22||d>3&&dx*sin(u.actor.facing)+dz*cos(u.actor.facing)<=d*.18||
               !lineOfFire(u.actor.pos,q.pos.clone().add(new V(0,.52,0))))continue
          }
          const preferred=!armed?q.kind==='枪架'||q.kind==='空投':!u.slots.body?q.kind==='工装柜':q.kind==='救护柜';
          const score=d+(preferred?0:armed?14:38)+(q.level===2?7:0)-(q===u.seek?11:0);
          if(score<cost||score===cost&&q.id<best.id){best=q;cost=score}
        }
        if(best){
          if(best!==u.seek){
            u.seek=best;u.searchUntil=s.time+11+range(u.pos,best.pos)/2.5;
            m.audit?.('seek',u,best.id,best.kind)
          }
          if(range(u.pos,best.pos)<2.88&&abs(best.pos.y-u.pos.y)<1.4&&lineOfFire(u.actor.pos,best.pos.clone().add(new V(0,.64,0)))){
            const got=take(u,best);u.visits.set(best,s.time+90);u.seek=null;u.searched=true;
            m.audit?.('inspect',u,best.id,got,best.items.length);return null
          }
          if(s.time>u.searchUntil){u.visits.set(best,s.time+32);u.seek=null;m.audit?.('detour',u,best.id)}
          else {u.intent='loot';return best.pos}
        }
      }
      u.seek=null;
      if(u.memory&&u.expire>s.time)return u.memory;
      if(m.stage<0)return point9(u.land.x+rand()*30-15,u.land.z+rand()*30-15);
      // Hold cover between rotations rather than leading everyone to one point.
      if(u.camp&&u.campStage===m.stage&&u.campUntil>s.time)return u.camp;
      const radius=min(26,next.r*.48);
      let pick=u.pos.clone(),value=-1;
      for(let i=0;i<6;i++){
        const q=nav.nearest(point9(u.pos.x+(rand()-.5)*radius,u.pos.z+(rand()-.5)*radius));
        if(!q||range(q,circle)>circle.r)continue;
        const cover=nearby(q).some(b=>!b.off&&!b.sea&&b.h>1&&overlaps(b,q,4));
        const weight=rand()+(cover?1:0)+.2*(range(q,next)<next.r);
        if(weight>value){value=weight;pick=q}
      }
      u.camp=pick;u.campStage=m.stage;u.campUntil=s.time+10+rand()*18;return pick
    }
    u.intent='rotate';
    if(u.rotateStage===m.stage&&u.rotate&&range(u.pos,u.rotate)>5)return u.rotate;
    const a=atan2(u.pos.z-next.z,u.pos.x-next.x)+(rand()-.5)*.46,d=next.r*(.45+.4*rand());
    u.rotateStage=m.stage;u.rotate=point9(next.x+cos(a)*d,next.z+sin(a)*d);
    return u.rotate
  }
  function rules(dt){
    for(const u of players){
      if(u.dead)continue;
      if(u.air)descend(u,dt);
      if(u.id&&u.heal&&s.time>=u.heal){
        const o=u.bag[u.healing];
        if(o&&def(o).kind==='med'){Sound.spot('treatment',u.actor.pos,'cloth',.21,.81,u);u.hp=u.actor.hp=max(u.hp,min(def(o).limit,u.hp+def(o).amount));if(!--o.n)u.bag[u.healing]=null;weigh(u)}
        u.heal=0
      }
    }
    updateZone(dt);
    for(const [i,time] of (m.n===16?[87,195]:[114,272]).entries())if(s.time>=time&&drops.length===i){
      const pos=nav.nearest(m.next,1);drops.push({pos,eta:s.time+15});announce('公共空投 · 15 秒后抵达','air','drop')
    }
    for(const d of drops)if(!d.cache&&s.time>=d.eta){
      d.cache=cache(d.pos,kit(true),'空投');
      const smoke=portArt.batch('flare9',b=>{
        for(let i=0;i<11;i++)b(.61*sin(i),1.57*i,0,1+i*.19,2,1+i*.19,0xff4f15,.2,i,.07,8)
      },portArt.pane);smoke.position.copy(d.pos);d.smoke=smoke;scene.add(smoke);
      for(const u of players)if(u.id&&!u.dead&&range(d.pos,u.pos)<112)u.searched=false
    }
    m.used=false;
    if(me.dead||me.air||s.driver||s.board){m.door=m.near=m.chosen=null;m.targets=m.options=[];m.check=0}
    else {
      if(!m.check||s.time>=m.check||input.use&&!m.held||m.door){
        m.check=s.time+.13;nearbyLoot()
      }
      if(input.use&&!m.held&&(m.near||m.door)){
        m.used=true;
        if(m.near)take(me,m.near);else w.action(m.door);
        m.check=0
      }
    }
    if(deaths.length){
      const left=m.alive();
      for(const u of deaths)u.rank=left.length+1;
      deaths.length=0;
      if(!left.length)return m.finish(me.rank===1?'平局':'战败');
      if(left.length===1){left[0].rank=1;return m.finish(me.dead?'战败':'胜利')}
    }
  }
  let prepareMaterials=true;
  function art(){
    if(prepareMaterials){
      // Compile hidden impact and beacon variants with this scene's lights,
      // fog and environment. Do not spawn an effect or advance its clock.
      const mark=scene.children.find(o=>o.geometry?.attributes.atTile);
      const beacon=scene.getObjectByProperty('material',portArt.light);
      for(const item of [mark,beacon])if(item)display.compile(item,camera,scene);
      prepareMaterials=false
    }
    plane.position.copy(planePos());plane.position.y+=6;plane.visible=s.time<=40;
    wall.visible=m.stage>=0;wall.position.set(circle.x,38,circle.z);wall.scale.set(circle.r,82,circle.r);wall.material.uniforms.t.value=s.time;
    for(const o of w.water)o.position.y=.083+.043*sin(s.time*1.83);
    for(const d of drops)if(d.smoke){d.smoke.visible=d.cache.items.length>0;d.smoke.rotation.y=s.time*.63}
    for(const q of sites)q.mesh.visible=(!!q.id||q.items.length>0)&&range(q.pos,camera.position)<122;
    for(const u of players){
      if(u.air===3&&!u.canopy){
        u.canopy=portArt.batch('chute9',b=>{
          for(let i=-4;i<=4;i++)b(i*.91,4.87-i*i*.111,0,1.14,.36,3.14,i%2?0x355056:0xa06336,0,0,-.18*i);
          for(const k of [-1,1])b(1.95*k,2.26,0,.036,4,.036,0xe9e8cd,0,0,-k)
        });scene.add(u.canopy)
      }
      if(u.canopy){u.canopy.position.copy(u.pos);u.canopy.visible=u.air===3}
    }
  }
}
