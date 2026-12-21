"""Standalone cross-check of the actual published frame records, counters, hashes, checklists."""
from pathlib import Path
import csv,hashlib,json,re,statistics,sys
from collections import Counter
A=Path('docs/reports/beta-7-revision')
sha=hashlib.sha256(Path('dist/Skybreak.html').read_bytes()).hexdigest()
assert sha=='58251b3b04e4cc555f73f69582efe7018e74a754aebd61f356a2d84e49136118'
def read(f):return json.loads(f.read_bytes())
def table(f):return list(csv.reader((A/f).open(encoding='utf-8-sig')))[1:]
out={'html':sha,'memory':{},'results':{},'groups':[]}
for kind in ('bounded','fireheap','mixheap','edit','plain','on1','on2','off1','off2'):
 data=read(A/'deep'/kind/'heap.json')
 assert data['html']==sha
 rows=data['rows']
 assert all(d['cycle']==i+1 for i,d in enumerate(rows))
 samples={}
 for r in rows:
  h=r['home'];m=h['mixer']
  assert not any(m[k] for k in ['queued','paths','pending','live','radio'])
  assert h['state']=='menu' and not h['live'] and h['errors']==0
  assert not r['retained']['outside']
  if kind=='fireheap':assert r['active']['mixer']['live']>0 and r['active']['shots']>0
  if 'heap' in r:
   samples[r['cycle']]=dict(used=r['memory']['usedSize'],code=r['heap']['code'][1],remaining=r['memory']['usedSize']-r['heap']['code'][1])
 out['memory'][kind]=dict(n=len(rows),dom=list(set(r['dom']['nodes'] for r in rows)),listeners=list(set(r['dom']['jsEventListeners'] for r in rows)),shots=sum(r['active'].get('shots',0) for r in rows),peak=max(r['active']['mixer']['live'] for r in rows),samples=samples)
 print(kind,len(rows),out['memory'][kind]['shots'],out['memory'][kind]['dom'],out['memory'][kind]['listeners'])
for f,version in [('checklist.csv',10),('crosswalk.csv',9)]:
 rows=table(f)
 errors=[row[0] for row in rows if not re.search(r'\b[a-f0-9]{64}\b',row[version])]
 tally=Counter(r[version-3] for r in rows)
 out['results'][f]=dict(n=len(rows),hash_field=errors,counts=tally)
 print(f,len(rows),tally,'missing SHA',len(errors))
values=set()
for batch,mode,n,p50,p95,divergences,verdict in table('final.csv'):
 diffs=[];peaks=[];abs50=[];frames=[]
 for i in range(3):
  obj=read(A/'cost'/batch/f'{mode}-{i}.json')
  assert obj['after']['html']==sha
  point=[]
  for key in ('before','after'):
   src=obj[key]
   raw=src['rows']
   assert len(raw)==150
   fingerprint=hashlib.sha256(json.dumps(raw).encode()).hexdigest()
   assert fingerprint not in values
   values.add(fingerprint)
   xs=sorted(r[0] for r in raw[30:])
   point.append([statistics.median(xs),xs[113]])
   peaks.append(max(xs))
  abs50.append([p[0] for p in point])
  diffs.append([100*(v/u-1)for u,v in zip(*point)])
 a,b=map(statistics.median,zip(*diffs))
 assert abs(a-float(p50))<0.000051 and abs(b-float(p95))<0.000051
 assert (a<=5 and b<=10)==(verdict=='通过')
 out['groups'].append(dict(batch=batch,mode=mode,p50=a,p95=b,peak_after=max(peaks[1::2]),deltas=diffs,absoluteP50=abs50,status=verdict))
print('unique series',len(values),'pairs',len(values)//2,'groups',len(out['groups']),'failed',sum(x['status']=='失败' for x in out['groups']))
for v in ('raf','rapid'):
 s=[]
 for i in range(3):
  p=read(A/'deep'/v/f'after-{i}.json')
  assert p['html']==sha
  d=max(x[1]for x in p['tasks'])
  s.append(d)
 print(v,'max long tasks',s)
 out[v]=s
Path(sys.argv[1]).write_text(json.dumps(out,ensure_ascii=False,indent=1))
