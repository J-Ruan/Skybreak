// Same probes run against the immutable 3.5 HTML and the candidate bundle.
()=>{
  function place(x,y,z){
    p.pos.set(x,y,z);p.vel.set(0,0,0);p.eye.set(x,y+1.72,z)
  }
  pref.tactical=true;pref.advance=true;drop=2;resetGame();clearObjects();
  s.spawn=0;s.queue='rr';s.gap=300;
  const report={};
  place(-42,0,-109);p.reserve[p.mode]=0;input.use=true;
  for(let i=0;i<55;i++)fieldTick(.01);
  report.wallAmmo=p.reserve[p.mode];input.use=false;
  for(const x of [-36,-39]){
    place(x,0,-98);
    const label=typeof captureState==='function'?captureState().text:round(p.pos.distanceTo(s.front.center))<5?'坚守':'进圈';
    for(let i=0;i<210;i++)frontTick(.01);
    report[x]={label,progress:s.front.progress}
  }
  place(0,0,14);spawn('r',new V(-40,-3,-26));const e=enemies[0];
  e.order=true;town.power=town.jam=true;groundThink(e,.01);
  town.lastContact=0;town.sweep=0;
  for(let i=0;i<510;i++){e.age+=.01;s.time+=.01;updateIntel(.01)}
  report.memory=e.ai.memory?.toArray()||null;
  e.pos.set(-40,-2.78,-42);p.energy=100;storm();report.remoteKill=!enemies.includes(e);
  return report
}
