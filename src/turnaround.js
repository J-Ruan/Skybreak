// A quote never owns an item. Inventory changes are replayed under the departure lease.
const turnaround=(()=>{
  let pending=null,message='',expanded=false;
  function reset(){pending=null;message='';expanded=false}
  const action=(k,title,disabled=false)=>'<button data-do="kit10-'+k+'"'+(disabled?' disabled':'')+'>'+title+'</button>';
  function tools(d){
    if(pending){
      const q=pending;
      return '<div class="supply10 quote10" role="status"><h4>'+q.label+'　·　'+q.kg.toFixed(1)+' kg</h4>'+
        '<div>'+q.lines.map(escapeText).join('<br>')+'</div><p>港币　'+money(d.coins)+' → '+money(q.coins)+'</p><div class="strip10">'+
        action('cancel','取消')+action('accept','确认'+(q.delta?'支付 '+money(-q.delta):q.label))+'</div></div>'
    }
    return '<div class="supply10"><div class="strip10">'+action('last','↺ 上局配装',!d.recent)+action('stock','＋ 自动补给')+
      action('plans','预设　'+d.plans.filter(o=>o?.length).length+'/3')+'</div>'+
      (message?'<p role="status">'+escapeText(message)+'</p>':'')+
      (expanded?'<div class="plans10">'+d.plans.map((v,i)=>{
        const gun=v?.find(o=>o.cfg),info=v?.length?(gun?catalog[gun.key].name+' · ':'')+v.length+' 件':'空白预设';
        return '<div><span><b>0'+(i+1)+'</b>　'+info+'</span>'+action('apply'+i,'使用',!v?.length)+action('save'+i,v?.length?'覆盖':'保存',!selection.length)+'</div>'
      }).join('')+'<p>记录自备物资与配件。调用后重新选择保险，缺件先报价。</p></div>':'')+'</div>'
  }
  function edit(key){
    message='';
    try{
      const d=manifest.data;
      if(key==='cancel'){pending=null;return}
      if(key==='plans'){expanded=!expanded;return}
      if(key==='last'&&!d.recent?.length){selection=[];message='已恢复免费借用配置';return}
      const ids=selection.slice();
      const c=key==='stock'?{op:'replenish',ids}:key.startsWith('save')?{op:'save',ids,slot:+key.at(-1)}:
        {op:'fill',slot:key==='last'?3:+key.at(-1)};
      const q=key==='accept'?pending:quoteDeal(c);
      if(!q)return;
      if(key!=='accept'&&(q.delta<0||c.op==='save'&&d.plans[c.slot]?.length||c.op==='fill'&&d.insured.length)){
        pending=q;return
      }
      pending=null;manifest.outfitUpdate(q);
      if(q.c.op!=='save')selection=manifest.data.kit.slice();
      message=q.c.op==='save'?'已保存至预设 0'+(q.c.slot+1):q.c.op==='fill'?'配装已恢复 · 保险需重选':'已补充自备弹药与医疗用品'
    }catch(e){pending=null;message=e.message}
  }
  function result(){
    const r=manifest.data.book.reports[0]?.id===s.run?.id?manifest.data.book.reports[0]:s.freeze;
    if(!r||r.id!==s.run?.id||s.raid?.lesson||s.lab||s.hunt||manifest.data.active||manifest.data.flight)return '';
    const success=r.success,t=r.tide,practice=r.practice;
    const metrics=[['击败',r.kills||0],['伤害',round(r.damage||0)],['用时',clockText(r.duration||0)]];
    if(r.mode==='raid'&&success&&!practice)metrics.push(['带回物资',r.haul||0]);
    else if(r.mode==='team')metrics.push(['助攻',r.assists||0]);
    else if(r.mode==='royale'&&r.match?.rank)metrics.push(['名次','#'+r.match.rank]);
    else if(r.mode==='classic')metrics.push(['波次',s.wave+' / 5']);
    else metrics.push(['命中',r.hits||0]);
    const gains=practice?'练习 · 不计成长':r.excluded?'本局未计入成长':
      ['+'+(r.xp||0)+' XP',t?.supply?'建材 +'+(t.supply+t.bounty+t.secret):'',r.ratingChange?'积分 '+signed(r.ratingChange):''].filter(Boolean).join('　·　');
    const again=r.mode==='raid'&&!practice&&manifest.data.recent?.length?'恢复上局配装并整备':'快速再战';
    const badges=success&&t&&!practice?relics.map(([n],i)=>t.newFinds>>i&1?'<span>'+homeport.art(i)+'新入藏　'+n+'</span>':'').join(''):'';
    return '<section class="after10 '+(success?'won':'')+'"><div class="ribbon10"><small>SKYBREAK　/　'+(practice?'TRAINING':'AAR　'+String(r.serial||0).padStart(3,'0'))+'</small><strong>'+gains+'</strong></div>'+
      '<div class="metrics10">'+metrics.map(([title,value])=>'<div><b>'+value+'</b><span>'+title+'</span></div>').join('')+'</div>'+
      (badges?'<div class="finds10">'+badges+'</div>':'')+
      '<button class="btn hot" data-do="again10">'+again+'　›</button></section>'
  }
  async function replay(){
    if(!['debrief','victory','lost'].includes(panel)||manifest.data.active||manifest.data.flight||s.raid?.lesson)return;
    const mode=s.mode,practice=!!(s.raid?.practice||s.match?.practice||s.run?.practice),n=s.match?.n,job=s.raid?.contract||0;
    home();
    if(mode==='raid'){
      modeAction('mode-raid');contract=job;
      await outfit({practice,ids:practice?selection.slice():[]});
      if(panel!=='outfit'||!manifest.held)return;
      if(!practice&&manifest.data.recent?.length){act('kit10-last');return}
      act('launchRaid')
    }else if(mode==='team'||mode==='classic')start(mode);
    else if(expedition(mode))start(mode,{n,practice})
  }
  function compare(a,b){
    if(!a||!b||a===b)return '';
    const va=def(a),vb=def(b),pair=(name,x,y)=>'<div><span>'+x+'</span><small>'+name+'</small><span>'+y+'</span></div>';
    let rows=pair('估值',money(itemCost(a,'value')),money(itemCost(b,'value')))+pair('重量 kg',itemCost(a).toFixed(2),itemCost(b).toFixed(2));
    if(a.mods&&b.mods){
      const x=derive(va.gun,configOf(a)),y=derive(vb.gun,configOf(b));
      rows+=pair('口径',catalog[caliber(va.gun)].name,catalog[caliber(vb.gun)].name)+pair('弹匣',a.rounds+'/'+x.mag,b.rounds+'/'+y.mag)+
        pair('换弹 秒',x.load.toFixed(2),y.load.toFixed(2))+pair('倍率',x.power+'×',y.power+'×')+
        pair('配件',Object.keys(a.mods).length,Object.keys(b.mods).length)
    }
    if(va.max&&vb.max)rows+=pair('耐久',a.hp+'/'+va.max,b.hp+'/'+vb.max);
    if(va.kind==='med'&&vb.kind==='med')rows+=pair('使用 秒',va.seconds,vb.seconds)+pair('恢复量',va.amount,vb.amount);
    const type=a.locked||b.locked?'物品受保护':combineItems(b,a)&&b.n<vb.stack?'合并堆叠':'交换位置';
    return '<div class="compare10">'+pair(type,va.name,vb.name)+rows+pair('回收价',money(cashOut(a)),money(cashOut(b)))+'</div>'
  }
  return {reset,tools,edit,result,replay,compare,get pending(){return !!pending}}
})();
