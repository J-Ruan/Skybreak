"""Derive counts and observations without changing any input or discarding any runs."""
from pathlib import Path
import sys,csv,json,hashlib,re,statistics
p=Path(sys.argv[1])
def read(k):return json.loads((p/k).read_text())
def write(k,rows):
 with (p/(k+'.csv')).open('w',encoding='utf-8-sig',newline='') as f:
  csv.writer(f,lineterminator='\n').writerows(rows)
def fmt(x):return round(x,4)
if (p/'deep/on2/heap.json').exists():
 table=[['组别','返厅次数','GC后堆B','编译代码B','堆减代码B','DOM','监听','纹理','几何','程序','音源','模型池内不同模型','池外模型','其他存活引用','队列','声部']]
 for k in ['on1','off1','on2','off2']:
  rows=read('deep/'+k+'/heap.json')['rows']
  for v in rows:
   if 'heap' not in v:continue
   q=v['heap'];refs=v['retained'];h=v['home'];used=v['memory']['usedSize'];code=q['code'][1]
   keep={a:b for a,b in refs.items() if a not in ('unique','model','outside','pool') and b}
   table.append([k,v['cycle'],used,code,used-code,v['dom']['nodes'],v['dom']['jsEventListeners'],h['textures'],h['geo'],h['programs'],q.get('native AudioBufferSourceNode',[0])[0],refs['unique'],refs['outside'],keep,h['mixer']['queued'],h['mixer']['live']])
 write('memory',table)
if (p/'ui/screens7').exists():
 table=[['宽','高','页面','触控','目标数','44目标数','点数','失败目标数']]
 for f in sorted((p/'ui/screens7').glob('*.json')):
  a=json.loads(f.read_text());rows=a['row']
  table.append([*a['size'],f.stem.split('-',1)[1],int(a['touch']),len(rows),sum(v['min']==44 for v in rows),sum(len(v['samples']) for v in rows),sum(not v['pass'] for v in rows)])
 write('layouts',table)
 print('布局',len(table)-1,[sum(v[i] for v in table[1:]) for i in (4,5,6,7)])
if (p/'deep/goals/cases.json').exists():
 def color(s):
  u=[float(x) for x in s[s.index('(')+1:-1].split(',')]
  return u+[1] if len(u)==3 else u
 def lum(rgb):
  def f(x):
   x=x/255
   return x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4
  return sum(f(x)*a for x,a in zip(rgb,[.2126,.7152,.0722]))
 def over(s,b):return [a*s[3]+(1-s[3])*x for a,x in zip(s[:3],b)]
 table=[['选择器','文字','底色','渐变','端点最小对比度']]
 for key,text,bg,grad,_ in read('deep/goals/cases.json')['colors']:
  if key not in ('#start','#ruleSummary','#pose button','.signal7','#modes button'):continue
  values=[]
  for c in re.findall(r'rgba?\([^)]+\)',grad) or ['rgba(0,0,0,0)']:
   for base in [0,255]:
    a,b=sorted([lum(color(text)),lum(over(color(c),over(color(bg),[base]*3)))])
    values.append((b+.05)/(a+.05))
  table.append([key,text,bg,grad,fmt(min(values))])
 write('colors',table)
rafloc=p/('deep/raf2' if (p/'deep/raf2').exists() else 'deep/raf')
if rafloc.exists():
 marks=[['运行','页面','请求采样ms','采样结束ms','元素','画质','声音时钟','首绘ms','长任务数','最长任务ms','最长帧间隔ms']]
 events=[['运行','事件','键或按钮','时戳ms','分发延时ms','第一RAF延时ms','第二RAF延时ms']]
 for f in sorted(rafloc.glob('*.json')):
  d=json.loads(f.read_text())
  for k,t,u,n,_,_,q,c in d['marks']:
   frames=[b-a for a,b in zip(d['frames'],d['frames'][1:]) if a>=t and b<=u]
   tasks=[a[1] for a in d['tasks'] if t<=a[0]<=u]
   marks.append([f.stem,k,fmt(t),fmt(u),n,q,c,dict(d['paint']).get('first-contentful-paint'),len(tasks),max(tasks,default=0),fmt(max(frames,default=0))])
  for kind,key,t,*ts in d['events']:
   events.append([f.stem,kind,key,fmt(t),*[fmt(u-t) for u in ts]])
 write('raf',marks);write('inputs',events)
