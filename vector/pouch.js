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
  write(a,null);
  if(to==='take'){
    if(!applyBag(bag,src))return fail('背包已满 · 可直接交换')
  }else if(to==='drop'){
    if(a.bin)return fail('已经在地面')
  }else if(!b)return fail('目标不存在或不可达');
  else if(dst&&src.key===dst.key&&def(src).stack>1&&dst.n<def(dst).stack){
    const n=min(def(dst).stack-dst.n,src.n);
    write(b,{...dst,n:dst.n+n});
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
    const changed=from==='e'+G.active||to==='e'+G.active;
    if(!slots[G.active])G.active=hands.find(k=>slots[k]);
    if(changed){p.empty=!!activeGun().chamber;p.aim=p.heat=p.kick=p.chain=0}
    if(a.bin&&!b?.bin||!a.bin&&b?.bin&&dst)G.counts.pick++;
    if(to==='drop'||(!a.bin&&b?.bin)||a.bin&&dst&&!b?.bin)G.counts.drop++;
    refreshGear();
    if(a.bin&&to==='take'&&bench.data.auto&&src.key in parts&&!activeGun().mods[def(src).slot])
      changePart(def(src).slot,src);
    Sound.cue('insert',0,p.mode)
  }
  return {kg,diff}
}
function splitCell(key){
  const r=cellRef(key),o=r?.item,free=G.bag.indexOf(null);
  if(!canEdit()||!o||r.list!==G.bag||o.n<2||free<0)return '无法拆分 · 需要空格与至少两件';
  const n=floor(o.n/2);G.bag[free]=makeItem(o.key,n);o.n-=n;return ''
}
function tidy(){
  if(!canEdit())return '动作中，稍后再试';
  const bag=G.bag.map(()=>null);
  for(const o of G.bag.filter(Boolean).sort((a,b)=>def(a).kind.localeCompare(def(b).kind)||a.key.localeCompare(b.key)))
    if(!applyBag(bag,o))return '整理失败';
  G.bag=bag;refreshGear();return ''
}
function unload(o){
  if(!canEdit()||!o?.mods||!o.rounds||!G.bag.includes(o)&&!Object.values(G.slots).includes(o))return '无法退弹';
  const bag=G.bag.slice();
  if(!applyBag(bag,makeItem(caliber(def(o).gun),o.rounds)))return '请为子弹腾出空间';
  o.rounds=0;o.chamber=true;G.bag=bag;refreshGear();return ''
}
const glyphPath={
 gun:'M2 8h13l3 2h11v2H18l-2 7h-3l1-7H9l-2 5H4l1-6H2z',
 ammo:'M7 19V7l2-4 2 4v12zm6 0V7l2-4 2 4v12zm6 0V7l2-4 2 4v12z',
 head:'M5 15C2 0 28-2 26 15H13v5H9l-1-5z',
 body:'M9 2l4 3h4l4-3 3 2-2 5 3 3-2 9H7l-2-9 3-3-2-5zM10 11h10v-2H10zm0 5h10v-2H10z',
 med:'M11 2h8v6h6v7h-6v6h-8v-6H5V8h6z',
 plate:'M9 2h12l3 4v14H6V6z',
 mod:'M4 8h18l4-3v13l-4-3H4zm8-4h6v3h-6zm-2 12h10v3H10z',
 trade:'M8 2h12l4 4v14H8zm3 8h10V8H11zm0 5h10v-2H11z'
};
const suits=o=>def(o).kind==='ammo'?hands.some(k=>G.slots[k]&&caliber(def(G.slots[k]).gun)===o.key):
  o.key in parts?compatible(p.mode,o.key):true;
