const lobby=(()=>{
  const front=$('#front'),area=document.createElement('div'),rail=document.createElement('div');
  area.id='turntable';rail.id='navigation';
  front.append(area,rail);
  const action=(key,label)=>'<button data-base="'+key+'">'+label+'</button>';
  rail.append($('h1'));rail.insertAdjacentHTML('beforeend',action('base','基地')+action('roles','干员'));
  rail.append($('#rackLaunch'));rail.insertAdjacentHTML('beforeend','<button data-base="store" id="storageLink">仓库</button>'+action('shop','市场')+'<div id="funds"></div>');
  rail.append($('#tools'),$('.secondary'));
  for(const b of $$('.secondary button')){b.title=b.textContent;b.setAttribute('aria-label',b.textContent)}
  const record=rail.querySelector('#funds');
  record.insertAdjacentHTML('beforebegin',action('archive','云港档案'));
  const pane=document.createElement('section');
  pane.id='dispatch';front.append(pane);
  pane.innerHTML='<header><strong>选择模式</strong><button data-do="warmup"><svg aria-hidden="true" viewBox="0 0 24 24"><use href="#focus"/></svg>训练靶场</button></header>';
  pane.append($('#modes'),$('#start'));
  rail.insertAdjacentHTML('beforeend','<button data-do="extras">更多</button>');
  front.insertAdjacentHTML('beforeend',
    '<div id="bayActions"><button id="creative" data-do="creative"><b>⊞</b> 创意工坊　›</button>'+
    '<div id="pose">'+action('turn','↻ 转身')+action('inspect','检视')+action('portrait','近看')+action('reset','复位')+'</div></div>'+
    '<aside id="identity"></aside><aside id="recruit" hidden></aside><footer id="dock"></footer>');
  let gallery=false,hangar,initial=false,ready=false,error='',note='',last=-1000,rot=-.13,target=-.13,depth=0,zoom=0,time=0,inspect=0,departure=0,stamp='',refresh=true,turned=false;
  const pointers=new Map();
  let pinch=0,cool=0,flightFence,bayReady=false,warming=false;
  let submitted=0,settleUntil=0;
  // A cold driver can block the compositor for a full shader compilation.
  // After a long first presentation reserve one input turn before the next
  // speculative redraw. Navigation, rotation and inspection always preempt it.
  let changed=false;
  for(const kind of ['pointerdown','wheel','keydown','resize']){
    window.addEventListener(kind,()=>{if(hangar)changed=true},{passive:true,capture:true})
  }
  // GL objects and sync handles are invalid across a context generation.
  cv.addEventListener('webglcontextlost',()=>{flightFence=null;submitted=settleUntil=0});
  function selected(){
    const list=menuMode==='raid'?kitOf(manifest.data):[],w=list.find(o=>o.mods),id=w?def(w).gun:primaryGun();
    if(menuMode==='team')return {list,w,id:teamChoice,cfg:teamMod?bench.read(teamChoice):{}};
    return {list,w,id,cfg:w?configOf(w):bench.read(id)}
  }
  function update(){
    document.body.classList.toggle('stillWater',!!pref.reduced);
    const d=manifest.data,index=d.operator,r=operators[index],stats=d.stats[index],{w,list,id,cfg}=selected(),kit=carryPlan(list);
    $('#funds').innerHTML='◈ '+money(d.coins)+' <span>▦ '+d.stock.length+'/'+d.capacity+'</span>';
    $('#identity').innerHTML='<small>'+r[1]+'</small><h2>'+r[0]+'</h2>'+
      (gallery?'<h4><i>U</i> '+r[2]+'</h4><p>'+r[4]+'</p><p>被动　'+r[3]+'</p>'+
       '<p class="story">'+r[5]+'</p><p>“'+r[6]+'”</p><p>出击 '+stats.runs+'　撤离 '+stats.wins+'　技能 '+stats.uses+'</p>'+action('drill','进入能力演练  ›'):action('roles','更换干员'));
    $('#recruit').innerHTML='<strong>编队名册　 /　 08</strong>'+operators.map(([name,job,skill],i)=>'<button data-base="role'+i+'" aria-pressed="'+(index===i)+'"><em>0'+(i+1)+'</em><b>'+name+'</b><span>'+job+' · '+skill+'</span></button>').join('')+action('base','确认并返回');
    front.classList.toggle('gallery',gallery);pane.hidden=gallery;$('#recruit').hidden=!gallery;
    for(const b of $$('#navigation [data-base]'))b.classList.toggle('chosen',b.dataset.base===(gallery?'roles':'base'));
    dossier.hud(d,gallery);
    refreshChoice();
    stamp=[index,d.rev,pref.primary,JSON.stringify(cfg),gallery,ready,error,note,pref.reduced].join()
  }
  // A card selection affects the summary, prompt and next 3D preview.
  // Leave the focused control, eight roster entries and audio graph intact.
  function refreshChoice(){
    const d=manifest.data;
    $('#dock').innerHTML=error?action('retry3d','重试 3D')+action('store','档案救援')+'<span>'+error+'</span>':
      (d.inbox.length?action('inbox','待接收 '+d.inbox.length):'')+
      (note?'<button data-do="attention">'+escapeText(note)+'</button>':'<span>'+(!ready?'正在检查存储':'')+'</span>');
    briefing.paint(d,gallery,error||note);briefing.sync()
  }
  function frame(now){
    if(document.hidden||modal.open||$('#rack').open||state!=='menu')return;
    if(!manifest.held&&career.day()>manifest.data.book.daily.key)refresh=true;
    if(refresh&&!manifest.held){
      refresh=false;manifest.refresh().then(ok=>{ready=true;note=ok?'':'清单占用 · 在仓库刷新';update()})
    }
    // The loop starts on a deliberate activation. Decode the operator and
    // build shared resources during the existing cover transition. Never
    // expose a live bay or receive commands until the cover has left.
    if(!initial&&(!front.inert||$('#introGate')?.classList.contains('leaving'))){
      initial=true;portraits.preload(manifest.data.operator);
      prepareBay().then(()=>{bayReady=true}).catch(()=>{error='3D 不可用 · 仍可在仓库备份';update()})
    }
    if(front.inert||!(bayReady||live)||error||now-last<(pref.reduced?100:low?65:16))return;
    try{
      const dt=min(.12,(now-last)*.001);last=now;
      const cold=!hangar;
      if(cold)hangar=makeHangar();
      const gl=display.getContext();
      if(gl.isContextLost())return;
      if(flightFence){
        if(gl.clientWaitSync(flightFence,0,0)===gl.TIMEOUT_EXPIRED)return;
        gl.deleteSync(flightFence);flightFence=null;
        if(submitted){
          const blocked=now-submitted;
          submitted=0;
          if(blocked>120)settleUntil=now+min(360,blocked*.36)
        }
      }
      if(!changed&&now<settleUntil)return;
      changed=false;settleUntil=0;
      const d=manifest.data,{list,id,cfg}=selected();
      if(stamp!==[d.operator,d.rev,pref.primary,JSON.stringify(cfg),gallery,ready,error,note,pref.reduced].join())update();
      hangar.show(d.operator,id,cfg,list);
      // Batch the first shader links. Use the same non-blocking fence as
      // a frame so framebuffer validation never drains the compiler queue
      // on the input thread. The cover remains until the actual paint.
      if(cold&&!live&&gl.fenceSync){
        display.compile(hangar.bay,hangar.cam);
        flightFence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);
        gl.flush();
        if(flightFence)return
      }
      // Submit the first fully textured frame as soon as the entrance is available.
      if(portraits.pending.size)return;
      const speed=pref.reduced?1:1-exp(-10*dt);
      rot+=speed*(target-rot);zoom+=speed*(depth-zoom);time+=dt*(pref.reduced?.23:1);
      inspect=max(0,inspect-dt);departure=max(0,departure-dt);
      hangar.paint(time,rot,zoom,inspect?sin(inspect/2.4*PI)**2:pref.reduced?0:.48*max(0,sin(time*.51+d.operator))**12,departure?sin(PI*departure/.7):0);
      if(gl.fenceSync){
        flightFence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);
        if(!front.classList.contains('live'))submitted=now
      }
      front.classList.add('live');
      // Let the compositor present the actual character first. The same
      // promise is awaited if a player deploys during background loading.
      // Measure idle time from actual GPU progress, not submission.
      if(!warming&&!live&&!cold&&!submitted){
        warming=true;
        const warm=()=>{if(state==='menu'&&!outfit.opening&&(!modal.open||panel==='outfit')&&!$('#rack').open)
          prepare().catch(e=>{console.warn(e);error='战区载入失败';update()});
          else warming=false};
        // A short idle window buys the first gesture priority; the launch
        // path can start the identical promise at any time.
        if(window.requestIdleCallback)requestIdleCallback(warm,{timeout:500});else setTimeout(warm,0)
      }
      if(now>cool&&cool&& !pref.mute){Sound.cue('dock');Sound.speak(8);cool=now+38000}
    }catch(e){console.warn(e);error='机库渲染中止 · 请刷新';update()}
  }
  function roster(active){
    gallery=active;depth=active?1.51:0;inspect=0;target=-.13;update()
  }
  async function actionBase(k){
    if(state!=='menu')return;
    Sound.unlock();Sound.cue('click');if(!cool)cool=performance.now()+19000;
    const {id,cfg}=selected();
    if(k==='retry3d'){error='';initial=false;update();return}
    if(k==='base'||k==='roles')roster(k==='roles');
    else if(k.startsWith('role')){
      const i=+k.slice(-1);
      try{await confirmDeal(quoteDeal({op:'operator',id:i}));note='';Sound.cue('insert');Sound.speak(manifest.data.book.gear.voice.includes(i)?i+9:i);inspect=1.95}
      catch(e){note=e.message}
      update()
    }else if(k==='shop')depot.open(true);
    else if(k==='store'||k==='inbox'||k==='armor')depot.open(false,k==='inbox'?8:k==='armor'?2:0);
    else if(k==='ammo'||k==='optic')depot.open(true,k==='ammo'?2:1,k==='ammo'?caliber(id):'');
    else if(k==='weapon')locker.resume({id,cfg,socket:'sight'});
    else if(k==='drill'){roster(false);start('range',{id,cfg,training:true})}
    else if(k==='turn'){target+=1.571;Sound.cue('land')}
    else if(k==='inspect'){inspect=2.4;Sound.cue('switch')}
    else if(k==='portrait'){depth=depth>1.56?(gallery?1.51:0):1.76;target=-.23;inspect=0}
    else if(k==='reset'){target=-.13;depth=gallery?1.51:0;inspect=0}
    else if(k==='apron'){hangar?.switchSet();changed=true}
    else if(k==='motion'){pref.reduced=!pref.reduced;save();update()}
    else if(k==='archive')await dossier.open();
    else if(k==='report'){
      const a=manifest.data.last;
      sheet('summary','基地简报','<p>黑潮撤离可使用实物，按 U 或点能力键。市场只用本地币。先到仓库的账单页导出快照。选「近看」查看干员，按方向键旋转和缩放，点枪进入枪械改装，点防具整备。</p>'+
        (a?'<p>'+a.reason+'　'+signed(a.total??a.net-(a.fee||0))+'<br>带回旧物 '+(+a.old||0)+'　新物 '+(+a.found||0)+'　奖励 '+(+a.bonus||0)+'<br>折损 '+(+a.spent||0)+'　遗失 '+(+a.lost||0)+'　保费 '+(+a.fee||0)+'<br>保险返还 '+(+a.claims?.length||0)+' 件</p>':'')+btn('receive','仓库 / 备份',true)+btn('menu','返回'))
    }
  }
  document.addEventListener('click',e=>{const b=e.target.closest('[data-base]');if(b&&(front.contains(b)||panel==='extras')){if(panel==='extras')closeModal();actionBase(b.dataset.base)}});
  area.onpointerdown=e=>{
    // Another press can land on the turntable between closing the
    // deployment dialog and entering the world. Pointer Lock and pointer
    // capture are mutually exclusive, even during that transition.
    if(state!=='menu'||document.pointerLockElement||front.inert)return;
    area.setPointerCapture(e.pointerId);
    Sound.unlock();pointers.set(e.pointerId,[e.clientX,e.clientY]);turned=pointers.size>1;pinch=0
  };
  area.onpointermove=e=>{
    const p=pointers.get(e.pointerId);if(!p)return;
    if(pointers.size>1){
      const [a,b]=[...pointers.values()],d=hypot(a[0]-b[0],a[1]-b[1]);
      if(pinch)depth=clamp(depth+(d-pinch)*.006,-.15,1.76);pinch=d
    }else if(abs(e.clientX-p[0])>2||turned){turned=true;target+=(e.clientX-p[0])*.012}
    p[0]=e.clientX;p[1]=e.clientY
  };
  area.onpointerup=e=>{
    if(!pointers.delete(e.pointerId)||state!=='menu'||document.pointerLockElement||turned||!hangar)return;
    const k=hangar.pick(e.clientX,e.clientY);if(k)actionBase(k)
  };
  area.onpointercancel=()=>pointers.clear();
  area.onlostpointercapture=e=>pointers.delete(e.pointerId);
  area.onwheel=e=>{e.preventDefault();depth=clamp(depth-e.deltaY*.001,-.15,1.76)};
  window.addEventListener('keydown',e=>{
    if(state!=='menu'||modal.open||$('#rack').open)return;
    if(e.code==='Escape')roster(false);
    if(['ArrowLeft','ArrowRight'].includes(e.code))target+=e.code==='ArrowLeft'?-.17:.17;
    if(['ArrowUp','ArrowDown'].includes(e.code))depth=clamp(depth+(e.code==='ArrowUp'?.09:-.09),-.15,1.76)
  });
  window.addEventListener('storage',e=>{if(e.key==='skybreak.manifest.3')refresh=true});
  async function depart(mode,opts){
    hangar?.release();
    Sound.hush();
    if(!hangar||pref.reduced||low||!front.classList.contains('live'))return;
    const d=manifest.data,load=opts.load||[],gun=load.find(o=>o.mods),id=mode==='team'?teamChoice:gun?def(gun).gun:opts.id!=null&&mode==='range'?opts.id:primaryGun();
    hangar.show(d.operator,id,gun?configOf(gun):mode==='team'&&!teamMod?{}:opts.cfg||bench.read(id),load);
    Sound.cue('land');front.classList.add('leaving');
    try{
      await new Promise(resolve=>{
        const start=performance.now();
        let stopped=false;
        const finish=()=>{stopped=true;resolve()};
        const loopOut=()=>{
          if(stopped)return;
          const f=clamp((performance.now()-start)/390);
          hangar.paint(time+f*.39,rot-.31*f,zoom+.15*f,0,f);
          if(f===1)finish();else requestAnimationFrame(loopOut)
        };
        window.addEventListener('pointerdown',finish,{once:true});setTimeout(()=>window.removeEventListener('pointerdown',finish),420);
        setTimeout(finish,420);loopOut()
      })
    }finally{front.classList.remove('leaving')}
  }
  return {frame,update,refreshChoice,get view(){return hangar},reset(){refresh=true;roster(false)},depart}
})();
