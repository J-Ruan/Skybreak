// A single briefing uses the current rules and inventory. It never launches
// a transaction or writes a run. Only the existing preparation screens do.
const briefing=(()=>{
  const descriptions={
    raid:['黑潮港','10 分钟内活着撤离。搜箱或选合约，带回战利品。','自备有损失风险，可免费借用。可选练习，不扣不带回。','借用免费 · 自备有风险'],
    team:['港区码头','离线 5 对 5，6 分钟内先到 40 分或领先。平分加时。','独立配装，计入生涯，不消耗仓库物品。','正式 · 独立配装'],
    range:['训练靶场','不限时，试枪、测距、读靶纸。随时暂停退出。','免费练习，不扣实物，不结算成长。','免费 · 不结算'],
    classic:['黑潮港','推进或驻守，击败第五波主宰。街机无限备弹，战术要补给。','本局装备，计入生涯。部署点可调整。','正式 · 装备限本局'],
    defuse:['潮门枢纽','5 对 5 攻守轮换，部署或解除装置。比较回合胜场。','局内采购。整备页可改练习，不扣仓库。','局内采购 · 可练习'],
    royale:['雾脊群岛','16 或 32 人，落地搜装备，进入安全区，存活到最后。','落地搜集。整备页可改练习，不扣仓库。','落地搜集 · 可练习']
  };
  const launch=$("#start"),detail=document.createElement('button');
  detail.id='ruleSummary';detail.dataset.do='configure';
  $('#modes').after(detail);
  $('#navigation').setAttribute('role','navigation');
  $('#navigation').setAttribute('aria-label','基地');
  $('#pose').setAttribute('aria-label','实时预览');
  function sync(){
    const d=manifest.data,raid=menuMode==='raid',team=menuMode==='team',load=kitOf(d);
    const setup=raid?'难度 · '+dims[pref.difficulty]:team?guns[teamChoice].name+' · '+(teamMod&&Object.keys(bench.read(teamChoice)).length?'改装':'原厂')+'　换枪':(pref.tactical?'战术':'街机')+' · '+(pref.advance?'推进':'驻守')+' · '+dims[pref.difficulty]+'　调整';
    const tip=raid?(load.length?'自带 '+load.length+' 件':'可免费借用装备'):team?'不消耗仓库':'装备限本局';
    detail.innerHTML='<b>'+setup+' 〉</b><span>'+tip+'</span>';
    launch.dataset.selection=modeList[menuMode][0];
    launch.title=menuMode!=='classic'?modeList[menuMode][1]:pref.tactical?'有限备弹 · 体力管理 · 翻越滑铲':'无限备弹 · 二段跳 · 瞬间冲刺';
    launch.setAttribute('aria-label',modeList[menuMode][0]+' · '+launch.textContent)
  }
  function paint(d,gallery,note){
    induction.offer(d,gallery);
    const entry=$('[data-base=archive] b');
    if(!entry.querySelector('.short7'))entry.insertAdjacentHTML('beforeend','<span class="short7">档案</span>');
    if(gallery)return;
    const b=d.book,n=b.track||b.story+1;
    const reason=note||d.flight||d.active?note||'核对上局':manifest.blocked||manifest.memory||/失败|占用/.test(manifest.status())?'存档提示':
      d.inbox.length?'待接收 '+d.inbox.length:d.stock.length>=d.capacity?'仓库已满':'';
    const prize=career.prizes(b).length;
    const k=reason?'attention':prize?'d7:open:0':'d7:open:1';
    const line=reason||(prize?'待领取 '+prize:menuMode==='raid'&&n<=5?'下一步 · '+career.stories[n-1][0]:'');
    if(line&&!note)$('#dock').innerHTML='<button class="signal7" data-do="'+k+'">'+escapeText(line)+' ›</button>';
  }
  function action(k){
    if(state!=='menu')return false;
    if(k==='warmup'){start("range");return true}
    if(k==='skipWarmup'||k==='showWarmup'){
      pref.coach=k==='showWarmup';save();
      if(modal.open)back();else lobby.update();
      return true
    }
    if(k==='attention'){
      const d=manifest.data;
      sheet('summary','基地事务','<p>'+escapeText($('#dock span')?.textContent||manifest.status())+'</p>'+
        '<p>仓库 '+d.stock.length+'/'+d.capacity+' · 待接收 '+d.inbox.length+'。满仓时先卖出闲置物品，再领取。若档案占用，请在另一标签完成行动后回来刷新。写入异常时请先导出备份。</p>'+
        '<button class="btn hot" data-do="receive">仓库与备份</button>'+btn('menu','返回基地'));
      return true
    }
    if(k==='compare'){
      sheet('summary','选择行动','<div id="compare7">'+Object.entries(descriptions).map(([id,[zone,goal,risk]])=>
        '<article><small>'+zone+'</small><h3>'+modeList[id][0]+'</h3><p>'+goal+'</p><p>'+risk+'</p>'+
        btn('pick7-'+id,menuMode===id?'已选 · 返回':'选此模式',menuMode===id)+'</article>').join('')+
        '</div><p>基地可切换休闲、标准与极限。出发前请核对当前选择和带入规则。</p>'+btn('menu','返回基地'));
      return true
    }
    if(k.startsWith('pick7-')&&Object.hasOwn(descriptions,k.slice(6))){
      home();if(k==='pick7-range')$('[data-do=warmup]').focus();else{modeAction('mode-'+k.slice(6));if(!modal.open)launch.focus()}return true
    }
    return false
  }
  return {sync,paint,action,descriptions}
})();

