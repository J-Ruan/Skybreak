"""Guard 32nd bit and distinguish the real source from the rounded clue. Run from game root."""
import sys,json,hashlib
from pathlib import Path
sys.path.insert(0,'tests')
from rig8 import rig,root
with rig((640,360)) as (_,js,_):
 js(Path('tests/fixtures4.js').read_text())
 data=js("""()=>{
   front.hidden=true;overlay.hidden=false;state='play';
   resetGame('royale',{practice:true,n:32,seed:73,weather:0});
   const m=s.match,u=m.players[31],me=m.me,rows=[];
   keep4(m,[me,u]);for(const a of [me,u]){a.air=0;a.actor.hidden=false}
   for(const x of [-1.9,1.9])for(const rain of [0,1])for(const gap of [-.1,0,.1]){
     const d=13*(1-rain*.4)+gap;s.time+=1;
     s.climate.rain=rain;place4(me,point9(x,0));place4(u,point9(x,d),0);
     Object.assign(u,{heard:m.soundSerial,sense:0,lod:2});
     const heard=[];m.audit=(event,v,id,kind,pos)=>{if(event==='heard'&&v===u)heard.push([id,kind,pos])};
     m.noise(me.pos,13);
     s.climate.rain=1-rain;
     place4(me,point9(50,0));place4(u,point9(x,d+(gap<0?3:-1)),0);
     s.time+=.55;sense9(m,u,()=>0);u.sense=0;sense9(m,u,()=>0);
     rows.push({actor:u.id,x,rain,gap,d,heard,expected:gap<0,focus:u.focus?.id??null})
   }
   return rows
 }""")
with Path(sys.argv[1]).open('x') as f:json.dump(dict(html=hashlib.sha256((root/'Skybreak.html').read_bytes()).hexdigest(),cases=data),f,indent=1)
for r in data:assert r['actor']==31 and len(r['heard'])==int(r['expected']) and all(a[2][0]==0 for a in r['heard']) and r['focus'] is None,r
print('PASS',len(data))
