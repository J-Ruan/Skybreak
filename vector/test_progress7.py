"""Rules, event ownership, real mode finalizers and combat invariants, offline."""
from test_bundle import bundle
with bundle() as t:
 js=t.evaluate
 print(js("""async()=>{
  await manifest.refresh();
  window.ok7=(ok,label)=>{if(!ok)throw Error(label+' '+manifest.status())};
  window.model7=()=>structuredClone(manifest.data);
  window.fact7=(d,opts={})=>({id:uniqueId(),mode:'raid',operator:0,day:d.book.daily.key,result:'撤离成功',shots:5,hits:4,success:true,
    kills:4,heads:2,damage:450,streak:3,far:8,hurt:0,assists:0,deaths:0,points:30,waves:0,chapter:0,used:0,haul:0,boxes:['A','B','C'],
    guns:{scar:{shots:5,kills:4,damage:450}},route:[],time:Date.now(),duration:82,...opts});
  const d=model7(),b=d.book,r=fact7(d);
  ok7(!career.prizes(b).length,'empty');
  career.apply(d,r);ok7(r.xp===164&&b.arms.scar.xp===33&&b.crew[0].xp===40,'ledger');
  const untouched=JSON.stringify(b);career.apply(d,fact7(d,{practice:true}));ok7(untouched===JSON.stringify(b),'practice');
  career.apply(d,fact7(d,{result:'放弃',success:false,excluded:true}));ok7(!b.chain&&b.xp===164,'reset');
  for(let i=0;i<15;i++){
    const key=career.weapons[i],x=fact7(d,{operator:i%8,guns:{[key]:{shots:24,kills:24,damage:3200}},shots:24,kills:24,damage:3200,heads:7,streak:8,boxes:['a','b','c','d','e','f','g'],haul:3,contract:true,used:1,challenge:true,secret:{vault:true,docs:[1,2,3],lab:true},chapter:i+1,storyDone:i<6});
    career.apply(d,x);
    ok7(x.xp===350&&x.guns[key].xp===(i<14?80:0)&&x.agentXP===45,'cap '+key)
  }
  ok7(b.awards.sprint&&b.awards.arms===14&&b.awards.crew===8&&career.rank(b)===3,'coverage');
  for(const result of ['胜利','胜利','胜利','平局','战败']){
    career.apply(d,fact7(d,{mode:'team',result,score:[5,5],success:result==='胜利',assists:5,boxes:[]}))
  }
  ok7(b.rating===60&&b.ranked.loss===1&&b.ranked.draw===1,'rank');
  for(let i=0;i<175;i++)career.apply(d,fact7(d,{mode:'classic',difficulty:i%3,tactical:i%2===0,result:'胜利',waves:5,boxes:[]}));
  ok7(career.level(b.xp)===30&&career.gunLevel(b,3)===10&&Object.keys(b.best).length===8,'level');
  ok7(career.prizes(b).filter(a=>a.id.startsWith('a-')).length===18,'achievements '+JSON.stringify(b.awards));
  career.claim(d,'all');ok7(!career.prizes(b).length,'claim');manifest.check(d);
  return ['PASS 164/33 XP, 350 cap, 14 + K9, 8 crew, 18 feats, all ranks',b.xp,b.ranked]
 }"""),flush=True)
 print(js("""()=>{
   const d=model7(),b=d.book,seen=new Set(),now=+new Date(2028,0,31,23,59);
   b.daily=career.daily(career.day(now));
   for(let i=0;i<40;i++){
     const day=career.daily(career.day(now+i*86400000));
     b.daily=day;
     for(const mode of ['classic','raid','team']){
       const a=fact7(d,{mode,waves:4,tactical:true,difficulty:0,assists:4,score:[4,0],boxes:['A','B','C','D','E'],haul:2,used:1,damage:3600,guns:{[day.gun]:{shots:12,kills:12,damage:3600}}});
       career.apply(d,a)
     }
     for(const o of day.items){seen.add(o.id);ok7(o.n===career.tasks[o.id][2],'daily '+o.id)}
     if(!i){
       const old=d.coins,x=b.xp;
       ok7(career.rollDay(b,now+120000)&&b.previous[0].key===20280131,'month');
       ok7(!career.rollDay(b,now-300000),'rollback');
       career.claim(d,'all');ok7(d.coins===old+100&&b.xp===x+150,'yesterday');
       ok7(!career.prizes(b).length,'claimed')
     }
   }
   ok7(seen.size===8,'daily pool');
   const original=Date.now;
   try{
     b.daily=career.daily(20280131);b.previous=[];b.daily.items[0]={id:1,n:0};
     const r=fact7(d);Date.now=()=>now+80000;career.apply(d,r);
     ok7(b.daily.key===20280201&&b.previous[0].items[0].n===1,'midnight');
     career.rollDay(b,now+8*86400000);ok7(!b.previous.length,'expire')
   }finally{Date.now=original}
   return ['PASS all daily templates, midnight, yesterday, clock rollback, skip days',[...seen]]
 }"""),flush=True)
 print(js("""async()=>{
   requestAnimationFrame=()=>{};build();live=true;
   const run=()=>{
     setTestSeed(54);resetGame('team');proceed();
     const t=s.team,[me,ally,,,,enemy,other]=t.players;
     for(const u of t.players)u.shield=0;
     const q={mode:7};sortie.fire(q);p.mode=3;
     teamHit(ally.actor,attackOf(me),20,'胸部',q);ok7(!s.run.hits,'team');
     teamHit(enemy.actor,attackOf(me),20,'胸部',q);
     teamHit(enemy.actor,attackOf(me),20,'胸部',q);
     teamHit(enemy.actor,attackOf(ally),500,'胸部');
     teamHit(other.actor,attackOf(me),500,'头部',q);
     teamHit(other.actor,attackOf(me),500,'头部',q);
     teamHit(me.actor,attackOf(t.players[7]),500,'胸部');
     ok7(s.run.hits===1&&s.run.kills===1&&s.run.guns.aa12.kills===1&&s.run.damage<=140&&me.assists===1&&me.dead,'pellets '+JSON.stringify(s.run));
     const a=[me.wait,s.run.damage,derive(3,{sight:'x4'}),armorDamage({head:null,body:null,plate:null},150,'胸部')];
     resetGame('classic');proceed();input.forward=true;steps(16);
     const w={mode:3};sortie.fire(w);p.mode=5;
     const targets=enemies.slice(0,2);
     for(const e of targets)strike(e,900,false,false,[[w,900,false]]);
     ok7(s.run.hits===1&&s.run.guns.scar.kills===2,'penetrate');
     return JSON.stringify([a,p.pos,s.run.damage,spreadFor(derive(3,{}))])
   };
   const low=run(),b=manifest.data.book;
   b.xp=career.threshold(30);b.rating=500;b.story=6;b.crew.forEach(v=>v.xp=600);b.arms.scar.xp=900;
   b.gear.paint.scar=1;b.gear.plate=[3];b.gear.mark=[0];b.gear.pose=[0];b.gear.voice=[0];
   const top=run();ok7(top===low,'power '+top.slice(-120)+' / '+low.slice(-120));
   const g=rig.customize(3,{});ok7(g.skin==='port1'&&g.plate&&g.badges.size===1,'paint');
   rig.carryModel(3,{sight:'dot'});home();
   for(const op of ['supply','coat'])await confirmDeal(quoteDeal({op}));
   ok7(manifest.data.stock.length===3&&manifest.data.book.claims.shop,'permanent');
   let twice=false;try{quoteDeal({op:'coat'});twice=true}catch{}ok7(!twice,'double buy');
   return ['PASS same build movement, spread, damage, armor and respawn, assists, pellets, lethal shot and simultaneous death, shop',manifest.data.coins]
 }"""),flush=True)
 print(js("""async()=>{
   const all=[];
   for(const mode of ['classic','classic','team','team','team']){
     await start(mode);ok7(s.registered,mode);
     if(s.team){s.team.score=[[2,0],[1,1],[0,1]][all.length-2];endTeam()}
     else{pref.tactical=!pref.tactical;s.wave=5;finish(!all.length)}
     const r=manifest.data.book.reports[0];ok7(r.id===s.run.id&&!r.shots,'zero');
     all.push([r.mode,r.result,r.xp,r.ratingChange]);home()
   }
   ok7(all.map(o=>o[1]).join()==='胜利,战败,胜利,平局,战败','modes');
   return ['PASS zero shot mode finalizers',all]
 }"""))
