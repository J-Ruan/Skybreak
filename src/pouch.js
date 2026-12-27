// Transfers are staged on shallow copies. Never mutate a stack or slot until
// both owners, compatibility, reach, quantity and net mass have been checked.
const pouch=$('#pouch');
const loadNames=['轻装','常规','重装','超载'];
let selectedCell='',dragCell='';
const nearBins=()=>localLoot().filter(b=>b.open&&usable(b)).sort((a,b)=>Number(G.focus===b)-Number(G.focus===a));
function cellRef(key){
  if(!key)return;
  const k=key.slice(1);
  if(key[0]==='b'&&+k>=0&&+k<G.bag.length)return {list:G.bag,k,item:G.bag[k]};
  if(key[0]==='e'&&Object.hasOwn(mounts,k))return {list:G.slots,k,item:G.slots[k],mount:true};
  if(key[0]==='n')for(const bin of nearBins()){
    const i=bin.items.findIndex(o=>o.uid===+k);
    if(i>=0)return {list:bin.items,k:i,item:bin.items[i],bin}
  }
}
function legalSlot(k,o){
  if(!o)return k!=='side';
  if(k==='side')return def(o).gun===14;
  return k==='main'||k==='second'?def(o).gun<14:def(o).kind===k
}
function transact(from,to,commit=false){
  const a=cellRef(from),b=cellRef(to),src=a?.item,dst=b?.item;
  const fail=error=>({error});
  if(!src||from===to)return fail('先选取一件物品');
  if((src.proof===3&&a.bin||dst?.proof===3&&b?.bin)&&s.mission?.stage!==2)return fail('先核对病历和信标');
  if(!canEdit())return fail('动作进行中，请稍后操作');
  if(to==='drop'&&a.bin||to==='take'&&!a.bin)return fail('物品已在该位置');
  if(from==='eside'||to==='eside')return fail('应急手枪固定携带');
  const ground=to==='drop'?dropPoint():null;
  if(to==='drop'&&!ground)return fail('脚下没有安全落点，请挪至平地');
  const bag=G.bag.slice(),slots={...G.slots},world=new Map();
  function write(ref,obj){
    if(ref.mount)slots[ref.k]=obj;
    else if(!ref.bin)bag[ref.k]=obj;
    else{
      if(!world.has(ref.bin))world.set(ref.bin,ref.bin.items.slice());
      world.get(ref.bin)[ref.k]=obj
    }
  }
  let moved=src.n,returned=dst?.n||0;
  write(a,null);
  if(to==='take'){
    if(!applyBag(bag,src))return fail('背包已满 · 可直接交换')
  }else if(to==='drop'){
    if(a.bin)return fail('已经在地面')
  }else if(!b)return fail('目标不存在或不可达');
  else if(dst&&combineItems(src,dst)&&def(src).stack>1&&dst.n<def(dst).stack){
    const n=min(def(dst).stack-dst.n,src.n);
    moved=n;returned=0;write(b,{...dst,n:dst.n+n});
    if(n<src.n)write(a,{...src,n:src.n-n})
  }else{write(a,dst);write(b,src)}
  for(const [k,item] of Object.entries(slots))if(!legalSlot(k,item))return fail('该槽位无法安装');
  const kg=burden('kg',bag,slots);
  if(kg>40.00001&&kg>G.kg+.00001)return fail('超过 40 kg · 请交换或减重');
  const diff=kg-G.kg;
  if(commit){
    if(to==='drop')leaveItems([src],p.pos,'丢弃物',ground);
    for(const [bin,items] of world)bin.items=items.filter(Boolean);
    G.bag=bag;G.slots=slots;
    if(s.mission?.chapter===4&&s.run.commander&&bag.some(o=>o?.proof===4&&o.run===s.run.id))silverline.record(s.mission);
    const changed=from==='e'+G.active||to==='e'+G.active;
    if(!slots[G.active])G.active=hands.find(k=>slots[k]);
    if(changed){p.empty=!!activeGun().chamber;p.aim=p.heat=p.kick=p.chain=0}
    // Count actual crossings, not both nonempty endpoints of a partial merge.
    if(!!a.bin!==!!(b?.bin||to==='drop')){
      const give=a.bin?returned:moved,get=a.bin?moved:returned;
      if(get){G.counts.pick++;G.counts.inUnits+=get}
      if(give){G.counts.drop++;G.counts.outUnits+=give}
      if(give&&s.raid)s.raid.forfeit?.add((a.bin?dst:src).pid)
    }
    refreshGear();
    if(a.bin&&to==='take'&&bench.data.auto&&src.key in parts&&!activeGun().mods[def(src).slot])
      changePart(def(src).slot,src);
    Sound.spot('transfer',p.eye,'links',.19,1.12,null,68,true)
  }
  return {kg,diff}
}
function splitCell(key){
  const r=cellRef(key),o=r?.item,free=G.bag.indexOf(null);
  if(!canEdit()||!o||r.list!==G.bag||o.task||o.sealed||o.n<2||free<0)return '无法拆分 · 需要空格与至少两件';
  const n=floor(o.n/2);G.bag[free]=makeItem(o.key,n);if(s.raid)G.bag[free].owner=o.owner;o.n-=n;return ''
}
function tidy(){
  if(!canEdit())return '动作中，稍后再试';
  const bag=G.bag.map(()=>null);
  for(const o of G.bag.filter(Boolean).sort((a,b)=>def(a).kind.localeCompare(def(b).kind)||a.key.localeCompare(b.key)))
    if(!applyBag(bag,o))return '整理失败';
  G.bag=bag;refreshGear();return ''
}
function unload(o){
  if(o?.aidAmmo)return 'K9 临时弹不可退回 · 换装普通弹时清除';
  if(!canEdit()||!o?.mods||!o.rounds||!G.bag.includes(o)&&!Object.values(G.slots).includes(o))return '无法退弹';
  if(!ejectToBag(o,o.rounds))return '请为子弹腾出空间';
  o.chamber=true;return ''
}
const suits=o=>def(o).kind==='ammo'?hands.some(k=>G.slots[k]&&caliber(def(G.slots[k]).gun)===o.key):
  o.key in parts?compatible(p.mode,o.key):true;
