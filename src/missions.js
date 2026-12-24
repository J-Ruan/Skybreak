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
      add('chart','核对 19 号病历',-38,0,-100);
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
      case 'data':m.active=true;announce('保持在终端 4 米内 · 离开会暂停');break;
      case 'chart':m.stage++;announce('病床 19 · 搜索西侧信标');break;
      case 'signal':m.stage++;announce('信号匹配 · 搜索银线救援箱');break;
      case 'radio':m.stage++;m.passed=true;announce('电台在线 · 守到第五波并消灭主宰');break;
      case 'truck':m.active=true;announce('运输开始 · 保持 9 米内并清除伏兵');break;
      default:
        if(m.vault&&issue(q.id)){m.found.push(q.id);announce('获得 '+q.name);door(m)}
    }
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
        m.hp=max(0,m.hp-7);m.cool=1.7;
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
        if(m.stop===3){m.passed=true;m.active=false;m.stage++;announce('接收完成 · 现在撤离');raidGuide()}
        else{
          const e=postGuard(clearSpot(at.clone().add(new V(5,-.8,-9))),'r');e.post.copy(at);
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
    if(!m.active||p.hp<=0)return;
    if(m.chapter===5)return escort(m,dt);
    if(m.chapter===2){
      m.wait=!!s.driver||!closeTo(m.objects[0],4);
      if(m.wait)return;
      m.download=min(12,m.download+dt);
      if(m.download>=12-1e-6){
        m.active=false;
        if(issue('data')){m.stage++;announce('数据已封存 · 携带撤离');raidGuide()}
      }
    }
  }
  function finish(r){
    const m=s.mission;
    if(!m)return;
    if(s.raid)r.secret={vault:!!m.vault,docs:[1,2,3].filter(n=>has('doc'+n)),lab:!!m.lab&&door(m).size===3};
    const proof=carried().some(o=>o.run===r.id&&o.proof===m.chapter);
    const ok=[false,has('black'),has('data'),m.stage===2&&proof,proof&&r.commander,m.passed,m.passed&&r.boss&&s.wave===5][m.chapter];
    if(m.chapter===1&&!r.excluded)r.hxSeen=!!m.hxSeen;
    r.storyDone=!!(ok&&r.success);
    if(m.chapter&&!r.storyDone)r.failure=m.failed?'护送车损毁':!r.success?'未完成撤离或通关':'核验步骤或本局专件缺失'
  }
  function hud({text,box,c,b,head,vertical}){
    const m=s.mission;
    if(!m)return;
    const q=objective();
    let msg=m.chapter&&q?'0'+m.chapter+'  '+q.name+' · '+deckName(q.pos.y)+'  '+round(range(p.pos,q.pos))+' m':'';
    if(m.active)msg=m.chapter===2?'终端下载 '+m.download.toFixed(1)+' / 12 s'+(m.wait?' · 暂停':''):'护送 '+min(2,m.stop)+'/2 · 耐久 '+m.hp+(m.wait?' · 等待护卫':' · 行驶中');
    if(s.run.challenge&&!msg)msg='限时航线 · 搜箱 '+min(s.run.boxes.length,3)+'/3 · '+(s.time>180?'已超时':ceil(180-s.time)+' 秒内撤离');
    if(m.failed)msg='运输车被毁 · 本局无法交付';
    if(m.near&&available(m.near,m))msg=(touch()?'长按互动':'按住 F')+'  /  '+m.near.name+'  '+round(100*m.hold/1.2)+'%';
    if(m.chapter===1&&s.raid?.near&&!has('black'))msg='未携带记录仪 · 可以撤离，主线不交付';
    if(msg){
      const y=head+(s.mode==='classic'&&s.wave===5?105:vertical?80:65);
      box(c-161,y,322,25,'#061927e6');text(msg,c,y+13,14,'#ffc375','center',true)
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
    }else if(q.kind==='case'){
      for(let j=-2;j<=2;j++)add(j*.26,.09,0,.22,.17,.93,0x82654b);
      box(0,.43,0,.97,.49,.69);add(0,.74,0,.47,.052,.21,blue);
      if(k==='black'){
        const map=canvasMap(512,128,a=>{
          a.fillStyle='#89382a';a.fillRect(0,0,512,128);a.fillStyle='#f6efdb';a.font='bold 93px sans-serif';
          a.fillText('医',10,98);a.fillStyle='#993d27';a.fillRect(0,63,130,65);
          a.fillStyle='#fff2df';a.fillText('HX-17',140,99)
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
    const mesh=new T.InstancedMesh(cubes,paint,parts.length),mat=new T.Matrix4();
    parts.forEach(([x,y,z,w,h,d,color],i)=>{
      mesh.setMatrixAt(i,mat.makeScale(w,h,d).setPosition(x,y,z));mesh.setColorAt(i,new T.Color(color))
    });
    g.add(mesh);
    if(q){
      const map=canvasMap(512,80,a=>{
        a.fillStyle='#0a1b29';a.fillRect(0,0,512,80);a.fillStyle='#ffb66d';a.fillRect(0,0,10,80);
        a.fillStyle='#ecffff';a.textAlign='center';a.font='bold 43px sans-serif';a.fillText(q.name,257,56,463)
      });
      const tag=new T.Sprite(new T.SpriteMaterial({map,depthTest:true}));
      tag.position.y=q.kind==='case'?1.06:1.64;tag.scale.set(1.19,.186,1);g.add(tag)
    }
    scene.add(g);models.set(k,g);return g
  }
  function draw(){
    const m=s.mission;if(!m)return;
    for(const q of [...m.objects,...m.hidden]){
      const visible=range(q.pos,p.pos)<32&&(q===m.cart||available(q,m)||m.active&&q.id==='data');
      if(!visible&&!models.has(q.id))continue;
      const g=model(q.id,q);g.visible=visible;
      g.position.set(q.pos.x,q.floor,q.pos.z);
      const tag=g.children.at(-1);tag.visible=range(q.pos,p.pos)>3;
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
