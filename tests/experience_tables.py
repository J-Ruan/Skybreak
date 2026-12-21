"""Read-only derived observations. Never substitute trace timings for the primary samples."""
import csv,json,sys
from pathlib import Path
from statistics import median
root=Path('docs/reports/player-experience')
dest=Path(sys.argv[1]);dest.mkdir(parents=True,exist_ok=True)
def read(p):return json.loads(p.read_bytes())
def save(key,rows):
 with (dest/(key+'.csv')).open('x',encoding='utf-8-sig',newline='') as f:
  csv.writer(f,lineterminator='\n').writerows(rows)
def r(v):return round(v,3)
def windows(run,scene,data,rows):
 for side,d in data.items():
  sample=d['rows'];assert len(sample)==150
  last=max(range(30,150),key=lambda i:sample[i][0])
  for at in sorted({last,110}) if scene.startswith('town') else [last]:
   for i in range(max(0,at-2),min(at+3,150)):
    v=sample[i];t=v[21] if len(v)>21 else None
    rows.append([run,scene,side,d.get('audible',''),d['html'],at,i,v[0],r(v[16]),r(v[17]),
      *[r(t[k]) if t else '' for k in ('draw','wait','ms')],v[18],*(v[19:21] if len(v)>20 else ['',''])])
def header():return [['录制','样本','侧','开声','HTML','中心帧含预热','帧号','总ms','模拟ms','绘制与等待ms','插桩提交ms','插桩等待ms','插桩声音ms','三角','声音时钟s','雨量']]
def timing():
 rows=header()
 for name,folder in [('2b9e511',root.parent/'beta-7-final'),('2ce317c',root)]:
  for f in sorted((folder/'matrix/cost').glob('*/*.json')):
   windows(name+'/'+f.parent.name,f.stem,read(f),rows)
 save('neighbors',rows)
 paired=[['基准','组','样本','出发页检测ms','练习点击ms','展开编号点击ms','编号焦点检测ms','编号已填检测ms','启动主操作次数','部署次数','页面SHA256']]
 for name in ('394','Skybreak'):
  for f in sorted((root/'native'/name/'response').glob('*/*.json')):
   d=read(f)
   def times(k):return [e[2] for e in d['events'] if e[:2]==['click',k]]
   t,=times('start')
   def first(k):return r(times(k)[0]-t) if times(k) else ''
   paired.append([name,f.parent.name,f.stem,r(d['outfitAt']-t),first('practice'),first('scenario'),
    r(d['scenarioAt']-t) if 'scenarioAt' in d else '',r(next(e[1] for e in d['marks'] if e[0]=='plan')-t),len(times('start')),len(times('launchRaid')),d['html']])
 save('outfit',paired)
def diag():
 rows=header()
 summary=[['录制','文件','开声','P50','P95','模拟','提交','等待','音频CPU','声部峰','创建声源','滤波器','参数变化','主帧','布局次数','布局总ms','HTML']]
 for name,folder in [('2b9e511',root.parent/'beta-7-final/extra/breakdown'),('2ce317c',root/'more/breakdown')]:
  files=sorted(folder.glob('*.json'));assert files
  for f in files:
   data=read(f);windows(name,f.stem,data,rows)
   for side,d in data.items():
    x=d['rows'][30:]
    t=[v[21] for v in x]
    def cdp(k):return d['cdp'][-1][k]-d['cdp'][3][k]
    summary.append([name,f.stem,d.get('audible',''),r(d['median']),r(d['p95']),r(median(v[16] for v in x)),
     *[r(median(i[k] for i in t)) for k in ('draw','wait','ms')],t[-1]['stats']['peak'],
     *[sum(i['extra'].get(k,0) for i in t) for k in ('createBufferSource','createBiquadFilter','glides')],
     30+max(range(120),key=lambda i:x[i][0]),cdp('LayoutCount'),r(cdp('LayoutDuration')*1000),d['html']])
 save('instrumented',summary);save('neighbors',rows)
{'timing':timing,'diag':diag}[sys.argv[2]]()
