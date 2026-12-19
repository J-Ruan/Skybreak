// Presentation state uses the simulation clock. Never retain a live attacker's position.
function clearFeedback(){
  s.bearings=[];s.warning=null;s.confirmation=null;s.marker=0;s.penTime=0;
  s.lastDischarge=null;p.pain=0
}
function incoming(source,category){
  if(p.hp<=0){clearFeedback();return}
  const dx=source?.x-p.pos.x,dz=p.pos.z-source?.z;
  if(!(hypot(dx,dz)>.001)){
    s.bearings.length=0;
    s.warning={category,until:s.time+.66};return
  }
  const angle=atan2(dx,dz);
  s.bearings=s.bearings.filter(q=>q.until>s.time&&cos(angle-q.angle)<.94);
  s.bearings.push({angle,until:s.time+.58})
}
function drawIncoming(a,c,b,text){
  if(p.hp<=0||s.match?.me.dead||s.team?.me.dead)return;
  for(const q of s.bearings){
    const left=q.until-s.time;
    if(left<=0)continue;
    a.save();a.translate(c,b);a.rotate(q.angle-p.yaw);
    a.globalAlpha=clamp(left*3);
    a.beginPath();a.arc(0,0,101,-PI/2-.32,-PI/2+.32);
    a.lineWidth=10;a.strokeStyle='#320d16a6';a.stroke();
    a.lineWidth=6;a.strokeStyle='#ff432d';a.stroke();
    a.beginPath();a.moveTo(-7,-100);a.lineTo(0,-110);a.lineTo(7,-100);
    a.fillStyle='#ffebce';a.fill();a.restore()
  }
  if(s.warning?.until>s.time)text(s.warning.category+'  ·  受伤',c,b+125,16,'#ffac83','center',true,true)
}
