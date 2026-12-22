"""Single-variable staging outside the worktree. No mutation of the frozen candidate."""
from pathlib import Path
import shutil,sys,hashlib,subprocess as sp
stage=Path(sys.argv[1]).resolve()
def edit(p,old,new):
 s=p.read_text();assert s.count(old)==1,old
 p.write_text(s.replace(old,new))
def build(key,part):
 folder=stage/key;folder.mkdir(parents=True)
 for name in ('src','assets'):shutil.copytree(name,folder/name)
 shutil.copy('build.py',folder/'build.py')
 script=folder/'src'/part
 if key=='cold':
  edit(script,'if(previous!==signature){previous=signature;return direct()}', '''// Form both layers on the first draw. Do not allocate while moving.
    if(previous && previous!==signature){previous=signature;return direct()}
    previous=signature;''')
 elif key=='nodes':
  edit(script,'  function release(v,how){','''  // Only stateless nodes can be reused. Each sample and its filter
  // are still independent. Drop references at the end of each fight.
  const gains=[],panners=[];
  function spare(pool,key,node){
    if(pool.length>=64||node.context.state!=='running')return;
    node[key].cancelScheduledValues(0);
    pool.push(node)
  }
  function take(pool,ctx,make){
    const item=pool.pop();
    return item?.context===ctx?item:ctx[make]()
  }
  function release(v,how){''')
  edit(script,'    v.src.disconnect();v.filter.disconnect();v.vol.disconnect();','''    v.src.disconnect();v.filter.disconnect();v.vol.disconnect();
    if(how!=='cut')spare(gains,'gain',v.vol);''')
  edit(script,'      v.stereo.pan.disconnect();',"""      v.stereo.pan.disconnect();
      if(how!=='cut')spare(panners,'pan',v.stereo.pan);""")
  edit(script,'vol=ctx.createGain();',"vol=take(gains,ctx,'createGain');")
  edit(script,'pan:ctx.createStereoPanner(),refs:0',"pan:take(panners,ctx,'createStereoPanner'),refs:0")
  edit(script,'    firstEnd=Infinity;anchor=previous=null;','    gains.length=panners.length=0;firstEnd=Infinity;anchor=previous=null;')
 diff=sp.run(['diff','-u','--label','a/src/'+part,'--label','b/src/'+part,'src/'+part,script],capture_output=True)
 assert diff.returncode==1
 (Path(sys.argv[2])/(key+'.patch')).write_bytes(diff.stdout)
 sp.run([sys.executable,'build.py'],cwd=folder,check=True)
 print(key,hashlib.sha256((folder/'dist/Skybreak.html').read_bytes()).hexdigest())
build('cold','hangar.js')
build('nodes','battleaudio.js')
