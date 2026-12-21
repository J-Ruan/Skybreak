"""Recompute every timing pair from the samples, without importing either gate.
Usage: python tests/recount7f.py docs/reports/beta-7-final [output.json]"""
import csv,json,math,sys,re
from pathlib import Path
from hashlib import sha256
from statistics import median
from functools import lru_cache
from subprocess import check_output

def demand(ok,reason):
 if not ok:raise ValueError(reason)

def digest(b):return sha256(b).hexdigest()
def table(f):return list(csv.reader(f.open(encoding='utf-8-sig',newline='')))[1:]
@lru_cache(None)
def hashes():
 return {k:digest(check_output(['git','show',c+':dist/Skybreak.html'])) for k,c in
         [('debt','db843c7'),('b5','987162c'),('b6','3cde495')]}

def measure(base):
 game=digest(Path('dist/Skybreak.html').read_bytes())
 raw=base/'matrix/cost'
 required={(r[0],r[1]) for r in table(Path('docs/handoff/beta-7-final/baseline/performance.csv'))}
 primary={r for r in required if not r[0].endswith(('-check','-extra'))}
 groups={(p.parent.name,p.stem.rsplit('-',1)[0]) for p in raw.glob('*/*.json')}
 need=required-groups
 demand(len(primary)==27 and len(required)==38 and not need,'missing confirmation '+str(sorted(need)))
 summary=table(base/'final.csv')
 demand(len(groups)==len(summary) and groups=={tuple(r[:2]) for r in summary},'inconsistent group inventory')
 seen=set();hosts=set();pairs=[];totals=[]
 for group,scene,n,p,q,unequal,claim in summary:
  label=f'{group}/{scene}'
  core=re.sub('-(check|extra)$','',group)
  demand((core,scene) in primary and n=='3','unexpected group '+label)
  files=[raw/group/(scene+'-'+str(i)+'.json')for i in range(3)]
  demand(set(files)==set((raw/group).glob(scene+'-*.json')),'incomplete triplet '+label)
  rows=[]
  for i,f in enumerate(files):
   pair=json.loads(f.read_bytes())
   demand(list(pair)==(['after','before'] if i==1 else ['before','after']),'capture order '+str(f))
   a,b=pair['before'],pair['after']
   for key in 'browser renderer width height quality players guards spawn clock'.split():
    demand(a[key]==b[key],'pair setup changed '+label+' '+key)
   def traj(r):return r[8:13]+r[14:16]
   record={'index':i,'group':group,'scene':scene}
   for name,side in [('before',a),('after',b)]:
    x=side['rows']
    fingerprint=digest(json.dumps(x).encode())
    demand(fingerprint not in seen,'reused frame series '+label+' '+str(i)+' '+name)
    seen.add(fingerprint);hosts.add((side['browser'],side['renderer']))
    old=name=='before'
    sha=game if not old or core=='switch' else hashes()[core.split('-')[0]]
    demand(side['html']==sha,'wrong executable '+label)
    demand([side['width'],side['height'],side['quality']]==[480,270,'low'],'quality mismatch '+label)
    audible=(not old) if core=='switch' else True if core.endswith('-on') else None
    demand(side.get('audible') is audible,'wrong audio mode '+label)
    demand(len(x)==150 and all(len(r)==(19 if audible is None else 21) for r in x),'frame count '+label)
    y=x[30:]
    ms=sorted(r[0] for r in y)
    demand(all(math.isfinite(v) and v>0 for v in ms),'invalid time '+label)
    point=[(ms[59]+ms[60])/2,ms[113]]
    demand(point==[side['median'],side['p95']] and ms[-1]==side['worst'],'quantiles '+label)
    slow=max(range(30,150),key=lambda j:x[j][0])
    def cost(j):
     r=x[j]
     return [j]+[r[z]for z in (0,16,17,1,2,3,18,4)]
    item=dict(sha=sha,series=fingerprint,ms=point,worst=ms[-1],slow=cost(slow),
       neighbors=[cost(j) for j in (slow-1,slow+1)if 30<=j<150],
       p50parts=[median(r[k] for r in y)for k in (16,17,1,2,3,18,4)],
       tail=[cost(j)for j in range(30,150)if x[j][0]>=point[1]],
       start=traj(x[0]),end=traj(x[-1]),players=side['players'],guards=side['guards'])
    if audible is not None:
     item.update(clock=[x[0][19],x[-1][19]],maxRain=max(r[20]for r in x),audible=audible,sound=side['afterSound'])
     if audible:
      demand(item['clock'][1]>item['clock'][0],'audio clock '+label)
      if not (old and core=='b5-on' and side['afterSound'] is None):
       demand(side['afterSound']['state']=='running','context suspended '+label)
     if scene=='raid':demand(item['maxRain']>.5,'dry raid '+label)
    record[name]=item
   record['diffAt']=[j for j,(u,v)in enumerate(zip(a['rows'],b['rows'])) if traj(u)!=traj(v)]
   record['delta']=[100*(v/u-1) for u,v in zip(record['before']['ms'],record['after']['ms'])]
   pairs.append(record);rows.append(record)
  d=[sorted(r['delta'][j] for r in rows)[1] for j in range(2)]
  changed=sum(bool(r['diffAt'])for r in rows)
  ok=d[0]<=5 and d[1]<=10
  demand(('通过' if ok else '失败')==claim,'false verdict '+label)
  demand([f'{v:.4f}'for v in d]==[p,q] and str(changed)==unequal,'delta or trajectory '+label)
  if not ok and group==core:
   demand(any((group+x,scene) in groups for x in ['-extra','-check']),'missing confirmation '+label)
  totals.append(dict(group=group,scene=scene,change=d,passBoth=ok,divergent=changed))
 demand(len(hosts)==1,'mixed hosts')
 return dict(game=game,host=next(iter(hosts)),groups=totals,series=len(seen),pairs=pairs,
             failed=[r['group']+'/'+r['scene']for r in totals if not r['passBoth']])

if __name__=='__main__':
 data=measure(Path(sys.argv[1]))
 if len(sys.argv)>2:Path(sys.argv[2]).write_text(json.dumps(data,ensure_ascii=False,separators=(',',':')))
 print(len(data['groups']),'groups',len(data['pairs']),'pairs',data['series'],'unique sequences')
 print('over budget',len(data['failed']),data['failed'])
 sys.exit(int(bool(data['failed'])))
