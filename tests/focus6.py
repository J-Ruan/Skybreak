"""Two P90 shots in one simulation batch. Synthetic blur and visibility events.
The actual menu handles pause/resume. This cannot test an OS audio interruption."""
from listen6 import session,pcm,save,levels
from pathlib import Path
import sys

out=Path(sys.argv[1])
out.mkdir(parents=True)
with session() as (_,js):
    data=js("""async()=>{
        resetGame('range',{id:0,seed:41,practice:true,cfg:{}});
        listen6(4);
        const trace=await slots6(18,.2,i=>{
          if(i===0||i===5||i===12){
            input.fire=true;advance8(10);input.fire=false;Sound.say('hold','order',4)
          }
          if(i===1)window.dispatchEvent(new Event('blur'));
          if(i===3||i===10)proceed();
          if(i===6||i===9){
            Object.defineProperty(document,'hidden',{configurable:true,value:i===6});
            document.dispatchEvent(new Event('visibilitychange'))
          }
          if(i===13)home();
          return {i,state,panel,hidden:document.hidden,stats:Sound.stats(),subtitle:Sound.subtitle(),ammo:p.ammo[p.mode]}
        });
        delete document.hidden;return trace
    }""")
    a=pcm(js)
for q in data['actions']:
    start=round((q['clock']+.15)*data['hz'])
    q['tail']=levels(a[start:start+2000])
save(out/'focus',data,a)
print([(q['i'],q['state'],q['stats']['live'],q['stats']['radio'],round(q['tail']['peak'],6)) for q in data['actions']])
shots=[x for x in data['events'] if x['type']=='event' and x['kind']=='shot']
paths={x['id']:x['at'] for x in data['events'] if x['type']=='path'}
print([(x['time'],x['clock'],paths[x['id']]) for x in shots])
assert len(shots)>=2 and shots[0]['clock']==shots[1]['clock']
assert abs((shots[1]['time']-shots[0]['time'])-(paths[shots[1]['id']]-paths[shots[0]['id']]))<.0001
for i in [1,2,3,4,6,7,8,9,10,11,13,14,15,16,17]:
    q=data['actions'][i]
    assert not any(q['stats'][k] for k in ['radio','queued','live','paths'])
    assert q['tail']['peak']<.00031,(i,q['tail'])
