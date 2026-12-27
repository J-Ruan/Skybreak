// Selection is a preview. The writer lease and existing transaction handlers
// remain the only way to commit an inventory or a match.
const dispatchUI=(()=>{
  let secondary,practice=false,count,forecast=-1,draft=[],quote;
  const close='<button class="leaveUI" data-do="back" aria-label="返回">×</button>';
  const part=(title,action,css='')=>'<button class="'+css+'" data-do="'+action+'">'+title+'</button>';
  const group=(options,value)=>'<div class="uxSwitch">'+options.map(([key,text,id])=>
    '<button data-do="'+key+'" aria-pressed="'+(id===value)+'">'+text+'</button>').join('')+'</div>';
  const split=()=>group([['official','正式局',false],['practice','练习局',true]],practice);
  const foot=(info,key,label)=>'<footer><div role="status">'+info+'</div>'+btn(key,label,true)+'</footer>';
  function show(id,title,body,footer=''){
    sheet(id,title+close,'<div class="uxScroll">'+body+'</div>'+footer);
    modal.scrollTop=0
  }
  function creative(){
    show('creative','创意工坊',[
      ['defuse','5 对 5，部署或拆除装置'],['royale','搜寻装备，活到最后']
    ].map(([k,t])=>part('<b>'+modeList[k][0]+'</b><small>'+t+'</small>','mode-'+k,'storyCard '+k)).join(''))
  }
  function field(id){
    return '<details class="scenario"'+(seedText?' open':'')+'><summary>指定练习场景</summary><label>编号 <input id="'+id+'" inputmode="numeric" placeholder="留空随机" value="'+escapeText(seedText)+'"></label><span role="alert"></span></details>'
  }
  function checkSeed(){
    const el=$('#seed')||$('#seed9');
    if(!practice||!el)return true;
    seedText=el.value.trim();
    const ok=/^\d{0,9}$/.test(seedText);
    el.setAttribute('aria-invalid',!ok);
    el.parentNode.nextElementSibling.textContent=ok?'':'请填写 1 至 9 位数字，或留空随机。';
    if(!ok){el.closest('details').open=true;el.focus()}
    return ok
  }
  document.addEventListener('toggle',e=>{
    if(e.target.matches?.('.scenario[open]'))e.target.querySelector('input').focus()
  },true);
  function extra(mode,trial=false,n){
    practice=trial;seedText='';secondary=mode;forecast=-1;
    count=formats[mode].people.includes(n)?n:formats[mode].people[0];brief()
  }
  function brief(){
    const f=formats[secondary],wide=secondary==='royale';
    show('brief9',f.name,split()+'<h3>'+f.place+' · '+(wide?'搜寻装备，活到最后':'5 对 5 · 轮流进攻与防守')+'</h3>'+
      (wide?group(f.people.map(n=>['people-'+n,n+' 人',n]),count):'<p>进攻方部署装置，防守方阻止部署或拆除。4 局换边，先得 5 分获胜，4 比 4 加赛。</p>')+
      (practice?field('seed9')+(wide?'<label>天气 <select id="front9"><option value="-1">默认天气</option>'+climate.options()+'</select></label>':''):'')+
      '<details><summary>战术说明</summary><p>'+(wide?'地图查看航线并标点，空格离机，摇杆或 WASD 滑翔，自动开伞。互动拾取，背包选择战利品，尽快进圈。':'长按互动部署 3 秒或解除 5 秒。保持静止。B 采购，G 放下装置，4 / 5 集合，6 固守，7 跟随。')+'</p></details>',
      foot(practice?'练习不扣物资，不计成长。':'正式局 · 仅用局内装备。', (practice?'trial':'deploy')+'9-'+count,practice?'开始练习':'开始'+(wide?'求生':'爆破')));
    if($('#front9'))$('#front9').value=forecast
  }
  function rules(){
    const classic=menuMode==='classic';
    show('rulesUI',classic?'调整五波':'行动难度',
      (classic?group([['tactical','战术 · 有限备弹',true],['arcade','街机 · 无限备弹',false]],pref.tactical)+
        group([['advance','推进',true],['hold','驻守',false]],pref.advance)+btn('chart','部署点 · '+sectors[deployments[drop][0]].name+' ›'):'')+
      '<h4>难度</h4>'+group(dims.map((d,i)=>['difficulty-'+i,d,i]),pref.difficulty)+
      (classic?'<p>最高分 '+fmt(bestList()[pref.difficulty])+'</p>':'')+btn('back','返回基地'))
  }
  function extras(){
    show('extras','更多',(!$('#navigation .secondary').getClientRects().length?btn('guide','玩法指南')+btn('settings','游戏设置'):'')+btn('compare','六种模式对照')+

      [['report','基地简报'],['motion',pref.reduced?'恢复标准动态':'启用低动态'],['inspect','检视'],['turn','转身'],['portrait','近看'],['reset','复位'],['weapon','枪械改装'],['armor','防具'],['store','仓库与备份']].map(([k,t])=>'<button class="btn" data-base="'+k+'">'+t+'</button>').join(''))
  }
  function plan(ids){
    const d=manifest.data,items=d.stock.filter(o=>ids.includes(o.pid));
    const fee=practice?0:items.reduce((sum,o)=>sum+(d.insured.includes(o.pid)?premium(o):0),0);
    const error=items.length!==ids.length?'物品已变化，请重新选择':items.some(o=>o.locked)?'物品已锁定，请放回或在仓库解锁':
      carryPlan(items).error||(fee>d.coins?'保费不足，请放回装备或在仓库解除投保':'');
    const token=JSON.stringify([d.profileId,d.operator,d.book.track,d.coins,d.insured,items,fee,primaryGun(),bench.read(primaryGun()),practice]);
    return {items,error,fee,token}
  }
  const risk=(items,fee)=>practice?'练习不扣费，不改变库存与成长，也不带回战利品。':
    items.length||fee?'<strong>自带 '+items.length+' 件，估值 '+estimate(items)+'。阵亡、超时或退出可能丢失。</strong> 实扣保费 '+fee+'。撤离可带回。':
    '没有自带物资，保费 0。借用品归还，撤离可带回战利品。';
  const label=o=>def(o).name+' ×'+o.n;
  const line=(o,d)=>label(o)+' · 估值 '+itemCost(o,'value')+(d.insured.includes(o.pid)?' · 投保':'');
  function paint(note=''){
    const d=manifest.data,{items,fee,error,token}=plan(selection);
    quote=token;
    const w=items.find(o=>o.mods),i=w?def(w).gun:primaryGun(),track=d.book.track;
    const fixed=!practice&&track>=2&&track<=4;
    if(fixed)contract=track-2;
    const job=contracts[contract];
    const problem=note||error||(d.stock.length>=d.capacity?'满仓 · 多余物品转入待接收':'');
    const covered=items.filter(o=>d.insured.includes(o.pid));
    const name=guns[i].name+' + '+(w?guns[primaryGun()].name+' + ':'')+'K9';
    show('outfit','<span class="prepTitle">出发准备</span>',split()+
      (problem?'<p class="warn" role="alert">'+escapeText(problem)+'</p>':'')+
      '<details class="uxGear"><summary>'+itemPicture('w'+i)+'<span>'+name+'<small>'+(w?'自有主枪 · 另借备用枪及 K9':'免费借用 · 离场归还')+'</small></span></summary>'+planDetails7(items)+'</details>'+
      part('<span>自带物资<small>'+(items.length?items.map(o=>line(o,d)).join('、'):'只用免费装备')+'</small></span><b>调整 〉</b>','adjustLoad','uxLoad')+
      (!practice?turnaround.tools(d):'')+
      (practice?field('seed')+portUI.override():'')+
      (!practice?watchroom.briefing(d):'')+
      (!practice&&track&&track<6?silverline.note(track,d.book,true):'')+
      (!practice&&track&&track!==6?'<p>追踪 · '+career.stories[track-1][1]+'</p>':'')+
      '<details><summary>额外任务 · '+job[0]+'</summary>'+(fixed?'<p>已匹配主线。到档案取消追踪可更换。</p>':'')+
      (fixed?'':group(contracts.map(([name],i)=>['job'+i,name,i]),contract))+'<p>'+job[1]+'。'+(practice?'练习不发放奖励。':'成功额外获得'+catalog[job[2]].name+'，估值 '+catalog[job[2]].value+'。')+'</p></details>'+
      '<details><summary>天气过程与撤离条件</summary>'+portUI.forecast()+'<p>地图查看常开撤离点和条件撤离点。进入绿圈呼叫接应，站立或蹲下守住 8 秒。离圈中断。</p></details>'+
      '<details><summary>保险与安全箱 · '+d.safeSize+' 格</summary><p>余额 '+d.coins+'。'+(practice?'练习不扣款。':covered.map(o=>label(o)+' 保费 '+premium(o)).join('、')+' 保险仅按保单返还符合条件的枪身或防具，不含配件和弹药。')+'</p><p>阵亡、超时、刷新或放弃，未带入物和安全箱内物资保留。安全箱仅收单件非任务、非借用的收藏品或配件。</p></details>',
      foot(risk(items,fee),'launchRaid',practice?'开始练习':items.length||fee?'确认带入并出发':'免费出发'));
    content.insertAdjacentHTML('afterbegin','<div class="briefArt"><small>黑潮港　/　'+dims[pref.difficulty]+'</small><strong>黑潮撤离</strong><p>限时 10 分钟　<span class="weatherTag" id="uxWeather">'+portUI.outlook().initial+'</span></p><p>⌖　进绿圈呼叫接应，守住 8 秒</p></div>');
    if(turnaround.pending&&!practice){
      for(const el of $$('#modal [data-do=launchRaid],#modal [data-do=adjustLoad]'))el.disabled=true;
      $('.quote10')?.scrollIntoView({block:'nearest'})
    }
    if($('#weather8'))$('#weather8').value=forecast
  }
  function edit(note=''){
    const d=manifest.data,o=d.stock.find(o=>o.pid===viewAsset),{items,error}=plan(draft);
    const offset=panel==='packUI'?$('.uxScroll').scrollTop:0;
    show('packUI','调整自带物资',
      '<div class="uxLine">'+btn('basicLoad','全部放回')+btn('back','取消')+'</div>'+
      (o?'<div class="uxItem">'+escapeText(itemLabel(o))+' · '+itemCost(o).toFixed(2)+' kg'+
        btn('toggleLoad',draft.includes(o.pid)?'放回':'选择带入')+(o.mods?btn('trial','试用副本'):'')+'</div>':'')+
      (d.stock.length?'<div class="uxStock">'+d.stock.map((o,i)=>part(itemPicture(o.key)+'<b>'+label(o)+'</b><small>'+(o.locked?'已锁定':draft.includes(o.pid)?'✓ 已选择':'估值 '+itemCost(o,'value'))+'</small>','look'+i,draft.includes(o.pid)?'chosen':'')).join('')+'</div>':'<p>仓库为空，可以免费借用装备。</p>'),
      foot(escapeText(note||error)||('已选 '+items.length+' 件 · 估值 '+estimate(items)+' · '+carryPlan(items).kg.toFixed(2)+' kg'),'applyLoad','确认调整'));
    if(!o)$('.uxScroll').scrollTop=offset
  }
  function launch(){
    if(!checkSeed())return;
    const {items,error,token}=plan(selection);
    if(!manifest.held||!manifest.current()){
      manifest.free();return sheet('blocked','清单已经更新','<p>请重新核对装备和保费后再出发。</p>'+btn('outfit','重新核对')+btn('back','返回'))
    }
    if(error||token!==quote)return paint(error||'装备或费用变化，请重新核对');
    const ch=manifest.data.book.track;
    start('raid',{id:uniqueId(),load:structuredClone(items),practice,contract:!practice&&ch>=2&&ch<=4?ch-2:contract,
      weather:practice?portUI.selected():undefined,seed:practice&&seedText!==''?+seedText:portUI.seed})
  }
  function remember(){
    if(!practice)return;
    const el=$('#seed')||$('#seed9');
    if(el)seedText=el.value.trim();
    forecast=+($('#front9')?.value??$('#weather8')?.value??-1)
  }
  function action(k){
    if(state!=='menu')return false;
    if(k==='creative'){creative();return true}
    if(k==='extras'){extras();return true}

    if(k==='configure'){if(menuMode==='team')teamSetup();else rules();return true}
    if(panel==='rulesUI'&&/^(tactical|arcade|advance|hold|difficulty-\d)$/.test(k)){
      if(k.startsWith('difficulty-'))pref.difficulty=+k.at(-1);
      else if(['advance','hold'].includes(k))pref.advance=k==='advance';
      else pref.tactical=k==='tactical';
      sync();save();rules();return true
    }
    if(panel==='brief9'||panel==='outfit'){
      remember();
      if(['practice','official'].includes(k)){
        if(practice===(k==='practice'))return true;
        turnaround.reset();practice=k==='practice';seedText='';forecast=-1;
        if(panel==='brief9')brief();else{portUI.plan();paint()}
        return true
      }
    }
    if(panel==='brief9'){
      if(k.startsWith('people-')){count=+k.slice(7);brief();return true}
      if(k===(practice?'trial':'deploy')+'9-'+count&&formats[secondary].people.includes(count)){
        if(checkSeed())start(secondary,practice?{practice:true,n:count,weather:forecast,seed:seedText?+seedText:undefined}:{n:count});
        return true
      }
    }
    if(panel==='outfit'){
      if(k.startsWith('kit10-')&&!practice){turnaround.edit(k.slice(6));paint();return true}
      if(k==='launchRaid'){if(!turnaround.pending)launch();return true}
      if(k==='adjustLoad'){if(!checkSeed())return true;draft=selection.slice();viewAsset=-1;edit();return true}
      if(/^job[0-2]$/.test(k)){if(!checkSeed())return true;contract=+k.at(-1);paint();$('#modal details:has([data-do=job0])').open=true;return true}
    }
    if(panel==='packUI'){
      if(/^look\d+$/.test(k)){viewAsset=manifest.data.stock[+k.slice(4)]?.pid;edit();return true}
      const o=manifest.data.stock.find(o=>o.pid===viewAsset);
      if(k==='toggleLoad'&&o){
        if(o.locked&&!draft.includes(o.pid))edit('已锁定，请在仓库解锁');
        else{draft=draft.includes(o.pid)?draft.filter(id=>id!==o.pid):[...draft,o.pid];edit()}
        return true
      }
      if(k==='trial'&&o?.mods){
        manifest.free();start('range',{id:def(o).gun,cfg:configOf(o),trial:true,packing:{ids:selection.slice(),draft:draft.slice(),view:viewAsset,practice,seedText,forecast}});return true
      }
      if(k==='basicLoad'){draft=[];viewAsset=-1;edit();return true}
      if(k==='applyLoad'){
        const {error}=plan(draft);if(error)edit(error);else{selection=draft.slice();paint()}
        return true
      }
    }
    return false
  }
  function back(){
    if(panel==='packUI'){paint();$('[data-do=adjustLoad]').focus();return true}
    if(panel==='brief9'){creative();$('[data-do=mode-'+secondary+']').focus();return true}
    if(['rulesUI','extras','creative'].includes(panel)){home();return true}
    return false
  }
  function init(data){
    turnaround.reset();
    practice=!!data?.practice;seedText=practice?data?.seedText||'':'';forecast=data?.forecast??-1;
    if(data?.draft){draft=data.draft;edit()}else paint()
  }
  return {action,extra,init,back,remember,get practice(){return practice},get forecast(){return forecast}}
})();

