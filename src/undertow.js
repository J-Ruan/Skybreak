// Optional objectives use their own random stream. Nothing is rolled during rendering.
const relics=[
 ['失联机长的机械表','秒针停在 04:12，呼号比航管日志早了十二秒。'],
 ['第十九床的旧照片','病床上坐着副驾驶。他手里的报纸印着失联后的日期。'],
 ['封港前的晚报','当天的停电通告只列出三座塔台，遗漏了备用电台。'],
 ['云港纪念金币','背面的浮雕保留着已经拆除的第四条跑道。'],
 ['旧城区钥匙','齿纹里还有盐晶。门牌号指向港务医院的地下配电室。'],
 ['损坏的飞行记录器','最后一句录音只有四个字。「别开航灯。」'],
 ['绝版涂装设计图','金色条纹间藏着一段频率，正是当晚接应队的频道。']
];
relics.forEach(([name],i)=>defineItem('relic'+i,name,'trade',.28,2700+320*i,3,1));
const undertow=(()=>{
  const names=['失联运输车','紧急空投','区域停电','临时封锁','救援信号','敌方运输队','雷暴升级','临时撤离点'];
  const tasks=['核查货单','拆封空投','恢复供电','升起路障','接通救援','截停押运长','校准避雷器','启动接应台'];
  function clear(){
    const t=s.raid?.tide;if(!t)return;
    for(const q of t.events){
      if(q.block){portIndex.remove(q.block);navVersion++}
      q.root.removeFromParent();q.root.traverse(v=>{v.geometry?.dispose();v.material?.dispose()})
    }
    s.raid.tide=null
  }
  function model(q){
    const root=q.root=new T.Group();scene.add(root);root.position.copy(q.pos);
    function part(x,y,z,w,h,d,color,lit=false){
      const mat=lit?new T.MeshBasicMaterial({color}):new T.MeshStandardMaterial({color,roughness:.62,metalness:.36});
      const piece=new T.Mesh(new T.BoxGeometry(w,h,d),mat);
      piece.position.set(x,y,z);root.add(piece);return piece
    }
    const metal=0x24333e,signal=0xffab38;
    if(q.id===2){
      const light=new T.PointLight(0xff3714,12,9);light.position.y=2.5;root.add(light)
    }
    if(q.id===3){
      part(0,.41,0,4,.82,.6,metal);
      for(let j=-3;j<=3;j++)part(j*.55,.57,0,.24,.4,.63,signal,true).rotation.z=-.48;
      q.block={x:q.pos.x,z:q.pos.z,w:2,d:.3,lo:q.pos.y,h:q.pos.y+.82,material:'metal'};
      portIndex.put(q.block);navVersion++
    }else if(!q.id){
      part(0,.85,0,1.9,.55,3.8,metal);part(0,1.51,-1.2,1.84,1.1,1.32,0x59665a);
      part(0,1.68,-1.24,1.88,.49,1.32,0x14222e);
      part(0,1.53,.67,1.78,.84,2.33,0x736344);
      for(const a of [-1,1])for(const b of [-1,1]){
        part(a*.86,.47,b*1.25,.38,.84,.82,0x141b20);part(a*.59,1,b*1.91,.41,.14,.04,b<0?0xffda91:0xff4c2b,true)
      }
    }else{
      part(0,.38,0,1.1,.75,.81,q.id===4?0xf4ebe1:metal);
      for(const a of [-1,1])part(a*.36,.4,0,.09,.81,.85,signal);
      if(q.id===4){part(0,.38,0,.16,.51,.83,0xdb2f27);part(0,.38,0,.5,.16,.83,0xdb2f27)}
      else part(0,.38,0,.48,.2,.83,0x1a806f);
      part(.46,1.13,0,.045,.91,.045,metal)
    }
    q.lamp=part(0,2.36,0,.27,.27,.27,signal,true);q.lamp.rotation.z=PI/4;
  }
  function begin(){
    const r=s.raid,roll=lootRoll('undertow-'+r.contract),t=r.tide={events:[],rivals:[],timer:0,done:0,escaped:0};
    const first=manifest.data.harbor?.radio??-1;
    const a=first>=0?first:roll(8),b=(a+1+roll(7))%8;
    const targets=sites.filter(x=>x.id?.startsWith('D')&&x.floor===0&&range(x.pos,p.pos)>18&&r.pads.every(v=>range(v.pos,x.pos)>10));
    for(const id of [a,b]){
      if(!targets.length)break;
      const bin=targets.splice(roll(targets.length),1)[0],pos=clearSpot(bin.pos.clone().add(new V(2,0,1)));
      const q={id,pos,name:names[id],action:tasks[id],relic:roll(7),air:id===1,over:false};
      t.events.push(q);model(q);
      if(q.air)q.root.position.y+=28;
      if(id===5){
        q.carrier=postGuard(pos,'h');q.carrier.convoy=q;q.carrier.post=r.gold.pos.clone();
        postGuard(pos.clone().add(new V(-2,0,0)),'r').post=q.carrier.post
      }
    }
    for(let j=0;j<(s.level===0?1:2)&&targets.length;j++){
      const spot=targets.splice(roll(targets.length),1)[0];
      const e=postGuard(spot.pos,'r');
      e.raider={name:['渡鸦','北辰'][j],bag:[],wait:0,target:j?r.gold:spot};
      e.post=spot.pos.clone();t.rivals.push(e)
    }
  }
  function retireNPC(e){
    const i=enemies.indexOf(e);if(i<0)return;
    enemies.splice(i,1);retire(e)
  }
  function decide(e,t){
    if(!enemies.includes(e))return;
    const u=e.raider;
    if(!u.exfil&&(u.bag.length>=3||e.hp<e.max*.46||s.time>145)){
      u.exfil=true;u.target=s.raid.pads[0]
    }
    const v=u.target;
    if(v&&range(e.pos,v.pos)<2.85&&abs(e.base-(v.floor??v.pos.y))<1.6){
      if(u.exfil){if(++u.wait>=12){retireNPC(e);t.escaped++}return}
      const loot=v.items?.filter(o=>!o.task&&!o.evidence&&!o.proof&&o.owner!=='loan').sort((a,b)=>itemCost(b,'value')-itemCost(a,'value'))[0];
      if(loot&&!v.starter&&!v.openedByPlayer&&G.focus!==v){
        v.items.splice(v.items.indexOf(loot),1);u.bag.push(loot)
      }
      u.target=null
    }
    if(!u.target){
      const pool=sites.filter(b=>b.type&&b.items?.length&&!b.starter&&!b.open&&!b.items.some(o=>o.task||o.evidence||o.proof)&&b!==v);
      u.target=pool.sort((a,b)=>range(a.pos,e.pos)-range(b.pos,e.pos))[0]||s.raid.pads[0];
      if(!pool.length)u.exfil=true
    }
    e.post=u.target.pos.clone();e.post.y=u.target.floor??e.post.y;
    if(e.ai){e.ai.orders=e.post;e.ai.ordersEnd=e.age+1}
    const guard=enemies.find(g=>g!==e&&!g.raider&&!g.elite&&!g.convoy&&g.type===4&&range(g.pos,e.pos)<17&&clearLine(e.pos,g.pos));
    if(!guard||e.ai?.visible||e.reload||s.time<(u.next||0))return;
    u.next=s.time+1.3;e.facing=atan2(guard.pos.x-e.pos.x,guard.pos.z-e.pos.z);
    Sound.spot('rival',e.pos,'report2-0',.6,1,null,70);
    guard.hp-=19;guard.flash=.12;e.hp-=7;e.flash=.1;
    if(guard.hp<=0){leaveItems([makeItem('metal')],guard.pos,'交火遗物');retireNPC(guard)}
    if(e.hp<=0){leaveItems(u.bag.splice(0).concat(makeItem('aid')),e.pos,'竞争者背包');retireNPC(e)}
  }
  function tick(dt){
    const r=s.raid,t=r.tide;if(!t)return;
    if((t.timer-=dt)<=0){t.timer=.44;for(const e of t.rivals)decide(e,t)}
    for(const q of t.events){
      if(q.over)continue;
      if(q.air){q.root.position.y=q.pos.y+max(0,28-s.time*1.4);q.air=s.time<20}
      if(q.carrier){
        q.pos.copy(q.carrier.pos);q.pos.y=q.carrier.base;q.root.position.copy(q.pos);
        if(!enemies.includes(q.carrier)){q.carrier=null;q.action='回收运输箱';q.root.visible=true}
        else q.root.visible=false
      }
      q.lamp.rotation.y+=dt*2;
      q.lamp.position.y=2.34+.11*sin(s.time*3);
      if(q.id===6&&!q.storm&&s.time>36&&s.climate){q.storm=true;s.climate.ids=[7];s.climate.index=-1;notice('雷暴升级 · 远距能见度降低')}
    }
  }
  function interact(dt){
    const r=s.raid,t=r.tide;if(!t)return false;
    const q=t.near=t.events.find(q=>!q.over&&!q.air&&!q.carrier&&abs(q.pos.y-p.pos.y)<1.3&&range(q.pos,p.pos)<2.7&&lineOfFire(p.eye,q.pos.clone().add(new V(0,1.25,0))));
    if(!q||!input.use||!canEdit()||input.fire){if(t.hold)p.interact=0;t.hold=null;return false}
    if(t.hold!==q){t.hold=q;p.interact=0;G.hold=null;p.supply=null}
    if((p.interact+=dt/1.4)<1)return true;
    p.interact=0;t.hold=null;input.use=false;t.near=null;q.over=true;t.done++;q.root.visible=false;
    if(q.block){portIndex.remove(q.block);q.block=null;navVersion++}
    if(q.id===6&&s.climate){s.climate.ids=[1];s.climate.index=-1}
    if(q.id===7){
      const spare=reservedSites.exfil.findIndex((v,i)=>!r.pads.some(z=>z.i===i));
      const pad={pos:new V(...reservedSites.exfil[spare]),i:spare,name:'临时撤离点'};
      r.pads.push(pad);r.navigate='extra';notice('临时撤离点已开通')
    }else{
      leaveItems([makeItem('relic'+q.relic),makeItem(q.id===4?'aid':'chip')],q.pos,q.name+' · 回收箱');
      notice(q.name+'完成 · 搜索回收箱');
      if(r.navigate.startsWith('tide'))r.navigate='normal'
    }
    raidGuide();return true
  }
  return {names,begin,tick,clear,interact}
})();
