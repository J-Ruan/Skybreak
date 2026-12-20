"""Compare individual control, motion, AI and elimination streams without rounding."""
import sys,json
from itertools import zip_longest
from pathlib import Path
folder,old,trial=map(Path,sys.argv[1:4])
load=lambda file:json.loads(file.read_text(),parse_constant=str)
report=[]
def delta(a,b):
    return next(([j,x,y] for j,(x,y) in enumerate(zip_longest(a,b)) if x!=y),None)
for f in sorted(folder.glob('*.json')):
    a,b,d=[load(p/f.name) for p in (old,trial,folder)]
    changed=lambda source:[k for k in set(d).union(source) if k!='html' and source.get(k)!=d.get(k)]
    def streams(q):
        return {k:delta(q.get(k,[]),d.get(k,[])) for k in ('trace','controls','audit','events','inspections') if q.get(k)!=d.get(k)}
    r=dict(sample=f.stem,seed=d['seed'],html=[v['html'] for v in (a,b,d)],
           reached=[v['moved'] for v in (a,b,d)],ending=d.get('ending'),rank=d.get('rank'),dead=d.get('dead'),
           historicalDelta=sorted(changed(a)),firstOld=streams(a),rulesDelta=sorted(changed(b)),firstRules=streams(b))
    report.append(r)
assert len(report)==32
print(json.dumps(report,ensure_ascii=False,indent=1))
