// Draw the instruments separately so they stay sharp at every render scale.
function drawHUD(){
  const a=ctx,mob=touch(),vertical=W<H,small=H<540;
  const sc=clamp(min(W/1370,H/789),vertical?.75:.63,1.75),w=W/sc,h=H/sc,c=w/2,b=h/2;
  const aqua='#57f7ff',orange='#ff551a',white='#fff',red='#ff244d',dark='#071b24da',thin='#b3cdf0';
  function text(txt,x,y,size,col=white,align='center',zh=false,shade=false){
    a.textAlign=align;a.textBaseline='middle';a.font=zh?'900 '+size+'px "PingFang SC","Microsoft YaHei","Noto Sans CJK SC",sans-serif':size+'px Russo, sans-serif';
    if(shade){a.strokeStyle='#071831cb';a.lineWidth=3;a.lineJoin='round';a.strokeText(txt,x,y)}
    a.fillStyle=col;a.fillText(txt,x,y)
  }
  function box(x,y,W,H,col){a.fillStyle=col;a.fillRect(x,y,W,H)}
  function skew(x,y,u,v,col){
    a.fillStyle=col;a.beginPath();a.moveTo(x+v*.189,y);a.lineTo(x+u,y);a.lineTo(x+u-v*.189,y+v);a.lineTo(x,y+v);a.fill()
  }
  function ring(x,y,r,color,width=2,k=1){
    a.beginPath();a.arc(x,y,r,-PI*.5,-PI*.5+k*tau);a.lineWidth=width;a.strokeStyle=color;a.stroke()
  }
  function triangle(x,y,size,color){
    a.beginPath();a.moveTo(x,y-size);a.lineTo(x+size*.74,y+size*.72);a.lineTo(x,y+size*.4);a.lineTo(x-size*.74,y+size*.72);a.closePath();a.fillStyle=color;a.fill()
  }
  function project(o){
    const q=o.clone().project(camera);
    return [c*(1+q.x),b*(1-q.y),q.z>1||q.z< -1]
  }
  a.clearRect(0,0,W,H);a.save();a.scale(sc,sc);
  // Narrow lens ghosts stay attached to the world-space sun direction.
  if(!low||pref.quality==='high'||pref.quality==='ultra'){
    const sun=new V(-.58,.44,-.81).normalize();
    const [x,y,back]=project(p.eye.clone().addScaledVector(sun,275));
    if(!back&&x>0&&y>0&&x<w&&y<h&&freeRay(p.eye,sun,44)>43){
      const strength=clamp(min(x,w-x,y,h-y)/130);
      a.save();a.globalCompositeOperation='lighter';
      for(let [offset,r,col,alpha] of [[0,123,'#ffb375',.12],[1.43,27,'#a6e5ef',.042],[1.67,49,'#6eddfa',.035],[1.82,14,'#ffd783',.045]]){
        const u=mix(x,c,offset),v=mix(y,b,offset);
        const glow=a.createRadialGradient(u,v,0,u,v,r);
        glow.addColorStop(0,col);glow.addColorStop(.65,col+'7a');glow.addColorStop(1,col+'00');
        a.globalAlpha=alpha*strength;a.fillStyle=glow;a.fillRect(u-r,v-r,r*2,r*2)
      }
      a.restore()
    }
  }
  if(p.pain||p.heal||p.pulse||p.dash){
    a.save();a.translate(c,b);a.scale(c,b);
    const g=a.createRadialGradient(0,0,.53,0,0,1.31);
    g.addColorStop(0,'transparent');g.addColorStop(1,p.pain?'#ff1f36':aqua);a.globalAlpha=clamp(p.pain*1.7+p.heal+p.pulse+p.dash*2);
    a.fillStyle=g;a.fillRect(-1,-1,2,2);a.restore()
  }
  if(p.pain){
    a.save();a.translate(c,b);a.rotate(s.attacker-p.yaw);a.beginPath();a.arc(0,0,101,-2,-1.14);a.strokeStyle=red;a.lineWidth=7;a.stroke();a.restore()
  }
  for(let e of enemies){
    const [x,y,behind]=project(e.pos),off=behind||x<12||x>w-12||y<8||y>h-12;
    if(off){
      const angle=atan2(e.pos.x-p.pos.x,p.pos.z-e.pos.z)-p.yaw;
      a.save();a.translate(c,b);a.rotate(angle);
      triangle(0,-min(c*.81,b*.72),e.charge?11:8,'#162c43');
      triangle(0,-min(c*.81,b*.72),e.charge?9:6,e.charge?red:'#ff702b');a.restore();continue
    }
    if(e.age<.16||!clearLine(p.eye,e.pos))continue;
    const high=e.pos.clone();high.y+=e.r*.91;
    const top=project(high)[1];
    if(e.type!==3){
      box(x-24,top-6,48,5,dark);box(x-23,top-5,46*e.hp/e.max,3,e.charge?red:orange)
    }
    if(e.charge>.15){ring(x,y,12+max(14,y-top)*.98,'#ff2d525c',2,e.charge)}
  }
  for(const n of numbers){
    const [x,y,back]=project(n.pos);if(back)continue;
    a.globalAlpha=clamp(n.life*6);text(n.text,x+n.x,y-88*(.56-n.life),n.color===white?18:23,n.color,'center',false,true)
  }
  a.globalAlpha=1;
  // Compass mini-radar, locked to heading
  const rad=vertical?45:small?52:65;
  const cx=rad+26,cy=rad+24;
  a.save();a.translate(cx,cy);a.beginPath();a.arc(0,0,rad,0,tau);a.fillStyle='#061820b0';a.fill();a.clip();
  ring(0,0,rad*.54,'#c4edff39',1);ring(0,0,rad-1,'#f4fbffa0',2);
  a.beginPath();a.moveTo(0,0);a.arc(0,0,rad,-2.29,-.85);a.fillStyle='#afeeff22';a.fill();
  a.rotate(-p.yaw);const meters=rad/32;
  for(let k of walls)box((k.x-p.pos.x-k.w)*meters,(k.z-p.pos.z-k.d)*meters,k.w*2*meters,k.d*2*meters,'#dcecff41');
  for(let e of enemies){
    let x=e.pos.x-p.pos.x,z=e.pos.z-p.pos.z,fac=min(meters,(rad-6)/hypot(x,z));
    ring(x*fac,z*fac,e.type===3?4:2.3,e.charge?red:'#ff7744',4)
  }
  for(let q of packs)if(!q.cooldown){
    let x=(q.pos.x-p.pos.x)*meters,z=(q.pos.z-p.pos.z)*meters;box(x-3,z-1,6,2,aqua);box(x-1,z-3,2,6,aqua)
  }
  a.rotate(p.yaw);triangle(0,0,8,white);a.restore();
  const head=vertical?17:22;
  skew(c-105,head,210,44,dark);
  text('波次',c-64,head+22,15,white,'center',true);text('0'+s.wave,c-18,head+22,24,aqua);
  text('/ 05',c+19,head+22,15,thin);
  a.save();a.translate(c+59,head+22);
  ring(0,0,5,orange,3);
  for(let k of [-1,1]){
    a.beginPath();a.moveTo(5*k,0);a.lineTo(12*k,-6);a.lineTo(9*k,4);a.closePath();a.fillStyle=orange;a.fill()
  }
  a.restore();text(s.queue.length-s.spawn+enemies.length,c+82,head+23,18,white);
  for(let i=0;i<5;i++)skew(c-105+42*i,head+46,39,4,i<s.wave?orange:'#1934529f');
  const boss=enemies.find(e=>e.type===3);
  if(boss){
    const width=min(w*.54,515);
    text(guarded(boss)?'击破紫线护卫  × '+enemies.filter(d=>d.guard).length:'天穹主宰',c,head+70,16,white,'center',true,true);
    box(c-width/2,head+85,width,10,dark);box(c-width/2+2,head+87,(width-4)*boss.hp/boss.max,6,guarded(boss)?'#d159ff':boss.angry?red:orange)
  }
  const xp=w-((W*.02+(small?41:W*.03+14))/sc);
  if(vertical)text(fmt(s.score),w-24,94,19,white,'right',false,true);
  else{
    skew(xp-169,head,169,44,dark);text('得分',xp-152,head+22,14,thin,'left',true);
    text(fmt(s.score),xp-18,head+23,23,white,'right')
  }
  if(s.comboT&&s.combo>1)text('×'+s.combo+' 连破',vertical?w-25:xp-16,vertical?129:head+69,20,'#ffdf89','right',true,true);
  // Health, shield and energy.
  const y=h-31;
  a.save();a.translate(23,y);if(vertical)a.scale(.8,.8);
  skew(0,-65,240,69,dark);skew(0,-65,18,69,orange);
  text('+',35,-27,27,white);text(p.hp,56,-27,36,p.hp<31?'#ff5151':white,'left');
  box(136,-44,1,29,'#b1cfe779');
  text(ceil(p.shield),201,-29,25,aqua);
  a.beginPath();a.moveTo(154,-38);a.lineTo(162,-41);a.lineTo(170,-38);a.lineTo(169,-28);a.lineTo(162,-21);a.lineTo(155,-28);a.closePath();a.lineWidth=2;a.strokeStyle=aqua;a.stroke();
  box(18,-6,197,5,'#34516a');box(18,-6,p.hp*1.97,5,white);
  for(let i=0;i<10;i++){
    skew(24+19.7*i,-61,18.7,8,'#33546a');
    const k=clamp(p.shield/p.limit*10-i);if(k>.1)skew(24+19.7*i,-61,18.7*k,8,aqua)
  }
  a.restore();
  // The display on the projector itself is the ammunition counter.
  if(p.ammo[p.mode]<=max(1,p.mag[p.mode]*.15)&&!p.reload&&!p.swap)
    text(mob?'能量不足':'能量不足 · R 充能',c,b+48,15,'#ffd46a','center',true,true);
  const ey=vertical?y-88:y-38;
  if(!mob){
    skew(c-112,ey-18,82,36,dark);text('SHIFT',c-78,ey+1,13,white);
    text('»',c-48,ey,23,p.dashCD?thin:aqua);
    box(c-112,ey+19,74*(1-p.dashCD/p.dashTime),3,aqua);
    skew(c+30,ey-18,82,36,dark);text('风暴',c+61,ey,14,white,'center',true);
    text('E',c+91,ey,16,aqua)
  }
  ring(c,ey,29,dark,7);ring(c,ey,29,p.energy>=100?orange:aqua,4,p.energy/100);
  a.fillStyle=p.energy>=100?orange:dark;a.beginPath();a.arc(c,ey,25,0,tau);a.fill();
  if(p.energy>=100){
    a.fillStyle=white;a.beginPath();
    for(let [x,y] of [[4,-16],[-12,2],[-2,2],[-5,16],[12,-4],[2,-4]])a.lineTo(c+x,ey+y);
    a.closePath();a.fill()
  }else text(floor(p.energy)+'%',c,ey+1,14,white);
  if(mob){
    const button=$('[data-touch=dash]');
    button.style.opacity=p.dashCD>0?.4:1
  }
  // Reticle. Dark outline remains legible against clouds and the deck.
  const gap=7+p.kick*6+p.move*1.5-p.aim*3;
  a.save();a.translate(c,b);
  for(let i=0;i<4;i++){
    a.rotate(PI/2);box(-2,gap-1,4,10,'#02162acd');box(-1,gap,2,8,white)
  }
  ring(0,0,1.6,dark,3);ring(0,0,1,white,2);
  if(s.marker){
    a.rotate(PI/4);
    for(let i=0;i<4;i++){a.rotate(PI/2);box(-2,11,4,13,dark);box(-1.3,12,2.6,11,s.fatal?red:s.crit?'#ffde34':white)}
  }
  a.restore();
  if(p.reload){
    ring(c,b,22,aqua,2.5,p.reload);text('充能中',c,b+45,15,white,'center',true,true)
  }
  if(s.surge&&range(surge.position,p.pos)-s.surge>-.6&&range(surge.position,p.pos)-s.surge<15){
    skew(c-99,b+59,198,36,'#ce123ce3');text('冲击波 · 跳跃躲避',c,b+77,16,white,'center',true)
  }else if(s.msgT)text(s.msg,c,b+77,16,white,'center',true,true);
  if(s.clear>0||s.banner>0){
    const clear=s.clear>0;
    a.globalAlpha=clamp(clear?min(1,s.clear*5,(1.38-s.clear)*5):s.banner*2);
    const y=round(max(142,h*.228));
    skew(c-113,y-23,226,46,dark);skew(c-113,y-23,15,46,orange);
    text(clear?'空 域 肃 清':s.wave===5?'最终波 · 主宰降临':'第 '+s.wave+' 波   /   击破 '+s.queue.length+' 架',c,y,19,white,'center',true);
    a.globalAlpha=1
  }
  if(s.time<5&&s.wave===1&&!mob&&p.aim<.2){
    const help=document.pointerLockElement===cv?'WASD 移动   ·   左键开火   ·   右键聚焦   ·   Q 切换   ·   Esc 暂停':'拖动环视   ·   点击开火   ·   方向键瞄准   ·   F 连发   ·   P 暂停';
    if(!vertical){
      a.globalAlpha=clamp(5-s.time);
      skew(c-231,y-117,462,35,'#07151ab3');
      text(help,c,y-100,14,white,'center',true)
    }
  }
  a.restore()
}
