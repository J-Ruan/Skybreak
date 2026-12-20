"""Check original rows, executable build fingerprints and paired thresholds."""
from pathlib import Path
from hashlib import sha256
import sys,json,statistics
from statistics import median
base,trial,out=map(Path,sys.argv[1:4])
need=[sha256(p.read_bytes()).hexdigest() for p in [base,trial]]
print(' | '.join(need))
failures=[]
for mode in sorted(set(f.stem.split('-')[0] for f in out.glob('*-*.json'))):
 pairs=[]
 for f in sorted(out.glob(mode+'-*.json')):
  r=json.loads(f.read_text())
  a,b=r['before'],r['after']
  for k in ['quality','width','height','players','browser','renderer','guards','spawn','clock']:assert a[k]==b[k],(f,k)
  for h,d in zip(need,[a,b]):
   assert d['html']==h and len(d['rows'])==150
   t=sorted(x[0] for x in d['rows'][30:])
   assert d['median']==median(t) and d['p95']==t[113]
  ix=next((j for j,(u,v) in enumerate(zip(a['rows'],b['rows'])) if u[8:13]!=v[8:13] or u[14:16]!=v[14:16]),None)
  pairs.append([100*(b[k]/a[k]-1) for k in ['median','p95']])
  print(f.stem,*(d[k] for d in [a,b] for k in ['median','p95']),'first play delta',ix)
 p,q=map(median,zip(*pairs))
 print(mode,len(pairs),'%.2f%% %.2f%%'%(p,q),'PASS' if p<=5 and q<=10 else 'FAIL')
 if p>5 or q>10:failures.append(mode)
if failures:
 print('Exceeds budget:',', '.join(failures),file=sys.stderr)
 sys.exit(1)
