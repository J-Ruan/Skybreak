// Intel timestamps are in simulation seconds. Map and HUD share the same
// sampled coordinates so pausing cannot turn a stale contact into live intel.
const intelColor=g=>g?.kind==='enemy'?'#ff945e':g?.kind==='site'?'#62fff1':'#ffdb71';
function drawTracks(a,meters,rad,ring,box){
  const dx=v=>(v.x-p.pos.x)*meters,dz=v=>(v.z-p.pos.z)*meters;
  const f=s.front;
  if(!f.done)ring(dx(f.center),dz(f.center),5*meters,'#37fff3',2);
  if(town.route.length){
    a.strokeStyle=intelColor(town.guide);a.lineWidth=2.3;a.beginPath();a.moveTo(0,0);
    for(const v of town.route)a.lineTo(dx(v),dz(v));
    a.stroke()
  }
  if(s.tactical)for(const b of localLoot(4)){
    if(!b.type||abs(b.floor-p.pos.y)>1.5||b.open&&!b.items.length||range(p.pos,b.pos)>19)continue;
    const x=dx(b.pos),z=dz(b.pos);
    if(hypot(x,z)>rad-4)continue;
    const color=b.open?'#cee7f9':b.type==='safe'?'#ffb657':'#52e6c4';
    box(x-2.6,z-2.6,5.2,5.2,color);box(x-1.5,z-1.5,3,3,'#102638')
  }
  for(const t of stations){
    if(abs(t.pos.y-p.pos.y)>3.6)continue;
    const x=dx(t.pos),z=dz(t.pos);
    box(x-3.5,z-3.5,7,7,town[t.id]===true?'#70ffab':'#ffda60');box(x-2,z-2,4,4,'#122231')
  }
  for(const e of enemies){
    const intel=e.intel;
    if(!intel||radarContact(e))continue;
    const age=s.time-intel.stamp;
    if(age>7)continue;
    const fac=min(1,(rad-6)/max(.1,range(p.pos,intel.pos)*meters));
    a.globalAlpha=1-age/7;
    ring(dx(intel.pos)*fac,dz(intel.pos)*fac,intel.precise?4:7,'#ff975c',2);
    a.globalAlpha=1
  }
  for(const pulse of town.noise){
    const t=(s.time-pulse.time)/1.6;
    if(t>=1)continue;
    const fac=min(1,(rad-7)/max(.1,range(p.pos,pulse.pos)*meters));
    a.globalAlpha=1-t;
    ring(dx(pulse.pos)*fac,dz(pulse.pos)*fac,4+t*14,'#ffd293',2);
    a.globalAlpha=1
  }
}
function drawOrders({a,text,box,project,c,b,cy,rad,vertical,mob,lens,triangle}){
  const f=s.front,g=town.guide,color=intelColor(g);
  const plan=mob&&touchPlan.caption(),sc=instrumentScale(W,H);
  const y=plan?plan.missionY/sc:cy+rad+33,panelX=plan?plan.missionX/sc:16;
  const width=plan?plan.missionWidth/sc:190;
  const st=nearestStation(),btn=$('[data-touch=station]');
  if(mob){
    btn.hidden=!st;
    if(st&&btn.textContent!==stationLabel(st))btn.textContent=stationLabel(st)
  }else if(st)text('L   /   '+stationLabel(st),c,b+129,17,'#ffe594','center',true,true);
  if(lens||pref.immersion&&s.raid&&!s.raid.lesson)return;
  if(g){
    const d=round(g.pos.distanceTo(p.pos)),dy=g.pos.y-p.pos.y;
    const height=dy>2.5?' ↑':dy< -1.9?' ↓':'';
    const relayGoal=g.kind==='site'&&!f.done&&s.wave===3;
    const name=relayGoal?(d<3?'后退射击中继':'射击红色中继'):g.label;
    box(panelX,y,width,52,'#041723db');box(panelX,y,3,52,color);
    text(name+'   '+d+'m'+height,panelX+6,y+14,min(16,(width-9)/(name.length+5)),color,'left',true);
    let direction=sectorAt(g.pos).name;
    if(g.exit)direction='前往室外 · 对空射击';
    else if(g.kind==='enemy'&&g.e.intel&&!g.e.intel.precise)direction+=' · 约位';
    const zone=g.kind==='site'&&!f.done&&s.wave!==3?captureState():null;
    if(zone)direction+=' · '+zone.text;
    text(direction,panelX+6,y+35,min(14,(width-9)/direction.length),'#e3f0ff','left',true);
    if(!f.done&&g.kind==='site')box(panelX,y+49,width*(s.wave===3?1-relayBox.hp/240:f.progress),3,color);
    const route=town.route;
    const direct=g.kind==='enemy'&&clearLine(p.eye,g.pos);
    if(!direct&&(d>2||zone)&&!zone?.ok){
      const point=route.find(v=>range(v,p.pos)>3.4)||g.pos;
      const dir=atan2(point.x-p.pos.x,p.pos.z-point.z)-p.yaw;
      a.save();a.translate(c,b);a.rotate(dir);
      triangle(0,-min(c*.65,b*.51),12,'#08202a');
      triangle(0,-min(c*.65,b*.51),9,color);
      a.restore();
      const v=new V();
      for(let i=1;i<min(18,route.length);i+=2){
        v.copy(route[i]);v.y+=.16;
        const [x,z,back]=project(v);
        if(back||z>b*1.84||!lineOfFire(p.eye,v))continue;
        a.save();a.translate(x,z);a.rotate(.785);a.globalAlpha=.77;
        box(-3,-3,6,6,color);a.restore()
      }
    }
  }
  const message=town.radioT?town.radio:unpowered()?'电网离线':town.scan?'雷达在线':'';
  if(message&&!s.banner&&!s.clear&&!s.msgT){
    const x=vertical?c:24,z=vertical?b-142:y+73;
    text(message,x,z,15,'#ffda97',vertical?'center':'left',true,true)
  }
}
function commandMap(menu){
  const active=menu?deployments[drop][0]:sectors.indexOf(sectorAt(p.pos));
  const zones=sectors.map((a,i)=>{
    const n=deployments.findIndex(v=>v[0]===i);
    const count=menu?0:enemies.filter(e=>e.intel&&s.time-e.intel.stamp<7&&sectorAt(e.intel.pos)===a).length;
    const line='<small>'+a.id+' / '+a.kind+'</small>'+a.name+(count?' · '+count:'');
    const css=(active===i?'here ':'')+(!menu&&s.advance&&s.front.zones.includes(i)?'hotzone':'');
    const action=menu?n>=0?'data-do="drop'+n+'"':'disabled':'data-do="nav'+i+'"';
    return '<button class="'+css+'" '+action+'>'+line+'</button>'
  }).join('');
  let tools;
  if(menu){
    tools='<p>选择行动路线，点亮色区域部署。默认从南港开始。</p>'+
     btn('advance','战区推进　/　沿线攻坚',pref.advance!==false)+btn('hold','原地驻守　/　第五波回港',pref.advance===false)+
     '<p>推进模式跟随青色导航，在圈内坚守。第三波射击红色中继，第五波到北部击败主宰。</p>'+btn('back','返回主菜单')
  }else{
    tools='<div class="stationList">'+stations.map(t=>'<button data-do="pin'+t.id+'"><b>'+
      sectors[t.zone].id+'　'+stationLabel(t)+'</b><small>'+(s.tactical&&t.id==='med'?'治疗 65 点生命 · 限两次':s.tactical&&t.id==='supply'?'当前弹种与轻型弹 · 限两次':(s.raid&&t.id==='scan'?'范围 42 米 · 9 秒 · 有声':t.info))+'</small></button>').join('')+'</div>'+
      btn('autoRoute','恢复任务导航',true)+btn('continue','继续行动')
  }
  if(!menu&&s.raid)tools=raidMap()+tools;
  return '<div class="brief"><div><div class="chart">'+zones+'</div><p>'+
    (menu?'北 ↑　04、05 天台互通，08 东北梯通往 09 高架。10 西北暗门通向商业街。':
    '青色为所在区，橙边为交战区，数字为敌情。点区域或设施导航，抵达后'+(touch()?'点提示使用设施。':'按 L 使用设施。')+'')+
    '</p></div><div>'+tools+'</div></div>'
}
