const modal=$('#modal'),content=$('#content'),front=$('#front'),overlay=$('#overlay'),pad=$('#pad');
const icon=id=>'<svg><use href="#'+id+'"/></svg>';
let panel='',returnTo='',locked=false,live=false;
if(matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0)document.body.classList.add('touch');
function sync(){
  syncMode();briefing.sync();
  $('#currentGun').textContent=guns[primaryGun()].name;
  Sound.set(pref.mute?0:pref.fx,pref.mute?0:pref.music,pref.mute?0:pref.voice,pref.dynamics,pref.mute?0:pref.lobbyMusic);
  const audio=$('[data-do=sound]');
  audio.innerHTML=icon(pref.mute?'silent':'sound');audio.setAttribute('aria-label',pref.mute?'开启声音':'静音');
  $('[data-do=full]').hidden=!(document.fullscreenEnabled||document.webkitFullscreenEnabled)
}
const heldPointers=new Map();
function resetInput(){
  veil.cancel();
  for(const release of [...heldPointers.values()])release();
  portUI.reset();
  $('#scores').hidden=true;
  for(let k of Object.keys(input))delete input[k];
  p.shot=p.zoom=false;p.burst=p.finger=0;$('#extra').hidden=true;pad.firstElementChild.style.transform='';
  $$('.pressed').forEach(n=>n.classList.remove('pressed'))
}
// Keyboard shortcuts change the prompts, not the last pointing device.
// Requesting lock after closing the pack can divert the next touch to the canvas.
let touchPointer=false;
document.addEventListener('pointerdown',e=>{
  if(e.isTrusted&&!e.sourceCapabilities?.firesTouchEvents&&e.pointerType==='mouse'&&!heldPointers.size){
    const resume=touchPointer;
    touchPointer=false;
    if(resume&&state==='play'&&e.target===cv)queueMicrotask(lock)
  }
},true);
function lock(){
  if(touchPointer||touch()||!cv.requestPointerLock||document.pointerLockElement===cv)return;
  try{cv.requestPointerLock()?.catch(()=>{})}catch{}
}
function unlock(){
  if(document.pointerLockElement)document.exitPointerLock();
  locked=false
}
document.onpointerlockchange=()=>{
  if(document.pointerLockElement===cv){
    if(state==='menu'||state==='paused'||touch()){unlock();return}
    locked=true
  }else if(locked){locked=false;if(state==='play')pause()}
};
const btn=(name,msg,hot=false)=>'<button class="btn'+(hot?' hot':'')+'" data-do="'+name+'">'+msg+'</button>';
const rows=arr=>arr.map(([k,v])=>'<div class="row"><span>'+k+'</span><b>'+v+'</b></div>').join('');
function showPanel(id,words){
  modal.classList.toggle('shore',state==='menu'||state==='result');
  panel=id;modal.dataset.screen=id;content.innerHTML=words;
  if(!modal.open)modal.showModal();
  // A deployment sheet signals intent. Do not build the entire port
  // while the player is watching the operator or browsing the roster.
  if(['outfit','teamSetup','rulesUI','brief9'].includes(id))warmField()
  modal.scrollTop=0
}
function openScreen(id){
  if(id==='chart'&&s.raid?.lesson){pause();return}
  if(state==='menu')returnTo='menu';
  if(state==='play'){
    returnTo='pause';state='paused';crossfire.frame();unlock();resetInput()
  }
  const sub=['guide','settings','chart'].includes(id);
  let words=sub?'<button class="close" aria-label="返回" data-do="back">'+icon('close')+'</button>':'';
  const title={chart:state==='menu'?'黑潮港 · 选择部署点':'黑潮港 · 战区图',pause:'行动暂停',settings:'游戏设置',guide:'操作指南',upgrade:'选择强化',victory:'行动成功',lost:'行动失败',error:'无法启动游戏'};
  words+='<h2>'+title[id]+'</h2>';
  if(id==='settings'){options7.enter();words+=options7.html()}
  if(id==='chart'){
    if(s.raid&&state==='paused')s.raid.mapSeen=true;
    words+=commandMap(state==='menu')
  }
  if(id==='guide'){
    let reference='<p><b>触控</b>　左侧摇杆移动，空白区拖动转向，按住橙键开火。可在设置的操控组切换左右手、编辑五个常用键并分别保存横竖布局。点「···」打开探头、卧倒、近战等操作。进入设置会暂停本地对局。</p><p>瞄门互动开关，低头对准遗物取物。「切换」改变当前目标，「背包」选择物资。爆破长按互动完成部署或解除，阵亡点切换观战。撤离接应启动后保持在圈内。</p>';

    reference+=modeGuide;
    reference+='<p><b>交火反馈</b>　按 I 或触屏「检视」检查武器。标准桌面靶场还会显示最近 20 个弹着点。开火或瞄准可立即中断。换弹时，青色环表示战术换弹，琥珀色环表示还需上膛，环内为剩余秒数。蓝盾是护甲吸收，橙色裂盾为破甲，上方金色尖角标记头部或核心。三道白色短线表示子弹从身边经过，红色弧线指示受击方位。可在「画面与字幕」调节。</p>';
    reference+='<p><b>黑潮港 · 装备与物资</b>　选择「经典五波」后点「调整」选择起点。M 或暂停查看战区，靠近蓝灯按 G 或触屏提示启闭闸门、升降挡板。橙线封闭，青线放行，蓝点标记楼梯。站立可越过挡板射击，蹲下换弹。挡住行程时机关自动反向。</p>';
    reference+='<p><b>推进</b>　跟随青色箭头和地面光点，进入信标圈坚守 1.65 秒。第三波射击红色中继或断电。第五波前往北部。M 点选区域与设施，按 L 或触屏使用。橙色空圈是残留情报，扩散圈是枪声。敌军不足四人时会定期扫描。主菜单战区图可切换原地驻守。</p>';
    reference+='<p>守住黑潮港，击退五波空地部队。瞄准头部或发光核心。最后一波先打掉为首领供能的紫线护卫。</p>';
    reference+='<p><b>出发前</b>　军械库选枪 → 枪械改装 → 选插槽。原厂可撤下配件，保存蓝图后仍需确认带入。方案只在下一局生效。旧战术记录 '+fmt(pref.tacticalBest[pref.difficulty])+' 分。</p>';
    reference+='<p><b>战术</b>　长按 F 搜索身边的出发补给。Tab 或 B 管理装备，点物品再点目标，或直接拖放。取回配件后选择安装，点已装插槽可拆下。1 / 2 主武器，3 手枪，滚轮仅切换携带枪械。同弹种枪械共享备弹，手枪使用轻型弹，枪内余弹随枪转移。雷达空心小方块标记附近物资，金色为保险箱。黄色箱一次补至当前弹种配额，军需和医疗站各两次。全枪耗尽时长按换弹 3 秒，救援发放 8 发 K9 临时弹。冷却 16 秒，无法退弹或带出，换弹时清除。</p>';
    reference+='<p>实体甲不自愈，板可替换，维修包优先修耐久比例最低的头盔或衣。K 快速用药或取消，开火、受击或冲刺会中断。青色十字提供急救包。波间物资自选，装备和消耗延续。16 / 24 / 32 kg 逐档降低移速与举镜速度，增加耗体，最高 40 kg。风暴清弹并攻击 26 米内无遮挡敌人。木板可穿透，混凝土挡弹，烟雾阻挡视野。</p>';
    reference+='<p><b>街机</b>　B 自由切换 14 把枪，无限备弹，过波恢复，脱战回盾，青色十字回血。二段跳，Shift 冲刺，风暴全图打击。</p>';
    reference+=rows([['移动与转向','WASD · 鼠标'],['开火与瞄准','左键或 J · 右键'],['战术 / 背包 · 治疗','Tab 或 B · K'],['侧挂开关','N'],['街机 / 快捷切换','1–0、-、=、[、]'],['射击模式 / MG3 变速','T / Y'],['换弹 / 补给','R / 按住 F'],['疾跑 / 狙击镜内屏息','按住 Shift'],['静步 / 趴下','按住 Alt / Z'],['蹲起 / 疾跑中滑铲','C 或 Ctrl'],['跳跃 / 翻上低掩体','空格'],['左右探头 / 换肩','按住 Q 或 E / H'],['近战 / 检视','V / I'],['释放风暴','能量满时按 X'],['暂停','Esc 或 P']]);
    reference+='<p>港区战术装备　4 烟幕阻断视线，5 声诱吸引丢失目标的步兵，6 震荡打断附近步兵。左键或 J 投掷，右键取消，滚轮切换。触屏点「···」选择，开火投出，瞄准取消。经典战术每波、黑潮撤离每局各一枚，猎网各两枚。</p>';
    reference+='<p>战术模式下狙击枪需要逐发点击。无法锁定鼠标时，拖动画面或按方向键瞄准。触屏建议横屏，拖动开火键跟枪，点闪电圆环释放风暴，点 ··· 展开战术操作。</p>';
    words+=fieldGuide.render(reference)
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
    if(s.mission?.chapter===6&&s.mission.passed){
      const reply=['','船队已收到信号','前船通过外湾','医疗船已跟上','最后一段航道，等待放行'][s.wave];
      words+='<div class="watchNews">塔台回执　'+s.wave+' / 5　 ·　'+reply+'</div>'
    }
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
    words+=turnaround.result();
    if(s.run.chapter===6)words+=silverline.report(s.freeze)+watchroom.news(manifest.data.book.reports[0]);
    words+='<p>本局装备不带回 · 仓库无消耗</p>'+btn('prepare7','调整五波')+'<details class="uxReport"><summary>成绩与战报</summary>';
    words+=dossier.summary(manifest.data.book.reports[0]?.id===s.run.id?manifest.data.book.reports[0]:s.freeze)+'<strong class="stat">'+fmt(s.score)+'</strong><p>'+dims[s.level]+'　/　'+(s.record?'刷新最高分':'最高分 '+fmt(bestList()[s.level]))+'</p>';
    words+=rows([['波次',s.wave+' / 5'],['消灭目标',s.kills],['最高连破',s.best],['直接命中率',round(s.hits/max(1,s.bullets)*100)+'%'],['爆头 / 核心命中',s.headshots+' / '+(s.tags-s.headshots)],['有效伤害',s.damage],['穿透命中 / 近战命中',s.pierced+' / '+s.melees]]);
    if(s.tactical){
      const r=G.counts;
      words+=rows([['搜箱数 / 拾取次数 / 丢弃次数',r.search+' / '+r.pick+' / '+r.drop],['治疗 / 维修',r.heal+' / '+r.repair],['护甲吸收',r.absorbed],['携带估值',burden('value')]])
    }
    words+='</details>'+btn('menu','返回主菜单')
  }
  if(id==='error'){
    words+='<p>'+escapeText(start.issue||'请用支持 WebGL 的浏览器，开启硬件加速后重新载入。')+'</p>'+btn('menu','返回主菜单');
    start.issue=''
  }
  showPanel(id,words);modal.focus();
  if(id==='settings')options7.sample()
}
function closeModal(){harborRooms.release();Sound.stopPreview();modal.close();panel=''}
function home(){
  if(s.registered&&manifest.data.active&&!sortie.finish('放弃'))return dossier.retry();
  touchPlan.clear();if(live)leaveField();manifest.free();
  closeModal();state='menu';unlock();resetInput();
  overlay.hidden=true;front.hidden=false;sync();lobby.reset()
}
function proceed(){
  closeModal();front.hidden=true;overlay.hidden=false;
  state='play';resetInput();lock();lastFrame=performance.now()
}
function back(){
  if(panel==='homeport')return home();
  if(panel==='hunt')return s.hunt?.ends?home():proceed();
  if(s.hunt?.ends)return home();
  if(state==='menu'&&dispatchUI.back())return;
  if(s.match&&panel==='debrief'&&!manifest.data.active)return home();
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
function pause(){if(state==='play'){Sound.quiet(true,true);resetInput();openScreen('pause')}}
let preparing,warmQueued=false;
function warmField(){
  if(state!=='menu'||front.inert||live||preparing||warmQueued)return;
  warmQueued=true;
  const warm=()=>{
    warmQueued=false;
    if(state==='menu'&&!document.hidden&&!live&&!preparing)
      prepare().catch(e=>console.warn('战区预载失败',e))
  };
  if(window.requestIdleCallback)requestIdleCallback(warm,{timeout:48});
  else setTimeout(warm,0)
}
// Selecting a mode or pressing Deploy is an earlier signal than the sheet.
// A quick launch always joins prepare() directly, without waiting for idle.
$('#start').addEventListener('pointerdown',warmField,{passive:true});
$('#modes').addEventListener('click',e=>{if(e.target.closest('[data-do^="mode-"]'))warmField()});
async function prepare(){
  if(live)return;
  if(!preparing)preparing=build().then(()=>{live=true}).finally(()=>{preparing=null});
  return preparing
}
async function start(mode='classic',opts={}){
  if(state==='loading'||!Object.hasOwn(formats,mode))return;
  if(expedition(mode))opts={...opts,practice:!!opts.practice||opts.seed!=null};
  if(s.registered&&manifest.data.active&&!sortie.finish('放弃'))return dossier.retry();
  if(s.registered){manifest.free();s.registered=false}
  closeModal();state='loading';front.inert=true;$('#start b').textContent='正在载入';
  lock();
  try{
    const ranked=mode==='classic'||mode==='team'||expedition(mode)&&!opts.practice;
    if(ranked&&(!await manifest.acquire()||!manifest.recover()))throw Error('档案被占用');
    await prepare();
    await lobby.depart(mode,opts);
    // Until the first complete frame exists, stock remains the sole owner.
    // The simulation receives a detached preview under the same writer lease.
    resetGame(mode,opts);render(.016);
    if(s.tactical&&!s.match&&!s.team&&!s.lab&&!s.hunt)primePack();
    if(mode==='raid'&&!opts.practice&&!manifest.begin(opts.load.map(o=>o.pid),opts.id))throw Error('出发写入失败');
    if(ranked&&!manifest.enter(s.run))throw Error('档案写入失败');
    s.registered=ranked;proceed()
  }catch(err){
    start.issue=/档案|写入|占用/.test(err.message)?err.message+'。请先关闭其他游戏标签，检查存储权限与空间，在仓库刷新后再试。':'';
    console.warn(err);state='menu';unlock();resetInput();
    if(live&&state==='menu'&&(s.raid||s.lab||s.hunt||s.team||s.match))leaveField();
    manifest.free()
    openScreen('error')
  }finally{front.inert=false;syncMode()}
}
function fullscreen(){
  if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});
  else if(document.documentElement.requestFullscreen)document.documentElement.requestFullscreen().catch(()=>{});
  else if(document.webkitFullscreenElement)document.webkitExitFullscreen();
  else document.documentElement.webkitRequestFullscreen?.()
}
function act(key){
  if(state==='loading')return;
  if(key==='again10')return turnaround.replay();
  if(key.startsWith('port9-')&&panel==='homeport')return homeport.action(key.slice(6));
  if(key==='layout'&&panel!=='settings')return;
  // Start the audio graph on the trusted press below. Keyboard activation
  // and all non-pointer paths still work without any previous press.
  Sound.unlock();
  if(key==='diagnose9'){
    const ctx=display?.getContext();
    const data={release:"清晰行动 · 10 / recovery",render:environment?.lit?.diagnostics,version:VERSION_NUMBER,mode:s.mode,quality:pref.quality,viewport:[innerWidth,innerHeight],
      buffer:ctx&&[ctx.drawingBufferWidth,ctx.drawingBufferHeight],depth:ctx?.getParameter(ctx.DEPTH_BITS),
      msaa:ctx?.getContextAttributes()?.antialias,eye:camera?.position.toArray(),angles:camera?.rotation.toArray(),
      fov:camera?.fov,scale:density,weather:s.climate?.id,wet:s.climate?.wet,time:s.time,seat:s.driver?.cam};
    const a=document.createElement('a');
    a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));
    a.download='skybreak-visual-beta1.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);return
  }
  if(silverline.action(key)||induction.action(key)||fieldGuide.action(key)||dispatchUI.action(key)||options7.action(key)||briefing.action(key)||action9(key)||modeAction(key))return;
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
document.addEventListener('pointerdown',e=>{
  if(state==='menu'&&!front.inert&&e.target.closest('button[data-do]'))Sound.unlock()
},{passive:true});
document.addEventListener('click',e=>{
  const btn=e.target.closest('button[data-do]');if(btn)act(btn.dataset.do)
});
modal.oncancel=e=>{e.preventDefault();back()};
modal.onclick=e=>{if(e.target===modal)back()};
content.oninput=e=>options7.adjust(e.target);
const keys={KeyW:'forward',KeyS:'back',KeyA:'left',KeyD:'right',ArrowLeft:'l',ArrowRight:'r',ArrowUp:'u',ArrowDown:'d',KeyJ:'fire',
 ShiftLeft:'sprint',ShiftRight:'sprint',AltLeft:'silent',AltRight:'silent',KeyQ:'leanL',KeyE:'leanR',KeyF:'use',KeyR:'recover'};
