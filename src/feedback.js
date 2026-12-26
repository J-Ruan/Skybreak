// Presentation state uses the simulation clock. Never retain a live attacker's position.
function clearFeedback(){
  crossfire.reset();s.bearings=[];s.warning=null;s.confirmation=null;s.marker=0;s.penTime=0;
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
  const pass=s.nearPass;
  if(pref.flyby&&pass?.until>s.time&&p.pain<.14){
    const t=(pass.until-s.time)/.31;
    a.save();a.translate(c,b);a.rotate(pass.angle);
    a.globalAlpha=clamp(t*2)*(.96-.28*pass.gap);
    const r=118+17*(1-t)**2;
    for(let i=0;i<3;i++){
      const x=i*10-10;
      a.beginPath();a.moveTo(x,-r+5);a.lineTo(x+9,-r-(i===1?19:10));
      a.strokeStyle='#102531bf';a.lineWidth=5;a.stroke();
      a.strokeStyle=i===1?'#fff5cf':'#88e5eb';a.lineWidth=2;a.stroke()
    }
    a.restore()
  }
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
function acknowledge(shot,target,loss,critical,fatal,armor={},through=false,zone='头部'){
  if(!(loss>0||armor.absorbed>0))return;
  const note=shot?.receipt||{targets:new Set(),kills:0};
  if(shot)shot.receipt=note;
  note.targets.add(target);
  note.head||=zone==='头部'&&critical&&loss>0;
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
      if(n.broken){
        a.moveTo(sign*11,-5);a.lineTo(sign*(14+7*(1-life)), -9-6*(1-life));
        a.moveTo(sign*12,3);a.lineTo(sign*(17+5*(1-life)),6)
      }
      const x=sign*(n.broken?3+4*(1-life):0);
      a.moveTo(x,-8);a.lineTo(x+sign*7,-6);a.lineTo(x+sign*6,3);a.lineTo(x,9)
    }
    outline(n.broken?'#ffad48':'#6de8ff',2.4);a.restore()
  }
  const count=n.targets.size;
  const label=[kill?(n.streak?'连杀 ×'+n.streak:kill>1?'击杀 ×'+kill:'击杀'):'',n.broken?'破甲':n.plate&&!n.wound?'护甲吸收':'',weak?(n.head?'头部':'核心'):'',
    count>1?'命中 ×'+count:''].filter(Boolean).join('  ');
  if(label)text(label,0,40,15,kill?'#ff8669':n.plate&&!n.wound&&!n.broken?'#8bf5ff':'#ffe3a9','center',true,true);
  a.restore()
}
// Project the actual cone at the current vertical FOV, compress only its outer
// range. The side stroke shows remaining automatic recovery, never a new aim.
function sightGap(halfHeight){
  const radius=halfHeight*spreadFor()/Math.tan(camera.fov*PI/360);
  return 4+40*radius/(40+radius)
}
function aimBlend(){const t=clamp((p.aim-.48)/.44);return t*t*(3-2*t)}

// The tube is fixed to the optical axis. Only reflections and the exit
// pupil falloff follow the moving shoulder. Hash marks are angular.
function drawGlass(a,c,b,r,iris,text,box,ring){
  a.save();a.translate(c,b);
  const gun=wield(),k=combatMotion(),ink='#0a171bee',lit='#ffa95f';
  const wall=a.createLinearGradient(-r,-r,r,r);
  for(const [t,col] of [[0,'#738384'],[.22,'#263336'],[.57,'#101619'],[.84,'#384343'],[1,'#717774']])wall.addColorStop(t,col);
  ring(0,0,r+8,'#050a0d',24);ring(0,0,r+8,wall,13);
  ring(0,0,r-1,'#121e22',6);ring(0,0,r-4,'#cedfc580',1);
  a.save();
  for(let i=0;i<96;i++){
    const major=i%8===0;
    box(-1,r+4,major?2:1,major?8:4,major?'#a7bcba93':'#8292915e');
    a.rotate(tau/96)
  }
  a.restore();
  a.globalAlpha=iris;
  const dx=clamp(p.turn*.08+p.side*.045,-.16,.16)*k;
  const dy=clamp(p.lift*.08+p.kick*.089,-.12,.12)*k;
  const shade=a.createRadialGradient(dx*r,dy*r,.51*r,0,0,r);
  for(const [t,col] of [[0,'#00192300'],[.58,'#032a3510'],[.81,'#03182333'],[.95,'#00131890'],[1,'#071015ee']])shade.addColorStop(t,col);
  a.beginPath();a.arc(0,0,r,0,tau);a.fillStyle=shade;a.fill();
  for(const sign of [-1,1]){
    const phase=(sign===1?.88:3.96)+dx+.4*dy;
    const glint=a.createLinearGradient(-r,0,r,0);
    glint.addColorStop(0,'#7bd9fc00');glint.addColorStop(.5,'#91d7eb00');
    glint.addColorStop(.5+sign*.32,sign>0?'#fbcc8877':'#a5f1ff89');glint.addColorStop(1,'#7bd9fc00');
    a.beginPath();a.arc(0,0,r-8,phase-.57,phase+.58);
    a.strokeStyle=glint;a.lineWidth=2.8;a.stroke()
  }
  // Project 5 milliradians through the actual, eased vertical FOV.
  let step=b*Math.tan(.005)/Math.tan(camera.fov*PI/360);
  while(step>0&&step<r*.053)step*=2;
  if(!(step>0))step=r*.08;
  for(let k=0;k<4;k++){
    a.save();a.rotate(PI*k/2);
    const length=r*.7;
    box(-1.25,7,2.5,r-13,'#e4f3ed5a');box(-.66,7,1.32,r-13,ink);
    if(k!==2){
      box(-2.1,length,4.2,r*.30-5,ink);box(-1.2,length+1,2.4,9,lit)
    }
    for(let i=1;i*step<length-5;i++){
      const size=i%2?3.5:6;
      box(-size,i*step-.7,size*2,1.4,ink);
      if(!k&&!(i%2)&&gun.power>=4&&r>175){
        box(-2.2*step,step*i-.5,step*4.4,1,'#06171a99');
        for(let j=-2;j<=2;j++)if(j)box(j*step-1,i*step-1,2,2,ink)
      }
    }
    a.restore()
  }
  if(r>110){
    const x=r*.48,y=r*.59;
    box(x-24,y-12,48,24,'#051114bd');
    text(gun.power+'×',x,y,15,'#e8f5ef');
    if(p.breath>.08){
      const remain=clamp(p.stamina/100);
      a.globalAlpha*=p.breath;
      if(!pref.simple&&r>178)text('屏息',0,r-37,14,'#cefff1','center',true,true);
      a.beginPath();a.arc(0,0,r-15,1.27,1.27+.6*remain);
      a.strokeStyle=remain<.24?'#ffad57':'#92f4dd';a.lineWidth=3;a.stroke()
    }
  }
  a.restore()
}