// One actionable question at a time. Input choice is local to this visit.
const fieldGuide=(()=>{
  let mode,mobile;
  const pair=(a,b)=>mobile?b:a;
  function questions(){
    return {
      raid:[
        ['去哪撤离？',pair('按 M','点「地图」')+'找常开撤离点，进绿圈后'+pair('按 F','点「接应」')+'，站着或蹲着守住 8 秒。'],
        ['怎么搜物资？','靠近补给箱，'+pair('按住 F','按住「搜索」')+'。'+pair('按 B','点「背包」')+'查看已拿到的物资。'],
        ['会损失什么？','借用物离场归还。正式局阵亡、超时、退出或刷新，可能丢失自带装备。保险范围看出发清单。练习不扣费也不带回。']
      ],
      team:[
        ['怎样获胜？','人机 5 对 5，先得 40 分或 6 分钟结束时领先。平分加时 30 秒，先淘汰对手的一方获胜。'],
        ['可以换枪吗？','在基地点枪名，或阵亡后'+pair('按 B','点「配置」')+'选择下一次出生的装备。']
      ],
      classic:[
        ['先做什么？',pref.advance?'跟随青色指引，在信标圈坚守 1.65 秒。清除五波敌人，先打掉保护首领的紫线目标。':'坚守部署点，击退五波敌人。先摧毁首领护卫。'],
        ['怎样补给？',pref.tactical?pair('靠近补给按住 F，B 管理背包。','靠近补给按住「补给」，点「背包」整理。'):'街机模式无限备弹，过波恢复。']
      ],
      range:[['如何换装？',pair('按 B 打开试装，Tab 看靶纸。','点「试装」，暂停后点靶场报告。')+'可调整距离、护甲和遮挡，不消耗实物。'],['如何试驾？','在靶场选择港区试驾，练习上下车和制动。']],
      defuse:[['如何攻守？','攻方进标线，'+pair('按住 F','按住部署键')+' 3 秒。守方靠近装置，'+pair('按住 F','按住解除键')+' 5 秒。操作时保持静止。'],['如何购买？',pair('按 B','点「购买」')+'打开采购，使用本局额度。4 局后换边，先得 5 分。']],
      royale:[['怎么离机？',pair('按空格离机，WASD 调整滑翔。','点「离机」，摇杆调整滑翔。')+'自动开伞。落地后搜装备，及时进圈。'],['如何取物？',pair('按 F 快取，B 打开背包。','点「互动」快取，点「背包」选择物品。')+'橙架武器，蓝柜护甲，红柜救护，绿箱弹药。']]
    }[mode]
  }
  function render(reference){
    if(panel!=='guide'){mobile=touch();mode=state==='menu'?menuMode:s.mode}
    const choices=(list,key)=>'<div class="uxSwitch">'+list.map(([k,t])=>'<button data-do="help-'+k+'" aria-pressed="'+(k===key)+'">'+t+'</button>').join('')+'</div>';
    return '<section id="fieldGuide"><b>'+modeList[mode][0]+'</b>'+choices([['mouse','键鼠'],['touch','触屏']],mobile?'touch':'mouse')+
      questions().map(([q,a],i)=>'<details name="topic" '+(!i?'open':'')+'><summary>'+q+'</summary><p>'+a+'</p></details>').join('')+
      '<details><summary>六种模式对照</summary>'+Object.entries(briefing.descriptions).map(([k,[place,goal,risk]])=>
        '<p><b>'+modeList[k][0]+' · '+place+'</b><br>'+goal+' '+risk+'</p>'+btn('help-'+k,'查看'+modeList[k][0])).join('')+'</details>'+
      '<details><summary>完整规则与按键表</summary>'+reference+'</details>'+
      btn('help-tips',pref.coach?'关闭情境提示':'重新开启情境提示')+(state==='menu'?btn('warmup','去训练靶场'):'')+btn('back','返回')+'</section>'
  }
  function action(k){
    if(panel!=='guide'||!k.startsWith('help-'))return false;
    const id=k.slice(5);
    if(id==='tips'){pref.coach=!pref.coach;save()}
    else if(Object.hasOwn(formats,id))mode=id;
    else mobile=id==='touch';
    openScreen('guide');return true
  }
  function hint(touching){
    if(s.raid?.lesson)return '';
    const r=s.raid;
    if(!pref.coach||!r||!G.counts.pick||p.supply||p.zoom||input.aim||p.aim>.01||s.msgT>0||s.driver||s.marker||Sound.subtitle()||p.pain||r.holding||r.near)return '';
    if(!r.packSeen)return touching?'点「背包」查看物资':'按 B 查看物资';
    if(!r.mapSeen)return touching?'点「地图」找撤离点':'按 M 找撤离点';
    return ''
  }
  return {render,action,hint}
})();

// Keep one browser back entry while inside the game. Native dialog cancel,
// on-screen return and history traversal use the same layer handlers.
window.addEventListener('popstate',()=>{
  if($('#introGate'))return;
  const layout=$('#layout7');
  if(layout?.open)layout.dispatchEvent(new Event('cancel',{cancelable:true}));
  else if($('#rack').open)$('#rack').dispatchEvent(new Event('cancel',{cancelable:true}));
  else if(pouch.open)closePack();
  else if(modal.open)back();
  else if(state==='play')pause();
  else if(front.classList.contains('gallery'))lobby.reset();
  else if(state==='menu')return;
  try{history.pushState({skybreak:true},'')}catch{}
});
