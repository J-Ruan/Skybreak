// V3 contains device-independent preferences and blueprints alongside the
// warehouse. The checksum detects accidental corruption, not malicious edits.
const archive=(()=>{
  const limit=2097152;
  const size=t=>new TextEncoder().encode(t).length;
  function checksum(t){
    let h=2166136261;
    for(let i=0;i<t.length;i++)h=Math.imul(h^t.charCodeAt(i),16777619);
    return (h>>>0).toString(16).padStart(8,'0')
  }
  function pack(d){
    const a={...d,exportedAt:Date.now(),summary:[d.stock.length,d.inbox.length,d.coins,d.book.xp,d.book.story]};
    return JSON.stringify({...a,checksum:checksum(JSON.stringify(a))})
  }
  function parse(src,external=false){
    if(typeof src!=='string'||src.length>limit||size(src)>limit)throw Error('文件超出 2 MiB');
    const v=JSON.parse(src);
    if(v.version===3&&external){
      const {checksum:code,...a}=v;
      if(code!==checksum(JSON.stringify(a)))throw Error('校验值不符，文件可能已损坏');
      delete v.exportedAt;delete v.summary;delete v.checksum
    }
    let nodes=0;
    function walk(x,depth,path){
      if(++nodes>180000||depth>15||typeof x==='string'&&x.length>400||typeof x==='number'&&(!Number.isFinite(x)||Math.abs(x)>Number.MAX_SAFE_INTEGER))throw Error(path+' 超限');
      if(x&&typeof x==='object'){
        if(Object.keys(x).length>10000)throw Error(path+' 数组超限');
        for(const k of Object.keys(x)){
          if(k.length>92||['__proto__','prototype','constructor'].includes(k))throw Error(path+' 键无效');
          walk(x[k],depth+1,path+'.'+k)
        }
      }
    }
    walk(v,0,'档案');return v
  }
  function create(){
    let team=null;
    try{
      const a=JSON.parse(localStorage.getItem('skybreak.team'));
      if(a&&['胜利','战败','平局'].includes(a.result)&&[a.kills,a.deaths,a.assists].every(n=>Number.isInteger(n)&&n>=0))team=a
    }catch{}
    const settings=structuredClone(pref),workshop=structuredClone(bench.data);
    for(const slot of ['plans','active'])for(const [k,cfg] of Object.entries(workshop[slot])){
      if(!/^([0-9]|1[0-4])(-[123])?$/.test(k))delete workshop[slot][k];
      else workshop[slot][k]=bench.clean(parseInt(k),cfg)
    }
    return {schemaVersion:3,rules:7,profileId:uniqueId(),book:career.fresh(),settings,workshop,team,active:null}
  }
  function check(d){
    const ok=(v,path)=>{if(!v)throw Error(path+' 数据异常')};
    const int=(n,cap=1e12)=>Number.isSafeInteger(n)&&n>=0&&n<=cap;
    const {book:b,settings:p,workshop:w}=d;
    ok(d.schemaVersion===3&&d.rules===7&&/^[0-9a-f]{32}$/.test(d.profileId),'schemaVersion / profileId');
    ok(b&&int(b.xp,career.threshold(30))&&int(b.rating)&&int(b.story,6)&&int(b.track,min(6,b.story+1))&&int(b.serial)&&int(b.chain),'book');
    ok(d.induction===undefined||['pending','skip','done'].includes(d.induction),'induction');
    ok(b.hxSeen===undefined||typeof b.hxSeen==='boolean','book.hxSeen');
    ok(b.fieldNotes===undefined||Array.isArray(b.fieldNotes)&&b.fieldNotes.length<=5&&
      new Set(b.fieldNotes).size===b.fieldNotes.length&&b.fieldNotes.every(n=>int(n,min(6,b.story+1))&&n>=2),'book.fieldNotes');
    ok(b.journals===undefined||Array.isArray(b.journals)&&b.journals.length<=8&&
      new Set(b.journals).size===b.journals.length&&b.journals.every(n=>int(n,7)),'book.journals');
    ok(b.watch===undefined||int(b.watch,7)&&!b.journals?.includes(b.watch),'book.watch');
    ok(b.crew?.length===8&&b.crew.every(o=>int(o.xp,600)&&int(o.wins)),'book.crew');
    ok(Object.keys(b.arms).length===15&&career.weapons.every(k=>{
      const a=b.arms[k];return a&&int(a.xp,900)&&int(a.kills)&&Number.isFinite(a.damage)&&a.damage>=0
    }),'book.arms');
    ok(Array.isArray(b.previous)&&b.previous.length<=2&&Array.isArray(b.pins)&&b.pins.length<=2&&b.pins.every(i=>int(i,7)),'book.previous');
    const dates=new Set();
    for(const a of [b.daily,...b.previous]){
      const stamp=Date.UTC(floor(a.key/10000),floor(a.key/100)%100-1,a.key%100);
      ok(!dates.has(a.key)&&Number.isFinite(stamp)&&+new Date(stamp).toISOString().slice(0,10).replaceAll('-','')===a.key,'book.daily.date');
      dates.add(a.key);
      ok(int(a.key,99991231)&&a.key>=19700101&&a.items?.length===3&&new Set(a.items.map(o=>o.id)).size===3&&career.weapons.slice(0,14).includes(a.gun),'book.daily');
      ok(a.items.every(o=>int(o.id,7)&&int(o.n,career.tasks[o.id][2])),'book.daily.items');
      if(a===b.daily)ok(a.until===undefined,'book.daily.until');
      else{
        // V3 stored the following local midnight + 24h. Allow original UTC offsets after migration.
        const offset=(stamp+172800000-a.until)/900000;
        ok(a.key<b.daily.key&&int(a.until,9e15)&&Number.isInteger(offset)&&offset>=-48&&offset<=56,'book.previous.until')
      }
    }
    const sec=b.secret;
    ok(typeof sec.vault==='boolean'&&typeof sec.lab==='boolean'&&Array.isArray(sec.docs)&&sec.docs.every(k=>[1,2,3].includes(k))&&new Set(sec.docs).size===sec.docs.length&&(!sec.docs.length||sec.vault)&&(!sec.lab||sec.docs.length===3),'book.secret');
    ok(Object.values(b.awards).every(v=>int(v))&&[b.ranked.wins,b.ranked.loss,b.ranked.draw].every(v=>int(v)),'book.awards');
    for(const [k,v] of Object.entries(b.claims)){
      const feat=career.feats.find(f=>k==='a-'+f[0]);
      ok(v===true&&(feat?b.awards[feat[5]]>=feat[4]:/^c[1-6]$/.test(k)?+k[1]<=b.story:/^d\d{8}-(all|[0-7])$/.test(k)||['veteran','shop'].includes(k)),'book.claims.'+k)
    }
    const g=b.gear,lv=career.level(b.xp);
    const owned=new Set(['']);
    if(b.claims.veteran)owned.add('归港老兵');
    if(b.awards.sprint)owned.add('疾风');
    for(const [i,o] of career.stories.entries())if(b.claims['c'+(i+1)])owned.add(o[3]);
    for(const [id,,,,,,name] of career.feats)if(b.claims['a-'+id])owned.add(name);
    for(const i of [10,20,30])if(lv>=i)owned.add(career.next(i).split(' ')[0]);
    ok(owned.has(g.title)&&owned.has(g.badge)&&(!b.challenge||lv>=3)&&(!g.frame||lv>=2)&&
      (g.freight==null||typeof g.freight==='boolean'&&(!g.freight||b.claims.c5))&&(!b.claims.shop||career.rank(b)===3),'book.gear.unlock');
    ok(b.pins.every(i=>b.daily.items.some(o=>o.id===i))&&new Set(b.pins).size===b.pins.length,'book.pins');
    for(const [key,a] of Object.entries(b.best))ok(/^(raid|team|defuse-gate|royale-mist|classic-[01]-[012])$/.test(key)&&
      int(a.wins,a.runs)&&[a.runs,a.streak,a.kills,a.score].every(n=>int(n))&&Number.isFinite(a.damage)&&a.damage>=0,'book.best');

    for(const k of ['mark','voice','pose','plate'])ok(Array.isArray(g[k])&&g[k].every(i=>int(i,k==='plate'?13:7)),'book.gear.'+k);
    ok([g.notify,g.frame,b.challenge].every(v=>typeof v==='boolean')&&[g.title,g.badge].every(v=>typeof v==='string'&&v.length<40),'book.gear');
    ok(g.mark.every(i=>career.agentLevel(b,i)>=5)&&g.pose.every(i=>lv>=5||career.agentLevel(b,i)>=3)&&
      g.voice.every(i=>b.claims.c3||career.agentLevel(b,i)>=2)&&g.plate.every(i=>career.gunLevel(b,i)>=10),'book.gear.equipped');
    ok(Object.entries(g.paint).every(([k,v])=>career.weapons.slice(0,14).includes(k)&&int(v,6)&&
      [true,career.gunLevel(b,career.weapons.indexOf(k))>=6,b.claims.c2,b.claims.shop,lv>=10,lv>=20,lv>=30][v]),'book.paint');
    ok(Array.isArray(b.reports)&&b.reports.length<=30&&b.reports.every((r,i)=>r.serial===b.serial-i&&Object.hasOwn(career.modes,r.mode)&&typeof r.result==='string'&&r.result.length<20&&Array.isArray(r.boxes)&&Array.isArray(r.changes)&&Object.keys(r.guns).every(k=>career.weapons.includes(k))&&(!r.route||i<5&&Array.isArray(r.route)&&r.route.length<=400&&r.route.every(pt=>pt.length===4&&pt.every(Number.isFinite)))),'book.reports');
    ok(b.serial>=b.reports.length&&new Set(b.reports.map(r=>r.id)).size===b.reports.length,'book.reports.serial');
    for(const r of b.reports){
      const tag='book.reports.'+r.serial;
      ok(typeof r.id==='string'&&int(r.time,9e15)&&int(r.operator,7)&&['阵亡','撤离成功','超时','胜利','战败','平局','放弃','中断放弃'].includes(r.result),tag);
      ok(r.actUnlocked===undefined||[1,2,3].includes(r.actUnlocked)&&r.storyDone&&
        r.chapter===r.actUnlocked*2&&b.story>=r.chapter,tag+'.actUnlocked');
      ok([r.specialty,r.skillMet,r.newJournal].every(x=>x===undefined||typeof x==='boolean')&&
        (!r.newJournal||r.specialty)&&(!r.specialty||r.mode==='raid'&&r.skillMet&&r.success&&
        !r.excluded&&b.journals?.includes(r.operator)),tag+'.specialty');
      ok(r.observed===undefined||typeof r.observed==='boolean',tag+'.observed');
      ok(r.storyStop===undefined||['cart','escort','item','radio','boss','order'].includes(r.storyStop),tag+'.storyStop');
      if(expedition(r.mode)&&r.result!=='中断放弃'){
        const a=r.match,list=(x,n,m)=>Array.isArray(x)&&x.length<=n&&x.every(row=>Array.isArray(row)&&row.length===m&&row.every(Number.isFinite));
        ok(a&&a.map===formats[r.mode].map&&formats[r.mode].people.includes(a.n)&&['放弃','胜利','战败','平局'].includes(r.result),tag+'.match');
        if(r.mode==='defuse')ok(Array.isArray(a.score)&&a.score.length===2&&a.score.every(n=>int(n,6))&&int(a.plant,10)&&int(a.disarm,10)&&list(a.rounds,10,6),tag+'.rounds');
        else ok(int(a.rank,a.n)&&(a.rank>0||r.excluded)&&int(a.inside,7)&&int(a.lived)&&list(a.zones,7,4)&&list(a.places,2,3),tag+'.place')
      }
      if(Object.hasOwn(r,'port')){
        const q=r.port,sum=a=>a.reduce((x,y)=>x+y,0);
        const counts=(a,n,limit)=>Array.isArray(a)&&a.length===n&&a.every(v=>int(v,limit));
        ok(q&&Object.keys(q).length===7&&int(q.boards,50000)&&Number.isFinite(q.metres)&&q.metres>=0&&q.metres<=1e6&&int(q.damage,10000)&&
           (q.boards||!q.metres&&!q.damage)&&counts(q.breaks,5,128)&&counts(q.sources,4,128)&&counts(q.kills,3,100000)&&
           sum(q.breaks)===sum(q.sources)&&sum(q.kills)===r.kills,tag+'.port');
        ok(Array.isArray(q.weather)&&q.weather.length>=1&&q.weather.length<=12&&q.weather.every((a,i)=>
           Array.isArray(a)&&a.length===2&&int(a[0],10)&&int(a[1],r.elapsedMs)&&(!i||a[1]>=q.weather[i-1][1])),tag+'.weather')
      }
      if(r.elapsedMs!=null)ok(int(r.elapsedMs)&&round(r.elapsedMs/1000)===r.duration,tag+'.duration');
      ok(r.boxes.length<=500&&new Set(r.boxes).size===r.boxes.length&&r.boxes.every(v=>typeof v==='string')&&r.changes.every(v=>typeof v==='string'),tag+'.sources');
      ok(int(r.hits,r.shots)&&int(r.heads,r.kills)&&int(r.xp,350)&&[r.shots,r.kills,r.streak,r.assists,r.deaths,r.far,r.haul,r.used,r.beforeXP,r.afterXP,r.waves].every(v=>int(v)),tag+'.stats');
      ok([r.hurt,r.damage].every(v=>Number.isFinite(v)&&v>=0)&&(!r.excluded?int(r.base,200)&&int(r.goal,150):r.xp===0),tag+'.xp');
      for(const a of Object.values(r.guns))ok(int(a.shots)&&int(a.kills)&&Number.isFinite(a.damage)&&a.damage>=0&&int(a.xp||0,80),tag+'.guns');
      if(r.ledger)ok(['old','found','bonus','loan','spent','lost'].every(k=>r.ledger[k]==null||int(r.ledger[k])),tag+'.ledger');
      if(r.mode==='raid')ok([r.net,r.total,r.walletChange,r.fee].every(Number.isSafeInteger)&&r.total===r.net+r.walletChange,tag+'.total')
    }
    ok(!d.active||!d.flight&&['team','classic','defuse','royale'].includes(d.active.mode)&&typeof d.active.id==='string','active');
    ok(p&&clarity.check(p)&&(p.flash===undefined||['weak','off','strong'].includes(p.flash))&&['low','auto','high','ultra'].includes(p.quality)&&int(p.difficulty,2)&&Object.hasOwn(career.modes,p.lastMode)&&
       (p.primary==null||int(+p.primary,13))&&[p.fx,p.music,p.sensitivity].every(n=>Number.isFinite(n)&&n>=0&&n<=2.5)&&
       (p.voice==null||Number.isFinite(p.voice)&&p.voice>=0&&p.voice<=1)&&
       mixSliders.every(k=>p[k]===undefined||Number.isFinite(p[k])&&p[k]>=0&&p[k]<=1)&&
       (p.killVoice===undefined||typeof p.killVoice==='boolean')&&
       (p.scoreMix===undefined||['undertow','classic'].includes(p.scoreMix))&&
       (p.killStyle===undefined||['streak','all','english'].includes(p.killStyle))&&
       (p.scoreMode===undefined||['adaptive','full','off'].includes(p.scoreMode))&&
       (p.dynamics==null||['field','night'].includes(p.dynamics))&&
       ['motion','trauma'].every(k=>p[k]===undefined||Number.isFinite(p[k])&&p[k]>=0&&p[k]<=1)&&
       ['edgeBlur','flyby'].every(k=>p[k]===undefined||typeof p[k]==='boolean')&&
       [p.tactical,p.advance,p.reduced,p.assist,p.shake,p.mute].every(v=>typeof v==='boolean')&&
       [p.bests,p.gearBest,p.tacticalBest].every(a=>a?.length===3&&a.every(n=>int(n))),'settings');
    ok(!d.team||['胜利','战败','平局'].includes(d.team.result)&&[d.team.kills,d.team.deaths,d.team.assists].every(n=>int(n)),'team');
    ok(w?.version===1&&typeof w.auto==='boolean','workshop');
    for(const slot of ['plans','active'])for(const [k,cfg] of Object.entries(w[slot]))
      ok(/^([0-9]|1[0-4])(-[123])?$/.test(k)&&Object.keys(bench.clean(parseInt(k),cfg)).length===Object.keys(cfg).length,'workshop.'+k)
  }
  function hydrate(d){
    if(!Object.hasOwn(d.settings,'primary'))delete pref.primary;
    Object.assign(pref,clarity.defaults,audioDefaults,combatDefaults,{voice:d.settings.fx,killStyle:d.settings.killVoice===true?'english':'streak'},structuredClone(d.settings));pref.coach=d.settings.coach!==false;
    pref.captionSize=d.settings.captionSize;pref.opaque=d.settings.opaque;pref.simple=d.settings.simple;
    pref.layout7=structuredClone(d.settings.layout7||{});options7.clean();
    Object.assign(bench.data,structuredClone(d.workshop));
    menuMode=primaryMode(pref.lastMode);sync()
  }
  return {parse,pack,create,check,size,hydrate,limit}
})();
