// Pure progression reducer. No DOM or storage access while evaluating a receipt.
const career=(()=>{
  const weapons='p90 aug akm scar m249 arx ace32 aa12 uzi amr m24 pkm m338 mg3 k9'.split(' ');
  const modes=Object.fromEntries(Object.entries(formats).map(([k,v])=>[k,v.name]));
  const stories=[
    ['失联运输机','港区卸货点 · 核对货板编号，长按 F 收回记录仪，带出港区。',100,'回声'],
    ['港口核心','指挥中心 L2 · 接入终端并留在圈内 12 秒，取得数据后撤离。',150,'港务配色'],
    ['失踪特工','废弃医院 L1 · 依次核对病历和信标，带出本局银线救援箱。',150,'救援频道'],
    ['斩首证明','军事基地 · 亲自击败指定指挥官，从其掉落取回凭证并撤离。',200,'断链'],
    ['护送物资','仓运站 · 启动运输车，跟车经过两处检查点并在交接后撤离。',250,'运输铭牌'],
    ['夺回云港','经典战术 · 启动港区电台，在第五波击败主宰并通关。',300,'云港守望']
  ];
  const tasks=[
    ['指定枪淘汰','classic',10],['安全撤离','raid',1],['搜不同容器','raid',5],['有效伤害','all',3000],
    ['助攻','team',3],['通过波次','classic',3],['使用干员技能','raid',1],['带出新物资','raid',2]
  ];
  // id, category, name, eligible mode, goal, counter, award
  const feats=[
    ['aim','战斗','单局爆头淘汰','all',5,'heads','准星'],
    ['arsenal','战斗','不同主枪各淘汰一人','all',14,'arms','全械通'],
    ['chain','战斗','单命连续淘汰','all',6,'streak','破阵'],
    ['box','探索','累计查验不同容器','raid',20,'boxes','拾荒者'],
    ['walk','探索','单局搜不同容器','raid',5,'search','巡查员'],
    ['visit','探索','携带新物品离港','raid',10,'haul','寻宝人'],
    ['first','撤离','首次安全撤离','raid',1,'wins','归航'],
    ['triple','撤离','连续三次撤离','raid',3,'bestRun','潮汐'],
    ['crew','撤离','不同干员安全撤离','raid',8,'crew','全员归队'],
    ['help','协作','单局团队助攻','team',5,'assist','掩护'],
    ['team','协作','团队胜场','team',3,'team','霜潮'],
    ['wave','协作','战术五波通关','classic',1,'wave','守卫者'],
    ['rank','成长','档案等级','all',10,'level','老兵'],
    ['master','成长','任意主枪等级','all',10,'gun','金属风暴'],
    ['port','成长','主线交付','all',6,'story','港务长'],
    ['vault','隐藏','开启地下保险库','raid',1,'vault','暗锁'],
    ['paper','隐藏','不同编号文件带出','raid',3,'papers','档案员'],
    ['deep','隐藏','持三份记录进入实验室','raid',1,'lab','深层访客']
  ];
  const day=(now=Date.now())=>{
    const t=new Date(now);return t.getFullYear()*10000+(t.getMonth()+1)*100+t.getDate()
  };
  function daily(key){
    let x=key>>>0;
    function roll(n){x=(Math.imul(x,1664525)+1013904223)>>>0;return (x>>>9)%n}
    const pool=tasks.map((_,i)=>i);
    return {key,gun:weapons[roll(14)],items:Array.from({length:3},()=>({id:pool.splice(roll(pool.length),1)[0],n:0}))}
  }
  function fresh(){
    return {xp:0,rating:0,arms:Object.fromEntries(weapons.map(x=>[x,{xp:0,kills:0,damage:0}])),
      crew:Array.from({length:8},()=>({xp:0,wins:0})),story:0,track:0,pins:[],daily:daily(day()),previous:[],
      secret:{vault:false,docs:[],lab:false},chain:0,awards:{},claims:{},gear:{badge:'',title:'',paint:{},mark:[],voice:[],pose:[],plate:[],frame:false,notify:true},
      best:{},reports:[],serial:0,ranked:{wins:0,loss:0,draw:0},challenge:false}
  }
  function rollDay(b,now=Date.now()){
    const k=day(now);
    if(k<=b.daily.key)return false;
    b.previous=b.previous.filter(d=>d.until>=now);
    const old=b.daily;
    const until=+new Date(floor(old.key/10000),floor(old.key/100)%100-1,old.key%100+1)+86400000;
    if(until>=now&&old.items.some(o=>o.n===tasks[o.id][2]))b.previous.unshift({...old,until});
    b.daily=daily(k);b.pins=[];return true
  }
  const threshold=l=>200*(l-1)+25*(l-1)*(l-2);
  function level(x){let n=1;while(n<30&&x>=threshold(n+1))n++;return n}
  const gunLevel=(b,i)=>i===14?1:min(10,1+floor(b.arms[weapons[i]].xp/100));
  const agentLevel=(b,i)=>min(5,1+floor(b.crew[i].xp/150));
  const rank=b=>b.story>=5?3:b.story>=2?2:1;
  const tier=r=>r>=500?'旗舰':r>=250?'远洋':r>=100?'巡洋':'见习';
  const next=l=>({2:'港口边框',3:'挑战航线',5:'检视动作',10:'领航员 · 海蓝',20:'追风者 · 铜金',30:'云港传奇 · 极光'})[l]||'晋升纪念星';
  const rule=r=>expedition(r.mode)?r.mode+'-'+formats[r.mode].map:r.mode==='classic'?'classic-'+(+r.tactical)+'-'+r.difficulty:r.mode;
  const score=r=>{
    if(!['classic','team','raid','defuse','royale'].includes(r.mode))throw Error('未知结算');
    if(r.excluded||r.practice)return {raw:0,base:0,goal:0,xp:0};
    const base=10*r.kills+floor(r.damage/50)+(expedition(r.mode)?0:5*min(r.boxes.length,6));
    const goal=expedition(r.mode)?matchXP(r):r.mode==='raid'?(r.success?100+(r.contract?50:0):0):r.mode==='team'?(r.success?60:r.result==='平局'?20:0):15*r.waves+(r.success?40:0);
    return {raw:base,base:min(200,base),goal,xp:min(350,min(200,base)+goal)}
  };
  function checkFeats(b,r){
    const q=b.awards;
    Object.assign(q,{level:level(b.xp),story:b.story,gun:max(...weapons.slice(0,14).map((_,i)=>gunLevel(b,i))),
      crew:b.crew.filter(m=>m.wins).length,arms:weapons.slice(0,14).filter(k=>b.arms[k].kills).length,
      papers:b.secret.docs.length,lab:+b.secret.lab,vault:+b.secret.vault});
    if(!r)return;
    for(const [key,value] of Object.entries({heads:r.heads,streak:r.streak,assist:r.assists,
      wave:+(r.mode==='classic'&&r.tactical&&r.success),search:r.mode==='raid'?r.boxes.length:0,bestRun:b.chain}))
      q[key]=max(q[key]||0,value);
    for(const [key,value] of Object.entries({boxes:r.mode==='raid'?r.boxes.length:0,haul:r.haul,wins:+(r.mode==='raid'&&r.success),team:+(r.mode==='team'&&r.success)}))
      q[key]=(q[key]||0)+value
  }
  function addXP(b,n){b.xp=min(threshold(30),b.xp+n)}
  function apply(d,r){
    const b=d.book;
    if(r.practice)return;
    r.changes=[];r.beforeXP=b.xp;r.ratingChange=0;r.xp=0;
    if(r.mode==='raid')b.chain=r.success?b.chain+1:0;
    if(!r.excluded){
      Object.assign(r,score(r));addXP(b,r.xp);
      for(const [key,v] of Object.entries(r.guns)){
        const a=b.arms[key];
        a.kills+=v.kills;a.damage+=v.damage;
        v.xp=key==='k9'?0:min(80,v.kills*6+floor(v.damage/50));
        a.xp=min(900,a.xp+v.xp)
      }
      if(r.mode==='raid'){
        const a=b.crew[r.operator];r.agentXP=20+20*(+r.success)+5*min(2,r.used);
        a.xp=min(600,a.xp+r.agentXP);if(r.success)a.wins++;
        if(r.challenge){
          if(r.success&&r.boxes.length>=3&&(r.elapsedMs??r.duration*1000)<=180000){
            b.awards.sprint=1;r.changes.push('挑战航线 · 限时达成，解锁称号')
          }else r.changes.push('挑战航线 · 需 180 秒内搜三箱并撤离')
        }
        if(r.chapter===1&&r.hxSeen&&!b.hxSeen){
          b.hxSeen=true;r.changes.push('现场速记 · HX-17 的旧标记')
        }
        if(r.secret?.vault)b.secret.vault=true;
        if(r.success&&r.secret){
          b.secret.docs=[...new Set([...b.secret.docs,...r.secret.docs])];b.secret.lab||=r.secret.lab
        }
      }
      if(r.mode==='team'){
        const win=r.success,draw=r.result==='平局';
        r.ratingChange=max(-b.rating,win?20:draw?5:-5);b.rating+=r.ratingChange;
        b.ranked[win?'wins':draw?'draw':'loss']++;
        d.team={result:r.result,score:r.score,kills:r.kills,deaths:r.deaths,assists:r.assists}
      }
      if(r.mode==='raid'&&r.success&&r.specialty&&!b.journals?.includes(r.operator)){
        (b.journals||=[]).push(r.operator);
        if(b.watch===r.operator)delete b.watch;
        r.newJournal=true;r.changes.push('解锁干员手记 · '+operators[r.operator][0])
      }
      if(r.observed&&r.chapter>=2&&r.chapter<=6&&!b.fieldNotes?.includes(r.chapter)){
        (b.fieldNotes||=[]).push(r.chapter);
        if(r.chapter>b.story)r.changes.push('现场速记 · '+stories[r.chapter-1][0])
      }
      if(r.storyDone&&r.chapter===b.story+1){
        b.story++;b.track=0;
        if(b.story%2===0)r.actUnlocked=b.story/2;
        r.changes.push('交付 '+stories[b.story-1][0]+' · 声望 +1 · '+(stories[b.story]?'开放 '+stories[b.story][0]:'云港已收复'))
      }
      const a=b.daily;
      if(a.key===r.day)for(const o of a.items){
        const [name,mode,goal]=tasks[o.id];
        if(mode!=='all'&&mode!==r.mode)continue;
        const n=[r.guns[a.gun]?.kills||0,+r.success,r.boxes.length,floor(r.damage),r.assists,r.waves,r.used,r.haul][o.id];
        const delta=min(goal-o.n,n);
        if(delta>0){o.n+=delta;r.changes.push(name+' +'+delta+' · '+o.n+'/'+goal)}
      }
      const key=rule(r),best=b.best[key]||={runs:0,wins:0,kills:0,score:0,damage:0,streak:0};
      best.runs++;best.wins+=+r.success;best.kills=max(best.kills,r.kills);best.damage=max(best.damage,r.damage);
      best.streak=max(best.streak,r.streak);best.score=max(best.score,r.points);
      if(r.mode==='classic'){
        const scores=d.settings[r.tactical?'gearBest':'bests'];scores[r.difficulty]=max(scores[r.difficulty],r.points)
      }
      checkFeats(b,r)
    }
    r.afterXP=b.xp;r.serial=++b.serial;
    b.reports.unshift(r);b.reports.length=min(30,b.reports.length);
    if(b.reports[5])delete b.reports[5].route;
    rollDay(b)
  }
  function prizes(b){
    const list=[];
    for(let i=0;i<b.story;i++)list.push({id:'c'+(i+1),name:stories[i][3],xp:stories[i][2]});
    for(const a of [b.daily,...b.previous]){
      if(a.until&&Date.now()>a.until)continue;
      const done=a.items.filter(o=>o.n===tasks[o.id][2]);
      for(const o of done)list.push({id:'d'+a.key+'-'+o.id,name:tasks[o.id][0],xp:50});
      if(done.length===3)list.push({id:'d'+a.key+'-all',name:'全勤',coins:100})
    }
    for(const [id,,,mode,n,key,name] of feats)if(b.awards[key]>=n)list.push({id:'a-'+id,name});
    return [...new Map(list.filter(o=>!b.claims[o.id]).map(o=>[o.id,o])).values()]
  }
  function claim(d,id){
    const b=d.book;
    rollDay(b);
    const due=prizes(b).filter(o=>o.id===id||id==='all');
    if(!due.length)throw Error('已领取或条件未满足');
    for(const v of due){
      if(b.claims[v.id])throw Error('重复的领取编号');
      b.claims[v.id]=true;addXP(b,v.xp||0);d.coins+=v.coins||0;
      manifest.log(d,'领取 '+v.name+(v.xp?' +'+v.xp+' XP':''),1,v.coins||0,v.id)
    }
    checkFeats(b)
  }
  function finish(i,cfg){
    const n=manifest.data.book.gear.paint[weapons[i]];
    return n?'port'+n:cfg.skin
  }
  function plate(i){
    if(i===14)return '';
    const g=manifest.data.book.gear;
    return (g.plate.includes(i)?' ★ X':'')+(g.freight?' ▰ 运输':'')
  }
  return {finish,plate,weapons,stories,tasks,feats,modes,day,rollDay,daily,fresh,level,threshold,gunLevel,agentLevel,rank,tier,score,apply,prizes,claim,next,rule}
})();
