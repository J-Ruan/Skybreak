"""Same lobby, gear and menu interactions on source and release, before entering a raid."""
import sys,hashlib,tempfile,subprocess
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from rig8 import rig,root
def run(path):
 print(hashlib.sha256(path.read_bytes()).hexdigest())
 with rig((640,360),auto=False,source=path) as (page,js,_):
  page.context.add_init_script("""let randomIndex=4091;window.cursor=0;Math.random=()=>{cursor++;return (randomIndex=(Math.imul(randomIndex,1664525)+1013904223)>>>0)/4294967296}""")
  page.reload();page.keyboard.press('Enter');page.wait_for_selector('#introGate',state='detached')
  result=js("""async()=>{
    await manifest.refresh();pref.mute=true;pref.quality='low';await prepare();resize();
    const marks=[['ready',cursor]];
    const bay=makeHangar();marks.push(['bay',cursor]);
    for(let i=0;i<15;i++){
      const row=[i];
      rig.weapon(i);row.push(cursor);
      bay.show(i%8,i,{});row.push(cursor);
      const cfg=bench.clean(i,{muzzle:'brake',sight:'dot',rail:'laser',grip:'angle',magazine:'combo'});
      bay.show(i%8,i,cfg);row.push(cursor);
      rig.carryModel(i,{});row.push(cursor);
      marks.push(row)
    }
    await portraits.ready();bay.paint(2.54,-.19,1.39,.33,0);marks.push(['paint',cursor]);
    front.hidden=true;overlay.hidden=false;state='play';
    resetGame('raid',{seed:41,practice:true,load:[],id:uniqueId(),weather:7});
    marks.push(['raid',cursor]);render(.016);marks.push(['draw',cursor]);
    advance8(620);render(.016);marks.push(['route',cursor]);
    return [marks,enemies.map(e=>[e.pos.toArray(),e.hp])]
  }""")
  print(result[0],flush=True)
  return result
with tempfile.TemporaryDirectory() as tmp:
 path=Path(tmp)/'base.html'
 path.write_bytes(subprocess.check_output(['git','show','d641b72:vector/Skybreak.html'],cwd=root))
 a=run(path)
 b=run(Path(sys.argv[1]) if len(sys.argv)>1 else root/'Skybreak.html')
 for r,s in zip(a[0],b[0]):print(r[0],[j-i for i,j in zip(r[1:],s[1:])])
 assert a==b
 print('PASS first build, lobby clones, attachments, eight wardrobe kits, globals and patrol')
