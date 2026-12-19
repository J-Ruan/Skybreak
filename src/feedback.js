// Presentation state uses the simulation clock. Never retain a live attacker's position.
function clearFeedback(){
  s.bearings=[];s.warning=null;s.confirmation=null;s.marker=0;s.penTime=0;
  s.lastDischarge=null;p.pain=0
}
function incoming(source,category,loss=0){
  if(p.hp<=0){clearFeedback();return}
  const dx=source?.x-p.pos.x,dz=p.pos.z-source?.z;
  if(!(hypot(dx,dz)>.001)){
    s.bearings.length=0;
    s.warning={category,loss,until:s.time+.66};return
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
  if(s.warning?.until>s.time){
    const {category,loss}=s.warning;
    const label=loss&&!s.lab?.cleanHUD?category+'受伤  −'+loss:category+'  ·  受伤';
    text(label,c,b+125,16,'#ffac83','center',true,true)
  }
}

// A shot owns its receipts. Nine pellets in one actor make one mark, while a
// second actor behind the first is still counted, even on a later tick.
function acknowledge(shot,target,loss,critical,fatal,armor={},through=false){
  if(!(loss>0||armor.absorbed>0))return;
  const note=shot?.receipt||{targets:new Set(),kills:0};
  if(shot)shot.receipt=note;
  note.targets.add(target);
  note.wound||=loss>0;note.critical||=critical&&loss>0;
  note.plate||=armor.absorbed>0;note.broken||=!!armor.broken;
  note.through||=through;
  if(fatal&&loss>0)note.kills++;
  const prev=s.confirmation;
  if(prev!==note&&prev?.kills&&s.marker>.18&&!note.kills)return;
  if(note!==prev&&note.kills&&prev?.kills&&s.marker)note.streak=1+(prev.streak||1);
  s.confirmation=note;s.crit=note.critical;s.fatal=!!note.kills;
  s.marker=note.kills?.39:note.broken?.33:.21;
  if(note.through)s.penTime=.42
}
function drawReceipt(a,box,text){
  const n=s.confirmation;
  if(!s.marker||!n)return;
  const kill=n.kills,weak=n.critical;
  const color=kill?'#ff5b42':weak?'#ffe177':'#f4ffff';
  const life=s.marker/(kill?.39:n.broken?.33:.21);
  const gap=12+6*life**4,len=kill?15:9;
  a.save();a.globalAlpha=clamp(s.marker*12);
  a.lineJoin='round';a.lineCap='round';
  function outline(col,width){
    a.lineWidth=width+3;a.strokeStyle='#071621cb';a.stroke();
    a.lineWidth=width;a.strokeStyle=col;a.stroke()
  }
  if(n.wound){
    a.save();a.rotate(PI/4);a.beginPath();
    for(let i=0;i<4;i++){
      a.rotate(PI/2);a.moveTo(0,gap);a.lineTo(0,gap+len);
      if(kill){a.moveTo(-4,gap+len);a.lineTo(4,gap+len)}
    }
    outline(color,kill?3.5:2.4);a.restore()
  }
  if(weak){
    a.beginPath();a.moveTo(-6,-25);a.lineTo(0,-31);a.lineTo(6,-25);
    outline('#ffdb66',2.6)
  }
  if(n.plate){
    a.save();a.translate(35,0);a.beginPath();
    for(const sign of [-1,1]){
      const x=sign*(n.broken?3:0);
      a.moveTo(x,-8);a.lineTo(x+sign*7,-6);a.lineTo(x+sign*6,3);a.lineTo(x,9)
    }
    outline(n.broken?'#ffad48':'#6de8ff',2.4);a.restore()
  }
  const count=n.targets.size;
  const label=[kill?(n.streak?'连杀 ×'+n.streak:kill>1?'击杀 ×'+kill:'击杀'):'',n.broken?'破甲':'',
    count>1?'命中 ×'+count:''].filter(Boolean).join('  ');
  if(label)text(label,0,40,15,kill?'#ff8669':'#ffe3a9','center',true,true);
  a.restore()
}
// Project the actual cone at the current vertical FOV, compress only its outer
// range. The side stroke shows remaining automatic recovery, never a new aim.
function sightGap(halfHeight){
  const radius=halfHeight*spreadFor()/Math.tan(camera.fov*PI/360);
  return 4+40*radius/(40+radius)
}
function aimBlend(){const t=clamp((p.aim-.48)/.44);return t*t*(3-2*t)}
