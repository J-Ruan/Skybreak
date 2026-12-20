const modeList={
 raid:['黑潮撤离','10 分钟 · 搜刮撤离，阵亡仅保安全箱','选择出发装备'],
 team:['团队竞技','离线人机 5 对 5 · 6 分钟，独立配置','选择竞技配置'],
 range:['训练靶场','不限时 · 自由试装，不消耗实物','进入靶场'],
 classic:['经典五波','推进或驻守 · 五波决胜，装备限当局','开始行动'],
 defuse:['爆破模式','潮门枢纽 · 离线 5 对 5','断讯行动　›'],
 royale:['大逃杀','雾脊群岛 · 16 / 32 人','最后一人　›']
};
let menuMode=pref.lastMode in modeList?pref.lastMode:'raid',harborScene,harborImpacts,savedDrop=0,selection=[],contract=0,seedText='',viewAsset=-1;
const clockText=n=>floor(max(0,ceil(n))/60)+':'+String(max(0,ceil(n))%60).padStart(2,'0');
const signed=n=>n>0?'+'+n:String(n);
const modeGuide='<p><b>风暴港　/　0VERSION_NUMBER</b>　气象预报在出发清单。V 为车辆，长按 O 上车，W S 前进和制动倒车，A D 转向，空格手刹，T 视角，N 车灯，停稳按 O 离车。雨地提前刹车，浓雾放慢。斜纹栅栏可撞破，红桶会爆炸。靶场按 B 进入免费试驾。</p><p><b>港区基地</b>　拖动角色旋转，滚轮或双指缩放。也可用方向键。点枪进工坊，点防具进仓库。干员页可试用能力。撤离按 U 或点能力键，部署类再按一次确认，Esc 或取消键撤销。竞技、经典和标准试射无能力。</p><p><b>仓库与市场</b>　按编号认领实物，双击装备，选择两格合堆。工坊只存方案，仓库中补齐才装到自有枪。借用物与应急弹不可售。正式死亡、超时返还投保枪身或剩余防具。手填种子只做复试。换文件前到仓库的账单页导出备份。</p><p><b>黑潮撤离</b>　M 查看本局路线，L 使用终端，长按 F 搜箱。背包中借 / 获 / 自有代表来源。选中单件收藏或配件存入安全箱。进入绿圈按 F 或点接应，站立或蹲伏坚持 8 秒，可开火。离圈或被隔断要重新启动。刷新视为放弃。</p><p><b>团队竞技</b>　先取 40 分。青色菱形标记友方，按住 Tab 看战报，阵亡按 B 切换下次配置。无友伤，保护开枪即消失。</p><p><b>训练靶场</b>　B 试装，Tab 看命中报告。可调距离、防具和遮挡，保存样本后换装对照。保存蓝图须手动点选。</p>';
function syncMode(){
  if(!$('#modes').children.length)$('#modes').innerHTML='<strong>行动选择　 /　 '+String(VERSION_NUMBER).padStart(2,'0')+'</strong>'+Object.entries(modeList).map(([k,[title,desc]],i)=>
    '<button data-do="mode-'+k+'"><i></i><span><b>'+title+'</b><small>'+desc+'</small></span></button>').join('');
  for(const b of $$('#modes button'))b.setAttribute('aria-pressed',b.dataset.do==='mode-'+menuMode);
  $('#start b').textContent=modeList[menuMode][2];
  $('#deploy').hidden=$('.rules').hidden=$('.best').hidden=menuMode!=='classic'
}
function announce(line,key,topic='mission',priority=4){
  notice(line,2.15);Sound.cue('ping');
  if(key)Sound.say(key,topic,priority)
}
function leaveField(){
  touchPlan.clear();
  portDamage.clear();fleet.clear();climate.clear();Sound.quiet();
  missions.clear();s.registered=false;
  abilityKit.clear(true);Sound.hush();
  if(!harborScene){harborScene=scene;harborImpacts=impacts}
  clearObjects();impacts.clear();flights.length=0;resetInput();window.speechSynthesis?.cancel();
  if(s.raid)drop=savedDrop;
  if(s.mode==='team')$('#scores').innerHTML='';
  if(s.match){s.match.close();s.match=null}
  scene=harborScene;impacts=harborImpacts;
  for(const b of shown)releaseLoot(b);
  sites.length=0;lootMap.clear();town.route=[];town.target=town.guide=null;
  for(const g of padModels)if(g)g.visible=false;
  if(arenaDecor)arenaDecor.visible=false;
  if(relay)relay.visible=false;
  s.raid=s.team=s.lab=null;s.mode='classic';G.med=G.focus=G.hold=null;
  if(pouch.open)pouch.close()
}
function sheet(id,title,html){
  if(state==='play'){state='paused';unlock();resetInput();returnTo='pause'}
  panel=id;modal.dataset.screen=id;content.innerHTML='<h2>'+title+'</h2>'+html;
  if(!modal.open)modal.showModal();modal.scrollTop=0
}
function finishPanel(title,html){
  state='result';unlock();resetInput();flights.length=0;
  if(pouch.open)pouch.close();
  const retry=html.includes('retrySave')||html.includes('d7:retry');
  if(!retry&&s.mode!=='raid')html+=btn('prepare7','原模式整备');
  sheet('debrief',title,html)
}
function pauseMode(){
  if(s.match)return '<p>'+s.match.format.place+'　·　'+(s.match.practice?'练习':'正式')+'　'+clockText(s.time)+'</p>'+btn('continue','继续',true)+btn('settings','设置')+btn('quit9',s.match.wide&&s.match.me.dead?'保留名次并结算':'放弃本场');
  return '<p>'+modeList[s.mode][0]+'　/　'+clockText(s.time)+'</p>'+btn('continue','继续',true)+
    (s.raid?btn('chart','战区图 · M'):s.lab?btn('report','靶场报告'):btn('roster','双方战绩'))+
    btn('guide','操作指南')+btn('settings','游戏设置')+btn('restart',s.raid?'放弃并重新部署':'重新开始')+
    btn('menu',s.lab?.draft?'返回工坊':s.raid?'放弃并返回菜单':'返回菜单')
}
function cardsOf(items,selectable=false){
  return '<div class="items">'+items.map((o,i)=>'<button '+(selectable?'data-do="look'+i+'"':'disabled')+' class="'+(selection.includes(o.pid)?'chosen':'')+'">'+
    itemPicture(o.key)+'<b>'+def(o).name+'</b><small>'+(o.locked?'锁定 · ':'')+(o.mods?o.rounds+' 发 · 改 '+Object.keys(o.mods).length+(o.chamber?' · 待上膛':''):def(o).max?'耐久 '+o.hp:'×'+o.n)+'</small></button>').join('')+'</div>'
}
async function outfit(draft=null){
  if(!manifest.held&&!await manifest.acquire()){
    sheet('blocked','其他标签正在使用清单','<p>请先结束另一页的撤离行动或退出出发装备页。</p>'+btn('menu','返回'));return
  }
  if(!manifest.recover()){
    sheet('blocked','中断记录未写入','<p>请释放空间后重试。不会重复发放资产。</p>'+btn('menu','返回'));return
  }
  const ch=manifest.data.book.track;if(ch>=2&&ch<=4)contract=ch-2;
  portUI.plan();
  selection=(draft?.ids||manifest.data.kit).filter(id=>manifest.data.stock.some(o=>o.pid===id&&!o.locked));viewAsset=draft?.view||-1;showStock()
}
function rememberSeed(){if($('#seed'))seedText=$('#seed').value.replace(/\D/g,'').slice(0,9)}
const shortId=o=>'#'+o.pid.slice(-8);
function itemLabel(o){
  return def(o).name+' '+shortId(o)+' ×'+o.n+(o.mods?' · '+o.rounds+' 发 · '+(Object.values(o.mods).map(m=>def(m).name).join('/')||'原厂')+(o.chamber?' · 待上膛':''):def(o).max?' · 耐久 '+o.hp+'/'+def(o).max:'')+' · 估值 '+itemCost(o,'value')
}
function showStock(note=''){
  const {stock,last}=manifest.data,item=stock.find(o=>o.pid===viewAsset);
  const chosen=stock.filter(o=>selection.includes(o.pid)),w=chosen.find(o=>o.mods);
  const track=manifest.data.book.track;
  if(!seedText&&track>=2&&track<=4)contract=track-2;
  const info=contracts[contract];
  sheet('outfit','黑潮撤离　/　出发清单','<div class="briefing"><section><h4>01　选择行动　·　可选</h4><div class="tabs">'+contracts.map(([name],i)=>btn('job'+i,name,i===contract)).join('')+'</div>'+
    '<p>'+info[1]+'。成功额外获得'+catalog[info[2]].name+'（'+catalog[info[2]].value+'）。</p>'+
    (track&&track!==6?'<p class="warn">追踪　'+career.stories[manifest.data.book.track-1][0]+' · '+career.stories[manifest.data.book.track-1][1]+' 复试不计成长。</p>':'')+
    portUI.forecast()+'<label>复试种子 <input id="seed" inputmode="numeric" maxlength="9" placeholder="留空为正式局" value="'+seedText+'"></label><p>手输种子仅复试，不影响正式资产。未解密航单失败保底 420，正式撤出估值 4,200。</p>'+
    portUI.override()+'<h4>02　'+operators[manifest.data.operator][0]+'　/　免费借用　/　'+guns[primaryGun()].name+' + K9</h4><p>七处起点随机部署，10 分钟内从绿圈离开。普通口可直接走，金库有守卫。借用物及出发箱物品不计收益。</p>'+
    '<p>安全箱'+manifest.data.safeSize+'格，仅限单件非借用、非任务收藏或配件。阵亡、超时、刷新、放弃仅保留安全箱与未带入物。</p><small>'+escapeText(manifest.status())+'</small>'+
    planDetails7(chosen)+'<p>含借用 '+carryPlan(chosen).kg.toFixed(2)+' / 40 kg · 自有风险 '+estimate(chosen)+'<br>'+chosen.map(o=>itemLabel(o)+(manifest.data.insured.includes(o.pid)?' · 入场保费 '+premium(o):' · 无保险')).join('<br>')+'</p><small>死亡或超时返还投保空枪身、剩余耐久防具。主动丢弃、放弃、中断除外。</small>'+
    '<p class="warn">'+note+'</p>'+btn('launchRaid',seedText?'复试出发 · 不结算':chosen.length?'确认带入 '+chosen.length+' 件 · 出发':'免费包出发',true)+btn('menu','返回主菜单')+'</section>'+
    '<section><h4>带出清单　'+stock.length+' 件　/　估值 '+estimate(stock)+'</h4>'+
    (last?'<p>上次'+last.reason+'　综合变化 '+signed(last.total??last.net-(last.fee||0))+'</p>':'')+
    '<p>点实物查看，再单独选择带入或放回。最多 1 枪、每部位 1 件防具和 13 叠物资，含借用包限重 40 kg。</p>'+
    (w?'<p>手持 '+def(w).name+'　'+w.rounds+' 发　'+Object.values(w.mods).map(m=>def(m).name).join(' · ')+'</p>':'')+
    (item?'<p>'+itemLabel(item)+'　'+itemCost(item).toFixed(2)+' kg · 估值 '+itemCost(item,'value')+(item.mods?' · '+Object.values(item.mods).map(m=>def(m).name).join('/'):'')+'</p><div class="tabs">'+btn('toggleLoad',selection.includes(item.pid)?'放回':'选择带入',true)+btn('discardAsset','永久丢弃')+(item.mods?btn('trial','试用副本'): '')+'</div>':'')+
    (stock.length?cardsOf(stock,true):'<p>暂无带出物。第一次可以先到附近的补给箱，把合金组件放进安全箱。</p>')+'</section></div>')
}
function launchRaid(){
  rememberSeed();
  const load=manifest.data.stock.filter(o=>selection.includes(o.pid));
  const plan=carryPlan(load);
  if(plan.error)return showStock(plan.error);
  if(!seedText&&load.filter(o=>manifest.data.insured.includes(o.pid)).reduce((n,o)=>n+premium(o),0)>manifest.data.coins)return showStock('保费不足，请解除保险或减少装备');
  const run={id:uniqueId(),load:structuredClone(load),practice:seedText!==''};
  const chapter=manifest.data.book.track;
  start('raid',{...run,contract:!run.practice&&chapter>=2&&chapter<=4?chapter-2:contract,weather:run.practice?portUI.selected():undefined,seed:seedText===''?portUI.seed:+seedText})
}
function raidMap(){
  const r=s.raid,[a,b]=r.pads;
  return raidPlan5()+'<div class="routeList">'+(s.mission?.chapter?btn('go-story','主线 · '+career.stories[s.mission.chapter-1][0]):'')+btn('go-normal',a.name+' · 常开',true)+btn('go-alt',b.name+' · '+(town[b.need.id]?'已解锁':b.need.name))+
    btn('go-goal',contracts[r.contract][0]+' · '+(hasTask()?'带出兑现':sectorAt(r.goal.pos).name+' '+deckName(r.goal.pos.y)))+
    btn('go-near','医药 / 弹 · '+deckName(r.local.floor))+btn('go-gold','航单 / 改装枪 · '+sectorAt(r.gold.pos).name+' '+deckName(r.gold.floor))+'</div>'
}
function modePanel(code){
  if(s.lab)return labPanel(code==='KeyB');
  if((code==='KeyB'||code==='touch')&&s.team.me.dead)return teamSetup(true);
  $('#scores').hidden=code==='touch'?!$('#scores').hidden:false;scorePanel()
}
function modeAction(k){
  if(k==='prepare7'&&panel==='debrief'&&!manifest.data.active&&!manifest.data.flight){
    const mode=s.mode;home();modeAction('mode-'+mode);
    if(mode==='classic'||mode==='range')$('#start').focus();else act('start');
    return true
  }
  if(k.startsWith('port8')){portUI.command(k);return true}
  if(dossier.action(k))return true;
  if(k==='receive'){home();depot.open();return true}
  if(k.startsWith('mode-')){menuMode=k.slice(5);pref.lastMode=menuMode;save();sync();return true}
  if(k==='start'&&menuMode!=='classic'){
    if(expedition(menuMode))brief9();else if(menuMode==='raid')outfit();else if(menuMode==='range')start('range');else teamSetup();return true
  }
  if(k==='outfit'){outfit();return true}
  if(panel==='outfit'){
    rememberSeed();
    if(k==='launchRaid'){launchRaid();return true}
    if(k.startsWith('job')){
      const chapter=manifest.data.book.track;
      if(!seedText&&chapter>=2&&chapter<=4)showStock('正式局自动匹配主线。要更换委托，请先在档案中取消追踪。');
      else{contract=+k.slice(3);showStock()}
      return true
    }
    if(k.startsWith('look')){
      viewAsset=manifest.data.stock[+k.slice(4)]?.pid;showStock();return true
    }
    const o=manifest.data.stock.find(o=>o.pid===viewAsset);
    if(k==='toggleLoad'&&o){
      if(o.locked){showStock('已锁定，请在仓库解锁');return true}
      selection=selection.includes(o.pid)?selection.filter(a=>a!==o.pid):[...selection,o.pid];showStock();return true
    }
    if(k==='trial'&&o){manifest.free();start('range',{id:def(o).gun,cfg:configOf(o),trial:true,packing:{ids:selection.slice(),view:viewAsset}});return true}
    if(k==='discardAsset'&&o){if(o.locked||manifest.data.kit.includes(o.pid)||selection.includes(o.pid)){showStock('请先解除装备和保护锁');return true}sheet('discard','永久丢弃 '+itemLabel(o)+'？',btn('erase','确认丢弃')+btn('cancelErase','取消',true));return true}
  }
  if(k==='erase'||k==='cancelErase'){
    if(k==='erase'&&!manifest.discard(viewAsset)){showStock('写入失败');return true}
    selection=selection.filter(id=>manifest.data.stock.some(o=>o.pid===id));viewAsset=-1;showStock();return true
  }
  if(s.raid){
    if(k.startsWith('go-')){s.raid.navigate=k.slice(3);raidGuide();proceed();return true}
    if(k==='retrySave'){settleRaid(s.raid.receipt.reason);return true}
    if(!s.raid.ends&&(k==='restart'||k==='menu')){
      sheet('abandon','确认放弃行动？',s.raid.practice?'<p>本局为复试，退出不扣费，不保留练习物资。</p>'+btn('abandonRun','结束练习')+btn('continue','继续行动',true):'<p>箱外可带出物将丢失，当前估值 '+(raidValue()-estimate(G.safe))+'。安全箱保留 '+estimate(G.safe)+'。</p>'+btn('abandonRun','确认放弃')+btn('continue','继续行动',true));return true
    }
    if(k==='abandonRun'){settleRaid('放弃');return true}
  }
  if(k==='pack'&&(s.team||s.lab)){modePanel(s.lab?'KeyB':'touch');return true}
  if(teamAction(k)||labAction(k))return true;
  return false
}
window.addEventListener('pagehide',()=>{if(manifest.held)manifest.free()});
window.addEventListener('pageshow',e=>{if(e.persisted&&(s.raid||s.registered||panel==='outfit')){s.registered=false;home()}});
