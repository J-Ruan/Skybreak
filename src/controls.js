const modal=$('#modal'),content=$('#content'),front=$('#front'),overlay=$('#overlay'),pad=$('#pad');
const icon=id=>'<svg><use href="#'+id+'"/></svg>';
let panel='',returnTo='',locked=false,live=false;
if(matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0)document.body.classList.add('touch');
function sync(){
  $('#deploy').textContent='经典部署　'+sectors[deployments[drop][0]].name+'　⌄';
  syncMode();briefing.sync();
  $('#currentGun').textContent=guns[primaryGun()].name;
  Sound.set(pref.mute?0:pref.fx,pref.mute?0:pref.music,pref.mute?0:pref.voice,pref.dynamics);
  const audio=$('[data-do=sound]');
  audio.innerHTML=icon(pref.mute?'silent':'sound');audio.setAttribute('aria-label',pref.mute?'开启声音':'静音');
  $('#level b').textContent=dims[pref.difficulty];
  $$('#level i').forEach((el,i)=>el.classList.toggle('dim',i>pref.difficulty));
  $('#best').textContent=fmt(bestList()[pref.difficulty]);
  for(const b of $$('.rules button'))b.setAttribute('aria-pressed',(b.dataset.do==='tactical')===pref.tactical);
  $('#start').title=menuMode!=='classic'?modeList[menuMode][1]:pref.tactical?'有限备弹 · 体力管理 · 翻越滑铲':'无限备弹 · 二段跳 · 瞬间冲刺';
  $('[data-do=full]').hidden=!(document.fullscreenEnabled||document.webkitFullscreenEnabled)
}
function resetInput(){
  $('#scores').hidden=true;
  for(let k of Object.keys(input))delete input[k];
  p.shot=p.zoom=false;p.burst=p.finger=0;$('#extra').hidden=true;pad.firstElementChild.style.transform='';
  $$('.pressed').forEach(n=>n.classList.remove('pressed'))
}
function lock(){
  if(touch()||!cv.requestPointerLock||document.pointerLockElement===cv)return;
  try{cv.requestPointerLock()?.catch(()=>{})}catch{}
}
function unlock(){
  if(document.pointerLockElement)document.exitPointerLock();
  locked=false
}
document.onpointerlockchange=()=>{
  if(document.pointerLockElement===cv){
    if(state==='menu'||state==='paused'){unlock();return}
    locked=true
  }else if(locked){locked=false;if(state==='play')pause()}
};
const btn=(name,msg,hot=false)=>'<button class="btn'+(hot?' hot':'')+'" data-do="'+name+'">'+msg+'</button>';
const rows=arr=>arr.map(([k,v])=>'<div class="row"><span>'+k+'</span><b>'+v+'</b></div>').join('');
function openScreen(id){
  if(state==='menu')returnTo='menu';
  if(state==='play'){
    returnTo='pause';state='paused';unlock();resetInput()
  }
  const sub=['guide','settings','chart'].includes(id);
  let words=sub?'<button class="close" aria-label="返回" data-do="back">'+icon('close')+'</button>':'';
  const title={chart:state==='menu'?'黑潮港 · 选择部署点':'黑潮港 · 战区图',pause:'行动暂停',settings:'游戏设置',guide:'操作指南',upgrade:'选择强化',victory:'行动成功',lost:'行动失败',error:'无法启动游戏'};
  words+='<h2>'+title[id]+'</h2>';
  if(id==='settings'){
    words+='<label class="row">开局枪械<select data-opt="primary">'+guns.slice(0,14).map((g,i)=>'<option value="'+i+'" '+(i===(+pref.primary||0)?'selected':'')+'>'+g.name+' · '+g.kind+'</option>').join('')+'</select></label>';
    const range=(key,name,l=0,h=1)=>'<label class="row">'+name+'<input type="range" min="'+l+'" max="'+h+'" step=".05" data-opt="'+key+'" value="'+pref[key]+'"></label>';
    words+=range('sensitivity','视角灵敏度',.25,2.5)+range('music','背景音乐')+range('fx','音效')+range('voice','语音与播报');
    words+='<label class="row">动态范围<select data-opt="dynamics">'+['field','night'].map((id,i)=>'<option value="'+id+'" '+(id===pref.dynamics?'selected':'')+'>'+['战场 · 标准','夜间 · 压缩'][i]+'</option>').join('')+'</select></label>';
    words+='<label class="row">画面精度<select data-opt="quality">'+['auto','ultra','high','low'].map((q,i)=>'<option value="'+q+'" '+(q===pref.quality?'selected':'')+'>'+['自动','超清 · 超采样','高清 · 实时反射','流畅'][i]+'</option>').join('')+'</select></label>';
    words+='<label class="row">闪电强度<select data-opt="flash">'+['weak','off','strong'].map((k,i)=>'<option value="'+k+'" '+(k===pref.flash?'selected':'')+'>'+['弱闪','关闭','标准'][i]+'</option>').join('')+'</select></label>';
    for(let [k,v] of [['reduced','低动态大厅'],['mute','全部静音'],['shake','镜头晃动与车辆悬挂'],['assist','触屏与键盘辅助瞄准']]){
      words+='<label class="row">'+v+'<input type="checkbox" data-opt="'+k+'" '+(pref[k]?'checked':'')+'></label>'
    }
    words+='<p>高清与超清启用实时倒影。若画面卡顿，请切回自动或流畅。</p>'+btn('diagnose9','下载画面诊断 · 不含存档')+btn('back','完成',true)
  }
  if(id==='chart')words+=commandMap(state==='menu');
  if(id==='guide'){
    if(state==='menu')words+=btn('warmup','先练枪 · 免费靶场',true)+btn('showWarmup','在基地显示练枪提示');
    words+=modeGuide;
    words+='<p><b>黑潮港 · 装备与物资</b>　主菜单选择「经典五波」后点「黑潮港」选择起点。M 或暂停查看战区，靠近蓝灯按 G 或触屏提示启闭闸门、升降挡板。橙线封闭，青线放行，蓝点标记楼梯。站立可越过挡板射击，蹲下换弹。挡住行程时机关自动反向。</p>';
    words+='<p><b>推进</b>　跟随青色箭头和地面光点，进入信标圈坚守 1.65 秒。第三波射击红色中继或断电。第五波前往北部。M 点选区域与设施，按 L 或触屏使用。橙色空圈是残留情报，扩散圈是枪声。敌军不足四人时会定期扫描。主菜单战区图可切换原地驻守。</p>';
    words+='<p>守住黑潮港，击退五波空地部队。瞄准头部或发光核心。最后一波先打掉为首领供能的紫线护卫。</p>';
    words+='<p><b>出发前</b>　军械库选枪 → 改装工坊 → 选插槽。原厂可撤下配件，保存蓝图后仍需确认带入。方案只在下一局生效。旧战术记录 '+fmt(pref.tacticalBest[pref.difficulty])+' 分。</p>';
    words+='<p><b>战术</b>　长按 F 搜索身边的出发补给。Tab 或 B 管理装备，点物品再点目标，或直接拖放。取回配件后选择安装，点已装插槽可拆下。1 / 2 主武器，3 手枪，滚轮仅切换携带枪械。同弹种枪械共享备弹，手枪使用轻型弹，枪内余弹随枪转移。雷达空心小方块标记附近物资，金色为保险箱。黄色箱一次补至当前弹种配额，军需和医疗站各两次。全枪耗尽时长按换弹 3 秒，救援发放 8 发 K9 临时弹。冷却 16 秒，无法退弹或带出，换弹时清除。</p>';
    words+='<p>实体甲不自愈，板可替换，维修包优先修耐久比例最低的头盔或衣。K 快速用药或取消，开火、受击或冲刺会中断。青色十字提供急救包。波间物资自选，装备和消耗延续。16 / 24 / 32 kg 逐档降低移速与举镜速度，增加耗体，最高 40 kg。风暴清弹并攻击 26 米内无遮挡敌人。木板可穿透，混凝土挡弹，烟雾阻挡视野。</p>';
    words+='<p><b>街机</b>　B 自由切换 14 把枪，无限备弹，过波恢复，脱战回盾，青色十字回血。二段跳，Shift 冲刺，风暴全图打击。</p>';
    words+=rows([['移动与转向','WASD · 鼠标'],['开火与瞄准','左键或 J · 右键'],['战术 / 背包 · 治疗','Tab 或 B · K'],['侧挂开关','N'],['街机 / 快捷切换','1–0、-、=、[、]'],['射击模式 / MG3 变速','T / Y'],['换弹 / 补给','R / 按住 F'],['疾跑 / 狙击镜内屏息','按住 Shift'],['静步 / 趴下','按住 Alt / Z'],['蹲起 / 疾跑中滑铲','C 或 Ctrl'],['跳跃 / 翻上低掩体','空格'],['左右探头 / 换肩','按住 Q 或 E / H'],['近战 / 检视','V / I'],['释放风暴','能量满时按 X'],['暂停','Esc 或 P']]);
    words+='<p>战术模式下狙击枪需要逐发点击。无法锁定鼠标时，拖动画面或按方向键瞄准。触屏建议横屏，拖动开火键跟枪，点闪电圆环释放风暴，点 ··· 展开战术操作。</p>'+btn('back','知道了',true)
  }
  if(id==='pause'&&s.mode!=='classic')words+=pauseMode();
  else if(id==='pause'){
    words+='<p>'+(s.tactical?'战术':'街机')+' · '+dims[s.level]+'　/　第 '+s.wave+' 波　/　已击破 '+s.kills+' 个</p>'+btn('continue','继续行动',true)+btn('chart','战区图 · M')+btn('armory','军械库')+btn('guide','操作指南')+btn('settings','游戏设置')+btn('restart','重新开始')+btn('menu','返回主菜单')
  }
  if(id==='upgrade'){
    if(s.tactical){
      const [key,n]=reservePack();
      words+='<p>第 '+s.wave+' 波已清除。可先领取一份物资，再选强化继续。装备和伤势保留。</p><div id="ration">'+btn('ration-ammo',catalog[key].name+' +'+rationSize(n))+btn('ration-aid','急救包')+btn('ration-plate','护甲板')+'</div>'
    }else words+='<p>第 '+s.wave+' 波已清除。选择一项强化，进入下一波。护盾将充满，生命恢复 32 点，弹药补满。</p>';
    words+='<div class="choices">'+s.offers.map((id,i)=>{
      let [pic,name,info]=skills[id];
      if(s.tactical){
        if(id===1){name='复合护甲';info='获得一块护甲板，空槽自动安装'}
        if(id===2)info='容量提高，狙击 +3、手枪 +4、其他 +12';
        if(id===3)info='每次击破恢复 2 点生命'
      }
      return '<button class="choice" data-do="boost'+i+'">'+icon(pic)+'<b>'+name+'</b><small>'+info+'</small></button>'
    }).join('')+'</div>'
  }
  if(id==='victory'||id==='lost'){
    words+=dossier.summary(manifest.data.book.reports[0]?.id===s.run.id?manifest.data.book.reports[0]:s.freeze)+'<strong class="stat">'+fmt(s.score)+'</strong><p>'+dims[s.level]+'　/　'+(s.record?'刷新最高分':'最高分 '+fmt(bestList()[s.level]))+'</p>';
    words+=rows([['波次',s.wave+' / 5'],['消灭目标',s.kills],['最高连破',s.best],['直接命中率',round(s.hits/max(1,s.bullets)*100)+'%'],['爆头 / 核心命中',s.headshots+' / '+(s.tags-s.headshots)],['有效伤害',s.damage],['穿透命中 / 近战命中',s.pierced+' / '+s.melees]]);
    if(s.tactical){
      const r=G.counts;
      words+=rows([['搜箱数 / 拾取次数 / 丢弃次数',r.search+' / '+r.pick+' / '+r.drop],['治疗 / 维修',r.heal+' / '+r.repair],['护甲吸收',r.absorbed],['携带估值',burden('value')]])
    }
    words+=btn('restart','再来一次',true)+btn('menu','返回主菜单')
  }
  if(id==='error'){
    words+='<p>请用支持 WebGL 的浏览器，开启硬件加速后重新载入。</p>'+btn('menu','返回主菜单')
  }
  panel=id;modal.dataset.screen=id;content.innerHTML=words;
  if(!modal.open)modal.showModal();
  modal.scrollTop=0;modal.focus()
}
function closeModal(){modal.close();panel=''}
function home(){
  if(s.registered&&manifest.data.active&&!sortie.finish('放弃'))return dossier.retry();
  if(live)leaveField();manifest.free();
  closeModal();state='menu';unlock();resetInput();
  overlay.hidden=true;front.hidden=false;sync();lobby.reset()
}
function proceed(){
  closeModal();front.hidden=true;overlay.hidden=false;
  state='play';resetInput();lock();lastFrame=performance.now()
}
function back(){
  if(panel==='brief9'||s.match&&panel==='debrief'&&!manifest.data.active)return home();
  if(['shop9','map9','load9'].includes(panel))return proceed();
  if(panel==='archive')return dossier.close();
  if(['depot','journal'].includes(panel))return depot.back();
  if(['outfit','teamSetup','blocked','summary'].includes(panel)){home();return}
  if(['lab','respawn','roster'].includes(panel)){proceed();return}
  if(panel==='abandon'){openScreen('pause');return}
  if(panel==='chart'&&returnTo==='pause'){proceed();return}
  if(panel==='pause'){proceed();return}
  if(panel==='settings'||panel==='guide'||panel==='chart'){
    if(returnTo==='pause')openScreen('pause');else home()
  }else if(panel==='error')home()
}
function pause(){if(state==='play'){Sound.quiet(true);resetInput();openScreen('pause')}}
let preparing;
async function prepare(){
  if(live)return;
  if(!preparing)preparing=Promise.all([$('#backdrop').decode(),$('#hull').decode(),$('#grit').decode(),$('#wearB').decode(),document.fonts.ready,new Promise(requestAnimationFrame)])
    .then(()=>{build();live=true}).finally(()=>{preparing=null});
  return preparing
}
async function start(mode='classic',opts={}){
  if(state==='loading'||!Object.hasOwn(formats,mode))return;
  if(expedition(mode))opts={...opts,practice:!!opts.practice||opts.seed!=null};
  if(s.registered&&manifest.data.active&&!sortie.finish('放弃'))return dossier.retry();
  if(s.registered){manifest.free();s.registered=false}
  closeModal();state='loading';$('#start b').textContent='正在载入';
  lock();
  try{
    const ranked=mode==='classic'||mode==='team'||expedition(mode)&&!opts.practice;
    if(ranked&&(!await manifest.acquire()||!manifest.recover()))throw Error('档案被占用');
    await prepare();
    await lobby.depart(mode,opts);
    // Until the first complete frame exists, stock remains the sole owner.
    // The simulation receives a detached preview under the same writer lease.
    resetGame(mode,opts);render(.016);
    if(mode==='raid'&&!opts.practice&&!manifest.begin(opts.load.map(o=>o.pid),opts.id))throw Error('出发写入失败');
    if(ranked&&!manifest.enter(s.run))throw Error('档案写入失败');
    s.registered=ranked;proceed()
  }catch(err){
    console.warn(err);state='menu';unlock();resetInput();
    if(live&&state==='menu'&&(s.raid||s.lab||s.team||s.match))leaveField();
    manifest.free()
    openScreen('error')
  }finally{syncMode()}
}
function fullscreen(){
  if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});
  else if(document.documentElement.requestFullscreen)document.documentElement.requestFullscreen().catch(()=>{});
  else if(document.webkitFullscreenElement)document.webkitExitFullscreen();
  else document.documentElement.webkitRequestFullscreen?.()
}
function act(key){
  if(state==='loading')return;
  Sound.unlock();
  if(key==='diagnose9'){
    const ctx=display?.getContext();
    const data={release:"Beta 7",render:environment?.lit?.diagnostics,version:VERSION_NUMBER,mode:s.mode,quality:pref.quality,viewport:[innerWidth,innerHeight],
      buffer:ctx&&[ctx.drawingBufferWidth,ctx.drawingBufferHeight],depth:ctx?.getParameter(ctx.DEPTH_BITS),
      msaa:ctx?.getContextAttributes()?.antialias,eye:camera?.position.toArray(),angles:camera?.rotation.toArray(),
      fov:camera?.fov,scale:density,weather:s.climate?.id,wet:s.climate?.wet,time:s.time,seat:s.driver?.cam};
    const a=document.createElement('a');
    a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));
    a.download='skybreak-visual-beta1.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);return
  }
  if(briefing.action(key)||action9(key)||modeAction(key))return;
  if((key==='advance'||key==='hold')&&state==='menu'){
    pref.advance=key==='advance';save();sync();openScreen('chart')
  }
  if(panel==='chart'&&state==='paused'&&(key.startsWith('nav')||key.startsWith('pin')||key==='autoRoute')){
    if(s.raid)s.raid.navigate=key==='autoRoute'?'normal':'manual';
    if(key.startsWith('pin'))town.target=stationById(key.slice(3));
    else if(key.startsWith('nav')){
      const zone=sectors[Number(key.slice(3))];
      town.target={pos:new V(...zone.entry),name:zone.name}
    }else town.target=null;
    if(s.raid)raidGuide();else planGuide();proceed();return
  }
  if(key==='chart')openScreen('chart');
  if(key.startsWith('drop')&&state==='menu'){drop=Number(key.slice(4));home()}
  if(key==='sound'){pref.mute=!pref.mute;sync();save()}
  if(key==='raise'||key==='lower'){
    pref.difficulty=(pref.difficulty+(key==='raise'?1:2))%3;sync();save()
  }
  if(state==='menu'&&(key==='tactical'||key==='arcade')){pref.tactical=key==='tactical';sync();save()}
  if(key==='full')fullscreen();
  if(key==='start'||key==='restart'){start();return}
  if(key==='settings'||key==='guide')openScreen(key);
  if(key==='armory')locker.open();
  if(key==='pack')openPack();
  if(key.startsWith('ration-'))requisition(key.slice(7));
  if(key==='rate')burstMode();
  if(key==='pause')pause();
  if(key==='continue')proceed();
  if(key==='back')back();
  if(key==='menu')home();
  if(key.startsWith('boost')&&panel==='upgrade'){upgrade(+key.slice(-1));proceed();return}
  Sound.cue('click')
}
document.addEventListener('click',e=>{
  const btn=e.target.closest('button[data-do]');if(btn)act(btn.dataset.do)
});
modal.oncancel=e=>{e.preventDefault();back()};
modal.onclick=e=>{if(e.target===modal)back()};
content.oninput=e=>{
  const n=e.target,k=n.dataset.opt;if(!k)return;
  pref[k]=n.type==='checkbox'?n.checked:n.type==='range'?+n.value:n.value;
  if(k==='quality'){
    density=1;resize();
    if(state==='paused'&&live)render(0)
  }
  sync();save()
};
const keys={KeyW:'forward',KeyS:'back',KeyA:'left',KeyD:'right',ArrowLeft:'l',ArrowRight:'r',ArrowUp:'u',ArrowDown:'d',KeyJ:'fire',
 ShiftLeft:'sprint',ShiftRight:'sprint',AltLeft:'silent',AltRight:'silent',KeyQ:'leanL',KeyE:'leanR',KeyF:'use',KeyR:'recover'};
