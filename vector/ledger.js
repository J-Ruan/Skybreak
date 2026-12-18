// Both releases take the same Web Lock. V1 stays readable as a rollback copy.
// All movable assets, the wallet and the quote epoch share one atomic record.
const manifest=(()=>{
  const legacy='skybreak.manifest.1',key='skybreak.manifest.2';
  const fresh=()=>({version:2,rev:0,stock:[],flight:null,last:null,inbox:[],returns:[],capacity:60,safeSize:2,
    coins:10000,epoch:0,sold:{},kit:[],insured:[],plans:[null,null,null],recent:null,
    history:[],operator:0,stats:Array.from({length:8},()=>({runs:0,wins:0,uses:0}))});
  let db=fresh(),raw=null,held=false,busy=false,memory=false,warning='',release,task,releasing;
  const valid=n=>Number.isSafeInteger(n)&&n>=0;
  function check(record){
    const old=record?.version===1;
    if(!old&&record?.version!==2||!valid(record.rev)||!Array.isArray(record.stock))throw Error('版本或修订号异常');
    const last=record.last;
    if(last&&(!['阵亡','超时','放弃','中断放弃','撤离成功'].includes(last.reason)||
       typeof last.id!=='string'||!Number.isSafeInteger(last.net)||last.id===record.flight?.id))throw Error('结算记录异常');
    const seen=new Set();
    function item(o){
      const d=catalog[o.key];
      if(typeof o.key!=='string'||!Object.hasOwn(catalog,o.key)||!valid(o.n)||!o.n||o.n>d.stack||
         typeof o.pid!=='string'||!/^[\w-]{1,90}$/.test(o.pid)||seen.has(o.pid)||o.owner!=='old'||
         o.task||o.aidAmmo||o.lots||o.sealed&&(o.key!=='file'||o.n!==1))throw Error('重复编号或非法物品');
      if(o.uid!=null||o.sealed!=null&&typeof o.sealed!=='boolean'||o.rapid!=null&&typeof o.rapid!=='boolean'||o.light!=null&&typeof o.light!=='boolean'||o.policy!=null&&typeof o.policy!=='string'||o.favorite!=null&&typeof o.favorite!=='boolean'||o.locked!=null&&typeof o.locked!=='boolean')throw Error('实物标记损坏');
      seen.add(o.pid);
      if(d.max&&(!valid(o.hp)||o.hp>d.max))throw Error('耐久异常');
      if(d.kind==='gun'){
        if(!o.mods||Object.keys(bench.clean(d.gun,configOf(o))).length!==Object.keys(o.mods).length||
           !valid(o.rounds)||o.rounds>derive(d.gun,configOf(o)).mag||
           typeof o.chamber!=='boolean'||d.gun===14||o.style!=null&&![0,1,2].includes(o.style))throw Error('枪械状态异常');
        Object.values(o.mods).forEach(item)
      }else if(o.mods||o.rounds)throw Error('非法组件')
    }
    record.stock.forEach(item);
    if(!old){
      const {capacity,safeSize,coins,epoch,stock,operator,stats,plans,sold,history,kit,insured}=record;
      if(![60,90,120].includes(capacity)||stock.length>capacity||![2,3].includes(safeSize)||
          !valid(coins)||!valid(epoch)||!valid(operator)||operator>=8||stats.length!==8||
          !stats.every(a=>[a.runs,a.wins,a.uses].every(valid))||plans.length!==3||
          !Object.values(sold).every(valid)||!Array.isArray(history)||history.length>40)throw Error('基地账目异常');
      if(!Array.isArray(kit)||!Array.isArray(insured)||!Array.isArray(stats)||!Array.isArray(plans)||
        history.some(h=>typeof h.label!=='string'||typeof h.id!=='string'||!valid(h.coins)||!valid(h.epoch)||!valid(h.n)||!Number.isSafeInteger(h.delta))||
        Object.entries(sold).some(([k,q])=>!Object.hasOwn(catalog,k)||q>2))throw Error('交易记录损坏');
      stats.forEach(({runs,wins,uses},i)=>{
        if(wins>runs)throw Error('stats['+i+'].wins 超过出击数');
        if(uses>runs*(i===4?1:2))throw Error('stats['+i+'].uses 超过本版本技能次数上限')
      });
      record.inbox.forEach(item);record.returns.forEach(item);
      if(record.order&&(!Array.isArray(record.order)||record.order.some(x=>typeof x!=='string')))throw Error('入库顺序损坏');
      if(new Set(kit).size!==kit.length||kit.some(id=>!stock.some(o=>o.pid===id&&!o.locked))||
          new Set(insured).size!==insured.length||insured.some(id=>!kit.includes(id)||!insurable(stock.find(o=>o.pid===id))))throw Error('出战清单异常');
      for(const plan of [...plans,record.recent])if(plan){
        if(!Array.isArray(plan)||plan.length>17)throw Error('预设容量');
        for(const v of plan)if(!Object.hasOwn(catalog,v.key)||!valid(v.n)||!v.n||v.n>catalog[v.key].stack||
          (catalog[v.key].kind==='gun')!==!!v.cfg||v.cfg&&Object.keys(bench.clean(catalog[v.key].gun,v.cfg)).length!==Object.keys(v.cfg).length)throw Error('预设异常')
      }
    }
    const f=record.flight;
    if(f){
      if(typeof f.id!=='string'||!valid(f.before)||!valid(f.stake)||!Array.isArray(f.safe)||f.safe.length>(old?2:record.safeSize))throw Error('在途异常');
      if(!old&&(!valid(f.fee)||!Array.isArray(f.policies)||!valid(f.operator)||f.operator>=8||f.policies.some(x=>typeof x.policy!=='string'||!valid(x.fee)||!Object.hasOwn(catalog,x.key))))throw Error('保单异常');
      if(f.used!=null&&(!valid(f.used)||f.used>(f.operator===4?1:2)))throw Error('flight.used 异常');
      f.safe.forEach(o=>{if(!smallAsset(o))throw Error('安全箱异常');item(o)})
    }
    return record
  }
  function reserve(d,items){
    for(const v of items)(d.stock.length<d.capacity?d.stock:d.inbox).push(v)
  }
  const value=d=>estimate([...d.stock,...d.inbox,...d.returns]);
  function convert(source,importing=false){
    const v=check(JSON.parse(source));
    if(v.version===2){
      if(importing&&v.flight)throw Error('在途快照不可导入');
      return v
    }
    const d=fresh();d.rev=v.rev;d.last=v.last;d.migrated=true;
    reserve(d,v.stock.map(persistItem));
    if(v.flight){
      const f=v.flight;
      reserve(d,f.safe.map(persistItem));
      d.last={id:f.id,reason:'中断放弃',before:f.before,after:value(d),safe:estimate(f.safe),net:value(d)-f.before}
    }
    if(value(d)!==estimate(v.stock)+estimate(v.flight?.safe||[]))throw Error('迁移估值异常');
    return check(d)
  }
  function read(){
    if(memory)return;
    let prior;
    try{raw=localStorage.getItem(key)??null;prior=raw===null?localStorage.getItem(legacy)??null:null}
    catch{memory=true;warning='存储不可用';return}
    try{db=raw!==null?check(JSON.parse(raw)):prior!==null?convert(prior):fresh();if(db.version!==2)throw Error()}
    catch{memory=true;warning='记录损坏，原件未覆盖，请导出后恢复';db=fresh();return}
    if(raw===null){
      try{
        if(prior!==null&&localStorage.getItem(legacy+'.backup')===null){
          localStorage.setItem(legacy+'.backup',prior);
          if(localStorage.getItem(legacy+'.backup')!==prior)throw Error()
        }
        if(!save({...db}))throw Error()
      }catch{memory=true;warning='未获写入权限，保留原件'}
    }
  }
  function save(next){
    if(!held)return false;
    next.rev=db.rev+1;
    try{
      // Acquisition order is independent of grid swaps and visual sorting.
      const ids=new Set([...next.stock,...next.inbox,...next.returns].map(o=>o.pid));
      next.order=[...(next.order||[]).filter(pid=>ids.delete(pid)),...ids];
      check(next);
      if(!memory){
        const out=JSON.stringify(next);
        if((localStorage.getItem(key)??null)!==raw)return false;
        localStorage.setItem(key,out);
        let ok=false;
        try{ok=localStorage.getItem(key)===out}
        finally{
          if(!ok){if(raw===null)localStorage.removeItem(key);else localStorage.setItem(key,raw)}
        }
        if(!ok)return false;
        raw=out
      }
      db=next;return true
    }catch{return false}
  }
  async function acquire(){
    if(releasing)await releasing;
    if(held||busy)return false;
    busy=true;
    return new Promise(resolve=>{
      function take(lock){
        busy=false;
        if(!lock){resolve(false);return}
        held=true;read();resolve(true);
        return new Promise(done=>release=done)
      }
      function fallback(){memory=true;warning='浏览器未提供跨标签锁';return take(true)}
      if(navigator.locks)task=navigator.locks.request(legacy,{ifAvailable:true},take).catch(fallback);
      else fallback()
    })
  }
  function free(){if(held){held=false;release?.();release=null;releasing=task}}
  function log(d,label,n,delta,id=uniqueId()){
    d.history.unshift({id,label,n,delta,coins:d.coins,epoch:d.epoch,time:Date.now()});
    d.history.length=min(40,d.history.length)
  }
  function begin(ids,id=uniqueId()){
    if(db.flight||db.last?.id===id)return false;
    const load=db.stock.filter(o=>ids.includes(o.pid)&&!o.locked);
    if(load.length!==ids.length)return false;
    const policies=load.filter(o=>db.insured.includes(o.pid)).map(o=>({pid:o.pid,key:o.key,policy:uniqueId(),fee:premium(o)}));
    const fee=policies.reduce((v,o)=>v+o.fee,0);
    if(fee>db.coins)return false;
    const f={id,before:value(db),stake:estimate(load),used:0,safe:[],policies,fee,operator:db.operator};
    const d=structuredClone(db);
    d.stock=d.stock.filter(o=>!ids.includes(o.pid));d.flight=f;d.coins-=fee;d.recent=planOf(load);
    d.kit=[];d.insured=[];d.stats[d.operator].runs++;
    if(fee)log(d,'出战保险',policies.length,-fee,id);
    return save(d)?{id,load:structuredClone(load)}:false
  }
  function checkpoint(items){
    if(!db.flight||db.flight.id!==s.raid.id)return false;
    return save({...db,flight:{...db.flight,used:max(db.flight.used||0,s.skill?.used||0),safe:items.filter(Boolean).map(persistItem)}})
  }
  function settle(id,items,reason,stats={}){
    if(db.last?.id===id)return db.last;
    if(!db.flight||db.flight.id!==id)return null;
    const d=structuredClone(db),f=d.flight;
    d.flight=null;reserve(d,items.map(persistItem));
    if(reason==='撤离成功')d.stats[f.operator].wins++;
    const used=max(f.used||0,s.raid?.id===id?s.skill?.used||0:0);
    d.stats[f.operator].uses+=used;
    if(reason==='撤离成功'||reason==='阵亡'||reason==='超时'){d.epoch++;d.sold={}}
    const claims=[];
    if((reason==='阵亡'||reason==='超时')&&s.raid?.id===id){
      for(const policy of f.policies){
        const o=carried().find(v=>v.pid===policy.pid&&v.owner==='old'&&v.key===policy.key);
        if(!o||s.raid.forfeit?.has(o.pid)||items.some(v=>v.pid===o.pid))continue;
        const v=persistItem(o);
        if(v.mods){v.rounds=0;v.mods={};v.chamber=false}
        v.policy=policy.policy;d.returns.push(v);claims.push(policy.policy)
      }
    }
    const last={...stats,id,reason,before:f.before,stake:f.stake,after:value(d),fee:f.fee,claims,
      used,walletChange:-f.fee,total:value(d)-f.before-f.fee,net:value(d)-f.before,safe:estimate(f.safe),carried:estimate(items)};
    d.last=last;return save(d)?last:null
  }
  // This is only called after obtaining a new lock. An old held flight is never auto-closed.
  function recover(){
    const f=db.flight;
    if(f&&!settle(f.id,f.safe,'中断放弃'))return false;
    if(db.returns.length){
      const d=structuredClone(db),items=d.returns.splice(0);
      reserve(d,items);log(d,'保险返还',items.length,0);return save(d)
    }
    return true
  }
  async function update(rev,fn){
    if(!await acquire())throw Error('清单正由另一窗口使用，稍后刷新');
    try{
      if(db.flight||rev!==db.rev)throw Error('清单或报价已更新，请刷新并重新确认');
      const next=fn(structuredClone(db));
      if(!save(next))throw Error('写入失败，原记录保留，请检查空间后重试');
      return db
    }finally{free()}
  }
  async function refresh(){
    if(!await acquire())return false;
    try{return recover()}finally{free()}
  }
  function backup(){
    if(db.flight)throw Error('行动期间无法导出');
    return JSON.stringify(db,null,2)
  }
  return {acquire,free,recover,refresh,update,log,check,begin,checkpoint,settle,value,backup,
    preview:src=>convert(src,true),get data(){return db},get held(){return held},get memory(){return memory},
    status:()=>memory?warning+' · 仅本次打开有效':db.migrated?'已迁移 · 旧档已备份':'本机保存 · 当前浏览器与路径',
    discard:pid=>!db.flight&&db.stock.some(o=>o.pid===pid&&!o.locked&&!db.kit.includes(pid))&&save({...db,stock:db.stock.filter(o=>o.pid!==pid)})}
})();
function uniqueId(){return Array.from(crypto.getRandomValues(new Uint32Array(4)),n=>n.toString(16).padStart(8,'0')).join('')}
const estimate=items=>items.reduce((v,o)=>v+itemCost(o,'value'),0);
const smallAsset=o=>!!o&&o.n===1&&o.owner!=='loan'&&!o.task&&['trade','mod'].includes(def(o).kind);
const combineItems=(a,b)=>a.key===b.key&&a.owner===b.owner&&!a.task&&!b.task&&!a.sealed&&!b.sealed;
const sourceName=o=>({loan:'借',find:'获',old:'自有'}[o.owner]||'');
function markItem(o,owner){
  o.owner=owner;o.pid=uniqueId();
  if(o.mods)for(const m of Object.values(o.mods))markItem(m,owner);
  return o
}
function persistItem(o){
  const v={key:o.key,n:o.n,pid:o.pid,owner:'old'};
  if(o.favorite)v.favorite=true;
  if(o.sealed)v.sealed=true;
  if(def(o).max)v.hp=o.hp;
  if(o.mods)Object.assign(v,{rounds:o.rounds,chamber:o.chamber,style:o.style,rapid:o.rapid,light:o.light,
    mods:Object.fromEntries(Object.entries(o.mods).map(([k,m])=>[k,persistItem(m)]))});
  return v
}
function deployItem(o){
  const v={...o,uid:++G.serial};
  if(o.mods)v.mods=Object.fromEntries(Object.entries(o.mods).map(([k,m])=>[k,deployItem(m)]));
  return v
}
// Magazine contents follow origin even when a different receiver is installed.
// The front of the array feeds first. A partial ejection is staged before commit.
const ammoLots=w=>w.lots||((w.rounds&&!w.aidAmmo)?[{n:w.rounds,owner:w.owner}]:[]);
function releaseRounds(w,count,bag){
  if(!count)return [];
  const lots=ammoLots(w).map(v=>({...v}));
  while(count){
    const t=lots.at(-1),n=min(count,t.n);
    const o=makeItem(caliber(def(w).gun),n);if(t.owner)o.owner=t.owner;
    if(!applyBag(bag,o))return null;
    t.n-=n;count-=n;if(!t.n)lots.pop()
  }
  return lots
}
function ejectToBag(w,n){
  const bag=G.bag.slice();
  if(!releaseRounds(w,n,bag))return false;
  w.lots=null;w.rounds=0;G.bag=bag;refreshGear();return true
}
function collectAssets(list){
  let old=0,found=0,loans=0;
  const items=[];
  function account(o,v){
    if(o.owner==='old')old+=v;
    else if(o.owner==='loan')loans+=v;
    else found+=v
  }
  for(const o of list.filter(Boolean)){
    if(!o.mods){account(o,itemCost(o,'value'));if(o.owner!=='loan')items.push(o);continue}
    const keep=o.owner!=='loan',mods={};
    account(o,def(o).value);
    for(const [slot,m] of Object.entries(o.mods)){
      account(m,def(m).value);
      if(m.owner!=='loan'){if(keep)mods[slot]=m;else items.push(m)}
    }
    const key=caliber(def(o).gun),cap=keep?derive(def(o).gun,configOf({mods})).mag:0;
    let rounds=0;
    for(const lot of ammoLots(o)){
      account(lot,lot.n*catalog[key].value);
      if(lot.owner==='loan')continue;
      const n=min(cap-rounds,lot.n);rounds+=n;
      if(lot.n>n)items.push({key,n:lot.n-n,owner:lot.owner,pid:uniqueId()})
    }
    if(keep)items.push({...o,mods,rounds,chamber:!!o.chamber})
  }
  return {items,old,found,loans}
}
const carried=()=>[...Object.values(G.slots),...G.bag,...G.safe].filter(Boolean);
const raidValue=()=>{const a=collectAssets(carried());return a.old+a.found};
function storeSmall(index=-1){
  if(!canEdit())return '动作中';
  const bag=G.bag.slice(),safe=G.safe.slice(),r=cellRef(selectedCell);
  if(index>=0){
    if(!safe[index]||!applyBag(bag,safe[index]))return '背包没有空间';
    safe[index]=null
  }else{
    index=safe.indexOf(null);
    if(index<0||r?.list!==G.bag||!smallAsset(r.item))return '仅限单件非借用、非任务配件或收藏品';
    safe[index]=r.item;bag[r.k]=null
  }
  if(!s.raid.practice&&!manifest.checkpoint(safe))return '保存失败 · 转移已取消，请释放本地空间';
  G.bag=bag;G.safe=safe;refreshGear();return ''
}
