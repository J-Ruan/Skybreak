from rig9 import *
from tempfile import TemporaryDirectory
from subprocess import check_output
import json
with TemporaryDirectory() as tmp:
 f=Path(tmp)/'Skybreak.html'
 f.write_bytes(check_output(['git','show','10f641c:vector/Skybreak.html']))
 with rig(source=f) as (t,js,snap):
  legacy=js("""async x=>{
    const old=manifest.preview(x);old.stock[0].favorite=true;
    old.kit=old.insured=[old.stock[0].pid];
    await manifest.restore(old,manifest.data.rev);
    return archive.pack(manifest.data)
  }""",(root/'phase7/test6.json').read_text())
  if '--capture' in sys.argv:(out/'test8.json').write_text(legacy)
with rig() as (t,js,snap):
 assert js("""async x=>{
   const before=JSON.stringify(manifest.data),d=manifest.preview(x);
   if(JSON.stringify(manifest.data)!==before)return false;
   await manifest.restore(d,manifest.data.rev);
   await manifest.restore(manifest.preview(x),manifest.data.rev);
   return !!localStorage.getItem(manifest.key+'.rollback')
 }""",legacy)
 expected=json.loads(legacy)
 actual=js('manifest.data')
 for k in ('stock','coins','kit','insured','book','workshop','plans'):assert actual[k]==expected[k],k
 print('PASS v8 import',[(a['pid'],a.get('rounds'),a.get('favorite'),a.get('locked'),a['pid'] in actual['insured']) for a in actual['stock'][:2]])
 assert js('manifest.acquire()')
 other=t.context.new_page()
 other.route('https://storm.test/',lambda r:r.fulfill(content_type='text/html;charset=utf-8',body=(root/'Skybreak.html').read_bytes()))
 other.goto('https://storm.test/')
 assert not other.evaluate('manifest.acquire()')
 other.close()
 print(js("""()=>{
 const check=(x,label)=>{if(!x)throw Error(label+' / '+manifest.status())};
 const data=()=>manifest.data;
 const select=()=>JSON.stringify([data().coins,data().stock,data().insured,data().kit,data().stats,data().book.story,data().book.chain,data().book.rating,data().book.crew,data().plans,data().orders]);
 const baseline=select(),put=Storage.prototype.setItem;
 const fault=()=>Storage.prototype.setItem=()=>{throw Error('quota')},heal=()=>Storage.prototype.setItem=put;
 let first;
 for(let i=0;i<100;i++){
   const mode=i%2?'defuse':'royale';
   s.mode=mode;s.time=0;s.tactical=true;s.level=1;s.score=0;sortie.init({});const r=s.run;
   r.port.weather=[[0,0]];
   r.route=[[0,0,0,0]];
   Object.assign(r,{damage:i%2?600:450,kills:i%2?5:4,match:i%2?
     {map:'gate',n:10,score:[5,5],rounds:[],plant:2,disarm:0}:
     {map:'mist',n:32,places:[],zones:[],rank:3,lived:13,inside:2}});
   r.port.kills[0]=r.kills;
   Object.assign(r,{duration:13,elapsedMs:13000,time:Date.now(),result:i%2?'平局':'战败',success:false,excluded:false});
   if(!i){first=structuredClone(r);fault();check(!manifest.enter(r)&&!data().active,'failed enter');heal()}
   check(manifest.enter(r),'enter');check(!manifest.complete({...r,mode:'classic'}),'bad mode');
   if(i)check(!manifest.complete(first),'old during active');
   if(!i){fault();check(!manifest.complete(r)&&data().active.id===r.id,'failed write');heal()}
   const report=manifest.complete(r);
   check(report&&report.xp===(i%2?162:129),'retry');
   check(!manifest.complete(r)&&!data().active,'duplicate');
   check(select()===baseline,'asset isolation')
 }
 check(!manifest.complete(first),'stale');check(data().book.serial===100,'serial');
 check(data().book.reports.length===30&&data().book.reports.filter(o=>o.route).length===5,'capacity');
 check(manifest.enter({...first,id:uniqueId()})&&manifest.recover()&&manifest.recover(),'interruption');
 check(data().book.serial===101&&data().book.reports[0].xp===0&&!data().active,'once');
 const raw=archive.pack(data());check(manifest.preview(raw).book.serial===101&&archive.size(raw)<=archive.limit,'round trip');
 const old=structuredClone(data());old.book.reports[0].mode='pirate';
 let bad=false;try{manifest.check(old)}catch{bad=true}check(bad,'unknown mode');
 manifest.free();return ['PASS two tabs, 100 results, retry, first receipt replay, recover once',data().book.best,archive.size(raw)]
 }"""))
 final=js('archive.pack(manifest.data)')
with rig() as (_,js,snap):
 assert js('async x=>{await manifest.restore(manifest.preview(x),manifest.data.rev);return manifest.data.book.serial===101}',final)
 print('PASS fresh browser')
