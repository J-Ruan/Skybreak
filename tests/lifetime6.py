"""Reuse the 3+10 legacy sequence, with audio from the first spawn and extra clocks."""
from pathlib import Path
import sys
code=Path('tests/lifetime5.py').read_text()
def change(a,b):
 global code
 assert a in code,a
 code=code.replace(a,b)
change("audio:Sound.portNodes(),","audio:Sound.portNodes(),mixer:Sound.stats(),")
change("audio='--audio' in sys.argv","""audio=True
 js('''async()=>{
   pref.mute=false;pref.music=0;pref.fx=.45;pref.voice=.6;
   const a=performance.now();Sound.set(.45,0,.6);Sound.unlock();
   const boot=window.boot6=performance.now()-a
 }''')
 data['unlockMs']=js('boot6')
 data['start']=js('Sound.stats()')
 data['initialDOM']=session.send('Memory.getDOMCounters')
 full=full.replace('  const stamp=', '  pref.mute=false;Sound.set(.45,0,.6);const stamp=')""")
change('  if audio and i==3:js("Sound.unlock();Sound.set(.45,0)")','  js("pref.mute=false;Sound.set(.45,0,.6)")')
change("if audio and i>=3:js","if audio:js")
change('  if audio and i>=3:assert',"""  assert not any(h['mixer'][k] for k in ['live','queued','radio','paths']),h
  assert h['mixer']['clock']>trial['active']['mixer']['clock'],h
  if audio and i>=3:assert""")
if '--extended' in sys.argv:change('range(13)','range(33)')
exec(compile(code,'tests/lifetime5.py','exec'))
