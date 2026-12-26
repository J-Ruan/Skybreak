// The prologue lives on a detached practice raid. No tutorial event calls settle().
const induction=(()=>{
  const invite=document.createElement('aside');
  invite.id='guideInvite';invite.hidden=true;
  $('#front').append(invite);
  let busy=false,sceneKit,returnRange=false;
  const current=()=>s.raid?.lesson;
  const titles=['跟随引航灯','接通电源','搜索备用电池','击中干扰器','恢复接收机','带回货板编号'];
  const radio=['雷霆　沿着琥珀色的灯，走到工作台。','夜刃　先通电，看看它停在哪一段。','机械师　把电池拿出来，别只打开箱子。','幽灵　瞄准红色圆靶，打掉干扰源。','夜刃　装上电池，我来调频。','机组　看货板。HX-17。别按塔台给的灯走。'];
  const cues=['WASD 移动，鼠标转向灯下工作台','按住 F 直到通电','按住 F 搜箱，点电池再拾取','右键瞄准，左键开火，R 换弹','按住 F 装入电池','跟随路线，进绿圈按 F'];
  const mobile=['左摇杆移动，拖动画面转向','长按互动直到通电','长按搜索，点电池再拾取','点瞄准，用橙键开火','长按互动装入电池','跟随路线，进绿圈点接应'];
  function card(tag,title,words){
    return '<article class="signalCard"><small>'+tag+'</small><h3>'+title+'</h3><p>'+words+'</p></article>'
  }
  function offer(d,gallery){
    const show=!gallery&&!d.book.serial&&!d.flight&&!d.active&&!d.book.track&&d.induction==='pending'&&!manifest.blocked;
    invite.hidden=!show;
    if(show&&!invite.hasChildNodes())invite.innerHTML='<small>黑潮港　 /　首次行动</small><b>引航灯</b><p>接收失联机组的最后一次呼叫</p>'+
      btn('beacon:begin','入港演练 · 约 3 分钟',true)+btn('beacon:skip','跳过')
  }
  async function remember(value){
    const d=manifest.data;
    if(d.induction!=='pending'&&!(value==='done'&&d.induction==='skip'))return '';
    try{
      await manifest.update(d.rev,next=>{next.induction=value;return next});
      lobby.update();return ''
    }catch(e){return '演练状态未保存 · '+escapeText(e.message)}
  }
  function launch(){
    start('raid',{id:uniqueId(),load:[],practice:true,seed:0,weather:3,induction:true})
  }
  function leave(){
    home();
    if(returnRange)start('range')
  }
  function action(key){
    if(!key.startsWith('beacon:'))return false;
    if(busy)return true;
    const k=key.slice(7);
    if(k==='begin'){
      returnRange=!!s.lab;
      if(state!=='menu')home();
      launch()
    }else if(k==='skip'){
      if(current())leave();
      else invite.hidden=true;
      busy=true;
      remember('skip').then(note=>{if(note)sheet('summary','存档提示','<p>'+note+'</p>'+btn('menu','返回基地'))}).finally(()=>busy=false)
    }else if(k==='reset'&&current()){
      rescue();proceed()
    }else if(k==='again')launch();
    else if(k==='range'){home();start('range')}
    else if(k==='practice'){home();modeAction('mode-raid');outfit({practice:true})}
    else if(k==='first'||k==='second'){
      if(state!=='menu')home();
      dossier.action('d7:start:'+(k==='first'?1:2))
    }
    return true
  }
  function pauseMenu(){
    const t=current();
    return card('引航灯　 /　0'+(t.step+1)+' · 06',titles[t.step],(touch()?mobile:cues)[t.step])+
      btn('continue','继续演练',true)+btn('beacon:reset','回到本步起点')+btn('settings','设置')+
      btn('beacon:skip',returnRange?'结束并回靶场':'跳过演练 · 返回基地')
  }
  function complete(){
    s.raid.ends=true;Sound.reset();
    const first=!returnRange&&!manifest.data.book.story&&!manifest.data.book.track;
    finishPanel('演练完成',card('引航灯　 /　接应成功','货板编号　HX-17','幽灵　“我截出了最后那声船钟。带回原带，我们再听一次。”')+
      '<p>借装已归还，库存与成长不变。正式行动中，撤离失败可能损失自带物资。</p>'+
      (first?btn('beacon:first','整备第一章 · 失联运输机',true)+btn('beacon:practice','先自由练习'):returnRange?btn('beacon:range','返回训练靶场',true):'')+
      btn('menu','返回基地')+btn('beacon:again','重练')+'<p id="inductionSave"></p>');
    // Persist only the invitation state. The detached loadout is discarded on leaveField.
    const msg=$('#inductionSave');
    if(!returnRange){
      busy=true;remember('done').then(note=>msg.innerHTML=note).finally(()=>busy=false)
    }
  }
  function report(r){
    if(r?.chapter!==1||r.mode!=='raid'||r.practice||r.excluded)return '';
    if(r.storyDone){
      const next=manifest.data.book.story===1;
      return card('云港档案　 /　01　已核实','十二秒海风','幽灵　“同一声船钟响了四次。有人把三秒的海风，放了四遍。”<br>下一站 · 指挥中心 L2，追查公共频道的改写记录。')+
        (next?btn('beacon:second','整备第二章 · 港口核心',true):btn('d7:open:1','回看云港档案'))
    }
    const line=r.success?'普通物资已按撤离规则结算，记录仪未交付。':r.hxSeen?'货板红漆下露出半个白色的“医”字。现场线索已记下，记录仪未带回。':'尚未查验货板。跟随主线指引，先到港区卸货点。';
    return card('失联运输机　 /　未交付',r.success?'已安全离港，缺少物证':r.hxSeen?'线索留存 · HX-17':'重新定位货板',line+'<br>下次在 HX-17 旁长按互动，确认本局记录仪在背包内再撤离。')+
      btn('beacon:first','重新整备 · 追踪货板',true)
  }
  function log(b){
    const body=b.story?'记录仪已归档。幽灵发现三秒的海风重复了四次，整整十二秒。':b.hxSeen?'现场速记　红漆下露出半个白色的“医”字。还需带出本局记录仪。':'失联机组　“看货板。HX-17。别按塔台给的灯走。”';
    return '<p class="hxNote">'+body+(b.story?'<br>幽灵　“'+Sound.script('echo1')+'”':'')+'</p>'
  }
  const battery=o=>o?.evidence==='cell';
  const itemName=o=>battery(o)?'备用电池':o.evidence==='black'?'HX-17 记录仪':
    o.evidence==='data'?'终端数据':o.proof===3?'银线救援箱':o.proof===4?'调令凭证':def(o).name;
  function picture(o){
    if(!battery(o))return itemPicture(o.key);
    return '<svg aria-hidden="true" class="itemPicture cellArt" viewBox="0 0 120 60">'+
      '<g transform="rotate(-12 60 30)" stroke-linejoin="round"><path d="M28 20v-9h13v9m35 0v-9h13v9" fill="#afc8d6" stroke="#243543" stroke-width="3"/>'+
      '<path d="M23 17h74l5 5v26l-6 6H23l-5-5V22z" fill="#274557" stroke="#071b26" stroke-width="3"/>'+
      '<path d="M23 21h72v6H23z" fill="#e4a85a"/><path d="M30 27v23m55-23v23" stroke="#0c2330" stroke-width="6"/>'+
      '<path d="M64 25L49 39h9l-3 11 15-15h-9z" fill="#a2ffe3"/></g></svg>'
  }
  function packTip(){
    if(!current()||current().step!==2)return '';
    return G.bag.some(battery)?'备用电池已装入 · 关闭背包继续':'选中附近的「备用电池」，再点「拾取」'
  }
  function point(x,y,z,name){return {pos:new V(x,y,z),floor:0,name}}
  function supply(t){
    const item=Object.assign(taskItem('chip'),{evidence:'cell',run:s.run.id});
    t.bin.items=[item];t.bin.open=false
  }
  function init(){
    const r=s.raid;
    // Keep the real B pad and its regular 8 s hold. No other exit can end a lesson.
    const pad={pos:new V(...reservedSites.exfil[1]),name:'B 停机坪',i:1};
    r.pads=[pad];r.reserve=0;
    const power=point(-42,1.12,15,'引航灯'),bin=point(-29,.39,18,'电池箱'),
      target=point(-19,1.58,12,'红色干扰靶'),receiver=point(-10,1.12,12,'接收机');
    Object.assign(bin,{id:'practiceCell',type:'box',open:false});
    const t=r.lesson={step:0,hold:0,elapsed:0,bin,points:[power,power,bin,target,receiver,pad]};
    // Spatial pickups stay local to this deployment. No ordinary cargo is rolled into the lesson.
    sites.length=0;lootMap.clear();supply(t);indexLoot(bin);
    t.wall={x:-19,z:12,lo:.8,h:2.36,w:.11,d:.78,material:'steel'};
    t.kit=props();t.kit.root.visible=true;
    gotoStep(0);rescue()
  }
  function rescue(){
    const t=current(),step=t.step;
    const [x,z]=[[-56,15],[-44,15],[-31,18],[-29,18],[-12,12],[32,0]][step];
    const safe=clearSpot(new V(x,0,z)),q=t.points[step].pos;
    p.pos.copy(safe);p.vel.set(0,0,0);p.eye.copy(safe).y+=1.72;
    p.yaw=atan2(q.x-safe.x,safe.z-q.z)+(step===0?.085:0);p.pitch=0;
    p.ground=true;p.hp=100;p.zoom=false;p.supply=null;p.interact=0;p.shot=false;
    movementInit();t.elapsed=t.hold=0;G.hold=G.med=null;
    if(step===2&&!G.bag.some(battery)){
      for(const b of sites)if(b.items)b.items=b.items.filter(o=>!battery(o));
      supply(t);t.points[2]=t.bin
    }
    s.raid.near=s.raid.holding=null;s.raid.progress=0;
    town.guideAt=0;guide()
  }
  function guide(){
    const t=current(),q=t.points[t.step],pos=q.pos.clone();pos.y=0;
    town.target={pos,name:q.name};planGuide()
  }
  function gotoStep(step){
    const t=current();t.near=false;t.step=step;t.elapsed=t.hold=0;p.interact=0;p.supply=null;input.use=false;
    t.kit.target.visible=step===3;
    if(step===3){t.initialShots=s.bullets;t.kit.target.scale.setScalar(1);t.wall.d=.78;t.wall.lo=.8;t.wall.h=2.36}
    t.kit.power.color.set(step>=2?0x5bf9dc:0xffae48);
    t.kit.screen.color.set(step===5?0x5bf9dc:0xffaf51);
    guide()
  }
  function tick(dt){
    const t=current();t.elapsed+=dt;town.guideAt=max(0,town.guideAt-dt);
    if(!town.guideAt||town.revision!==navVersion)guide();
    if(t.step===0&&accessible(t.points[0],3.3)&&forward().dot(t.points[0].pos.clone().sub(p.eye).normalize())>.48)gotoStep(1);
    if(t.step===2&&G.bag.some(battery))gotoStep(t.disabled?4:3);
    if(t.step>=3&&t.step<5&&!G.bag.some(battery)){
      const bin=sites.find(b=>b.items?.some(battery));
      if(!bin)supply(t);
      t.points[2]=bin||t.bin;gotoStep(2)
    }
    if(t.step===3&&t.elapsed>8&&s.bullets-t.initialShots>=4&&t.wall.d<1){
      // Keep collider and artwork matched as the practice aid expands.
      t.kit.target.scale.setScalar(1.35);
      t.wall.d=.78*1.35;t.wall.lo=1.58-t.wall.d;t.wall.h=1.58+t.wall.d
    }
    if(t.step===3&&!activeGun().rounds&&!availableAmmo()&&!p.reload){
      activeGun().rounds=wield().mag;activeGun().chamber=false;notice('演练补给 · 弹匣已补满')
    }
    if(t.step===5&&s.raid.holding&&s.raid.progress>=8-1e-7&&!padReason(s.raid.holding))complete()
  }
  function interact(dt){
    const t=current(),q=t.points[t.step];
    if(t.step===2)return false;
    p.supply=null;
    if(t.step===5){reception(dt);return true}
    t.near=(t.step===1||t.step===4)&&p.ground&&accessible(q);
    if(!t.near||!input.use||input.fire||!canEdit()||p.shot)t.hold=0;
    else t.hold+=dt;
    p.interact=t.hold/1.2;
    if(p.interact>=1-1e-6){
      if(t.step===4){
        const i=G.bag.findIndex(battery);
        if(i<0)return true;
        G.bag[i]=null;refreshGear()
      }
      t.near=false;gotoStep(t.step+1);Sound.cue('insert')
    }
    return true
  }
  function hit(f,dir,length){
    const t=current();
    if(t.step!==3)return false;
    const h=materialHit(f.pos,dir,length,null,false,[t.wall]);
    if(!h)return false;
    const end=f.pos.clone().addScaledVector(dir,h.distance);
    if(hypot(end.y-1.58,end.z-t.wall.z)>t.wall.d)return false;
    impacts.hit(end,h.normal,'armor',1);s.marker=.18;s.hits++;t.disabled=true;gotoStep(4);
    return true
  }
  function props(){
    if(sceneKit)return sceneKit;
    const root=new T.Group(),cube=new T.BoxGeometry(),target=new T.Group();
    function block(g,x,y,z,w,h,d,color,lit=false){
      const mat=lit?new T.MeshBasicMaterial({color}):new T.MeshStandardMaterial({color,roughness:.57});
      const m=new T.Mesh(cube,mat);m.scale.set(w,h,d);m.position.set(x,y,z);g.add(m);return mat
    }
    function consoleAt(x,z,legend){
      const g=new T.Group();root.add(g);g.position.set(x,0,z);g.rotation.y=-PI/2;
      block(g,0,.08,0,1.05,.16,.68,0x182a37);
      block(g,0,.52,0,.79,.86,.51,0x355468);
      block(g,0,1.12,0,1.02,.54,.65,0x1b2a37);
      const face=block(g,-.07,1.12,.335,.65,.34,.018,0xffae48,true);
      for(let i=0;i<4;i++)block(g,.37,.993+i*.08,.335,.09,.037,.03,0xbce4eb,true);
      block(g,.3,1.86,0,.04,1, .04,0x222934);
      block(g,.3,2.38,0,.14,.22,.14,0xffb451,true);
      const map=canvasMap(512,128,a=>{
        a.fillStyle='#0a2331';a.fillRect(0,0,512,128);a.fillStyle='#e8ffff';
        a.font='bold 65px sans-serif';a.textAlign='center';a.fillText(legend,256,85)
      });
      const tag=new T.Mesh(new T.PlaneGeometry(1.04,.26),new T.MeshBasicMaterial({map}));
      tag.position.set(0,.68,.27);g.add(tag);return face
    }
    const power=consoleAt(-42,15,'01   /   供电'),screen=consoleAt(-10,12,'HX   /   接收');
    for(let i=0;i<5;i++)block(root,-53+2*i,.027,15,.8,.05,.11,0xffc376,true);
    root.add(target);target.position.set(-19,1.58,12);target.rotation.y=-PI/2;
    block(target,0,-.91,0,.11,1.3,.11,0x263540);
    block(target,0,0,0,1.56,1.56,.16,0x132533);
    const map=canvasMap(256,256,a=>{
      a.fillStyle='#351e27';a.fillRect(0,0,256,256);
      for(const [i,color] of ['#ff5b38','#271822','#ff804f','#351e27','#fff3be'].entries()){
        a.fillStyle=color;a.beginPath();a.arc(128,128,120-i*24,0,tau);a.fill()
      }
    });
    const face=new T.Mesh(new T.PlaneGeometry(1.55,1.55),new T.MeshBasicMaterial({map,side:T.DoubleSide}));
    face.position.z=.085;target.add(face);
    const rear=face.clone();rear.position.z=-.085;target.add(rear);
    scene.add(root);return sceneKit={root,target,power,screen}
  }
  function hud({c,b,head,w,vertical,mob,text,box,ring,project}){
    const sc=instrumentScale(W,H),compact=H<510;
    const px=n=>n/sc;
    const t=current(),r=s.raid,i=t.step,q=t.points[i],d=range(p.pos,q.pos);
    const width=vertical?min(w-px(20),510):max(310,min(w-480,max(486,px(394))));
    const x=c-width/2,y=head,ht=px(vertical?68:compact?55:clamp(86*sc,74,110));
    const action=(mob?mobile:cues)[i],stuck=t.elapsed>20;
    let detail=action;
    if(i===5&&r.near)detail=r.holding?'接应中　'+max(0,8-r.progress).toFixed(1)+' 秒 · 留在圈内':padReason(r.near)||(mob?'点接应，守住 8 秒':'按 F 呼叫，守住 8 秒');
    else if(i===2&&q.open)detail='电池未装入 · 重新拾取';
    else if(t.elapsed<4.5&&i===5&&vertical)detail='机组　看货板。HX-17。别按塔台的灯走。';
    else if(stuck&&d>4&&i!==3)detail='沿引导靠近 · 暂停可回到本步起点';
    else if(t.elapsed>8&&i===3)detail=activeGun().rounds?'对准红色圆靶中心开火':mob?'点换弹，再瞄准圆靶':'按 R 换弹，再瞄准圆靶';
    const accent='#ffbf62',ink='#061726',active=r.holding||t.near||p.supply;
    const stripe=active?'#6dffe0':accent;
    const capH=ht*.435,scale=min(ht/82,1.36),badge=75*scale;
    box(x,y,width,ht,'#041420f5');
    box(x,y,width,capH,'#103044');
    box(x,y,badge,capH,stripe);
    text('0'+(i+1)+' / 06',x+badge/2,y+capH*.5,17*scale,ink,'center',true);
    text(titles[i],c,y+capH*.5,22*scale,'#ffffff','center',true);
    // Use measured glyph widths, so Latin key names do not shrink the whole line.
    const size=clamp(24*scale,px(15),px(30)),mid=y+capH+(ht-capH)*.47;
    const hot=detail.match(/^(WASD|按住 F|按 F|按 R|左摇杆|长按互动|长按搜索|右键|点瞄准|点接应|接应中|点换弹)/)?.[0];
    const body=detail.slice(hot?.length||0).trim();
    ctx.save();ctx.font='900 '+size+'px "PingFang SC","Microsoft YaHei","Noto Sans CJK SC",sans-serif';
    const key=hot?ctx.measureText(hot).width+size*1.1:0,total=key+ctx.measureText(body).width;
    const fit=min(1,(width-22)/total);
    ctx.translate(c,mid);ctx.scale(fit,fit);
    if(hot){
      box(-total/2,-size*.65,key-size*.4,size*1.32,stripe);
      text(hot,-total/2+key/2-size*.2,0,size,ink,'center',true)
    }
    text(body,-total/2+key,0,size,hot?'#fff':stripe,'left',true);
    ctx.restore();
    const progress=r.holding?r.progress/8:t.hold?t.hold/1.2:p.interact||0;
    for(let j=0;j<6;j++)box(x+j*width/6,y+ht-4,width/6-2,4,j<i?'#66f2db':j===i?accent:'#38576b');
    if(progress)box(x+i*width/6,y+ht-4,(width/6-2)*progress,4,'#fff');
    const showRadio=t.elapsed<4.5&&!vertical&&!compact&&!p.aim&&!r.holding&&!Sound.subtitle();
    if(showRadio){
      const cap=radio[i],font=min(18*scale,(width-12)/cap.length);
      box(x,y+ht+4,width,34*scale,'#051523e8');text(cap,c,y+ht+4+17*scale,font,'#d1faff','center',true)
    }
    const [screenX,py,back]=project(q.pos);
    if(!back&&d>2&&screenX>30&&screenX<w-30&&py>y+ht+(showRadio?40*scale:0)&&py<2*b-45){
      const high=i===3?'#ffad65':'#8cffe3';
      if(i!==3)ring(screenX,py,11,high,2);
      text(round(d)+' m',screenX,py-(i===3?max(25,1.2*b/max(1,d)):26),15,high,'center',false,true)
    }
  }
  function clear(){if(sceneKit)sceneKit.root.visible=false}
  return {init,offer,log,report,action,clear,hit,tick,interact,hud,pauseMenu,picture,packTip,itemName,guide}
})();
