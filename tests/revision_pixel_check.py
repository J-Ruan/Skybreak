"""Validate recorded GL readbacks independently of the capture script."""
import sys,json,hashlib,subprocess
from pathlib import Path

def verify(dest):
 before=hashlib.sha256(subprocess.check_output(['git','show','2ce317c:dist/Skybreak.html'])).hexdigest()
 after=hashlib.sha256(Path('dist/Skybreak.html').read_bytes()).hexdigest()
 assert {f.name for f in dest.glob('*-0.json')}=={s+'-0.json'for s in ('town','opening','raid','bridge','royale')}
 fail=[]
 for f in sorted(dest.glob('*-0.json')):
  data=json.loads(f.read_bytes())
  assert data['before']['html']==before and data['after']['html']==after
  x,y=[data[k]['rows'] for k in ('before','after')]
  assert len(x)==len(y)==150
  assert all(len(m[-1])==64 for m in x if m[-1])
  assert all(m[8:13]+m[14:16]+m[20:21]==n[8:13]+n[14:16]+n[20:21] for m,n in zip(x,y))
  assert sum(bool(m[-1]) for m in x)==20
  bad=[i for i,(m,n) in enumerate(zip(x,y)) if m[-1]!=n[-1]]
  print(f.name,'different readbacks',bad)
  if bad:fail.append(f.name)
 assert not fail,fail
if __name__=='__main__': verify(Path(sys.argv[1]))
