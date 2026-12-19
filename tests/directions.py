"""Observe painted arc bearings in the real HUD, including the two expedition modes."""
import json,math
from rig8 import rig
with rig((800,450)) as (page,js,_):
 js("""()=>{
  pref.mute=true;front.hidden=true;overlay.hidden=false;state='play';
  window.check=(mode)=>{
    resetGame(mode,{practice:true,seed:41,n:mode==='royale'?16:10,id:2,cfg:{}});
    const m=s.match,t=s.team;
    if(m){if(!m.wide)m.skip();m.me.air=0;m.live=true}
    const arc=ctx.arc,frames=[],history=[];
    ctx.arc=function(x,y,r,start,end,...rest){
      if(!x&&!y&&r===101){
        const mat=this.getTransform();
        frames.push(atan2(mat.b,mat.a)+(start+end)/2+PI/2)
      }
      return arc.call(this,x,y,r,start,end,...rest)
    };
    function read(name,...expected){
      frames.length=0;drawHUD();
      history.push([name,p.hp,[...frames],s.warning?.category]);
      if(frames.length!==expected.length||expected.some((n,i)=>cos(n-frames[i])<.99999))throw Error(JSON.stringify(history.at(-1)))
    }
    const point=a=>p.pos.clone().add(new V(4*sin(a),0,-4*cos(a)));
    const k=(m||t)?.players.at(-1);
    function attack(a){
      p.safe=0;
      if(t){t.me.shield=0;k.actor.pos.copy(point(a));teamHit(t.proxy,attackOf(k),2,'腿部')}
      else if(m){k.pos.copy(point(a));m.hit(m.me,k,2,'腿部',null,'blast')}
      else hurt(5,point(a))
    }
    try{
      if(s.lab){
        attack(PI/2);read('right',PI/2);advance8(70);read('rest');
        playerLanding(12);read('fall');
        if(p.hp!==75||s.warning.category!=='坠落')throw Error('landing');
        resetLab();read('reset')
      }
      for(const yaw of [0,2.8])for(let i=0;i<8;i++){
        clearFeedback();p.yaw=yaw;attack(yaw+i*PI/4);
        read('bearing',i*PI/4);p.yaw+=PI/2;read('turn',i*PI/4-PI/2)
      }
      p.yaw=0;clearFeedback();attack(0);s.time+=.28;attack(PI/2);attack(PI/2);
      state='paused';read('pause',0,PI/2);state='play';
      s.time+=.32;read('independent',PI/2);
      if(m){
        m.hit(m.me,null,1,'圈外',null,'圈外');read('zone');
        attack(0);m.hit(m.me,null,999,'坠落',null,'坠落');m.follow();read('spectate');
        m.life(m.me,p.pos.clone(),0);read('life')
      }else if(t){
        teamHit(t.proxy,null,1,'环境');read('null');
        attack(0);teamHit(t.proxy,attackOf(k),999,'腿部');read('death');
        teamSpawn(t.me,true);read('respawn')
      }else{p.safe=0;hurt(2,null);read('null')}
    }finally{ctx.arc=arc}
    return history
  }
 }""")
 for mode in ['range','team','defuse','royale']:
  print(mode,json.dumps(js("check",mode),ensure_ascii=False),flush=True)
 print("PASS painted bearings, turn, overlap, environment and life reset")
