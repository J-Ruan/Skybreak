"""Read-only analyses of the raw timing and browser records. Derived tables go in a new directory."""
import csv,sys,json,math
from statistics import median
from pathlib import Path
from collections import defaultdict
from recount7f import measure
from tails7r import tails
root=Path(sys.argv[1]);out=Path(sys.argv[2]);out.mkdir(parents=True)
def write(name,rows):
 with (out/(name+'.csv')).open('x',encoding='utf-8-sig',newline='')as h:csv.writer(h,lineterminator='\n').writerows(rows)
def j(p):return json.loads(p.read_bytes())
def fmt(v):return round(v,3)
def timing():
 data=measure(root)
 write('tails',tails(root/'matrix/cost'))
 rows=[['批次','场景','对','侧','冷建ms','开局ms','首帧ms','P50ms','P95ms','最慢ms','最慢帧(0起)','模拟ms','绘制及等待ms','AIms','路径','提交','三角','动态','P50增幅%','P95增幅%','音频开始s','结束s','雨量峰','轨迹首异帧']]
 for r in data['pairs']:
  i,k,m=(r[x] for x in ['index','group','scene'])
  pair=j(root/'matrix/cost'/k/f'{m}-{i}.json')
  for tag,part in pair.items():
   d=r[tag]
   rows.append([k,m,i,tag,*map(fmt,[part['buildTime'],part['startTime'],part['rows'][0][0],*d['ms'],d['worst'],d['slow'][0],*d['slow'][2:],*r['delta']]),
     *d.get('clock',['','']),d.get('maxRain',''),r['diffAt'][0]if r['diffAt']else ''])
 write('pairs',rows)
def diag():
 lines=[['样本','场景','开声','最慢帧(0起)','P50ms','P95ms','模拟中位ms','绘制中位ms','等待中位ms','声音中位ms','最慢ms','最慢模拟ms','最慢提交ms','最慢等待ms','最慢声音ms','声部峰值','新声源','滤波器','增益','声像器','目标数','重复','重算','布局','布局ms','索引字节中位','三角中位','声音时钟s','雨峰','游戏']]
 for folder in ['iterations/cost-before','extra/breakdown']:
  for f in sorted((root/folder).glob('*/*.json'))+sorted((root/folder).glob('*.json')):
   for d in j(f).values():
    x=d['rows'];y=x[30:];w=max(y,key=lambda r:r[0]);t=w[21]
    def count(key):return sum(r[21]['extra'].get(key,0) for r in y)
    def cdp(key):return d['cdp'][-1][key]-d['cdp'][3][key]
    lines.append([folder,f.stem,d['audible'],x.index(w),fmt(d['median']),fmt(d['p95']),fmt(median(r[16] for r in y)),
      *[fmt(median(r[21][k]for r in y)) for k in ['draw','wait','ms']],w[0],fmt(w[16]),*[fmt(t[k])for k in ['draw','wait','ms']],
      y[-1][21]['stats']['peak'],*[count(k)for k in ['createBufferSource','createBiquadFilter','createGain','createStereoPanner','glides','repeat']],
      cdp('RecalcStyleCount'),cdp('LayoutCount'),fmt(cdp('LayoutDuration')*1000),median(r[21]['ibo']for r in y),median(r[18]for r in y),y[-1][19],max(r[20]for r in y),d['html']])
 write('instrumented',lines)
def heaps():
 rows=[['组','轮','GC后B','代码B','差B','后备B','DOM','监听','音频节点','纹理','几何','程序','池容量','样本模型','池外','弱引用条目','WeakRef数','长帧记录','原生B','持有槽','活动声部','发射数','声钟s']]
 for g in ['heap/on1','heap/off1','heap/on2','heap/off2','heap/plain','heap/edit','bounded','fireheap','plain','edit']:
  f=root/g/'heap.json'
  if not f.is_file():continue
  data=j(f)['rows']
  for r in data:
   if 'heap'not in r:continue
   h,a,c,m=r['home'],r['active'],r['heap'],r['memory'];z=r['retained'];u=m['usedSize'];n=c['code'][1]
   rows.append([g,r['cycle'],u,n,u-n,m['backingStorageSize'],r['dom']['nodes'],r['dom']['jsEventListeners'],h['audio'],h['textures'],h['geo'],h['programs'],z['pool'],z['unique'],z['outside'],len(z.get('model',[])),c.get('object WeakRef',[0])[0],c.get('native PerformanceLongAnimationFrameTiming',[0])[0],c['native'][1],z.get('ownership',''),a['mixer']['live'],a.get('shots',''),a['mixer'].get('clock','')])
 write('retention',rows)
def native():
 events=[['路径','样本','事件','键','时戳ms','分发ms','第一RAFms','第二RAFms']]
 summary=[['路径','样本','进入至基地ms','设置至首声调用ms','设置冷RAFms','设置暖RAFms','黑潮至准备点击ms','开始至种子就绪检测ms','部署至实战ms','背包冷RAFms','背包暖RAFms','最长任务ms','长任务数','重复开始','游戏']]
 results=defaultdict(dict)
 for group in ['response/raf','response/rapid','extra/native','extra/regular']:
  for f in sorted((root/group).glob('*-?.json')):
   d=j(f);marks={r[0]:r[1] for r in d['marks']}
   if 'resume1' not in marks:print('INCOMPLETE',f);continue
   for e in d['events']:
    events.append([group,f.stem,*e[:2],fmt(e[2]),*[fmt(v-e[2])for v in e[3:]]])
   def find(k):return [e for e in d['events']if e[1]==k and e[0]in ['click','keydown']]
   def tick(k,i=0):return find(k)[i][2]
   def raf(k,i=0):return find(k)[i][5]-tick(k,i)
   values=[marks['base']-tick('enterGame'),d['starts'][0][0]-tick('settings'),raf('settings'),raf('settings',1),tick('start')-tick('mode-raid'),marks['plan']-tick('start'),marks['ready']-tick('launchRaid'),raf('b'),raf('b',1),max(v[1]for v in d['tasks'])]
   summary.append([group,f.stem,*map(fmt,values),len(d['tasks']),len(find('start'))-1,d['html']])
   results[group][f.stem]=values
 write('events',events);write('response',summary)
 ratios=[['路径','量','第1对差ms','第2对差ms','第3对差ms','三对均慢']]
 for group,b in results.items():
  if len(b)!=6:continue
  for k,col in enumerate(summary[0][2:12]):
   diffs=[b[f'after-{i}'][k]-b[f'before-{i}'][k] for i in range(3)]
   ratios.append([group,col,*map(fmt,diffs),all(d>0 for d in diffs)])
 write('paired',ratios)
for name in sys.argv[3:] or ['timing','diag','heaps','native']:
 {'timing':timing,'diag':diag,'heaps':heaps,'native':native}[name]()
