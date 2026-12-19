// Fixed-clock input pilot. Position overrides are only for the separate
// geometry probes. Active runs always board the plane or spawn at deployment.
Object.assign(window,{
  fresh5(mode,opts){
    closeModal();pref.assist=pref.shake=false;pref.mute=true;front.hidden=true;overlay.hidden=false;state='play';
    let n=opts.seed;Math.random=()=>((n=Math.imul(1664525,n)+1013904223>>>0)/4294967296);
    resetGame(mode,{practice:true,weather:0,...opts});
    return s.match
  },
  walk5(v){p.yaw=atan2(v.x-p.pos.x,p.pos.z-v.z);p.pitch=-.12;input.forward=true},
  room5(i,n){
    const m=fresh5('royale',{seed:73,n}),r=m.world.rooms[i],door=m.world.doors[i];
    const out=[],q=m.sites.find(q=>q.room===i&&q.level===1),a=r.entry;
    keep4(m,[m.me,m.players[1]]);m.me.air=0;p.ground=true;place4(m.me,a.clone().add(point9(0,2)));
    function step(k=1){for(let j=0;j<k;j++)m.step(.01)}
    function go(x,z){
      const v=point9(r.x+x,r.z+z);
      for(let j=0;j<480&&range(v,p.pos)>.22;j++){walk5(v);step()}
      resetInput();out.push(p.pos.toArray())
    }
    function press(){input.use=true;step(2);input.use=false;step(2)}
    press();go(0,9);go(0,7.6);press();go(0,-2.2);press();go(0,-9);
    const upper=m.sites.find(q=>q.room===i&&q.level===2);
    if(upper){go(-5,-17);go(-5,-3);go(-5,-17)}
    return {out,gate:door.b.off,main:G.slots.main?.key,taken:q.state,armor:G.slots.body?.key,goal:q.pos,entry:r.entry}
  }
})
