"""From the pinned candidate root: python PATH/audit.py <lead capture directory>."""
import sys,json,collections,hashlib,subprocess,math,statistics,csv
from pathlib import Path
from array import array
D=Path(sys.argv[1])
C=Path('docs/reports/beta-6')
html=hashlib.sha256(Path('dist/Skybreak.html').read_bytes()).hexdigest()
def load(path):
 a=json.loads(path.read_text())
 if 'html' in a:assert a['html']==html,path
 return a
def digest(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def energy(v):return math.sqrt(sum(x*x for x in v)/len(v))
def media(p):
 a=array('f')
 a.frombytes(subprocess.check_output(['ffmpeg','-loglevel','error','-threads','1','-i',str(p),'-map','0:a:0','-f','f32le','-ar','48000','-ac','2','-']))
 if sys.byteorder!='little':a.byteswap()
 assert all(map(math.isfinite,a))
 return dict(file=p.name,sha=digest(p),seconds=len(a)/96000,peak=max(map(abs,a)),lr=[energy(a[i::2]) for i in [0,1]])
def trace(p):
 a=load(p)
 events=a['events']
 shots=[x for x in events if x['type']=='event' and x['kind']=='shot']
 reports=collections.Counter(x['id'] for x in events if x['type']=='voice' and x['name'].startswith('report'))
 muted={x['id'] for x in events if x['type']=='discard' and x['why']=='muted'}
 if 'cases' in a:
  assert {x['id'] for x in a['cases']}==set(range(15))
  assert len(shots)==sum(len(x['steps']) for x in a['cases'])
 if 'steady' in a:
  assert {x['id'] for x in shots if 1.99<x['clock']<3.2}==muted
  assert a['stats']['live']==0 and a['stats']['queued']==0
  assert a['steady']['peak']<10**(-70/20)
 assert all(reports[x['id']]==(0 if x['id'] in muted else 1) for x in shots)
 return dict(shots=len(shots),muted=len(muted),primary=sum(reports.values()),levels=a['levels'],peakDB=20*math.log10(a['levels']['peak']))
report=dict(html=html)
report['traces']={p:trace(D/(p+'.json')) for p in ['salvo6/player','salvo6/friend','salvo6/enemy','output6/default','output6/max','output6/mono']}
report['media']=[media(p) for p in [Path(__file__).with_name('live.flac'),C/'film/final/master.flac',C/'film/final/final.mp4',C/'film/passage/route.mp4']]
g=load(D/'space6/geometry.json')['actions']
report['bearingLR']=[20*math.log10(q['rms'][0]/q['rms'][1]) for q in g[:8]]
report['simultaneousLR']=[20*math.log10(q['rms'][0]/q['rms'][1]) for q in g[24:30]]
report['delta5to30']={}
for i in [2,7,10,14]:
 q=load(D/f'space6/distance{i}.json')['actions']
 v=[statistics.median(x['energy'] for x in q if x['distance']==d)-q[0]['energy'] for d in (5,30)]
 report['delta5to30'][i]=10*math.log10(v[1]/v[0])
heap=load(C/'qa/heap/heap.json')['rows']
report['heap']=[(x['cycle'],x['mem']['usedSize'],x['dom']['jsEventListeners'],x['mix']['live'],x['mix']['buffers'])for x in heap[5::6]]
report['simulation']={p.stem:load(p)['digest'] for p in sorted((D/'live').glob('*.json'))}
assert len(report['simulation'])==4 and len(set(report['simulation'].values()))==1
def table(p):return list(csv.reader(p.open(encoding='utf-8-sig')))
a,b=map(table,[Path('docs/handoff/beta-6/checklist.csv'),C/'checklist.csv'])
assert len(a)==len(b)==72 and [r[:6]for r in a]==[r[:6]for r in b]
refs=[C/q for r in b[1:]for q in r[-1].split(' | ')]
assert all(p.exists() for p in refs)
report['references']=len(refs)
print(json.dumps(report,ensure_ascii=False,indent=1))
