// Physical → logical keys. Conflicts swap both actions, so none are orphaned.
const clarity=(()=>{
  const palettes={standard:['#5ff3df','#ff624c','#ffcb68'],redGreen:['#63dcff','#ff9348','#ffed87'],
    blueYellow:['#55f4b0','#ff71be','#ffefdb'],high:['#00ffff','#ff5088','#ffec00']};
  const colors=()=>palettes[pref.colorMode]||palettes.standard;
  const inputDefaults={bindings:{},ads1:1,ads2:1,ads3:1,ads4:1,ads6:1,ads8:1};
  const hudDefaults={hudZoom:1,hudAlpha:1,immersion:false,colorMode:'standard',lowLife:.5};
  const defaults={...inputDefaults,...hudDefaults,captionAlpha:.92};
  const actions={W:'前进',S:'后退',A:'左移',D:'右移',ShiftLeft:'疾跑',Space:'跳跃',C:'蹲下',Z:'卧倒',AltLeft:'静步',
    Q:'左探头',E:'右探头',H:'换肩',J:'开火',R:'换弹',F:'互动',G:'机关',K:'治疗',U:'技能',V:'近战',
    T:'射击模式',Y:'射速',N:'侧挂',I:'检视',X:'爆发',L:'设施',O:'载具',B:'背包',M:'地图',P:'暂停',
    Digit1:'主武器',Digit2:'副武器',Digit3:'手枪',Digit4:'投掷物 1',Digit5:'投掷物 2',Digit6:'投掷物 3'};
  const names=Object.fromEntries(Object.entries(actions).map(([k,v])=>[k.length===1?'Key'+k:k,v]));
  const symbols={ControlLeft:'Ctrl',ControlRight:'R Ctrl',ShiftLeft:'Shift',ShiftRight:'R Shift',AltLeft:'Alt',AltRight:'R Alt',
    Tab:'Tab',Backquote:'\x60',Comma:',',Period:'.',Slash:'/',Backslash:'\\',Quote:"'",Semicolon:';',ArrowUp:'↑',ArrowLeft:'←',ArrowDown:'↓',ArrowRight:'→'};
  const allowed=k=>Object.hasOwn(names,k)||Object.hasOwn(symbols,k);
  const valid=(k,n)=>k==='bindings'?n&&typeof n==='object'&&!Array.isArray(n)&&Object.keys(n).every(allowed)&&
    new Set(Object.values(n)).size===Object.keys(n).length&&Object.values(n).every(v=>typeof v==='string'&&Object.hasOwn(n,v)):
    k==='colorMode'?typeof n==='string'&&Object.hasOwn(palettes,n):k==='immersion'?typeof n==='boolean':
    Number.isFinite(n)&&(k.startsWith('ads')?n>=.25&&n<=2.5:k==='hudZoom'?n>=.75&&n<=1.25:n>=(k==='hudAlpha'?.25:0)&&n<=1);
  const check=o=>Object.keys(defaults).every(k=>o[k]===undefined||valid(k,o[k]));
  function sanitize(o){for(const [k,v] of Object.entries(defaults))if(!valid(k,o[k]))o[k]=v}
  let last,reverse,waiting='';
  function physical(k){
    if(last!==pref.bindings){
      last=pref.bindings;reverse=Object.fromEntries(Object.entries(last).map(([a,b])=>[b,a]))
    }
    return reverse[k]||k
  }
  const code=k=>pref.bindings[k]||k;
  const short=k=>symbols[k]||k.replace(/^Key|^Digit/,'');
  const key=k=>short(physical(k));
  function hints(line){
    if(typeof line!=='string'||!/[A-Z]/.test(line))return line;
    return line.replace(/\b(WASD|Tab|Shift|Space|Alt|[A-Z])\b(?!\s*(?:货运|停机|雷达|码头|出口|通道|区|点|站|门))/g,m=>{
      if(m==='WASD')return Array.from(m,c=>key('Key'+c)).join('');
      const k=m.length===1?'Key'+m:m==='Shift'||m==='Alt'?m+'Left':m;
      return pref.bindings[k]?key(k):m
    })
  }
  function bindings(){
    waiting='';
    return '<details class="keyConfig"><summary>自定义键位</summary><p id="keyNote" role="status">选中动作后按新键。冲突自动互换，Esc 取消。</p><div>'+
      Object.entries(names).map(([k,v])=>'<button data-do="bind-'+k+'">'+v+'<kbd>'+key(k)+'</kbd></button>').join('')+'</div></details>'
  }
  function refresh(){
    for(const el of $$('.keyConfig button'))el.querySelector('kbd').textContent=key(el.dataset.do.slice(5))
  }
  function listen(k){
    if(!Object.hasOwn(names,k))return;
    refresh();waiting=k;$('#keyNote').textContent='等待按键 · '+names[k]+'　/　Esc 取消';
    $('[data-do="bind-'+k+'"] kbd').textContent='…'
  }
  function capture(e){
    if(!waiting)return false;
    if(panel!=='settings'||!$('.keyConfig')?.open){waiting='';return false}
    e.preventDefault();e.stopImmediatePropagation();
    if(e.repeat)return true;
    const k=waiting,next=e.code,old=physical(k),other=code(next),note=$('#keyNote');
    if(next==='Escape')note.textContent='已取消';
    else if(!allowed(next)||e.metaKey){note.textContent='此键保留，请换一个字母、数字 1–6、方向键或控制键';return true}
    else{
      const map={...pref.bindings,[next]:k,[old]:other};
      for(const n of Object.keys(map))if(map[n]===n)delete map[n];
      pref.bindings=map;save();
      note.textContent=names[k]+' → '+key(k)+(other!==k&&names[other]?'　/　'+names[other]+' → '+key(other):'')
    }
    waiting='';refresh();return true
  }
  function rarity(o){
    if(!o||o.task||o.evidence||o.owner==='loan')return '';
    return o.key.startsWith('relic')?'藏品':def(o).grade===3||itemCost(o,'value')>=2000?'高价值':''
  }
  const sensitivity=g=>pref.sensitivity*mix(1,pref['ads'+(g.power||1)]??1,p.aim);
  const caption=()=>pref.opaque?'#06141e':'rgba(3,15,26,'+pref.captionAlpha+')';
  const preview=()=>'<div class="clearPreview"><div><b>✚　86</b>　▣ 52　<span>◆ 目标　</span><i>▲ 敌方</i>　<strong>24</strong> / 90</div></div>';
  function sample(){
    const el=$('.clearPreview');if(!el)return;
    const [ally,foe,rare]=colors();
    el.style.cssText='--ally:'+ally+';--foe:'+foe+';--rare:'+rare+';--scale:'+pref.hudZoom+';--alpha:'+pref.hudAlpha;
    el.classList.toggle('minimal',pref.immersion)
  }
  function danger(a,w,h){
    if(!pref.lowLife||p.hp>=35||p.hp<=0||s.team?.me.dead||s.match?.me.dead)return;
    a.save();a.translate(w/2,h/2);a.scale(w/2,h/2);
    const fade=a.createRadialGradient(0,0,.68,0,0,1.21);
    fade.addColorStop(0,'transparent');fade.addColorStop(1,colors()[1]);
    a.fillStyle=fade;a.globalAlpha=.51*clamp((35-p.hp)/25)*pref.lowLife;a.fillRect(-1,-1,2,2);a.restore()
  }
  function plate(a,x,y,w,h,color){
    a.beginPath();a.roundRect(x,y,w,h,9);
    a.fillStyle='#051726e8';a.fill();a.strokeStyle='#bedfff4a';a.lineWidth=1;a.stroke();
    a.fillStyle=color;a.fillRect(x+12,y,w*.22,2)
  }
  function status({a,w,y,text,box,style,reserve,posture}){
    const [ally,foe,gold]=colors(),white='#f4faff',dim='#bed4df';
    const low=p.hp<=30,life=low?foe:white;
    const bullet=p.ammo[p.mode],cap=max(1,p.mag[p.mode]),warning=bullet<=max(1,cap*.2);
    const ink=warning?gold:white,factor=clamp((w-298)/564,.42,1);
    function block(right){
      a.save();a.translate(right?w-24-276*factor:24,y+5);
      a.scale(factor,factor);a.globalAlpha=low&&!right||warning&&right?max(.86,pref.hudAlpha):pref.hudAlpha;
      plate(a,0,-82,276,82,right?ink:low?foe:ally)
    }
    block(false);
    box(15,-55,17,5,life);box(21,-61,5,17,life);
    text(ceil(p.hp),39,-51,29,life,'left');text('生命',129,-50,12,dim,'right',true);
    a.beginPath();a.moveTo(146,-60);a.lineTo(155,-63);a.lineTo(164,-60);a.lineTo(164,-52);a.quadraticCurveTo(163,-46,155,-41);a.quadraticCurveTo(147,-46,146,-52);a.closePath();a.strokeStyle=ally;a.lineWidth=2;a.stroke();
    text(ceil(p.shield),171,-51,27,ally,'left');text(s.tactical?'护甲':'护盾',262,-50,12,dim,'right',true);
    for(let i=0;i<10;i++)for(const [x,value,col] of [[14,p.hp/100,life],[146,p.shield/max(1,p.limit),ally]]){
      box(x+i*11.6,-26,10.2,6,'#385164');box(x+i*11.6,-26,10.2*clamp(value*10-i),6,col)
    }
    if(s.tactical&&!pref.immersion){
      plate(a,0,-128,276,40,ally);
      text(posture,14,-108,14,white,'left',true);
      box(54,-110,61,5,'#385164');box(54,-110,.61*p.stamina,5,p.stamina<30?gold:ally);
      for(let i=0;i<4;i++)box(125+i*5,-105-i*3,3,4+i*3,p.noiseRadius>i*4?gold:'#537482');
      if(!s.lab){
        text('盔 '+(G.slots.head?.hp||0),151,-108,13,dim,'left',true);
        text(G.kg.toFixed(1)+'/40 kg',264,-108,13,G.tier>1?gold:dim,'right',true)
      }
    }else if(s.tactical&&(p.stamina<36||G.tier>1)){
      text((p.stamina<36?'体力 '+ceil(p.stamina)+'　':'')+(G.tier>1?'重装 '+G.kg.toFixed(1)+' kg':''),14,-99,15,gold,'left',true,true)
    }
    a.restore();block(true);
    text(guns[p.mode].name,16,-56,19,white,'left');
    text(p.reload?'换弹中':style+(p.mode===13?' · '+dialRPM(guns[13])+' RPM':''),16,-32,13,p.reload?gold:ally,'left',true);
    text(String(bullet).padStart(2,'0'),192,-48,bullet>99?34:40,ink,'right');
    text('/ '+reserve,260,-43,18,dim,'right');
    for(let i=0;i<24;i++){
      const x=16+i*10.24;
      box(x,-16,8.6,5,'#344e62');box(x,-16,8.6*clamp((p.reload||bullet/cap)*24-i),5,p.reload||warning?gold:ally)
    }
    if(!pref.immersion&&!pref.simple&&w>980){
      const line=s.team?'Tab  战绩':s.lab?'B  试装　Tab  报告':s.tactical?catalog[caliber(p.mode)].name+'　·　Tab 背包　K 治疗':'B  军械库';
      text(line,270,-137,14,white,'right',true,true)
    }
    a.restore()
  }
  function radar(a,meters,rad){
    if(!s.raid||s.raid.lesson)return;
    const [ally,,gold]=colors();
    function marker(pos,type,color,edge){
      const dx=(pos.x-p.pos.x)*meters,dz=(pos.z-p.pos.z)*meters,dist=hypot(dx,dz);
      if(dist>rad-7&&!edge||dist<6)return;
      const k=min(1,(rad-7)/dist);a.save();a.translate(dx*k,dz*k);a.rotate(p.yaw);
      a.lineWidth=2;a.strokeStyle=color;a.fillStyle='#041827';a.beginPath();
      if(type==='door')a.rect(-5,-5,10,10);
      else if(type==='event')a.arc(0,0,4,0,tau);
      else{a.moveTo(0,-6);a.lineTo(6,0);a.lineTo(0,6);a.lineTo(-6,0);a.closePath()}
      a.fill();a.stroke();
      if(type==='door'){a.fillStyle=color;a.fillRect(-2,-2,4,4)}
      a.restore()
    }
    for(const q of s.raid.pads)if(!q.need||town[q.need.id])marker(q.pos,'door',ally,false);
    if(!pref.immersion){
      for(const q of s.raid.tide?.events||[])if(!q.over)marker(q.pos,'event',gold,false);
      for(const site of localLoot(3)){
        if(!site.open||!site.items?.length||abs(p.pos.y-site.floor)>2||range(site.pos,p.pos)>15)continue;
        if(site.items.some(rarity))marker(site.pos,'loot','#fff',false)
      }
    }
    if(town.target)marker(town.target.pos,'goal',gold,true)
  }
  function track(r){
    if(r.holding)return '接应　'+min(8,r.progress).toFixed(1)+' / 8 秒';
    if(r.navigate==='off')return '已关闭路线引导';
    const q=r.tide?.events[+r.navigate.slice(4)];
    if(r.navigate.startsWith('tide')&&q&&!q.over)return q.name+'　'+(q.air?'等待着陆':q.action);
    if(r.navigate==='alt'&&!town[r.pads[1].need.id])return '先完成　'+r.pads[1].need.name;
    if(hasTask())return '已取任务物资　/　撤离交付';
    if(r.navigate==='gold')return r.gold.open?'航单已搜查':'搜查加密航单';
    if(r.navigate==='story'&&s.mission?.chapter)return '主线　/　'+career.stories[s.mission.chapter-1][0];
    if(r.navigate==='extra')return '临时撤离点　/　接应已就绪';
    return contracts[r.contract][0]+'　/　'+(r.eliteDown?'取回凭证':contracts[r.contract][1].split(' · ')[0])
  }
  return {defaults,hudDefaults,inputDefaults,check,sanitize,colors,bindings,listen,capture,
    key,code,hints,sensitivity,rarity,caption,sample,preview,status,radar,danger,track}
})();
