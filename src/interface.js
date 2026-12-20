// A single briefing uses the current rules and inventory. It never launches
// a transaction or writes a run. Only the existing preparation screens do.
const briefing=(()=>{
  const descriptions={
    raid:['黑潮港','10 分钟内活着撤离。搜箱或选合约，带回战利品。','自备有损失风险，可免费借用。填写复试种子只练习。','借用免费 · 自备有风险'],
    team:['港区码头','离线 5 对 5，6 分钟内先到 40 分或领先。平分加时。','独立配装，计入生涯，不消耗仓库物品。','正式 · 独立配装'],
    range:['训练靶场','不限时，试枪、测距、读靶纸。随时暂停退出。','免费练习，不扣实物，不结算成长。','免费 · 不结算'],
    classic:['黑潮港','推进或驻守，击败第五波主宰。街机无限备弹，战术要补给。','本局装备，计入生涯。部署点可调整。','正式 · 装备限本局'],
    defuse:['潮门枢纽','5 对 5 攻守轮换，部署或解除装置。比较回合胜场。','局内采购。整备页可改练习，不扣仓库。','局内采购 · 可练习'],
    royale:['雾脊群岛','16 或 32 人，落地搜装备，进入安全区，存活到最后。','落地搜集。整备页可改练习，不扣仓库。','落地搜集 · 可练习']
  };
  const launch=$("#start"),detail=document.createElement('button');
  detail.id='ruleSummary';detail.dataset.do='compare';detail.title='六种行动的目标、胜负与风险';
  $('#modes').after(detail);
  $('#navigation').setAttribute('role','navigation');
  $('#navigation').setAttribute('aria-label','基地');
  $('#pose').setAttribute('aria-label','实时预览');
  function sync(){
    const [zone,,,cost]=descriptions[menuMode];
    detail.innerHTML='<span>'+zone+' · '+cost+'</span><b>对比 ›</b>';
    launch.setAttribute('aria-label',modeList[menuMode][0]+' · '+launch.textContent)
  }
  function paint(d,gallery,note){
    const entry=$('[data-base=archive] b');
    entry.insertAdjacentHTML('beforeend','<span class="short7">档案</span>');
    if(gallery)return;
    const face=$('#identity'),b=d.book;
    if(pref.coach){
      face.insertAdjacentHTML('afterbegin','<div id="warmup"><button data-do="warmup"><b>先练枪</b><small>免费靶场</small></button><button data-do="skipWarmup" aria-label="关闭练枪提示">×</button></div>')
    }
    const reason=note||d.flight||d.active?note||'核对上局':manifest.blocked||manifest.memory||/失败|占用/.test(manifest.status())?'存档提示':
      d.inbox.length?'待接收 '+d.inbox.length:d.stock.length>=d.capacity?'仓库已满':'';
    const prize=career.prizes(b).length;
    const k=reason?'attention':prize?'d7:open:0':'d7:open:1';
    const n=b.track||b.story+1;
    const line=reason|| (prize?'待领取 '+prize:career.stories[n-1]?.[0]);
    if(line){
      face.insertAdjacentHTML('beforeend','<button class="signal7" data-do="'+k+'">'+escapeText(line)+' ›</button>');
      if(reason||prize)face.prepend(face.lastElementChild)
    }
    const goal=face.querySelector('.next7 p');
    if(goal&&n<=6)goal.textContent=(n===6?'经典战术':'黑潮撤离')+' · 已交付 '+b.story+'/6。'+goal.textContent+' 返厅到档案领取。'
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
      modeAction('mode-'+k.slice(6));home();launch.focus();return true
    }
    return false
  }
  return {sync,paint,action}
})();
