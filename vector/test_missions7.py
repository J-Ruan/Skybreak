"""Fixed draws. Movement for the first chapter is covered by test_story7.
Here position fixtures isolate interaction distance, gated states and objective transitions."""
from test_bundle import bundle,root
from sys import argv
with bundle() as t:
 js=t.evaluate
 js("""async()=>{
   requestAnimationFrame=()=>{};build();live=true;await manifest.refresh();
   pref.tactical=true;
   window.ensure=(ok,tag)=>{if(!ok)throw Error(tag+' / '+s.msg+' / '+manifest.status())};
   window.near7=q=>{p.pos.copy(q.pos);p.pos.y=q.floor;p.eye.copy(p.pos);p.eye.y+=1.72;p.ground=true;p.shot=false;p.swap=0};
   window.use7=q=>{near7(q);input.use=true;for(let i=0;i<123;i++)missions.interact(.01);input.use=false};
   window.depart7=async(n,seed=0)=>{
     if(!manifest.held)ensure(await manifest.acquire(),'lease');
     const r={id:uniqueId(),load:[],seed,contract:n>=2&&n<=4?n-2:0};
     resetGame(n===6?'classic':'raid',r);proceed();
     if(n===6){s.registered=true;ensure(manifest.enter(s.run),'active')}
     else ensure(manifest.begin([],r.id),'flight');
     ensure(s.run.chapter===n,'track '+n)
   };
   window.end7=(win=true)=>{
     if(s.raid){s.raid.holding=s.raid.pads[0];settleRaid(win?'撤离成功':'阵亡')}
     else ensure(sortie.finish(win?'胜利':'战败'),'classic');
     const r=manifest.data.book.reports[0];
     ensure(!manifest.data.flight&&r.id===s.run.id,'receipt');
     home();return r
   };
 }""")
 print(js("""async()=>{
   const results=[];
   for(let seed=0;seed<10;seed++){
     for(let n=1;n<6;n++){
       manifest.data.book.track=n;
       resetGame('raid',{id:uniqueId(),load:[],seed,contract:n>=2&&n<=4?n-2:0});
       const nav=groundAI.graph(.48),start=nav.nearest(p.pos,p.pos.y,6,true);
       const goals=[...s.mission.objects,s.raid.pads[0]];
       if(n===1)goals.push(...s.mission.hidden.slice(0,2));
       if(n===3||n===4)goals.push(s.raid.goal);
       for(const q of goals){
         const end=nav.nearest(q.pos,q.floor??q.pos.y,4,true);
         ensure(end&&nav.search(start,end).length&&range(end,q.pos)<3.2,'nav '+seed+' '+n+' '+q.name)
       }
     }
     results.push([seed,drop,s.raid.pads[0].name])
   }
   manifest.data.book.track=0;
   return results
 }"""),flush=True)
 for n in range(1,7):
  js("""async n=>{
   await manifest.update(manifest.data.rev,d=>{d.book.track=n;return d});
   await depart7(n);
   const m=s.mission;
   missions.draw();
   if(n===1){use7(m.objects[0]);ensure(m.stage===1,'black');G.bag[G.bag.findIndex(o=>o?.evidence)]=null}
   if(n===2){use7(m.objects[0]);missions.tick(6);ensure(m.download===6,'half')}
   if(n===3){use7(m.objects[1]);ensure(m.stage===0,'order')}
   if(n===4){stow(Object.assign(taskItem('chip'),{run:'stale',proof:4}));s.run.commander=true}
   if(n===5){
     use7(m.cart);const guard=postGuard(p.pos,'r');guard.pos.copy(p.eye);
     for(let j=0;j<40&&!m.failed;j++){guard.pos.copy(m.cart.pos);guard.pos.y+=.3;missions.tick(1.71)}
     ensure(m.failed&&m.hp===0,'cart must be destructible')
   }
   if(n===6){use7(m.objects[0]);ensure(m.passed,'radio')}
   const r=end7(n!==2&&n!==6);
   ensure(!r.storyDone&&r.failure&&manifest.data.book.story===n-1,'negative chapter '+n)
  }""",n)
  if n==1 and '--capture' in argv:
   js("dossier.open(6);dossier.action('d7:detail:1')")
   t.screenshot(path=str(root/'phase7'/'retry.jpg'),quality=93)
   js("home()")
  print(js("""async n=>{
   await depart7(n,7+n);
   const m=s.mission;
   if(n===1)use7(m.objects[0]);
   if(n===2){
     use7(m.objects[0]);ensure(m.active&&m.download===0,'download reset');
     missions.tick(4);p.pos.y-=4;missions.tick(13);ensure(m.download===4,'must pause');near7(m.objects[0]);missions.tick(8)
   }
   if(n===3){use7(m.objects[0]);use7(m.objects[1]);ensure(m.stage===2,'signal');stow(siteBy('Z3').items.find(o=>o.proof===3))}
   if(n===4){strike(s.raid.elite,400,false);const b=sites.find(v=>v.items?.some(o=>o.proof===4));ensure(b,'drop');stow(b.items.find(o=>o.proof===4))}
   if(n===5){
     clearObjects();use7(m.cart);ensure(m.active,'depart');
     p.pos.x+=12;missions.tick(.1);ensure(m.wait,'wait');
     let last=0;
     for(let j=0;j<4200&&!m.passed;j++){
       near7(m.cart);missions.tick(.01);
       if(last!==m.stop){last=m.stop;if(last<3){ensure(enemies.length,'attack');clearObjects()}}
     }
     ensure(m.passed&&m.stop===3,'delivery '+m.stop+' '+JSON.stringify([m.cart.pos,m.nodes[0]]))
   }
   if(n===6){use7(m.objects[0]);s.wave=5;clearObjects();spawn('x');const e=enemies.find(o=>o.type===3);ensure(e,'boss');strike(e,100000,false)}
   let r=end7();ensure(r.storyDone&&manifest.data.book.story===n,'chapter '+n);
   return ['PASS fail/retry',n,r.changes,manifest.data.book.xp]
  }""",n),flush=True)
 print(js("""async()=>{
  for(let i=0;i<3;i++){
    await depart7(0);
    const m=s.mission,[key,gate,a,b,c,lab]=m.hidden;
    use7(gate);ensure(!m.vault,'locked');use7(key);use7(gate);
    ensure(m.vault&&m.vaultDoor.off&&!G.bag.some(o=>o?.evidence==='key'),'consume');
    use7(a);ensure(m.found.filter(x=>x==='doc1').length===1,'distinct');
    if(i===2){use7(b);use7(c);ensure(m.labDoor.off,'access');use7(lab);ensure(m.lab,'record')}
    else ensure(!m.labDoor.off,'deny');
    missions.draw();
    const r=end7(i!==0);ensure(manifest.data.book.secret.docs.length===[0,1,3][i],'docs '+JSON.stringify(r.secret))
  }
  ensure(career.prizes(manifest.data.book).some(a=>a.id==='a-deep'),'badge');
  return ['PASS secret',manifest.data.book.secret]
 }"""))
