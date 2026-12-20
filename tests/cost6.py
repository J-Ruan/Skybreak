"""Audio supplement. Preserve cost5 inputs, ordering and frame readback, log the real context clock.
Arguments as in cost5. Add --switch to compare off vs on for one HTML."""
from pathlib import Path
import sys
src=Path('tests/cost5.py').read_text()
switch='--switch' in sys.argv
if switch:sys.argv.remove('--switch')
def replace(x,y):
 global src
 assert src.count(x)==1,x
 src=src.replace(x,y)
replace("let rng=41;", """window.NativeAC=window.AudioContext;
   window.AudioContext=function(){return window.real6=new window.NativeAC()};
   let rng=41;""".replace('\n',' '))
replace('meta=js("""async mode=>{','meta=js("""async ([mode,audible])=>{')
replace('pref.mute=true;',"""pref.mute=!audible;
   const acStart=performance.now(),prior=!!window.real6;
   Sound.set(audible?.85:0,audible?.48:0,audible?.85:0);
   if(audible){Sound.unlock();await real6.resume()}
   const prepMs=performance.now()-acStart,audio0=window.real6?.currentTime||0;""")
replace("mode==='raid'?0:undefined","mode==='raid'?2:undefined")
replace('advance8(3);const sim=',"""advance8(3);Sound.tick(.03,true,s.wave||1,p.move||0,!!p.dash,(p.hp||0)/100);const sim=""")
replace('info.render.triangles]', 'info.render.triangles,window.real6?.currentTime||0,s.climate?.rain||0]')
replace('return {buildTime,','return {audible,audio0,prepMs,prior,buildTime,')
replace('}""",mode)','}""",[mode,audible])')
replace('def run(path,mode):','def run(path,mode,audible):')
replace('pair[k]=run(p,mode)',"pair[k]=run(p,mode,k=='after' or "+str(not switch)+")")
replace('  data=rows[30:]',"""  meta['afterSound']=js("Sound.stats?.()||null")
  if audible:assert rows[-1][19]>rows[0][19] and js("real6.state==='running'")
  if mode=='raid':assert max(r[20] for r in rows)>.5
  data=rows[30:]""")
exec(compile(src,'tests/cost5.py','exec'))
