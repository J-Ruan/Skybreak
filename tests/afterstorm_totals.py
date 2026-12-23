"""Read frozen results once. Never resample for a comparison table."""
from pathlib import Path
from statistics import median
import sys,csv,hashlib,json
from recount7f import measure
D=Path('docs/handoff/afterstorm')
R=Path('docs/reports/afterstorm')
sys.path.insert(0,str(D.resolve()))
import response
def read(f):return list(csv.reader(f.open(encoding='utf-8-sig')))[1:]
def save(f,rows):
 import io
 out=io.StringIO()
 csv.writer(out,lineterminator='\n').writerows(rows)
 data=out.getvalue().encode('utf-8-sig')
 if (R/f).exists():assert (R/f).read_bytes()==data
 else:(R/f).write_bytes(data)
game=hashlib.sha256(Path('dist/Skybreak.html').read_bytes()).hexdigest()
result=measure(R)
assert json.loads(json.dumps(result))==json.loads((R/'recount.json').read_bytes())
tags=['2ce317c','11b3e82','b912ef1b','32820bd3','399bceb6','8e904d85','4e408a1e']
archive=R.parent/'afterstorm-32820bd3'
source=[D/'baseline/groups.csv',archive/'b912ef1b/final.csv',archive/'final.csv',R.parent/'afterstorm-399bceb6/final.csv',R.parent/'afterstorm-8e904d85/final.csv',R/'final.csv']
alltimes={}
for f in source:
 for row in read(f):
  a=tuple(row[:2])
  entry=alltimes.setdefault(a,{})
  if f==source[0]:
   entry[tags[0]]=row[2:4];entry[tags[1]]=row[4:6]
  else:entry[tags[1+source.index(f)]]=row[3:5]
def fmt(cell):
 if not cell or not cell[0]:return '—'
 a,b=map(float,cell)
 txt=f'{a:+.2f} / {b:+.2f}'
 return '**'+txt+'**' if a>5 or b>10 else txt
table=['# 七轮独立批次','', '每格为同批三对的 P50 / P95 增幅（%）。加粗表示超线，缺批用横线。跨列只作定位，不跨版本合并或配对。任务书基准、早期版本和本版的原始成绩分别保留。', '', '|批次|场景|'+'|'.join(tags)+'|','|---|---|---:|---:|---:|---:|---:|---:|---:|']
for (group,level),record in sorted(alltimes.items()):
 table.append('| '+' | '.join([group,level]+[fmt(record.get(tag))for tag in tags])+' |')
table+=['','## 本次超线的逐对开销','','同一对同序帧的新旧差中位值，单位为毫秒。最长段指连续高于同序对照耗时 5% 的帧数。峰值序号从 0 起，包含预热偏移。绘制时间含同步读回。','', '|批次|场景|对号|模拟差|绘制差|最长段|峰值序号|峰值耗时|峰值模拟|峰值绘制|原件|','|---|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---|']
bad={tuple(row[:2])for row in read(R/'final.csv')if row[-1]=='失败'}
for row in read(R/'streaks.csv'):
 if tuple(row[:2])in bad:
  file=f'matrix/cost/{row[0]}/{row[1]}-{row[2]}.json'
  assert (R/file).is_file()
  table.append('| '+' | '.join(row[:3]+[f'{float(row[i]):.2f}'for i in (9,10)]+[row[5],row[15]]+[f'{float(row[i]):.2f}'for i in (16,17,18)]+['[原帧]('+file+')'])+' |')
(R/'history-cost.md').write_text('\n'.join(table)+'\n')

rows=['历史 路径 阶段 旧1 旧2 旧3 新1 新2 新3 差1 差2 差3 旧中值 新中值 三对同向变慢'.split()]
for ref,key in response.REFS:
 pin=response.fingerprint(ref)
 for speed in ['raf','rapid']:
  samples=[]
  for side in ['before','after']:
   for i in range(3):
    d=json.loads((R/'native'/key/'response'/speed/(side+'-'+str(i)+'.json')).read_bytes())
    assert d['html']==(pin if side=='before' else game)
    samples.append(response.events(d,side=='after' or key=='px',speed))
  for k,v in zip(response.LABELS,zip(*samples)):
   diff=[b-a for a,b in zip(v,v[3:])]
   rows.append([ref,speed,k,*[round(x,2)for x in (*v,*diff,median(v[:3]),median(v[3:]))],min(diff)>0])
assert len(rows)==73
save('events.csv',rows)
