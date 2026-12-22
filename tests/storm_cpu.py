"""CPU samples of the foreground page. Audio-device work lives on a separate thread."""
from pathlib import Path
src=Path('tests/storm_mix.py').read_text()
def inject(a,b):
 global src
 assert src.count(a)==1
 src=src.replace(a,b)
inject("for level in [0,1,2]:","for level in [2]:")
inject("  for _ in range(15):","""  profile=page.context.new_cdp_session(page)
  profile.send('Profiler.enable')
  profile.send('Profiler.setSamplingInterval',{'interval':200})
  profile.send('Profiler.start')
  for _ in range(15):""")
inject("  after=timed(browser);cpu={}","""  history=profile.send('Profiler.stop')['profile']
  profile.send('Profiler.disable')
  (out/'cpu.json').write_text(json.dumps(history,separators=(',',':')))
  after=timed(browser);cpu={}""")
exec(compile(src,'tests/storm_mix.py','exec'))
assert meta['sound']['worklet'] and meta['sound']['clock']>0 and meta['sound']['peak']>0
from collections import Counter
hot=Counter()
for n in history['nodes']:
 p=n['callFrame']
 hot[p['functionName'],p['lineNumber']+1]+=n.get('hitCount',0)
for fn,n in hot.most_common(35):print(n,*fn)