const options7=(()=>{
  const groups={
    audio:{name:'声音',defaults:audioDefaults},
    clarity:{name:'HUD 与辅助',defaults:clarity.hudDefaults},
    view:{name:'画面与字幕',defaults:{quality:'auto',flash:'weak',reduced:matchMedia('(prefers-reduced-motion: reduce)').matches,shake:true,...combatDefaults,captionSize:1,captionAlpha:.92,opaque:false,simple:false}},
    input:{name:'操控',defaults:{assist:true,sensitivity:1,...clarity.inputDefaults}}
  };
  let undo=null,timer;
  function clean(){
    if(![1,1.2,1.4].includes(pref.captionSize))pref.captionSize=1;
    for(const k of ['opaque','simple'])pref[k]=pref[k]===true
  }
  const row=(key,label,control)=>'<label class="row">'+label+control+'</label>';
  const bar=(key,label,l=0,h=1)=>row(key,label,'<output data-value="'+key+'">'+Math.round(pref[key]*100)+'%</output><input type="range" min="'+l+'" max="'+h+'" step=".05" data-opt="'+key+'" value="'+pref[key]+'">');
  const check=(key,label)=>row(key,label,'<input type="checkbox" data-opt="'+key+'" '+(pref[key]?'checked':'')+'>');
  function select(key,label,entries){
    return row(key,label,'<select data-opt="'+key+'">'+Object.entries(entries).map(([k,v])=>'<option value="'+k+'" '+(k===String(pref[key]??(key==='flash'?'weak':0))?'selected':'')+'>'+v+'</option>').join('')+'</select>')
  }
  const wrap=(k,body)=>'<section id="pref-'+k+'"><h3>'+groups[k].name+'</h3>'+body+btn('reset-'+k,'恢复本组默认')+'</section>';
  function html(){
    clean();Sound.stopPreview();
    const actions=Object.entries(groups).map(([k,g])=>btn('pref-'+k,g.name)).join('');
    return '<div class="opt7"><nav>'+actions+'</nav><p role="status" id="optNote"></p>'+
      wrap('audio',check('mute','全部静音')+bar('fx','音效总量')+bar('gunSound','枪声与回响')+bar('pauseBed','暂停时保留的背景音量')+bar('voice','语音与播报')+
        '<div class="scoreBox">'+bar('lobbyMusic','大厅配乐')+bar('hub','大厅环境')+bar('uiClick','按键反馈')+
        '<p>《余晖》 · 原曲舒缓版，仅在大厅播放。</p>'+btn('try-button','试听按键')+'</div>'+
        bar('ownSteps','自己脚步')+bar('nearSteps','他人脚步')+bar('ambience','战场风雨')+
        check('killVoice','五波击杀播报')+
        select('killStyle','击杀语音',{streak:'中文 · 首杀与连杀',all:'中文 · 全部',english:'英文 · 旧版'})+
        select('dynamics','动态范围',{field:'战场 · 标准',night:'夜间 · 压缩'})+
        '<p>静音仍显示关键字幕。夜间模式可减小响度差。</p><div class="samples">'+btn('try-self','自己脚步')+btn('try-left','左侧来人')+btn('try-right','右侧来人')+btn('try-voice','指挥台')+btn('try-squad','小队')+btn('try-kill','击杀')+btn('try-operator','当前干员')+'</div><p role="status" id="audition"></p>'+
        '<div class="scoreBox">'+bar('music','战斗配乐')+select('scoreMix','内置曲目',{undertow:'暗流 · 战术混音',classic:'破空行动 · 原版'})+select('scoreMode','播放方式',{adaptive:'战术动态',full:'持续播放',off:'关闭'})+
        '<p>战术动态下，撤离、爆破和大逃杀在交火时起乐，靶场保持安静。近处脚步和任务播报会压低配乐。</p>'+
        '<p role="status" id="scoreFile"></p><input id="localScore" type="file" accept="audio/*" hidden>'+
        '<div class="samples">'+btn('track-pick','选择本地配乐')+btn('track-clear','恢复内置')+'</div><p>仅在本页使用，不上传，不写入存档。建议 MP3，最大 20 MB。</p></div>'+
        '<div class="samples">'+btn('try-music','试听配乐')+btn('try-stop','停止试听')+'</div>')+
      wrap('clarity',clarity.preview()+bar('hudZoom','HUD 大小',.75,1.25)+bar('hudAlpha','仪表不透明度',.25)+
        check('immersion','低干扰沉浸模式')+select('colorMode','颜色辅助',{standard:'标准',redGreen:'红绿色弱 · 蓝 / 橙',blueYellow:'蓝黄色弱 · 绿 / 粉',high:'高对比度'})+
        bar('lowLife','低生命边缘警示')+'<p>◆ 当前目标　□ 撤离口　○ 事件　▲ 敌方。沉浸时仍保留危险、互动和生命弹量。</p>')+
      wrap('view',select('captionSize','字幕字号',{1:'标准','1.2':'大','1.4':'特大'})+bar('captionAlpha','字幕背景不透明度')+check('opaque','强制深色实底')+
        '<div id="radioSample"><b>最后五秒！</b></div>'+check('simple','简洁 HUD')+
        select('quality','画面精度',{auto:'自动',ultra:'超清 · 超采样',high:'高清 · 实时反射',low:'流畅'})+
        select('flash','闪电强度',{weak:'弱闪',off:'关闭',strong:'标准'})+
        check('reduced','低动态大厅')+check('shake','镜头晃动与车辆悬挂')+
        bar('motion','持枪与镜头晃动')+bar('trauma','受击红晕与震动')+
        check('edgeBlur','疾跑与转身时模糊边缘')+check('flyby','子弹擦身方位提示')+
        '<p>关闭晃动仍保留开火后坐与瞄准。受击方位始终可见。边缘模糊可能增加显卡负担。</p>'+btn('diagnose9','下载画面诊断 · 不含存档'))+
      wrap('input',btn('layout','触控布局 · 左右手 / 编辑')+clarity.bindings()+bar('sensitivity','基础灵敏度',.25,2.5)+
        [1,2,3,4,6,8].map(n=>bar('ads'+n,n+' 倍镜灵敏度',.25,2.5)).join('')+check('assist','触屏与键盘辅助瞄准'))+
      '<section>'+select('primary','开局枪械',guns.slice(0,14).map(g=>g.name+' · '+g.kind))+'</section>'+
      btn('rollback7','撤销本次调整')+btn('back','完成',true)+'</div>'
  }
  function showStatus(){
    const n=$('#optNote');
    if(n)n.textContent=manifest.status()+(manifest.memory||manifest.blocked||/失败|占用/.test(manifest.status())?'。可撤销本次调整。':'')
  }
  function sample(){
    const demo=$('#radioSample b');
    if(!demo)return;
    soundtrack.show();
    demo.style.fontSize=15*pref.captionSize+'px';
    demo.style.background=clarity.caption();clarity.sample();
    showStatus()
  }
  function enter(){
    if(panel!=='settings'){
      undo={primary:pref.primary,flash:pref.flash,layout7:structuredClone(pref.layout7)};
      for(const {defaults} of Object.values(groups))for(const k of Object.keys(defaults))undo[k]=pref[k]
    }
  }
  function saveChange(){
    sync();save();sample();
    clearTimeout(timer);timer=setTimeout(showStatus,390)
  }
  function adjust(el){
    if(el.id==='localScore'){
      Sound.stopPreview();soundtrack.pick(el.files[0]);el.value='';return
    }
    const k=el.dataset.opt;
    if(!k)return;
    Sound.stopPreview();
    pref[k]=el.type==='checkbox'?el.checked:el.type==='range'||k==='captionSize'||k==='primary'?+el.value:el.value;
    const output=$('[data-value="'+k+'"]');if(output)output.textContent=Math.round(pref[k]*100)+'%';
    if(k==='hudZoom')touchPlan.clear();
    if(k==='quality'){density=1;resize()}
    if(state==='paused'&&live)render(0);
    saveChange()
  }
  function action(k){
    if(panel!=='settings')return false;
    if(k.startsWith('bind-')){clarity.listen(k.slice(5));return true}
    if(k.startsWith('try-')){
      const key=k.slice(4),label=$('#audition');
      if(key==='stop'){Sound.stopPreview();label.textContent='试听已停止'}
      else Sound.preview(key).then(text=>{if(label.isConnected)label.textContent=text});
      return true
    }
    Sound.stopPreview();
    if(k==='track-pick'){Sound.unlock();$('#localScore').click();return true}
    if(k==='track-clear'){soundtrack.clear();return true}
    if(k.startsWith('pref-')){
      const n=$('#'+k);
      n.scrollIntoView({block:'start'});n.querySelector('input,select,button')?.focus({preventScroll:true});return true
    }
    if(k==='layout'){touchPlan.open();return true}
    if(k==='rollback7'||k.startsWith('reset-')){
      const group=k.slice(6),snapshot=k==='rollback7'?undo:groups[group].defaults;
      for(const [key,v]of Object.entries(snapshot))if(v===undefined)delete pref[key];else pref[key]=structuredClone(v);
      touchPlan.clear();saveChange();density=1;resize();if(state==='paused'&&live)render(0);
      openScreen('settings');if(groups[group])action('pref-'+group);
      return true
    }
    return false
  }
  return {html,adjust,action,enter,sample,clean,saveChange}
})();