function desc(o){
  const d=def(o);
  if(o.mods)return catalog[caliber(d.gun)].name+' · '+o.rounds+' / '+derive(d.gun,configOf(o),totalBoost()).mag+(o.chamber?' · 待上膛':'')+' · '+Object.keys(o.mods).length+' 件改装';
  if(d.max)return '耐久 '+o.hp+' / '+d.max+' · 减伤 '+round(d.rate*100)+'%'+(o.key==='plate'?' · 仅替换':'');
  if(d.kind==='mod')return (suits(o)?'适配手持枪':'不适配手持枪')+' · '+d.tip;
  if(d.kind==='ammo')return suits(o)?'适配携带武器 · 共享备弹'+(o.key===caliber(p.mode)&&p.reserve[p.mode]<p.mag[p.mode]?' · 备弹不足一匣':''):'未携带适配武器';
  if(d.kind==='med')return d.seconds+' 秒 · '+(d.key==='repair'?'维修防具':d.key==='drink'?'体力 +40 · 25 秒减耗':'恢复 '+d.amount+' · 上限 '+d.limit);
  return '收藏物资 · 计入结算价值'
}
function renderCell(key,o,title=''){
  const selected=key===selectedCell,gear=key[0]==='e',d=o?def(o):null;
  let badge=title,tag='',amount='';
  if(o){
    tag='<svg viewBox="0 0 30 23"><path fill-rule="evenodd" d="'+glyphPath[d.kind]+'"/></svg>';
    badge=title||['◇','◆','◆◆','✦'][d.grade]+' '+grades[d.grade];
    amount=o.mods?o.rounds+' 发':d.max?o.hp+'/'+d.max:'×'+o.n;
    if(!suits(o))amount+=' · 不适配'
  }
  return '<button class="cell '+(selected?'picked ':'')+(gear&&key==='e'+G.active?'live ':'')+'g'+(d?.grade||0)+'" data-cell="'+key+'" draggable="'+!!o+'"><small>'+badge+'</small>'+tag+
    '<b>'+(d?.name||'—')+'</b><span>'+amount+'</span>'+(d?.max?'<i style="width:'+o.hp/d.max*100+'%"></i>':'')+'</button>'
}
const actBtn=(action,label,css='')=>'<button class="'+css+'" data-bag="'+action+'">'+label+'</button>';
function paintPack(message=''){
  const prev=$('.packBody')?.scrollTop||0,near=$('.vicinity')?.scrollTop||0;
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
      if(d.kind==='med')buttons.push(actBtn('use','使用','bright'));
      if(d.kind==='mod')buttons.push(actBtn('fit','装到手持枪','bright'));
      if(o.n>1)buttons.push(actBtn('split','拆半'));
      if(o.mods)buttons.push(actBtn('unload','取出弹药'));
      if(r.mount&&r.k!=='side')buttons.push(actBtn('store','卸入背包'));
      if(r.k!=='side')buttons.push(actBtn('drop','丢弃','warn'))
    }
  }
  const nearby=nearBins(),space=G.bag.filter(Boolean).length;
  const links=Object.entries(sockets).map(([k,n])=>'<button data-bag="off-'+k+'" '+(!cfg[k]?'disabled':'')+'>'+n+'　'+(cfg[k]?parts[cfg[k]].name+' ×':'原厂')+'</button>').join('');
  const projected=target=>{
    const v=transact(selectedCell,target);
    return v.error||((target[0]==='e'?'替换 ':target==='take'?'拾取 ':'丢弃 ')+(v.diff>0?'+':'')+v.diff.toFixed(2)+' kg → '+v.kg.toFixed(2)+' kg')
  };
  pouch.innerHTML='<header><strong>战术背包</strong><span>'+sectorAt(p.pos).name+'　/　'+(p.pos.y<0?'B1':p.pos.y>7?'RF':p.pos.y>3?'L2':'L1')+'</span><b>生命 '+p.hp+'　·　估值 '+burden('value')+'</b>'+actBtn('close','返回　×')+'</header>'+
    '<div class="packBody"><section><h3>穿戴装备 <small>青框为手持枪</small></h3><div class="cells worn">'+Object.entries(mounts).map(([k,n])=>renderCell('e'+k,G.slots[k],n)).join('')+'</div>'+
    '<h3>'+guns[p.mode].name+'　/　改装 <small>点按拆卸</small></h3><div class="sockets">'+links+'</div></section>'+
    '<section><h3>背包　'+space+' / 18 <small>'+loadNames[G.tier]+'　'+G.kg.toFixed(2)+' / 40 kg</small></h3>'+
    '<div class="mass"><i style="width:'+min(100,G.kg*2.5)+'%"></i></div><div class="scale"><span>轻装 ≤16</span><span>常规 ≤24</span><span>重装 ≤32</span><span>超载</span></div>'+
    '<div class="cells gridBag">'+G.bag.map((v,i)=>renderCell('b'+i,v)).join('')+'</div><div class="organize">'+actBtn('sort','一键整理')+actBtn('auto','自动装配 '+(bench.data.auto?'开':'关'))+'<small>'+catalog[caliber(p.mode)].name+'　'+p.reserve[p.mode]+' 发</small></div></section>'+
    '<section class="vicinity"><h3>附近物资 <small>可见 · 同层</small></h3>'+
    (nearby.length?nearby.map(b=>'<h4>'+b.name+'　'+range(p.pos,b.pos).toFixed(1)+' m</h4><div class="cells">'+b.items.map(v=>renderCell('n'+v.uid,v)).join('')+'</div>').join(''):'<p>靠近物资，长按 F 或触摸搜索。<br>隔墙或跨层无法取物。</p>')+
    '<div class="discard" data-cell="drop">拖到这里丢弃</div></section></div>'+
    '<footer><div><strong>'+(o?d.name+'　'+itemCost(o).toFixed(2)+' kg　·　'+itemCost(o,'value'):'选择一件物品')+'</strong><p>'+(o?desc(o):'拖放或点选两个格位来移动、合并与交换。点击已选格取消。')+'</p><output>'+(message||(o?projected(r.bin&&['head','body','plate'].includes(d.kind)?'e'+d.kind:r.bin?'take':'drop'):'战斗暂停 · Tab / Esc 返回'))+'</output></div><nav>'+buttons.join('')+'</nav></footer>';
  $('.packBody').scrollTop=prev;$('.vicinity').scrollTop=near
}
function openPack(focus=null){
  if(!s.tactical||state!=='play')return;
  state='paused';panel='pouch';unlock();resetInput();G.focus=focus;selectedCell='';dragCell='';
  p.interact=0;G.hold=null;paintPack();pouch.showModal()
}
function closePack(){
  pouch.close();G.focus=null;dragCell='';p.supply=null;
  proceed();render(0)
}
function bagAction(action){
  const r=cellRef(selectedCell),o=r?.item;
  let error='';
  if(action==='close')return closePack();
  if(action==='sort')error=tidy();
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
