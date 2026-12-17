"""Check seed reproducibility and lower-quality visibility, using controlled cameras."""
from test_bundle import bundle,root
from sys import argv
with bundle() as t:
    js=t.evaluate
    js("""async()=>{
      requestAnimationFrame=()=>{};pref.quality='low';build();live=true;
      await manifest.acquire();
      window.jumpIn=seed=>{resetGame('raid',{...manifest.begin([]),seed});proceed()};
      window.snapshot=()=>{
        const r=s.raid;
        r.navigate='gold';raidGuide();
        if(!town.route.length||!r.gold.items.some(o=>o.key==='file'&&!o.task))throw Error('gold');
        const end=town.route.at(-1);
        if(end.distanceTo(r.gold.pos)>3)throw Error('route '+end.toArray()+' '+r.gold.pos.toArray());
        return [r.gold.id,r.pads.map(q=>q.i),r.gold.items.map(o=>o.key)]
      }
    }""")
    gold=set()
    for seed in (3,11,16,27):
        def check():
            record=js("n=>{jumpIn(n);const layout=snapshot();settleRaid('放弃');return layout}",seed)
            gold.add(record[0])
            return record
        a=check()
        assert a==check()
        print('PASS stable seed',seed,a,flush=True)
    assert gold=={'L4','L9','L3','Z1'}
    js("""()=>{
      jumpIn(4);const q=s.raid.pads[0];p.pos.copy(q.pos);p.pos.z-=6;
      p.yaw=PI;p.pitch=-.06;walk(.01);render(.016)
    }""")
    if '--capture' in argv:t.screenshot(path=str(root/'phase5/low-exit.jpg'),quality=92)
    js("""()=>{
      settleRaid('放弃');resetGame('team');proceed();steps(192);
      const a=enemies.find(e=>!e.player.side&&lineOfFire(p.eye,e.pos));
      const d=a.pos.clone().sub(p.eye);p.yaw=atan2(d.x,-d.z);p.pitch=atan2(d.y,hypot(d.x,d.z));render(.016)
    }""")
    if '--capture' in argv:t.screenshot(path=str(root/'phase5/low-team.jpg'),quality=92)
    print('PASS low detail')
