"""Cross-tab Web Locks, cold recovery, quota and readback fault injection.
from enter8 import enter8
Only isolated Chromium storage. The synthetic samples contain no user data."""
from test_bundle import root,which,sync_playwright
import json
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=which("chromium"))
 c=b.new_context(offline=True,viewport=dict(width=1366,height=768))
 c.add_init_script('const frame=requestAnimationFrame.bind(window);requestAnimationFrame=f=>f.name==="loop"?0:frame(f)')
 url='https://stress.test/local'
 c.route(url,lambda r:r.fulfill(content_type='text/html;charset=utf-8',body=(root/'Skybreak.html').read_bytes()))
 t=c.new_page()
 errors=[]
 t.on('pageerror',lambda e:errors.append(str(e)))
 js=t.evaluate
 t.goto(url);enter8(t)
 v2=json.loads((root/'phase7/test6.json').read_text())
 def seed(raw,k=3):
  js("""([x,k])=>{localStorage.clear();localStorage.setItem('skybreak.manifest.'+k,x);
   localStorage.setItem('skybreak.v1',JSON.stringify({primary:3,gearBest:[234,221,0],bests:[10,20,30],quality:'low'}));
   localStorage.setItem('skybreak.workshop',JSON.stringify({version:1,plans:{'3-1':{sight:'dot'}},active:{3:{sight:'x4'}},auto:true}));
   localStorage.setItem('skybreak.team',JSON.stringify({result:'胜利',score:[30,15],kills:18,assists:3,deaths:8}))
  }""",[raw,k])
  t.reload();enter8(t)
  return js("manifest.refresh()")
 for raw in ['{xxx','{"version":4,"schemaVersion":4}','{"version":3,"rev":-1}']:
  assert not seed(raw)
  assert js("manifest.blocked") and js("manifest.originalFile()")==raw and js("localStorage.getItem(manifest.key)")==raw
  js('manifest.preferences();manifest.flush()')
  assert js("localStorage.getItem(manifest.key)")==raw
 print('PASS corrupt and unknown future versions blocked, exact original still readable')
 items=[dict(key='chip',n=1,pid='chip-'+str(i),owner='old') for i in range(120)]
 full={**v2,'stock':v2['stock']+items[:116],'inbox':items[116:119],'capacity':120,'flight':dict(id='old-flight',operator=0,stake=400,before=700,policies=[],fee=0,safe=[items[119]])}
 assert seed(json.dumps(full),2)
 d=json.loads(js('manifest.backup()'))
 assert d['coins']==8158 and d['capacity']==120 and len(d['inbox'])==4 and d['inbox'][-1]['pid']=='chip-119'
 assert d['stock']==full['stock'] and d['last']['reason']=='中断放弃' and d['book']['xp']==0
 assert d['settings']['gearBest']==[234,221,0] and d['team']['kills']==18 and d['workshop']['active']['3']['sight']=='x4'
 js("localStorage.setItem('skybreak.workshop','{}');localStorage.setItem('skybreak.v1','{}');localStorage.removeItem('skybreak.team')")
 t.reload();enter8(t);assert js("manifest.refresh()");assert json.loads(js('manifest.backup()'))==d
 print('PASS V2 full 120 + 3 pending + 1 safe, 90→120 fixture, legacy settings and workshop and team, interrupt exactly once')
 assert seed(json.dumps(v2),2)
 print(js("""async()=>{
   const check=window.guard7=(v,label)=>{if(!v)throw Error(label+' / '+manifest.status())};
   const rev=manifest.data.rev;
   await manifest.update(rev,d=>{d.book.story=1;return d});
   const raw=localStorage.getItem(manifest.key),packed=archive.pack(manifest.data);
   const corrupt=[packed.replace('8158','8159'),'{',' '.repeat(2097153),'['.repeat(22)+'0'+']'.repeat(22)];
   for(const patch of [d=>d.stock.push(d.stock[0]),d=>d.book.gear.badge='bad',d=>d.operator=9,d=>d.book.arms.scar.xp=-2,
     d=>d.book.gear.plate=[3],d=>d.book.daily.items[1].id=d.book.daily.items[0].id,d=>d.settings.primary=88,d=>d.book.gear.paint.akm=1,
     d=>d.flight={id:'foreign',stake:0,operator:0,fee:0,safe:[],before:3,policies:[]}]){
       const a=structuredClone(manifest.data);patch(a);corrupt.push(archive.pack(a))
   }
   for(const src of corrupt){
     let error;try{manifest.preview(src)}catch(e){error=e.message}
     check(error,'import rejected')
   }
   const put=Storage.prototype.setItem;
   const denied=window.deny7=()=>Storage.prototype.setItem=function(k,v){if(k===manifest.key)throw Error('QUOTA');put.call(this,k,v)};
   window.allow7=()=>Storage.prototype.setItem=put;
   denied();let failed=0;
   try{await manifest.update(manifest.data.rev,d=>{career.claim(d,'c1');return d})}catch{failed++}
   try{await manifest.restore(manifest.preview(packed),manifest.data.rev)}catch{failed++}
   allow7();check(failed===2&&localStorage.getItem(manifest.key)===raw&&!manifest.data.book.claims.c1,'atomicity');
   const previous=localStorage.getItem(manifest.priorKey);
   check(JSON.parse(previous).book.story===0,'prior');
   return ['PASS invalid imports, quota on claim and import, prior preserved',corrupt.length]
 }"""),flush=True)
 other=c.new_page();other.goto(url);enter8(other)
 assert other.evaluate("manifest.refresh()")
 # Concurrent attempts against the same revision, with the old lock explicitly held first.
 assert js("manifest.acquire()")
 claim="async()=>{try{await manifest.update(manifest.data.rev,d=>{career.claim(d,'c1');return d});return true}catch{return false}}"
 assert not other.evaluate(claim)
 js('manifest.free()')
 js("window.duel=("+claim+")()")
 win=other.evaluate(claim)
 assert js('duel')!=win
 assert js("manifest.refresh()") and js("manifest.data.book.xp===100")
 assert not js(claim) and not other.evaluate(claim)
 other.close()
 print('PASS race, one award from two writers')
 print(js("""async()=>{
   guard7(await manifest.acquire(),'lock');
   const f=manifest.begin([]),before=localStorage.getItem(manifest.key);
   deny7();guard7(manifest.settle(f.id,[],'撤离成功')===null&&localStorage.getItem(manifest.key)===before,'pending');
   allow7();const v=manifest.settle(f.id,[],'撤离成功'),rev=manifest.data.rev;
   guard7(v&&manifest.settle(f.id,[],'撤离成功')===v&&manifest.data.rev===rev,'retry');
   const stringify=JSON.stringify;
   JSON.stringify=()=>{throw Error('serialize')};
   const refused=!manifest.begin([]);JSON.stringify=stringify;
   guard7(refused&&!manifest.data.flight,'serialize');
   const t=performance.now(),start=manifest.data.book.xp,coins=manifest.data.coins,stock=stringify(manifest.data.stock);
   const day=manifest.data.book.daily.key;
   let grants=0,slow=0,sum=0;
   manifest.free();
   for(let i=0;i<1000;i++){
     guard7(await manifest.acquire(),'lease');
     if(i%2===0){
       const a=manifest.begin([]);guard7(a&&manifest.settle(a.id,[],i%4?'阵亡':'撤离成功'),'raid '+i)
     }else{
       const r={...sortie.interrupted({id:uniqueId(),mode:'team',day,operator:0}),result:'平局',score:[0,0],excluded:false};
       guard7(manifest.enter(r)&&manifest.complete(r),'team '+i)
     }
     manifest.free();
     const ms=manifest.metrics().ms;slow=max(slow,ms);sum+=ms;
     if(i%10===0){
       await manifest.update(manifest.data.rev,d=>{
         // Synthetic completed reward periods independent of the real local calendar.
         const key=career.day(+new Date(2040,0,1+i));
         d.book.daily=career.daily(key);
         d.book.daily.items.forEach(o=>o.n=career.tasks[o.id][2]);
         career.claim(d,'d'+key+'-all');return d
       });grants++
     }
   }
   const d=manifest.data;
   guard7(d.book.reports.length===30&&d.history.length===40&&d.coins===coins+grants*100&&d.book.xp===min(start+250*100+500*20,career.threshold(30)),'rollover');
   guard7(stringify(d.stock)===stock&&d.book.claims.c1&&Object.keys(d.book.claims).filter(k=>k.endsWith('-all')).length===grants,'facts');
   guard7(await manifest.acquire(),'lease');
   const a=manifest.begin([]),previous=localStorage.getItem(manifest.key);
   guard7(!manifest.settle(f.id,[mint('chip',1)],'撤离成功')&&localStorage.getItem(manifest.key)===previous,'old replay');
   guard7(manifest.settle(a.id,[],'放弃'),'close');manifest.free();
   manifest.check(d);const bytes=archive.size(archive.pack(d));guard7(bytes<1048576,'space');
   return ['PASS mixed',1000,grants,d.book.xp,d.coins,d.book.serial,d.history.length,d.book.reports.length,'bytes',bytes,'ms mean/max/total',sum/1000,slow,performance.now()-t]
 }"""),flush=True)
 t.reload();enter8(t);assert js('manifest.refresh()') and js('manifest.data.book.serial===1002')
 js("localStorage.setItem(manifest.key,'{broken')")
 t.reload();enter8(t);assert not js('manifest.refresh()')
 assert js("""async()=>{
   const d=manifest.check(JSON.parse(localStorage.getItem(manifest.priorKey)));
   await manifest.restore(d,manifest.data.rev);
   return !manifest.blocked&&manifest.data.book.claims.c1&&localStorage.getItem(manifest.key+'.rollback')==='{broken'
 }""")
 assert not errors,errors
 print('PASS post-stress restart, corrupt primary explicitly recovered, damaged bytes retained')
 b.close()
