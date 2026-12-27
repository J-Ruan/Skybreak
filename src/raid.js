// The two active pads, the priority cache and the deployment are drawn once.
const contracts=[
  ['港务密卷','指挥中心 L2 · 取记录撤离','chip','file','Z4'],
  ['银线救援','废弃医院 L1 · 运回救援箱','metal','case','Z3'],
  ['猎隼行动','军事基地 L1 · 击败指挥官并取凭证','file','chip',null]
];
const deckName=y=>y<-.5?'B1':y>7?'RF':y>3?'L2':'L1';
const taskItem=k=>Object.assign(makeItem(k),{task:true});
const hasTask=()=>carried().some(o=>o.task&&!o.evidence);
const siteBy=id=>sites.find(b=>b.id===id);
function stockRaid(b){
  const r=s.raid;
  if(b.starter){b.items.forEach(o=>markItem(o,'loan'));return}
  const roll=lootRoll('cargo'+b.id);
  b.items=b.items.filter(o=>o.key!=='file');
  if(b.open){
    const pool=['wrap','light','metal','drink','angle','lamp'];
    b.items=[makeItem(pool[roll(pool.length)])]
  }else{
    if(b.id===r.priority){
      if(b.type==='locker')b.type='vault';b.name='金库 · 加密航单';
      b.items.push(Object.assign(makeItem('file'),{sealed:true}),makeItem('w3',1,{sight:'x4',muzzle:'brake',magazine:'combo'}))
    }
    if(b.id===contracts[r.contract][4]){
      b.name='任务 · '+contracts[r.contract][0];b.items.push(taskItem(contracts[r.contract][3]))
    }
    if(b.id==='Z'+deployments[drop][0]){
      b.items.push(makeItem('aid'),makeItem('metal'),makeItem(caliber(p.mode),12))
    }
  }
}
function raidContext(opts){
  const seed=opts.seed>>>0;
  drop=seed%7;
  return {...opts,forfeit:new Set(),seed,left:600,contract:opts.contract||0,priority:['L4','L9','L3','Z1'][floor(seed/7)%4],
    holding:null,progress:0,alert:0,navigate:'normal',reserve:3,next:0,scan:0,cue:0,ends:false}
}
function postGuard(at,code='r',elite=false){
  spawn(code,at.clone().add(new V(0,1.2,0)));
  const e=enemies.at(-1);
  e.order=true;e.post=new V(e.pos.x,e.base,e.pos.z);e.phase=enemies.length*2.41;e.elite=elite;
  e.facing=atan2(-at.x,-65-at.z);
  if(elite){e.hp=e.max=165;s.raid.elite=e}
  return e
}
function patrolPost(e,b){
  if(b.orders&&e.age<b.ordersEnd&&range(e.pos,b.orders)>1)return b.orders;
  const a=e.phase+2.4*(b.leg=(b.leg||0)+1);
  const v=e.post.clone();if(b.leg%2&&range(e.pos,v)<10)v.add(new V(6*cos(a),0,6*sin(a)));
  b.ordersEnd=e.age+8;return b.orders=v
}
function beginRaid(){
  const r=s.raid,nav=groundAI.graph(.48),from=nav.nearest(p.pos,p.pos.y,6,true);
  r.gold=siteBy(r.priority);r.local=siteBy('Z'+deployments[drop][0]);
  const c=contracts[r.contract];r.goal=c[4]?siteBy(c[4]):{pos:new V(40,0,-104),name:'精英指挥官'};
  const pads=reservedSites.exfil.map((xyz,i)=>{
    const pos=new V(...xyz),path=nav.search(from,nav.nearest(pos,0,4,true));
    return {pos,i,name:['A 货运通道','B 停机坪','C 雷达站'][i],route:path.reduce((a,v,i)=>a+(i?v.distanceTo(path[i-1]):0),0)}
  });
  const viable=pads.filter(a=>a.route>88);
  const normal=viable.length?viable[floor(r.seed/28)%viable.length]:pads.slice().sort((a,b)=>b.route-a.route)[0];
  const other=pads.filter(a=>a!==normal).sort((a,b)=>a.route-b.route);
  const alt=other[floor(r.seed/56)%2];
  alt.need=stationById(['power','flak','jam'][alt.i]);r.pads=[normal,alt];
  for(const [i,q] of [r.gold.pos,r.goal.pos,new V(-32,0,-62),new V(12,0,-73),new V(37,0,-51),new V(-31,0,-16),new V(28,0,-120)].entries()){
    const at=q.clone();at.y=round(q.y/4)*4;
    if(i<2)at.x+=i?3:-3;
    if(i<2&&range(at,p.pos)<9)at.z-=5;
    if(i<2||range(at,p.pos)>13)postGuard(at,i===1&&r.contract===2?'c':i%3?'r':'a',i===1&&r.contract===2)
  }
  if(range(r.gold.pos,p.pos)>12)postGuard(r.gold.pos.clone().add(new V(3,-.4,1)),'h');
  undertow.begin();raidGuide();announce('行动开始，'+normal.name+'开放','raid');Sound.cue('start')
}
function padReason(q){
  if(!q||!s.raid.pads.includes(q))return '出口关闭';
  if(q.need&&!town[q.need.id])return '需先'+q.need.name;
  if(!p.hp)return '已阵亡';
  if(abs(p.pos.y-q.pos.y)>.42)return '楼层不符';
  if(range(p.pos,q.pos)>3)return '离开接应区';
  if(!p.ground||p.vault||p.slide||p.stance==='prone')return '需落地站立或蹲伏';
  if(!lineOfFire(p.eye,q.pos.clone().add(new V(0,1,0))))return '通道被遮挡';
  return ''
}
// Recompute from the carried evidence (or its real drop), current facilities
// and the two assigned exits. Never expose a moving commander's coordinates.
function itinerary5(key){
  const r=s.raid,[a,b]=r.pads,station=town[b.need.id]?[]:[b.need];
  const held=hasTask(),bin=!held&&sites.find(v=>v.items?.some(o=>o.task&&!o.evidence));
  const goal=bin?{pos:bin.pos,floor:bin.floor,name:contracts[r.contract][0]}:r.goal;
  const mission=held?[]:[goal];
  const local=!r.local.open&&bin?.id!==r.local.id&&!held?[r.local]:[];
  const gold=r.gold.open?[]:[r.gold];
  if(key==='extra')return [r.pads[2]||a];
  if(key.startsWith('tide')){const q=r.tide?.events[+key.slice(4)];return q&&!q.over?[q]:[a]}
  if(key==='story')return [missions.objective()||a];
  return ({normal:[a],alt:[...station,b],goal:[...mission,a],gold:gold.length?gold:[a],
    near:r.local.open?[...mission,a]:[r.local],resupply:[...local,...mission,...station,b],
    valuable:[...mission,...gold,a],off:[],manual:[town.target]})[key]||[]
}
function raidPlan5(){
  const nav=groundAI.graph(.48),r=s.raid,[a,b]=r.pads,paths=new Map();
  function estimate(key){
    let from=nav.nearest(p.pos,p.pos.y,8,true),cost=0;
    for(const q of itinerary5(key)){
      const to=nav.nearest(q.pos,q.floor??q.pos.y,14,true);
      if(!from||!to)return '待定位';
      let routes=paths.get(from);if(!routes)paths.set(from,routes=new Map());
      if(!routes.has(to))routes.set(to,nav.search(from,to));
      const path=routes.get(to);
      if(!path.length&&from!==to)return '检查通路';
      for(let i=1;i<path.length;i++)cost+=path[i].distanceTo(path[i-1]);
      from=to
    }
    const seconds=ceil(cost/(4.5*G.drag))+8;
    return round(cost)+' m / '+seconds+' s'+(seconds>r.left?' · 超时风险':'')
  }
  const option=(id,title)=>btn('go-'+id,title+'　'+estimate(id),r.navigate===id);
  return '<p>暗流 · 可选行动</p><div class="routeList">'+(r.tide?.events.map((q,i)=>q.over?'':option('tide'+i,q.name)).join('')||'')+(r.pads[2]?option('extra','临时撤离点'):'')+option('goal','直取 → '+a.name)+
    option('resupply',(itinerary5('resupply')[0]===r.local?'补给 → ':'')+'合约 → '+(town[b.need.id]?'':b.need.name+' → ')+b.name)+
    (r.gold.open?'':option('valuable','合约 → 航单 → 常开口'))+btn('go-off','关闭引导')+
    '</div><p>'+G.kg.toFixed(1)+' / 40 kg　移速 '+round(100*G.drag)+'%　空格 '+G.bag.filter(o=>!o).length+
    (G.tier>=2?'　重装，建议放弃航单':'')+'　估时含接应 8 秒，不含搜索与战斗。'+
    (hasTask()?'已持任务物资，撤出兑现。':'留一格给任务物资。')+'</p>'
}
function raidGuide(){
  if(s.raid.lesson)return induction.guide();
  const r=s.raid,q=itinerary5(r.navigate)[0];
  town.target=null;
  if(q){
    const pos=q.pos.clone();if(q.floor!=null)pos.y=q.floor;
    town.target={pos,name:(q===r.local?'就近补给':q.name)+' '+deckName(pos.y)}
  }
  planGuide()
}
function raidTick(dt){
  if(s.raid.lesson)return;
  const r=s.raid;
  undertow.tick(dt);facilityTick(dt);
  r.scan=max(0,r.scan-dt);
  r.beacon=(r.beacon||0)-dt;
  if(r.beacon<=0&&!r.holding){
    const q=r.pads.find(q=>range(p.pos,q.pos)<15&&abs(p.pos.y-q.pos.y)<2);
    if(q&&q!==r.lastBeacon&&!echo.busy()){
      Sound.cue(q.need&&!town[q.need.id]?'empty':'confirmPad',pan(q.pos));r.lastBeacon=q
    }
    if(!q)r.lastBeacon=null;
    r.beacon=.4
  }
  if(!town.guideAt||town.revision!==navVersion){
    for(const e of enemies)if(radarContact(e))trackContact(e,true);
    raidGuide()
  }
  if(!town.jam&&!jammed(p.pos)&&r.reserve&&s.time>r.next&&enemies.length<11&&
      (r.gold.open||r.holding||enemies.some(e=>e.ai?.visible&&e.alert>.75))){
    r.next=s.time+22;
    const candidate=sectors.map(a=>new V(...a.entry)).filter(v=>range(v,p.pos)>19&&range(v,p.pos)<52&&
      r.pads.every(q=>range(q.pos,v)>10)&&!lineOfFire(p.eye,v.clone().add(new V(0,1.3,0))));
    if(candidate.length){
      const at=candidate[lootRoll('entry'+r.reserve)(candidate.length)];
      const e=postGuard(at);e.post=new V(...sectorAt(p.pos).entry);r.reserve--;
      radio('截获增援 · '+sectorAt(at).name);Sound.cue('alert',pan(at))
    }
  }
}
function reception(dt){
  if(s.driver||s.board)return false;
  const r=s.raid;
  const q=r.holding||r.pads.find(a=>range(a.pos,p.pos)<=3&&abs(a.pos.y-p.pos.y)<1.8);
  r.near=q;
  if(!q)return false;
  const why=padReason(q);
  if(r.holding&&why){
    Sound.stopRadio('exit');if(!echo.busy(false))Sound.say('cancel','exit',9);r.holding=null;r.progress=0;input.use=false;notice('接应取消 · '+why,2);Sound.cue('empty');return true
  }
  if(!r.holding&&input.use){
    input.use=false;
    if(why){if(q.need&&!town[q.need.id])Sound.say('blocked','exit',6);notice(why+(q.need&&!town[q.need.id]?' · M 改走 '+r.pads[0].name:''));return true}
    const quiet=!echo.busy();
    Sound.stopRadio('echo');Sound.stopRadio('exit');
    sortie.act('call');r.holding=q;r.progress=0;movementNoise(38);
    notice('接应已启动 · 坚守八秒',1.6);
    if(quiet)Sound.say('wait','exit',8)
  }
  if(r.holding){
    const prev=r.progress;r.progress+=dt;
    if((prev<6&&r.progress>=6||prev<7&&r.progress>=7)&&
        !echo.busy(false)&&!Sound.subtitle())
      Sound.cue('confirmPad',pan(q.pos))
  }
  p.interact=0;G.hold=p.supply=null;return true
}
function raidEndStep(dt){
  if(s.raid.lesson)return induction.tick(dt);
  const r=s.raid,prev=r.left;r.left-=dt;
  if(p.hp<=0)return settleRaid('阵亡');
  if(r.left<=1e-7)return settleRaid('超时');
  if(r.progress>=8-1e-7&&r.holding&&!padReason(r.holding))return settleRaid('撤离成功');
  const ready=!!town[r.pads[1].need.id];
  if(ready&&r.exitReady===false)Sound.say('open','exit',6);
  r.exitReady=ready;
  const acquired=!!hasTask();
  if(acquired&&!r.carriedTask)Sound.say('task','contract',6);
  if(!acquired&&r.carriedTask)Sound.stopRadio('contract');
  r.carriedTask=acquired;
  for(const n of [180,60,15])if(prev>n&&r.left<=n)announce('剩余'+(n===180?'三分钟':n+'秒'),n===180?'three':n===60?'minute':'soon','clock',n===15?8:4)
}
function settleRaid(reason){
  const r=s.raid;
  if(!r.receipt){
    const success=reason==='撤离成功';
    const whole=collectAssets(carried().filter(o=>!o.evidence&&!o.proof).map(o=>success&&o.sealed?{...o,sealed:false}:o));
    const kept=success?whole:collectAssets(G.safe);
    const bonus=success&&hasTask()?makeItem(contracts[r.contract][2]):null;
    const items=kept.items.slice();if(bonus)items.push(bonus);
    sortie.receipt(reason,{contract:!!bonus,haul:success?items.filter(o=>!o.task&&o!==bonus&&o.owner==='find').length:0});
    r.receipt={items,reason,stats:{old:kept.old,found:kept.found,bonus:bonus?def(bonus).value:0,loan:whole.loans,
      spent:max(0,(r.practice?estimate(r.load):manifest.data.flight.stake)-whole.old),lost:whole.old+whole.found-kept.old-kept.found,
      exit:success?r.holding.name:'未离场',elapsed:s.time,zone:sectorAt(p.pos).name}}
  }
  const {items,stats}=r.receipt;r.ends=true;
  Sound.reset();
  if(reason==='撤离成功')Sound.say('escape','exit',10);
  abilityKit.clear();
  if(r.practice){
    finishPanel('练习 · '+reason,'<p>库存、余额和成长不变，练习物资不带回。</p>'+btn('outfit','再练一次',true)+btn('menu','返回基地')+'<details class="uxReport"><summary>本局详情</summary>'+dossier.summary(s.freeze)+'<p>航次 '+r.seed+' · '+clockText(s.time)+' · '+stats.exit+' · 击败 '+s.kills+' 人</p><p>本次为训练副本，未扣除保费，物品和结果不写入正式资产。</p>'+cardsOf(items)+'</details>');return
  }
  const last=manifest.settle(r.id,items,reason,stats);
  if(!last)return finishPanel('写入失败 · 保留在途记录','<p>请释放浏览器空间，重试前勿刷新。</p>'+btn('retrySave','重试结算',true));
  announce(reason);
  finishPanel(reason,homeport.summary(manifest.data.book.reports[0])+silverline.report(manifest.data.book.reports[0])+watchroom.news(manifest.data.book.reports[0])+'<div class="balance">'+signed(last.total)+' <small>净变化</small></div>'+
    '<p>物资 '+signed(last.net)+' · 钱包 '+signed(last.walletChange)+'（保费 '+last.fee+'）'+(last.claims.length?' · 待返还 '+last.claims.length+' 件':'')+'</p>'+
    btn('outfit','重新整备',!s.run.chapter||s.freeze.excluded)+btn('menu','返回基地')+btn('receive','入库 · 去仓库')+
    '<details class="uxReport"><summary>账单与战报</summary>'+dossier.summary(manifest.data.book.reports[0])+
    rows([['物资变化',signed(last.net)],['钱包变化（含保费）',signed(last.walletChange)],['实扣保费 / 待返还',last.fee+' / '+last.claims.length],['航次种子',r.seed],['起始 → 结算总资产',last.before+' → '+last.after],['旧装备 / 新战利品',last.old+' / '+last.found],['行动奖励 / 箱内已计',last.bonus+' / '+last.safe],
      ['原装消耗、折损或丢弃 / 结局遗失',last.spent+' / '+last.lost],['借用收回（不计入）',last.loan],
      [last.zone+' · '+clockText(s.time),last.exit],['伤害 / 淘汰',s.damage+' / '+s.kills],['拾取 / 丢下（件，弹按发）',G.counts.inUnits+' / '+G.counts.outUnits]])+
    '<p>'+escapeText(manifest.status())+'</p>'+cardsOf(items)+'</details>')
}
const padModels=[];
function drawPads(){
  for(const q of s.raid.pads){
    let g=padModels[q.i];
    if(!g){
      g=padModels[q.i]=new T.Group();scene.add(g);g.position.copy(q.pos);
      const light=new T.MeshBasicMaterial({side:T.DoubleSide}),ring=new T.Mesh(new T.RingGeometry(2.88,3,64),light);
      ring.rotation.x=-PI/2;ring.position.y=.05;g.add(ring);g.userData.light=light;
      const steelMat=new T.MeshStandardMaterial({color:0x234458,metalness:.65});
      g.userData.posts=[];
      for(let i=0;i<8;i++){
        const a=i*PI/4;
        for(const j of [0,1]){
          const m=new T.Mesh(new T.CylinderGeometry(.08,.11,j?.33:.44,8),j?light:steelMat);
          m.position.set(3*sin(a),j?.6:.22,3*cos(a));g.add(m);
          if(j){m.material=light.clone();g.userData.posts.push(m.material)}
        }
      }
      const label=canvasMap(512,120,a=>{a.fillStyle='#03161e';a.fillRect(0,0,512,120);a.fillStyle='#e1ffff';a.font='bold 58px sans-serif';a.textAlign='center';a.fillText(q.name,256,82)});
      const tag=new T.Sprite(new T.SpriteMaterial({map:label}));tag.position.set(0,2.75,0);g.add(tag);g.userData.tag=tag;
      const beam=new T.Mesh(new T.CylinderGeometry(2.94,2.94,1,48,1,true),new T.MeshBasicMaterial({transparent:true,opacity:.09,side:T.DoubleSide,depthWrite:false}));
      g.add(beam);g.userData.beam=beam
    }
    g.visible=true;
    const d=p.eye.distanceTo(q.pos),size=min(4,d*.38)*(1-p.aim*.7);
    g.userData.tag.scale.set(size,size*.235,1);
    g.userData.tag.visible=d>1.6;
    const active=s.raid.holding===q,open=!q.need||town[q.need.id],{light,beam}=g.userData;
    light.color.set(!open?0xff8330:active?0x4adcca:0x17ffbd);
    const step=floor(s.raid.progress);
    g.userData.posts.forEach((lamp,i)=>{
      if(active)lamp.color.set(i<step?0x7ffff0:i===step?0xffc070:0x305264);
      else lamp.color.copy(light.color)
    });
    beam.material.color.copy(light.color);beam.scale.y=active?2.8:.58;beam.position.y=beam.scale.y/2
  }
}
function modeHUD(ui){
  if(s.raid?.lesson)return induction.hud(ui);
  if(s.team)return teamHUD(ui);
  if(s.lab?.yard)return;
  if(s.lab)return labHUD(ui);
  const {c,b,head,vertical,w,box,text}=ui,r=s.raid,[a,d]=r.pads;
  const up=vertical?head+12:head,size=vertical?112:150;
  box(c-size,up,size*2,54,'#061722e6');
  text((r.practice?'练习   ':'撤离   ')+clockText(r.left)+'   '+a.name,c,up+15,17,r.left<60?'#ff8356':'#66ffdb','center',true);
  if(!ui.mob||!s.mission?.chapter)text(contracts[r.contract][0]+'  '+(hasTask()?'1/1 带出':('0/1 '+deckName(r.goal.pos.y))),c,up+38,14,'#fff','center',true);
  if(ui.mob){
    box(c-size,up+54,size*2,23,'#061722e6');
    text(d.name+' · '+(town[d.need.id]?'已解锁':d.need.name),c,up+65,14,'#ffe5a6','center',true)
  }else if(!vertical)text(d.name+'  /  '+(town[d.need.id]?'已解锁':d.need.name)+'    M 地图',w-94,head+23,16,'#ffe5a6','right',true,true);
  if(r.near&&range(p.pos,r.near.pos)<=3){
    const line=r.holding?'接应中  '+(ceil(max(0,8-r.progress)*10)/10).toFixed(1)+' s  ·  站立或蹲下':(padReason(r.near)+(r.near.need&&!town[r.near.need.id]?' / 可走 '+a.name:''))||(ui.mob?'点接应撤离 · 8 秒':'F  /  接应撤离  ·  8 秒');
    box(c-129,b-139,258,37,'#041823ee');text(line,c,b-120,16,'#76ffdc','center',true);
    if(r.holding)echo.segments(ui,c-128,b-103,259,r.progress/8,8,r.progress<6?'#53efbf':'#ffcc81')
  }
}
