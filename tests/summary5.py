"""Recompute group and match statistics from collected JSON, never from the archive."""
from pathlib import Path
from collections import Counter
import itertools,math,json,sys,hashlib,statistics
from rig8 import root
folder=Path(sys.argv[1])
# A fresh sample must match its own HTML. Pass the gameplay revision to recheck the archived input matrix.
sha=hashlib.sha256((Path(sys.argv[2]) if len(sys.argv)>2 else root/'Skybreak.html').read_bytes()).hexdigest()
def load(name):
 a=[json.loads(p.read_text()) for p in sorted((folder/name).glob('*.json'))]
 assert a and all(r['html']==sha for r in a),name
 return a
maps=load('generated')
assert len(maps)==68 and len({(a['n'],a['seed']) for a in maps})==68
def classify(items):
 kinds=Counter()
 for k,n,mag,cfg in items:
  if k.startswith('w') and k[1:].isdigit():
   idx=int(k[1:]);kinds['gun']+=1
   kinds['close' if idx in (0,7,8) else 'marksman' if idx in (9,10) else 'lmg' if idx in (4,11,12,13) else 'mid']+=1
   ammo=['light','rifle','shell','precision','belt'][[0,1,1,1,4,1,1,2,0,3,3,4,4,4][idx]]
   if mag and any(q[0]==ammo and q[1]>0 for q in items):kinds['usable']+=1
  if k in ('aid','wrap','case'):kinds['medical']+=n
  if k.startswith('v'):kinds['armor']+=1
  if k.startswith('h'):kinds['helmet']+=1
  if k in ('v4','v5','h3'):kinds['premium']+=1
  if k=='case':kinds['case']+=n
 kinds['set']=int(all(kinds[k] for k in ('usable','armor','helmet','medical')))
 return kinds
def describe(rows):
 base=Counter();zones=[[] for _ in range(8)]
 for a in rows:
  groups=[]
  for key,pos,role,inventory in a['before']:
   base[role]+=1;base['containers']+=1
   x=classify(inventory);base['full']+=x['set'];base['gun']+=x['gun'];base['usable']+=x['usable']
   base['field']+=key.startswith('wild');base['high']+=x['premium']
   # Conservative merge for any possible shared standing point (even across a barrier).
   tied=[g for g in groups if any(math.dist([pos[0],pos[2]],[v[0],v[2]])<5.8 and abs(v[1]-pos[1])<2.8 for v in g[0])]
   g=([pos],inventory.copy())
   for h in tied:
    g[0].extend(h[0]);g[1].extend(h[1]);groups.remove(h)
   groups.append(g)
  base['merged']+=len(groups);base['mergedFull']+=sum(classify(g[1])['set'] for g in groups)
  proof={q['id']:q for q in a['proof']}
  assert len(proof)==len(a['before']) and all(proof[k]['base']==p[1] for k,p,*_ in a['before'])
  base['failed']+=len(a['fail']);base['repeat']+=a['repeat']
  for i,zone in enumerate(zones):
   z=[o for o in a['before'] if o[0].startswith('area'+str(i)+'/')]
   assert classify(z[0][3])['usable']
   zone.append(classify([v for r in z for v in r[3]]))
 summary=[]
 for zone in zones:
  x=[r['premium'] for r in zone]
  stat={k:[sum(v[k]>0 for v in zone),sum(v[k] for v in zone)] for k in ['gun','usable','medical','armor','helmet','close','mid','marksman','lmg','case','premium']}
  stat['tier']=[min(x),statistics.median(x),statistics.mean(x),max(x)];summary.append(stat)
 gaps=[round(100*(summary[i][k][0]-summary[j][k][0])/len(rows),2) for i,j,k in [(0,5,'marksman'),(1,3,'close'),(2,4,'lmg'),(4,6,'case')]]
 return dict(groups=base,zones=summary,gaps=gaps)
stats={'html':sha}
for n in (16,32):
 for blind in [False,True]:
  r=describe([a for a in maps if a['n']==n and (a['seed']>1025)==blind]);stats[str(n)+('blind' if blind else '')]=r
  print(n,blind,r['groups'],r['gaps'],[round(z['tier'][2],2) for z in r['zones']])
a=load('survive')
active=[]
for row in a:
 f=row['first'];t=row['transfer'];h=row.get('deepLoot',{})
 active.append([row['n'],row['i'],row['deep'],row['seed'],f['gun'],round(f['time']-row['land']['time'],2),h.get('armor'),t['mag'],t['stock'],t['shots'],t['hp'],t['kg'],round(t['dist'],1),row['moved'],row.get('rank'),row.get('reason'),row.get('ending'),row['end']['time']])
stats['active']=active
full=[r for r in a if r['full']]
stats['intent']=sum([Counter(r['intent']) for r in full],Counter())
stats['inspection']=sum([Counter(['success' if t[4] else 'emptyOrDeclined', 'upper' if '/L2/' in (t[3] or '') else 'other']) for r in full for t in r['inspections']],Counter())
print(stats['intent'],stats['inspection'])
(folder/'summary.json').write_text(json.dumps(stats,ensure_ascii=False,indent=1))
