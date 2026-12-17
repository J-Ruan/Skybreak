"""Scripted play samples, not pass/fail thresholds for weapon balance."""
from test_bundle import bundle,root
import json,sys
with bundle() as t:
    js=t.evaluate
    js("async()=>{requestAnimationFrame=()=>{};pref.difficulty=1;build();live=true;await manifest.acquire()}")
    samples=[]
    for name,gun,seed,options in [
        ('贴近绕行',7,0,dict(distance=14,jog=True)),
        ('远距观察',10,3,dict(distance=56,watch=440)),
        ('近距切副枪',10,5,dict(sidearm=True)),
        ('自动武器',8,2,dict()),
        ('就近补药',3,2,dict(heal=True))]:
        js("""([gun,seed])=>{
          setTestSeed(3632);pref.primary=gun;resetGame('raid',{...manifest.begin([]),seed});proceed()
        }""",[gun,seed])
        if options.get('heal'):
            js("""()=>{
              openPack();
              for(const key of ['aid','wrap']){
                const index=G.bag.findIndex(o=>o?.key===key);
                $('#pouch [data-cell=b'+index+']').click();$('#pouch [data-bag=drop]').click()
              }
              closePack()
            }""")
            assert js("!G.bag.some(o=>o?.key==='aid'||o?.key==='wrap')")
            d=js((root/'test_raid_walk.js').read_text(),dict(goal='near'))
            assert d['result']=='pouch',d
            js("""()=>{
              const item=G.focus.items.find(o=>o.key==='aid');
              $('#pouch [data-cell=n'+item.uid+']').click();$('#pouch [data-bag=take]').click();closePack()
            }""")
            assert js("G.bag.some(o=>o?.key==='aid'&&o.owner==='find')")
        r=js((root/'test_raid_walk.js').read_text(),options)
        r.update(plan=name,gunId=gun,source='借用包',net=js('s.raid.ends?manifest.data.last.net:null'))
        print(name,r['result'],r['hp'],r['time'],r['roundsByGun'],r['hits'],r['counts']['heal'],r['net'],flush=True)
        samples.append(r)
        if not js('s.raid.ends'):js("settleRaid('放弃')")
    if '--capture' in sys.argv:(root/'phase5/balance.json').write_text(json.dumps(samples,ensure_ascii=False,indent=1))