if (p/'cost').is_dir():
 head=['批次','场景','对','版本','HTML','首帧ms','P50ms','P95ms','最慢ms','最慢帧序号从1起','准备ms','部署ms','模拟中位ms','绘制和等待中位ms','AI均值ms','人','三角峰值','绘制峰值','声钟首','声钟末','雨峰','首次轨迹差异帧从1起']
 table=[head];groups={}
 for f in sorted((p/'cost').glob('*/*-*.json')):
  data=json.loads(f.read_text())
  if 'after' not in data or 'before' not in data:continue
  group=f.parent.name;scene,i=f.stem.rsplit('-',1);a,b=data['before'],data['after']
  delta=next((n+1 for n,(x,y) in enumerate(zip(a['rows'],b['rows'])) if x[8:13]!=y[8:13] or x[14:16]!=y[14:16]),'')
  for role,d in data.items():
   rows=d['rows'];peak=30+max(range(len(rows)-30),key=lambda j:rows[j+30][0])
   table.append([group,scene,i,role,d['html'],rows[0][0],d['median'],d['p95'],d['worst'],peak+1,d['buildTime'],d['startTime'],d['sim'],d['render'],d['ai'],d['players'],d['triangles'],d['peaks'][0],*( [rows[0][19],rows[-1][19],max(r[20] for r in rows)] if len(rows[0])>=21 else ['','','']),delta])
  groups.setdefault((group,scene),[]).append((100*(b['median']/a['median']-1),100*(b['p95']/a['p95']-1),int(delta!='')))
 write('raw',table)
 gates=[['批次','场景','对数','P50增幅%','P95增幅%','轨迹差异对数','帧耗判定']]
 for k,rows in groups.items():
  a,b,delta=zip(*rows);x=statistics.median(a);y=statistics.median(b)
  gates.append([*k,len(rows),fmt(x),fmt(y),sum(delta),'待补验' if len(rows)!=3 else '通过' if x<=5 and y<=10 else '失败'])
 write('budget',gates)
if (p/'deep/trace').exists():
 rows=[['场景','版本','模拟中位ms','绘制提交中位ms','读回等待中位ms','声音调用中位ms','顶点上传中位B','索引上传中位B','声部峰值','创建','正常结束','时钟回收','抢占','复用声像','路径查询','GL提交峰值']]
 for f in sorted((p/'deep/trace').glob('*.json')):
  for k,d in json.loads(f.read_text()).items():
   shots=d['rows'][30:];end=shots[-1][21]['stats'];l=end.get('life',{})
   rows.append([f.stem,k,fmt(d['sim']),*[fmt(statistics.median(a[21][key]for a in shots)) for key in ('draw','wait','ms','vbo','ibo')],end['peak'],*[l.get(key,'') for key in ('created','ended','retired','cut','panSaved','queries')],d['peaks'][0]])
 write('diagnosis',rows)
if rafloc.exists():
 table=[['运行','首个有内容绘制ms','进入点击至基地可见检测ms','设置首次点击至首个声源启动调用ms','部署点击至进入实战检测ms','首次设置点击至第二RAFms','再次设置点击至第二RAFms','首次背包键至第二RAFms','再次背包键至第二RAFms','全程长任务数','最长任务ms','帧间隔P50ms','帧间隔P95ms','最大帧间隔ms','设置元素','背包元素']]
 for f in sorted(rafloc.glob('*.json')):
  a=json.loads(f.read_text())
  marks={v[0]:v for v in a['marks']}
  if 'resume1' not in marks:continue
  def events(kind,k):return [r for r in a['events'] if r[:2]==[kind,k]]
  settings=events('click','settings')
  rows=[f.stem,dict(a['paint']).get('first-contentful-paint'),marks['base'][1]-a['events'][1][2],a['starts'][0][0]-settings[0][2] if a['starts'] else '',marks['ready'][1]-events('click','launchRaid')[-1][2]]
  for r in [*settings,*events('keydown','b')]:rows.append(r[5]-r[2] if len(r)>5 else '')
  v=a['frames'];dif=sorted(b-a for a,b in zip(v,v[1:]))
  rows.extend([len(a['tasks']),max(s[1] for s in a['tasks']),statistics.median(dif),dif[round(.95*len(dif))-1],max(dif),marks['settings0'][3],marks['pack0'][3]])
  table.append([round(x,2) if isinstance(x,float) else x for x in rows])
 write('response',table)