function drawInspection(a,c,b,text,box,mob){
  if(pref.simple||p.interact||s.raid?.lesson||G.med)return;
  const gun=wield(),small=mob||c<460||b<275;
  const left=p.shoulder>0;
  const width=small?212:254;
  const x=small?c-width*.5:left?max(20,c*.051):2*c-width-max(20,c*.051);
  const y=small?b-104:b-62;
  a.save();a.translate(x,y);
  a.globalAlpha=clamp(min(p.inspect,1-p.inspect)*7);
  const panel=a.createLinearGradient(0,0,width,0);
  panel.addColorStop(0,'#05181ff5');panel.addColorStop(1,'#071820cd');
  const lab=s.lab&&!s.lab.cleanHUD&&s.lab.shots;
  const plot=lab&&!small&&b>=320&&s.lab.marks.length>0;
  const h=small?44:plot?228:121;
  a.beginPath();a.roundRect(0,0,width,h,9);a.fillStyle=panel;a.fill();
  a.lineWidth=1;a.strokeStyle='#a3e6e643';a.stroke();
  box(0,11,3,21,'#5cebd5');
  const rpm=dialRPM(gun);
  if(small){
    text(gun.name,14,22,19,'#fff','left');
    text(rpm+' RPM',width-13,22,14,'#7eeadf','right')
  }else{
    text('武器检查',15,20,13,'#7de3d7','left',true);
    text(gun.kind,width-16,20,13,'#dce9e9','right',true);
    text(gun.name,15,53,30,'#fff','left');
    text(rpm+' RPM',width-16,53,16,'#ffc789','right');
    box(15,77,width-30,1,'#b4eaf02b');
    text(lab?'靶场命中  '+s.lab.hits+' / '+s.lab.shots:(parts[gun.cfg.sight]?.name|| (gun.scope?'原厂倍率镜':'原厂瞄具')),15,98,14,'#d8efef','left',true);
    text(lab?labCounts(s.lab).rate:p.ammo[p.mode]+' / '+p.mag[p.mode],width-16,98,16,'#95ece3','right')
  }
  if(plot){
    // Recent contacts on the target in metres, normalized to torso centre.
    // Several pellets or a penetrating shot can account for multiple points.
    const points=s.lab.marks,start=max(0,points.length-20);
    box(15,116,width-30,1,'#b4eaf02b');
    text('最近弹着',15,143,14,'#bce5df','left',true);
    text((points.length-start)+' 点',15,169,17,'#fff','left',true);
    text('橙色为最后一点',15,198,12,'#ffbe80','left',true);
    a.save();a.translate(width-65,172);
    for(const radius of [14,28,42]){
      a.beginPath();a.arc(0,0,radius,0,tau);a.strokeStyle='#86d6d156';a.stroke()
    }
    box(-44,0,88,1,'#87c9c94f');box(0,-44,1,88,'#87c9c94f');
    for(let i=start;i<points.length;i++){
      const [u,v]=points[i],latest=i===points.length-1;
      a.beginPath();a.arc(u*41,-v*41,latest?4:2.35,0,tau);
      a.fillStyle=latest?'#ffa25c':'#89faee';a.fill()
    }
    a.restore()
  }
  box(10,h-1,(width-20)*p.inspect,2,'#7bdecd');
  a.restore()
}
function drawReload(a,c,b,text){
  const gun=wield(),dry=p.empty,t=p.reload,color=dry?'#ffba70':'#67f3dd';
  const step=t<.2?'卸下':t<.62?'装入':dry&&t<.87?'上膛':'复位';
  const label=step+(t<.62?(gun.heavy?'弹箱':p.mode===7?'弹鼓':'弹匣'):'');
  const secs=(1-t)*gun.load*(dry?1:.78);
  a.save();a.translate(c,b);a.lineCap='round';
  const cuts=dry?[0,.2,.62,.87,1]:[0,.2,.62,1];
  for(let i=1;i<cuts.length;i++){
    const x=tau*cuts[i-1]-PI/2+.055,y=tau*cuts[i]-PI/2-.055;
    for(const done of [false,true]){
      const end=done?min(y,t*tau-PI/2):y;
      if(end<=x)continue;
      a.beginPath();a.arc(0,0,23,x,end);
      a.strokeStyle=done?color:'#07131fc4';a.lineWidth=done?3:5;a.stroke()
    }
  }
  text(secs.toFixed(1),0,0,13,'#fff','center',false,true);
  if(!s.marker)text((pref.simple?'':dry?'空仓  ·  ':'战术  ·  ')+label,0,46,15,color,'center',true,true);
  a.restore()
}
