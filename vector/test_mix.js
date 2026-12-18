()=>{
  let seed=9,pass=0,reject=0;
  const rand=n=>(seed=Math.imul(seed,1664525)+1013904223>>>0)%n;
  const d=structuredClone(manifest.data),types={};
  for(let i=0;i<9;i++)d.stock.push(mint(['v2','w2','quick','h2','rifle','x4','plate','aid','w3'][i],1));
  d.coins=900000;
  function invariant(a){
    manifest.check(a);
    if(a.stock.some(o=>o.owner!=='old'))throw Error('source');
    return a.coins+a.stock.reduce((v,o)=>v+cashOut(o),0)
  }
  let prior=invariant(d);
  for(let i=0;i<1500;i++){
    const type=['buy','move','split','load','unload','sell','fit','remove','repair','equip','lock','star','sort','policy','buy'][rand(15)];
    const pick=list=>list[rand(list.length)];
    const guns=d.stock.filter(o=>o.mods),w=pick(guns);
    const o=type==='fit'?pick(d.stock.filter(o=>def(o).kind==='mod')):['load','unload','remove','policy'].includes(type)?w:pick(d.stock);
    if(type==='repair'&&o&&def(o).max){o.hp=floor(o.hp*.8);prior=invariant(d)}
    const cmd={op:type,pid:o?.pid,to:type==='fit'?w?.pid:pick(d.stock)?.pid,slot:Object.keys(w?.mods||{})[0],n:type==='split'?1:1,
      key:pick(['x4','rifle','aid','w3','wrap','brake','v2','h1','dot'])};
    if(type==='buy'&&cmd.key==='rifle')cmd.n=120;
    const next=structuredClone(d),snap=JSON.stringify(d);
    let r;
    try{r=applyDeal(next,cmd)}catch{reject++;if(JSON.stringify(d)!==snap)throw Error('rollback');continue}
    const value=invariant(next);
    if(value>prior||next.coins!==d.coins+r.delta)throw Error(JSON.stringify([cmd,r,prior,value]));
    prior=value;pass++;types[type]=(types[type]||0)+1;Object.assign(d,next)
  }
  if(pass<400||!reject||!types.fit||!types.split||!types.repair)throw Error(JSON.stringify(types));
  return {pass,reject,types}
}
