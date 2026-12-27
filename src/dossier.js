// The same cards are used at the base, at debrief and in history.
const dossier=(()=>{
  const db=()=>manifest.data,book=()=>db().book,txt=escapeText;
  const nav=['概览','主线','每日','成就','军械','干员','战报','存档','赛季'];
  const actionBtn=(k,text,hot=false)=>'<button data-do="d7:'+k+'" class="d7b'+(hot?' live':'')+'">'+text+'</button>';
  const bar=(v,n)=>'<div class="d7bar"><i style="width:'+clamp(v/n)*100+'%"></i></div>';
  const tile=(tag,title,body,style='')=>'<article class="filetile '+style+'"><small>'+tag+'</small><h3>'+title+'</h3>'+body+'</article>';
  const badge=(label='')=>'<svg width="43" height="48" viewBox="0 0 40 46" aria-hidden="true"><path d="M2 2H38V28L20 44 2 28Z" fill="#152f3e" stroke="#ffbf77" stroke-width="2"/><path d="M6 13 20 20 34 13 20 29Z" fill="#ff8846"/><path d="M9 23 20 30 31 23 20 37Z" fill="#9aefea"/><text x="20" y="13" text-anchor="middle" fill="white" font-size="9">'+txt(label.slice(0,2)||'07')+'</text></svg>';
  let tab=0,filter='',mode='',result='',detail=0,gun=0,op=0,note='',busy=false,confirm=null,fold=false,clearAsk=false;
  const date=k=>String(k).replace(/(....)(..)(..)/,'$1.$2.$3');
  function info(b){
    const level=career.level(b.xp),target=career.threshold(level+1),start=career.threshold(level);
    return {level,label:level===30?'已满级':b.xp+' / '+target+' XP',next:level===30?'云港传奇':'下一级 · '+career.next(level+1),progress:level===30?1:(b.xp-start)/(target-start)}
  }
  function hud(d,gallery){
    const b=d.book,v=info(b),entry=$('[data-base=archive]'),due=career.prizes(b).length;
    entry.innerHTML='<b>档案　Lv.'+v.level+(due?' • '+due:'')+'</b><small>'+v.label+'　'+v.next+'</small>'+bar(v.progress,1);
    const face=$('#identity');
    face.classList.toggle('honor',!!b.gear.frame);
    if(b.gear.title||b.gear.badge)face.insertAdjacentHTML('afterbegin','<div class="honorName">'+badge(b.gear.badge)+txt([b.gear.badge,b.gear.title].filter(Boolean).join(' · '))+'</div>');
  }
  function portLog(r){
    const q=r.port;if(!q)return '<p>天气、驾驶及现场破坏 · 未记录</p>';
    const names=q.weather.map(a=>climate.names[a[0]]);
    const detail=(labels,counts)=>labels.map((n,i)=>n+' '+counts[i]).join('　');
    return '<details><summary>'+names[0]+(names.length>1?' → '+names.at(-1):'')+'　驾驶 '+q.metres+' m　破坏 '+q.breaks.reduce((a,b)=>a+b,0)+' 处</summary>'+
      '<p>'+names.map((a,i)=>clockText(q.weather[i][1]/1000)+' '+a).join('　')+'<br>上车 '+q.boards+' 次　车损 '+q.damage+
      '<br>'+detail(portDamage.labels,q.breaks)+'<br>'+detail(['射击','撞击','连锁','环境'],q.sources)+
      '<br>击败　'+detail(['直接','车撞','爆裂'],q.kills)+'</p></details>'
  }
  function summary(r){
    if(!r)return '';
    if(r.practice)return result7(r)+portLog(r)+'<p class="warn">练习不计成长 · 不扣费，不改变任务与战绩</p>';
    const b=book();
    return result7(r)+'<section class="d7summary"><b>'+txt([b.gear.badge,b.gear.title].filter(Boolean).join(' · '))+'</b>　'+
      (r.excluded?'放弃或中断 · 不计成长':'基础 '+r.base+' + 目标 '+r.goal+' = '+r.xp+' XP　/　上限 350')+
      '<p>'+txt([r.failure,...(r.changes||[])].filter(Boolean).join('　')||'本局没有任务变化')+'</p>'+
      portLog(r)+(r.serial?actionBtn('read:'+r.serial,'查看战报 ›'):'')+'</section>'
  }
  function grant(id,b,label){
    if(b.claims[id])return '<em>已领</em>';
    return career.prizes(b).some(o=>o.id===id)?actionBtn('claim:'+id,'领取 '+label,true):'<em>进行中</em>'
  }
  const toggle=(key,label,on)=>actionBtn(key,on?'卸下 '+label:'装备 '+label,on);
  function award(id,b,name,type='badge'){
    return b.claims[id]?toggle('wear:'+type+':'+id,name,b.gear[type]===name):grant(id,b,name)
  }
  function nextStep(b){
    const n=b.track||b.story+1;
    if(n>6)return tile('云港结局　/　06','航道重开','<p>失联机组的记录已发回塔台，救援船队正沿银线进入港区。你可以重返任一现场。</p>'+actionBtn('tab:1','回顾档案')+watchroom.encore(b));
    const q=career.stories[n-1];
    return tile('下一步　/　0'+n,q[0],'<p>'+q[1]+'</p>'+actionBtn('tab:1','任务简报')+actionBtn('start:'+n,'整备出发　›',true),'prime')
  }
  function overview(d,b){
    const v=info(b),g=b.gear;
    return nextStep(b)+watchroom.overview(b)+
      '<details class="records10"><summary>等级、称号与徽章　·　竞技战绩　·　商人和奖励</summary><div>'+tile('行动档案　/　'+v.label,'Lv.'+v.level+'　'+(txt(g.title)||operators[d.operator][0]),bar(v.progress,1)+'<p>'+v.next+'</p>'+
      (v.level>=2?toggle('frame','档案边框',g.frame):'')+(v.level>=3?actionBtn('challenge','挑战航线 · '+(b.challenge?'已开启':'开启'),b.challenge)+'<p>正式撤离 · 180 秒内搜三个不同箱并撤离，解锁「疾风」称号</p>':'')+(b.awards.sprint?toggle('sprint','疾风',g.title==='疾风'):'')+
      '<details><summary>等级表与称号</summary>'+Array.from({length:29},(_,i)=>'<p>Lv.'+(i+2)+' · '+career.threshold(i+2)+' XP　'+career.next(i+2)+
        ([10,20,30].includes(i+2)&&v.level>=i+2?toggle('title:'+(i+2),career.next(i+2).split(' ')[0],g.title===career.next(i+2).split(' ')[0]):'')+'</p>').join('')+'</details>')+
      tile('离线人机　 /　5 V 5',career.tier(b.rating)+'　'+b.rating+' 分','<p>胜 '+b.ranked.wins+'　平 '+b.ranked.draw+'　负 '+b.ranked.loss+'<br>胜 +20　平 +5　负 −5　晋级 100 / 250 / 500</p>'+actionBtn('go:team','参加比赛'))+
      tile('港务商人 · 声望 '+b.story,'商人 Lv.'+career.rank(b)+'　仓库 Lv.'+(d.capacity/30-1),'<p>主线交付 2 / 5 章晋级 · 已用 '+d.stock.length+' / '+d.capacity+' 格 · 安全箱 '+d.safeSize+' 格</p>'+actionBtn('shop','前往市场')+actionBtn('tab:5','成长记录'))+
      tile('本机奖励　/　未领取',career.prizes(b).length+' 项',career.prizes(b).map(o=>'<p>'+o.name+' '+grant(o.id,b,o.xp?o.xp+' XP':o.coins?'100 币':'徽章')+'</p>').join('')||'<p>完成主线、每日或成就即可领取。</p>')+
      tile('行动标识',txt(g.badge||'未佩戴徽章'),badge(g.badge)+(b.claims.veteran?toggle('veteran','归港老兵',g.badge==='归港老兵'):'')+actionBtn('tab:3','选择徽章')+actionBtn('reset','恢复默认外观'))+'</div></details>'
  }
  let chapter=0;
  function stories(b){
    const sec=b.secret;
    if(!chapter)chapter=b.track||min(6,b.story+1);
    harborRooms.select(chapter);
    const selectors='<div class="storyPages">'+career.stories.map(([name],i)=>actionBtn('chapter:'+(i+1),'0'+(i+1)+'　'+name,chapter===i+1)).join('')+'</div>';
    return selectors+career.stories.map(([name,desc,xp,reward],i)=>{
      const n=i+1,done=n<=b.story,live=n===b.track,id='c'+n;
      const trophy=n===1||n===4||n===6;
      return tile('0'+n+' / 06　'+(done?'已交付':n>b.story+1?'未解锁':live?'追踪中':'可接取'),name,
        silverline.note(n,b)+(n===1?'<p>黑潮撤离　·　港区卸货点</p><ol><li>核对货板编号</li><li>长按 '+(touch()?'互动':'F')+' 收回记录仪</li><li>带着记录仪撤离</li></ol>':'<p>'+escapeText(desc)+'</p>')+
        '<p>奖励　'+xp+' XP　·　'+reward+'</p>'+
        (done?trophy?award(id,b,reward,n===6?'title':'badge'):grant(id,b,reward):'')+
        (n<=b.story+1?actionBtn('track:'+n,live?'停止追踪':done?'重温':'接取追踪')+actionBtn('start:'+n,n===6?'进入经典战术 · 五波':'整备出发　›',live):'')+
        (n<=b.story+1?watchroom.related(b,n):'')+
        (done&&n===6?btn('silver:tracks','静默十二秒 · 对照双轨记录'):''),'evidence '+(chapter===n?'current ':'')+(live?'prime':''))
    }).join('')+tile('加密频道　/　'+sec.docs.length+' 份','潮线之下','<p>商业街寄存处留有一把钥匙。刻字指向地下东端。三份不同记录将打开最后一道门。</p><p>保险库 '+(sec.vault?'已发现':'未知')+'　文件 '+(sec.docs.join(' / ')||'—')+'　实验室 '+(sec.lab?'已归档':'未知')+'</p>')
  }
  function daily(b){
    return [b.daily,...b.previous.filter(a=>a.until>=Date.now())].map((a,i)=>{

      return tile('本地日历　/　'+date(a.key),i?'昨日待领':'每日行动',
        '<p>'+(i?'保留至 '+new Date(a.until).toLocaleString():'本地午夜更替 · 按入场日结算 · 最多标记两项')+'</p>'+grant('d'+a.key+'-all',b,'全勤 100 币'))+
      a.items.map(o=>{
        const [label,m,n]=career.tasks[o.id],pinned=b.pins.includes(o.id);
        return tile(career.modes[m]||'全部正式模式',(o.id===0?guns[career.weapons.indexOf(a.gun)].name+' ':'')+label,
          bar(o.n,n)+'<p>'+o.n+' / '+n+'　·　50 XP</p>'+grant('d'+a.key+'-'+o.id,b,'50 XP')+
          (i?'':actionBtn('pin:'+o.id,pinned?'取消标记':'标记',pinned)+actionBtn('go:'+m+':'+o.id,'前往 ›')))
      }).join('')
    }).join('')
  }
  function feats(b){
    return '<div class="filefilters">'+['全部','战斗','探索','撤离','协作','成长','隐藏'].map(k=>actionBtn('filter:'+k,k,k===(filter||'全部'))).join('')+'</div>'+
      career.feats.filter(a=>!filter||filter==='全部'||a[1]===filter).map(([id,group,desc,m,n,key,name])=>{
        const v=min(n,b.awards[key]||0),type=['arsenal','port','master','crew','wave','rank'].includes(id)?'title':'badge';
        return tile(group+'　/　'+(career.modes[m]||'全部正式模式'),name,'<p>'+desc+'　'+v+' / '+n+'</p>'+bar(v,n)+'<p>奖励 · '+(type==='title'?'称号':'徽章')+'「'+name+'」</p>'+award('a-'+id,b,name,type)+actionBtn('go:'+m,'前往'))
      }).join('')
  }
  function armory(b){
    const v=career.weapons[gun],a=b.arms[v],l=career.gunLevel(b,gun),g=b.gear;
    return '<div class="filefilters">'+guns.map((o,i)=>actionBtn('gun:'+i,o.name,i===gun)).join('')+'</div>'+
      tile(gun===14?'副武器 · 单独计数':'武器熟练度　/　Lv.'+l,guns[gun].name,itemPicture('w'+gun)+
        (gun===14?'':bar(a.xp,900))+'<p>'+a.kills+' 淘汰 · '+round(a.damage)+' 有效伤害'+(gun===14?'':' · '+a.xp+' / 900')+'</p>'+actionBtn('preview','工坊预览'),'prime')+
      (gun===14?'':tile('熟练度每 100 点晋级','预设与涂装','<p>Lv.3　适配预设 · 装入工坊后，在仓库按实物补齐</p>'+
      (l>=3?actionBtn('plan','保存预设至方案 3 并启用'):'')+
      '<p>Lv.6　数字迷彩　·　Lv.10　武器铭牌</p>'+
      (l>=10?toggle('plate:'+gun,'铭牌',g.plate.includes(gun)):'')+
      ['默认','数字迷彩','港务蓝','商人黄','海蓝','铜金','极光'].map((name,i)=>allowed(b,gun,i)?actionBtn('paint:'+i,name,i===(g.paint[v]||0)):'').join('')+
      (b.claims.c5?toggle('freight','运输铭牌',g.freight):'')))+
      tile('成长规则','火力记录','<p>每局每把枪按淘汰 × 6 加上有效伤害每满 50 点加 1，最多 80 点。外观优先于枪上的涂装配件，恢复默认后显示实装。</p>')
  }
  const allowed=(b,i,k)=>[true,career.gunLevel(b,i)>=6,b.claims.c2,b.claims.shop,career.level(b.xp)>=10,career.level(b.xp)>=20,career.level(b.xp)>=30][k];
  function crew(d,b){
    return operators.map(([name,kind],i)=>{
      const v=career.agentLevel(b,i),a=b.crew[i],t=d.stats[i];
      return tile('0'+(i+1)+'　/　'+kind+' · Lv.'+v,name,bar(a.xp,600)+'<p>出击 '+t.runs+'　撤离 '+t.wins+'　技能 '+t.uses+'　熟练 '+a.xp+'/600</p>'+
        [['voice','语音',2],['pose','检视',3],['mark','臂章',5]].map(([k,n,l])=>
          v>=l||k==='pose'&&career.level(b.xp)>=5||k==='voice'&&b.claims.c3?
          (k==='voice'?actionBtn('listen:'+i,'试听'):'')+toggle(k+':'+i,n,b.gear[k].includes(i)):'<em>Lv.'+l+' '+n+'</em>').join('')+
          watchroom.crew(b,i)+actionBtn('agent:'+i,'选择并近看'),i===d.operator?'prime':'')
    }).join('')
  }
  function paths(r){
    if(!r.route?.length)return '<p>仅最近五局保留路线。</p>';
    const t=r.mode==='team',e=r.mode==='royale'?320:r.mode==='defuse'?65:60,x=a=>60+a[0]*60/e,z=a=>a[2]*60/e+(t||r.match?60:160);
    return [...new Set(r.route.map(a=>a[1]))].map(f=>{
      let data='',points='',pen='M';
      for(const a of r.route){
        if(a[1]!==f){pen='M';continue}
        if(a[3])points+='<circle cx="'+x(a)+'" cy="'+z(a)+'" r="3.4" fill="'+(['','#ffb038','#ff445b','#7eff61','#88baff','#ff91ed','#f6f7b7'][a[3]]||'#fff')+'" fill-opacity=".64"/>';
        else{data+=pen+x(a)+' '+z(a)+' ';pen='L'}
      }
      return '<div class="chart7"><small>'+(r.match?f*4+' m':deckName(f*4))+'</small><svg viewBox="0 0 120 '+(t||r.match?120:186)+'"><path fill="none" stroke="#4af1e0" stroke-width="1.4" d="'+data+'"/>'+points+'</svg></div>'
    }).join('')+'<p>青线 · 路线　橙点 · 击败　红点 · 阵亡　绿 / 蓝 · 上下车　粉 · 天气　浅黄 · 破坏　上方为北</p>'
  }
  function report(r){
    const use=Object.entries(r.guns).map(([k,a])=>'<p>'+guns[career.weapons.indexOf(k)].name+'　'+round(100*a.shots/max(1,r.shots))+'% 射击　'+a.kills+' 淘汰　+'+(a.xp||0)+' 熟练</p>').join('');
    const grade=r.excluded?'':r.xp>=280?'S':r.xp>=180?'A':r.xp>=100?'B':'C';
    const income=r.mode==='raid'?'<p>物资 '+signed(r.net)+'　钱包 '+signed(r.walletChange)+'（含保费 '+r.fee+'）　综合 '+signed(r.total)+'</p>'+(r.ledger?.old!=null?'<p>旧装备 '+r.ledger.old+' · 新物 '+r.ledger.found+' · 委托 '+r.ledger.bonus+' · 消耗折损 '+r.ledger.spent+' · 遗失 '+r.ledger.lost+' · 借用收回 '+r.ledger.loan+'</p>':''):'';
    return tile('NO. '+r.serial+'　/　'+career.modes[r.mode],txt(r.result),(r.match?results9(r):'')+silverline.report(r,true)+watchroom.news(r,true)+portLog(r)+summaryText(r)+income+(grade?'<p>行动评级 '+grade+' · 按本局 XP 评定<br>S ≥ 280　A ≥ 180　B ≥ 100　其余 C</p>':'')+
      '<p>结算前后 XP　'+r.beforeXP+' → '+r.afterXP+'</p>'+
      (r.mode==='team'?'<p>评级 '+signed(r.ratingChange)+' · 胜 +20 / 平 +5 / 负 −5</p>':'')+
      (r.mode==='classic'&&r.result!=='中断放弃'?'<p>'+(r.tactical?'战术':'街机')+' · '+dims[r.difficulty]+' · '+r.waves+' 波</p>':'')+
      (r.mode==='raid'?'<p>搜箱 '+r.boxes.length+'　'+txt(r.boxes.join(' · '))+'<br>带出新物 '+(r.haul||0)+'　技能 '+r.used+'　干员 +'+(r.agentXP||0)+'</p>':'')+actionBtn('list','返回记录'),'prime')+
      tile('个人表现','交战数据',r.result==='中断放弃'?'<p>中断只记录已落盘的检查点。</p>':
        '<p>淘汰 '+r.kills+'　爆头淘汰 '+r.heads+'　命中率 '+(r.shots?(100*r.hits/r.shots).toFixed(1)+'%':'—')+
        '<br>有效输出 '+round(r.damage)+'　承伤 '+round(r.hurt)+'　最远 '+r.far+' m<br>最高连杀 '+r.streak+'　阵亡 '+r.deaths+'　'+txt(r.death||'')+(r.mode==='team'?'　助攻 '+r.assists:'')+'</p>'+use)+
      tile('行动轨迹','分层路线',paths(r),'wide')
  }
  function summaryText(r){return '<p>'+txt([r.failure,...r.changes].filter(Boolean).join('　')||'本局没有任务变更')+'</p><p>'+(r.excluded?'放弃或中断，不计成长':'基础 '+r.base+'（上限 200） + 目标 '+r.goal+'　合计 '+r.xp+' / 350')+'</p>'}
  function history(b){
    const r=b.reports.find(a=>a.serial===detail);if(r)return report(r);
    return '<div class="filefilters">'+['','raid','classic','team','defuse','royale'].map(k=>actionBtn('mode:'+k,career.modes[k]||'全部模式',k===mode)).join('')+
      ['',...new Set(b.reports.map(a=>a.result))].map(k=>actionBtn('result:'+k,txt(k||'全部结果'),k===result)).join('')+'</div>'+
      tile('历史最佳','生涯记录',Object.entries(b.best).map(([k,a])=>'<p>'+txt(k.startsWith('classic-')?(k[8]==='1'?'战术':'街机')+' · '+dims[+k.at(-1)]:career.modes[k]||formats[k.split('-')[0]].place)+'　'+a.wins+' / '+a.runs+' 胜　最高 '+a.kills+' 淘汰　'+round(a.damage)+' 伤害　'+a.score+' 分</p>').join('')||'<p>完成第一局正式行动后开始记录。</p>')+
      b.reports.filter(a=>(!mode||mode===a.mode)&&(!result||result===a.result)).map(a=>tile(career.modes[a.mode]+' · '+new Date(a.time).toLocaleString(),txt(a.result)+'　+'+a.xp+' XP','<p>'+txt(a.failure||a.changes[0]||'')+'</p>'+actionBtn('detail:'+a.serial,'战报 #'+a.serial))).join('')
  }
  function storage(d,b){
    const {bytes,ms}=manifest.metrics();
    return tile('VERSION 3　/　'+d.profileId.slice(-8),'本机完整档案','<p>'+txt(manifest.status())+'<br>修订 '+d.rev+'　'+(bytes/1024).toFixed(1)+' KiB　写入 '+ms.toFixed(2)+' ms</p><p>只保存在当前浏览器中。换电脑、路径或文件前先导出。恢复旧快照会回退历史。校验值只用于发现损坏。</p>'+actionBtn('backup','导出完整档案',true)+actionBtn('import','校验与恢复'),'prime')+
      tile('空间管理','清理轨迹','<p>删除 '+b.reports.filter(r=>r.route).length+' 份战报的轨迹。保留战报、资产和领奖记录。</p>'+actionBtn('clear',clearAsk?'确认清理':'清理预览',clearAsk)+actionBtn('refresh','重新读取'))+
      tile('偏好设置','基地与播报',actionBtn('notice',b.gear.notify?'关闭行动播报':'开启行动播报')+actionBtn('motion',pref.reduced?'切回标准动态':'使用低动态'))
  }
  function render(keep=false){
    const expanded=keep&&$('.records10')?.open;
    const d=db(),b=book(),prizes=career.prizes(b).length,prev=keep?$('.paper7')?.scrollTop||0:0;
    const body=[()=>overview(d,b),()=>stories(b),()=>daily(b),()=>feats(b),()=>armory(b),()=>crew(d,b),()=>history(b),()=>storage(d,b),()=>watchroom.render(d)][tab]();
    sheet('archive','', '<section class="files7" data-tab="'+tab+'"><header>'+badge(b.gear.badge)+'<div><small>SKYBREAK　/　0VERSION_NUMBER</small><strong>云港档案</strong></div><span>Lv.'+career.level(b.xp)+'　'+b.xp+' XP　◈ '+money(d.coins)+'</span>'+actionBtn('close','返回基地 ×')+'</header>'+
      '<nav>'+[0,8,1,5,3,4,2,6,7].map(i=>actionBtn('tab:'+i,nav[i],i===tab)).join('')+'</nav><div class="paper7">'+body+'</div>'+
      (confirm?'<div class="filequote">'+tile('确认购买',confirm.label,'<p>'+txt(confirm.lines.join(' · '))+'</p>'+actionBtn('cancel','取消')+actionBtn('buy','支付 '+(-confirm.delta),true))+'</div>':'')+
      '<footer><span>'+txt(note||(career.day()<b.daily.key?'本地时间回拨 · 已冻结新日刷新':manifest.status()))+'</span>'+actionBtn('claim:all',prizes?'全部领取　'+prizes:'暂无可领奖励',prizes>0)+'</footer></section>');
    $('.files7 [data-do="d7:claim:all"]').disabled=!prizes;
    if(expanded&&$('.records10'))$('.records10').open=true;
    $('.paper7').scrollTop=prev;
    if(tab===8)watchroom.bind();
    if(confirm){for(const n of $$('.files7>:not(.filequote)'))n.inert=true;$('.filequote button').focus()}
  }
  async function open(page=0){
    chapter=0;tab=page;note='';detail=0;confirm=null;clearAsk=false;
    if(!await manifest.refresh())note='只读 · '+(manifest.blocked?manifest.status():'其他窗口占用，请刷新');
    watchroom.reset(book());render()
  }
  function close(){if(confirm){confirm=null;render(true);return}home()}
  function retry(){finishPanel('写入失败 · 结算待重试','<p>保留原收据，请释放空间后重试。</p>'+actionBtn('retry','重试结算',true))}
  function launch(m){
    home();modeAction('mode-'+(m==='all'?'classic':m));
    if(m==='range'||expedition(m))return;
    if(menuMode==='raid'){seedText='';return outfit()}
    if(menuMode==='team')return teamSetup();
    return start('classic')
  }
  function nameOf(id){return id[0]==='c'?career.stories[+id[1]-1]?.[3]:career.feats.find(v=>'a-'+v[0]===id)?.[6]}
  function mutate(d,k,x,y){
    const b=d.book,g=b.gear,i=+x;
    if(k==='watch'||k==='equipWatch')watchroom.update(d,k,i);
    else if(k==='claim')career.claim(d,x);
    else if(k==='track'||k==='start'){
      if(!career.stories[i-1]||i>b.story+1)throw Error('前章尚未交付');
      b.track=k==='track'&&b.track===i?0:i
    }else if(k==='pin'){
      if(b.pins.includes(i))b.pins=b.pins.filter(n=>n!==i);
      else{if(b.pins.length>=2)throw Error('最多标记两项');b.pins.push(i)}
    }else if(k==='wear'&&b.claims[y]&&['badge','title'].includes(x))g[x]=g[x]===nameOf(y)?'':nameOf(y);
    else if(k==='veteran'&&b.claims.veteran)g.badge=g.badge==='归港老兵'?'':'归港老兵';
    else if(k==='frame'&&career.level(b.xp)>=2)g.frame=!g.frame;
    else if(k==='freight'&&b.claims.c5)g.freight=!g.freight;
    else if(k==='title'&&[10,20,30].includes(i)&&career.level(b.xp)>=i){
      const title=career.next(i).split(' ')[0];g.title=g.title===title?'':title
    }else if(k==='challenge'&&career.level(b.xp)>=3)b.challenge=!b.challenge;
    else if(k==='sprint'&&b.awards.sprint)g.title=g.title==='疾风'?'':'疾风';
    else if(k==='reset')b.gear={...career.fresh().gear,notify:g.notify};
    else if(k==='notice')g.notify=!g.notify;
    else if(k==='clear')for(const r of b.reports)delete r.route;
    else if(k==='paint'&&allowed(b,gun,i))g.paint[career.weapons[gun]]=i;
    else if(['mark','voice','pose','plate'].includes(k))g[k]=g[k].includes(i)?g[k].filter(n=>n!==i):[...g[k],i];
    else if(k==='agent')d.operator=i;
    else if(k==='plan'){
      const cfg={};for(const key of ['dot','x4','brake','vertical','fixed'])if(compatible(gun,key))cfg[parts[key].slot]=key;
      d.workshop.active[gun]=cfg;d.workshop.plans[gun+'-3']=cfg
    }else throw Error('尚未解锁');
    return d
  }
  async function handle(k,x,y){
    if(busy)return;
    busy=true;note='';
    const n=+x;
    try{
      if(k==='retry'){
        const r=manifest.complete(s.freeze);if(!r)return retry();
        return finishPanel(r.result,silverline.report(r)+summary(r)+btn('menu','返回基地'))
      }
      if(k==='fold'){fold=!fold;return lobby.update()}
      if(k==='open'||k==='read'){
        if(state!=='menu')home();
        await open(k==='read'?6:n);
        if(k==='read'){detail=n;render()}return
      }
      if(k==='readNote'){
        if(state!=='menu')home();
        await open(8);watchroom.route('journal',n,book());render();return
      }
      if(k==='brief'){chapter=n;tab=1;return render()}
      if(watchroom.route(k,n,book())){tab=8;render();return}
      if(k==='close')return close();
      if(k==='chapter'){chapter=n;render();$('.storyPages .live')?.focus();return}
      if(k==='tab'){tab=n;if(n===8)watchroom.reset(book());detail=0;clearAsk=false;return render()}
      if(k==='refresh')return open(tab);
      if(k==='listen')return Sound.speak(n+9);
      if(k==='preview'){home();return locker.resume({id:gun,cfg:bench.read(gun),socket:'sight'})}
      if(k==='shop'){home();return depot.open(true)}
      if(k==='backup'||k==='import'){
        home();await depot.open();$('[data-stock=journal]').click();
        if(k==='backup')$('[data-stock=download]').click();return
      }
      if(k==='go'){
        if(y==='0')pref.primary=career.weapons.indexOf(book().daily.gun);
        if(x==='classic')pref.tactical=true;
        return launch(x)
      }
      if(k==='clear'&&!clearAsk){clearAsk=true;return render(true)}
      if(k==='mode')mode=x;
      else if(k==='result')result=x;
      else if(k==='detail'||k==='list')detail=n||0;
      else if(k==='filter')filter=x;
      else if(k==='gun')gun=n;
      else if(k==='motion'){pref.reduced=!pref.reduced;save();await manifest.flush()}
      else{
        const rev=db().rev;
        await manifest.update(rev,d=>mutate(d,k,x,y));
        if(k==='equipWatch')return launch('raid');
        if(k==='plan')Object.assign(bench.data,structuredClone(db().workshop));
        if(k==='agent'){home();$('[data-base=roles]').click();$('[data-base=portrait]').click();return}
        if(k==='start'){if(n===6){pref.tactical=true;drop=0}return launch(n===6?'classic':'raid')}
        note=k==='claim'?'奖励已入账 · '+manifest.status():'已更新 · '+manifest.status();
        Sound.cue('insert');clearAsk=false;lobby.update()
      }
      render(k!=='detail'&&k!=='list')
    }catch(e){note=e.message;if(panel==='archive')render(true);else await open(tab)}
    finally{busy=false}
  }
  function action(key){
    if(!key.startsWith('d7:'))return false;
    handle(...key.split(':').slice(1));return true
  }
  return {hud,action,summary,retry,open,close}
})();
