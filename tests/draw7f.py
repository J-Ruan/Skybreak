"""Count the submissions by geometry and material on a fixed cost5 setup."""
from rig8 import rig
from pathlib import Path
import sys,json,hashlib
game=Path(sys.argv[1]);out=Path(sys.argv[2]);out.mkdir()
setup=Path('tests/cost5.py').read_text().split('meta=js("""')[1].split('   let ai=')[0]+'''
  input.fire=mode!=='bridge';input.aim=mode!=='bridge'&&mode!=='town';input.forward=['town','bridge'].includes(mode);
  advance8(6);render(.03);
  const draw=display.renderBufferDirect,rows=[];
  display.renderBufferDirect=function(cam,world,geo,mat,obj,group){
    const tri=Math.min(geo.drawRange.count,geo.index?.count||geo.attributes.position?.count)*(obj.count??1)/3;
    rows.push([cam===camera?'world':'rig',mat.type,mat.id,mat.name,mat.side,mat.transparent,tri,obj.name,geo.type,obj.type,obj.renderOrder,
      mat.vertexShader?.slice(-92),Object.keys(geo.attributes).join('/')]);
    return draw.apply(this,arguments)
  };
  advance8(3);render(.03);return rows
 }'''
with rig((480,270),source=game,auto=False) as (page,js,_):
 page.add_init_script("let rng=41;Math.random=()=>((rng=Math.imul(1664525,rng)+1013904223>>>0)/4294967296);")
 for mode in ['opening','bridge','raid','town','defuse','royale']:
  page.reload();page.keyboard.press('Enter');page.wait_for_selector('#introGate',state='detached')
  rows=js(setup,mode)
  (out/(mode+'.json')).write_text(json.dumps(dict(html=hashlib.sha256(game.read_bytes()).hexdigest(),rows=rows)))
  print(mode,len(rows),sum(row[6] for row in rows),flush=True)
