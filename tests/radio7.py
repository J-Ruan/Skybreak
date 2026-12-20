"""Anonymous fixed-clock drill. Real browser keys, normal AudioContext and HUD Canvas."""
from rig8 import rig,root
from pathlib import Path
from hashlib import sha256
import json,sys
out=Path(sys.argv[1]);out.mkdir(parents=True)
src=Path(sys.argv[2]) if len(sys.argv)>2 else root/'Skybreak.html'
strict='--check' in sys.argv
data=dict(html=sha256(src.read_bytes()).hexdigest(),rows=[])
with rig((844,390),source=src) as (page,js,_):
 js(Path('tests/fixtures4.js').read_text())
 js("""()=>{
  window.log7=[];window.drawn7=[];
  const write=ctx.fillText;
  ctx.fillText=function(str,x,y,...args){drawn7.push([String(str),x,y]);return write.call(this,str,x,y,...args)};
  window.read7=()=>{
   drawn7=[];render(.016);drawHUD();
   const m=s.match;
   return {clock:s.time,phase:m.phase,order:m.order?.id,history:m.history,live:m.live,line:Sound.subtitle(),drawn:drawn7,stats:Sound.stats()}
  };
  window.start7=(site,mute,success)=>{
   const m=defense4(site,0,success?5.35:4.95,true);
   manifest.data.book.gear.notify=true;
   pref.mute=mute;Sound.set(mute?0:.72,0,mute?0:.72);Sound.unlock();
   Sound.stopRadio();Sound.audit(x=>log7.push(x));
   p.ground=true;m.step(.01);Sound.update()
  };
  window.go7=n=>{advance8(n,x=>{s.match.step(x);Sound.update()})}
 }""")
 for site in (0,1):
  for mute in (False,True):
   for n in (5,10,50):
    label=f"{'AB'[site]}-{'mute' if mute else 'voice'}-{n*10}"
    js("a=>start7(...a)",[site,mute,False])
    js("go7("+str(n)+")");page.keyboard.press('4')
    row=dict(label=label,after=js("read7()"))
    if n==10:
     page.screenshot(path=out/(label+'.jpg'),quality=91)
     js("Sound.set(.72,0,0)");row['switchOff']=js('read7()')
     js("Sound.set(.72,0,.72)");row['switchOn']=js('read7()')
    js(f'go7({170-n})');row['hold']=js('read7()')
    js('go7(50)');row['past']=js('read7()')
    js('go7(280)');row['verdict']=js('read7()')
    data['rows'].append(row)
    print(label,row['after']['line'],row['hold']['line'],row['verdict']['line'],flush=True)
  js('site=>start7(site,false,true)',site)
  page.keyboard.down('f');js('go7(505)');page.keyboard.up('f')
  data.setdefault('defenses',[]).append(js('read7()'))
 js('home()');data['end']=js('[state,Sound.subtitle(),Sound.stats()]')
 data['events']=js('log7')
 (out/'radio.json').write_text(json.dumps(data,ensure_ascii=False))
for row in data['rows']:
 assert row['after']['order']==0
 assert row['verdict']['history'][0][2]==3 and row['verdict']['line']!='最后五秒！'
 if strict:
  for q in ['after','hold']+(['switchOff','switchOn'] if 'switchOff' in row else []):
   v=row[q]
   assert v['line']=='最后五秒！' and any('最后五秒！' in l[0] for l in v['drawn']),(q,row['label'],v['line'])
  assert row['past']['line']!='最后五秒！'
  if 'switchOn' in row:assert not row['switchOn']['stats']['radio']
assert all(q['history'][0][2]==4 and q['line']!='最后五秒！' for q in data['defenses'])
assert data['end'][:2]==['menu',''] and not data['end'][2]['queued']
