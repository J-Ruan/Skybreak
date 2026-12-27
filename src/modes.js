const modeList={
 raid:['黑潮撤离','10 分钟 · 搜刮撤离，阵亡仅保安全箱','选择出发装备'],
 team:['团队竞技','离线人机 5 对 5 · 6 分钟，独立配置','选择竞技配置'],
 range:['训练靶场','不限时 · 自由试装，不消耗实物','进入靶场'],
 classic:['经典五波','推进或驻守 · 五波决胜，装备限当局','开始行动'],
 defuse:['爆破模式','潮门枢纽 · 离线 5 对 5','断讯行动　›'],
 royale:['大逃杀','雾脊群岛 · 16 / 32 人','最后一人　›']
};
const primaryMode=m=>['team','classic'].includes(m)?m:'raid';
let menuMode=primaryMode(pref.lastMode),harborScene,harborImpacts,savedDrop=0,selection=[],contract=0,seedText='',viewAsset=-1;
const clockText=n=>floor(max(0,ceil(n))/60)+':'+String(max(0,ceil(n))%60).padStart(2,'0');
const signed=n=>n>0?'+'+n:String(n);
const modeGuide='<p><b>风暴港</b>　气象预报在出发清单。V 为车辆，长按 O 上车，W S 前进和制动倒车，A D 转向，空格手刹，T 视角，N 车灯，停稳按 O 离车。雨地提前刹车，浓雾放慢。斜纹栅栏可撞破，红桶会爆炸。靶场按 B 进入免费试驾。</p><p><b>港区基地</b>　拖动角色旋转，滚轮或双指缩放。也可用方向键。点枪进入枪械改装，点防具进仓库。干员页可试用能力。撤离按 U 或点能力键，部署类再按一次确认，Esc 或取消键撤销。竞技、经典和标准试射无能力。</p><p><b>仓库与市场</b>　按编号认领实物，双击装备，选择两格合堆。枪械改装只存方案，仓库中补齐才装到自有枪。借用物与应急弹不可售。正式死亡、超时返还投保枪身或剩余防具。在练习局可以指定编号。换文件前到仓库的账单页导出备份。</p><p><b>黑潮撤离</b>　M 查看本局路线，L 使用终端，长按 F 搜箱。背包中借 / 获 / 自有代表来源。选中单件收藏或配件存入安全箱。进入绿圈按 F 或点接应，站立或蹲伏坚持 8 秒，可开火。离圈或被隔断要重新启动。刷新视为放弃。</p><p><b>团队竞技</b>　先取 40 分。青色菱形标记友方，按住 Tab 看战报，阵亡按 B 切换下次配置。无友伤，保护开枪即消失。</p><p><b>训练靶场</b>　B 试装，Tab 看命中报告。可调距离、防具和遮挡，保存样本后换装对照。保存蓝图须手动点选。</p>';
function syncMode(){
  const cards=[
    ['raid','搜物资，10 分钟内撤离','准备出发'],
    ['team','人机 5 对 5，先得 40 分','开始竞技'],
    ['classic','守住五波，击败最终首领','挑战五波']
  ];
  if(!$('#modes').children.length)$('#modes').innerHTML=cards.map(([k,desc])=>
    '<button data-do="mode-'+k+'"><i></i><span><b>'+modeList[k][0]+'</b><small>'+desc+'</small></span></button>').join('');
  for(const b of $$('#modes button'))b.setAttribute('aria-pressed',b.dataset.do==='mode-'+menuMode);
  $('#start b').textContent=cards.find(([m])=>m===menuMode)[2]
}
function announce(line,key,topic='mission',priority=4){
  notice(line,2.15);Sound.cue('ping');
  if(key)Sound.say(key,topic,priority)
}
function leaveField(){
  undertow.clear();
  recovery.clear();
  crossfire.reset();
  induction.clear();touchPlan.clear();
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
  s.hunt=s.raid=s.team=s.lab=null;s.mode='classic';G.med=G.focus=G.hold=null;
  if(pouch.open)pouch.close()
}
function sheet(id,title,html){
  if(state==='play'){state='paused';unlock();resetInput();returnTo='pause'}
  showPanel(id,'<h2>'+title+'</h2>'+html)
}
function finishPanel(title,html){
  state='result';unlock();resetInput();flights.length=0;
  if(pouch.open)pouch.close();
  const retry=html.includes('retrySave')||html.includes('d7:retry');
  if(!retry&&s.mode!=='raid'&&s.mode!=='range'){
    const r=manifest.data.book.reports[0],practice=s.run?.practice;
    const line=practice?'练习结束 · 不计成长，库存不变':r?.id===s.run?.id?'成长 +'+(r.xp||0)+' XP · 不消耗仓库':'本局结束 · 请查阅档案';
    html='<p>'+line+'</p>'+btn('prepare7','原模式整备')+btn('menu','返回基地')+
      '<details class="uxReport"><summary>本局详情与战报</summary>'+html+'</details>'
  }
  sheet('debrief',title,(retry?'':turnaround.result())+html)
}
function pauseMode(){
  if(s.hunt)return '<p>猎网 · '+s.hunt.card.name+'　/　'+clockText(s.time)+'</p><p>'+s.hunt.card.tip+'</p>'+
    btn('continue','继续演习',true)+btn('settings','设置')+btn('hunt-'+s.hunt.i,'重新开始')+
    btn('hunt-menu','换个场景')+btn('hunt-lab','返回靶场')+btn('menu','返回基地');
  if(s.raid?.lesson)return induction.pauseMenu();
  if(s.match)return '<p>'+s.match.format.place+'　·　'+(s.match.practice?'练习':'正式')+'　'+clockText(s.time)+'</p>'+btn('continue','继续',true)+btn('settings','设置')+btn('quit9',s.match.wide&&s.match.me.dead?'保留名次并结算':'放弃本场');
  return (s.raid&&!s.raid.practice?watchroom.briefing(manifest.data,true):'')+'<p>'+modeList[s.mode][0]+'　/　'+clockText(s.time)+'</p>'+btn('continue','继续',true)+
    (s.raid?btn('chart','战区图 · M'):s.lab?hunt.button()+btn('report','靶场报告')+(!s.lab.draft&&!s.lab.trial&&!s.lab.storeReturn?btn('beacon:begin','入港演练 · 引航灯'):''):btn('roster','双方战绩'))+
    btn('guide','操作指南')+btn('settings','游戏设置')+btn('restart',s.raid?'放弃并重新部署':'重新开始')+
    btn('menu',s.lab?.draft?'返回工坊':s.raid?'放弃并返回菜单':'返回菜单')
}
function cardsOf(items,selectable=false){
  return '<div class="items">'+items.map((o,i)=>'<button '+(selectable?'data-do="look'+i+'"':'disabled')+' class="'+(selection.includes(o.pid)?'chosen':'')+'">'+
    itemPicture(o.key)+'<b>'+def(o).name+'</b><small>'+(o.locked?'锁定 · ':'')+(o.mods?o.rounds+' 发 · 改 '+Object.keys(o.mods).length+(o.chamber?' · 待上膛':''):def(o).max?'耐久 '+o.hp:'×'+o.n)+'</small></button>').join('')+'</div>'
}
async function outfit(draft=null){
  if(outfit.opening)return;
  outfit.opening=true;
  try{
  if(!manifest.held&&!await manifest.acquire()){
    sheet('blocked','其他标签正在使用清单','<p>请先结束另一页的撤离行动或退出出发装备页。</p>'+btn('menu','返回'));return
  }
  if(!manifest.recover()){
    manifest.free();sheet('blocked','中断记录未写入','<p>请释放空间后重试。不会重复发放资产。</p>'+btn('menu','返回'));return
  }
  const ch=manifest.data.book.track;if(ch>=2&&ch<=4)contract=ch-2;
  portUI.plan();
  selection=(draft?.ids||manifest.data.kit).slice();
  viewAsset=draft?.view||-1;dispatchUI.init(draft)
  }finally{outfit.opening=false}
}
const shortId=o=>'#'+o.pid.slice(-8);
function itemLabel(o){
  return def(o).name+' '+shortId(o)+' ×'+o.n+(o.mods?' · '+o.rounds+' 发 · '+(Object.values(o.mods).map(m=>def(m).name).join('/')||'原厂')+(o.chamber?' · 待上膛':''):def(o).max?' · 耐久 '+o.hp+'/'+def(o).max:'')+' · 估值 '+itemCost(o,'value')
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
  if(hunt.action(k))return true;
  if(k==='prepare7'&&['debrief','victory','lost'].includes(panel)&&!manifest.data.active&&!manifest.data.flight){
    const mode=s.mode,trial=!!(s.raid?.practice||s.match?.practice),n=s.match?.n;
    home();
    if(expedition(mode))dispatchUI.extra(mode,trial,n);
    else if(mode==='range')$('[data-do=warmup]').focus();
    else{
      modeAction('mode-'+mode);
      if(mode==='raid')outfit({practice:trial});else act('configure')
    }
    return true
  }
  if(k.startsWith('port8')){portUI.command(k);return true}
  if(dossier.action(k))return true;
  if(k==='receive'){home();depot.open();return true}
  if(k.startsWith('mode-')){
    const mode=k.slice(5);
    if(expedition(mode))dispatchUI.extra(mode);
    else if(mode==='range')start('range');
    else{menuMode=primaryMode(mode);pref.lastMode=menuMode;save();syncMode();lobby.refreshChoice()}
    return true
  }
  if(k==='start'&&menuMode!=='classic'){
    if(menuMode==='raid')outfit();else start('team');return true
  }
  if(k==='outfit'){const practice=!!s.raid?.practice||panel==='blocked'&&dispatchUI.practice;if(state==='result')home();modeAction('mode-raid');outfit({practice});return true}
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
window.addEventListener('pageshow',e=>{if(e.persisted&&(s.raid||s.registered||['outfit','packUI'].includes(panel))){s.registered=false;home()}});
