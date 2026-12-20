"""Three contracts, native aperture, combat and receipt with a disposable practice profile."""
from pathlib import Path
from rig8 import rig,root
import hashlib,sys,json
out=Path(sys.argv[1]);out.mkdir(parents=True)
data={'html':hashlib.sha256((root/'Skybreak.html').read_bytes()).hexdigest(),'active':[]}
with rig((640,360)) as (t,js,_):
 js(Path('tests/pilot5.js').read_text())
 data['draws']=js("""()=>[0,1,2,3,4,5,6,7,14,21,28,56,35,42,49,63,70,77,84,112,168].map(seed=>{
    fresh5('raid',{id:uniqueId(),seed,load:[],contract:seed%3});
    const r=s.raid;
    return {seed,drop,zones:sectors.length,contract:r.contract,local:r.local.id,priority:r.priority,exit:r.pads[0].name,gate:r.pads[1].need.id,alt:r.pads[1].name}
 })""")
 # Reuse the original navigation pilot. Track real steps, local spotting and station controls.
 code=Path('src/test_raid_walk.js').read_text().replace("if(ok&&stop)", "if(ok&&station){activateStation();break} if(ok&&stop)").replace("let q=goal===","let q=goal==='manual'?town.target:goal===").replace("if(ok&&stop)","if(goal==='manual'&&(ok||r.eliteDown))break; if(ok&&stop)").replace('tick(.01);',"""const at=p.pos.clone();tick(.01);log5.meters+=range(at,p.pos);
    for(const e of enemies)if(e.ai?.visible&&!seen5.has(e)){seen5.add(e);log5.spotted++}
    if(i%100===0)log5.steps.push([+s.time.toFixed(2),...p.pos.toArray().map(x=>+x.toFixed(2)),p.hp,s.bullets,G.kg,G.tier,r.navigate,town.guide?.label,r.holding?.i]);""")
 js("void (window.pilot5="+code+")")
 for job,seed in enumerate([63,70,56] if '--power' in sys.argv else [2,3,1]):
  for via in [False,True]:
   for heavy in [False,True]:
    if '--power' in sys.argv and (not via or heavy):continue
    if '--retry' in sys.argv and (job!=2 or not via or not heavy):continue
    choice=[job,seed,via,heavy]
    row=js("""([contract,seed,via,heavy])=>{
     const load=heavy?[mint('v5',1),mint('h3',1),mint('light',162),mint('case',2),mint('metal',4),mint('metal',4)]:[];
     const plan=carryPlan(load);if(plan.error)throw Error(plan.error);
     const stock=()=>[manifest.data.rev,manifest.data.coins,manifest.data.stock.length];
     const before=stock();
     fresh5('raid',{id:uniqueId(),seed,load,contract});
     window.log5={contract,seed,via,heavy,before,steps:[],spotted:0,meters:0,opened:[],legs:[],start:G.kg,tier:G.tier};window.seen5=new Set();
     const log=log5,r=s.raid,[a,b]=r.pads;log.locked=padReason(b);
     function leg(goal){
      if(r.ends||state!=='play')return;
      const res=pilot5({goal,jog:true,heal:true,fire:true,limit:108});
      log.legs.push(structuredClone(res));
      if(panel==='pouch'){
       const v=G.focus;
       for(const o of [...v.items].sort((x,y)=>Number(!!y.task)-Number(!!x.task))){
        if(o.task||['aid','light','metal','case','file'].includes(o.key)){
         const status=transact('n'+o.uid,'take',true);log.opened.push([v.id,o.key,!!o.task,status.error||'ok',G.kg])
        }
       }
       closePack();raidGuide()
      }
     }
     if(via)leg('near');
     if(!hasTask())leg('goal');
     if(contract===2&&!hasTask()&&!r.ends){
      for(const [x,z] of [[34,-97],[46,-111],[39,-96],[49,-102]]){
       if(r.eliteDown||r.ends)break;
       town.target={pos:point9(x,z),name:'基地搜索'};leg('manual')
      }
      if(!r.ends)leg('goal')
     }
     if(via){leg('alt');if(town[b.need.id])leg('alt')}
     else leg('normal');
     log.stats=r.receipt?.stats;log.exit=r.receipt?.reason;log.hp=p.hp;log.ammo=p.ammo[p.mode];log.end=G.kg;
     log.activated=!!town[b.need.id];log.station=b.need.id;log.hasTask=hasTask();log.counts=G.counts;log.after=stock();
     return log
    }""",choice)
    data['active'].append(row)
    print(choice,row.get('exit'),row.get('hasTask'),row['station'],row['activated'],round(row['meters']),round(row['start'],1),row['hp'],[x['result'] for x in row['legs']],flush=True)
    (out/'port.json').write_text(json.dumps(data,ensure_ascii=False))
