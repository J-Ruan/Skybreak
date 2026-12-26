// All interaction checks use the same ground graph, line-of-sight test and
// input stream as loot. Physical quest pieces belong to one deployment.
const missions=(()=>{
  const wall=[],models=new Map();
  function clear(){
    for(const m of models.values())m.visible=false;
    for(const q of wall)q.off=true;
    if(s.mission?.vaultDoor)navVersion++;
    s.mission=null
  }
  function marker(id,name,x,y,z,kind='station'){
    const q=clearSpot(new V(x,y,z),4);
    return {id,name,floor:q.y,pos:q.clone().add(new V(0,.8,0)),kind}
  }
  const has=k=>G.bag.some(o=>o?.evidence===k&&o.run===s.run.id);
  function start(){
    const chapter=s.run.chapter;
    if(!chapter&&(!s.raid||s.raid.practice))return;
    const m=s.mission={chapter,stage:0,hold:0,download:0,active:false,passed:false,objects:[],hidden:[],found:[],key:false};
    const add=(...args)=>m.objects.push(marker(...args));
    if(chapter===1)add('black','查验货板 · HX-17',-3,0,7,'case');
    if(chapter===2)add('data','接入 L2 终端',3,4,-103);
    if(chapter===3){
      add('chart','核对 19 号病历',-40,0,-100);
      add('signal','比对特工信标',-43,0,-105,'case')
    }
    if(chapter===5){
      add('truck','启动运输车',-40,0,11,'truck');
      m.cart=m.objects[0];m.hp=120;m.stop=0;m.wheels=0;m.nodes=[];
      const nav=groundAI.graph(.48);
      let prev=m.cart.pos.clone();prev.y=m.cart.floor;
      for(const [i,x] of [-31,-22,-12].entries()){
        const end=clearSpot(new V(x,0,12)),path=nav.search(prev,end);
        m.nodes.push(...path.map(pos=>({pos:pos.clone()})),{pos:end,check:i+1});
        prev=end
      }
    }
    if(chapter===6)add('radio','启动港区电台',-5,0,4);
    if(s.raid){
      if([3,4].includes(chapter)){
        const tag=siteBy('Z3')?.items?.find(o=>o.task);
        if(chapter===3&&tag){tag.run=s.run.id;tag.proof=3}
      }
      if(chapter){s.raid.navigate='story';raidGuide()}
      const secret=manifest.data.book.secret;
      if(!secret.lab){
        m.hidden=[marker('key','检修钥匙 · 东端 B1',-35,0,-65,'case'),
          marker('vault','东闸 · 需要检修钥匙',44,-4,-42),
          marker('doc1','货运档案 01',47,-4,-44,'case'),marker('doc2','货运档案 02',48,-4,-40,'case'),
          marker('doc3','货运档案 03',49,-4,-44,'case'),marker('lab','冷链实验室 · 读取记录',51,-4,-42)];
        if(!wall.length)for(const x of [45.5,50]){
          const o={x,z:-42,w:.12,d:4,lo:-4,h:-.38,material:'steel',dynamic:true,off:true};
          wall.push(o);walls.push(o);indexBox(o)
        }
        for(const o of wall)o.off=false;
        m.vaultDoor=wall[0];m.labDoor=wall[1];navVersion++
      }
    }else if(chapter===6){town.target=m.objects[0];planGuide()}
  }
  function objective(){
    const m=s.mission;
    if(!m||!m.chapter)return;
    if(m.failed)return s.raid.pads[0];
    if(m.chapter===5)return m.passed?s.raid.pads[0]:m.cart;
    if(m.chapter===4&&s.raid.eliteDown&&!s.run.commander)return s.raid.pads[0];
    if(m.chapter===4||m.chapter===3&&m.stage===2){
      if(carried().some(o=>o.proof===m.chapter&&o.run===s.run.id))return s.raid.pads[0];
      return sites.find(b=>b.items?.some(o=>o.proof===m.chapter))||s.raid.goal
    }
    const goal=m.objects[m.stage];
    if(goal)return goal;
    return sites.find(b=>b.items?.some(o=>o.evidence==='black'||o.evidence==='data'))||s.raid?.pads[0]
  }
  function issue(k){
    const o=Object.assign(taskItem('chip'),{run:s.run.id,evidence:k});
    if(!stow(o)){notice('背包满或超重 · 腾出一格再试');return false}
    return true
  }
  function door(m){
    const docs=new Set(manifest.data.book.secret.docs);
    for(let i=1;i<=3;i++)if(has('doc'+i))docs.add(i);
    if(m.vault&&docs.size===3&&!m.labDoor.off){
      m.labDoor.off=true;navVersion++;announce('三份记录吻合 · 冷链实验室解锁')
    }
    return docs
  }
  function collectData(m){
    if(m.stage!==0||m.download<12)return;
    m.active=false;
    if(issue('data')){
      m.stage++;notice('检修回执「19，已接收」 · 数据已装袋',3);raidGuide()
    }else{
      m.objects[0].name='取走终端数据';
      notice('检修回执「19，已接收」 · 数据待取',2);raidGuide()
    }
  }
  function confirm(q,m){
    switch(q.id){
      case 'key':
        if(!issue('key'))return;
        m.key=true;announce('钥匙刻字 · 从东侧楼梯进入 B1');break;
      case 'vault':{
        if(m.vault)return;
        const i=G.bag.findIndex(o=>o?.run===s.run.id&&o.evidence==='key');
        if(i<0)return notice('锁孔刻着商业街寄存处的标志');
        G.bag[i]=null;refreshGear();m.vault=true;m.vaultDoor.off=true;navVersion++;
        announce('东闸开启 · 寻找 01、02、03 号记录');door(m);break
      }
      case 'lab':
        if(!m.vault||door(m).size!==3)return notice('记录不足');
        m.lab=true;announce('实验室日志已封存 · 带出港区');break;
      case 'black':if(issue(q.id)){m.stage++;announce('HX-17 记录仪已装袋 · 前往接应区')}break;
      case 'data':
        if(m.download>=12)return collectData(m);
        m.active=true;q.name='双频终端';echo.begin(m,q);break;
      case 'chart':m.stage++;announce('病床 19 · 搜索西侧信标');break;
      case 'signal':m.stage++;announce('信号匹配 · 搜索银线救援箱');break;
      case 'radio':m.stage++;m.passed=true;town.target=null;planGuide();announce('电台在线 · 守到第五波并消灭主宰');break;
      case 'truck':m.active=true;q.name='护送运输车';announce('运输开始 · 保持 9 米内并清除伏兵');break;
      default:
        if(m.vault&&issue(q.id)){m.found.push(q.id);announce('获得 '+q.name);door(m)}
    }
    if(m.objects.includes(q)&&(m.active||m.objects.indexOf(q)<m.stage))sortie.act('interact',q);
    if(['data','signal','truck','radio'].includes(q.id)||q.id==='black'&&m.stage===1)silverline.record(m);
    if(s.raid&&s.raid.navigate==='story')raidGuide()
  }
  function available(q,m){
    if(q.id==='key')return !m.key;
    if(q.id==='vault')return !m.vault;
    if(q.id==='lab')return m.labDoor.off&&!m.lab;
    if(q.id.startsWith('doc'))return m.vault&&!m.found.includes(q.id);
    return q===m.objects[m.stage]&&!m.active&&!m.failed
  }
  function closeTo(q,limit=2.5){
    return abs(p.pos.y-q.floor)<.7&&p.ground&&accessible(q,limit)
  }
  function interact(dt){
    const m=s.mission;
    if(!m)return false;
    const q=m.near=[...m.objects,...m.hidden].filter(o=>available(o,m)&&closeTo(o)).sort((a,b)=>range(a.pos,p.pos)-range(b.pos,p.pos))[0];
    if(q?.id==='black'&&!m.hxSeen&&(input.use||forward().dot(q.pos.clone().sub(p.eye).normalize())>.28)){
      m.hxSeen=true;notice('HX-17 · 红漆下有半个白色的“医”字',3)
    }
    if(!q||!input.use||!canEdit()||p.shot||input.fire||p.hp<=0){m.hold=0;m.last=null;return false}
    if(m.last!==q){m.last=q;m.hold=0}
    p.supply=G.hold=null;m.hold+=dt;p.interact=m.hold/1.2;
    if(m.hold>=1.2-1e-6){m.hold=p.interact=0;input.use=false;confirm(q,m)}
    return true
  }
  function escort(m,dt){
    const at=m.cart.pos;
    m.wait=at.distanceTo(p.pos)>9||!!s.driver;
    m.cool=(m.cool||0)-dt;
    if(m.cool<=0){
      const e=enemies.find(v=>v.hp>0&&v.type===4&&range(v.pos,at)<21&&lineOfFire(v.pos,at));
      if(e){
        m.hp=max(0,m.hp-7);m.cool=1.7;m.hitAt=s.time;
        trail(e.pos,at,0xff6432,.019,.17);Sound.cue('impact',pan(at));
        if(!m.hp){m.failed=true;m.active=false;announce('运输车被毁 · 下次重新护送');return}
      }
    }
    if(m.wait)return;
    const node=m.nodes[0],dest=node.pos.clone();dest.y+=.8;
    const dist=at.distanceTo(dest);
    if(dist<.08){
      m.nodes.shift();
      if(node.check){
        m.stop=node.check;
        if(m.stop===3){m.passed=true;m.active=false;m.stage++;m.arrived=s.time;notice('交接完成 · 东南侧引航灯收到回信，前往接应区',3);raidGuide()}
        else{
          const e=postGuard(clearSpot(at.clone().add(new V(5,-.8,-9))),'r');e.post.copy(at);e.ambush=s.run.id;
          announce('检查点 '+m.stop+' / 2 · 前方有人拦截')
        }
      }
      return
    }
    const v=dest.sub(at).normalize();
    if(!lineOfFire(at,at.clone().addScaledVector(v,min(dist,.63)))){
      if(!m.stuck)notice('护送车等待 · 请移开障碍');
      m.wait=true;m.stuck=(m.stuck||0)+dt;
      if(m.stuck>1){
        const nav=groundAI.graph(.48),path=nav.search(clearSpot(at),m.nodes.find(o=>o.check).pos);
        if(path.length)m.nodes.splice(0,m.nodes.findIndex(o=>o.check),...path.map(pos=>({pos})));
        m.stuck=0
      }
      return
    }
    at.addScaledVector(v,min(dist,dt*2.2));m.angle=atan2(v.x,v.z);m.wheels+=dt*10
  }
  function tick(dt){
    const m=s.mission;
    if(p.hp<=0)return;
    if(m.active&&m.chapter===5)escort(m,dt);
    if(m.active&&m.chapter===2){
      const q=m.objects[0],reason=echo.pauseReason(q);
      if(reason&&!m.wait)Sound.stopSpot('publicLoop');
      m.wait=!!reason;m.reason=reason;
      if(!m.wait){
        echo.sample(m,q);
        m.download=min(12,m.download+dt);
        if(m.download>=12-1e-6){m.download=12;collectData(m)}
      }
    }
    echo.speak(m)
  }
  // HUD and settlement must check the same live evidence, never a navigation target.
  function ready(m,r){
    switch(m.chapter){
      case 1:return has('black');
      case 2:return has('data');
      case 3:case 4:return (m.chapter===3?m.stage===2:r.commander)&&
        carried().some(o=>o.run===r.id&&o.proof===m.chapter);
      case 5:return m.passed;
      case 6:return m.passed&&r.boss&&s.wave===5;
      default:return false
    }
  }
  function finish(r){
    const m=s.mission;
    if(!m)return;
    if(s.raid)r.secret={vault:!!m.vault,docs:[1,2,3].filter(n=>has('doc'+n)),lab:!!m.lab&&door(m).size===3};
    const ok=ready(m,r);
    if(m.chapter===1&&!r.excluded)r.hxSeen=!!m.hxSeen;
    if(m.chapter>=2&&!r.excluded){
      r.observed=!!m.observed;
      if(m.failed)r.storyStop='cart';
      else if(r.success&&!ok)r.storyStop=m.chapter===6?(m.passed?'boss':'radio'):
        m.chapter===5?'escort':m.chapter===4&&!r.commander?'order':'item'
    }
    r.storyDone=!!(ok&&r.success);
    if(m.chapter&&!r.storyDone)r.failure=m.failed?'护送车损毁':!r.success?'未完成撤离或通关':'核验步骤或本局专件缺失'
  }
  function hud({text,box,c,b,head,w,vertical,mob,boss,sc}){
    const m=s.mission;
    if(!m)return;
    const q=objective();
    let msg=m.chapter&&q?'0'+m.chapter+'  '+q.name+' · '+deckName(q.pos.y)+'  '+round(range(p.pos,q.pos))+' m':'';
    const waiting=m.chapter===2&&m.download===12&&!m.stage;
    const blocked=waiting&&(!G.bag.includes(null)?'腾出一格':G.kg+catalog.chip.kg>40.00001?'减轻负重':'');
    if(waiting)msg='数据待取 · '+(blocked||'返回终端');
    if(m.active&&m.chapter===2){
      const part=floor((m.download+1e-6)/3);
      msg=(m.wait?'暂停 · '+m.reason:part<1?'接收双频':part<2?'公频重复':'检修回执 '+part+'/4')+
        '　'+(floor(m.download*10)/10).toFixed(1)+' / 12 s'
    }
    if(m.chapter===5&&m.passed&&s.time-m.arrived<3)msg='外湾回信　'+(pref.reduced?'已收到':'● '.repeat(1+floor(s.time-m.arrived)))+' · 前往接应区';
    if(m.active&&m.chapter===5)msg='护送 '+min(2,m.stop)+'/2 · 耐久 '+m.hp+
      (m.stuck?' · 前方受阻':m.wait?' · 步行靠近至 9 米内':s.time-m.hitAt<1?' · 遭到射击':' · 行驶中');
    if(s.run.challenge&&!msg)msg='限时航线 · 搜箱 '+min(s.run.boxes.length,3)+'/3 · '+(s.time>180?'已超时':ceil(180-s.time)+' 秒内撤离');
    if(m.failed)msg='运输车被毁 · 本局无法交付';
    if(m.near&&available(m.near,m)&&!(blocked&&m.near.id==='data'))msg=(touch()?'长按互动':'按住 F')+'  /  '+(waiting&&m.near.id==='data'?'取走数据':m.near.name)+'  '+round(100*m.hold/1.2)+'%';
    const n=m.chapter,classic=n===6;
    if(n===4&&s.raid.eliteDown&&!s.run.commander)msg='目标已阵亡 · 未亲自击败，下局重试';
    if(n===6&&m.passed)msg='银线在线　'+min(5,s.run.waves)+' / 5　'+(s.wave<5?'守住港区':s.run.boss?'清除余敌':'击败主宰');
    let warning=!!blocked||m.wait;
    const canDeliver=s.raid?.near&&ready(m,s.run);
    if(n&&s.raid?.near&&canDeliver&&!m.failed){
      msg=['','已携带记录仪','已携带终端数据','已携带救援箱','已携带调令凭证','车辆已交接'][n]+' · 撤离可交付'
    }
    if(n&&s.raid?.near&&!canDeliver&&!m.failed&&!(n===4&&s.raid.eliteDown&&!s.run.commander)){
      const reason=['','未带记录仪','未带终端数据','未带救援箱','未带调令凭证','尚未交接'][n];
      msg=reason+' · 可撤离，主线不交付';warning=true
    }
    if(msg){
      if(mob&&classic&&(s.banner||s.clear)&&!boss)return;
      // On touch screens use the second line of the raid clock, away from the radar.
      const inline=mob&&s.raid&&n;
      const y=inline?head+(vertical?12:0)+27:head+(classic?(boss?102:56):mob?vertical?95:83:vertical?70:60);
      const width=inline?(vertical?254:340):min(w-24,vertical?(boss?246:342):454);
      const ht=inline?27:36,bar=warning||m.failed?'#ff915c':'#ffd080';
      const font=min(inline?19:22,24/sc);
      ctx.save();ctx.font='900 '+font+'px "PingFang SC","Microsoft YaHei","Noto Sans CJK SC",sans-serif';
      const size=min(font,font*(width-19)/max(1,ctx.measureText(msg).width));ctx.restore();
      box(c-width/2,y,width,ht,'#041621f7');box(c-width/2,y,4,ht,bar);
      text(msg,c,y+ht*.49,size,bar,'center',true);
      if(m.active&&n===2)echo.segments({box},c-width/2+4,y+ht-4,width-4,m.download/12,4,m.wait?'#ff945e':'#62ffde');
      if(classic&&m.passed)for(let i=0;i<5;i++)box(c-width/2+i*width/5,y+ht-3,width/5-3,3,i<s.run.waves?'#7effe5':'#426074')
    }
  }
  // One instanced draw per prop plus a local, reusable stencil.
  const cubes=new T.BoxGeometry(),paint=new T.MeshStandardMaterial({roughness:.58,metalness:.36});
  function model(k,q){
    if(models.has(k))return models.get(k);
    const g=new T.Group(),parts=[],steel=0x43545f,rubber=0x19262f,gold=0xf09341,white=0xe1e9e4,blue=0x32efff;
    const add=(x,y,z,w,h,d,color)=>parts.push([x,y,z,w,h,d,color]);
    function box(x,y,z,w,h,d){
      add(x,y,z,w,h,d,steel);add(x,y+h*.4,z,w+.04,h*.23,d+.04,gold);
      for(const side of [-1,1]){
        add(x+side*w*.32,y,z,.069,h+.06,d+.06,rubber);
        add(x+side*w*.32,y+.04,z+d*.53,.083,.113,.04,white)
      }
    }
    if(k==='room'){
      for(const side of [-1,1]){
        add(49,-2.16,-42+side*3.86,7,3.58,.21,rubber);
        for(let j=0;j<8;j++){
          add(45.9+j,-2.16,-42+side*3.68,.066,3.45,.14,steel);
          add(45.9+j,-1.2,-42+side*3.57,.04,1.05,.048,blue)
        }
        add(49,-3.48,-42+side*3.52,6.5,.95,.52,steel);
        add(49,-2.99,-42+side*3.52,6.6,.065,.59,white);
        for(let j=0;j<10;j++)add(51+j*.16,-2.79,-42+side*3.41,.1,.39,.11,j%2?blue:gold)
      }
      for(let j=0;j<8;j++)add(45.4+j,-.86,-42,.13,.04,6.7,white)
    }else if(k.startsWith('door')){
      add(0,1.77,0,.21,3.55,8,steel);
      for(let i=-5;i<=5;i++){
        add(-.13,1.77,i*.68,.06,3.5,.038,rubber);add(-.158,1.6,i*.68,.08,.12,.49,gold)
      }
    }else if(k==='signal'){
      // The old bed is empty. Keep its rails low and leave the sight line to the tag open.
      for(const x of [-.82,.82])for(const z of [-.32,.32]){
        add(x,.28,z,.046,.46,.046,steel);
        add(x,.09,z,.11,.15,.071,rubber)
      }
      add(0,.45,0,1.96,.12,.84,0x427074);
      add(0,.589,0,1.87,.165,.79,0xc5cfc0);
      add(-.637,.707,0,.48,.11,.618,0xe4e4cf);
      add(.48,.701,0,.68,.053,.792,0x527f83);
      for(const x of [-.956,.956]){
        add(x,.7,0,.044,.62,.82,0x508289);
        add(x,1.025,0,.067,.045,.87,white)
      }
      for(const z of [-.411,.411]){
        add(.334,.815,z,1.126,.033,.035,white);
        for(const x of [-.21,.11,.4,.861])add(x,.63,z,.035,.37,.036,white);
        add(0,.42,z,.52,.31,.05,steel)
      }
      add(0,.724,0,.355,.1,.193,rubber)
    }else if(q.kind==='case'){
      for(let j=-2;j<=2;j++)add(j*.26,.09,0,.22,.17,.93,0x82654b);
      box(0,.43,0,.97,.49,.69);add(0,.74,0,.47,.052,.21,blue);
      if(k==='black'){
        const map=canvasMap(512,128,a=>{
          a.fillStyle='#89382a';a.fillRect(0,0,512,128);a.fillStyle='#f6efdb';a.font='bold 93px sans-serif';
          a.fillText('医',10,98);a.fillStyle='#993d27';a.fillRect(0,63,130,65);
          a.fillStyle='#fff2df';a.fillText('HX-17',140,99);
          for(let i=0;i<126;i++){
            a.fillStyle=i%2?'#c7aa8566':'#412818aa';a.fillRect(i*43%512,i*i*7%128,3+i%19,1+i%4)
          }
        });
        for(const side of [-1,1]){
          const tag=new T.Mesh(new T.PlaneGeometry(.58,.145),new T.MeshBasicMaterial({map}));
          tag.position.set(0,.42,.359*side);tag.rotation.y=side===1?0:PI;g.add(tag)
        }
      }
    }else if(q.kind==='truck'){
      add(0,.37,0,1.09,.33,1.68,gold);box(0,.84,-.15,.95,.61,1.18);
      for(const x of [-.44,.44]){
        add(x,.6,.81,.17,.117,.063,blue);
        for(const z of [-.56,.56]){
          const wheel=new T.Mesh(new T.CylinderGeometry(.249,.249,.19,14).rotateZ(PI/2),new T.MeshStandardMaterial({color:rubber}));
          wheel.position.set(x,.246,z);wheel.name='wheel';g.add(wheel)
        }
      }
      add(.42,1.1,-.79,.023,1.22,.023,steel);add(.42,1.68,-.79,.071,.087,.071,gold)
    }else{
      add(0,.51,0,.17,1.02,.16,steel);add(0,.07,0,.65,.14,.53,rubber);
      add(0,1.07,0,.74,.55,.19,steel);add(0,1.07,.107,.63,.44,.023,rubber);
      for(let i=0;i<5;i++)add(-.06,1.21-i*.061,.126,.28+.12*cos(i),.015,.02,i===0?gold:blue);
      add(0,.744,.18,.61,.063,.27,white);add(.27,1.07,.15,.032,.36,.026,blue)
    }
    // Reuse the quest model cache. These details have no hitboxes.
    function panel(map,width,height,x,y,z,side=1){
      const o=new T.Mesh(new T.PlaneGeometry(width,height),new T.MeshBasicMaterial({map}));
      o.position.set(x,y,z);o.rotation.y=side<0?PI:0;g.add(o);return o
    }
    if(k==='data')echo.terminal(g,add);
    if(['truck','chart','black','signal'].includes(k))echo.fixture(g,k);
    if(k==='chart'||k==='signal'){
      const map=canvasMap(384,212,a=>{
        a.fillStyle='#fbf2d5';a.fillRect(0,0,384,212);a.fillStyle='#1c3542';
        a.font='900 162px sans-serif';a.fillText('19',12,164);
        a.fillStyle='#ae442f';a.fillRect(251,79,108,32);a.fillRect(289,41,32,108);
        a.fillStyle='#16424e';a.fillRect(0,189,384,23)
      });
      for(const side of [-1,1]){
        const o=panel(map,.46,.25,0,k==='chart'?1.07:.42,(k==='chart'?.17:.448)*side,side);
        o.rotation.z=PI-.08
      }
    }
    if(k==='truck'){
      for(const side of [-1,1]){
        add(.49*side,.84,-.15,.025,.45,.45,0x2a625c);
        add(.51*side,.84,-.15,.021,.33,.095,white);add(.51*side,.84,-.15,.02,.095,.33,white)
      }
      add(0,.84,-.78,.36,.095,.024,white);add(0,.84,-.78,.095,.36,.025,white)
    }
    if(k==='radio'){
      add(0,1.42,0,.8,.145,.17,rubber);
      g.userData.lamps=Array.from({length:5},(_,i)=>{
        const lamp=new T.Mesh(cubes,new T.MeshBasicMaterial({color:0x425157}));
        lamp.scale.set(.108,.079,.198);lamp.position.set(.15*(i-2),1.42,0);
        g.add(lamp);return lamp
      })
    }

    const mesh=new T.InstancedMesh(cubes,paint,parts.length),mat=new T.Matrix4();
    parts.forEach(([x,y,z,w,h,d,color],i)=>{
      mesh.setMatrixAt(i,mat.makeScale(w,h,d).setPosition(x,y,z));mesh.setColorAt(i,new T.Color(color))
    });
    g.add(mesh);
    if(q){
      const map=canvasMap(512,80,a=>{
        a.fillStyle='#0a1b29';a.fillRect(0,0,512,80);a.fillStyle='#ffb66d';a.fillRect(0,0,10,80);
        a.fillStyle='#ecffff';a.textAlign='center';a.font='bold 43px sans-serif';a.fillText(k==='truck'?'白十字运输车':k==='data'?'双频终端':q.name,257,56,463)
      });
      const tag=new T.Sprite(new T.SpriteMaterial({map,depthTest:true}));
      tag.position.y=q.kind==='case'?1.06:1.64;tag.scale.set(1.19,.186,1);g.add(tag)
    }
    scene.add(g);models.set(k,g);return g
  }
  function draw(){
    const m=s.mission;if(!m)return;
    if(m.chapter===5){
      let tower=models.get('beacon');
      if(!tower){tower=echo.harborBeacon();models.set('beacon',tower);scene.add(tower)}
      tower.visible=true;echo.signal(tower,m)
    }
    if(m.chapter===4){
      const bin=s.raid.eliteDown&&sites.find(b=>b.items?.some(o=>o.proof===4&&o.run===s.run.id));
      if(bin&&range(bin.pos,p.pos)<22){
        let order=models.get('order');
        if(!order){
          const map=canvasMap(512,288,a=>{
            a.fillStyle='#c7b48e';a.fillRect(0,0,512,288);
            a.fillStyle='#322e25';a.font='bold 48px sans-serif';a.fillText('调令    /    07',22,62);
            a.fillText('灯位   E 17    N 04',22,144);
            a.translate(35,152);a.rotate(-.08);a.fillStyle='#fff1c9';a.fillRect(0,0,460,120);
            a.fillStyle='#b84124';a.fillText('改至   E 31    N 09',18,75);
            a.fillStyle='#e4ba77';a.beginPath();a.moveTo(423,120);a.lineTo(460,77);a.lineTo(460,120);a.fill();
            a.strokeStyle='#934736';a.lineWidth=6;a.strokeRect(4,3,450,112)
          });
          order=new T.Mesh(new T.PlaneGeometry(.48,.27),new T.MeshBasicMaterial({map,side:T.DoubleSide}));
          order.rotation.x=-PI*.42;scene.add(order);models.set('order',order)
        }
        order.visible=true;order.position.set(bin.pos.x,bin.floor+.32,bin.pos.z)
      }else if(models.has('order'))models.get('order').visible=false
    }
    for(const q of [...m.objects,...m.hidden]){
      const visible=range(q.pos,p.pos)<32&&(q===m.cart||available(q,m)||['data','chart','signal','radio'].includes(q.id)&&m.objects.indexOf(q)<=m.stage);
      if(!visible&&!models.has(q.id))continue;
      const g=model(q.id,q);g.visible=visible;
      g.position.set(q.pos.x,q.floor,q.pos.z);
      if(q.id==='radio')g.userData.lamps.forEach((lamp,i)=>lamp.material.color.set(!m.passed?0x415561:i<s.run.waves?0x5bffca:i===s.wave-1?0xffb048:0x415561));
      echo.paint(g,q,m);
      const tag=g.children.at(-1);tag.visible=range(q.pos,p.pos)>3&&(available(q,m)||q===m.cart&&!m.passed||q.id==='data'&&m.active);
      if(q===m.cart){
        g.rotation.y=m.angle||0;
        for(const o of g.children)if(o.name==='wheel')o.rotation.x=m.wheels;
        g.position.y=m.failed?-.26:0
      }else g.rotation.y=q.id==='vault'||q.id==='lab'?-PI/2:0
    }
    if(m.vaultDoor&&range(p.pos,m.hidden[1].pos)>=37){
      for(const k of ['room','door0','door1'])if(models.has(k))models.get(k).visible=false
    }else if(m.vaultDoor){
      model('room').visible=true;
      wall.forEach((w,i)=>{const o=model('door'+i);o.position.set(w.x,w.lo,w.z);o.visible=!w.off})
    }
  }
  return {start,objective,tick,interact,finish,draw,hud,clear}
})();