// Keep only a locator and offsets. A detached item card can own a large
// preview, and must not be held alive after a complete scene change.
const navigation7=(()=>{
  let baseKey='',keyboard=false,prior='',panelKey='';
  const attr=['do','base','stock','opt','cell','bag'];
  const visible=b=>b&&b.getClientRects().length&&!b.closest('[inert],[hidden]')&&!b.disabled;
  function key(el){
    if(el?.id)return '#'+CSS.escape(el.id);
    for(const k of attr)if(el?.dataset[k])return '[data-'+k+'="'+CSS.escape(el.dataset[k])+'"]';
    return ''
  }
  const list=root=>Array.from(root.querySelectorAll('button,select,input,summary,a[href],[tabindex="0"]')).filter(visible);
  function put(root,id,first=true){
    const target=id&&root.querySelector(id);
    (visible(target)?target:first?list(root)[0]:null)?.focus({preventScroll:true})
  }
  function setup(){
    const root=$('#front');
    const record=e=>{
      if(!e.target.closest)return;
      const b=e.target.closest('button,select,input');
      if(!b)return;
      if(root.contains(b)&&!root.inert)baseKey=key(b);
      if(modal.contains(b))panelKey=key(b)
    };
    document.addEventListener('focusin',record,true);
    document.addEventListener('click',record,true);
    document.addEventListener('pointerdown',e=>{
      keyboard=false;
      if(e.pointerType==='touch')document.body.classList.add('touch');
      if(e.pointerType==='mouse'&&e.isTrusted&&!e.sourceCapabilities?.firesTouchEvents&&!heldPointers.size){
        document.body.classList.remove('touch')
      }
    },true);
    window.addEventListener('keydown',e=>{
      if(clarity.capture(e))return;
      if($('#introGate')||e.altKey||e.ctrlKey||e.metaKey)return;
      if(state==='paused'&&pref.bindings[e.code]&&['KeyB','KeyM','KeyP','Tab'].includes(clarity.code(e.code)))return;
      keyboard=true;
      const scope=$('#layout7[open]')||$('#rack[open]')||$('#pouch[open]')||$('#modal[open]')||(!front.hidden&&state==='menu'?front:null);
      if(!scope){
        if(state==='play'&&e.isTrusted&&!heldPointers.size&&!['Escape','KeyP'].includes(e.code))document.body.classList.remove('touch');
        return
      }
      if(e.repeat&&['Enter','NumpadEnter','Space'].includes(e.code)&&e.target.closest('button')){e.preventDefault();e.stopImmediatePropagation();return}
      const area=scope.querySelector('.veil')||scope;
      if(e.code==='Tab'&&scope!==front){
        const nodes=list(area);if(!nodes.length)return;
        const i=nodes.indexOf(document.activeElement);
        if(i<0||i===0&&e.shiftKey||i===nodes.length-1&&!e.shiftKey){
          e.preventDefault();e.stopImmediatePropagation();
          nodes[e.shiftKey?nodes.length-1:0].focus()
        }
        return
      }
      if(scope.id==='layout7'||scope.id==='rack'||!e.code.startsWith('Arrow')||!e.target.matches('button'))return;
      const current=e.target,nav=current.closest('nav,#modes,#pose,#level,.rules,.l9,.actions,.tabs')||area;
      const nodes=list(nav);if(nodes.length<2)return;
      const i=nodes.indexOf(current);
      const cols=nav.id==='modes'?getComputedStyle(nav).gridTemplateColumns.split(' ').length:1;
      let d=/Down|Up/.test(e.code)?cols:1;
      e.preventDefault();e.stopImmediatePropagation();
      nodes[(nodes.length+i+(/Left|Up/.test(e.code)?-d:d))%nodes.length].focus()
    },true);
    for(const d of [modal,$('#rack'),pouch]){
      d.addEventListener('close',()=>{
        if(d.open)return;
        if(!modal.open&&!$('#rack').open&&state==='menu'&&keyboard)put(front,baseKey);
        if(d===modal)Sound.stopPreview()
      })
    }
    const observer=new MutationObserver(()=>{
      const now=modal.dataset.screen;
      const veil=modal.querySelector('.veil');
      for(const c of modal.querySelectorAll('.depot>:not(.veil),.files7>:not(.veil)'))c.inert=!!veil&&!c.contains(veil);
      if(modal.open&&keyboard&&!modal.contains(document.activeElement.closest('button,input,select'))){
        put(veil||modal,prior===now?panelKey:'');
        if(modal.contains(document.activeElement))document.activeElement.scrollIntoView({block:'nearest',inline:'nearest'})
      }
      prior=now
    });
    observer.observe(content,{childList:true});
    observer.observe(modal,{attributes:true,attributeFilter:['open']});
    window.addEventListener('focus',()=>{
      if(!keyboard||document.activeElement!==document.body||$('#introGate'))return;
      if(modal.open)put(modal,panelKey);else if(state==='menu')put(front,baseKey,false)
    })
  }
  return {setup}
})();

