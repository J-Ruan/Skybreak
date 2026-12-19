"""In-game magazine milestones, audio events, rescued actions and handling after the AI patch."""
from rig8 import rig,root
from pathlib import Path
import sys,json,hashlib
out=Path(sys.argv[1])
with rig((640,360)) as (t,js,_):
 d=js("""()=>{
   pref.mute=true;front.hidden=true;overlay.hidden=false;state='play';resetGame('range',{practice:true,seed:41,id:0,cfg:{}});
   const cue=Sound.cue,events=[],samples=[];
   Sound.cue=(key,...rest)=>{if(['rack','insert','reload'].includes(key)||key.startsWith('gun'))events.push([s.time,key,p.mode]);return cue(key,...rest)};
   for(const id of Array.from({length:15},(_,i)=>i)){
     Object.assign(s.lab,{id,cfg:{}});resetLab();advance8(66);
     p.shot=true;advance8(1);
     const cap=p.mag[id];
     if(events.at(-1)?.[1]!=='gun'+id)throw Error('audio '+id);
     advance8(175);p.ammo[id]=0;reload();
     const stages=[];
     for(const k of [.199,.201,.619,.621,.869,.871]){
       tickMagazine((k-p.reload)*wield().load);
       stages.push([p.reload,p.ammo[id],p.chamber[id]]);
       if(p.ammo[id]!== (k<.62?0:cap))throw Error('insert '+id);
       if(k===.621){
         p.reload=0;reload();if(p.reload!==.77||!p.empty)throw Error('resume '+id)
       }
       if(k>=.62&&p.chamber[id]!== (k<.87))throw Error('rack '+id)
     }
     samples.push([id,cap,stages])
   }
   return {events,samples,operators:operators.map(o=>o[0]),weapons:guns.map(g=>g.name)}
 }""")
 assert len(d['operators'])==8 and len(d['weapons'])==15
 d['html']=hashlib.sha256((root/'Skybreak.html').read_bytes()).hexdigest()
 out.write_text(json.dumps(d,ensure_ascii=False,indent=1));print('PASS all reload stages, restart and gun cues')
