"""Pinned cost matrix and common response stages. Rereads the preserved raw data only."""
import csv,statistics,json,sys,hashlib
from pathlib import Path
from recount7f import measure
R=Path('docs/reports/afterstorm')
D=Path('docs/handoff/afterstorm')
H=hashlib.sha256(Path('dist/Skybreak.html').read_bytes()).hexdigest()
sys.path.insert(0,str(D.resolve()))
import response
def use(script):
 src=Path('tests/revision_'+script+'.py').read_text().replace('reports/player-experience-revision','reports/afterstorm').replace('handoff/player-experience-revision','handoff/afterstorm')
 if script=='streaks':src=src.replace('len(out)==115','len(out)==1+len(set((p.parent,p.stem.rsplit("-",1)[0]) for p in (R/"matrix/cost").glob("*/*.json")))*3')
 if script=='latency':src=src.replace("'trace','regular','fixed','free'","'trace','free'")
 exec(compile(src,script,'exec'),{'__name__':'__main__'})
def save(file,rows):
 with (R/file).open('x',encoding='utf-8-sig',newline='') as f:csv.writer(f,lineterminator='\n').writerows(rows)
if sys.argv[1]=='matrix':
 data=measure(R)
 (R/'recount.json').write_text(json.dumps(data,ensure_ascii=False,separators=(',',':')))
 print(len(data['groups']),len(data['pairs']),data['series'],data['failed'])
 use('groups');use('streaks')
 names='批次 场景 对号 侧 基准 序号 同序总时 同序模拟 同序绘制含同步 同序三角形 同序调用 对侧总时 对侧模拟 对侧绘制含同步'.split()
 rows=[names]
 for g in data['groups']:
  for i in range(3):
   name=g['group'];scene=g['scene']
   rec=json.loads((R/'matrix/cost'/name/(scene+'-'+str(i)+'.json')).read_bytes())
   for side,other in [('after','before'),('before','after')]:
    x,y=rec[side]['rows'],rec[other]['rows']
    order=sorted(range(30,150),key=lambda j:x[j][0])
    for key,k in [('P95',order[113]),('peak',order[-1])]:
     for j in range(max(30,k-3),min(150,k+4)):
      rows.append([name,scene,i,side,key+':'+str(k),j,x[j][0],*x[j][16:19],x[j][3],y[j][0],*y[j][16:18]])
 save('neighbors.csv',rows)
elif sys.argv[1]=='events':
 use('latency')
 out=['历史 路径 阶段 旧1 旧2 旧3 新1 新2 新3 差1 差2 差3 旧中值 新中值 三对同向变慢'.split()]
 for ref,key in response.REFS:
  pin=response.fingerprint(ref)
  for speed in ['raf','rapid']:
   samples=[]
   for side in ['before','after']:
    for i in range(3):
     d=json.loads((R/'native'/key/'response'/speed/(side+'-'+str(i)+'.json')).read_bytes())
     assert d['html']==(pin if side=='before' else H)
     samples.append(response.events(d,side=='after' or key=='px',speed))
   for k,v in zip(response.LABELS,zip(*samples)):
    diff=[b-a for a,b in zip(v,v[3:])]
    out.append([ref,speed,k,*[round(x,2)for x in (*v,*diff,statistics.median(v[:3]),statistics.median(v[3:]))],min(diff)>0])
 save('events.csv',out)
else:raise ValueError('matrix | events')
