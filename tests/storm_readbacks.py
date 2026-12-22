"""Five-scene equivalence check on an *isolated build*, not timing.
Keep the 150 old frames and all full framebuffer digests untouched.
Reject even a one-pixel change and retain all failed camera numbers."""
from pathlib import Path
import sys,json,hashlib,subprocess
orig,candidate,dest=map(Path,sys.argv[1:4])
oldid='11b3e82dbaeb763d2fe33b6a2c5fcf59daaf521f'
rows_digest=lambda v:hashlib.sha256(v).hexdigest()
oldsha=rows_digest(subprocess.check_output(['git','show',oldid+':dist/Skybreak.html']))
assert rows_digest(orig.read_bytes())==oldsha
newsha=rows_digest(candidate.read_bytes())
assert newsha!=oldsha
cache=Path('docs/reports/afterstorm/pixels')
def first_half(mode):
 d=json.loads((cache/(mode+'-0.json')).read_bytes())['before']
 assert d['html']==oldsha and len(d['rows'])==150
 return d
program=Path('tests/revision_pixels.py').read_text().split('from revision_pixel_check import verify')[0]
cmd="exec(compile(src,"
assert program.count(cmd)==1
program=program.replace(cmd,"""edit("pair={}", "pair={'before':first_half(mode)}")
edit("order=[('before',base),('after',trial)]", "order=[('after',trial)]")
"""+cmd)
exec(compile(program,'tests/revision_pixels.py','exec'))
dest=Path(sys.argv[3])
issues={}
for f in sorted(dest.glob('*-0.json')):
 mode=f.stem[:-2]
 raw=json.loads(f.read_bytes())
 assert raw['before']==first_half(mode) and raw['after']['html']==newsha
 for k in ('quality','width','height','players','renderer','browser'):
  assert raw['before'][k]==raw['after'][k]
 a,b=[raw[k]['rows'] for k in ('before','after')]
 assert len(a)==len(b)==150 and sum(bool(x[-1]) for x in a)==20
 badpose=[i for i,(x,y) in enumerate(zip(a,b)) if x[8:13]+x[14:16]+x[20:21]!=y[8:13]+y[14:16]+y[20:21]]
 badcolor=[i for i,(x,y) in enumerate(zip(a,b)) if x[-1]!=y[-1]]
 issues[mode]=dict(trajectory=badpose,framebuffer=badcolor)
 print(mode,len(badpose),'trajectory deviations, framebuffer mismatches',badcolor,flush=True)
assert set(issues)=={'town','opening','raid','bridge','royale'}
(dest/'mismatch.json').write_text(json.dumps(dict(reuse=oldsha,trial=newsha,diff=issues),indent=1))
assert not any(r['trajectory'] or r['framebuffer'] for r in issues.values())