// Derive this view from the detached launch plan, never allocate live items.
function planDetails7(chosen){
  const d=manifest.data,operator=operators[d.operator],plan=carryPlan(chosen);
  const all=[...chosen,...plan.kit],weapons=all.filter(o=>o.mods),ammo=all.filter(o=>def(o).kind==='ammo');
  const label=o=>(chosen.includes(o)?'自有 ':'借用 ')+def(o).name;
  const roles=['主枪','备用','副武器'];
  const mods=o=>Object.values(o.mods).map(m=>def(m).name).join('、')||'原厂';
  const gear=all.filter(o=>['head','body','plate'].includes(def(o).kind)).map(o=>label(o)+' '+o.hp+'/'+def(o).max);
  const tier=plan.kg>32?3:plan.kg>24?2:plan.kg>16?1:0;
  return '<section class="load7"><b>'+operator[0]+' · '+operator[2]+'</b><small>'+operator[4]+'</small>'+
    weapons.map((o,i)=>{
      const id=def(o).gun,k=caliber(id);
      const stock=ammo.filter(a=>a.key===k).reduce((n,a)=>n+a.n,0);
      return '<span>'+(id===14?'副武器':roles[i])+'　'+label(o)+' · '+o.rounds+' 发 / '+def({key:k}).name+' '+stock+' · '+mods(o)+'</span>'
    }).join('')+'<small>相同口径共享备弹。借用物品离场收回。</small><span>'+gear.join('　')+'</span>'+
    '<b>'+plan.kg.toFixed(2)+' / 40 kg · '+['轻装','负重','重装','超重'][tier]+' · 移速 '+[100,95,86,72][tier]+'%</b>'+
    (plan.error?'<strong>'+escapeText(plan.error)+'</strong>':'')+
    (d.stock.length>=d.capacity?'<small>仓库已满，超出容量的带出品进入待接收。建议先在市场腾出空位。</small>':'')+
    '</section>'
}
function result7(r){
  if(!r)return '';
  return '<section class="load7"><b>'+escapeText(r.result)+' · '+clockText(r.duration||0)+'</b>'+
    '<span>'+r.kills+' 淘汰　'+round(r.damage)+' 伤害　'+r.shots+' 发　'+r.used+' 次技能</span>'+
    (r.death?'<span>倒地原因　'+escapeText(String(r.death))+'</span>':'')+
    '<small>'+(r.practice?'练习 · 不计成长，不改变仓库':r.serial?'已记入战报 #'+r.serial:'以基地账本为准')+'</small></section>'
}
