// Facts are attached to one live deployment. Keep them out of user preferences,
// render state and the rolling list of trades. Every finalizer freezes a copy.
const sortie=(()=>{
  const failure=new Set(['放弃','中断放弃']);
  // These facts die with the deployment. No scene object is serialized.
  let field=null;
  function act(kind,target){
    if(!field||s.freeze||field.id!==s.run?.id||s.raid?.ends||s.skill?.id!==field.who)return;
    const f=field,a=s.skill,m=s.mission,r=s.raid;
    if(kind==='rush')f.outside=r.pads.filter(q=>range(q.pos,p.pos)>3).map(q=>q.i);
    if(kind==='step'){
      const q=r.pads.find(q=>f.outside?.includes(q.i)&&!padReason(q));
      if(q)f.arrival=q.i
    }
    if(kind==='scan')target.droneUntil=s.time+2.2;
    if(kind==='scope'&&target===r.elite)target.measured=f.id;
    if(kind==='heal')f.healed=true;
    if(kind==='call')f.blocked=false;
    if(kind==='shield'&&r.holding&&!padReason(r.holding))f.blocked=true;
    if(kind==='strike'&&target.ambush===f.id&&m?.active&&m.chapter===5)f.support=true;
    if(kind==='blastHurt')f.unsafe=true;
    if(kind==='interact'){
      if(f.who===1&&a.life>0&&enemies.some(e=>e.hp>0&&!e.hidden&&e.droneUntil>=s.time&&
        e.pos.distanceTo(target.pos)<=25))f.spotted=true;
      if(f.who===2&&target.id==='chart'&&a.life>0&&a.point.distanceTo(p.pos)<3.3&&
        clearLine(a.point.clone().add(new V(0,.53,0)),p.eye))f.covered=true;
      if(f.who===5&&target.id==='data'&&a.life>0)f.pulse=true
    }
  }
  function ready(){
    const f=field;if(!f||f.id!==s.run?.id||!s.raid)return false;
    switch(f.who){
      case 0:return f.arrival!=null&&f.arrival===(s.raid.holding||s.raid.near)?.i;
      case 1:return !!f.spotted;
      case 2:return !!(f.healed||f.covered);
      case 3:return !!(f.blocked&&s.raid.holding);
      case 4:return !!(f.support&&!f.unsafe);
      case 5:return !!f.pulse;
      case 6:return !!f.support;
      case 7:return !!f.confirmed
    }
  }
  function init(opts){
    const b=manifest.data.book,id=s.raid?.id||uniqueId();
    const chapter=b.track===6?s.mode==='classic'&&s.tactical?6:0:s.raid&&!s.raid.practice?b.track:0;
    s.run={id,mode:s.mode,tactical:s.tactical,difficulty:s.level,operator:manifest.data.operator,chapter,
      challenge:!!s.raid&&b.challenge&&!s.raid.practice,day:max(b.daily.key,career.day()),port:{weather:[],boards:0,metres:0,damage:0,breaks:[0,0,0,0,0],sources:[0,0,0,0],kills:[0,0,0]},practice:!!(s.match?.practice||s.hunt||s.lab||s.raid?.practice),boxes:[],kills:0,damage:0,heads:0,
      assists:0,deaths:0,shots:0,hits:0,guns:{},chain:0,streak:0,far:0,hurt:0,death:'',waves:0,points:0,route:[],used:0,haul:0};
    field=s.raid&&!s.run.practice?{id,who:s.run.operator}:null;
    s.freeze=null;s.nextTrace=0
  }
  function trace(kind=0,pos=p.pos){
    const r=s.run;if(!r||s.freeze||r.practice||r.route.length>=400)return;
    if(!kind&&s.time<s.nextTrace)return;
    if(!kind){s.nextTrace=s.time+3;if(r.route.length>=260)return}
    r.route.push([round(pos.x),round(pos.y/4),round(pos.z),kind])
  }
  function gun(r,i){return r.guns[career.weapons[i]]||={shots:0,damage:0,kills:0}}
  function fire(shot){
    const r=s.run;if(!r)return;
    shot.origin=p.eye.clone();shot.runId=r.id;r.shots++;gun(r,shot.mode).shots++
  }
  function hit(e,damage,kill,head,shot,source){
    const r=s.run;
    if(!r||s.freeze||damage<=0||shot&&shot.runId!==r.id)return;
    if(shot){
      if(!shot.registered){shot.registered=true;r.hits++}
      const a=gun(r,shot.mode);a.damage+=damage;if(kill)a.kills++
    }
    r.damage+=damage;
    if(kill){
      r.port.kills[source==='ram'?1:source==='blast'?2:0]++;
      r.kills++;r.heads+=+!!head;r.streak=max(r.streak,++r.chain);r.far=max(r.far,round((shot?.origin||p.pos).distanceTo(e.pos)));
      if(e.type===3)r.boss=true;
      if(e.elite){
        r.commander=true;
        if(field?.who===7&&e===s.raid.elite&&e.measured===r.id)field.confirmed=true
      }
      trace(1,e.pos);progress()
    }
  }
  function hurtBy(n,death,cause){
    if(!s.run||s.freeze)return;
    s.run.hurt+=n;
    if(death){s.run.chain=0;s.run.death=cause;trace(2)}
  }
  function search(b){
    const r=s.run;
    if(!r||!b.id||r.boxes.includes(b.id))return;
    r.boxes.push(b.id);progress();if(r.challenge&&r.boxes.length<=3&&manifest.data.book.gear.notify)notice('限时搜箱 · '+r.boxes.length+'/3　剩余 '+ceil(max(0,180-s.time))+' 秒')
  }
  function progress(){
    const r=s.run,b=manifest.data.book;
    if(!r||r.practice||!b.gear.notify)return;
    for(const o of b.daily.items){
      const [label,mode,goal]=career.tasks[o.id];
      if(!b.pins.includes(o.id)||mode!=='all'&&mode!==r.mode)continue;
      const n=[r.guns[b.daily.gun]?.kills,0,r.boxes.length,floor(r.damage),s.team?.me.assists,r.waves,s.skill?.used,0][o.id]||0;
      const now=min(goal,o.n+n);
      if(now>(o.notified??o.n)&&now>(r['seen'+o.id]||0)){
        r['seen'+o.id]=now;notice(label+'  '+now+' / '+goal)
      }
    }
  }
  function receipt(result,extra={}){
    if(s.freeze)return s.freeze;
    const r=structuredClone(s.run);
    Object.assign(r,{result,success:['撤离成功','胜利'].includes(result),excluded:failure.has(result),time:Date.now(),duration:round(round(s.time*1000)/1000),elapsedMs:round(s.time*1000),
      used:s.skill?.used||0,points:s.score||0,...extra});
    if(s.team)Object.assign(r,{score:s.team.score.slice(),assists:s.team.me.assists,deaths:s.team.me.deaths});
    if(s.mode==='classic')r.waves=r.success?5:max(0,s.wave-1);
    if(s.match)r.match=s.match.report();
    else if(result==='阵亡'||result==='战败'&&!s.team){r.deaths=1;if(!r.death)r.death='坠落或环境伤害'}
    if(r.practice)r.excluded=true;
    r.port.metres=round(r.port.metres*10)/10;
    if(!s.match)missions.finish(r);
    if(field&&r.mode==='raid'&&!r.excluded){
      r.skillMet=ready();
      const needsChapter=[0,0,3,0,5,2,5,4][r.operator];
      r.specialty=!!(r.success&&r.skillMet&&s.raid.holding&&s.raid.progress>=8-1e-7&&
        !padReason(s.raid.holding)&&(!needsChapter||r.chapter===needsChapter&&r.storyDone))
    }
    return s.freeze=r
  }
  function interrupted(f){
    return {id:f.id,mode:f.mode||'raid',tactical:f.tactical,difficulty:f.difficulty,day:f.day,operator:f.operator,used:f.used||0,result:'中断放弃',excluded:true,success:false,
      boxes:[],guns:{},kills:0,heads:0,assists:0,deaths:0,streak:0,far:0,hurt:0,damage:0,haul:0,points:0,waves:0,time:Date.now(),duration:0,route:[],hits:0,shots:0,chapter:f.chapter||0}
  }
  function finish(result){
    const r=receipt(result);
    if(!s.registered)return r;
    return manifest.complete(r)
  }
  return {init,act,ready,fire,hit,hurtBy,search,trace,receipt,interrupted,finish,progress}
})();
