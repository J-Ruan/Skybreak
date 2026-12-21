function brief9(){
  const wide=menuMode==='royale',fmt=formats[menuMode];
  sheet('brief9',fmt.name+'　 /　'+fmt.place,
    '<h4>OFFLINE　 ·　 '+(wide?'最后一人　/　单人自由混战':'断讯行动　/　5 对 5')+'</h4>'+
    (wide?'<p>M 看航线、标点。空格离机，用 WASD 或摇杆调整滑翔方向，自动开伞。F 快取，瞄门开关，低头取物，G 切换门或近箱。B 选箱、保留主枪或主动换枪，橙架武器、蓝柜护甲、红柜救护、绿箱补弹，K 治疗。长按 O 上车，T 切换视角。圈外持续受伤。</p>':
    '<p>4 局后换边，先到 5 分获胜。4 比 4 时再各攻一次。B 购买，G 放下干扰器，F 拾取。在标线内长按 F 部署 3 秒或靠近装置长按 5 秒解除。按住期间保持静止。</p><p>Z 仍为卧倒。数字 4 / 5 集合 A / B，6 固守，7 跟随。阵亡后按空格切换队友。</p>')+
    '<p>仅用局内装备。正式比赛正常结束计入档案，练习与填写种子的比赛不计成长。</p><div class="l9">'+
    fmt.people.map(n=>btn('deploy9-'+n,'正式 · '+n+' 人',true)).join('')+'</div><hr><div class="l9"><input id="seed9" maxlength="9" inputmode="numeric" placeholder="复试种子（可选）">'+
    (wide?'<select id="front9" aria-label="练习天气"><option value="-1">默认天气</option>'+climate.options()+'</select>':'')+
    fmt.people.map(n=>btn('trial9-'+n,'练习 · '+n+' 人')).join('')+btn('menu','返回基地')+'</div>')
}
function action9(k){
  if(panel==='brief9'&&/^(deploy|trial)9-/.test(k)){
    const st=$('#seed9').value.trim();
    if(st&&!/^\d{1,9}$/.test(st)){ $('#seed9').value='';$('#seed9').placeholder='请输入数字';return true }
    start(menuMode,{practice:k.startsWith('trial'),seed:st?+st:undefined,weather:+($('#front9')?.value??-1),n:+k.split('-')[1]});return true
  }
  const m=s.match;if(!m)return false;
  if(k==='quit9'){m.finish(m.wide&&m.me.dead?'战败':'放弃');return true}
  if(k.startsWith('buy9-')){shop9(m,m.buy(+k.slice(5))?'已调整装备':'额度不足');return true}
  if(k.startsWith('order9-')){m.command(+k.slice(7));proceed();return true}
  if(k==='skip9'){m.skip();proceed();return true}
  if(k==='zoom9'){m.zoom=m.zoom===2?1:2;map9(m);return true}
  if(k.startsWith('select9-')){
    const q=m.options[+k.slice(8)];
    if(q){m.chosen=m.near=q;bag9(m)}
    return true
  }
  if(k==='keep9'||k==='swap9'){m.take(m.me,m.near,k==='keep9'?'keep':'swap');m.check=0;proceed();return true}
  if(k==='pack'){key9('KeyB');return true}
  if(k.startsWith('drop9-')){m.discard(+k.slice(6));bag9(m);return true}
  return false
}
function key9(code){
  const m=s.match;
  if(['Escape','KeyP'].includes(code))return false;
  if(code==='KeyM'){map9(m);return true}
  if(m.me.dead){
    if(code==='Space')m.follow(true);
    if(code==='Enter'&&m.wide)m.finish('战败');
    return true
  }
  if(code==='KeyB'||code==='Tab'){
    if(!m.wide)shop9(m);else if(!m.me.air&&!s.driver){m.openLoot();bag9(m)}
    return true
  }
  if(m.me.air){
    if(code==='Space')m.jump(m.me);
    if(keys[code])input[keys[code]]=true;
    return true
  }
  if(m.wide&&code==='KeyG'){m.cycle();return true}
  if(!m.wide){
    if(code==='KeyG'){m.drop(m.me);return true}
    if(/^Digit[4567]$/.test(code)){m.command(+code.at(-1)-4);return true}
  }
  return !m.live||['KeyG','KeyX','KeyL','KeyU'].includes(code)
}
function controls9(m){
  const bar=document.createElement('div');bar.id='commands9';overlay.append(bar);
  for(const [key,label] of [['KeyM','地图'],['KeyF','互动'],['KeyB',m.wide?'背包':'购买'],[m.wide?'Enter':'KeyG',m.wide?'结算':'交接'],...(m.wide?[['KeyG','切换']]:[])]){
    const el=document.createElement('button');el.textContent=label;el.dataset.key=key;bar.append(el);
    // Opening a dialog on pointerdown lets the same tap hit its backdrop.
    if(key==='KeyF')pointer(el,()=>{
      if(m.me.dead||m.me.air)key9('Space');else input.use=true
    },()=>{},()=>{input.use=false});
    else el.onclick=()=>{if(state==='play'&&s.match===m)key9(key)}
  }
  m.bar=bar
}
function shop9(m,msg=''){
  const {me,phase}=m;
  sheet('shop9','断讯行动　/　'+(m.attack?'防守':'进攻')+' · '+clockText(m.deadline-s.time),
    (phase==='buy'?'<div class="l9"><b>可用 '+me.cash+'</b>　'+guns[me.weapon].name+'　轻甲 + 头盔　'+msg+
    btn('buy9-14','撤销本次购买')+btn('buy9-'+(me.budget>=2500?3:8),'推荐组合')+'</div>'+
    '<div id="arms9">'+price9.map((cost,i)=>'<button data-do="buy9-'+i+'" '+(me.weapon===i?'class="chosen"':'')+(cost>me.budget?' disabled':'')+'>'+itemPicture('w'+i)+guns[i].name+'<i>'+(cost||'免费副武器')+'</i></button>').join('')+'</div>':'')+
    '<div class="l9">'+['4 集合 A','5 集合 B','6 固守','7 跟随'].map((v,i)=>btn('order9-'+i,v)).join('')+
    (m.practice&&phase==='buy'?btn('skip9','跳过整备'):'')+btn('continue','返回战场',true)+'</div><p>战术面板暂停本地时钟　·　G 交接干扰器　/　长按 F 互动</p>')
}
function bag9(m){
  const local=o=>def(o).name+(o.mods?' · '+o.rounds+' 发 '+def({key:caliber(def(o).gun)}).name+' · '+guns[def(o).gun].kind+' '+itemCost(o).toFixed(1)+' kg '+Object.values(o.mods).map(q=>def(q).name).join(' '):o.hp!=null?' '+o.hp+' 耐久':' ×'+o.n);
  sheet('load9','随身装备 · '+G.kg.toFixed(1)+' / 40 kg',
    (m.near&&!s.driver&&m.near.items.length?'<div class="l9">'+m.options.map((q,i)=>btn('select9-'+i,q.kind+' '+range(q.pos,p.pos).toFixed(1)+'m',q===m.near)).join('')+
     '</div><p>'+m.near.items.map(local).join('　')+'</p><div class="l9">'+btn('keep9','保留主枪 · 取补给',true)+btn('swap9','换枪并取补给')+'</div>':'')+
    '<p>'+Object.values(G.slots).filter(Boolean).map(local).join('　')+'</p><h4>点选丢在脚边　·　K 治疗　/　F 拾取</h4><div id="arms9">'+G.bag.map((o,i)=>o?'<button data-do="drop9-'+i+'">'+itemPicture(o.key)+local(o)+'</button>':'').join('')+'</div>'+btn('continue','返回',true))
}
function results9(r){
  const a=r.match;if(!a||!expedition(r.mode)||r.result==='中断放弃')return '';
  const head='<h4>'+formats[r.mode].place+'　/　'+r.kills+' 淘汰　'+round(r.damage)+' 有效伤害　'+round(r.far||0)+' m 最远</h4>';
  if(r.mode==='defuse')return head+'<b>'+a.score.join('　∶　')+'　　部署 '+a.plant+'　解除 '+a.disarm+'</b>'+rows(a.rounds.map(([side,win,why,sec,b,c],i)=>['R'+(i+1)+' '+(side?'守':'攻')+' · '+(win?'负':'胜'),reasons9[why]+' · '+sec+'s　'+b+' → '+c]));
  return head+'<b>名次 '+(a.rank||'—')+' / '+a.n+'　存活 '+clockText(a.lived)+'　进圈 '+a.inside+' 次</b><p>'+escapeText(r.death||'')+'</p>'+
    rows(a.places.map(([t,x,z],i)=>[i?'淘汰':'着陆',clockText(t)+' · '+x+' / '+z]))+
    rows(a.zones.map(([t,x,z,r],i)=>['圈 '+(i+1)+' · '+clockText(t),x+' / '+z+'　R '+r+' m']))
}
function map9(m){
  sheet('map9',m.format.place+'　 /　'+(m.wide?'点图标记 · 预告圈虚线':'◆ 队友　◎ 装置'),
    '<canvas id="map9" width="800" height="800"></canvas><div class="l9">'+btn('zoom9','缩放 ×'+(m.zoom===2?1:2))+btn('continue','返回战场',true)+'</div>');
  const canvas=$('#map9'),paint=()=>plot9(canvas.getContext('2d'),m,0,0,800,true);
  const {x,z,scale}=paint();
  canvas.onclick=e=>{
    const rect=canvas.getBoundingClientRect();
    m.pin=m.world.nav.nearest(point9(x+((e.clientX-rect.left)/rect.width-.5)*800/scale,z+((e.clientY-rect.top)/rect.height-.5)*800/scale));paint()
  }
}
function plot9(a,m,left,top,size,full=false){
  const w=m.world,zoom=full?m.zoom||1:1,scale=size*.98*zoom/(w.edge*2),user=m.me.dead?m.follow()||m.me:m.me;
  const x=zoom===1?0:clamp(user.pos.x,-edge/2,edge/2),z=zoom===1?0:clamp(user.pos.z,-edge/2,edge/2),f=size/scale/800;
  a.save();a.beginPath();a.rect(left,top,size,size);a.clip();a.fillStyle='#091727df';a.fillRect(left,top,size,size);
  a.translate(left+size/2,top+size/2);a.scale(scale,scale);a.translate(-x,-z);
  function dot(pt,r,col){a.beginPath();a.arc(pt.x,pt.z,r,0,tau);a.fillStyle=col;a.fill()}
  function name(t,x,z,col='#fff'){
    a.font='bold '+(full?21:71)*f+'px sans-serif';a.textAlign='center';a.lineWidth=4*f;a.strokeStyle='#04182a';
    a.strokeText(t,x,z);a.fillStyle=col;a.fillText(t,x,z)
  }
  a.fillStyle='#15313e';a.fillRect(-edge,north,edge*2,south*2);
  a.fillStyle='#45606a';for(const [x,z,a1,d] of w.paths)a.fillRect(x-a1/2,z-d/2,a1,d);
  for(const b of w.walls){
    if(b.off||b.lo>2||b.car||b.step)continue;
    a.fillStyle=b.sea?'#13718f':b.part?'#db9d5a':'#799498';a.fillRect(b.x-b.w,b.z-b.d,max(f,2*b.w),max(f,2*b.d))
  }
  for(const v of fleet.cars)if(v.hp)dot(v,full?4:9,'#ffcb74');
  if(m.wide){
    const [start,end]=m.flight;
    a.strokeStyle='#ffa641';a.lineWidth=4*f;a.beginPath();a.moveTo(start.x,start.z);a.lineTo(end.x,end.z);a.stroke();
    for(const [i,q] of [m.circle,m.next].entries())if(q){
      a.beginPath();a.arc(q.x,q.z,q.r,0,tau);a.strokeStyle=i?'#fff':'#38aaff';a.lineWidth=(full?3:9)*f;
      a.setLineDash(i?[12*f,8*f]:[]);a.stroke()
    }
    for(const drop of m.drops)dot(drop.pos,9*f,'#ff7728')
  }else{
    const b=m.bomb;
    w.pads.forEach((q,i)=>name(i?'B':'A',q.x,q.z,'#ffb04a'));
    if(m.armed||m.attack===0&&m.live&&!b.owner)dot(b.pos,22*f,'#ffc366')
  }
  if(full)for(const [i,[title,x,z,risk]] of w.poi.entries()){
    name(title+(risk?' · '+risk:''),x,z-10*f,risk==='高'?'#ffc383':'#e1faff');
    if(m.wide){name(districts5[i][1],x,z+13*f,'#9aede3');dot(w.rooms[i].entry,6*f,'#ffbb67')}
  }
  if(m.pin)dot(m.pin,18*f,'#ff7d2d');
  for(const u of m.players)if(!u.dead&&(u===user||u.side===user.side))dot(u.pos,(full?8:19)*f,u===user?'#fff':'#52e9ed');
  a.translate(user.pos.x,user.pos.z);a.rotate(user.id?PI-user.actor.facing:p.yaw);a.fillStyle='#fff';
  a.beginPath();a.moveTo(0,-46*f);a.lineTo(-18*f,-17*f);a.lineTo(18*f,-17*f);a.fill();
  a.restore();return {x,z,scale}
}
function hud9(m,{a,w,h,c,b,box,ring,text,marker,project,vertical,mob}){
  const {wide,me,phase,bomb:q,world:map}=m,small=vertical||w<1010,fg='#ebf7fa',blue='#56ebf1',amber='#ffae54',bg='#061825da';
  const label=(v,x,y,n=16,col=fg,align='center')=>text(v,x,y,n,col,align,true,true);
  const badge=(v,x,y,col=fg,n=16)=>{
    n=min(n,floor((w-32)/max(1,v.length)));
    const l=min(w-12,max(80,v.length*n+20));box(x-l/2,y-15,l,30,bg);label(v,x,y,n,col)
  };
  const band=mob&&touchPlan.caption(),mapBox=s.driver?band?.driveMap:band?.radar;
  const pixelScale=W/w;
  if(p.aim<.65){
    if(mapBox)plot9(a,m,mapBox.x/pixelScale,mapBox.y/pixelScale,mapBox.size/pixelScale);
    else plot9(a,m,15,vertical?96:15,vertical?118:161)
  }
  drawIncoming(a,c,b,text);
  const width=vertical?282:408;
  box(c-width/2,13,width,65,bg);box(c-width/2,13,width*.5,3,blue);box(c,13,width*.5,3,amber);
  const clock=clockText(m.deadline-s.time),ally=m.players.filter(u=>u.side===0);
  function mark(pos,name,col){
    const [x,y,off]=project(pos);
    if(off||x<0||x>w||y<85||y>h-65)return;
    marker(name,x,y,15,col)
  }
  let hint='';
  if(!wide){
    label((m.attack?'▣ 守':'▲ 攻')+'   '+m.score[0],c-width*.33,34,21,blue);
    label(m.score[1]+(m.attack?'   ▲ 攻':'   ▣ 守'),c+width*.33,34,21,amber);
    label('R'+m.round+'   '+clock,c,33,18);
    for(const u of m.players){
      const x=c+width*(u.side?.33:-.33)+(u.id%5-2)*15;
      label(u.dead?'×':u===q.owner&&u.side===0?'◉':'◆',x,60,13,u.dead?'#778085':u.side?amber:blue)
    }
    label(phase==='buy'?'整备 · '+me.cash:phase==='brief'?'回合简报':m.armed?'⚡ '+(q.site?'B':'A')+' 信号':'未部署',c,60,15,m.armed?amber:fg);
    for(const u of ally)if(!u.dead&&u.id&&u.id!==m.observe)mark(u.actor.pos.clone().add(new V(0,1.1,0)),(u===q.owner?'◎ ':'◆ ')+u.name,blue);
    for(const [i,v] of map.pads.entries())mark(v.clone().add(new V(0,2,0)),(i?'B':'A')+' · '+round(range(v,camera.position))+'m',amber);
    if(m.armed||q.state==='drop'&&!m.attack)mark(q.pos.clone().add(new V(0,.77,0)),'◎ 干扰器',amber);
    if(m.radio?.until>s.time)badge(m.radio.name+' · '+m.radio.text,c,96,blue,small?13:15);
    if(phase==='buy')hint='B　购买 / 指令　·　'+(me===q.owner?'你携带干扰器':'免费 K9 + 轻甲');
    else if(phase==='brief')hint=s.msg;
    else if(q.owner===me)hint=map.pads.some(v=>abs(v.x-p.pos.x)<4.54&&abs(v.z-p.pos.z)<4.48)?'长按 F · 保持静止部署':'携带干扰器　·　G 交给队友';
    else if(q.state==='drop'&&!m.attack)hint='F　取回装置　'+round(range(p.pos,q.pos))+'m';
    else if(m.armed)hint=m.attack?'靠近干扰器长按 F 解除':'守住信号';
    if(q.task){
      const t=q.task,rate=clamp((s.time-t.start)/(t.end-t.start));
      if(!t.u.id||!t.u.side||range(p.pos,t.u.pos)<12){
        ring(c,b,34,amber,4,rate);hint=t.u.name+' · '+(m.armed?'解除':'部署')+'　'+round(100*rate)+'%'
      }
    }
  }else{
    const outside=range(me.pos,m.circle)-m.circle.r;
    label('存活 '+m.alive().length+' / '+m.n+'　　'+clock+'　　淘汰 '+me.kills,c,33,17);
    const dist=range(p.pos,m.next||m.circle);
    label(m.stage<0?(mob?'航线 · 地图标点 / 高风险橙字':'航线 · M 标点　/　高风险橙字'):'第 '+(m.stage+1)+' 圈 · '+(phase==='wait'?'等待':'收缩')+'　'+(outside>0?'圈外 ':'圈内 ')+round(abs(outside))+'m',c,60,15,outside>0?amber:blue);
    if(m.stage>=0){
      const goal=m.next||m.circle;
      a.save();a.translate(c,103);a.rotate(atan2(goal.x-p.pos.x,p.pos.z-goal.z)-(s.driver?.yaw??p.yaw));
      a.fillStyle=amber;a.beginPath();a.moveTo(0,-16);a.lineTo(-7,6);a.lineTo(7,6);a.fill();a.restore();
      label('下圈 '+max(0,ceil(dist-goal.r))+' m',c+24,104,14,fg,'left')
    }
    if(outside>0&&!me.dead){a.strokeStyle='#4195f7af';a.lineWidth=15;a.strokeRect(0,0,w,h);hint='圈外 · 每秒 −'+m.dps+' HP'}
    if(me.air)hint=me.air===1?'空格　离机　·　M 标点':'滑翔　·　WASD 调整　'+ceil(me.pos.y)+' m';
    if(m.near&&!me.dead&&!s.driver)hint='F　'+m.near.label;
    if(G.med)hint='治疗中　'+G.med.left.toFixed(1)+' s';
    for(const d of m.drops)mark(d.pos.clone().add(new V(0,6,0)),'空投　'+round(range(p.pos,d.pos))+' m',amber)
  }
  if(m.pin)mark(m.pin.clone().add(new V(0,3,0)),'▼ '+round(range(p.pos,m.pin))+' m',amber);
  if(me.dead){
    const v=m.follow();
    hint='观战 '+(v?.name||'等待')+'　空格切换　'+(wide?'#'+me.rank+' · Enter 结算':'下一回合重新出场')
  }else if(m.door&&!m.used&&!m.near)hint='F　'+(m.door.b.off?'关闭':'开启')+'卷门'+(wide&&m.targets?.length>1?' · G 切换':'');
  if(mob)hint=hint.replace('B　购买 / 指令','点购买 / 指令').replace('空格　离机','点离机').replace('空格切换','点切换').replace('Enter 结算','点结算').replace('WASD','摇杆').replace('M 标点','地图标点')
    .replace('G 交给队友','点交接').replace('G 切换','点切换').replace('长按 F','长按互动').replace('F　','互动 · ');
  if(hint){
    const limit=band?floor((band.width/pixelScale-20)/hint.length):Infinity;
    badge(hint,c,band?band.hintY/pixelScale:mob&&vertical?h*.58:h*.69,amber,min(small?16:17,limit))
  }
  if(s.msgT&&s.msg!==hint&&!s.driver&&!Sound.urgent())badge(s.msg,c,vertical?h*.31:143);
  if(!pref.simple&&!small&&!mob)for(const [i,[t,v]] of m.feed.slice(0,4).entries())if(t>s.time-4)label(v,w-25,110+i*22,14,fg,'right');
  if(!me.dead&&!s.driver&&!me.air){
    const y=band?band.bottomY/pixelScale-30:h-(mob?38:56),width=mob?282:402;
    box(c-width/2,y-23,width,48,bg);box(c-width/2,y+21,width*me.hp/100,4,me.hp<28?amber:blue);
    label('HP '+ceil(me.hp)+'　▣ '+p.shield,c-width*.31,y,16,fg);
    label(guns[p.mode].name,c+12,y,16,blue);
    label(p.ammo[p.mode]+' / '+p.reserve[p.mode],c+width*.33,y,18);
    if(!mob)label(wide?'M 战区图　 B 背包　 K 治疗　 F 搜集　 O 载具':'B 装备 / 指令　 4 · 5 集合 A / B　 6 固守　 7 跟随',c,h-14,13);
  }
  const buttons=m.bar.children;
  hudControl(buttons[1],undefined,me.dead?'切换':me.air?'离机':wide?'互动':m.armed&&m.attack?'解除':'互动');
  hudControl(buttons[2],me.air||me.dead||s.driver,wide?'背包':phase==='buy'?'购买':'指令');
  if(wide)hudControl(buttons[4],me.air||me.dead||s.driver||!(m.targets?.length>1));
  hudControl(buttons[3],wide?!me.dead:q.owner!==me);
  if(touch()){
    $('[data-touch=medicine]').hidden=!wide;
    $('[data-touch=rail]').hidden=!wield().cfg.rail
  }
}
