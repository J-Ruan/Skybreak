// A reversible practice objective. Nothing here enters the loot catalog or save.
const recovery=(()=>{
  const target=new V(0,0,0),home=new V(0,0,15);
  let recorder,zone;
  function model(){
    const root=new T.Group();
    const dark=new T.MeshStandardMaterial({color:0x172126,roughness:.46,metalness:.55});
    const amber=new T.MeshStandardMaterial({color:0xf16a1c,roughness:.44});
    const lamp=new T.MeshBasicMaterial({color:0x8cffee});
    function block(x,y,z,w,h,d,m){
      const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);
      o.position.set(x,y,z);root.add(o)
    }
    block(0,.22,0,.73,.38,.46,amber);
    block(0,.35,0,.75,.032,.48,dark);
    for(const a of [-1,1]){
      block(a*.28,.22,0,.052,.42,.49,dark);
      block(a*.13,.34,.238,.06,.115,.027,dark);
      block(a*.11,.449,0,.032,.059,.05,dark)
    }
    block(0,.483,0,.25,.029,.05,dark);
    block(0,.176,.235,.35,.12,.02,dark);
    for(let j=0;j<6;j++)block(-.125+.05*j,.176,.249,.028,.055,.009,lamp);
    block(.19,.59,-.15,.024,.43,.024,dark);
    block(.19,.82,-.15,.04,.08,.04,lamp);
    return root
  }
  function init(h){
    h.take=false;h.hold=0;h.near=false;
    recorder||=model();
    if(!zone){
      zone=new T.Mesh(new T.RingGeometry(1.88,1.97,80),
        new T.MeshBasicMaterial({color:0xffae4f,transparent:true,depthWrite:false}));
      zone.rotation.x=-PI/2
    }
    zone.material.color.set(0xffae4f);zone.position.copy(target);zone.position.y=.024;
    recorder.position.copy(target);recorder.visible=true;scene.add(recorder,zone)
  }
  function clear(){recorder?.removeFromParent();zone?.removeFromParent()}
  function tick(h,dt){
    const at=h.take?home:target;
    h.near=range(p.pos,at)<1.94&&abs(p.pos.y)<.42;
    const working=h.near&&(h.take||input.use&&!input.fire&&!p.shot&&s.lastDischarge?.time!==s.time&&!p.reload&&!G.med&&!veil.blocked());
    h.hold=working?min(1,h.hold+dt/(h.take?1.75:.85)):0;
    zone.material.opacity=.64+.26*sin(s.time*4);
    if(h.hold<1||p.hp<=0||s.time>=h.card.limit)return false;
    if(h.take){hunt.record('returning',null,0,null,home);return true}
    h.take=true;h.near=false;h.hold=0;recorder.visible=false;
    zone.material.color.set(0x74ffe0);zone.position.copy(home);zone.position.y=.024;
    hunt.record('recorder',null,0,null,target);Sound.cue('insert');return false
  }
  function hud(h,{a,c,b,head,project,box,text,mob,ring}){
    const at=h.take?home:target,d=range(p.pos,at),col=h.take?'#7dffe0':'#ffbe74';
    const [x,y,back]=project(new V(at.x,at.y+.9,at.z));
    const near=h.near,visible=!back&&x>78&&x<2*c-78&&y>head+120&&y<2*b-128;
    if(!near&&!veil.holding()){
      if(visible){
        a.save();a.translate(x,y);a.rotate(PI/4);a.lineWidth=3;a.strokeStyle=col;
        a.strokeRect(-7,-7,14,14);a.restore();
        text((h.take?'接应':'记录器')+'  '+ceil(d)+' m',x,y-27,15,col,'center',true,true)
      }else{
        const angle=atan2(at.x-p.pos.x,p.pos.z-at.z)-p.yaw;
        const X=c+sin(angle)*min(c*.68,168),Y=b-cos(angle)*min(123,b*.44);
        a.save();a.translate(X,Y);a.rotate(angle);a.fillStyle=col;
        a.beginPath();a.moveTo(0,-13);a.lineTo(10,9);a.lineTo(0,5);a.lineTo(-10,9);a.fill();a.restore();
        text(ceil(d)+' m',X,Y+25,14,col,'center',false,true)
      }
    }
    const msg=near?h.take?'留在圈内  ·  '+ceil((1-h.hold)*1.75)+' 秒':veil.blocked()?'放下投掷物':mob?'长按「回收」':'按住 F 回收记录器':
      h.take?'返回青色接应圈':mob?'··· 选择装备　·　靠近后长按回收':'4 烟幕　5 声诱　6 震荡　/　接近记录器';
    const size=mob?14:15,width=min(c*1.88,msg.length*size+32);
    box(c-width/2,head+53,width,31,'#041417cc');
    text(msg,c,head+68,min(size,(width-12)/msg.length),col,'center',true);
    if(!mob&&!pref.simple&&!near&&!veil.holding()){
      text(s.bullets||s.kills?'已交火　·　仍可带回记录器':'S　/　零开火　零击杀',c,head+103,14,
        s.bullets||s.kills?'#c1c8ca':'#81ffdf','center',true,true)
    }
    if(h.hold)ring(c,b,31,col,5,h.hold)
  }
  return {init,tick,clear,hud}
})();
