// One independent approach per container. Only setup is positioned, then
// walk/contact, HUD targeting, F and the return all use normal rules.
([seed,n,reverse])=>{
 const m=fresh5('royale',{seed,n}),w=m.world,nav=w.nav,u=m.me;
 const snap=q=>[q.id,q.pos.toArray(),q.kind,q.items.map(o=>[o.key,o.n,o.rounds??o.hp,o.mods?configOf(o):null])];
 const sites=m.sites.slice();
 const sorted=()=>m.sites.map(snap).sort((a,b)=>a[0].localeCompare(b[0]));
 const before=sorted();
 if(reverse){
   m.sites.reverse();sites.reverse();pref.quality='high';bag9(m);closeModal();state='play';pref.quality='low';
 }
 const initial={stable:JSON.stringify(before)===JSON.stringify(sorted()),flight:m.flight.map(q=>q.toArray()),weather:[s.climate.rain,s.climate.night],land:m.players.slice(1).map(a=>a.land?.toArray())};
 let c={x:0,z:0,r:455};initial.zones=cycles9.map((_,i)=>c=m.zone(c,i));
 if(reverse)return {initial,before};
 const proof=[];
 const base=structuredClone({slots:G.slots,bag:G.bag});
 keep4(m,[u,m.players[1]]);u.air=0;
 // Freeze unrelated actors and the match clock. Only world picking and
 // locomotion are under test here. Leave doors, visibility and hulls intact.
 function frame(){
   walk(.01);u.actor.pos.copy(p.pos).lerp(p.eye,.70);m.check=0;m.rules(.01);m.held=!!input.use
 }
 const valid=(v,r=.4)=>!nearby(v).some(b=>!b.off&&b.lo<v.y+1.9&&b.h>v.y+.002&&overlaps(b,v,r));
 for(const q of sites){
   Object.assign(G,structuredClone(base),{active:'side'});refreshGear();
   const r=w.rooms[q.room],at=q.pos,up=q.level===2;
   const path=[];
   if(r){
     for(const z of up?[17,15,7,3]:[-9,-5,-2.4])path.push(point9(r.x+(up?5:0),r.z+z));
   }else{
     for(const d of [6,4,3])for(let j=0;j<8&&!path.length;j++){
       const a=at.clone().add(point9(d*cos(PI*j/4),d*sin(PI*j/4)));
       if(valid(a)&&Array.from({length:12},(_,i)=>valid(a.clone().lerp(at,i/12),.45)).every(Boolean))path.push(a,at.clone().lerp(a,1.43/d))
     }
   }
   const meta={id:q.id,clear:valid(at,.6),base:floorHeight(at,.4,at.y),path:path.map(v=>[v.x,v.z])};
   if(!path[0]){proof.push(meta);continue}
   meta.start=valid(path[0]);place4(u,path[0]);p.ground=true;p.vel.set(0,0,0);resetInput();
   const go=v=>{
    for(let j=0;j<290&&range(p.pos,v)>.2;j++){walk5(v);frame()}
    resetInput()
   };
   path.slice(1).forEach(go);
   meta.arrival=p.pos.toArray();meta.sight=lineOfFire(u.actor.pos,at.clone().add(new V(0,.64,0)));
   p.yaw=atan2(at.x-p.pos.x,p.pos.z-at.z);
   frame();meta.focus=m.near?.id;
   input.use=true;frame();input.use=false;frame();meta.f=q.state??0;meta.kg=G.kg;
   path.slice(0,-1).reverse().forEach(go);meta.back=p.pos.distanceTo(path[0])<.6;
   proof.push(meta)
 }
 return {initial,before,proof}
}
