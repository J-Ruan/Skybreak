"""Recount per-process CPU time. Process counters are not wall times or GPU execution times."""
from pathlib import Path
import sys,csv,json,hashlib,statistics
def verify(cond,label):
 if not cond:raise ValueError(label)
base=Path(sys.argv[1])
sha=hashlib.sha256(Path('dist/Skybreak.html').read_bytes()).hexdigest()
scenes=['town','raid','opening']
states=['off','muted','live']
sheet=csv.writer(sys.stdout,lineterminator='\n')
sheet.writerow('场景 状态 P50 P95 模拟中位 绘制含读回中位 总墙钟秒 每帧GPU进程CPUms 每帧渲染器进程CPUms 每帧音频服务CPUms 每帧浏览器CPUms GPU进程平均核 渲染器进程平均核 配额限制周期 声音时钟差 声部峰 HTML'.split())
for scene in scenes:
 original=None
 for state in states:
  file=base/(scene+'-'+state+'.json')
  d=json.loads(file.read_bytes());raw=d['rows']
  verify(len(raw)==150 and d['html']==sha and d['level']==state and [d[k]for k in ['width','height','quality']]==[480,270,'low'],file)
  frames=raw[30:]
  work=[[r[3],r[4],*r[8:13],*r[14:16],r[18],r[20]]for r in frames]
  if original is None:original=work
  verify(work==original,'trajectory, rain or GL '+str(file))
  verify(scene!='raid'or max(r[20]for r in frames)>.5,'rain')
  start,end=d['cdp'][0],d['cdp'][-1]
  verify(len(d['cdp'])==13 and start['cpu'].keys()==end['cpu'].keys(),'process set')
  clock=frames[-1][19]-frames[0][19]
  peak=d['afterSound']['peak']
  verify((clock>0)==(state!='off')and(peak>0)==(state=='live'),'activity')
  def cpu(k):return end['cpu'].get(k,0)-start['cpu'].get(k,0)
  dt=end['seconds']-start['seconds']
  verify(dt>0 and min(cpu(k)for k in start['cpu'])>=0,'timers')
  ms=sorted(v[0] for v in frames)
  p50=statistics.median(ms)
  verify([p50,ms[113]]==[d['median'],d['p95']],'timing')
  row=[p50,ms[113],*[statistics.median(r[i]for r in frames)for i in (16,17)],dt,
   *[cpu(k)*1000/120 for k in ('GPU','renderer','audio.mojom.AudioService','browser')],
   cpu('GPU')/dt,cpu('renderer')/dt,end['group']['nr_throttled']-start['group']['nr_throttled'],clock,peak]
  sheet.writerow([scene,state,*[round(n,3)for n in row],sha])
