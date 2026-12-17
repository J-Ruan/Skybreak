"""Controlled targets. Every measurement fires ordinary projectiles."""
from test_bundle import bundle, root
from sys import argv
with bundle() as t:
    js=t.evaluate
    def capture(name):
        if '--capture' in argv:t.screenshot(path=str(root/'phase5'/(name+'.jpg')),quality=94)
    js("""()=>{
      requestAnimationFrame=()=>{};pref.quality='high';build();live=true;
      window.saved=JSON.stringify([manifest.data,bench.data,pref]);
      resetGame('range');proceed();
      window.setLane=(id,type=0,distance=10,cfg={})=>{
        resetInput();Object.assign(s.lab,{id,type,distance,cfg,cover:0,drill:0});resetLab();input.aim=true;steps(50)
      };
      window.fireOne=(n=60)=>{p.shot=true;steps(n)}
    }""")
    for i in range(15):
        result=js("""i=>{
          setLane(i);const mag=p.ammo[i];fireOne();const hit=s.lab.hits;
          if(p.ammo[i]!==mag-1||p.aim<.7||s.lab.shots!==1||hit!==1)return [false,i,mag,p.ammo[i],hit,s.lab.last];
          reload();steps(650);const data=[p.ammo[i]===mag&&s.lab.reload>0,guns[i].name,s.lab.reload];
          resetLab();return [!flights.length&&!s.lab.shots&&!s.lab.marks.length&&data[0],...data.slice(1)]
        }""",i)
        print('weapon',result,flush=True)
        assert result[0]
    js("""()=>{
      const check=(v,k)=>{if(!v)throw Error(k+' '+JSON.stringify(labRecord()))};
      setLane(7,0,5);fireOne();check(s.lab.hits===1&&s.lab.pellets>1&&labRate(s.lab)==='100%','AA12');
      setLane(10,5,10);fireOne();check(s.lab.hits===1&&s.lab.pellets===2,'double');
      setLane(10,4,25);p.pitch=atan2(1.22-p.eye.y,25);fireOne();check(s.lab.parts['核心'],'core');
      setLane(3);p.pitch=0;fireOne();check(s.lab.parts['头部'],'head');
      setLane(14,3,5);enemies[0].gear.body.hp=1;fireOne();check(s.lab.last.absorbed===1,'one');
      p.pitch=-.09;fireOne();check(s.lab.last.absorbed===0,'broken');
      setLane(3,0,10);fireOne();const raw=s.lab.last.raw;
      setLane(3,0,100);p.pitch=atan2(1.25-p.eye.y+6*10000/234**2,100);fireOne();
      check(s.lab.last&&s.lab.last.raw<raw,'falloff');
      for(const cover of [1,2]){
        setLane(3);s.lab.cover=cover;resetLab();steps(60);fireOne();
        check(s.lab.hits===(cover===1?1:0),'cover')
      }
      setLane(10,1,50);const x=enemies[0].pos.x;
      const d=50/300; p.yaw=atan2(sin((s.time-s.lab.start+d)*1.25)*3.7,50);
      p.pitch=atan2(1.25-p.eye.y+6*d*d,50);fireOne();
      check(enemies[0].pos.x!==x&&s.lab.hits===1,'moving');
      setLane(3,2);s.lab.drill=1;steps(3010);check(s.lab.missed&&s.lab.finished,'pop');
      setLane(3,0,100);fireOne(2);check(flights.length,'flight');resetLab();steps(100);check(!s.lab.last,'stale')
    }""")
    for mod in (False, True):
        out=js("""mod=>{
          setTestSeed(451);setLane(3,0,25,mod?{sight:'x4',muzzle:'brake',magazine:'combo'}:{});
          input.fire=true;steps(120);input.fire=false;steps(40);reload();steps(315);
          const rec=labRecord();s.lab.samples.push(rec);return rec
        }""",mod)
        print('SCAR-L',out,flush=True)
        assert out['shots'] and out['hits']
    js("()=>{resetLab();steps(50);input.aim=false;steps(55);render(.016)}")
    capture('range')
    js("labPanel(false)")
    capture('compare')
    assert js("JSON.stringify([manifest.data,bench.data,pref])===saved&&s.lab.samples[0].reload>s.lab.samples[1].reload")
    print('PASS 15 weapons, pellets, penetration, zones, moving, armor, trials isolated')
