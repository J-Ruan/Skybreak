"""Reconcile three clocks explicitly. Never add overlapping trace tracks or infer GPU completion from RAF."""
from pathlib import Path
import json,csv,sys
from collections import Counter
base=Path(sys.argv[1]);out=Path(sys.argv[2]);out.mkdir(parents=True,exist_ok=True)
def put(name,rows):
 with (out/(name+'.csv')).open('x',encoding='utf-8-sig',newline='')as f:csv.writer(f,lineterminator='\n').writerows(rows)
stages=[['路径','样本','点击到基地可见ms','点击到设置中心可点ms','开始到种子可见ms','开始到种子中心可点ms','种子获得焦点ms','部署到实战可见ms','最长任务ms','主线程任务峰值ms','GPU进程主线程任务峰值ms','栅格任务峰值ms','记录事件','样本指纹']]
commands=[['路径','样本','命令','驱动耗时ms','页面计时开始ms','页面计时结束ms','注入时戳ms','注入至分发ms','注入至第二RAFms']]
tracks=[['路径','样本','线程','事件','留样数','峰值ms','峰值开始(跟踪时钟)ms']]
def diff(end,begin):return '' if end is None else round(end-begin,2)
for group in ['native','regular']:
 files=sorted((base/group).glob('*-?.json'))
 assert len(files)==6
 for p in files:
  d=json.loads(p.read_bytes())
  def event(k):return [e for e in d['events'] if e[1]==k and e[0] in ('keydown','click')]
  def stage(key,column=0):
   return next((e[column]for e in d['stage'] if e[1]==key and len(e)>column),None)
  enter,start,deploy=[event(k)[0][2]for k in ['enterGame','start','launchRaid']]
  assert len(event('start'))==1 and d['marks'][-1][0]=='resume1'
  focus=next((e[0]for e in d['focus'] if e[1]=='seed'),None)
  assert focus is not None and focus>=start
  tr=json.loads(p.with_suffix('.trace.json').read_bytes())
  assert tr['complete']
  counts=Counter();maxima={}
  for thread,name,ts,ms in tr['events']:
   k=(thread,name);counts[k]+=1
   maxima[k]=max((ms,ts),maxima.get(k,(-1,0)))
  row=[group,p.stem]
  for k in sorted(maxima):tracks.append([*row,*k,counts[k],*maxima[k]])
  def peak(kind):return max((x[0]for k,x in maxima.items() if k[1]==kind),default='')
  main=max((x[0]for (thread,name),x in maxima.items() if thread=='CrRendererMain' and name=='ThreadControllerImpl::RunTask'),default='')
  stages.append([*row,diff(stage('base'),enter),diff(stage('base',3),enter),diff(stage('outfit'),start),diff(stage('outfit',3),start),
                 diff(focus,start),diff(stage('play'),deploy),max(x[1] for x in d['tasks']),main,max((x[0]for (thread,name),x in maxima.items() if thread=='CrGpuMain' and name=='ThreadControllerImpl::RunTask'),default=''),peak('RasterTask'),len(tr['events']),d['html']])
  for k,wall,a,b in d['host']:
   evs=[e for e in event({'enter':'enterGame','pack':'b'}.get(k,k)) if a<=e[2]<=b]
   assert len(evs)==(0 if k=='seed' else 1),(p,k,evs)
   ev=evs[0]if evs else None
   times=[round(ev[2],2),diff(ev[3],ev[2]),diff(ev[5],ev[2])] if ev else ['']*3
   commands.append([*row,k,round(wall,2),round(a,2),round(b,2),*times])
put('interactive',stages);put('actions',commands);put('threads',tracks)
print(len(stages)-1,'sessions',len(commands)-1,'host commands',len(tracks)-1,'thread aggregates')
