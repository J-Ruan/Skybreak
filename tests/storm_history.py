"""Join measurements by group AND scene; never score an average of different batches."""
from pathlib import Path
import csv,statistics as stats
r=Path('docs/reports/afterstorm')
def read(p):
 with p.open(encoding='utf-8-sig',newline='') as f:
  it=csv.reader(f);next(it);return list(it)
old={tuple(x[:2]):x[2:6] for x in read(Path('docs/handoff/afterstorm/baseline/groups.csv'))}
a={tuple(x[:2]):x[3:5] for x in read(r/'b912ef1b/final.csv')}
b={tuple(x[:2]):x[3:] for x in read(r/'final.csv')}
streaks=read(r/'streaks.csv')
crit=read(r/'critical.csv')
assert len(a)==len(old)==38 and len(b)==40 and len(streaks)==120 and len(crit)==240
lines=['# 四次冻结的分组对照','','每格依次为 P50 和 P95 相对增幅，单位 %。粗体为至少一项超预算。旧专项的前两列直接读任务书附表。后两列来自本次两份独立冻结记录。不同包、各轮确认及各组三对均单列。表格只用于排查，裁决以各自原始样本和未舍入值为准。','',
'|批次|场景|2ce317c|11b3e82|b912ef1b|32820bd3|当前超线|轨迹不同的对数|','|---|---|---:|---:|---:|---:|---|---:|']
def col(row):
 if not row or not row[0]:return '—'
 x,y=map(float,row[:2]);s=f'{x:+.2f} / {y:+.2f}'
 return '**'+s+'**' if x>5 or y>10 else s
for k,row in sorted(b.items()):
 oldrow=old.get(k,[])
 lines.append('| '+' | '.join([*k,col(oldrow),col(oldrow[2:]),col(a.get(k)),col(row),row[-1],row[2]])+' |')
lines+=['','## 当前未过组的开销','','三对中各自的 120 个计分帧构成三段。下表的时间差是每对按同序号帧取差的中位数，单位 ms。轨迹不同时序号对齐不代表同一画面。最长段是总耗时比参照同序帧高 5% 以上的最长连续段。峰值列为新侧最慢帧，索引保留 0 至 29 的预热偏移。','','|批次|场景|对|模拟差|绘制含同步差|最长段|峰值帧|峰值模拟|峰值绘制含同步|原件|','|---|---|---:|---:|---:|---:|---:|---:|---:|---|']
for x in streaks:
 k=tuple(x[:2])
 if b[k][-1]!='失败':continue
 g,mode,idx=x[:3]
 f=f'matrix/cost/{g}/{mode}-{idx}.json'
 assert (r/f).is_file(),f
 y,=[row for row in crit if row[:4]==[g,mode,idx,'after']]
 assert y[11]==x[15] and float(x[5])<=120
 num=lambda j:f'{float(x[j]):.2f}'
 lines.append('| '+' | '.join([g,mode,idx,num(9),num(10),x[5],x[15],num(17),num(18),'[JSON]('+f+')'])+' |')
lines+=['','[峰值前后三帧](neighbors.csv) · [全部连续段统计](streaks.csv) · [当前独立复算](independent.csv) · [分析和限制](performance.md)']
(r/'history-cost.md').write_text('\n'.join(lines)+'\n')
