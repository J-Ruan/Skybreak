"""Report constructor counts and pool references only. Never dump the Chromium heap."""
from pathlib import Path
import json,sys,csv,hashlib
p=Path(sys.argv[1])
expected=hashlib.sha256(Path('dist/Skybreak.html').read_bytes()).hexdigest()
records=[];deltas=[]
for group,count in [('heap/'+s,60) for s in ('on1','off1','on2','off2')]+[('heap/plain',90),('heap/edit',90),('bounded',150),('fireheap',60),('plain',300),('edit',300)]:
 d=json.loads((p/group/'heap.json').read_bytes());r=d['rows'];assert len(r)==count and d['html']==expected
 hist=set();holds=set();clocks=[];zero=0
 for i,y in enumerate(r,1):
  z=y['retained'];a=y['active']['mixer'];s=y['home'];m=s['mixer']
  assert i==y['cycle'] and s['state']=='menu' and not (s['live'] or s['commands'] or s['errors'] or z['outside'])
  assert not any(m[k]for k in ['live','paths','queued','pending','radio'])
  assert set(z)<=set('model unique ownership outside pool'.split()),z
  if 'ownership'in z:
   holds.update(map(tuple,z['ownership']))
   assert len(z['ownership'])==z['unique']==len(z.get('model',[]))
  if 'heap'in y:
   hist.add(i)
   for key,q in y['heap'].items():deltas.append([group,i,key,*q])
  if group=='fireheap':
   assert y['active']['shots']>0 and a['live']>0
   clocks.append(a['clock'])
  zero+=1
 assert all(b>a for a,b in zip(clocks,clocks[1:]))
 assert {6,12,24,36,48,60}<=hist
 if count==300:assert {90,120,150,180,210,240,270,300}<=hist
 print(group,count,'successive clean returns',zero,'slots',sorted(holds),'shots',sum(x['active'].get('shots',0)for x in r),'voices',min(x['active']['mixer']['live']for x in r),'clock',clocks[:1],clocks[-1:])
 if count==300:
  for key in ['nodes','jsEventListeners']:
   print(key,sorted(set(v['dom'][key]for v in r)))
  for key in 'textures geo programs audio'.split():print(key,sorted(set(v['home'][key]for v in r[5:])))
  for first,end in [(60,150),(150,300),(180,300),(240,300)]:
   l,b=r[first-1],r[end-1];used=b['memory']['usedSize']-l['memory']['usedSize']
   code=b['heap']['code'][1]-l['heap']['code'][1]
   print(first,end,'used',used,'code',code,'difference',used-code,'largest increases',
         sorted([(k,v[0]-l['heap'].get(k,[0,0])[0],v[1]-l['heap'].get(k,[0,0])[1])for k,v in b['heap'].items()],key=lambda x:-x[-1])[:5])
with Path(sys.argv[2]).open('x',encoding='utf-8-sig',newline='')as stream:
 w=csv.writer(stream,lineterminator='\n');w.writerow(['组','轮','匿名类别','对象数','自身字节']);w.writerows(deltas)
