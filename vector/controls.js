const modal=$('#modal'),content=$('#content'),front=$('#front'),overlay=$('#overlay'),pad=$('#pad');
const icon=id=>'<svg><use href="#'+id+'"/></svg>';
let panel='',returnTo='',locked=false,live=false;
if(matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0)document.body.classList.add('touch');
function sync(){
  Sound.set(pref.mute?0:pref.fx,pref.mute?0:pref.music);
  const audio=$('[data-do=sound]');
  audio.innerHTML=icon(pref.mute?'silent':'sound');audio.setAttribute('aria-label',pref.mute?'开启声音':'静音');
  $('#level b').textContent=dims[pref.difficulty];
  $$('#level i').forEach((el,i)=>el.classList.toggle('dim',i>pref.difficulty));
  $('#best').textContent=fmt(pref.bests[pref.difficulty]);
  $('[data-do=full]').hidden=!(document.fullscreenEnabled||document.webkitFullscreenEnabled)
}
function resetInput(){
  for(let k of Object.keys(input))delete input[k];
  p.shot=p.zoom=false;pad.firstElementChild.style.transform='';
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
  const sub=['guide','settings'].includes(id);
  let words=sub?'<button class="close" aria-label="返回" data-do="back">'+icon('close')+'</button>':'';
  const title={pause:'行动暂停',settings:'游戏设置',guide:'操作指南',upgrade:'选择强化',victory:'行动成功',lost:'行动失败',error:'无法启动游戏'};
  words+='<h2>'+title[id]+'</h2>';
  if(id==='settings'){
    const range=(key,name,l=0,h=1)=>'<label class="row">'+name+'<input type="range" min="'+l+'" max="'+h+'" step=".05" data-opt="'+key+'" value="'+pref[key]+'"></label>';
    words+=range('sensitivity','视角灵敏度',.25,2.5)+range('music','背景音乐')+range('fx','音效');
    words+='<label class="row">画面精度<select data-opt="quality">'+['auto','ultra','high','low'].map((q,i)=>'<option value="'+q+'" '+(q===pref.quality?'selected':'')+'>'+['自动','超清 · 超采样','高清 · 实时反射','流畅'][i]+'</option>').join('')+'</select></label>';
    for(let [k,v] of [['mute','全部静音'],['shake','镜头晃动'],['assist','触屏与键盘辅助瞄准']]){
      words+='<label class="row">'+v+'<input type="checkbox" data-opt="'+k+'" '+(pref[k]?'checked':'')+'></label>'
    }
    words+='<p>高清与超清启用实时倒影。若画面卡顿，请切回自动或流畅。</p>'+btn('back','完成',true)
  }
  if(id==='guide'){
    words+='<p>守住云港，击破五波无人机。命中发光核心可造成额外伤害。躲开红色能量弹，护盾会在脱离攻击后恢复。青色十字能修复生命。</p>';
    words+=rows([['移动与转向','WASD · 鼠标'],['开火与聚焦','左键或 F · 右键'],['切换脉冲 / 电弧','Q、滚轮或 1 / 2'],['充能','R · 耗尽自动充能'],['二段跳与冲刺','空格 · Shift'],['释放风暴','能量满时按 E'],['暂停','Esc 或 P']]);
    words+='<p>无法锁定鼠标时，拖动画面或按方向键瞄准。触屏建议横屏，左手移动，右手滑动转向，拖动开火键可跟踪敌机。点击底部满能量圆环释放风暴。</p>'+btn('back','知道了',true)
  }
  if(id==='pause'){
    words+='<p>'+dims[s.level]+'　/　第 '+s.wave+' 波　/　已击破 '+s.kills+' 架</p>'+btn('continue','继续行动',true)+btn('guide','操作指南')+btn('settings','游戏设置')+btn('restart','重新开始')+btn('menu','返回主菜单')
  }
  if(id==='upgrade'){
    words+='<p>第 '+s.wave+' 波已清除。选择一项强化，进入下一波。护盾将充满，生命恢复 32 点。</p><div class="choices">'+s.offers.map((id,i)=>{
      const [pic,name,info]=skills[id];
      return '<button class="choice" data-do="boost'+i+'">'+icon(pic)+'<b>'+name+'</b><small>'+info+'</small></button>'
    }).join('')+'</div>'
  }
  if(id==='victory'||id==='lost'){
    words+='<strong class="stat">'+fmt(s.score)+'</strong><p>'+dims[s.level]+'　/　'+(s.record?'刷新最高分':'最高分 '+fmt(pref.bests[s.level]))+'</p>';
    words+=rows([['波次',s.wave+' / 5'],['无人机击破',s.kills],['最高连破',s.best],['直接命中率',round(s.hits/max(1,s.bullets)*100)+'%'],['核心命中',s.tags]]);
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
  closeModal();state='menu';unlock();resetInput();
  overlay.hidden=true;front.hidden=false;sync()
}
function proceed(){
  closeModal();front.hidden=true;overlay.hidden=false;
  state='play';resetInput();lock();lastFrame=performance.now()
}
function back(){
  if(panel==='pause'){proceed();return}
  if(panel==='settings'||panel==='guide'){
    if(returnTo==='pause')openScreen('pause');else home()
  }else if(panel==='error')home()
}
function pause(){if(state==='play')openScreen('pause')}
async function start(){
  if(state==='loading')return;
  closeModal();state='loading';$('#start b').textContent='正在载入';
  lock();
  try{
    if(!live){
      await Promise.all([$('#backdrop').decode(),$('#hull').decode(),$('#grit').decode(),document.fonts.ready,new Promise(requestAnimationFrame)]);
      build();live=true
    }
    resetGame();render(.016);proceed()
  }catch(err){
    console.error(err);state='menu';unlock();openScreen('error')
  }finally{$('#start b').textContent='开始行动'}
}
function fullscreen(){
  if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});
  else if(document.documentElement.requestFullscreen)document.documentElement.requestFullscreen().catch(()=>{});
  else if(document.webkitFullscreenElement)document.webkitExitFullscreen();
  else document.documentElement.webkitRequestFullscreen?.()
}
function act(key){
  Sound.unlock();
  if(key==='sound'){pref.mute=!pref.mute;sync();save()}
  if(key==='raise'||key==='lower'){
    pref.difficulty=(pref.difficulty+(key==='raise'?1:2))%3;sync();save()
  }
  if(key==='full')fullscreen();
  if(key==='start'||key==='restart'){start();return}
  if(key==='settings'||key==='guide')openScreen(key);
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
  if(k==='music'||k==='fx'){pref.mute=false;$('[data-opt=mute]').checked=false}
  if(k==='quality'){
    density=1;resize();
    if(state==='paused'&&live)render(0)
  }
  sync();save()
};
const keys={KeyW:'forward',KeyS:'back',KeyA:'left',KeyD:'right',ArrowLeft:'l',ArrowRight:'r',ArrowUp:'u',ArrowDown:'d',KeyF:'fire'};
window.onkeydown=e=>{
  if(e.altKey||e.ctrlKey||e.metaKey)return;
  const code=e.code;
  if(modal.open){
    if(!e.repeat&&code==='KeyP'&&panel==='pause')proceed();
    if(!e.repeat&&panel==='upgrade'&&/^Digit[123]$/.test(code))act('boost'+(Number(code.at(-1))-1));
    return
  }
  if(state==='menu'&&code==='Enter'&&!e.target.closest('button')&&!e.repeat){act('start');return}
  if(state!=='play')return;
  e.preventDefault();
  if(keys[code])input[keys[code]]=true;
  if(e.repeat)return;
  if(code==='KeyF')p.shot=true;
  if(code==='Space')jump();
  if(code==='ShiftLeft'||code==='ShiftRight')dash();
  if(code==='KeyE')storm();
  if(code==='KeyR')reload();
  if(code==='KeyQ')swap();
  if(code==='Digit1'||code==='Digit2')swap(+code.at(-1)-1);
  if(code==='KeyP'||code==='Escape')pause()
};
window.onkeyup=e=>{if(keys[e.code])input[keys[e.code]]=false};
window.onblur=pause;document.onvisibilitychange=()=>{if(document.hidden)pause()};
cv.oncontextmenu=e=>e.preventDefault();
cv.onwheel=e=>{if(state==='play')swap()};
function look(x,y,mobile){
  const sens=pref.sensitivity*(mobile?2.55/min(H,W):.00228)*(1-.4*p.aim);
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
  if(state!=='play'||e.sourceCapabilities?.firesTouchEvents)return;
  if(e.button===0){input.fire=true;p.shot=true}
  if(e.button===2)input.aim=true
};
document.onmouseup=e=>{
  if(e.button===0)input.fire=false;
  if(e.button===2)input.aim=false
};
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
    if(key==='fire'){p.shot=true;input.fire=true}
    if(key==='aim')p.zoom=!p.zoom;
    if(key==='swap')swap();if(key==='dash')dash();if(key==='jump')jump();if(key==='reload')reload()
  },(e,x,y)=>{if(key==='fire')look(x,y,true)},()=>{
    if(key==='fire')input.fire=false;
    button.classList.toggle('pressed',key==='aim'&&p.zoom)
  })
});
let samples=0,cost=0;
function loop(now){
  const elapsed=max(0,(now-lastFrame)*.001);lastFrame=now;
  const dt=min(.13,elapsed);
  if(state==='play'){
    const count=max(1,ceil(dt*100));
    for(let i=0;i<count&&state==='play';i++)tick(dt/count);
    render(dt);
    if(pref.quality==='auto'){
      samples++;cost+=min(elapsed,.25);
      if(samples>42){
        const avg=cost/samples;
        const newDensity=clamp(density+(avg>.033?-.085:avg<.019?.04:0),low?.89:.82,1);
        if(newDensity!==density){density=newDensity;resize()}
        samples=cost=0
      }
    }
  }
  Sound.tick(dt,state==='play',s.wave||1,p.move||0,!!p.dash,(p.hp||0)/100);
  requestAnimationFrame(loop)
}
for(let i=0;i<26;i++){
  const mote=document.createElement('i');
  mote.style.cssText='top:'+random()*150+'%;opacity:'+(.22+random()*.58)+';animation-delay:-'+random()*13+'s;animation-duration:'+(6+random()*9)+'s';
  $('.specks').appendChild(mote)
}
window.onresize=resize;
resize();sync();requestAnimationFrame(loop)
