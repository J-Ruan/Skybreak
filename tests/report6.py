"""Emit tables directly from the unscaled browser records. Run on a copied measurement directory."""
import csv,hashlib,json,math,statistics,sys
from pathlib import Path
root=Path(sys.argv[1])
target=hashlib.sha256(Path(sys.argv[2]).read_bytes()).hexdigest()
def load(key):
 d=json.loads((root/(key+'.json')).read_text())
 assert d['html']==target,(key,d['html'])
 return d
def write(name,rows):
 with (root/(name+'.csv')).open('w',encoding='utf-8-sig',newline='') as f:
  csv.writer(f,lineterminator='\n').writerows(rows)
names='P90 AUG AKM SCAR-L M249 ARX ACE32 AA12 Uzi AMR M24 M338 PKM MG3 K9'.split()
rows=[['射手','武器','枪口','快档','发数','重复序号','弹丸数','首发时钟秒','间隔毫秒','主声数','机件数','尾声数','每发较响侧RMS的最小值','实录在FLAC内']]
for role in ('player','friend','enemy'):
 d=load('salvo/'+role)
 events=d['events'];shots=[e for e in events if e.get('kind')=='shot' and e['type']=='event']
 n=0
 for q,m in zip(d['cases'],d['peaks'],strict=True):
  s=q['steps'];count=q['count'];i=q['id']
  ev=shots[n:n+count];n+=count
  assert len(ev)==len(s)==count and all(z['weapon']==i for z in ev)
  ids={t['id'] for t in ev}
  layers=[a['name'] for a in events if a['id'] in ids and a['type']=='voice']
  report,metal,tail=[sum(a.startswith(k) for a in layers) for k in ('report','metal','return')]
  assert report==count and metal>=count and tail>=count
  assert all(t['before']-t['after']==1 and t['pellets']==(9 if i==7 else 1) for t in s)
  rows.append([role,names[i],q.get('muzzle','原装'),int(q.get('rapid',False)),count,q['repeat']+1,sum(t['pellets'] for t in s),
      round(s[0]['clock'],5),' / '.join(str(round((b['time']-a['time'])*1000,2)) for a,b in zip(s,s[1:])),report,metal,tail,
      round(min(max(pair) for pair in m),8),int(q['repeat']==0)])
 assert n==len(shots)
 print(role,n,len(d['cases']))
write('guns',rows)
rows=[['武器','米','静默能量','扣底后能量中位','比5米下降dB','20–200Hz','200–2000Hz','2000–8000Hz','首个时钟秒']]
for i in [14,2,7,10]:
 r=load('space6/distance'+str(i))['actions']
 floor=r[0]['energy']
 for dist in (5,15,30,35.9,36,36.1,37.9,38,38.1,45,60):
  batch=[j for j in r if j.get('distance')==dist and j['tag']=='distance']
  assert len(batch)==5
  power=statistics.median(j['energy'] for j in batch)-floor
  assert power>0
  if dist==5:base=power
  rows.append([names[i],dist,floor,power,round(10*math.log10(base/power),5),*[statistics.median(j['bands'][k] for j in batch) for k in range(3)],batch[0]['clock']])
write('distance',rows)
r=load('space6/geometry')['actions']
rows=[['序号','场景','音频时钟秒','距离米','方位角','听者角','左RMS','右RMS','折叠RMS','2–8kHz','阻挡','开始秒','观战目标']]
for i,a in enumerate(r):
 rows.append([i,a['tag'],a['clock'],round(a['paths'][-1]['d'],3),a['angle'],a['yaw'],*a['rms'],a['mono'],a['bands'][2],
   ' / '.join(p['kind'] or '直达' for p in a['paths']),' / '.join(str(round(p['at'],4)) for p in a['paths']),a['paths'][0].get('observer')])
write('geometry',rows)
for i,j in [(11,12),(13,14),(15,17),(18,19),(20,21),(22,23)]:
 print(i,j,round(10*math.log10(r[j]['bands'][2]/r[i]['bands'][2]),3))
rows=[['组合','峰值','dBFS','左RMS','右RMS','单声道RMS','静音峰值','战场声部峰值','结束声部','结束排队']]
for key in ['default','max','mono','live']:
 d=load('output/'+key);v=d['levels'];st=d.get('stats',{})
 steady=d['steady']['peak'] if 'steady' in d else next(i['peak'] for i in d['marks'] if i['key']=='mute')
 rows.append([key,v['peak'],round(20*math.log10(v['peak']),3),*v['rms'],v['mono'],steady,st.get('peak'),st.get('live'),st.get('queued')])
 print(key,rows[-1][2],steady)
write('levels',rows)
rows=[['序号','人数','种子','结算','时钟','播放','排队','路径','已解码语音','监听数','DOM节点','JS已用字节','缓冲字节']]
d=load('lifetime/lifetime')
for i,q in enumerate(d['returns']):
 m=q['home']['mixer'];dom=q['dom']
 rows.append([i+1,q.get('players',16),q['seed'],q.get('ending'),m['clock'],m['live'],m['queued'],m['paths'],m['cache'],dom['jsEventListeners'],dom['nodes'],q['memory']['usedSize'],q['memory']['backingStorageSize']])
write('returns',rows)
