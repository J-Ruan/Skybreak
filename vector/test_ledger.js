()=>{
  go();const roll=lootRoll('transfer-1000'),pick=a=>a[roll(a.length)];
  for(const k of ['brake','dot','extended','light','file','w3','v1','chip'])keep(k);
  const box=sites.find(b=>b.starter);box.open=true;
  leaveItems([makeItem('rifle',64),makeItem('w0',1,{rail:'lamp'}),makeItem('chip',2)]);
  const scan=()=>{
    const counts={},ids=new Set(),pids=new Set();
    let mass=0,worth=0;
    function add(k,n,owner){
      const tag=k+'/'+owner;
      counts[tag]=(counts[tag]||0)+n;worth+=catalog[k].value*n
    }
    function one(o){
      if(!o)return;
      if(ids.has(o.uid)||pids.has(o.pid)||!o.pid||!o.owner||o.n<1||o.n>def(o).stack)throw Error('identity '+JSON.stringify(o));
      ids.add(o.uid);pids.add(o.pid);add(o.key,o.n,o.owner);
      if(o.mods){
        if(typeof o.chamber!=='boolean'||o.rounds>derive(def(o).gun,configOf(o)).mag||ammoLots(o).reduce((a,b)=>a+b.n,0)!==o.rounds)throw Error('chamber');
        for(const a of ammoLots(o))if(a.n)add(caliber(def(o).gun),a.n,a.owner);
        Object.values(o.mods).forEach(one)
      }
    }
    carried().forEach(o=>{mass+=itemCost(o);one(o)});
    for(const b of sites)if(b.items)b.items.forEach(one);
    if(abs(G.kg-mass)>.00001||mass>40.0001||G.safe.some(o=>o&&!smallAsset(o)))throw Error('mass');
    if(estimate(collectAssets(carried()).items)!==raidValue())throw Error('value');
    return JSON.stringify([worth,Object.entries(counts).sort()])
  };
  const start=scan(),result=[0,0];
  for(let i=0;i<1000;i++){
    const keys=[...G.bag.map((_,j)=>'b'+j),...Object.keys(G.slots).map(k=>'e'+k),...nearBins().flatMap(b=>b.items.map(o=>'n'+o.uid))];
    const src=selectedCell=pick(keys.filter(k=>cellRef(k).item)),o=cellRef(src).item;
    let err;
    switch(roll(11)){
      case 0:err=splitCell(src);break;
      case 1:err=tidy();break;
      case 2:err=unload(o);break;
      case 3:err=storeSmall(roll(3)-1);break;
      case 4:err=def(o).slot?changePart(def(o).slot,o):changePart('rail',null,true);break;
      default:err=transact(src,pick([...keys,'take','drop','drop','take']),true).error
    }
    result[+!!err]++;
    if(scan()!==start)throw Error('ownership step '+i)
  }
  return result
}