window.onkeydown=e=>{
  if(e.metaKey||((e.altKey||e.ctrlKey)&&state!=='play'))return;
  const code=e.code;
  if(pouch.open){
    if(['Tab','Escape','KeyB'].includes(code)){e.preventDefault();if(!e.repeat)closePack()}
    return
  }
  if($('#rack').open){locker.key(e);return}
  if(modal.open){
    if(!e.repeat&&((code==='KeyM'&&panel==='map9')||(['Tab','KeyB'].includes(code)&&['shop9','load9'].includes(panel)))){e.preventDefault();proceed();return}
    if(!e.repeat&&panel==='lab'&&['Tab','KeyB'].includes(code)){e.preventDefault();proceed();return}
    if(!e.repeat&&code==='KeyM'&&panel==='chart')back();
    if(!e.repeat&&code==='KeyP'&&panel==='pause')proceed();
    if(!e.repeat&&panel==='upgrade'&&/^Digit[123]$/.test(code))act('boost'+(Number(code.at(-1))-1));
    return
  }
  if(state==='menu'&&code==='Enter'&&!e.target.closest('button')&&!e.repeat){act('start');return}
  if(state!=='play')return;
  e.preventDefault();
  if(e.repeat)return;
  if(s.match&&key9(code))return;
  if(code==='KeyO'&&(s.driver||fleet.closest())){fleet.action('ride');return}
  if(s.lab?.yard&&code==='KeyB'){portUI.yard();return}
  if(s.driver){
    if(['KeyW','KeyS','KeyA','KeyD'].includes(code))input[keys[code]]=true;
    if(code==='Space')input.hand=true;
    if(code==='KeyT')fleet.action('cam');
    if(code==='KeyN')fleet.action('lights');
    if(code==='KeyP'||code==='Escape')pause();
    if(code==='KeyM'&&s.raid)openScreen('chart');
    return
  }
  if((s.team||s.lab)&&['KeyB','Tab','KeyM','KeyK','KeyL','KeyX'].includes(code)){
    if(['KeyB','Tab','KeyM'].includes(code))modePanel(code);return
  }
  if(s.team?.me.dead&&!['KeyP','Escape'].includes(code))return;
  if(keys[code])input[keys[code]]=true;
  if(code==='KeyU'){abilityKit.activate();return}
  if(code==='Escape'&&abilityKit.abort())return;
  if(code==='KeyJ')p.shot=true;
  if(code==='Space')jump();
  if(code==='ShiftLeft'||code==='ShiftRight')dash();
  if(code==='KeyL')activateStation();
  if(code==='KeyG')operate();
  if(code==='KeyM')openScreen('chart');
  if(code==='KeyX')storm();
  if(['ControlLeft','ControlRight','KeyC'].includes(code))toggleCrouch();
  if(code==='KeyZ')toggleProne();
  if(code==='KeyH')switchShoulder();
  if(code==='KeyV')melee();
  if(code==='KeyI')inspectWeapon();
  if(code==='KeyT')fireMode();
  if(code==='KeyR')reload();
  if(code==='KeyB')s.tactical?openPack():locker.open();
  if(code==='Tab'&&s.tactical)openPack();
  if(code==='KeyN')toggleRail();
  if(code==='KeyK'&&s.tactical)quickMed();
  if(code==='KeyY')burstMode();
  if(hotkeys.includes(code))s.tactical?selectSlot(hands[hotkeys.indexOf(code)]):swap(hotkeys.indexOf(code));
  if(code==='KeyP'||code==='Escape')pause()
};
window.onkeyup=e=>{if(e.code==='Space')input.hand=false;if(e.code==='KeyO')input.board=false;if(e.code==='Tab')$('#scores').hidden=true;if(keys[e.code])input[keys[e.code]]=false};
window.onblur=pause;document.onvisibilitychange=()=>{Sound.visibility();if(document.hidden){pause();Sound.hush();window.speechSynthesis?.cancel()}};
cv.oncontextmenu=e=>e.preventDefault();
cv.onwheel=e=>{if(state==='play'&&!s.driver)cycleSlot(e.deltaY<0?-1:1)};
function look(x,y,mobile){
  const sens=pref.sensitivity*(mobile?2.55/min(H,W):.00228)*(1-(wield().lens?.81:.4)*p.aim);
  if(s.driver)return fleet.look(x*sens,y*sens);
  p.yaw+=x*sens;p.pitch=clamp(p.pitch-y*sens,-1.35,1.4);
  p.turn=clamp(p.turn+x*sens*4,-1,1);p.lift=clamp(p.lift+y*sens*4,-1,1)
}
document.onmousemove=e=>{
  if(locked&&state==='play')look(e.movementX,e.movementY,false)
};
function pointer(el,down,move,up){
  let id=null,x,y;
  el.onpointerdown=e=>{
    if(state!=='play'||id!==null)return;
    if(e.pointerType!=='mouse')e.preventDefault();
    id=e.pointerId;x=e.clientX;y=e.clientY;
    if(!locked)try{el.setPointerCapture(id)}catch{}
    down(e)
  };
  el.onpointermove=e=>{
    if(state!=='play'||id!==e.pointerId)return;
    move(e,e.clientX-x,e.clientY-y);x=e.clientX;y=e.clientY
  };
  el.onlostpointercapture=el.onpointercancel=el.onpointerup=e=>{
    if(id!==e.pointerId)return;id=null;up(e)
  }
}
function stormButton(e){
  if(s.lab||s.team||s.match||s.driver)return false;
  const v=W<H,sc=clamp(min(W/1370,H/789),v?.75:.63,1.75);
  return hypot(e.clientX-W/2,e.clientY-H+(v?119:69)*sc)<36*sc
}
document.addEventListener('pointerdown',e=>{if(e.pointerType==='touch')document.body.classList.add('touch')},true);
let draggedStorm=false;
pointer(cv,e=>{
  if(e.pointerType!=='mouse'){
    draggedStorm=stormButton(e);
    if(draggedStorm)storm()
  }
},(e,x,y)=>{
  if(!locked&&!draggedStorm)look(x,y,e.pointerType==='touch')
},()=>{draggedStorm=false});
cv.onmousedown=e=>{
  if(state!=='play'||s.driver||s.match&&(!s.match.live||s.match.me.dead||s.match.me.air)||e.sourceCapabilities?.firesTouchEvents)return;
  if(e.button===0){input.fire=true;p.shot=true}
  if(e.button===2)input.aim=true
};
document.onmouseup=e=>{
  if(e.button===0)input.fire=false;
  if(e.button===2)input.aim=false
};
function switchShoulder(){
  if(p.vault||p.melee||p.reload||p.swap)return;
  p.shoulder*=-1;Sound.cue('cloth')
}
function joystick(e){
  const rect=pad.getBoundingClientRect(),r=rect.width*.5;
  const x=e.clientX-rect.x-r,y=e.clientY-rect.y-r,den=max(r*.73,hypot(x,y));
  input.x=x/den;input.y=-y/den;
  pad.firstElementChild.style.transform='translate('+input.x*r*.6+'px,'+(-input.y)*r*.6+'px)'
}
pointer(pad,joystick,joystick,()=>{input.x=input.y=0;pad.firstElementChild.style.transform=''});
$$('[data-touch]').forEach(button=>{
  const key=button.dataset.touch;
  pointer(button,()=>{
    button.classList.add('pressed');
    if(s.match&&(!s.match.live||s.match.me.dead||s.match.me.air)){if(key==='jump')key9('Space');return}
    if(key==='fire'){p.shot=true;input.fire=true}
    if(key==='station')activateStation();
    if(key==='gate')operate();
    if(key==='aim')p.zoom=!p.zoom;
    if(key==='swap')cycleSlot();if(key==='jump')jump();
    if(key==='reload'){input.recover=true;reload()}
    if(key==='medicine'&&s.tactical&&!s.team&&!s.lab)quickMed();
    if(key==='rail')toggleRail();
    if(key==='dash'){input.sprint=true;dash()}
    if(['use','leanL','leanR','silent'].includes(key))input[key]=true;
    if(key==='more')$('#extra').hidden=!$('#extra').hidden;
    if(key==='crouch')toggleCrouch();
    if(key==='prone')toggleProne();
    if(key==='melee')melee();
    if(key==='inspect')inspectWeapon();
    if(key==='shoulder')switchShoulder();
    if(key==='mode')fireMode()
  },(e,x,y)=>{if(key==='fire')look(x,y,true)},()=>{
    if(['fire','use','leanL','leanR','silent'].includes(key))input[key]=false;
    if(key==='dash')input.sprint=false;
    if(key==='reload')input.recover=false;
    button.classList.toggle('pressed',key==='aim'&&p.zoom)
  })
});
let samples=0,cost=0,rescaleAfter=0;
function loop(now){
  const elapsed=max(0,(now-lastFrame)*.001);lastFrame=now;
  const dt=min(.13,elapsed);
  if(state==='play'){
    const count=s.match?1:max(1,ceil(dt*100));
    for(let i=0;i<count&&state==='play';i++)tick(s.match?elapsed:dt/count);
    render(dt);
    if(pref.quality==='auto'){
      samples++;cost+=min(elapsed,.25);
      if(samples>42){
        const avg=cost/samples;
        const newDensity=clamp(density+(avg>.033?-.085:avg<.019?.04:0),low?.89:.82,1);
        if(newDensity!==density&&now>=rescaleAfter){density=newDensity;resize();rescaleAfter=now+2300}
        samples=cost=0
      }
    }
  }
  if(state==='menu')lobby.frame(now);
  Sound.exertion(state==='play'?p.sprint:0,p.stamina??100,p.breath||0);
  Sound.tick(dt,state==='play',s.wave||1,p.move||0,!!p.dash,(p.hp||0)/100);
  requestAnimationFrame(loop)
}
for(let i=0;i<26;i++){
  const mote=document.createElement('i');
  mote.style.cssText='top:'+random()*150+'%;opacity:'+(.22+random()*.58)+';animation-delay:-'+random()*13+'s;animation-duration:'+(6+random()*9)+'s';
  $('.specks').appendChild(mote)
}
window.onresize=()=>{
  if(s.driver)resetInput();
  if($('#rack').open)locker.request();else resize()
};
// First open only. Keep the underlying hub inert through the fade and debounce.
function showCover(){
  const gate=document.createElement('section');
  gate.id='introGate';gate.setAttribute('aria-label','破空行动');
  gate.innerHTML='<div class="welcome"><button id="enterGame"><span>'+icon('play')+'进入游戏</span></button></div><small>SKYBREAK　 /　 云港行动</small>';
  const art=$('#cover').cloneNode(false);
  art.removeAttribute('id');
  gate.prepend(art);
  gate.querySelector('.welcome').prepend($('#navigation h1').cloneNode(true));
  if(!pref.reduced)gate.append($('.specks').cloneNode(true));
  else gate.style.transition='none';
  document.body.append(gate);
  front.inert=true;
  const button=$('#enterGame');
  let entering=false;
  const key=e=>{
    e.stopImmediatePropagation();
    if(e.code==='Enter'||e.code==='NumpadEnter'||e.code==='Space'){
      e.preventDefault();
      if(!e.repeat&&!entering)button.click()
    }
  };
  window.addEventListener('keydown',key,true);
  button.addEventListener('click',e=>{
    e.stopPropagation();
    if(entering)return;
    entering=true;
    button.disabled=true;
    gate.classList.add('leaving');
    requestAnimationFrame(loop);
    setTimeout(()=>{
      window.removeEventListener('keydown',key,true);
      gate.remove();front.inert=false
    },450)
  },{once:true})
}
resize();sync();lobby.update();showCover()