window.onkeydown=e=>{
  if(e.metaKey||((e.altKey||e.ctrlKey)&&state!=='play'&&!pref.bindings[e.code]))return;
  const code=state==='play'||state==='paused'||pouch.open?clarity.code(e.code):e.code;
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
  if(state==='menu'&&code==='Escape'&&front.classList.contains('gallery')){lobby.reset();return}
  if(state==='menu'&&code==='Enter'&&!e.target.closest('button')&&!e.repeat){act('start');return}
  if(state!=='play')return;
  e.preventDefault();
  if(e.repeat)return;
  if(s.match&&key9(code))return;
  if(code==='KeyO'&&(s.driver||fleet.closest())){fleet.action('ride');return}
  if(['Digit4','Digit5','Digit6'].includes(code)&&veil.select(+code.at(-1)-4))return;
  if(code==='KeyJ'&&veil.fire())return;
  if(veil.holding()&&['Escape','KeyI','KeyU','KeyR','KeyV','KeyK','KeyF','Digit1','Digit2','Digit3'].includes(code)){
    veil.cancel();if(code==='Escape')return
  }
  if(s.hunt&&['KeyM','KeyL','KeyX'].includes(code))return;
  if(code==='KeyG'&&hunt.available()){hunt.menu();return}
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
window.onkeyup=e=>{const code=clarity.code(e.code);if(code==='Space')input.hand=false;if(code==='KeyO')input.board=false;if(code==='Tab')$('#scores').hidden=true;if(keys[code])input[keys[code]]=false};
window.onblur=()=>{resetInput();pause()};document.onvisibilitychange=()=>{Sound.visibility();if(document.hidden){pause();Sound.hush();window.speechSynthesis?.cancel()}};
cv.oncontextmenu=e=>e.preventDefault();
cv.onwheel=e=>{if(state==='play'&&!s.driver&&!veil.wheel(e.deltaY<0?-1:1))cycleSlot(e.deltaY<0?-1:1)};
function look(x,y,mobile){
  const sens=clarity.sensitivity(wield())*(mobile?2.55/min(H,W):.00228)*(1-(wield().lens?.81:.4)*p.aim);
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
    const grabbed=id;
    heldPointers.set(id,()=>{
      if(id!==grabbed)return;
      id=null;heldPointers.delete(grabbed);
      if(el.hasPointerCapture(grabbed))el.releasePointerCapture(grabbed);
      up(e)
    });
    down(e)
  };
  el.onpointermove=e=>{
    if(state!=='play'||id!==e.pointerId)return;
    move(e,e.clientX-x,e.clientY-y);x=e.clientX;y=e.clientY
  };
  el.onlostpointercapture=el.onpointercancel=el.onpointerup=e=>{
    if(id!==e.pointerId)return;heldPointers.delete(id);id=null;up(e)
  }
}
function stormButton(e){
  if(touch()||s.lab||s.hunt||s.team||s.match||s.driver)return false;
  const v=W<H,sc=clamp(min(W/1370,H/789),v?.75:.63,1.75);
  return hypot(e.clientX-W/2,e.clientY-H+(v?119:69)*sc)<36*sc
}
document.addEventListener('pointerdown',e=>{
  if(e.pointerType!=='touch')return;
  touchPointer=true;
  document.body.classList.add('touch');
  // A keyboard shortcut may have closed a modal and reacquired the mouse.
  // Release it without sending the active touch session back into pause.
  if(document.pointerLockElement===cv)unlock()
},true);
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
  if(e.button===0&&veil.fire())return;
  if(e.button===2&&veil.holding()){veil.cancel();return}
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
    if(key.startsWith('veil')){veil.select(+key.at(-1));$('#extra').hidden=true;return}
    if(key==='fire'&&veil.fire())return;
    if(veil.holding()&&['aim','swap','use','reload','medicine','melee','inspect'].includes(key)){
      veil.cancel();if(key==='aim')return
    }
    if(key==='fire'){p.shot=true;input.fire=true}
    if(key==='station')activateStation();
    if(key==='storm')storm();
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
// Keep the software driver off the input/compositor turn. A hardware
// renderer can submit directly on the refresh clock. Both use one GPU fence.
let bayTask=false;
function presentBase(now){
  if(bayTask||modal.open||$('#rack').open||document.hidden||outfit.opening)return;
  const draw=t=>{
    bayTask=false;
    if(state==='menu'&&!outfit.opening&&!front.querySelector('button:active')&&
       !navigator.scheduling?.isInputPending?.())lobby.frame(t)
  };
  if(!low||!window.requestIdleCallback||!front.classList.contains('live'))return draw(now);
  bayTask=true;
  requestIdleCallback(()=>draw(performance.now()),{timeout:40})
}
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
  if(state==="menu"){harborRooms.update(now);presentBase(now)}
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
  if(state==='play')resetInput();
  if($('#rack').open)locker.request();else resize()
};
// First open only. Keep the underlying hub inert through the fade and debounce.
function showCover(){
  const gate=$('#introGate');
  const art=gate.querySelector('img').cloneNode(false);
  art.id='cover';
  front.prepend(art);
  gate.querySelector('.gateWait').outerHTML='<button id="enterGame"><span>'+icon('play')+'进入游戏</span></button>';
  if(!pref.reduced)gate.append($('.specks').cloneNode(true));
  else gate.style.transition='none';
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
  // Share image decodes, renderer and lighting with the entry gesture.
  // No world construction, session, saves, playback or frame loop here.
  if(window.requestIdleCallback)requestIdleCallback(()=>{
    Sound.warm();
    if(!entering&&!document.hidden){
      portraits.preload(manifest.data.operator);
      prepareBay().catch(()=>{})
    }
  });
  button.addEventListener('click',e=>{
    e.stopPropagation();
    if(entering)return;
    entering=true;
    try{if(!history.state?.skybreak)history.pushState({skybreak:true},'')}catch{}
    button.disabled=true;
    gate.classList.add('leaving');
    prepareBay().catch(()=>{});portraits.preload(manifest.data.operator);
    Sound.unlock();
    requestAnimationFrame(loop);
    setTimeout(()=>{
      window.removeEventListener('keydown',key,true);
      gate.remove();front.inert=false
    },450)
  },{once:true})
}
touchPlan.setup();navigation7.setup();
$('#extra').append($('#touchRack'),$('#touchRate'),$('[data-touch=rail]'));
options7.clean();resize();sync();lobby.update();showCover()
