// Separate collision set and scene for the port proofing bay. Reused across visits.
let labWorld;
const lanes=['人体靶','横移靶','弹出靶','防具靶','机械核心','双重靶'],distances=[5,10,25,50,100];
function makeBay(){
  const sc=new T.Scene(),boxes=[],cube=new T.BoxGeometry(),blocks=[];
  // Share the harbor sky and its filtered environment, not the city geometry.
  sc.environment=harborScene.environment;
  const sky=harborScene.children.find(o=>o.renderOrder===5&&o.material?.uniforms?.pano);
  if(sky){
    const backdrop=new T.Mesh(sky.geometry,sky.material);
    backdrop.renderOrder=sky.renderOrder;
    sc.add(backdrop)
  }
  sc.background=new T.Color(0xfac28d);sc.fog=new T.FogExp2(0x91a6ba,.005);
  sc.add(new T.HemisphereLight(0xfff5e9,0x91b9e2,2.1));
  const key=new T.DirectionalLight(0xffd7ac,3.1);key.position.set(-8,9,5);sc.add(key);
  function panel(x,y,z,w,h,d,color,solid=false){
    blocks.push([x,y,z,w,h,d,color]);
    if(solid)boxes.push({x,lo:y-h/2,h:y+h/2,z,w:w/2,d:d/2,floor:y<0,material:'steel'})
  }
  function sign(x,y,z,txt,w,h){
    const map=canvasMap(512,128,a=>{
      a.fillStyle='#0c2638';a.fillRect(0,0,512,128);a.fillStyle='#ff8838';a.fillRect(0,0,14,128);
      a.fillStyle='#efffff';a.font='bold 78px sans-serif';a.textAlign='center';a.fillText(txt,256,94)
    });
    const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}));m.position.set(x,y,z);sc.add(m)
  }
  panel(0,-.18,-43,26,.36,120,0x535e66,true);
  const strokes=[];
  const deck=canvasMap(512,2048,a=>{
    a.fillStyle='#485360';a.fillRect(0,0,512,2048);
    a.globalAlpha=.25;
    for(let z=0;z<2048;z+=512)a.drawImage($('#grit'),0,z,512,512);
    a.globalAlpha=.8;
    for(let i=0;i<2048;i+=205){
      a.fillStyle='#17253391';a.beginPath();a.moveTo(0,i);a.lineTo(512,i+62);a.lineTo(512,i+84);a.lineTo(0,i+22);a.fill();
      for(let x=38;x<500;x+=42){a.fillStyle='#152030';a.fillRect(x,i,3,4)}
    }
    const shadow=a.createLinearGradient(0,0,512,0);
    for(const [pos,c] of [[0,'#040a12'],[.33,'#14203540'],[.68,'#e5a96845'],[1,'#061020']])shadow.addColorStop(pos,c);
    a.fillStyle=shadow;a.fillRect(0,0,512,2048)
  });
  // Mipmapped foot wear and recessed guide lamps in the return gutters.
  deck.anisotropy=low?2:8;
  for(const k of [-1,1])for(let z=-96;z<12;z+=5){
    panel(6.59*k,.021,z,.14,.032,1.74,0xeeb460);
    panel(6.59*k,.021,z+1.6,.14,.032,.81,0x55aaaf)
  }
  const ground=new T.Mesh(new T.PlaneGeometry(18,114),new T.MeshStandardMaterial({map:deck,metalness:.58,roughness:.43}));
  ground.position.set(0,.003,-42);ground.rotation.x=-PI/2;sc.add(ground);
  for(let i=0;i<23;i++)for(const k of [-1,1]){
    const z=12-i*5;
    panel(k*7,.032,z,.56,.04,4.94,0x203040);
    for(let j=0;j<12;j++)panel(k*7,.066,z+j*.4-2.23,.53,.025,.048,steel);
    for(let j=0;j<6;j++)panel(k*8.74,2.4,z+j*.8-2,.19,3.29,.062,0x253745);
    panel(k*8.45,1,z,.18,.1,4.97,fire);
    if(i%2)panel(k*8.06,4.52,z,.6,.11,2.5,0xffc391)
  }
  panel(0,4,-99,25,9,.9,0x394757,true);
  panel(0,2,15,25,5,.3,slate,true);
  sign(0,6,-98.45,'黑 潮   /   05',11,2.4);
  for(let i=0;i<30;i++){
    const z=14-i*4;
    strokes.push([0,.006,z,24,.048,slate]);
    for(const k of [-1,1]){
      panel(k*9,2.65,z,.38,5.3,4,i%2?0x3e5c65:0x4e6671,true);
      panel(k*8.73,2.5,z,.24,5,.29,slate);
      panel(k*8.54,3.96,z,.09,.18,3.55,teal);
      panel(k*8.6,.41,z,.38,.75,3.93,0x25384c);
      strokes.push([k*5,.008,z,.095,3.82,0xffaa22]);
      strokes.push([k*2.8,.008,z,.04,3.9,0xb5bdba]);
      if(i%3===0){
        panel(k*8.66,6.4,z,.29,5,.29,steel);
        panel(k*8.1,6.2,z,1.25,.13,.16,steel);
        panel(k*7.63,6.1,z,.58,.13,.41,0xffedac);
        panel(k*(12+i%7),3,z-4,5,8+sin(i)*6,5,0x384b57)
      }
    }
    if(i%3===0){
      panel(0,5.15,z,18,.25,.32,slate);
      panel(0,5,z,6,.08,.29,0xf7ddac)
    }
  }
  for(let i=0;i<54;i++)strokes.push([i*.32-8.5,.01,10,.19,.48,i%2?yellow:slate]);
  for(const d of distances){
    const z=10-d;
    for(const k of [-1,1]){
      panel(k*5,1.5,z,.12,3,.16,steel);
      sign(k*5,2.6,z+.15,d+' M',2.7,.75)
    }
    strokes.push([0,.009,z,10,.11,0xff8d28])
  }
  for(let i=-4;i<=4;i++)strokes.push([i*2,.007,-42,.03,106,0x35444b]);
  sc.add(roadPaint("bay-lines",strokes));
  const batch=new T.InstancedMesh(cube,new T.MeshStandardMaterial({roughness:.76}),blocks.length);
  blocks.forEach(([x,y,z,w,h,d,tint],i)=>{
    batch.setMatrixAt(i,new T.Matrix4().makeScale(w,h,d).setPosition(x,y,z));batch.setColorAt(i,new T.Color(tint))
  });sc.add(batch);
  // Long aisles: most of the fixed gutter lights and roof beams are
  // outside the optic. Compact only whole instances strictly outside the
  // frustum. Keep the original transforms, colours, draw order and colliders.
  batch.computeBoundingSphere();
  const transforms=batch.instanceMatrix.array.slice(),tints=batch.instanceColor.array.slice();
  const order=blocks.map((_,i)=>i),vp=new T.Matrix4(),volume=new T.Frustum();
  const bounds=blocks.map(([x,y,z,w,h,d])=>new T.Box3(
    new V(x-w*.5,y-h*.5,z-d*.5),new V(x+w*.5,y+h*.5,z+d*.5)).expandByScalar(.05));
  batch.instanceMatrix.setUsage(T.DynamicDrawUsage);
  batch.instanceColor.setUsage(T.DynamicDrawUsage);
  function fit(cam){
    volume.setFromProjectionMatrix(vp.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
    let count=0,lo=bounds.length,hi=0;
    for(let i=0;i<bounds.length;i++){
      if(!volume.intersectsBox(bounds[i]))continue;
      if(order[count]!==i){
        order[count]=i;
        for(let k=0;k<16;k++)batch.instanceMatrix.array[count*16+k]=transforms[i*16+k];
        for(let k=0;k<3;k++)batch.instanceColor.array[count*3+k]=tints[i*3+k];
        lo=min(lo,count);hi=count+1
      }
      count++
    }
    batch.count=count;
    dirtyStream(batch.instanceMatrix,lo*16,hi*16);
    dirtyStream(batch.instanceColor,lo*3,hi*3)
  }
  const screen=new T.Mesh(cube,new T.MeshStandardMaterial());sc.add(screen);
  const barrier={x:0,z:6,w:1.25,d:.1,lo:0,h:2.2,off:true};boxes.push(barrier);
  const targets=[];
  for(let i=0;i<2;i++){
    const group=new T.Group();sc.add(group);
    function part(x,y,z,w,h,d,tint){
      const m=new T.Mesh(cube,new T.MeshStandardMaterial({color:tint}));m.scale.set(w,h,d);m.position.set(x,y,z);group.add(m);return m
    }
    const silhouette=new T.Mesh(new T.PlaneGeometry(1.7,.8),new T.MeshBasicMaterial({map:glyph,transparent:true,opacity:.85,color:0x07131b,depthWrite:false}));
    silhouette.rotation.x=-PI/2;silhouette.position.y=.06;group.add(silhouette);
    const paint=i?0xfead35:0xf66332;
    part(0,1.23,0,.53,.63,.28,ice);part(0,1.74,0,.36,.36,.32,slate);part(0,1.77,.18,.27,.1,.04,paint);
    part(0,1.25,.16,.31,.4,.05,paint);part(0,1.29,.2,.12,.13,.02,slate);
    for(const k of [-1,1]){
      part(k*.31,1.23,0,.15,.53,.22,steel);part(k*.14,.52,0,.22,.87,.21,slate);
      part(k*.14,.49,.13,.17,.1,.06,yellow)
    }
    part(0,.07,0,1,.12,.65,steel);
    const core=new T.Group();sc.add(core);
    const shell=new T.Mesh(new T.IcosahedronGeometry(.72,1),new T.MeshStandardMaterial({color:steel,flatShading:true}));core.add(shell);
    const center=new T.Mesh(new T.SphereGeometry(.24),new T.MeshBasicMaterial({color:0xff5723}));center.position.z=.65;core.add(center);
    const kit=part(0,1.26,.17,.57,.58,.13,0x194758);
    const helmet=part(0,1.91,0,.44,.17,.41,0x194758);
    const plate=part(0,1.26,.25,.39,.41,.08,steel);
    targets.push({group,core,kit,helmet,plate})
  }
  return {scene:sc,boxes,barrier,screen,targets,fit,impacts:makeImpacts(sc)}
}
function labContext(opts){
  return {...opts,id:opts.id??primaryGun(),cfg:{...(opts.cfg||bench.read(opts.id??primaryGun()))},
    drill:0,type:0,distance:10,helmet:1,vest:1,plate:0,cover:0,noAssist:false,infinite:false,samples:[],slot:'sight'}
}
function beginLab(){
  labWorld||=makeBay();scene=labWorld.scene;impacts=labWorld.impacts;
  s.lab.original={id:s.lab.id,cfg:{...s.lab.cfg}};resetLab();notice(touch()?'试射线 · 点试装，暂停看报告':'试射线　/　B 试装　Tab 报告')
}
function resetLab(){
  abilityKit.init();
  clearFeedback();const l=s.lab;if(!l.training)p.hp=100;
  resetInput();flights.length=0;numbers.length=0;enemies.length=0;impacts.clear();
  for(const f of effects)recycle(f.mesh);effects.length=0;
  const cfg=bench.clean(l.id,l.cfg);l.cfg=cfg;
  G.slots={main:makeItem('w'+l.id,1,cfg),second:null,side:null,head:null,body:null,plate:null};G.bag.fill(null);
  G.active='main';refreshGear();activeGun().rounds=G.stats.mag;refreshGear();initLoadout();movementInit();resetAmmo();
  p.pos.set(0,0,10);p.eye.set(0,1.72,10);p.vel.set(0,0,0);
  Object.assign(p,{heat:0,chain:0,burst:0,finger:0,shot:false,cycle:0,returnYaw:0,land:0,move:0,turn:0,lift:0,yaw:0,pitch:-Math.atan(.44/l.distance),aim:0,delay:0,reload:0,swap:0,kick:0,zoom:false,ground:true,returnPitch:0});
  Object.assign(l,{start:s.time,shots:0,hits:0,effective:0,absorbed:0,contacts:0,pellets:0,total:0,parts:{},marks:[],groups:new Map(),last:null,ready:0,missed:0,tagged:false,
    exposed:0,next:s.time+.8,first:null,reaction:null,ttk:null,reload:0,loading:null,finished:false});
  s.bullets=s.hits=s.damage=s.tags=s.marker=s.penTime=0;
  const {screen,barrier}=labWorld;
  barrier.z=10-l.distance*.52;barrier.off=!l.cover;barrier.material=l.cover===1?'wood':'steel';
  screen.position.set(0,1.1,barrier.z);screen.scale.set(2.5,2.2,.2);screen.visible=!!l.cover;screen.material.color.set(l.cover===1?0x9d5c32:steel);
  for(const [i,{group,core}] of labWorld.targets.entries()){
    group.visible=core.visible=false;
    if(i&&l.type!==5)continue;
    const robot=l.type===4;
    const e={dummy:true,model:robot?core:group,type:robot?0:4,r:.8,base:0,pos:new V(0,1.22,10-l.distance-i*3),max:100,hp:100,gear:{}};
    resetDummy(e);e.hidden=l.type===2;e.model.visible=!e.hidden;enemies.push(e);placeDummy(e)
  }
}
function resetDummy(e){
  const l=s.lab;
  const art=labWorld.targets[enemies.indexOf(e)===1?1:0];
  art.kit.visible=l.type===3&&!!l.vest;art.helmet.visible=l.type===3&&!!l.helmet;art.plate.visible=l.type===3&&!!l.plate;
  e.hp=100;e.gear={};e.first=null;
  if(l.type===3){
    if(l.helmet)e.gear.head=makeItem('h'+l.helmet);
    if(l.vest)e.gear.body=makeItem('v'+l.vest);
    if(l.plate)e.gear.plate=makeItem('plate')
  }
}
function placeDummy(e){e.model.position.set(e.pos.x,e.type===4?0:1.22,e.pos.z)}
function labTick(dt){
  const l=s.lab,e=enemies[0];
  if(l.finished)return;
  if(l.drill&&s.time-l.start>=30){l.finished=true;notice('练习结束 · Tab 查看报告',6);flights.length=0;return}
  if(p.reload&&l.loading==null)l.loading=s.time-dt;
  if(!p.reload)l.loading=null;
  if(l.infinite&&!p.reload)activeGun().rounds=wield().mag;
  if(l.type===1){e.pos.x=sin((s.time-l.start)*1.25)*3.7;placeDummy(e)}
  if(l.type===2&&s.time>=l.next){
    if(!e.hidden&&!l.tagged)l.missed++;
    e.hidden=!e.hidden;e.model.visible=!e.hidden;
    if(!e.hidden){resetDummy(e);e.pos.x=random()*7-3.5;placeDummy(e);l.tagged=false;l.exposed=s.time}
    l.next=s.time+(e.hidden?.48+random()*.9:1.65)
  }
  for(const q of enemies)if(q.hp<=0&&s.time>=q.up){resetDummy(q);if(l.type!==2){q.hidden=false;q.model.visible=true}}
}
function labShot(shot,out){
  const l=s.lab;if(l.finished)return;
  l.shots++;l.first??=s.time;
  // Capture the firing state, not the player's later position when the round arrives.
  const movement=!p.ground?'空中':p.move>.1||hypot(p.vel.x,p.vel.z)>.15?'移动':'停稳';
  const key=movement+' · '+(p.aim>=.95?'开镜':p.aim>.1?'过渡':'腰射')+
    (shot.mode===13?' · '+dialRPM(wield())+' RPM':'')+(l.noAssist||!pref.assist?'':' · 辅助开');
  if(!l.groups.has(key))l.groups.set(key,{key,shots:0,hits:0,effective:0,absorbed:0,contacts:0,points:[],first:[],pellets:0});
  const batch=shot.batch=l.groups.get(key);
  shot.ordinal=++batch.shots;
  for(const target of enemies)if(!target.hidden)target.first??=s.time;
  shot.muzzle=out.clone();shot.stamp=s.time;
  if(l.exposed&&l.reaction==null&&!enemies[0].hidden)l.reaction=round((s.time-l.exposed)*1000)
}
function labWall(f,hit,end){
  if(hit.kind==='steel'&&f.tracer)Sound.cue('ricochet',pan(end))
}
function labHit(f,hit,end,power){
  const l=s.lab,e=hit.target,zone=bodyRegion(hit,end),shot=f.shot;
  if(l.finished||e.hidden)return false;
  const player=l.type===3;
  const raw=round(power*hit.mul*(hit.zone==='head'?(shot.mode===10?2.52:1.86):hit.zone==='core'?1.86:1));
  const result=player?armorDamage(e.gear,power,zone):{raw,damage:raw,absorbed:0};
  const loss=min(e.hp,result.damage);e.hp-=loss;
  // One trigger discharge can send several projectiles through multiple targets.
  const batch=shot.batch,xy=[end.x-e.pos.x,end.y-e.pos.y];
  if(!shot.hit){shot.hit=true;l.hits++;batch.hits++;s.hits++}
  if(!f.touched){f.touched=true;l.pellets++;batch.pellets++}
  if(loss&&!shot.scored){
    shot.scored=true;l.effective++;batch.effective++;
    if(shot.absorbed){l.absorbed--;batch.absorbed--}
  }else if(result.absorbed&&!shot.scored&&!shot.absorbed){
    shot.absorbed=true;l.absorbed++;batch.absorbed++
  }
  if(shot.ordinal===1)batch.first.push(xy);
  batch.contacts++;batch.points.push(xy);
  if(batch.points.length>80)batch.points.shift();
  l.tagged=true;l.contacts++;l.total+=loss;l.parts[zone]=(l.parts[zone]||0)+1;
  if(f.power<1)s.penTime=.42;
  e.first??=shot.stamp;
  if(!e.hp){
    l.ttk=round((s.time-e.first)*1000);e.hidden=true;e.model.visible=false;e.up=s.time+.72
  }
  if(player){
    const art=labWorld.targets[0];art.kit.visible=!!e.gear.body?.hp;art.helmet.visible=!!e.gear.head?.hp;art.plate.visible=!!e.gear.plate?.hp
  }
  l.last={...result,zone,loss,distance:shot.muzzle.distanceTo(end),hp:e.hp,
    armor:['head','body','plate'].map(k=>e.gear[k]?.hp||0).join('/')};
  l.marks.push(xy);if(l.marks.length>160)l.marks.shift();
  acknowledge(shot,e,loss,['头部','核心'].includes(zone),!e.hp,result,f.power<1,zone);
  const number=pointText(end,loss,'#fff');if(!loss)number.text='';
  impacts.hit(end,new V(0,0,1),result.absorbed?'armor':e.type===4?'cloth':'steel',.6,false);
  if(!shot.labCue||!e.hp||result.broken){
    Sound.cue(!e.hp?'kill':result.broken?'crack':s.crit?'critical':result.absorbed?'ricochet':'hit',pan(end));
    shot.labCue=true
  }
  return l.type===5&&e===enemies[0]&&guns[shot.mode].scope
}
// Only unconfirmed shots in flight are pending. An already observed contact is a hit.
function labCounts(q){
  const pending=new Set();let firstFlying=false;
  for(const {shot} of flights)if(shot.batch&&(q===s.lab||shot.batch===q)){
    if(!shot.hit)pending.add(shot);
    if(shot.ordinal===1)firstFlying=true
  }
  const settled=q.shots-pending.size;
  return {effective:q.effective,absorbed:q.absorbed,contacts:q.contacts,firstFlying,
    pending:pending.size,misses:settled-q.hits,rate:settled?round(q.hits*100/settled)+'%':'—'}
}
function labRecord(){
  const l=s.lab;
  const armor=l.type===3?' 盔/衣/板 '+[l.helmet,l.vest,l.plate].join('/'):'';
  const conditions=lanes[l.type]+armor+' · '+['无遮挡','薄木板','钢板'][l.cover];
  return {conditions,groups:Array.from(l.groups.values(),q=>({...q,...labCounts(q),first:q.first.slice(),points:q.points.slice()})),name:guns[l.id].name+' · '+(Object.values(l.cfg).map(k=>parts[k].name).join(' / ')||'原厂'),mag:wield().mag,
    distance:l.distance,shots:l.shots,hits:l.hits,...labCounts(l),pellets:l.pellets,avg:(l.total/max(1,l.hits)).toFixed(1),
    ttk:l.ttk==null?'未击倒':l.ttk+' ms',reload:l.reload?l.reload+' s':'待换弹',marks:l.marks.slice(),zones:Object.entries(l.parts).map(([k,n])=>k+' '+n).join('　')}
}
function groupingCard(q){
  const n=q.first.length;
  const mean=i=>q.first.reduce((sum,v)=>sum+v[i],0)/n;
  const delta=n?(hypot(mean(0),mean(1))*100).toFixed(1)+' cm':q.firstFlying?'在途':'未命中';
  const color=q.key.startsWith('停稳')?'#61ece0':'#ffb164';
  const points=q.points.map(([x,y])=>'<circle cx="'+(60+50*x)+'" cy="'+(60-50*y)+'" r="2.8" fill="'+color+'"/>').join('');
  return '<div class="comparison"><svg viewBox="0 0 120 120" aria-label="靶心半径一米">'+
    '<path d="M0 60H120M60 0V120" stroke="#416377"/><circle cx="60" cy="60" r="50" fill="none" stroke="#547282"/>'+
    '<circle cx="60" cy="60" r="25" fill="none" stroke="#547282"/>'+points+'</svg>'+
    '<div><b style="color:'+color+'">'+q.key+'</b><br>开火 '+q.shots+' 发　接触 '+q.hits+' 发　脱靶 '+q.misses+' 发'+
    (q.pending?'　在途 '+q.pending+' 发':'')+'<br>有效 '+q.effective+' 发　完全吸收 '+q.absorbed+' 发<br>首发偏移 '+delta+'　'+q.pellets+' 丸 / '+q.contacts+' 点</div></div>'
}
function sampleCard(v){
  return '<h4>'+v.conditions+'</h4><div class="sample"><svg viewBox="0 0 120 120" aria-label="靶面弹着"><path d="M60 0V120M0 60H120" stroke="#4f8497"/>'+
    [15,31,48].map(r=>'<circle cx="60" cy="60" r="'+r+'" stroke="#54818a"/>').join('')+
    v.marks.map(([x,y])=>'<circle cx="'+(60+x*53)+'" cy="'+(60-y*53)+'" r="2.1" style="fill:#ff8244"/>').join('')+
    '</svg><div><b>'+v.name+'</b><p>'+v.distance+' m　容量 '+v.mag+'　换弹 '+v.reload+'<br>命中 '+v.hits+' / '+v.shots+' 发　'+v.rate+(v.pending?'　在途 '+v.pending+' 发':'')+'<br>有效 '+v.effective+' 发　完全吸收 '+v.absorbed+' 发<br>命中弹丸 '+v.pellets+'　接触点 '+v.contacts+'<br>命中发均伤 '+v.avg+'　'+v.ttk+'<br>'+v.zones+'</p></div></div>'+v.groups.map(groupingCard).join('')
}
function labPanel(edit=false,msg=''){
  const l=s.lab;l.edit=edit;
  const tabs=(a,arr,current)=>'<div class="tabs">'+arr.map((v,i)=>btn(a+i,v,i===current)).join('')+'</div>';
  const report=(l.shots||!l.samples.length?sampleCard(labRecord()):'')+
    (l.samples.length?'<h4>已保留对照</h4>':'')+l.samples.map(sampleCard).join('');
  if(s.lab.yard)return portUI.yard();
  sheet('lab','练习不计成长　/　'+(edit?'自由试装':'射击报告'),
    '<div class="tabs">'+btn('continue','继续射击',true)+hunt.button()+(!l.draft&&!l.trial&&!l.storeReturn?btn('beacon:begin','重温 · 引航灯'):'')+btn('port8demo','风暴港 · 试驾')+btn('labTab',edit?'看报告':'试装')+btn('labRetry','重试 · 清痕')+btn('training',l.training?'标准试枪':'能力演练')+btn('menu',l.draft?'回工坊':l.storeReturn?'返回整备':l.trial?'回清单':'返回菜单')+'</div>'+
    '<p>'+msg+'</p><div class="briefing"><section>'+
    (edit?gunPicker('labGun',l.id,true)+'<h4>试装副本 · 换装后重置靶道</h4>'+
      '<div class="tabs">'+Object.entries(sockets).map(([k,n])=>btn('socket-'+k,n,l.slot===k)).join('')+'</div>'+
      '<div class="tabs">'+btn('part-','卸下')+Object.values(parts).filter(m=>m.slot===l.slot&&compatible(l.id,m.key)).map(m=>btn('part-'+m.key,m.name,l.cfg[l.slot]===m.key)).join('')+'</div><p>'+
      (Object.values(l.cfg).map(k=>parts[k].name).join(' · ')||'原厂')+'</p><div class="tabs">'+btn('labStock','原厂')+btn('labDraft','入场配置')+
      (l.id===14?'':[1,2,3].map(i=>btn('labSave'+i,'存方案 '+i)).join(''))+'</div>':
      report+'<div class="tabs">'+btn('labSample','保留对照 · 最多两组')+btn('labClear','清除对照')+btn('labNumbers',l.cleanHUD?'显示伤害数字':'隐藏伤害数字')+'</div>')+
    '</section><section><h4>靶道设置　/　变更将复位耐久</h4>'+
    tabs('distance',distances.map(n=>n+' m'),distances.indexOf(l.distance))+tabs('target',lanes,l.type)+
    '<div class="tabs">'+btn('labHelmet','头盔 '+l.helmet)+btn('labVest','防弹衣 '+l.vest)+btn('labPlate','甲板 '+l.plate)+'</div>'+
    '<h4>遮挡与操作</h4>'+tabs('cover',['无遮挡','薄木板','钢板'],l.cover)+
    '<div class="tabs">'+btn('labReload',l.infinite?'免换弹':'无限备弹')+btn('labFill','补满')+btn('labAssist',l.noAssist||!pref.assist?'辅助关':'辅助开')+'</div>'+
    '<p>人体靶按对敌倍率，防具靶按玩家受击结算。狙击弹可穿双靶。总图保留最近 160 个接触点。命中率按已确认发数计算，完全吸收算命中，损血才算有效。</p><p>横移开火，再松键等准星收束后开火。停稳要求落地、水平速度 ≤ 0.15 m/s 且移动系数 ≤ 10%。分图外圈半径 1 m，显示最近 80 个接触点。首发偏移取该组第一发实中点的平均位置到靶心的距离。未中不画点。</p>'+
    '<h4>开始练习</h4>'+tabs('drill',['自由试射','弹出 30s','跟枪 30s'],l.drill)+
    '<p>首发反应 '+(l.reaction==null?'—':l.reaction+' ms')+'　漏靶 '+l.missed+'　脱靶 '+labCounts(l).misses+' 发</p></section></div>')
}
function labAction(k){
  const l=s.lab;if(!l)return false;
  if(k==='report'){labPanel();return true}
  if(k==='menu'&&l.storeReturn){home();depot.open(false,0,'',true);return true}
  if(k==='menu'&&(l.draft||l.trial)){
    const d=l.draft;home();if(d)locker.resume(d);else outfit(l.packing);return true
  }
  if(k==='restart'&&l.yard){portUI.command('port8reset');return true}
  if(k==='restart'){resetLab();proceed();return true}
  if(panel!=='lab')return false;
  if(k==='training'){l.training=!l.training;resetLab();proceed();return true}
  const n=+k.at(-1);
  if(k==='labTab'){labPanel(!l.edit);return true}
  if(k==='labSample'){if(!l.shots){labPanel(false,'开火后可保存本轮');return true}if(flights.length){labPanel(false,'请继续射击，等弹丸落定后再保留对照');return true}l.samples.unshift(labRecord());l.samples.length=min(2,l.samples.length);labPanel();return true}
  if(k==='labNumbers'){l.cleanHUD=!l.cleanHUD;labPanel();return true}
  if(k==='labClear'){l.samples=[];labPanel();return true}
  if(k.startsWith('socket-')){l.slot=k.slice(7);labPanel(true);return true}
  if(k.startsWith('labSave')){labPanel(true,bench.save(l.id,l.cfg,n)?'已保存至方案 '+n:'仅本次有效');return true}
  if(k==='labAssist'){l.noAssist=!l.noAssist;labPanel(l.edit,pref.assist?'':'请先在设置中开启辅助');return true}
  if(k==='labReload'){l.infinite=!l.infinite;labPanel(l.edit);return true}
  if(k==='labFill'){activeGun().rounds=wield().mag;activeGun().chamber=false;p.reload=0;l.loading=null;labPanel(l.edit,'已补满');return true}
  if(k.startsWith('labGun')){l.id=+k.slice(6);l.cfg=bench.read(l.id)}
  else if(k.startsWith('part-')){if(k.length===5)delete l.cfg[l.slot];else l.cfg[l.slot]=k.slice(5)}
  else if(k==='labStock')l.cfg={};
  else if(k==='labDraft'){l.id=l.original.id;l.cfg={...l.original.cfg}}
  else if(k.startsWith('distance'))l.distance=distances[n];
  else if(k.startsWith('cover'))l.cover=n;
  else if(k.startsWith('drill')){l.drill=n;l.type=[0,2,1][n]}
  else if(k.startsWith('target')){l.type=n;l.drill=0}
  else if(['labHelmet','labVest','labPlate'].includes(k)){
    l.type=3;l.drill=0;
    if(k==='labHelmet')l.helmet=(l.helmet+1)%4;
    if(k==='labVest')l.vest=(l.vest+1)%6;
    if(k==='labPlate')l.plate=1-l.plate
  }else if(k!=='labRetry')return false;
  resetLab();
  if(k.startsWith('drill')||k==='labRetry')proceed();else labPanel(l.edit);
  return true
}
function labHUD({c,b,head,vertical,text,box}){
  const l=s.lab,q=l.cleanHUD?null:l.last;
  box(c-140,head,280,48,'#041a29ec');
  text(lanes[l.type]+'  /  '+l.distance+' m　'+(l.drill?clockText(30-s.time+l.start):'自由试射'),c,head+14,17,'#68f4eb','center',true);
  const count=labCounts(l);
  text('命中 '+l.hits+' / '+l.shots+' 发　'+(count.pending?'在途 '+count.pending:count.rate)+'　'+l.pellets+' 丸 / '+l.contacts+' 点',c,head+35,14,'#fff','center',true);
  const x=touch()?c-133:16,y=touch()?head+50:vertical?head+110:head+68;
  if(pref.simple)return;
  box(x,y,266,q?104:58,'#071724da');
  text((touch()?'试装 · 暂停选猎网　':'B 试装  I 检视  Tab 报告  ')+(l.type===3?'模拟玩家':'对敌目标'),x+10,y+15,14,'#ffcc94','left',true);
  text(l.cleanHUD?'已隐藏伤害数字':q?q.zone+'　枪口 '+q.distance.toFixed(2)+' m　剩余 '+q.hp:'待命中　/　'+(l.infinite?'免换弹':'无限备弹'),x+10,y+39,15,'#fff','left',true);
  if(q){
    text('原伤 '+q.raw+'　吸收 '+q.absorbed+'　扣血 '+q.loss,x+10,y+63,15,'#64ffe3','left',true);
    text('盔衣板 '+q.armor+'　'+(l.ttk==null?'未击倒':l.ttk+' ms'),x+10,y+86,14,'#fff','left',true)
  }
}
