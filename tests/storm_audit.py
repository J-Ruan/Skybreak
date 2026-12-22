"""Independent recomputation plus destructive fault tests on memory and scratch copies only.
An audit pass proves the accounting, not the acceptance of the build.
"""
import hashlib,json,sys,tempfile,copy,zipfile
from pathlib import Path
import revision_audit as old
from recount7f import measure,demand
base=Path('docs/handoff/afterstorm')
sys.path.insert(0,str(base.resolve()))
import gate,response
R=old.R=Path('docs/reports/afterstorm')
old.sets=old.sets+(('afterstorm','ART',18,7),)
G=old.G='b912ef1be3479f0553952b4a008d129f021ebe0d'
git=old.git
pin=old.version(G)
for version,paths in [('HEAD',['tests',str(R)]),(G,['src','assets','build.py','dist']),('197d790',['docs/reports/player-experience-revision','docs/reports/player-experience','docs/reports/beta-7-final'])]:
 git('diff','--exit-code',version,'--',*paths)
assert pin==old.digest(old.H.read_bytes()) and git('show',G+':'+str(old.Z))==old.Z.read_bytes()
with zipfile.ZipFile(old.Z) as z:assert z.namelist()==['Skybreak.html'] and z.read('Skybreak.html')==old.H.read_bytes()
tracked=set(git('ls-tree','-rz','--name-only','HEAD').decode().split(chr(0)))
status=old.tables(tracked)
assert len(status)==196
old.links(tracked)
data=measure(R)
old.verdicts(status,data);old.check_assets(data)
if data['failed']:assert status['ART-13']=='失败'
print('independent cost recount',data['series'],'series, failed',data['failed'])
def visual(name):
 old.require_file(name,tracked)
 p=R/name
 demand(p.suffix=='.jpg' and p.read_bytes()[:3]==bytes.fromhex('ffd8ff'),'invalid image')
def verify_clip(key,names):
 d=json.loads((R/'film'/(key+'.json')).read_bytes())
 old.require_file('film/'+key+'.mp4',tracked)
 assert d['html']==(old.version('11b3e82dbaeb763d2fe33b6a2c5fcf59daaf521f') if key.startswith('before') else pin)
 assert len(d['frames'])>20 and d['chunks']>1 and not d['errors']
 assert d['inputs'] and all(x[3] or x[2:5]==['input',False,'weather8'] for x in d['inputs'])
 for k in names:
  visual('film/'+key+'/'+k+'.jpg')
  assert d['views'][k]['gl']==0
for size in ['568x320','320x568','844x390','1920x1080']:
 for edition in ['before','after']:
  verify_clip(edition+'-'+size,['01','02','03','04','05','06','07','08','09'])
print('eight seven-room routes, versions, inputs, images and presentations indexed')
rows=[json.loads((R/'first-click'/f'{v}-{i}.json').read_bytes()) for v in ('old','new') for i in range(3)]
def first(records):
 seen=set()
 for r in records:
  key=tuple(r[k] for k in ('tap','click','live','hit','tapStart','clickStart','plan','ready'))
  demand(key not in seen,'recycled click trace')
  seen.add(key)
 return response.first(records,response.fingerprint('2ce317c'),pin)
first(rows)
print('positive evidence accounting complete')
if '--negative' in sys.argv:
 old.negatives(tracked,status,data)
 old.extra_negatives(status,tracked)
 wrong=copy.deepcopy(rows);wrong[5]['delay']=6000
 old.reject('delayed first click',lambda:first(wrong),'delayed test')
 wrong=copy.deepcopy(rows);wrong[5]['counts']=[1,2]
 old.reject('double click first',lambda:first(wrong),'duplicate click')
 wrong=copy.deepcopy(rows);wrong[5]=dict(wrong[4],idx=2)
 old.reject('cloned first click',lambda:first(wrong),'recycled click')
 fake=json.loads((R/'probe/probe.json').read_bytes());fake['taps'][0][4][0][3]=False
 old.reject('synthetic workshop input',lambda:old.probe_issues(fake),'misdirected')
 old.reject('missing image',lambda:visual('film/__missing__.jpg'),'missing evidence')
 old.reject('text used as image',lambda:visual('README.md'),'invalid image')
 old.reject('evidence outside report',lambda:old.require_file('../README.md',tracked),'external file')
 print('negative accounting fixtures rejected')
