"""Real defuse rules + command, offline mixer, controlled 100 ms interval. Run from candidate root."""
import sys,json,hashlib
from pathlib import Path
sys.path.insert(0,'tests')
from listen6 import session,root
out=Path(sys.argv[1])
with session() as (_,js):
 data=js("""()=>{
 const rows=[];
 for(const kind of ['unavailable','normal','voiceOff','muted','notifyOff','switchOff']){
  if(kind==='normal')listen6(3);
  manifest.data.book.gear.notify=kind!=='notifyOff';
  const m=boot4(43);
  pref.mute=kind==='muted';
  Sound.set(pref.mute?0:.85,0,pref.mute||kind==='voiceOff'?0:.85);
  Sound.stopRadio();
  const b=signal4(m,0,4.95);
  const read=()=>({at:s.time,text:Sound.subtitle(),radio:Sound.stats().radio,queued:Sound.stats().queued});
  m.step(.01);
  const before=read();
  s.time+=.10;
  if(kind==='switchOff')Sound.set(.85,0,0);
  else m.command(0);
  const after=read();
  rows.push({kind,before,after,retained:before.text!==''&&after.text===before.text});
  s.time+=4
 }
 return rows
}""")
assert all(r['before']['text'] for r in data),data
result=dict(html=hashlib.sha256((root/'Skybreak.html').read_bytes()).hexdigest(),cases=data)
with out.open('x') as f:json.dump(result,f,ensure_ascii=False,indent=1)
for r in data:print(r['kind'],r['before']['text'],'->',r['after']['text'],r['after']['queued'])
if '--check' in sys.argv:assert all(r['retained'] for r in data),data
