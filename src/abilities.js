// Simulation-owned effects. A marker never retains a live reference to an enemy.
const hasRole=i=>s.skill?.id===i;
const jammed=o=>hasRole(5)&&s.skill.life>0&&range(o,p.pos)<26;
const abilityKit=(()=>{
  const models=new Map(),button=$('#ability'),cancel=$('#abortAbility');
  const cube=new T.BoxGeometry(),circle=new T.RingGeometry(.982,1,64);
  const dark=0x243138,metal=0x617785,warm=0xff7227,light=0x73fff1;
  function model(id){
    if(models.has(id))return models.get(id);
    const root=new T.Group(),yaw=new T.Group();root.add(yaw);root.userData.yaw=yaw;
    function panel(x,y,z,w,h,d,color,parent=root){
      const m=new T.Mesh(cube,color===light||color===warm?new T.MeshBasicMaterial({color}):new T.MeshStandardMaterial({color,metalness:.47,roughness:.41}));
      m.position.set(x,y,z);m.scale.set(w,h,d);parent.add(m);return m
    }
    const radius=[0,0,3.3,0,6,0,0,0][id]||.49;
    const ring=new T.Mesh(circle,new T.MeshBasicMaterial({color:light,side:T.DoubleSide,transparent:true,opacity:.78,depthWrite:false}));
    ring.rotation.x=-PI/2;ring.position.y=.042;ring.scale.setScalar(radius);root.add(ring);root.userData.ring=ring;
    if(id===1){
      panel(0,0,0,.29,.16,.31,dark);panel(0,-.05,.16,.127,.044,.04,light);
      for(let i=0;i<4;i++){
        const x=i%2?.28:-.28,z=i>1?.28:-.28;
        panel(x/2,0,z/2,.04,.046,.42,metal).rotation.y=x*z>0?.79:-.79;
        panel(x,0,z,.092,.112,.092,metal);panel(x,.073,z,.34,.018,.027,light,yaw)
      }
    }else if(id===3){
      for(let i=-1;i<=1;i++){
        panel(i*.63,.752,0,.618,1.49,.132,dark);
        panel(i*.63,.76,.077,.568,1.42,.061,metal);
        for(let j=0;j<5;j++)panel(i*.63,.32+j*.215,.112,.497,.036,.032,dark);
        panel(i*.63,1.36,.115,.52,.04,.036,light);
        panel(i*.63,.084,0,.11,.14,.48,dark)
      }
    }else if(id===4){
      for(let i=0;i<8;i++)panel(sin(i*PI/4)*5.94,.19,cos(i*PI/4)*5.94,.056,.35,.056,warm);
      panel(0,.13,0,.64,.046,.046,warm);panel(0,.13,0,.046,.046,.64,warm)
    }else{
      panel(0,.105,0,.48,.21,.48,dark);
      if(id===2){
        panel(0,.295,0,.39,.295,.33,0xeeeeeb);
        for(const k of [-1,1]){
          panel(0,.31,k*.173,.18,.053,.02,0xe83e1d);panel(0,.31,k*.173,.055,.18,.02,0xe83e1d);
          panel(k*.21,.34,0,.045,.41,.066,light)
        }
      }else{
        panel(0,.41,0,.16,.52,.16,metal);panel(0,.74,0,.41,.29,.44,dark,yaw);
        panel(0,.76,.37,.081,.087,.55,metal,yaw);panel(0,.77,.637,.09,.094,.04,dark,yaw);
        panel(.13,.803,.225,.071,.054,.036,light,yaw)
      }
    }
    models.set(id,root);return root
  }
  function relink(box,add){
    function remove(a){const i=a.indexOf(box);if(i>=0)a.splice(i,1)}
    if(s.lab){if(add)labWorld.boxes.push(box);else remove(labWorld.boxes);return}
    if(add){walls.push(box);indexBox(box)}
    else{remove(walls);for(const list of bins.values())remove(list)}
    navVersion++;groundAI.invalidate();
    for(const e of enemies)if(e.ai)e.ai.nav=groundAI.graph(e.ai.radius);
    town.guideAt=0
  }
  function clear(end=false){
    const a=s.skill;
    if(!a)return;
    if(a.box){relink(a.box,false);a.box=null}
    a.unit?.removeFromParent();a.unit=null;a.preview=a.life=a.rush=0;a.mark=null;
    if(end){s.skill=null;button.hidden=cancel.hidden=true}
  }
  function init(){
    clear(true);
    if(!s.raid&&!s.lab?.training)return;
    const id=manifest.data.operator;
    s.skill={id,run:s.raid?.id||uniqueId(),used:0,left:id===4?1:2,cd:0,life:0,preview:false,log:[],rush:0};
    if(s.lab)p.hp=id===2?48:100;
    status()
  }
  const facing=()=>new V(sin(p.yaw),0,-cos(p.yaw));
  function aim(){
    let best=.983,result=null;
    for(const e of enemies){
      const v=e.pos.clone().sub(p.eye),score=v.normalize().dot(forward());
      if(score>best&&!e.hidden&&e.hp>0&&clearLine(p.eye,e.pos)){best=score;result=e}
    }
    return result
  }
  function outdoors(o){return (s.lab||!indoors(o))&&ceiling(o,.12,o.y+.05)===Infinity}
  function site(a){
    const dir=facing(),air=a.id===4,point=p.pos.clone().addScaledVector(dir,air?clamp(1.65/max(.04,-Math.tan(p.pitch)),5,29):1.78);
    point.y=floorHeight(point,.16,p.pos.y+.42);
    const cross=abs(dir.x)>abs(dir.z),r=a.id===3?1.06:.34;
    const tip=point.clone();tip.y+=.5;
    a.point=point;a.cross=cross;
    if(abs(point.x)>edge-r||point.z<north+r||point.z>south-r||point.y< -4.25)return '超出战区';
    if(!p.ground||p.vault||p.slide||!air&&abs(point.y-p.pos.y)>.15)return '请选择平地';
    if(!clearLine(p.eye,tip))return '视线受阻';
    if(air)return outdoors(point)&&outdoors(p.pos)?'':'仅可在露天呼叫';
    if(!s.lab&&(mobileCell(point.x,point.z)||s.raid.pads.some(q=>range(q.pos,point)<4.5)||stations.some(t=>range(t.pos,point)<2.45)))return '接应区或设施附近禁止放置';
    if(nearby(point).some(b=>overlaps(b,point,r)&&(b.dynamic||b.step||!b.off&&b.lo<point.y+1.62&&b.h>point.y+.01)))return '占用通道或与掩体重叠';
    if(enemies.some(e=>range(e.pos,point)<r+.55))return '目标位置被占用';
    for(const k of [-1,1]){
      const q=point.clone();if(cross)q.z+=r*k;else q.x+=r*k;
      if(abs(floorHeight(q,.12)-point.y)>.08)return '边缘无法放置'
    }
    return ''
  }
  function preview(a){
    a.reason=site(a);
    a.unit.position.copy(a.point);a.unit.rotation.y=a.id===3?(a.cross?PI/2:0):0;
    a.unit.userData.ring.material.color.set(a.reason?0xff1c06:light);
    for(const m of a.unit.children)if(m!==a.unit.userData.ring)m.visible=!a.reason
  }
  function step(a,dist,commit){
    const to=p.pos.clone().addScaledVector(a.dir,dist),pos=to.clone();
    pushOut(pos,.4,p.pos.y,p.height,false);
    if(pos.distanceTo(to)>.001||abs(floorHeight(pos,.4)-p.pos.y)>.085||ceiling(pos,.39)<pos.y+p.height)return false;
    if(commit)p.pos.copy(pos);
    return true
  }
  function activate(){
    if(s.driver||s.board)return;
    const a=s.skill;
    if(state!=='play'||pouch.open)return;
    const fail=why=>{notice(why);Sound.cue('empty');return false};
    if(!a)return fail(s.lab?'标准试射 · 在报告页开启能力演练':'此模式禁用能力');
    if(a.cd>0)return fail('冷却 '+ceil(a.cd)+' 秒 · 剩余 '+a.left+' 次');
    if(!a.left)return fail('本局次数已用尽');
    if(p.hp<=0||s.lab?.finished||p.vault||p.slide||G.med||p.melee||s.raid?.ends)return fail('当前动作不可使用');
    const i=a.id;
    if(i===0){
      a.dir=facing();
      if(!p.ground||p.stamina<28||p.stance!=='stand'||!step(a,.13,false))return fail('需站在平地、前方畅通且体力 ≥ 28');
      sortie.act('rush');spendStamina(28);a.rush=.31;movementNoise(19);Sound.cue('dash')
    }else if(i===1){
      const spot=p.eye.clone();spot.y+=1.72;
      if(ceiling(p.pos,.37)<spot.y+.22||!lineOfFire(p.eye,spot))return fail('上方净空不足');
      a.unit=model(i);a.unit.position.copy(spot);a.unit.rotation.y=-p.yaw;
      scene.add(a.unit);a.life=14;a.delay=0
    }else if(i===5){
      s.marked=0;a.life=13;nova(p.pos,0x96abff,3,.62)
    }else if(i===7){
      const e=aim();if(!e)return fail('未瞄准可见目标');
      sortie.act('scope',e);trackContact(e,true);a.mark=e.pos.clone();a.life=7;a.distance=round(a.mark.distanceTo(p.eye))
    }else{
      // The signal also authenticates a chart. Never require self-inflicted damage.
      if(i===2&&p.hp>=100&&!(s.mission?.chapter===3&&s.mission.stage===0&&
        s.mission.objects[0].pos.distanceTo(p.pos)<6))return fail('生命已满，无需投放');
      if(!a.preview){
        a.unit=model(i);a.unit.userData.yaw.rotation.y=0;scene.add(a.unit);a.preview=true;preview(a);
        notice('调整朝向 · U 确认 / Esc 取消');status();return false
      }
      preview(a);if(a.reason)return fail(a.reason);
      a.preview=false;a.ammo=24;a.delay=0;a.life=i===2?11:i===3?32:i===4?3.2:26;
      if(i===3){
        const {x,y,z}=a.point;
        a.box={x,z,w:a.cross?.112:.95,d:a.cross?.95:.112,h:y+1.5,lo:y,hp:240,dynamic:true,shield:true,material:'steel'};
        relink(a.box,true)
      }
      if(i===4){a.unit.userData.ring.material.color.set(warm);movementNoise(44);Sound.cue('alert')}
    }
    a.cd=operators[i][9];a.left--;a.used++;a.log.push([s.time,'启用',i]);status();sortie.progress();
    const failed=s.raid&&!s.raid.practice&&!manifest.checkpoint(G.safe);
    notice(operators[i][2]+(i===7?' · '+a.distance+' 米':i===4?' · 3 秒后落弹':'')+' · 余 '+a.left+' 次'+(failed?' · 检查点未保存':''));Sound.cue('ping');return true
  }
  function damage(amount,hostile=false){
    const a=s.skill;if(!a?.box)return;
    if(hostile&&amount>0)sortie.act('shield');
    a.box.hp-=amount;
    if(a.box.hp<=0){Sound.cue('crack');splinters(a.point,steel,16,4);clear()}
  }
  function attack(a,e,power){
    if(e.hidden||e.hp<=0||!enemies.includes(e))return;
    a.log.push([s.time,operators[a.id][2],e.code||'训练靶',min(e.hp,power)]);
    if(s.lab){
      e.hp=max(0,e.hp-power);pointText(e.pos,power,'#72e9ff');
      if(!e.hp){e.up=s.time+1;e.model.visible=false;e.hidden=true}
    }else{sortie.act('strike',e);strike(e,power,false,true)}
  }
  function update(dt){
    const a=s.skill;if(!a)return;
    if(a.mark&&a.id===1&&s.time-a.seen>2.2)a.mark=null;
    if(p.hp<=0||s.lab?.finished){clear();button.hidden=cancel.hidden=true;return}
    a.cd=max(0,a.cd-dt);
    if(a.rush>0){
      if(!p.ground||!step(a,min(dt,a.rush)*14,true))a.rush=0;
      else{sortie.act('step');a.rush=max(0,a.rush-dt)}
    }
    if(a.preview)preview(a);
    if(a.life>0){
      const i=a.id;a.life=max(0,a.life-dt);a.delay-=dt;
      if(i===1){
        a.unit.position.y=pref.reduced?a.unit.position.y:a.unit.position.y+sin(s.time*4)*dt*.18;
        for(const n of a.unit.userData.yaw.children)n.rotation.y+=dt*40;
        if(a.delay<=0){
          a.delay=.23;
          for(const e of enemies)if(!e.hidden&&e.pos.distanceTo(a.unit.position)<39&&!jammed(e.pos)&&!s.marked&&clearLine(a.unit.position,e.pos)){
            sortie.act('scan',e);trackContact(e,true);e.intel.device=a.run;a.seen=s.time;a.mark=e.pos.clone()
          }
        }
      }
      if(i===2&&p.hp<100&&a.delay<=0&&a.point.distanceTo(p.pos)<3.3&&clearLine(a.point.clone().add(new V(0,.53,0)),p.eye)){
        sortie.act('heal');p.hp=min(100,p.hp+4);a.delay=.6;p.heal=.22;Sound.cue('heal')
      }
      if(i===4&&!a.life){
        const blast=a.point.clone().add(new V(0,.98,0));nova(blast,0xff5a14,6,.64);splinters(blast,warm,32,12);Sound.cue('burst');
        trail(blast.clone().add(new V(0,42,0)),blast,0xff8247,.23,.26);
        for(const e of enemies.slice())if(e.pos.distanceTo(blast)<6&&outdoors(e.pos)&&clearLine(blast,e.pos))attack(a,e,148);
        if(p.eye.distanceTo(blast)<6&&outdoors(p.pos)&&lineOfFire(blast,p.eye)&&!s.lab){
          const hp=p.hp;hurt(72,blast,'爆炸');
          if(p.hp<hp)sortie.act('blastHurt')
        }
      }
      if(i===6&&a.delay<=0&&a.ammo){
        const from=a.point.clone().add(new V(0,.77,0));
        const e=enemies.filter(u=>!u.hidden&&u.hp>0&&u.player?.side!==0&&u.pos.distanceTo(from)<31&&clearLine(from,u.pos)).sort((x,y)=>range(from,x.pos)-range(from,y.pos))[0];
        a.delay=e?.32:.12;
        if(e){
          a.ammo--;a.unit.userData.yaw.rotation.y=atan2(e.pos.x-from.x,e.pos.z-from.z);
          trail(from,e.pos,0x67f7ec,.019,.11);attack(a,e,16);Sound.cue('enemy',pan(from));movementNoise(22)
        }
      }
      if(!a.life)clear()
    }
    status()
  }
  function status(){
    const a=s.skill;if(!a)return;
    button.hidden=false;cancel.hidden=!a.preview;
    const label=a.preview?'U 确认 · '+(a.reason||'可放置'):'U　'+operators[a.id][2]+' ×'+a.left+
      (a.life?' · '+ceil(a.life)+'s'+(a.box?' / '+ceil(a.box.hp)+' HP':a.id===6?' / '+a.ammo+' 发':a.id===7?' / '+a.distance+' m':''):a.cd?'　'+ceil(a.cd)+'s':'');
    const short=a.preview?'确认':operators[a.id][2]+' '+(a.cd?ceil(a.cd)+'s':'×'+a.left);
    const title=touch()?short:clarity.hints(label);
    if(button.classList.contains("cool")!==!!a.cd)button.classList.toggle("cool",!!a.cd);
    if(title!==button.textContent){button.textContent=title;button.title=title;button.setAttribute('aria-label',title)}
  }
  function abort(){if(s.skill?.preview){clear();status();notice('放置已取消');return true}}
  button.onclick=activate;cancel.onclick=abort;
  return {init,clear,activate,abort,update,damage}
})();
