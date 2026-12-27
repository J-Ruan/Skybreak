// The inspection bay uses the same WebGL context, meshes and lighting maps as combat.
const locker=(()=>{
  const host=$('#rack'),viewport=$('#bay'),items=$('#inventory'),stats=$('#specs');
  const codes=Object.keys(roster);
  // Only the short briefing is specific to this screen. Names, descriptions,
  // health, weapons and models are all read from the active combat roster.
  const briefing={
    r:['火力突击','离开开火位置，防止被侧翼包抄。'],
    h:['火力压制','听见三连发后躲回掩体，等他换弹再出击。'],
    s:['远程狙击','橙线亮起后迅速横移，避免原地对枪。'],
    m:['战地救护','趁他停下救治队友时优先击倒。'],
    d:['重盾防御','射击露出的头部，或绕到盾牌后方。'],
    e:['装甲维修','先击倒工程兵，再集中火力打击车辆。'],
    a:['侦察标记','被标记后换一条通道，避开赶来的援军。'],
    c:['小队指挥','先压制指挥官，减轻周围火力。'],
    k:['近距追击','拉开五米以上的距离，转身瞄准机体中心。'],
    v:['装甲压制','AMR 和 M338 对装甲有额外伤害。'],
    t:['装甲运输','尾门打开时集火车体，留意车后的医疗兵。'],
    g:['空中火力','用高墙挡住扫射，等它绕出墙边再开镜。'],
    u:['轻型无人机','瞄准发光的核心，跟随它的航线短点射。'],
    i:['屏障护卫','优先击落紫线另一端的护卫机。'],
    b:['重型无人机','等最后一枚能量弹飞过再探身还击。'],
    x:['空中旗舰','跳过地面的冲击波，破盾后用重火力攻击。']
  };
  const pad=n=>String(n).padStart(2,'0');
  const waveTag=document.createElement('span');
  waveTag.id='intelWave';waveTag.hidden=true;viewport.append(waveTag);
  stats.setAttribute('aria-live','polite');
  let station,stage,cam,pivot,selected,gunId,foe,origin,zoom,drag,extent,model,enemyId=0,dirty=false;
  const foes=new Map();
  let editing=false,draft={},socket='sight';
  function dossier(code){
    const [name,type,variant,info]=roster[code];
    const [kind,tip]=briefing[code];
    const kit=groundAI.loadouts;
    const profile=type===4?(kit[variant]||kit.rifle):type===5?kit.tank:type===6?kit.hound:roles[type];
    const hp=actorHealth(code),damage=actorDamage(code),period=profile.cycle??profile.period;
    const wave=waves.findIndex(group=>group.includes(code));
    return {name,kind,info,tip,wave,values:[
      ['基础生命',hp,hp/actorHealth('x')],
      ['单发伤害',damage,damage/actorDamage('s')],
      ['基础移速',profile.speed+' m/s',profile.speed/kit.hound.speed],
      ['攻击冷却',period+' s',period/5]
    ]}
  }
  function gunCard(i){
    const v=origin!=='menu'&&s.tactical&&i===p.mode?wield():derive(i,bench.read(i));
    return {...v,values:[
      ['基础伤害',v.pellets===1?v.damage:v.damage+' × '+v.pellets,v.damage*v.pellets/135],
      ['射速 / 分',i===13?'660 / 990':v.rpm,(i===13?990:v.rpm)/1200],
      ['弹匣容量',v.mag,v.mag/100],['换弹时间',(+v.load.toFixed(2))+' s',v.load/5.3],
      ['稳定性',round(100-1650*v.kick),1-16.5*v.kick]
    ]}
  }
  function init(){
    stage=new T.Scene();
    stage.environment=scene.environment;
    stage.background=new T.Color(0x102333);
    station=sceneryObjects(()=>repairStation(stage));
    cam=new T.OrthographicCamera(-2,2,1,-1,.01,30);cam.position.z=7;
    pivot=new T.Group();stage.add(pivot);
    stage.add(new T.HemisphereLight(0xd4e8ff,0xb5a390,1.64));
    const spots=[[0xffebcc,3.6,-2,4,3],[0xb7dfff,4.3,1.4,2,-2],[0xff9f58,1.28,-3,1,-1]];
    for(const [col,energy,x,y,z] of spots){
      const key=new T.DirectionalLight(col,energy);key.position.set(x,y,z);stage.add(key)
    }
  }
  function paint(){
    if(!host.open||!stage||!model)return;
    const w=viewport.clientWidth,h=viewport.clientHeight;
    if(!w||!h)return;
    const ratio=min(2.15,max(1.5,devicePixelRatio),1800/w,1200/h);
    if(cv.width!==floor(w*ratio)||cv.height!==floor(h*ratio)){
      display.setPixelRatio(ratio);display.setSize(w,h,false)
    }
    const padding=foe&&w<410?max(1.28,h/max(100,h-74)):foe?1.28:w>700&&w/h>1.57?1.174:1.32;
    const frame=max(extent.y*padding,extent.x*(foe?1.18:w>700?1.068:1.13)*h/w)/zoom;
    const rest=!foe&&zoom===1&&Math.abs(pivot.rotation.y-1.36)<.001&&Math.abs(pivot.rotation.x-.136)<.001;
    const rise=rest?min(.046*frame,(frame-extent.y)*.25):0;
    cam.top=frame/2-rise;cam.bottom=-frame/2-rise;cam.right=frame*.5*w/h;cam.left=-cam.right;cam.updateProjectionMatrix();
    station(cam.right*2,frame,extent,rest);
    display.clear();display.render(stage,cam)
  }
  function request(){
    if(!dirty){
      dirty=true;requestAnimationFrame(()=>{dirty=false;paint()})
    }
  }
  function pose(){
    if(!model)return;
    zoom=1;
    const code=codes[selected],type=foe?roster[code][1]:-1;
    // The long rotor, tracked hulls and shouldered rifles need different
    // viewing angles. A shallow angle keeps both drone wings in view.
    const [tilt,yaw]=!foe?[.136,1.36]:type===4?[.08,code==='d'?-.27:code==='s'?.91:.68]:
      type===5?[.24,-.88]:type===6?[.18,-.89]:type===7?[.21,-1.05]:[.14,-.41];
    pivot.rotation.set(tilt,yaw,foe?0:-.072,'YXZ');
    request()
  }
  function weaponPreview(id){
    return rig.carryModel(id,editing?draft:origin!=='menu'&&s.tactical&&p.mode===id?configOf(activeGun()):bench.read(id))
  }
  function frameModel(obj){
    // Fit visible geometry once per model. Including glow sprites in this
    // measurement makes the smallest drones almost disappear on phones.
    obj.position.set(0,0,0);pivot.add(obj);pivot.updateMatrixWorld(true);
    const bounds=new T.Box3(),point=new V();
    // Reuse the framing pass. Sample the lowest visible vertex every 4 mm.
    const lower=foe?null:new Float32Array(2048).fill(Infinity);
    obj.traverseVisible(mesh=>{
      if(!mesh.isMesh)return;
      if(mesh.isInstancedMesh){
        mesh.computeBoundingBox();
        bounds.union(mesh.boundingBox.clone().applyMatrix4(mesh.matrixWorld));
        return
      }
      const vertices=mesh.geometry.attributes.position;
      if(!vertices)return;
      for(let i=0;i<vertices.count;i++){
        bounds.expandByPoint(mesh.getVertexPosition(i,point).applyMatrix4(mesh.matrixWorld));
        if(lower){
          const j=1024+round(point.x*250);
          if(point.y<lower[j])lower[j]=point.y
        }
      }
    });
    obj.position.sub(bounds.getCenter(point).applyQuaternion(pivot.quaternion.clone().invert()));
    const size=bounds.getSize(new V());
    if(lower)size.support=[-1,1].map(k=>{
      const x=1024+250*(bounds.min.x+size.x*(.5+k*.495/1.711));
      const r=size.x*250*.052;
      let low=Infinity;
      for(let j=max(0,floor(x-r));j<=min(lower.length-1,x+r);j++)low=min(low,lower[j]);
      return Number.isFinite(low)?max(0,low-bounds.min.y):0
    });
    return {obj,size}
  }
  function showModel(){
    pivot.clear();drag=null;
    const code=codes[selected];
    let view=foe?foes.get(code):null;
    if(!view){
      model=foe?actorModel(code):weaponPreview(selected);
      if(foe)model.userData.update(2,.12,0,1,.05);
      pose();
      view=frameModel(model);
      if(foe)foes.set(code,view)
    }else{
      model=view.obj;pivot.add(model);pose()
    }
    extent=view.size
  }
  function pick(i){
    selected=i;
    if(foe)enemyId=i;else gunId=i;
    const {name,kind,info,tip,wave,values}=foe?dossier(codes[i]):gunCard(i);
    const total=foe?codes.length:14;
    const advice=foe?'<p class="intelTip"><strong>应对</strong>'+tip+'</p>':'';
    stats.innerHTML='<div class="role">'+kind+'</div><h2>'+name+'</h2><p>'+info+'</p>'+advice+
      '<div class="meters">'+values.map(([n,val,k])=>'<div><span data-short="'+n.slice(-2)+'">'+n+'</span><strong>'+val+'</strong><i style="--fraction:'+clamp(k)+'"></i></div>').join('')+'</div>';
    waveTag.hidden=!foe||wave<0;
    if(!waveTag.hidden)waveTag.textContent='首次出现 · 第 '+(wave+1)+' 波';
    $('#equip').textContent=foe?'返回军械库':origin==='menu'?(i===primaryGun()?'已装备 · 返回基地':'设为开局武器'):s.tactical?'只读图鉴 · 返回':'装备并继续';
    $('#slot').textContent=(foe?'INTEL':'ARMORY')+'    /    '+pad(i+1)+' – '+total;
    Array.from(items.children).forEach((b,j)=>b.setAttribute('aria-pressed',j===i));
    stats.parentElement.scrollTop=0;
    const current=items.children[i];
    if(current&&items.scrollWidth>items.clientWidth){
      if(current.offsetLeft<items.scrollLeft||current.offsetLeft+current.offsetWidth>items.scrollLeft+items.clientWidth)
        current.scrollIntoView({block:'nearest',inline:'center'})
    }
    showModel()
  }
  function tab(enemy){
    editing=false;host.classList.remove('editing');
    $('#forge').hidden=origin!=='menu';$('#forge').setAttribute('aria-pressed',false);
    foe=enemy;
    $('#intel').setAttribute('aria-pressed',foe);$('#arms').setAttribute('aria-pressed',!foe);
    items.classList.toggle('intel',foe);host.classList.toggle('intelMode',foe);
    items.setAttribute('aria-label',foe?'敌人列表':'武器列表');
    items.innerHTML=(foe?codes:guns.slice(0,14)).map((item,i)=>{
      const equipped=!foe&&(origin==='menu'?primaryGun():p.mode)===i;
      const name=foe?roster[item][0]:item.name;
      const info=foe?briefing[item][0]:equipped?'已装备':item.kind;
      return '<button data-id="'+i+'">'+(foe?'':itemPicture('w'+i))+'<small>'+(foe?pad(i+1):item.key)+'</small><b>'+name+'</b><span>'+info+'</span></button>'
    }).join('');
    pick(foe?enemyId:gunId)
  }
  function leave(equip=false){
    const was=origin;
    host.close();drag=null;
    document.body.prepend(cv);resize();
    if(equip&&(was==='menu'||!s.tactical)){
      if(was==='menu'){pref.primary=gunId;save();sync()}
      else{
        p.swap=0;p.queuedGun=null;
        if(p.melee||p.vault)p.queuedGun=gunId;
        else swap(gunId)
      }
    }
    if(was==='menu')home();
    else{
      render(0);
      if(was==='pause'&&!equip)openScreen('pause');else proceed()
    }
  }
  async function open(){
    if(host.open||state==='loading')return;
    origin=state==='menu'?'menu':state==='play'?'play':'pause';
    gunId=origin==='menu'?primaryGun():p.mode===14?primaryGun():p.mode;
    if(origin==='play'){state='paused';unlock();resetInput()}
    $('#equip').disabled=true;
    host.classList.toggle('shore',origin==='menu');
    closeModal();host.showModal();$('#slot').textContent='载入模型…';
    try{
      await prepareBay();
      if(!host.open)return;
      if(!stage)init();
      rig.setLite(false);
      viewport.prepend(cv);tab(false);$('#equip').disabled=false
    }catch(err){
      console.error(err);host.close();document.body.prepend(cv);state='menu';openScreen('error')
    }
  }
  function key(e){
    if(e.repeat||!stage||!model)return;
    if(editing){
      if(e.code==='Escape'){e.preventDefault();tab(false)}
      return
    }
    const k=state==='menu'?e.code:clarity.code(e.code),i=hotkeys.indexOf(k);
    if(k==='KeyB')leave();
    else if(k==='ArrowLeft'||k==='ArrowRight'){
      const n=items.children.length;pick((selected+n+(k==='ArrowLeft'?-1:1))%n)
    }else if(i>=0&&i<items.children.length)pick(i);
    else return;
    e.preventDefault()
  }
  host.oncancel=e=>{e.preventDefault();leave()};
  $('#rackBack').onclick=()=>leave();
  function refresh(msg='确认后生效 · 对比当前方案',keep=false){
    const r=pivot.rotation.clone(),z=zoom;
    stats.innerHTML=workshopHTML(gunId,draft,socket,msg);
    items.innerHTML=fittingCards(gunId,draft,socket);
    showModel();
    if(keep){pivot.rotation.copy(r);zoom=z}
    request()
  }
  $('#forge').onclick=()=>{
    if(!stage||origin!=='menu')return;
    tab(false);editing=true;draft=bench.read(gunId);host.classList.add('editing');
    $('#forge').setAttribute('aria-pressed',true);$('#arms').setAttribute('aria-pressed',false);
    $('#equip').textContent='确认改装 · 设为开局';$('#slot').textContent='WORKSHOP    /    '+guns[gunId].name;
    refresh()
  };
  stats.onclick=e=>{
    const b=e.target.closest('button');if(!b||!editing)return;
    const d=b.dataset;
    if(d.trial!==undefined){
      const copy={id:gunId,cfg:{...draft},socket};leave();
      start('range',{...copy,draft:copy});return
    }
    if(d.cancel!==undefined)return tab(false);
    if(d.socket){socket=d.socket;items.innerHTML=fittingCards(gunId,draft,socket);items.scrollTop=0;
      for(const el of stats.querySelectorAll('[data-socket]'))el.classList.toggle('lit',el===b);
      return
    }
    if(d.restore!==undefined)draft={};
    if(d.store)return refresh(bench.save(gunId,draft,d.store)?'方案 '+d.store+' 已保存':'本地存储不可用 · 本次有效',true);
    if(d.plan)draft=bench.read(gunId,d.plan);
    refresh('预览中 · 确认后生效',true)
  };
  $('#equip').onclick=()=>{
    if(editing)bench.save(gunId,draft);
    if(foe)tab(false);else leave(origin==='menu'||!s.tactical)
  };
  $('#arms').onclick=()=>{if(stage)tab(false)};
  const page=document.createElement('button');
  page.id='nextArm';page.textContent='›';page.setAttribute('aria-label','翻动枪架');
  page.onclick=()=>{items.scrollLeft=items.scrollLeft>items.scrollWidth-items.clientWidth-64?0:items.scrollLeft+items.clientWidth*.94};
  host.append(page);
  $('#intel').onclick=()=>{if(stage)tab(true)};
  items.onclick=e=>{
    if(editing){
      const option=e.target.closest('[data-mod]');
      if(!option||option.disabled)return;
      const k=option.dataset.mod;
      if(k)draft[socket]=k;else delete draft[socket];
      refresh(k?parts[k].tip:'恢复原厂插槽',true);
      items.querySelector('[data-mod="'+k+'"]')?.focus({preventScroll:true});return
    }
    const item=e.target.closest('[data-id]');
    if(item){pick(+item.dataset.id);Sound.cue('click')}
  };
  $('#resetBay').onclick=pose;
  const magnify=f=>{zoom=clamp(zoom*f,.6,2.35);request()};
  $('#closer').onclick=()=>magnify(1.17);
  $('#wider').onclick=()=>magnify(.85);
  viewport.onwheel=e=>{e.preventDefault();magnify(e.deltaY<0?1.09:.92)};
  viewport.onpointerdown=e=>{
    if(e.target.closest('button')||!pivot)return;
    viewport.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY}
  };
  viewport.onpointermove=e=>{
    if(!drag)return;
    pivot.rotation.y+=(e.clientX-drag.x)*.009;
    pivot.rotation.x=clamp(pivot.rotation.x+(e.clientY-drag.y)*.009,-1.53,1.53);
    drag={x:e.clientX,y:e.clientY};request()
  };
  viewport.onlostpointercapture=()=>drag=null;
  async function resume(copy){
    await open();if(!host.open)return;
    gunId=copy.id;socket=copy.socket;$('#forge').click();draft={...copy.cfg};refresh()
  }
  function relight(texture){
    if(stage){stage.environment=texture;if(host.open)request()}
  }
  return {open,key,request,resume,relight}
})();
