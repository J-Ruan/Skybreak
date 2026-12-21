"""Build single-factor diagnostics OUTSIDE dist. Intended only for inspect7r."""
from pathlib import Path
import sys,hashlib
directory=Path(sys.argv[1])
base=(directory/'Skybreak.html').read_text()
def variant(name,changes):
 s=base
 for a,b in changes:
  assert s.count(a)==1,a
  s=s.replace(a,b)
 path=directory/(name+'.html')
 assert not path.exists()
 path.write_text(s)
 print(name,hashlib.sha256(path.read_bytes()).hexdigest())
# Pool memoryless stages only. Never recycle a filter (has a delay line) or a source.
variant("reuse",[("  function release(v,how){","""  const freeGain=[],freePan=[];
  function recycleNode(pool,node,param){
    if(pool.length>=64)return;
    param.cancelScheduledValues(0);pool.push(node)
  }
  function release(v,how){"""),
("v.vol.disconnect();","v.vol.disconnect();recycleNode(freeGain,v.vol,v.vol.gain);"),
("v.stereo.pan.disconnect();","v.stereo.pan.disconnect();recycleNode(freePan,v.stereo.pan,v.stereo.pan.pan);"),
("const src=ctx.createBufferSource(),vol=ctx.createGain();","const src=ctx.createBufferSource(),vol=freeGain.pop()||ctx.createGain();"),
("stereo={offset,pan:ctx.createStereoPanner(),refs:0}","stereo={offset,pan:freePan.pop()||ctx.createStereoPanner(),refs:0}")])
# Only split conservative world-space frustum tests. No distance tests.
variant("split", [("const step=36,dst=g.index.array","const step=18,dst=g.index.array"),("let k=i*48;\n          for(let j=start","let k=i*24;\n          for(let j=start"),("const shown=new Uint16Array(boxes.length).fill(4095)","const shown=new Uint16Array(boxes.length).fill(63)"),("shown.fill(4095)","shown.fill(63)"),("}else mask=4095","}else mask=63")])
