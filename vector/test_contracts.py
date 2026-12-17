"""Walk the L2 and elite routes. The hospital route is in test_extraction."""
from test_bundle import bundle,root
with bundle() as t:
    js=t.evaluate
    js("async()=>{requestAnimationFrame=()=>{};build();live=true;await manifest.acquire()}")
    walk=(root/'test_raid_walk.js').read_text()
    for seed,contract in [(3,0),(6,2)]:
        js("""([seed,contract])=>{
          setTestSeed(5027);pref.primary=3;pref.difficulty=1;resetGame('raid',{seed,contract,...manifest.begin([])});proceed()
        }""",[seed,contract])
        d=js(walk,dict(goal='goal'))
        print(seed,contract,d['result'],d['hp'],d['kills'],d['time'],flush=True)
        assert d['result']=='pouch',d
        assert js("""()=>{
          const item=G.focus.items.find(o=>o.task);
          if(!item)return false;
          $('#pouch [data-cell=n'+item.uid+']').click();$('#pouch [data-bag=take]').click();closePack();
          return hasTask()&&(!s.raid.contract||s.raid.eliteDown)
        }""")
        d=js(walk,dict(goal='normal'))
        print(seed,contract,d['result'],d['hp'],d['kills'],d['time'],js('[manifest.data.last?.net,manifest.data.last?.bonus]'),flush=True)
        assert d['result']=='撤离成功' and js("manifest.data.last.bonus===catalog[contracts[s.raid.contract][2]].value"),d
