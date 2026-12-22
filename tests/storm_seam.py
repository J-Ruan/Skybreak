"""Locate the single changed pixel in the low-tier raid clip. No score changes.
Reuse the seven raid cameras and capture code, keep full-size RGBA coordinates.
"""
from pathlib import Path
import hashlib,sys,json
arg=Path(sys.argv[2])
doc=Path('dist/Skybreak.html')
out=Path(sys.argv[1])
current=json.loads((out.parent/'ui/pixels/pixels.json').read_bytes())
assert hashlib.sha256(doc.read_bytes()).hexdigest()==current['after']['html']
assert hashlib.sha256(arg.read_bytes()).hexdigest()==current['before']['html']
samples=doc.read_text()
needle='if(planes[k]*x+planes[k+1]*y+planes[k+2]*z+planes[k+3]<-.0005)continue;'
assert samples.count(needle)==1
trial=arg.with_name('guard-check.html')
trial.write_text(samples.replace(needle,needle.replace('.0005','.005')))
src=Path('tests/clip5.py').read_text()
a=src.index('results={};old={}')
b=src.index(' row=results',a)
src=src[:a]+"""frames={'raid':frames['raid']}
results={};old={}
for tag,source in [('before',arg),('after',doc),('trial',trial)]:
"""+src[b:]
src=src[:src.index('assert not any(v[')]
line='     print(key,quality'
assert src.count(line)==1
src=src.replace(line,"""     delta=[]
     for index,(x,y) in enumerate(zip(memoryview(raw).cast('I'),memoryview(old[key]).cast('I'))):
      if x!=y:
       if len(delta)<12:delta.append([index%data['w'],data['h']-1-index//data['w'],list(old[key][index*4:index*4+4]),list(raw[index*4:index*4+4])])
     data['changesXY']=delta
     print(tag,delta)
"""+line)
exec(compile(src,'tests/clip5.py','exec'))
for side in ('before','after'):
 for k,r in results[side]['views'].items():
  assert current[side]['views'][k]['sha256']==r['sha256'],(side,k)
print('frozen old/new checksums match first trial, diagnostics only')
print('wider guard',sum(q['changedPixels'] for q in results['trial']['views'].values()))
