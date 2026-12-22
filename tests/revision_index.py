"""Join evidence by original ID. Leave reviewer verdicts unsigned."""
from pathlib import Path
import csv
D=Path('docs/handoff/player-experience-revision')
R=Path('docs/reports/player-experience-revision')
def read(p):
 with p.open(encoding='utf-8-sig',newline='') as f:return list(csv.reader(f,strict=True))
data={}
for name,expected in [('B7',74),('B7R',28),('B7F',32),('UX',44)]:
 rows=read(R/(name+'.csv'))[1:]
 assert len(rows)==expected
 for line in rows:
  assert line[0] not in data and line[-7] in {'通过','失败','待补验'}
  data[line[0]]=line[-7:]
for name,n in [('checklist',178),('focus',39)]:
 base=read(D/(name+'.csv'))
 assert len(base)==n+1 and len(set(row[0]for row in base[1:]))==n
 rows=[base[0]+'本版开发自测 实测或缺口 测试环境 受测游戏 HTML_SHA256 证据路径 未完项责任及复验 负责人独立复测'.split()]
 for line in base[1:]:rows.append(line+data[line[0]]+['待负责人复测'])
 with (R/(name+'.csv')).open('w',encoding='utf-8-sig',newline='')as f:csv.writer(f,lineterminator='\n').writerows(rows)
