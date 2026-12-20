"""Independent randomness, competing loot groups and repeat trigger checks."""
from pathlib import Path
import json,sys,hashlib
from rig8 import rig,root
out=Path(sys.argv[1]);out.mkdir(parents=True)
log={'html':hashlib.sha256((root/'Skybreak.html').read_bytes()).hexdigest()}
with rig((640,360),auto=False) as (t,js,_):
 t.add_init_script('window.rng5=41;Math.random=()=>((rng5=Math.imul(1664525,rng5)+1013904223>>>0)/4294967296)')
 t.reload();t.keyboard.press('Enter');t.wait_for_selector('#introGate',state='detached')
 js("async()=>{await manifest.refresh();pref.quality='low';await prepare();resize()}")
 for k in ['fixtures4','pilot5']:js(Path('tests/'+k+'.js').read_text())
 def save(k,obj):
  log[k]=obj
  (out/'contact.json').write_text(json.dumps(log,ensure_ascii=False,indent=1))
 for n in [16,32]:
  results=[]
  for seed in [73,79,916]:
   pair=js("""([n,seed])=>{
    const generate=distribute5;
    function trial(change){
      window.rng5=seed;const generation=[];
      distribute5=(m,place)=>{
        const draw=m.rnd;
        if(change)m.rnd=(i,k)=>draw(i+700,k);
        generation.push(rng5);generate(m,place);generation.push(rng5);
        m.rnd=draw
      };
      const m=fresh5('royale',{n,seed,weather:-1}),roster=m.players;
      const items=m.sites.map(q=>q.items.map(x=>x.key).join('/'));
      if(change)m.sites.reverse();
      const before={generation,preShot:rng5,land:roster.slice(1).map(u=>u.land.toArray()),weather:[s.climate.rain,s.climate.night,s.climate.fog],plane:m.flight};
      let c={x:0,z:0,r:455};before.zones=cycles9.map((_,i)=>c=m.zone(c,i));
      m.me.air=0;p.ground=true;place4(m.me,point9(-68,12),PI);
      shoot();before.shot=flights.map(f=>[f.shot.mode,f.vel.toArray()]);
      distribute5=generate;
      return {before,items}
    }
    return [trial(false),trial(false),trial(true),trial(false)]
   }""",[n,seed])
   results.append({'seed':seed,'pair':pair})
   save('streams'+str(n),results)
   print(seed,[r['before']['generation'] for r in pair],[r['before']['preShot'] for r in pair],flush=True)
   # The first reset changes the world and populates shared render caches.
   # Hold warm state constant with unchanged runs on either side of the variant.
   assert all(r['before']['generation'][0]==r['before']['generation'][1] for r in pair)
   assert pair[1]['before']['shot'] and pair[1]['items']!=pair[2]['items'] and pair[1]['before']==pair[2]['before']==pair[3]['before'],seed
  print('streams',n,len(results),flush=True)
 for seed in (73,79,916):
  row=js("""seed=>{
    const m=fresh5('royale',{seed,n:16}),u=m.me,v=m.players[1],q=m.sites[0];
    keep4(m,[u,v,m.players[2]]);
    u.air=v.air=0;p.ground=true;v.actor.hidden=false;
    place4(u,q.pos.clone().add(point9(0,1.15)),PI);
    place4(v,q.pos.clone().add(point9(0,2.3)));
    G.bag[0]=makeItem('aid');refreshGear();m.discard(0);kill4(v);
    const options=[];m.check=0;step4(1);resetInput();
    for(let j=0;j<3;j++){
      options.push(m.near?.kind);key9('KeyG')
    }
    m.chosen=null;m.check=0;step4(1);
    const before=m.sites.map(q=>q.items.map(o=>o.uid)),lead=m.near?.kind;
    return {lead,options,before}
  }""",seed)
  def snap():return js('s.match.sites.map(q=>q.items.map(o=>o.uid))')
  t.keyboard.down('f');js('step4(1)');row['first']=snap();js('step4(20)');row['held']=snap();t.keyboard.up('f');js('step4(1)')
  js("pause()");t.keyboard.press("f");row['pause']=snap()
  js("closeModal();state='play';key9('KeyB')");t.keyboard.press("f");row['pack']=snap()
  save('crowd'+str(seed),row)
  print(seed,row['options'],row['lead'],flush=True)
  assert row['lead']=='枪架' and set(row['options'])=={'枪架','丢弃','遗物'}
  assert row['before']!=row['first']==row['held']==row['pause']==row['pack']
