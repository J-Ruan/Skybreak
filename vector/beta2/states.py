"""Equal inputs on two immutable bundles. Gameplay assertions independent of visual targets."""
import sys,gzip,json,hashlib,subprocess,tempfile
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from rig8 import rig,root
out=Path(sys.argv[1]);out.mkdir(exist_ok=True,parents=True)
src=Path(tempfile.mkdtemp())/'baseline.html'
src.write_bytes(subprocess.check_output(['git','show','d641b72:vector/Skybreak.html'],cwd=root))
init="""async()=>{
 await manifest.refresh();pref.mute=true;pref.quality='low';await prepare();resize();
 front.hidden=true;overlay.hidden=false;state='play';pref.tactical=false;
 resetGame('classic',{practice:true,seed:41});
 window.input2=(i,tac,mods)=>{
  const cfg=mods?bench.clean(i,{sight:'dot',muzzle:'brake',grip:'vertical',magazine:'combo',rail:'laser'}):{};
  const check=(c,m)=>{if(!c)throw Error([i,tac,mods,m,p.mode,p.reload,p.ammo[i],p.chamber[i]])};
  if(mods)check(Object.keys(cfg).length,'configuration');
  const log=[],events=[],shots=[];
  const cue=Sound.cue;Sound.cue=(...args)=>events.push(args);
  function start(n){
    resetInput();s.tactical=tac;s.lab=null;flights.length=0;
    Object.assign(p,{mode:i===14?2:i,delay:0,swap:0,reload:0,kick:0,cycle:0,sprint:0,vault:0,shot:false,heat:0,rapid:false});
    initLoadout();initGear();resetAmmo();
    if(tac){
      G.slots[i===14?'side':'main']=makeItem('w'+i,1,cfg);refreshGear();
      if(i===14){selectSlot('side');tickMagazine(.5)}
      G.bag.fill(null);G.bag[0]=makeItem(caliber(i),guns[i].mag)
    }else{G.arcade[i]=derive(i,cfg);p.mag[i]=wield().mag}
    check(p.mode===i,'entry');p.ammo[i]=n??p.mag[i];
    if(tac)refreshGear()
  }
  function row(marker){
    const k=p.mode;
    const can=!p.delay&&!p.swap&&!p.reload&&!p.melee&&!p.vault&&!p.inspect&&p.sprint<=.42&&p.ammo[k]>0&&!p.chamber[k]&&p.wall<=.8;
    log.push([marker,k,p.ammo[i],p.reserve[i],!!p.chamber[i],p.empty,+p.reload.toFixed(7),+p.swap.toFixed(7),can,
      tac?G.bag.map(o=>o?[o.key,o.n]:null):[],tac?G.active:null,tac?activeGun().aidAmmo||0:0]);
    rig.update({time:log.length*.01,dt:.01,mode:k,ammo:p.ammo[k],swap:p.swap,reload:p.reload,empty:p.empty,bolt:p.chamber[k],shotCount:s.bullets});
    const arm=rig.weapon(k);check(arm.g.visible&&arm.mag.position.toArray().every(Number.isFinite),'visual');
    if(arm.mounts){
      check(Math.abs(arm.mounts.sight.y-arm.eyeY)<1e-6,'axis');
      check(Math.abs(arm.mounts.muzzle.z+arm.len+.055+(parts[wield().cfg.muzzle]?.length||0))<1e-5,'muzzle');
      if(!p.reload)check(arm.mag.position.length()<1e-6&&arm.mag.rotation.x===0,'reset')
    }
  }
  function step(f){
    const v=(f-p.reload)*wield().load*(p.empty?1:.78);
    check(v>0,'clock');tickMagazine(v);row(f)
  }
  function change(other){
    const old=p.mode;
    if(tac)selectSlot(other?i===14?'main':'side':i===14?'side':'main');
    else swap(other?(i+1)%14:i);
    check(p.swap,'start swap');let total=.29*guns[p.next].weight;
    tickMagazine(.498*total);row('swap .499');check(p.mode===old,'early swap');
    tickMagazine(.002*total);row('swap .501');check(p.mode!==old,'late swap');
    tickMagazine(.5*total);row('swap end');check(!p.swap,'end swap')
  }
  start();reload();row('full');check(!p.reload,'full');
  if(tac){
    p.ammo[i]=0;G.bag.fill(null);reload();row('no reserve');check(!p.reload,'no reserve');
    start(2);G.bag=G.bag.map(()=>makeItem(caliber(i),catalog[caliber(i)].stack));
    reload();step(.201);row(s.msg);check(!p.reload&&p.ammo[i]===2&&s.msg.includes('无法收回'),'rollback');
    start(2);activeGun().aidAmmo=2;const r=p.reserve[i];reload();step(.201);
    check(!p.ammo[i]&&r===p.reserve[i]&&!activeGun().aidAmmo,'aid');
    start(0);G.bag[0].n=2;reload();tickMagazine(12);row('short reserve');check(p.ammo[i]===2&&!p.reserve[i],'short')
  }
  for(const dry of [false,true])for(const cut of [.19,.21,.61,.63,.86,.88,1]){
    start(dry?0:2);reload();row(['begin',dry,cut,wield().load*(dry?1:.78)]);
    for(const phase of [.19,.21,.61,.63,.86,.88]){
      step(phase);
      check(!!p.chamber[i]===(dry&&phase>.62&&phase<.87),'chamber');
      if(phase>.2&&phase<.62)check(!p.ammo[i],'eject');
      if(phase>.62)check(p.ammo[i]>0,'seat');
      const fired=s.bullets;p.shot=true;trigger(.01,0);check(fired===s.bullets,'premature');p.finger=0;
      if(phase===cut)break
    }
    if(cut===1){step(1.001);check(!p.reload&&!p.chamber[i],'end');continue}
    const before=[p.ammo[i],p.reserve[i]].join();
    change(true);change(false);
    if(dry&&cut>.62&&cut<.87){
      reload();row('resume');check(p.reload===.77,'resume');tickMagazine(2);row('closed');
      check(!p.chamber[i]&&before===[p.ammo[i],p.reserve[i]].join(),'second debit')
    }
  }
  Sound.cue=cue;return {cfg,log,events}
 };
 window.volley2=(i,mods)=>{
   resetInput();resetGame('range',{seed:41,practice:true,id:i,cfg:{}});
   Object.assign(s.lab,{id:i,cfg:mods?{sight:'dot',muzzle:'brake',grip:'vertical',magazine:'combo'}:{},distance:10,drill:0,infinite:false});
   if(i===14){
     const cfg=bench.clean(14,s.lab.cfg);s.lab.id=2;s.lab.cfg={};resetLab();
     G.slots.side=makeItem('w14',1,cfg);selectSlot('side');advance8(60);
     if(G.active!=='side'||p.mode!==14)throw Error('side')
   }else resetLab();
   input.aim=true;advance8(60);window.seed2=1567;
   const data=[];
   for(const speed of (i===13?[0,1]:[0])){
     if(speed)burstMode();
     p.ammo[i]=3;
     for(let k=0;k<3;k++){
       input.fire=true;p.shot=!k;const n=s.bullets;

       let j=0;while(p.delay>.0100001&&j++<180)advance8(1);
       if(p.fireModes[i])p.shot=true;advance8(1);if(s.bullets===n)advance8(1);
       if(s.bullets!==n+1||flights.filter(f=>f.shot===flights.at(-1).shot).length!==guns[i].pellets)throw Error(['trigger',i,k,s.bullets,n,flights.length]);
       data.push([s.bullets,p.ammo[i],p.delay,dialRPM(wield()),forward().toArray(),flights.map(f=>[f.pos.toArray(),f.vel.toArray(),f.out.toArray()])]);
       if(k===2){input.fire=false;while(p.delay&&j++<300)advance8(1)}
       input.fire=false;data.push([s.lab.shots,s.lab.hits,s.lab.pellets,{...s.lab.parts},s.lab.total,s.lab.last?.zone]);
     }
     advance8(2);if(!p.reload)throw Error('auto');
     const token=JSON.stringify([p.ammo[i],p.reload,s.time]);pause();
     if(state!=='pause'&&state!=='paused')throw Error(state);
     if(token!==JSON.stringify([p.ammo[i],p.reload,s.time]))throw Error('pause');
     closeModal();state='play';resetInput();advance8(640);
     if(p.reload||p.chamber[i]||p.ammo[i]!==p.mag[i])throw Error('finish');
   }
   resetLab();if(s.lab.shots||flights.length||s.bullets||p.reload)throw Error('restart');
   return data
 }
}"""
for label,path in [('d641b72',src),('candidate',root/'Skybreak.html')]:
 print(label,hashlib.sha256(path.read_bytes()).hexdigest(),flush=True)
 with rig((640,360),source=path,auto=False) as (page,js,_):
  page.context.add_init_script('window.seed2=1;Math.random=()=>((seed2=(Math.imul(seed2,1664525)+1013904223)>>>0)/4294967296)')
  page.reload();page.keyboard.press('Enter');page.wait_for_selector('#introGate',state='detached');js(init)
  for i in range(15):
   data=[js('a=>input2(...a)',[i,t,m]) for t in ([True] if i==14 else [False,True]) for m in [False,True]]
   data.extend(js('a=>volley2(...a)',[i,m]) for m in [False,True])
   js("()=>{resetInput();pref.tactical=false;resetGame('classic',{practice:true,seed:41})}")
   payload=json.dumps(data,ensure_ascii=False,separators=(',',':')).encode()
   (out/f'{label}-{i:02}.json.gz').write_bytes(gzip.compress(payload,mtime=0))
   print(label,i,len(data[0]['log']),data[1]['cfg'],hashlib.sha256(payload).hexdigest(),flush=True)
   if label=='candidate':assert gzip.decompress((out/f'd641b72-{i:02}.json.gz').read_bytes())==payload,i
print('PASS paired states and flights')
