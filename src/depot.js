// Commands run on disposable snapshots. Only the revision-checked replay is saved.
const insurable=o=>['gun','head','body'].includes(def(o).kind);
const premium=o=>ceil(def(o).value*.145/10)*10;
const planOf=load=>load.map(o=>({pid:o.pid,key:o.key,n:o.n,cfg:o.mods?configOf(o):null}));
const kitOf=d=>d.stock.filter(o=>d.kit.includes(o.pid));
function carryPlan(load){
  const worn=load.filter(o=>['gun','head','body','plate'].includes(def(o).kind));
  const i=primaryGun(),sample=(key,n=1,mods)=>({key,n,hp:catalog[key].max,rounds:guns[catalog[key].gun]?.mag,mods});
  const kit=[sample('w'+i,1,Object.fromEntries(Object.entries(bench.read(i)).map(([k,m])=>[k,sample(m)]))),sample('w14',1,{}),
    sample(caliber(i),weaponSpec[i].reserve),sample('wrap',2),sample('aid'),sample('drink')];
  if(caliber(i)!=='light')kit.push(sample('light',24));
  for(const k of ['h1','v1'])if(!worn.some(o=>def(o).kind===catalog[k].kind))kit.push(sample(k));
  const kg=[...kit,...load].reduce((a,o)=>a+itemCost(o),0);
  return {kg,kit,error:new Set(worn.map(o=>def(o).kind)).size<worn.length?'同一部位已有装备，请先卸下':load.length-worn.length>13?'自备物资最多 13 叠':kg>40.00001?'超出 40 kg，请减重 '+(kg-40).toFixed(2)+' kg':''}
}
function listing(d,k){
  const v=catalog[k];
  if(!Object.hasOwn(catalog,k)||v.kind==='trade'||k==='w14')throw Error('仅限带出或借用，暂不可买');
  const rare=v.grade===3||['w9','w11','w13'].includes(k);
  const cost=({x4:800,rifle:6,aid:300})[k]||ceil(v.value*(rare?1.18+.025*((d.epoch+k.charCodeAt(1))%5):1.13));
  return {cost,left:rare?2-(d.sold[k]||0):Infinity}
}
function cashOut(o){
  if(o.mods)return floor(def(o).value*.63)+Object.values(o.mods).reduce((v,m)=>v+cashOut(m),0)+o.rounds*floor(catalog[caliber(def(o).gun)].value*.6);
  if(o.key==='file')return (o.sealed?270:3000)*o.n;
  return def(o).max?floor(itemCost(o,'value')*.6):floor(def(o).value*.6)*o.n
}
function mint(k,n){
  const v=catalog[k],o={pid:uniqueId(),key:k,n,owner:'old'};
  if(v.max)o.hp=v.max;
  if(v.kind==='gun')Object.assign(o,{rounds:0,chamber:false,style:guns[v.gun].scope?1:0,light:true,rapid:false,mods:{}});
  return o
}
const dealNames={buy:'购买',sell:'出售',trash:'永久丢弃',equip:'调整出战',lock:'保护锁',star:'收藏',claim:'接收入库',move:'移位 / 合堆',
 split:'拆分',fit:'安装',remove:'拆除',load:'装弹',unload:'退弹',repair:'维修',policy:'单局保险',expand:'扩仓',safe:'扩安全箱',sort:'整理',
 replenish:'自动补给',save:'保存整备',delete:'清空预设',fill:'补齐并穿戴',basic:'改用免费包',blueprint:'工坊配置补齐',supply:'港区补给组',coat:'港务黄涂装',operator:'更换干员'};
