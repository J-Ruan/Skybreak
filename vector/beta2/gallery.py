"""All 15 guns on the range. Actual slot, shot, reload, inspect and movement code."""
import base64,sys,hashlib,json
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from rig8 import rig
out=Path(sys.argv[1]);out.mkdir(exist_ok=True,parents=True)
src=Path(sys.argv[2])/'Skybreak.html'
with rig((800,450),source=src) as (page,js,_):
 js("""()=>{
   pref.mute=true;pref.shake=false;front.hidden=true;overlay.hidden=false;state='play';
   resetGame('range',{seed:41,practice:true,id:2,cfg:{}});
   window.shots2=(id,tag)=>{
     const slot=id===14?'side':'main',other=id===14?'main':'side';
     function prepare2(cfg={},cover=0){
       Object.assign(s.lab,{id:id===14?2:id,cfg,distance:10,cover,drill:0,type:0,infinite:false});
       resetLab();G.slots.side=makeItem('w14',1,id===14?cfg:{});
       if(id===14)selectSlot('side');
       refreshGear();advance8(60);
       if(p.mode!==id||G.active!==slot)throw Error('slot');
     }
     if(tag==='hip')prepare2();
     if(tag==='ads'){input.aim=true;advance8(65)}
     if(tag==='shot'){
       input.aim=false;advance8(50);p.shot=true;advance8(1);
       if(s.bullets!==1||flights.length!==guns[id].pellets)throw Error('shot')
     }
     if(tag==='cycle')advance8(Math.max(1,round(p.cycle*36)));
     if(tag==='partial'){advance8(174);reload();while(p.reload>0&&p.reload<.36)advance8(1)}
     if(tag==='empty'){prepare2();p.ammo[id]=0;reload();while(p.reload>0&&p.reload<.36)advance8(1)}
     if(tag==='rack'){while(p.reload>0&&p.reload<.84)advance8(1)}
     if(tag==='out'){advance8(125);selectSlot(other);while(p.swap&&p.swap<.24)advance8(1)}
     if(tag==='in'){advance8(62);selectSlot(slot);while(p.swap&&p.swap<.78)advance8(1)}
     if(tag==='inspect'){advance8(34);inspectWeapon();advance8(61)}
     if(tag==='wall'){
       prepare2({},2);p.pos.z=labWorld.barrier.z+.505;advance8(35);
       const expected=clamp((wield().length+.18-freeRay(p.eye,forward(),2))/.38);
       if(p.wall<.05||Math.abs(expected-p.wall)>.01)throw Error('wall '+id+' '+p.wall)
     }
     if(tag==='kit'||tag==='mod-ads'){
       const cfg=bench.clean(id,{grip:'vertical',sight:'dot',rail:'lamp',muzzle:'brake',magazine:compatible(id,'extended')?'extended':'quick'});
       prepare2(cfg);
       if(!Object.keys(wield().cfg).length)throw Error('mods');
       if(tag==='kit'){inspectWeapon();advance8(60)}else{input.aim=true;advance8(86)}
     }
     if(tag==='leanL'||tag==='leanR'){
       prepare2();input[tag]=true;advance8(52)
     }
     if(p.mode!==id)throw Error('switch '+id+' '+tag);
     if(tag==='partial'&&p.empty||tag==='empty'&&!p.empty||tag==='rack'&&!p.chamber[id])throw Error('path');
     for(let j=0;j<2;j++)render(.016);
     const gl=display.getContext();
     if(gl.getError()||gl.isContextLost())throw Error('GL');
     const c=document.createElement('canvas');c.width=W;c.height=H;
     const pen=c.getContext('2d');pen.drawImage(cv,0,0,W,H);pen.drawImage(hud,0,0,W,H);
     return {id,tag,mode:p.mode,slot:G.active,cfg:wield().cfg,ammo:p.ammo[id],reload:p.reload,aim:p.aim,wall:p.wall,lean:p.lean,swap:p.swap,
       inspect:p.inspect,empty:p.empty,chamber:p.chamber[id],img:c.toDataURL('image/jpeg',.94).split(',')[1]}
   }
 }""")
 records=[]
 for i in (list(map(int,sys.argv[3:])) or range(15)):
  for tag in 'hip ads shot cycle partial empty rack out in inspect wall kit mod-ads leanL leanR'.split():
   item=js('a=>shots2(...a)',[i,tag])
   data=base64.b64decode(item.pop('img'));assert len(data)>4000
   (out/f'{i:02d}-{tag}.jpg').write_bytes(data);records.append(item)
  print(i,len(records),flush=True)
 (out/'frames.json').write_text(json.dumps(dict(bundle=hashlib.sha256(src.read_bytes()).hexdigest(),records=records)))
print('PASS gallery')
