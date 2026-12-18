"""Lockstep patrol and global random cursor comparison for changes in renderer allocations."""
import json,hashlib,tempfile,subprocess
from rig8 import rig,root,Path

def run(source):
 with rig((480,270),source=source,auto=False) as (page,js,_):
  page.context.add_init_script("""let rand15=4091; window.cursor15=0;
   Math.random=()=>{++cursor15;return (rand15=(Math.imul(rand15,1664525)+1013904223)>>>0)/4294967296}""")
  page.reload();page.keyboard.press('Enter');page.wait_for_selector('#introGate',state='detached')
  result=js("""async()=>{
    await manifest.refresh();pref.mute=true;pref.quality='low';await prepare();resize();
    const out=[[cursor15]];
    for(const mode of ['raid','royale','raid']){
      front.hidden=true;overlay.hidden=false;state='play';
      resetInput();resetGame(mode,{id:uniqueId(),practice:true,weather:7,load:[],n:16,seed:41});
      let row=[mode,cursor15];advance8(80);
      row.push(cursor15,enemies.map(e=>[e.pos.toArray(),String(e.fire),e.hp]));home();
      row.push(cursor15);out.push(row)
    }
    return out
  }""")
  print(result,flush=True)
  print(source,[(r[0:3],r[-1]) for r in result],hashlib.sha256(json.dumps(result).encode()).hexdigest(),flush=True)
  return result
with tempfile.TemporaryDirectory() as tmp:
 path=Path(tmp)/'ac77596.html'
 path.write_bytes(subprocess.check_output(['git','show','ac77596:vector/Skybreak.html'],cwd=root))
 first=run(path)
 values=run(root/'Skybreak.html')
 assert first==values
 print('PASS matching RNG cursors and guards',flush=True)
