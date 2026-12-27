// Avoid invalidating hit-test/layout state and replacing unchanged text
// nodes every frame. Control contents may also change outside the HUD.
function hudControl(el,hidden,text){
  if(hidden!==undefined&&el.hidden!==!!hidden)el.hidden=!!hidden;
  if(text!==undefined&&el.textContent!==text)el.textContent=text
}
function radarContact(e){
  if(s.hunt)return clearLine(p.eye,e.pos);
  if(!s.team&&!s.lab&&s.climate?.visibility<.999&&range(p.eye,e.pos)>climate.sight(p.eye,e.pos,62))return false;
  if(s.raid||s.team||s.lab)return !e.hidden&&(e.player?.side===0||s.raid?.scan>0&&range(p.pos,e.pos)<42||clearLine(p.eye,e.pos));
  return town.scan||!s.tactical||e.reveal>0||e.type===3||
    (s.spawn===s.queue.length&&enemies.length<=1)||clearLine(p.eye,e.pos);}
// Draw the instruments separately so they stay sharp at every render scale.
function drawHUD(){
  touchPlan.frame();
  const a=ctx,mob=touch(),vertical=W<H,small=H<540;
  const sc=instrumentScale(W,H),w=W/sc,h=H/sc,c=w/2,b=h/2;
  if(!mob){
    const offset=ceil(sc*158)+'px';
    if(overlay.style.getPropertyValue('--clear-ability')!==offset)overlay.style.setProperty('--clear-ability',offset)
  }
  const minimal=pref.immersion,quiet=pref.simple||minimal,desktop=!mob&&!vertical;
  const urgentUse=p.supply||s.raid?.near||s.raid?.tide?.near||s.raid?.lesson?.near||s.mission?.near||G.med||p.reload||p.interact;
  const [aqua,red,orange]=clarity.colors(),white='#fff',dark='#071b24da',thin='#b3cdf0';
  function text(txt,x,y,size,col=white,align='center',zh=false,shade=false){
    if(zh&&!mob)txt=clarity.hints(txt);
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
  a.clearRect(0,0,W,H);a.save();a.scale(sc,sc);clarity.danger(a,w,h);
  // Billboard particles disappear behind the near plane inside a cloud.
  // Retain a density veil there so both sides lose their view.
  if(clouds.length){
    let opacity=0;
    for(const q of clouds)opacity=max(opacity,clamp((q.r-p.eye.distanceTo(q.obj.position))*.72));
    if(opacity){a.globalAlpha=.92*opacity;box(0,0,w,h,s.climate?.night>.5?'#5c6974':'#a4b2b7');a.globalAlpha=1}
  }
  const blend=aimBlend(),scoped=wield().lens;
  if(scoped&&blend&&!s.match?.me.dead&&!s.team?.me.dead){
    const iris=clamp((p.aim-.55)/.4);
    const r=min(w,h)*(.135+.295*iris*iris*(3-2*iris));
    a.save();a.globalAlpha=clamp((p.aim-.48)/.18);
    a.beginPath();a.rect(0,0,w,h);a.arc(c,b,r,0,tau);a.fillStyle="#04080bf7";a.fill("evenodd");
    drawGlass(a,c,b,r,iris,text,box,ring);
    a.restore()
  }
  // Paint after mode-specific bars. On short screens leave a clear
  // lane between the score/order header and the reticle.
  function dispatchLine(){
    const line=Sound.subtitle('echo')?(s.mission&&silverline.caption(s.mission)):Sound.subtitle();
    if(!line)return;
    const band=mob&&touchPlan.caption();
    const limit=band?band.width/sc-24:w-32;
    const urgent=Sound.urgent(),size=min(ceil(15*pref.captionSize/sc),floor(limit/line.length));
    const y=band?band.y/sc:s.match?min(b-46/max(sc,.63),vertical?h*.24:182):h*.34;
    const width=line.length*size+24,height=size+14;
    a.save();a.globalAlpha=1;
    box(c-width*.5,y-height*.5,width,height,clarity.caption());
    box(c-width*.5,y-height*.5,4,height,urgent?'#ffa54b':aqua);
    text(line,c,y,size,urgent?'#ffdfae':white,'center',true);
    a.restore()
  }
  const plan=mob&&touchPlan.caption();
  const map=plan&&(s.driver?plan.driveMap:plan.radar);
  // Keep the point in world space. Relocate only a covered caption, with
  // a short leader to the original projection. No layout reads per frame.
  const labels=[];
  function marker(name,x,y,size,col){
    if(!plan){text(name,x,y,size,col,'center',true,true);return}
    const half=(name.length*size*.5+3)*sc,tx=x*sc,ty=y*sc;
    const edge=vertical?94:64*sc;
    const fits=(u,v)=>u>=plan.left+half&&u<=plan.right-half&&v>=plan.top+81*sc&&
      v<plan.bottomY-edge-8&&
      !(abs(u-W/2)<half+plan.width/2&&(abs(v-plan.y)<28||abs(v-plan.hintY)<21))&&
      !(u+half>map.x&&u-half<map.x+map.size&&v<map.y+map.size+20)&&
      !labels.some(q=>abs(u-q.x)<q.w+half&&abs(v-q.y)<18)&&
      !plan.keys.some(q=>abs(u-q.x)<q.w/2+half&&abs(v-q.y)<q.h/2+12);
    function place(u,v){
      if(!fits(u,v))return false;
      labels.push({x:u,y:v,w:half});
      if(u!==tx||v!==ty){
        a.save();a.strokeStyle=col;a.lineWidth=1;a.globalAlpha=.55;
        a.beginPath();a.moveTo(x,y);a.lineTo(u/sc,v/sc);a.stroke();a.restore()
      }
      text(name,u/sc,v/sc,size,col,'center',true,true);return true
    }
    if(place(tx,ty))return;
    for(let r=16;r<max(W,H);r+=16){
      if(place(tx,ty-r)||place(tx,ty+r)||place(tx-r,ty)||place(tx+r,ty)||
         place(tx-r,ty-r)||place(tx+r,ty-r)||place(tx-r,ty+r)||place(tx+r,ty+r))return
    }
    // A corner can have no free slot directly along the eight axes.
    for(let v=plan.top+83*sc;v<plan.bottomY-edge;v+=18)
      for(let u=plan.left+half;u<=plan.right-half;u+=18)if(place(u,v))return;
    text(name,x,y,size,col,'center',true,true)
  }
  if(s.match){
    if(!s.driver&&!s.match.me.dead&&!s.match.me.air)reticle();
    hud9(s.match,{a,w,h,c,b,box,ring,text,marker,project,vertical,mob});
    dispatchLine();a.restore();return
  }
  if(s.skill?.mark&&s.skill.life){
    const [mx,my,behind]=project(s.skill.mark);
    if(!behind){
      ring(mx,my,14,aqua,1.4);
      text((s.skill.id===7?s.skill.distance+' m':'侦察')+' · 快照',mx,my-23,13,aqua,'center',true,true)
    }
  }
  // Narrow lens ghosts stay attached to the world-space sun direction.
  if(!low||pref.quality==='high'||pref.quality==='ultra'){
    const sun=environment.lit.axis;
    const [x,y,back]=project(p.eye.clone().addScaledVector(sun,275));
    if(!back&&x>0&&y>0&&x<w&&y<h&&freeRay(p.eye,sun,44)>43){
      const strength=clamp(min(x,w-x,y,h-y)/130)*(1-max(s.climate?.cloud||0,s.climate?.night||0));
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
    g.addColorStop(0,'transparent');g.addColorStop(1,p.pain&&pref.trauma?'#ff1f36':aqua);a.globalAlpha=clamp(p.pain*1.7*pref.trauma+p.heal+p.pulse+p.dash*2);
    a.fillStyle=g;a.fillRect(-1,-1,2,2);a.restore()
  }
  drawIncoming(a,c,b,text);
  // The last patrol is pinged to prevent an empty search at the end of the wave.
  const contact=radarContact;
  const lens=wield().lens&&p.aim>.79;
  if(s.tactical&&p.aim<.34)for(const bin of localLoot(2)){
    if(!bin.type||bin.open&&!bin.items.length||abs(bin.floor-p.pos.y)>1.2)continue;
    const dist=range(p.pos,bin.pos);
    if(dist<1||dist>9||!accessible(bin,9))continue;
    const pos=bin.pos.clone();pos.y+=bin.type==='locker'||bin.type==='vault'?1:bin.type==='bag'?.36:.49;
    const [x,y,back]=project(pos);
    if(back||x<25||x>w-25||y<85||y>h-110||hypot(x-c,y-b)<56)continue;
    const rare=bin.open&&bin.items?.some(clarity.rarity);
    if(minimal&&!rare&&dist>3)continue;
    const color=rare?orange:bin.type==='safe'||bin.type==='vault'?'#ffca62':bin.open?'#cae2ec':'#77edd9';
    marker((rare?'★ ':bin.open?'◇ ':'◆ ')+bin.name+'  '+ceil(dist)+' m',x,y,13,color)
  }
  const captions=[];
  for(let e of enemies){
    if(!contact(e)||s.lab)continue;
    if(s.team){teamLabel(e,project,text,box);continue}
    const [x,y,behind]=project(e.pos),off=behind||x<12||x>w-12||y<8||y>h-12;
    if(lens&&(off||hypot(x-c,y-b)>min(w,h)*.42))continue;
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
    if(e.guardHp>0){
      box(x-24,top+1,48,4,dark);box(x-23,top+2,46*e.guardHp/160,2,aqua)
    }
    if(e.type>=4&&top>65&&(!lens||hypot(x-c,top-b)<min(w,h)*.38)){
      const underFire=e.charge>.16,distance=range(e.pos,p.pos);
      const detail=e.repaired?'修复':e.behavior;
      if((!minimal||underFire||e.elite||e.raider)&&(distance<19||p.aim>.42||underFire||e.type===7)&&
         !captions.some(([u,v])=>abs(u-x)<114&&abs(v-top)<29)){
        const label=(e.elite?'目标 · 精英指挥官':e.raider?.name||roster[e.code][0])+(detail&&(!mob||p.aim>.3)?'  ·  '+detail:'');
        const color=e.repaired||e.aid||e.tool?'#63ffd3':underFire?'#ffca80':'#f6fbff';
        marker(label,x,top-18,mob?15:13,color);
        captions.push([x,top])
      }
      if(e.role==='sniper'&&underFire){
        const [u,v]=project(e.pos.clone().add(new V(0,.31,0)));
        const [dx,dy]=project((e.ai.lock||p.eye).clone().addScaledVector(forward(),.98));
        const line=a.createLinearGradient(u,v,dx,dy);
        line.addColorStop(0,'#ff4000');line.addColorStop(1,'#ff8d1600');
        a.beginPath();a.moveTo(u,v);a.lineTo(dx,dy);a.strokeStyle=line;a.lineWidth=1+e.charge*2;a.stroke();
        ring(u,v,4,'#fff5c8',2)
      }
    }
    if(e.charge>.15){ring(x,y,12+max(14,y-top)*.98,'#ff2d525c',2,e.charge)}
  }
  if(!quiet&&!s.lab?.cleanHUD)for(const n of numbers){
    const [x,y,back]=project(n.pos);if(back||lens&&hypot(x-c,y-b)>min(w,h)*.41)continue;
    a.globalAlpha=clamp(n.life*6);text(n.text,x+n.x+(s.confirmation?.plate&&s.marker?67:36),y-24-88*(.56-n.life),n.color===white?18:23,n.color,'center',false,true)
  }
  a.globalAlpha=1;
  // Compass mini-radar, locked to heading
  const radius=vertical?clamp(w*.25-74,31,45):small?52:65;
  const rad=map?min(radius,(map.size/sc-(vertical?0:25))/2):radius;
  const cx=map?(map.x+map.size/2)/sc:rad+26,cy=map?map.y/sc+rad:rad+24;
  if(!s.lab){
  a.save();a.globalAlpha=pref.hudAlpha;a.translate(cx,cy);a.beginPath();a.arc(0,0,rad,0,tau);a.fillStyle='#061820b0';a.fill();a.clip();
  ring(0,0,rad*.54,'#c4edff39',1);ring(0,0,rad-1,'#f4fbffa0',2);
  a.beginPath();a.moveTo(0,0);a.arc(0,0,rad,-2.29,-.85);a.fillStyle='#afeeff22';a.fill();
  a.rotate(-p.yaw);const meters=rad/32;
  for(const v of fleet.cars){
    const x=(v.x-p.pos.x)*meters,z=(v.z-p.pos.z)*meters;
    ring(x,z,5,v.hp?'#53facb':'#767d84',2);text('V',x,z,9,white)
  }
  for(const k of walls){
    if(k.car||k.part&&k.off)continue;
    if(k.floor||k.step||k.locker||k.starter!==undefined||k===relayBox&&k.off||abs(k.x-p.pos.x)>32+k.w||abs(k.z-p.pos.z)>32+k.d)continue;
    const occupied=!k.off&&k.h>p.pos.y+.05&&k.lo<p.pos.y+p.height;
    if(k.dynamic?abs(k.y-p.pos.y)>1.8:!occupied)continue;
    box((k.x-p.pos.x-k.w)*meters,(k.z-p.pos.z-k.d)*meters,max(k.w*2*meters,k.dynamic?3:1),max(k.d*2*meters,k.dynamic?3:1),k.dynamic?(occupied?orange:aqua):'#dcecff53')
  }
  for(const k of stairs)if(p.pos.y>=k.y-.6&&p.pos.y<=k.y+4.6){
    const x=(k.x-p.pos.x)*meters,z=(k.z-p.pos.z)*meters;
    for(let i=-2;i<=2;i++)box(x-3,z+i*3,6,1.6,'#58bcff');
    ring(x,z+k.dir*8,2,aqua)
  }
  if(!s.team)drawTracks(a,meters,rad,ring,box);
  text('N',0,-rad+10,13,white);
  if(s.tactical&&!s.team&&!s.hunt)for(const q of caches){
    if(abs(q.pos.y-p.pos.y)>2.6)continue;
    const x=(q.pos.x-p.pos.x)*meters,z=(q.pos.z-p.pos.z)*meters;
    box(x-3,z-2,6,4,q.timer?'#b3bbbf80':'#ffd76a')
  }
  for(let e of enemies){
    if(!contact(e))continue;
    let x=e.pos.x-p.pos.x,z=e.pos.z-p.pos.z,fac=min(meters,(rad-6)/hypot(x,z));
    if(e.player?.side===0)ring(x*fac,z*fac,3,aqua,2);
    else{a.save();a.translate(x*fac,z*fac);a.rotate(p.yaw);triangle(0,0,e.type===3?7:5,red);a.restore()}
  }
  if(!s.team&&!s.hunt)for(let q of packs)if(!q.cooldown&&abs(q.y-p.pos.y)<2.4){
    let x=(q.pos.x-p.pos.x)*meters,z=(q.pos.z-p.pos.z)*meters;box(x-3,z-1,6,2,aqua);box(x-1,z-3,2,6,aqua)
  }
  clarity.radar(a,meters,rad);a.rotate(p.yaw);triangle(0,0,8,white);a.restore();
  const region=sectorAt(p.pos),floorName=p.pos.y<-.35?'B1':p.pos.y>7.6?'RF':p.pos.y>3.55?'L2':'L1';
  const txt=region.id+' '+region.name+'  '+floorName;
  if(map){
    const width=vertical?max(122,map.size/sc):map.size/sc;
    const x=clamp(cx,(plan.left/sc)+width/2,(plan.right/sc)-width/2);
    box(x-width/2,cy+rad+1,width,24,dark);
    text(txt,x,cy+rad+13,min(15,(width-4)/txt.length),aqua,'center',true)
  }else{skew(13,cy+rad+4,151,25,dark);text(txt,87,cy+rad+17,15,aqua,'center',true)}
  if(!s.team&&!s.hunt)drawOrders({a,text,box,project,c,b,cy,rad,vertical,mob,lens,triangle});
  }
  const lift=nearestLift();
  const action=lift?(lift.goal!==lift.f?'运行中':lift.door?(lift.goal?'关门':'开门'):(lift.goal?'降挡板':'升挡板')):'';
  if(lift&&!mob)text('G  /  '+action,c,b+103,17,aqua,'center',true,true);
  const head=plan?plan.top/sc:vertical?17:22;
  const boss=enemies.find(e=>e.type===3);

  if(s.hunt)hunt.hud({a,c,b,head,mob,lens,text,box,project,ring});
  else if(s.mode!=='classic')modeHUD({c,b,head,w,h,vertical,mob,lens,text,box,ring,project});
  else{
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
  if(boss){
    const width=min(w*.54,515);
    text(guarded(boss)?'击破紫线护卫  × '+enemies.filter(d=>d.guard).length:'天穹主宰',c,head+70,16,white,'center',true,true);
    box(c-width/2,head+85,width,10,dark);box(c-width/2+2,head+87,(width-4)*boss.hp/boss.max,6,guarded(boss)?'#d159ff':boss.angry?red:orange)
  }
  const xp=w-((W*.02+(small?41:W*.03+14))/sc);
  if(plan){
    if(s.mission?.chapter!==6){
      const right=c+plan.infoW/(2*sc),top=plan.infoY/sc;
      box(c+1,top,right-c-1,21/sc,dark);
      text('得分 '+fmt(s.score),(c+right)/2,top+10/sc,12/sc,white,'center',true)
    }
  }else if(vertical)text(fmt(s.score),w-24,94,19,white,'right',false,true);
  else{
    skew(xp-169,head,169,44,dark);text('得分',xp-152,head+22,14,thin,'left',true);
    text(fmt(s.score),xp-18,head+23,23,white,'right')
  }
  if(!quiet&&s.comboT&&s.combo>1)text('×'+s.combo+' 连破',plan?c+plan.infoW/(2*sc):vertical?w-25:xp-16,plan?(plan.infoY+39)/sc:vertical?129:head+69,20,'#ffdf89','right',true,true);
  }
  if(s.mission&&!s.driver)missions.hud({text,box,c,b,head,w,vertical,mob,boss,sc});
  if(s.driver){dispatchLine();a.restore();return}
  // Health, shield and energy.
  const y=plan?(plan.bottomY-(vertical?9:3))/sc:h-31;
  if(!desktop){
  a.save();a.globalAlpha=pref.hudAlpha;a.translate(plan?plan.left/sc:23,y);
  if(plan){const z=min(.86,(vertical?46:41)/(69*sc));a.scale(z,z)}
  else if(vertical)a.scale(.8,.8);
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
  a.restore()}
  const announceY=s.banner||s.clear?max(b-101,max(142,h*.228)+44):max(b-101,head+(boss?118:70));
  if(s.callTime&&!Sound.subtitle())text(s.call,c,announceY,19,'#ffe2ab','center',true,true);
  const reserve=s.lab?'∞':s.tactical?p.reserve[p.mode]:'∞',style=selectors[p.fireModes[p.mode]];
  const posture=p.vault?'翻越':p.slide?'滑铲':!p.ground?'腾空':p.breath>.5?'屏息':p.sprint>.5?'疾跑':
    abs(p.lean)>.25?(p.lean<0?'左探':'右探'):p.silent?'静步':p.stance==='prone'?'卧倒':p.stance==='crouch'?'蹲伏':'站立';
  if(desktop)clarity.status({a,w,y,text,box,style,reserve,posture});
  else{
    a.save();a.globalAlpha=p.ammo[p.mode]<=5?1:pref.hudAlpha;
    const ammo=guns[p.mode].name+'   '+p.ammo[p.mode]+' / '+reserve+'  '+style;
    if(mob&&!vertical){
      box(c-125,y-34,250,33,dark);
      text(ammo,c,y-17,18,p.ammo[p.mode]<=5?orange:white,'center',true);
      box(c-119,y-4,238*clamp(p.ammo[p.mode]/max(1,p.mag[p.mode])),3,p.ammo[p.mode]<=5?orange:aqua)
    }else if(plan)text(ammo,plan.left/sc,y-52/sc,12/sc,white,'left',true,true);
    else text(ammo,28,y-69,17,white,'left',true,true);
    if(s.tactical){
      const x=plan?plan.left/sc+14:27,v=plan?y:y+6;
      box(x,v,164,4,dark);box(x,v,p.stamina*1.64,4,p.exhausted?orange:aqua)
    }
    a.restore()
  }
  if(s.tactical&&!s.lab){
    const kg=G.kg.toFixed(1)+' kg', cap=G.slots.head?.hp||0;
    const load='盔 '+cap+'   '+loadNames[G.tier]+' '+kg+'   '+catalog[caliber(p.mode)].name;
    if(!desktop&&mob&&!vertical){
      if(!quiet){
        box(c-144,y-59,288,25,dark);
        text(load,c,y-46,14,G.tier>1?'#ffbe79':white,'center',true)
      }
    }else if(plan)text(load,plan.left/sc,y-73/sc,11/sc,G.tier>1?'#ffbe79':white,'left',true,true);
    else if(!desktop)text(load,36,y-(vertical?105:110),14,G.tier>1?'#ffbe79':white,'left',true,true);
    if(G.boost)text('精力 '+ceil(G.boost)+' s',plan?plan.right/sc-126:36,plan?y-12:y-132,14,aqua,'left',true,true);
    if(G.hit?.until>s.time&&!s.team?.me.dead)text(G.hit.zone+'   吸收 '+G.hit.absorbed+(G.hit.broken?' · 破甲':''),c,b-77,16,G.hit.broken?red:aqua,'center',true,true)
  }
  if(s.tactical&&G.med){
    ring(c,b,24,aqua,3,1-G.med.left/G.med.total);
    text(G.med.name+'   '+G.med.left.toFixed(1)+' s   ·   '+(mob?'再点取消':'K 取消'),c,b+48,16,aqua,'center',true,true)
  }else if(!p.reload&&!p.swap){
    const hint=s.raid?.tide?.near?(mob?'长按互动 · ':'按住 F · ')+s.raid.tide.near.action:s.raid?.lesson?.near?(mob?'长按互动':'按住 F 互动'):s.raid?.near||s.team?.me.dead?'':s.tactical&&G.packedAmmo?'背包有可用枪械 · 换入主槽或取出弹药':s.tactical&&G.dry?(G.rescueCD?'应急冷却 '+ceil(G.rescueCD)+' 秒':'弹尽 · 长按换弹 3 秒获得 K9 临时弹'):
      p.supply&&(p.aim<.6||p.interact)?(mob?(p.supply.type&&!p.supply.open?'长按「搜索」 ':'长按 '):'按住 F   ')+(s.tactical?(p.supply.type?p.supply.open?'拾取 · ':'搜索 · ':p.supply.root?'拾取 · ':'补给 · ')+p.supply.name:'补充备弹'):p.wall>.8?'枪口受阻':p.canVault?(mob?'跳跃翻越':'空格  翻越'):
      !p.ammo[p.mode]&&!availableAmmo()?'备弹耗尽 · 切枪或补给':
      p.ammo[p.mode]<=max(1,p.mag[p.mode]*.15)?(mob?'弹量不足':'弹量不足 · R 换弹'):
      lens&&s.tactical?(mob?'按住疾跑屏息':'静止时按住 Shift 屏息'):fieldGuide.hint(mob);
    if(hint&&!s.mission?.near&&!s.raid?.near&&(!minimal||urgentUse||p.wall>.8||p.ammo[p.mode]<=5)&&!veil.holding()&&!s.marker&&!p.inspect&&(!lens||p.breath<.08))text(hint,c,plan?plan.hintY/sc:lens?b+min(w,h)*.31:b+64,plan?min(16,plan.width/sc/hint.length):15,'#ffdb88','center',true,true);
    if(p.interact){
      ring(c,b,24,'#ffcc55',3,p.interact);
      text(round(100*p.interact)+'%',c,b+38,15,white,'center',true,true)
    }
    if(G.emergency)ring(c,b,25,orange,3,G.emergency/3)
  }
  if(!s.lab&&!s.team&&!s.hunt&&(!minimal||p.energy>=100)){
  const ey=plan?-32:vertical?y-88:y-38;
  if(plan){a.save();a.translate(plan.right/sc-36-c,y-1);const z=min(1,42/(64*sc));a.translate(c,0);a.scale(z,z);a.translate(-c,0)}
  if(!mob){
    skew(c-112,ey-18,82,36,dark);text(clarity.key('ShiftLeft'),c-78,ey+1,13,white);
    text('»',c-48,ey,23,p.dashCD?thin:aqua);
    box(c-112,ey+19,74*(1-p.dashCD/p.dashTime),3,aqua);
    skew(c+30,ey-18,82,36,dark);text('风暴',c+61,ey,14,white,'center',true);
    text(clarity.key('KeyX'),c+91,ey,16,aqua)
  }
  ring(c,ey,29,dark,7);ring(c,ey,29,p.energy>=100?orange:aqua,4,p.energy/100);
  a.fillStyle=p.energy>=100?orange:dark;a.beginPath();a.arc(c,ey,25,0,tau);a.fill();
  if(p.energy>=100){
    a.fillStyle=white;a.beginPath();
    for(let [x,y] of [[4,-16],[-12,2],[-2,2],[-5,16],[12,-4],[2,-4]])a.lineTo(c+x,ey+y);
    a.closePath();a.fill()
  }else text(floor(p.energy)+'%',c,ey+1,14,white);
  if(plan)a.restore();
  }
  if(mob){
    const gate=$('[data-touch=gate]');
    gate.hidden=!lift;if(gate.textContent!==action)gate.textContent=action;
    hudControl($('#packKey'),!s.tactical,s.team?(s.team.me.dead?'配置':'战绩'):s.lab?'试装':'背包');
    $('[data-touch=medicine]').hidden=!s.tactical||!!s.team||!!s.lab;
    if(s.team||s.lab||s.hunt)$('[data-touch=station]').hidden=true;
    $('[data-touch=rail]').hidden=!wield().cfg.rail;
    const use=$('[data-touch=use]');const recover=s.hunt?.near&&!s.hunt.take,interact=recover||s.raid?.tide?.near||s.raid?.lesson?.near||s.mission?.near;use.hidden=!interact&&!p.supply&&!s.raid?.near;
    const label=recover?'回收':interact?'互动':s.raid?.near?'接应':p.supply?.type?(p.supply.open?'拾取':'搜索'):'补给';
    if(use.textContent!==label)use.textContent=label;
    $('#touchRate').hidden=p.mode!==13;
    const button=$('[data-touch=dash]');
    button.classList.toggle("cool",!!(s.tactical?p.exhausted:p.dashCD>0))
  }
  veil.hud({a,text,box,project,c,b,w,h,mob,vertical});
  if(!s.team?.me.dead&&!veil.blocked())reticle();
  function reticle(){
  const gap=sightGap(b),sight=wield().cfg.sight;
  const blocked=p.wall>.8||p.sprint>.42||p.swap||p.vault||p.inspect||p.melee||!p.ammo[p.mode]||p.chamber[p.mode];
  a.save();a.translate(c,b);
  if(p.inspect){
    a.restore();drawInspection(a,c,b,text,box,mob);return
  }
  if(!p.reload&&!blocked){
    a.save();a.globalAlpha=1-blend;
    for(let i=0;i<4;i++){
      a.rotate(PI/2);box(-2,gap-1,4,10,'#02162acd');box(-1,gap,2,8,white)
    }
    a.restore();
    if(blend&&!scoped){
      a.save();a.globalAlpha=blend;
      if(sight==='holo'||!sight&&[3,4,7].includes(p.mode)){
        for(let i=0;i<4;i++){
          a.rotate(PI/2);a.beginPath();a.arc(0,0,17,.21,PI/2-.21);
          a.strokeStyle='#ff582ede';a.lineWidth=1.8;a.stroke()
        }
      }
      if(sight==='iron'){box(-1,3,2,7,'#ffd86d');box(-7,5,3,2,white);box(4,5,3,2,white)}
      a.restore()
    }
    const lit=blend>.5||railOn()==='laser';
    ring(0,0,1.6,dark,3.6);ring(0,0,1,lit?'#ff522b':white,lit?3:2);
    const recovery=hypot(p.returnPitch,p.returnYaw);
    if(recovery>.0003){
      const t=clamp(recovery/(wield().kick*.85));
      a.save();a.rotate(atan2(-p.returnYaw,p.returnPitch));
      a.globalAlpha=clamp(t*3);box(-5,30+t*13,10,4,dark);box(-4,31+t*13,8,2,'#ffc477');a.restore()
    }
  }else if(!p.reload){
    ring(0,0,5,dark,4);ring(0,0,5,'#ffba69',1.8);
    a.rotate(-PI/4);box(-1,-8,2,16,'#ffba69');a.rotate(PI/4)
  }
  drawReceipt(a,box,text);
  a.restore();
  if(s.penTime||s.shatter)text(s.shatter?'破盾':'穿透',c,b-52,15,'#ffe6a7','center',true,true);
  if(p.reload){
    drawReload(a,c,b,text)
  }
  }
  if(s.marked&&!s.lab)text('已被标记   '+ceil(s.marked)+'s',cx,cy+rad+98,14,'#ffbb85','center',true,true);
  const grenade=devices.find(q=>q.kind==='grenade'&&q.obj.position.distanceTo(p.eye)<8.8);
  if(grenade){
    const at=grenade.obj.position;
    a.save();a.translate(c,b);a.rotate(atan2(at.x-p.pos.x,p.pos.z-at.z)-p.yaw);
    triangle(0,-86,11,red);a.restore();
    skew(c-92,b+59,184,36,'#ce123ce3');
    text('手榴弹    '+(grenade.fuse-grenade.age).toFixed(1)+' s',c,b+77,17,white,'center',true)
  }else if(s.surge&&range(surge.position,p.pos)-s.surge>-.6&&range(surge.position,p.pos)-s.surge<15){
    skew(c-99,b+59,198,36,'#ce123ce3');text('冲击波 · 跳跃躲避',c,b+77,16,white,'center',true)
  }else if(!veil.holding()&&!p.inspect&&!s.raid?.near&&!s.raid?.tide?.near&&!s.mission?.near&&!s.banner&&!s.clear&&!Sound.urgent()&&!(urgentUse&&s.msg.startsWith('行动开始'))&&(!minimal||!urgentUse||/不足|失败|中断|已满|耗尽/.test(s.msg))&&s.msgT&&p.aim<.75&&!s.team?.me.dead&&!(p.supply&&p.interact))text(s.msg,c,plan?(plan.hintY-max(20,22*sc))/sc:b+(p.supply||p.reload?100:77),min(16,floor((plan?plan.width/sc:w-34)/max(1,s.msg.length))),white,'center',true,true);
  if((s.clear>0||s.banner>0)&&!(plan&&s.mission?.chapter===6&&boss)){
    const clear=s.clear>0;
    a.globalAlpha=clamp(clear?min(1,s.clear*5,(1.38-s.clear)*5):s.banner*2);
    const y=plan?(plan.infoY+40)/sc:round(max(142,h*.228));
    skew(c-113,y-23,226,46,dark);skew(c-113,y-23,15,46,orange);
    text(clear?'区 域 肃 清':(s.advance?s.front.name:waveNames[s.wave-1])+'   /   '+s.queue.length+' 个目标',c,y,19,white,'center',true);
    a.globalAlpha=1
  }
  if(!quiet&&!urgentUse&&!s.msgT&&s.time<5&&s.wave===1&&!mob&&p.aim<.2){
    const help=s.tactical?'按住 F 搜索出发补给   ·   Tab 背包   ·   K 治疗   ·   N 侧挂   ·   M 战区图':document.pointerLockElement===cv?'WASD 移动   ·   右键瞄准   ·   Q / E 探头   ·   C 蹲伏   ·   R 换弹   ·   Esc 暂停':'拖动环视   ·   点击开火   ·   方向键瞄准   ·   J 开火   ·   P 暂停';
    if(!vertical){
      a.globalAlpha=clamp(5-s.time);
      skew(c-266,y-117,532,35,'#07151ab3');
      text(help,c,y-100,14,white,'center',true)
    }
  }
  dispatchLine();
  a.restore()
}
