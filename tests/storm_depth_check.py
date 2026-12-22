"""Independent depth prepass investigation. Does not write to the release pixel suite."""
from pathlib import Path
import hashlib,json,sys
a,b,dest=map(Path,sys.argv[1:4])
scene=sys.argv[4]
assert scene in ('bridge','range')
original=Path('tests/revision_pixels.py').read_text()
assert original.count('from revision_pixel_check import verify')==1
exec(compile(original.split('from revision_pixel_check import verify')[0],'tests/revision_pixels.py','exec'))
a,b,dest=map(Path,sys.argv[1:4])
d=json.loads((dest/(scene+'-0.json')).read_bytes())
for key,p in zip(('before','after'),(a,b)):
 assert d[key]['html']==hashlib.sha256(p.read_bytes()).hexdigest()
x,y=[d[k]['rows'] for k in ('before','after')]
assert len(x)==len(y)==150
assert sum(bool(m[-1]) for m in x)==20
assert all(m[8:13]+m[14:16]+m[20:21]==n[8:13]+n[14:16]+n[20:21] for m,n in zip(x,y))
bad=[i for i,(m,n) in enumerate(zip(x,y)) if m[-1]!=n[-1]]
print(scene,'150 trajectories, 20 hashes, different frames',bad)
assert not bad