function applyDeal(d,c){
  const {op,pid,key,n=1,slot}=c,lines=[],before=d.coins,count=d.stock.length;
  const label=dealNames[op],assert=(ok,msg='物品或数量已失效')=>{if(!ok)throw Error(msg)};
  const find=id=>d.stock.find(o=>o.pid===id);
  const equipped=o=>d.kit.includes(o.pid);
  function usable(o,allowKit=false){
    assert(o&&o.owner==='old');assert(!o.locked,'已锁定，请先解锁');
    assert(allowKit||!equipped(o),'已装备，请先放回');return o
  }
  const remove=(o,bag=d.stock)=>{assert(bag.includes(o));bag.splice(bag.indexOf(o),1)};
  function consume(o,q){assert(q>0&&q<=o.n);if(o.n===q)remove(o);else o.n-=q}
  function put(k,q){
    const size=catalog[k].stack;
    for(const o of d.stock)if(o.key===k&&!o.locked&&!equipped(o)&&o.n<size&&q){
      const a=min(q,size-o.n);o.n+=a;q-=a
    }
    while(q){const a=min(size,q);d.stock.push(mint(k,a));q-=a}
  }
  function purchase(k,q){
    assert(Number.isInteger(q)&&q>=1&&q<=999);
    const {cost,left}=listing(d,k);
    assert(left>=q,catalog[k].name+' 缺货，还差 '+(q-left));
    if(isFinite(left))d.sold[k]=(d.sold[k]||0)+q;
    lines.push(catalog[k].name+' ×'+q+' @ '+cost+'　−'+q*cost);d.coins-=cost*q
  }
  function cap(w){
    const id=def(w).gun,extra=w.rounds-derive(id,configOf(w)).mag;
    if(extra>0){put(caliber(id),extra);w.rounds-=extra;lines.push('退回 '+extra+' 发')}
  }
  function fit(w,m){
    assert(w.mods&&compatible(def(w).gun,m.key),'接口或倍率不兼容');
    const k=def(m).slot;
    if(w.mods[k]){lines.push('退回 '+itemLabel(w.mods[k]));d.stock.push(w.mods[k])}
    w.mods[k]=m;cap(w)
  }
  function refit(w,cfg){
    for(const [k,m] of Object.entries(cfg))if(w.mods[k]?.key!==m){
      const part=d.stock.find(o=>o.key===m&&!o.locked&&!equipped(o)&&!used.has(o.pid));
      if(part){remove(part);lines.push('复用 '+itemLabel(part))}
      else purchase(m,1);
      fit(w,part||mint(m,1))
    }
  }
  const used=new Set(),o=find(pid),v=o&&def(o);
  let units=n;
  assert(Number.isInteger(n)&&n>0&&n<=999);
  if(o)lines.push(itemLabel(o));
  switch(op){
    case 'supply':
      assert(career.rank(d.book)>=2,'需港务商人 Lv.2');
      for(const k of ['aid','repair','v5']){purchase(k,1);put(k,1)}
      units=3;break;
    case 'coat':
      assert(career.rank(d.book)>=3&&!d.book.claims.shop,'需港务商人 Lv.3 且未拥有');
      d.book.claims.shop=true;lines.push('港务黄 · 永久授权 · 档案军械页装备　−1200');d.coins-=1200;break;
    case 'operator':assert(Number.isInteger(c.id)&&c.id>=0&&c.id<8);d.operator=c.id;break;
    case 'basic':d.kit=[];d.insured=[];break;
    case 'equip':
      usable(o,true);
      if(equipped(o)){d.kit=d.kit.filter(x=>x!==pid);d.insured=d.insured.filter(x=>x!==pid)}
      else d.kit.push(pid);
      break;
    case 'lock':assert(o&&!equipped(o),'请先解除出战');o.locked=!o.locked;break;
    case 'star':assert(o);o.favorite=!o.favorite;break;
    case 'sort':d.stock.sort((a,b)=>!!b.favorite-!!a.favorite||def(b).grade-def(a).grade||b.key.localeCompare(a.key));break;
    case 'claim':{
      const a=d.inbox.find(x=>x.pid===pid);assert(a);remove(a,d.inbox);d.stock.push(a);break
    }
    case 'sell':case 'trash':{
      const ids=c.ids||[pid];assert(ids.length&&new Set(ids).size===ids.length);
      lines.length=units=0;
      for(const id of ids){
        const a=usable(find(id)||d.inbox.find(x=>x.pid===id));
        const q=c.ids?a.n:n;assert(q<=a.n);
        units+=q;lines.push(itemLabel({...a,n:q}));
        if(a.mods&&c.keep){
          d.stock.push(...Object.values(a.mods));a.mods={};
          put(caliber(def(a).gun),a.rounds);a.rounds=0;lines.push('退回附件和余弹')
        }else if(a.mods)lines.push('含全部附件和余弹');
        const gain=op==='sell'?cashOut({...a,n:q}):0;
        d.coins+=gain;lines.push('到账 +'+gain);
        if(a.n===q)remove(a,find(id)?d.stock:d.inbox);else a.n-=q
      }break
    }
    case 'move':{
      usable(o);
      const a=usable(find(c.to));assert(a!==o);
      if(combineItems(a,o)&&a.n<def(a).stack){
        const q=min(o.n,def(a).stack-a.n);a.n+=q;consume(o,q)
      }else{const i=d.stock.indexOf(o),j=d.stock.indexOf(a);d.stock[i]=a;d.stock[j]=o}
      break
    }
    case 'split':usable(o);assert(n<o.n,'至少保留 1 件');o.n-=n;d.stock.push({...o,n,pid:uniqueId()});break;
    case 'fit':{
      const w=usable(find(c.to),true);usable(o,true);
      let m=o;
      if(o.mods){assert(o!==w&&(m=o.mods[slot]));delete o.mods[slot];cap(o)}
      else{usable(o);remove(o)}
      fit(w,m);break
    }
    case 'remove':usable(o,true);assert(o.mods?.[slot]);d.stock.push(o.mods[slot]);delete o.mods[slot];cap(o);break;
    case 'unload':usable(o,true);assert(o.mods&&o.rounds);put(caliber(v.gun),o.rounds);o.rounds=0;break;
    case 'load':{
      usable(o,true);assert(o.mods);
      const end=min(derive(v.gun,configOf(o)).mag,o.rounds+n),start=o.rounds;
      for(const a of d.stock.slice())if(a.key===caliber(v.gun)&&!a.locked&&!equipped(a)&&o.rounds<end){
        const q=min(a.n,end-o.rounds);consume(a,q);o.rounds+=q
      }
      assert(o.rounds>start,'弹匣已满或缺少闲置弹药');lines.push('实际装填 '+(o.rounds-start));break
    }
    case 'repair':{
      usable(o,true);assert(v.max&&v.kind!=='plate'&&o.hp<v.max,'已满耐久或不可维修');
      const cost=ceil(v.value*(v.max-o.hp)/v.max*.75);
      lines.push('恢复 '+(v.max-o.hp)+' → '+v.max);o.hp=v.max;d.coins-=cost;
      lines.push('修后估值 '+itemCost(o,'value'));break
    }
    case 'policy':
      usable(o,true);assert(equipped(o)&&insurable(o),'仅限出战枪身与头盔、防弹衣');
      if(d.insured.includes(pid)){d.insured=d.insured.filter(x=>x!==pid);lines.push('解除单局保险')}
      else{
        d.insured.push(pid);lines.push('正式入场扣 '+premium(o)+' · 死亡或超时，下次回基地返还原编号空枪身或剩余耐久防具。附件、弹药、主动丢下、放弃及中断不赔。')
      }break;
    case 'expand':assert(d.capacity<120);d.coins-=d.capacity===60?3800:7500;d.capacity+=30;lines.push('仓库扩至 '+d.capacity+' 格');break;
    case 'safe':assert(d.safeSize===2);d.coins-=8800;d.safeSize++;lines.push('安全箱扩至 3 格');break;
    case 'buy':{
      const list=c.list||[[key,n]];assert(list.length>0&&list.length<=60);
      units=0;for(const [k,q] of list){purchase(k,q);put(k,q);units+=q}break
    }
    case 'blueprint':usable(o,true);assert(o.mods);refit(o,bench.read(v.gun));break;
    case 'replenish':{
      const old=d.kit.slice();
      d.kit=c.ids.map(id=>usable(find(id),true).pid);
      d.insured=d.insured.filter(id=>d.kit.includes(id));
      const w=kitOf(d).find(o=>o.mods),id=w?def(w).gun:primaryGun(),ammo=caliber(id);
      function take(k,n){
        let missing=n;
        for(const item of d.stock.slice()){
          if(!missing)break;
          if(item.key!==k||item.locked||item.favorite||equipped(item)||old.includes(item.pid))continue;
          const amount=min(missing,item.n);consume(item,amount);missing-=amount
        }
        if(missing<n)lines.push('从仓库调入 '+catalog[k].name+' ×'+(n-missing));
        if(missing)purchase(k,missing)
      }
      function topup(k,goal){
        const slots=kitOf(d).filter(o=>o.key===k),size=catalog[k].stack;
        let n=goal-slots.reduce((sum,v)=>sum+v.n,0);if(n<=0)return;
        take(k,n);
        for(const item of slots){const q=min(n,size-item.n);item.n+=q;n-=q}
        while(n>0){
          const item=mint(k,min(n,size));n-=item.n;
          d.stock.push(item);d.kit.push(item.pid)
        }
      }
      if(w){
        const load=derive(id,configOf(w)).mag-w.rounds;
        if(load>0){take(ammo,load);w.rounds+=load;lines.push('装入弹匣 '+load+' 发')}
      }
      topup(ammo,min(weaponSpec[id].reserve,ceil(guns[id].mag*1.5)));
      topup('aid',1);topup('wrap',2);break
    }
    case 'save':case 'delete':assert([0,1,2].includes(slot));d.plans[slot]=op==='delete'?null:planOf(c.ids?c.ids.map(id=>usable(find(id),true)):kitOf(d));lines.push(label+' #'+(slot+1));break;
    case 'fill':{
      const plan=slot===3?d.recent:d.plans[slot];assert(plan?.length,'空预设');
      d.kit=[];d.insured=[];
      for(const t of plan){
        const exact=find(t.pid);
        assert(!exact?.locked,catalog[t.key].name+' 已锁定，请解锁或重选');
        const matches=d.stock.filter(a=>a.key===t.key&&!a.locked&&!used.has(a.pid));
        let a=matches.includes(exact)?exact:matches.find(x=>!x.mods||Object.entries(t.cfg).every(([s,k])=>x.mods[s]?.key===k))||matches[0];
        if(!a){purchase(t.key,t.n);a=mint(t.key,t.n);d.stock.push(a)}
        else{
          lines.push('复用 '+itemLabel(a));
          for(const x of matches)if(a.n<t.n&&x!==a){const q=min(t.n-a.n,x.n);a.n+=q;consume(x,q)}
          if(a.n<t.n){purchase(t.key,t.n-a.n);a.n=t.n}
          if(a.n>t.n){d.stock.push({...a,n:a.n-t.n,pid:uniqueId()});a.n=t.n}
        }
        used.add(a.pid);d.kit.push(a.pid)
      }
      plan.forEach((t,i)=>{
        if(!t.cfg)return;
        const w=find(d.kit[i]);
        for(const [k,v] of Object.entries(w.mods))if(!t.cfg[k]){
          delete w.mods[k];d.stock.push(v);lines.push('退回 '+itemLabel(v))
        }
        refit(w,t.cfg);cap(w)
      });
      lines.push('仅补缺件，余弹保持实数。可取消后手动选替代品。保险需重选。');break
    }
    default:throw Error('未知操作')
  }
  const carry=carryPlan(kitOf(d));
  if(['replenish','fill','fit','load','blueprint'].includes(op)||op==='equip'&&equipped(o))assert(!carry.error,carry.error);
  assert(d.coins>=0,'余额不足，还差 '+(-d.coins)+' 币');
  assert(d.stock.length<=d.capacity,'仓库还缺 '+(d.stock.length-d.capacity)+' 格');
  const delta=d.coins-before;
  if(delta||op==='policy'||op==='trash')manifest.log(d,label+' '+lines.slice(0,2).join(' ').slice(0,75),units,delta);
  manifest.check(d);
  return {label,delta,lines,coins:d.coins,space:d.stock.length-count,kg:carry.kg}
}
function quoteDeal(command){
  const c=structuredClone(command),d=structuredClone(manifest.data);
  return {c,rev:d.rev,epoch:d.epoch,...applyDeal(d,c)}
}
function confirmDeal(q){
  return manifest.update(q.rev,d=>{
    const r=applyDeal(d,q.c);
    if(q.epoch!==d.epoch||r.delta!==q.delta||r.lines.join()!==q.lines.join())throw Error('报价变更，请重新确认');
    return d
  })
}