function desc(o){
  if(o.proof===4)return '调令凭证 · 坐标贴纸下露出原来的灯位，带出后核查';
  if(o.proof===3)return '银线救援箱 · 夹层内有两份航图，带出后核查';
  if(o.evidence==='cell')return '引航灯 · 安装到接收机，离开演练后归还';
  if(o.evidence)return ({key:'检修钥匙 · 东端 B1',black:'货板 HX-17 · 记录仪',data:'港口核心 · 终端数据'})[o.evidence]||'机密文件 0'+o.evidence.slice(-1);
  if(o.task)return '封存专件 · 保持随身，成功带出兑现行动奖励';
  if(o.sealed)return '未解密航单 · 基础估值 420，正式撤出后解密至 4,200';
  const d=def(o);
  if(o.aidAmmo)return 'K9 临时弹 ×'+o.aidAmmo+' · 不计价 · 换弹清除';
  if(o.mods)return catalog[caliber(d.gun)].name+' · '+o.rounds+' / '+derive(d.gun,configOf(o),totalBoost()).mag+(o.chamber?' · 待上膛':'')+' · '+Object.keys(o.mods).length+' 件改装';
  if(d.max)return (d.kind==='head'?'头部':d.kind==='plate'?'胸腹板 · 仅替换':'胸腹')+
    ' · 标称 '+round(d.rate*100)+'% · '+(o.hp?'剩余可吸收 '+o.hp+' / '+d.max:'已破损 · 当前吸收 0');
  if(d.kind==='mod')return (suits(o)?'适配手持枪':'不适配手持枪')+' · '+d.tip;
  if(d.kind==='ammo')return suits(o)?'适配携带武器 · 共享备弹'+(o.key===caliber(p.mode)&&p.reserve[p.mode]<p.mag[p.mode]?' · 备弹不足一匣':''):'未携带适配武器';
  if(d.kind==='med')return d.seconds+' 秒 · '+(d.key==='repair'?'维修防具':d.key==='drink'?'体力 +40 · 25 秒减耗':'恢复 '+d.amount+' · 上限 '+d.limit);
  return '收藏物资 · 计入结算价值'
}
const rarityMarks=['◇','◆','◆◆','✦'];
const mountDefaults={main:'w3',second:'w2',side:'w14',head:'h1',body:'v1',plate:'plate'};
const socketDefaults={sight:'iron',muzzle:'brake',grip:'vertical',magazine:'quick',stock:'fixed',rail:'lamp',skin:'paint'};
function renderCell(key,o,title=''){
  const slot=key.slice(1),live=key==='e'+G.active,picked=key===selectedCell;
  const attr=' data-cell="'+key+'" draggable="'+!!o+'"';
  if(!o){
    const empty=title?itemPicture(mountDefaults[slot])+'<b>'+title+' · 空</b>':'<span aria-hidden="true">+</span>';
    return '<button class="cell empty"'+attr+' aria-label="'+(title||'背包格 '+(+slot+1))+'，空">'+empty+'</button>'
  }
  const d=def(o),rarity=clarity.rarity(o)||grades[d.grade],incompatible=!suits(o);
  const amount=o.mods?(o.aidAmmo?'临 ':'')+o.rounds+' 发':d.max?o.hp+'/'+d.max:d.stack>1?'×'+o.n:'';
  const label=[title,live?'手持':'',induction.itemName(o),rarity,amount,incompatible?'不适配':''].filter(Boolean).join('，');
  const flags=incompatible?'<em class="mismatch">不适配</em>':
    d.power>1?'<em>'+d.power+'×</em>':o.mods&&Object.keys(o.mods).length?'<em>改 '+Object.keys(o.mods).length+'</em>':'';
  const wear=d.max?'<i class="durability" style="width:'+o.hp/d.max*100+'%"></i>':'';
  return '<button class="cell g'+d.grade+(o.evidence==='cell'?' practiceCell':'')+(o.proof||o.evidence==='data'||o.evidence==='black'?' storyProof':'')+(picked?' picked':'')+(live?' live':'')+'"'+attr+
    ' aria-label="'+label+'" aria-pressed="'+picked+'" title="'+label+'">'+
    induction.picture(o)+'<small>'+(clarity.rarity(o)?'★ ':'')+(s.raid?(o.task?'任务':sourceName(o))+' '+(title||rarityMarks[d.grade]):title||rarityMarks[d.grade]+' <span>'+rarity+'</span>')+'</small>'+flags+
    '<span class="caption"><b>'+induction.itemName(o)+'</b><strong>'+amount+'</strong></span>'+wear+'</button>'
}
function socketButton(slot,label,key){
  const name=key?parts[key].name:'原厂';
  return '<button data-bag="off-'+slot+'" '+(key?'':'disabled')+' title="'+label+' · '+name+'">'+
    itemPicture(key||socketDefaults[slot])+'<span><small>'+label+'</small>'+name+'</span>'+(key?'×':'')+'</button>'
}
const actBtn=(action,label,css='')=>'<button class="'+css+'" data-bag="'+action+'">'+label+'</button>';
// A quick second look can use the current cells. Compare the entire
// freshly computed UI, never the inventory reference or a frame timer.
let packMarkup='';
function paintPack(message=''){
  message=message||induction.packTip();
  const prev=pouch.open&&$('.packBody')?.scrollTop,near=pouch.open&&$('.vicinity')?.scrollTop;
  const r=cellRef(selectedCell),o=r?.item,d=o&&def(o),cfg=configOf(activeGun());
  const buttons=[];
  if(o){
    if(r.bin)buttons.push(actBtn('take','拾取','bright'));
    if(o.mods&&r.mount&&r.k!==G.active)buttons.push(actBtn('hold','切换到此枪','bright'));
    if(d.kind==='gun'&&!r.mount){
      buttons.push(actBtn('emain','换入主槽 1'),actBtn('esecond','换入主槽 2'))
    }
    if(!r.mount&&['head','body','plate'].includes(d.kind))buttons.push(actBtn('e'+d.kind,'穿戴 / 替换','bright'));
    if(!r.bin){
      if(s.raid&&smallAsset(o))buttons.push(actBtn('secure','放入安全箱','bright'));
      if(d.kind==='med'&&!o.task)buttons.push(actBtn('use','使用','bright'));
      if(d.kind==='mod')buttons.push(actBtn('fit','装到手持枪','bright'));
      if(o.n>1)buttons.push(actBtn('split','拆半'));
      if(o.mods)buttons.push(actBtn('unload','取出弹药'));
      if(r.mount&&r.k!=='side')buttons.push(actBtn('store','卸入背包'));
      if(r.k!=='side')buttons.push(actBtn('drop','丢弃','warn'))
    }
  }
  const nearby=nearBins(),space=G.bag.filter(Boolean).length;
  const links=Object.entries(sockets).map(([k,n])=>socketButton(k,n,cfg[k])).join('');
  const projected=target=>{
    const v=transact(selectedCell,target);
    return v.error||((target[0]==='e'?'替换 ':target==='take'?'拾取 ':'丢弃 ')+(v.diff>0?'+':'')+v.diff.toFixed(2)+' kg → '+v.kg.toFixed(2)+' kg')
  };
  const markup='<header><strong>战术背包</strong><span>'+sectorAt(p.pos).name+'　/　'+(p.pos.y<0?'B1':p.pos.y>7?'RF':p.pos.y>3?'L2':'L1')+'</span><b>生命 '+p.hp+(s.raid?'　可带出 '+raidValue():'　·　估值 '+burden('value'))+'</b>'+actBtn('close','返回　×')+'</header>'+
    '<div class="packBody"><section><h3>穿戴装备 <small>青框为手持枪</small></h3><div class="cells worn">'+Object.entries(mounts).map(([k,n])=>renderCell('e'+k,G.slots[k],n)).join('')+'</div>'+
    '<h3>'+guns[p.mode].name+'　/　改装 <small>点按拆卸</small></h3><div class="sockets">'+links+'</div></section>'+
    '<section class="bagPanel"><h3>背包　'+space+' / 18 <small>'+loadNames[G.tier]+'　'+G.kg.toFixed(2)+' / 40 kg</small></h3>'+
    '<div class="mass"><i style="clip-path:inset(0 '+max(0,100-G.kg*2.5)+'% 0 0)"></i></div><div class="scale"><span>轻装 ≤16</span><span>常规 ≤24</span><span>重装 ≤32</span><span>超载</span></div>'+
    '<div class="cells gridBag">'+G.bag.map((v,i)=>renderCell('b'+i,v)).join('')+'</div><div class="organize">'+actBtn('sort','一键整理')+actBtn('auto','自动装配 '+(bench.data.auto?'开':'关'))+'<small>'+catalog[caliber(p.mode)].name+'　'+p.reserve[p.mode]+' 发</small></div></section>'+
    '<section class="vicinity">'+(s.raid?'<h3>安全箱 <small>阵亡保留 · 点按取回</small></h3><div class="sockets">'+G.safe.map((o,i)=>o?'<button data-bag="recover'+i+'">'+induction.picture(o)+def(o).name+'</button>':'<button data-bag disabled>空 · 单件配件 / 收藏</button>').join('')+'</div>':'')+'<h3>附近物资 <small>可见 · 同层</small></h3>'+
    (nearby.length?nearby.map(b=>'<h4>'+b.name+'　'+range(p.pos,b.pos).toFixed(1)+' m</h4><div class="cells">'+b.items.map(v=>renderCell('n'+v.uid,v)).join('')+'</div>').join(''):'<p>靠近物资，长按 F 或触摸搜索。<br>隔墙或跨层无法取物。</p>')+
    '<div class="discard" data-cell="drop">拖到这里丢弃</div></section></div>'+
    '<footer><div class="selection">'+(o?induction.picture(o):'')+'<div><strong>'+(o?(o.task?'任务专件':sourceName(o))+' '+induction.itemName(o)+'　'+grades[d.grade]+' · '+itemCost(o).toFixed(2)+' kg · '+(s.raid?'可带出 '+estimate(collectAssets([o]).items):'估值 '+itemCost(o,'value')):'选择一件物品')+'</strong><p>'+(o?desc(o):'拖放或点选两个格位来移动、合并与交换。点击已选格取消。')+'</p><output>'+(message||(o?projected(r.bin&&['head','body','plate'].includes(d.kind)?'e'+d.kind:r.bin?'take':'drop'):'战斗暂停 · Tab / Esc 返回'))+'</output></div></div><nav>'+buttons.join('')+'</nav></footer>';
  if(packMarkup!==markup){
    pouch.innerHTML=markup;
    packMarkup=markup;
    if(prev)$('.packBody').scrollTop=prev;
    if(near)$('.vicinity').scrollTop=near
  }else if(!pouch.open){
    $('.packBody').scrollTop=0;
    $('.vicinity').scrollTop=0
  }
}
// Prepare actual loadout cells before the first interaction. Opening always
// recomputes the full markup: walking, shots and looting may invalidate it.
function primePack(){
  selectedCell=dragCell='';
  paintPack()
}
function openPack(focus=null){
  if(!s.tactical||state!=='play')return;
  if(s.raid&&G.counts.pick)s.raid.packSeen=true;
  state='paused';panel='pouch';unlock();resetInput();G.focus=focus;selectedCell='';dragCell='';
  p.interact=0;G.hold=null;paintPack();pouch.showModal();
  if(s.raid?.lesson?.step===2)pouch.querySelector('.vicinity .practiceCell')?.scrollIntoView({block:'nearest'})
}
function closePack(){
  pouch.close();G.focus=null;dragCell='';p.supply=null;
  // Resume through the normal animation loop, like the map and pause
  // screens. Drawing a second, zero-time copy in the key handler enqueued
  // the whole world before the next input, even on an unchanged loadout.
  proceed()
}
function bagAction(action){
  const r=cellRef(selectedCell),o=r?.item;
  let error='';
  if(action==='close')return closePack();
  if(action==='secure')error=storeSmall();
  else if(action.startsWith('recover'))error=storeSmall(+action.slice(-1));
  else if(action==='sort')error=tidy();
  else if(action==='auto'){bench.data.auto=!bench.data.auto;bench.persist()}
  else if(action.startsWith('off-'))error=changePart(action.slice(4),null,true);
  else if(!o)error='请先选择物品';
  else if(action==='hold'){
    if(!canEdit())error='请先完成动作';
    else{closePack();selectSlot(r.k);return}
  }else if(action==='use'){
    error=beginUse(o);if(!error){closePack();return}
  }else if(action==='fit')error=changePart(def(o).slot,o);
  else if(action==='unload')error=unload(o);
  else if(action==='split')error=splitCell(selectedCell);
  else{
    if(action==='store')action='b'+G.bag.indexOf(null);
    error=transact(selectedCell,action,true).error
  }
  if(!error)selectedCell='';
  paintPack(error||'操作完成')
}
pouch.oncancel=e=>{e.preventDefault();closePack()};
pouch.onclick=e=>{
  const button=e.target.closest('[data-bag]'),cell=e.target.closest('[data-cell]');
  if(button)return bagAction(button.dataset.bag);
  if(!cell)return;
  const to=cell.dataset.cell;
  if(selectedCell&&selectedCell!==to)return bagAction(to);
  selectedCell=to===selectedCell||!cellRef(to)?.item?'':to;paintPack()
};
pouch.ondragstart=e=>{
  dragCell=e.target.closest('[data-cell]')?.dataset.cell||'';
  if(!cellRef(dragCell)?.item)return e.preventDefault();
  e.dataTransfer.setData('text/plain',dragCell)
};
function previewTransfer(key){
  const from=dragCell||selectedCell;
  if(!from||!key||from===key||!['take','drop'].includes(key)&&!cellRef(key))return;
  const v=transact(from,key);
  packMarkup='';
  $('#pouch output').textContent=v.error||'预计 '+v.kg.toFixed(2)+' kg （'+(v.diff>0?'+':'')+v.diff.toFixed(2)+'）'
}
pouch.onmouseover=e=>previewTransfer(e.target.closest('[data-cell],[data-bag]')?.dataset.cell||e.target.closest('[data-bag]')?.dataset.bag);
pouch.ondragover=e=>{e.preventDefault();previewTransfer(e.target.closest('[data-cell]')?.dataset.cell)};
pouch.ondrop=e=>{
  e.preventDefault();const to=e.target.closest('[data-cell]')?.dataset.cell;
  if(!to||!dragCell)return;
  selectedCell=dragCell;dragCell='';bagAction(to)
};
pouch.ondragend=()=>dragCell='';
