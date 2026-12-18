// Single-writer log. Hold the Web Lock from outfitting through receipt, not just
// during setItem. A new holder can resolve an interrupted flight exactly once.
const manifest=(()=>{
  const key='skybreak.manifest.1',empty=()=>({version:1,rev:0,stock:[],flight:null,last:null});
  let releasing,lockTask,db=empty(),raw=null,memory=false,held=false,busy=false,release,warning='';
  const check=record=>{
    if(record?.version!==1||!Number.isSafeInteger(record.rev)||!Array.isArray(record.stock))throw Error();
    const last=record.last;
    if(last&&(!['阵亡','超时','放弃','中断放弃','撤离成功'].includes(last.reason)||
       typeof last.id!=='string'||!Number.isSafeInteger(last.net)||last.id===record.flight?.id))throw Error();
    const ids=new Set();
    function item(o){
      const d=catalog[o.key];
      if(!Object.hasOwn(catalog,o.key)||!Number.isInteger(o.n)||o.n<1||o.n>d.stack||
          typeof o.pid!=='string'||!/^[\w-]+$/.test(o.pid)||ids.has(o.pid)||o.owner!=='old')throw Error();
      ids.add(o.pid);
      if(d.max&&(!Number.isInteger(o.hp)||o.hp<0||o.hp>d.max))throw Error();
      if(d.kind==='gun'){
        if(!o.mods||Object.keys(bench.clean(d.gun,configOf(o))).length!==Object.keys(o.mods).length||
           !Number.isInteger(o.rounds)||o.rounds<0||o.rounds>derive(d.gun,configOf(o)).mag||
           typeof o.chamber!=='boolean'||o.aidAmmo||o.lots||d.gun===14)throw Error();
        Object.values(o.mods).forEach(item)
      }else if(o.mods)throw Error()
    }
    record.stock.forEach(item);
    const f=record.flight;
    if(f){
      if(typeof f.id!=='string'||!Number.isSafeInteger(f.before)||!Number.isSafeInteger(f.stake)||!Array.isArray(f.safe)||f.safe.length>2)throw Error();
      f.safe.forEach(o=>{if(!smallAsset(o))throw Error();item(o)})
    }
    return record
  };
  function read(){
    if(memory)return;
    try{raw=localStorage.getItem(key)}
    catch{memory=true;warning='存储不可用';return}
    try{db=raw?check(JSON.parse(raw)):empty()}
    catch{memory=true;warning='记录损坏，原文件未覆盖';db=empty()}
    if(!raw&&!memory)try{
      localStorage.setItem(key,JSON.stringify(db));raw=localStorage.getItem(key);
      if(!raw)throw Error()
    }catch{memory=true;warning='未获写入权限'}
  }
  function save(next){
    if(!held)return false;
    next.rev=db.rev+1;
    try{
      check(next);
      if(!memory){
        const out=JSON.stringify(next);
        if(localStorage.getItem(key)!==raw)return false;
        localStorage.setItem(key,out);
        if(localStorage.getItem(key)!==out)return false;
        raw=out
      }
      db=next;return true
    }catch{return false}
  }
  async function acquire(){
    if(releasing)await releasing;
    if(held||busy)return Promise.resolve(false);
    busy=true;
    return new Promise(resolve=>{
      const take=lock=>{
        busy=false;
        if(!lock){resolve(false);return}
        held=true;read();resolve(true);
        return new Promise(done=>release=done)
      };
      if(navigator.locks)lockTask=navigator.locks.request(key,{ifAvailable:true},take).catch(()=>{
        memory=true;warning='浏览器拒绝跨标签锁';return take(true)
      });
      else{memory=true;warning='当前环境不支持跨标签锁';take(true)}
    })
  }
  function free(){if(held){held=false;release?.();release=null;releasing=lockTask}}
  function begin(ids,id=uniqueId()){
    if(db.flight)return false;
    const load=db.stock.filter(o=>ids.includes(o.pid));
    if(load.length!==ids.length)return false;
    const f={id,before:estimate(db.stock),stake:estimate(load),safe:[]};
    return save({...db,stock:db.stock.filter(o=>!ids.includes(o.pid)),flight:f})?{id:f.id,load:structuredClone(load)}:false
  }
  function checkpoint(items){
    if(!db.flight||db.flight.id!==s.raid.id)return false;
    return save({...db,flight:{...db.flight,safe:items.filter(Boolean).map(persistItem)}})
  }
  function settle(id,items,reason,stats={}){
    if(db.last?.id===id)return db.last;
    if(!db.flight||db.flight.id!==id)return null;
    const f=db.flight,stock=db.stock.concat(items.map(persistItem));
    const last={...stats,id,reason,before:f.before,stake:f.stake,after:estimate(stock),
      net:estimate(stock)-f.before,safe:estimate(f.safe),carried:estimate(items)};
    return save({...db,stock,last,flight:null})?last:null
  }
  return {acquire,free,begin,checkpoint,settle,get data(){return db},get held(){return held},
    status:()=>memory?warning+' · 仅本次打开有效':'保存在当前浏览器 · 换路径或清除数据可能丢失',
    discard:pid=>!db.flight&&save({...db,stock:db.stock.filter(o=>o.pid!==pid)})}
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
