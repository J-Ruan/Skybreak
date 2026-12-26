// Local live-fire exercises. The port, navigation and damage code are shared
// with real deployments. Only the starting positions and objectives are authored.
const hunt=(()=>{
  const cards=[
    {name:'交叉火力',place:'港口码头',weather:3,x:0,z:14,limit:75,bonus:'未损失生命',
      tip:'重装机枪手掩护，突击兵尝试绕侧。利用掩体逐个接战，连续擦身的子弹可以迫使步兵低头。',
      units:[['h',0,-4],['r',-6,2],['r',4,2]]},
    {name:'切断支援',place:'集装箱区',weather:1,x:-40,z:12,limit:75,bonus:'阻止所有治疗',
      tip:'盾牌挡住正面，医疗兵会救治伤员。找侧面射角，命中正在施救的医疗兵可打断治疗。',
      units:[['d',-40,0],['r',-42,-2],['m',-38,-4]]},
    {name:'逆光锁定',place:'中央广场',weather:10,x:0,z:-58,limit:90,bonus:'30 秒内完成',
      tip:'狙击手在瞄准末段锁定地点。看到橙色光线时横移或回掩体，再利用对方的射击间隔反击。',
      units:[['s',-2,-82],['a',6,-66],['r',-6,-70]]}
  ];
  const labels={assist:'呼叫救治',heal:'治疗完成',interrupt:'治疗中断',pin:'受压低头',
    flank:'侧翼推进',cover:'掩护队友',lock:'锁定射线',kill:'被击倒',hurt:'生命受损',shot:'首次开火'};
  const teal='#7ff6df',orange='#ff995e';
  function available(l=s.lab){return l&&!l.training&&!l.trial&&!l.storeReturn&&!l.draft&&!l.yard}
  const button=()=>available()?btn('hunt-menu','猎网 · 实战演习',true):'';
  function create(i,id,cfg){
    return {i,id,cfg:{...cfg},card:cards[i],events:[],samples:[],units:[],next:0,
      heal:0,damage:0,pins:0,complete:false,ends:false,first:false}
  }
  function deploy(h){
    const {card:a,id,cfg}=h;
    p.pos.set(a.x,0,a.z);p.eye.set(a.x,1.72,a.z);
    p.pitch=-.027;p.yaw=0;p.safe=1.5;p.ground=true;
    G.slots.main=makeItem('w'+id,1,cfg);
    G.slots.main.rounds=derive(id,cfg).mag;
    if(id===14)G.slots.side=null;
    refreshGear();resetAmmo();
    s.wave=0;s.advance=false;s.total=0;s.gap=Infinity;s.queue='';
    for(const [code,x,z] of a.units){
      spawn(code,new V(x,1,z));
      const e=enemies.at(-1);
      e.huntIndex=h.units.length+1;e.phase=e.huntIndex*1.53;
      e.facing=atan2(a.x-e.pos.x,a.z-e.pos.z);
      if(h.i===1&&code==='r')e.hp=round(e.max*.54);
      h.units.push(e);s.total++;
      const b=groundAI.init(e);
      b.fire=1.52+.34*e.huntIndex;
      b.post=e.pos.clone()
    }
    sample(h);Sound.cue('start')
  }
  function record(type,e,n=0,origin=null){
    const h=s.hunt;
    if(!h||h.ends)return;
    if(type==='heal')h.heal++;
    if(type==='pin')h.pins++;
    if(type==='hurt')h.damage+=n;
    if(h.events.length>=180)return;
    h.events.push({type,unit:e?.huntIndex||0,time:s.time,n,
      ray:origin?[origin.x,origin.z,p.pos.x,p.pos.z]:null})
  }
  function sample(h){
    const row=o=>[o.pos.x,o.pos.z,max(0,ceil(o.hp)),o===p?p.yaw:o.facing];
    h.samples.push({t:s.time,positions:[row(p),...h.units.map(row)]});
    h.next=s.time+.15
  }
  function tick(){
    const h=s.hunt;
    if(h.ends)return;
    if(s.bullets&&!h.first){record('shot');h.first=true}
    for(const e of h.units){
      if(e.down)continue;
      if(e.hp<=0||!enemies.includes(e)){e.down=true;record('kill',e);continue}
      const act=e.ai.lock?'lock':e.age<.42?'':e.ai.mode==='flank'?'flank':e.ai.order==='cover'?'cover':'';
      if(act&&act!==e.act6&&(act==='lock'||s.time>=(e.log6||0))){
        record(act,e);e.log6=s.time+2
      }
      e.act6=act;
    }
    if(s.time>=h.next||h.events.at(-1)?.time===s.time)sample(h);
    if(p.hp<=0||s.time>=h.card.limit||!enemies.length){
      h.ends=true;h.complete=p.hp>0&&s.time<h.card.limit&&!enemies.length;
      h.bonus=h.complete&&[h.damage===0,!h.heal,s.time<=30][h.i];
      sample(h);Sound.quiet(true);crossfire.reset();
      finishPanel('猎网　/　战术复盘',report(h));
      replay(h)
    }
  }
  function hud({c,b,head,mob,lens,text,box}){
    const h=s.hunt,a=h.card,remaining=ceil(max(0,a.limit-s.time)),kills=a.units.length-enemies.length;
    const width=min(c*1.2,mob?282:336),x=c-width/2;
    box(x,head,width,41,'#061921ed');box(x,head,3,41,teal);
    text(a.name,x+14,head+20,16,'#ecffff','left',true);
    text('清除  '+kills+' / 3',c+12,head+20,15,teal,'center',true);
    text(clockText(remaining),x+width-13,head+20,16,remaining>15?'white':orange,'right');
    for(let i=0;i<3;i++)box(x+i*width/3,head+41,width/3-2,3,i<kills?teal:'#496165');
    if(!lens&&!pref.simple&&b>220){
      const line=h.events.at(-1);
      const recent=line&&line.unit&&s.time-line.time<1.35&&['interrupt','pin','heal'].includes(line.type);
      const note=recent?roster[h.units[line.unit-1].code][0]+' · '+labels[line.type]:'加分目标  /  '+a.bonus;
      const missed=[h.damage>0,h.heal>0,s.time>30][h.i];
      text(note,c,head+62,14,recent?orange:missed?'#afbdc2':'#f9e0b4','center',true,true)
    }
  }
  function name(h,i){
    if(!i)return '你';
    return unitName(h.card,i)
  }
  function unitName(card,i){
    const code=card.units[i-1][0];
    return roster[code][0]+(card===cards[0]&&code==='r'?(i===2?' A':' B'):'')
  }
  function data(){
    const l=s.lab||s.hunt;return {id:l.id,cfg:{...l.cfg}}
  }
  function menu(){
    const {id}=data();
    const items=cards.map((a,i)=>'<button class="hc6" data-do="hunt-'+i+'">'+
      '<canvas width="448" height="240" aria-hidden="true"></canvas>'+
      '<span>0'+(i+1)+'　/　'+a.place+'　·　'+a.limit+' 秒</span><b>'+a.name+'</b>'+
      '<em>'+a.tip+'</em><strong>进入演习　↗</strong></button>').join('');
    sheet('hunt','猎网　/　实战演习','<div class="hunt6"><p>带入试装副本 <b>'+guns[id].name+'</b>　·　清除三名敌人　·　不消耗库存，不计成长</p>'+
      '<div class="hCards6">'+items+'</div><footer>'+btn('hunt-lab','返回靶场')+
      btn('menu','返回基地')+'</footer></div>');
    $$('.hc6 canvas').forEach((el,i)=>plot(el,cards[i]))
  }
  function report(h){
    const grade=h.complete?h.bonus?'S':'A':'—',title=h.complete?'区域肃清':p.hp<=0?'演习阵亡':'演习超时';
    const tip=h.complete&&h.bonus?'额外目标已达成。试试换一把枪，对比交火路线。':h.card.tip;
    return '<div class="hunt6"><header><b>'+grade+'</b><strong>'+h.card.name+'　/　'+title+'</strong><span>'+
      (h.bonus?'已达成':'未达成')+' · '+h.card.bonus+'</span></header>'+
      '<div class="logs6"><div><canvas id="route6" width="720" height="414" aria-label="本场俯视路线回放"></canvas>'+
      '<div class="play6"><button type="button" id="play6">回放</button><output id="time6"></output><input id="seek6" aria-label="回放时间" min="0" max="'+(h.samples.length-1)+'" value="'+(h.samples.length-1)+'" type="range"></div>'+
      '<small>青色为你，橙色为对手，红线为来袭方向　·　点选事件定位</small></div>'+
      '<aside><div id="events6"></div><p>'+tip+'</p></aside></div>'+
      '<div class="facts6">'+[['用时',s.time.toFixed(1)+' s'],['清除',3-enemies.length+' / 3'],['命中',s.bullets?round(s.hits/s.bullets*100)+'%':'—'],['压制敌人',h.pins],['生命损失',h.damage]].map(([k,v])=>'<span>'+k+'<b>'+v+'</b></span>').join('')+'</div>'+
      '<footer>'+btn('hunt-'+h.i,'再来一次',true)+btn('hunt-menu','换个场景')+btn('hunt-lab','返回靶场')+btn('menu','返回基地')+'</footer></div>'
  }
  function replay(h){
    const bar=$('#seek6'),list=$('#events6'),canvas=$('#route6');
    list.innerHTML=h.events.map((e,i)=>'<button data-event6="'+i+'"><time>'+e.time.toFixed(1)+' s</time>'+
      name(h,e.unit)+' · '+(e.type==='hurt'&&e.unit?'击中你':labels[e.type])+(e.n?' −'+e.n:'')+'</button>').join('')||'<p>本场没有交火记录</p>';
    const play=$('#play6');
    let handle=0,lastShown=-2;
    function show(selected=-1){
      const n=+bar.value,t=h.samples[n].t;
      $('#time6').textContent=t.toFixed(1)+' s';
      const last=selected>=0?selected:h.events.findLastIndex(e=>e.time<=t);
      if(last!==lastShown){
        for(const item of list.children)item.classList.toggle('live6',+item.dataset.event6===last);
        if(selected<0)list.scrollTop=max(0,(last-2)*(list.firstElementChild?.offsetHeight||38));
        lastShown=last
      }
      plot(canvas,h.card,h,n,last)
    }
    function stop(){
      cancelAnimationFrame(handle);handle=0;play.textContent='回放'
    }
    play.onclick=()=>{
      if(handle){stop();return}
      if(bar.value===bar.max){bar.value=0;show()}
      play.textContent='暂停';
      const start=performance.now()-h.samples[+bar.value].t*1000;
      function animate(now){
        if(!modal.open||!bar.isConnected||s.hunt!==h){stop();return}
        const elapsed=(now-start)/1000;
        let i=+bar.value;
        while(h.samples[i+1]?.t<=elapsed)i++;
        if(i!==+bar.value){bar.value=i;show()}
        if(i===h.samples.length-1)stop();else handle=requestAnimationFrame(animate)
      }
      handle=requestAnimationFrame(animate)
    };
    bar.oninput=()=>{stop();show()};
    list.onclick=e=>{
      const item=e.target.closest('[data-event6]');if(!item)return;
      const i=+item.dataset.event6,t=h.events[i].time;
      stop();bar.value=h.samples.findIndex(q=>q.t>=t);show(i)
    };
    show();list.scrollTop=list.scrollHeight
  }
  // Overhead schematic from the actual collision boxes. Fit the entire
  // encounter, including any player detour, with a stable scale when seeking.
  function plot(canvas,card,h=null,n=0,last=-1){
    const a=canvas.getContext('2d'),w=canvas.width,d=canvas.height;
    const starts=[[card.x,card.z,100,0],...card.units.map(([,x,z])=>[x,z,100,PI])];
    const points=h?h.samples.flatMap(row=>row.positions):starts;
    const xs=points.map(r=>r[0]),zs=points.map(r=>r[1]);
    const x0=min(...xs),x1=max(...xs),z0=min(...zs),z1=max(...zs);
    const scale=min(w/(x1-x0+12),d/(z1-z0+12));
    const X=x=>w/2+scale*(x-(x0+x1)/2),Z=z=>d/2+scale*(z-(z0+z1)/2);
    a.lineWidth=1;a.fillStyle='#091f2a';a.fillRect(0,0,w,d);
    a.fillStyle='#81abb316';
    for(let x=X(0)%(scale*4);x<w;x+=scale*4)a.fillRect(x,0,1,d);
    for(let y=Z(0)%(scale*4);y<d;y+=scale*4)a.fillRect(0,y,w,1);
    for(const b of walls){
      if(b.off||b.car||b.h<.52||b.lo>1.7||b.floor)continue;
      const x=X(b.x-b.w),z=Z(b.z-b.d),u=2*b.w*scale,v=2*b.d*scale;
      if(x>w||z>d||x+u<0||z+v<0)continue;
      a.fillStyle=b.h>1.7?'#34515e':'#203c47';a.strokeStyle='#7fadb75c';
      a.fillRect(x,z,u,v);a.strokeRect(x,z,u,v)
    }
    const frame=h?h.samples[n].positions:starts;
    a.font='bold '+(h?18:16)+'px sans-serif';a.textAlign='center';
    frame.forEach(([x,z,hp,yaw],i)=>{
      const col=i?orange:teal,px=X(x),pz=Z(z);
      if(h){
        a.strokeStyle=col;a.lineWidth=i?2:4;a.beginPath();
        for(let j=0;j<=n;j++){
          const r=h.samples[j].positions[i];
          a.lineTo(X(r[0]),Z(r[1]))
        }
        a.stroke()
      }
      a.save();a.translate(px,pz);a.rotate(i?PI-yaw:yaw);
      a.fillStyle=col+'29';a.beginPath();a.moveTo(0,0);
      if(hp>0){a.arc(0,0,42,-2.1,-1.04);a.fill()}
      a.restore();
      a.fillStyle=hp>0?col:'#798b90';a.lineWidth=3;a.strokeStyle='#07161c';
      a.beginPath();a.arc(px,pz,h?9:8,0,tau);a.fill();a.stroke();
      if(hp<=0){a.fillStyle='#fff';a.fillText('×',px,pz+6)}
    });
    const hit=h?.events[last];
    if(hit?.ray&&h.samples[n].t-hit.time<.55){
      const [x,z,u,v]=hit.ray;
      a.strokeStyle='#ff5461';a.lineWidth=3;a.beginPath();
      a.moveTo(X(x),Z(z));a.lineTo(X(u),Z(v));a.stroke()
    }
    // Keep callouts clear of the other markers even when two units meet.
    if(!h&&canvas.clientWidth<170)return;
    const used=frame.map(([x,z])=>[X(x),Z(z),11]);
    frame.forEach(([x,z,hp],i)=>{
      const label=h?name(h,i)+' '+hp:i?unitName(card,i):'起点';
      const half=a.measureText(label).width/2+5;
      const px=X(x),pz=Z(z);
      let lx,y;
      for(const [dx,dz] of [[0,-24],[0,24],[1,0],[-1,0],[1,-24],[-1,-24],[1,24],[-1,24],[0,-48],[0,48],[0,-72],[0,72]]){
        lx=clamp(px+dx*(half+16),half,w-half);y=clamp(pz+dz,12,d-12);
        if(!used.some(([u,v,r])=>abs(u-lx)<half+r&&abs(v-y)<22))break
      }
      if(abs(y-pz)>25||abs(lx-px)>half){
        a.strokeStyle='#b8dedb99';a.lineWidth=1;
        a.beginPath();a.moveTo(px,pz);a.lineTo(clamp(px,lx-half+2,lx+half-2),y);a.stroke()
      }
      used.push([lx,y,half]);a.lineWidth=4;a.strokeStyle='#07161c';
      a.strokeText(label,lx,y+6);a.fillStyle='#edffff';a.fillText(label,lx,y+6)
    })
  }
  function action(k){
    if(!k.startsWith('hunt-'))return false;
    if(!available()&&!s.hunt)return true;
    if(k==='hunt-menu'){menu();return true}
    const gun=data();
    if(k==='hunt-lab'){
      if(s.lab)proceed();else start('range',gun);
      return true
    }
    const i=Number(k.slice(5));
    if(cards[i])start('range',{...gun,hunt:i,seed:632+i,weather:cards[i].weather});
    return true
  }
  return {create,available,deploy,record,tick,hud,button,action,menu}
})();
