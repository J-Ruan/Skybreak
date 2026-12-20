"""Offline review integrity check. Does not run Chromium or certify real hardware."""
import tempfile
import csv,hashlib,json,re,subprocess,sys,zipfile
from pathlib import Path
from collections import Counter
root=Path(__file__).resolve().parents[1]
r=root/'docs/reports/beta-5'
kit=root/'docs/handoff/beta-5'
d=r/'data'
def read(p):return json.loads(p.read_text())
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def table(p):
 with p.open(encoding='utf-8-sig',newline='') as f:return list(csv.reader(f))
def git(*args):return subprocess.check_output(['git',*args],cwd=root)
game='266d64e4e2101246c6586de314c9ea9928bed10f'
preload='1143f86cf9d0535ba1a34c3ec4d724e8e5806537'
preload_sha='d936954d7516913c12bb4c9f01cf5b654b6d57b15b98468eacd03ec2f061dd6c'
render_rev='538f08cfdab88518eee10c7c937612db2ad00f86'
render_sha='3cc181b718ff5dd32241b539ec8503431adf59388d935a02dc95a94b99318e70'
logic='a79515d1334197b15a7d2b81a7dffe594d262d9a'
stage='5f68415cd54069e070599b441463516150e84c15'
before='db843c7e35faf0baba6c2f1ec8efecb7c388d06a'
build=root/'dist/Skybreak.html'
html=sha(build)
assert html=='7df8138ba20c4332a9e4d2c2e4f6d32e9f60d8d0b18d0fa0139e0fa3fc8400e4'
logic_sha='ffcc44f65872f6ce6f8cebdd1cb19247dd11fcb4d65f7e87ee053725e07ed468'
assert hashlib.sha256(git('show',logic+':dist/Skybreak.html')).hexdigest()==logic_sha
assert set(git('diff','--name-only',logic,render_rev,'--','src','assets','build.py').decode().splitlines())=={'src/atlas9.js','src/world.js','src/breakables.js','src/districts.js'}
assert set(git('diff','--name-only',render_rev,preload,'--','src','assets','build.py').decode().splitlines())=={'src/islands9.js','src/royale.js'}
assert hashlib.sha256(git('show',render_rev+':dist/Skybreak.html')).hexdigest()==render_sha
assert git('diff','--name-only',preload,game,'--','src','assets','build.py').decode().splitlines()==['src/world.js']
assert hashlib.sha256(git('show',preload+':dist/Skybreak.html')).hexdigest()==preload_sha
subprocess.run([sys.executable,'tests/verify.py'],cwd=root,check=True)
assert not git('diff',game,'--','src','assets','build.py','dist')
assert git('show',game+':dist/Skybreak.html')==build.read_bytes()
with zipfile.ZipFile(root/'dist/Skybreak.zip') as z:
 assert z.namelist()==['Skybreak.html'] and z.read('Skybreak.html')==build.read_bytes()
for name in ['boundary','sidearm','survey']:
 assert (r/'before'/(name+'.json')).read_bytes()==(kit/'baseline'/(name+'.json')).read_bytes()
old=(kit/'baseline/game.sha256').read_text().split()[0]
assert hashlib.sha256(git('show',before+':dist/Skybreak.html')).hexdigest()==old
for name in ['boundary','sidearm','range','retake','rounds','rules','edge','matches','active','extra','trace']:
 assert read(d/'core'/(name+'.json'))['html']==logic_sha,name
assert read(d/'core/shooting.json')['html_sha256']==logic_sha
assert [x['loss'] for x in read(d/'core/range.json')['cases']]==[0,0,1,2,4]
assert len(read(d/'core/retake.json')['cases'])==96 and len(read(d/'core/rounds.json')['matches'])==8
assert len(read(d/'core/active.json')['matches'])==4
assert all(x['mode']==x['gunId']==14 and x['debit']==x['flights']==1 for x in read(d/'core/sidearm.json')['cases'])
assert [x['after']['total'] for x in read(d/'core/boundary.json')['cargo']]==[201,201]
for name in ['proof','bounds','port','routes','window','summary','lifetime','contact','power','audio']:
 assert read(d/(name+'.json'))['html']==(html if name in ('lifetime','audio') else logic_sha),name
# This test measures interrupted trips without forcing a win or the same AI trajectory.
for tag,expected in [('before','df09a9709ec7969a6068aed942ac50f67631107245ec3c36047f178f1cc3331d'),('after',logic_sha)]:
 log=read(d/f'rotation/{tag}.json')
 assert log['html']==expected and len(log['runs'])==4
 assert {(x['n'],x['seed']) for x in log['runs']}=={(n,k) for n in [16,32] for k in [43,1003]}
 rows=[t for x in log['runs'] for t in x['decisions']]
 counts=Counter(t['details'][1] for t in rows if t['event']=='interrupt')
 assert counts['zone']==(310 if tag=='before' else 1) and counts['contact']>0
 assert sum(t['event']=='inspect' and bool(t['details'][1]) for t in rows)==(108 if tag=='before' else 125)
for line in (r/'film/SHA256SUMS').read_text().splitlines():
 digest,name=line.split()
 assert sha(r/'film'/name)==digest
proof=read(d/'proof.json')
assert [len(proof[k]) for k in ['relay','sounds','sidearms','pressure']]==[16,6,15,16]
for name in ['lifetime','audio']:
 trials=read(d/(name+'.json'))['returns']
 assert len(trials)==13 and len({x['dom']['jsEventListeners'] for x in trials})==1
 assert all(x['home']['state']=='menu' and not any(x['home'][k] for k in ['match','focus','sites','enemies','gl','nav','commands','projectiles']) for x in trials)
 if name=='audio':assert all(x['active']['audio']>9 and x['home']['audio']==9 for x in trials[3:])
assert sum(x['station']=='power' and x['activated'] and x['hasTask'] and x['exit']=='撤离成功' for x in read(d/'power.json')['active'])==3
contact=read(d/'contact.json')
for n in (16,32):
 for row in contact[f'streams{n}']:
  _,a,b,c=row['pair']
  assert a['before']==b['before']==c['before'] and a['items']!=b['items']
  assert all(x['before']['generation'][0]==x['before']['generation'][1] for x in row['pair'])
transit=read(r/'film/transit.json')
assert transit['html']==html and len(transit['shots'])==106
fallback=read(d/'fallback.json')
assert fallback['html']==html
for mode in ['royale','raid','team']:
 version,error,lost,state,calls=fallback[mode]
 assert version.startswith('WebGL 1.') and error==0 and not lost and state=='play' and calls>0
grid=read(d/'waypoint.json')
assert grid['base']==stage and grid['runs']==grid['through']+grid['empty']==864 and grid['allWaypointsIdentical']
p,q=[read(d/f'paths-final/{name}.json') for name in ['before','after']]
assert p['html']==hashlib.sha256(git('show',stage+':dist/Skybreak.html')).hexdigest() and q['html']==logic_sha
assert p['views']==q['views'] and p['end']==q['end']
for side in [p,q]:
 assert len(side['queries'])==140 and sum(not a['length'] for a in side['queries'])==11
 for a in side['queries']:del a['ms']
assert p['queries']==q['queries']
assert len(read(d/'port.json')['draws'])==21
assert sum(x['hasTask'] and x['exit']=='撤离成功' and x['before']==x['after'] for x in read(d/'port.json')['active'])==12
for number in [16,32]:
 for seed in [41,43,73,79,219,*range(1001,1026),2947,3389,6491,8507]:
  x=read(d/f'generated/{seed}-{number}.json')
  assert x['html']==logic_sha and x['repeat'] and not x['fail'] and len(x['proof'])==67
 for i in range(8):
  a,b=[read(d/f'survive/{number}-{i}-{j}.json') for j in [0,1]]
  assert a['flight']==b['flight'] and a['seed']==b['seed'] and b['ending'] and b['rank']
  for v in a,b:assert v['html']==logic_sha and v['first']['gun'] and v['transfer']['shots']
assert len(read(d/'routes.json')['runs'])==24
for tag,expected in [('before',old),('after',html)]:
 for name in ['data','log']:assert read(r/f'film/{tag}-{name}.json')['html']==expected
 assert read(d/f'review/paired/{tag}.json')['html']==(old if tag=='before' else logic_sha)
views=read(r/'views/surfaces.json')
assert views['html']==html
for scene in ['outside','inside','upper','bridge','camp','dock']:
 for ql in ['low','high']:
  for weather in [0,2]:
   key=f'{ql}-{weather}-{scene}'
   view=views[key]
   assert view[:3]==views['high-0-'+scene][:3] and view[-1]==0
   assert (view[3]>0)==(weather==2) and (r/'views'/(key+'.jpg')).stat().st_size>10000
assert read(r/'views/rays.json')['html']==logic_sha
clip=d/'stream'
prev=read(d/'warm/before.json')
cur=read(d/'warm/after.json')
assert prev['html']==render_sha and cur['html']==preload_sha
assert len(prev['rows'])==len(cur['rows'])==150
assert len({row['rgba'] for row in prev['rows']})==150
for row,other in zip(prev['rows'],cur['rows']):
 assert all(row[k]==other[k] for k in ['time','bullets','live','size','rgba'])
assert {row['programs'] for row in cur['rows']}=={22}
assert {row['programs'] for row in prev['rows']}=={19,20,21,22}
assert read(clip/'boundary.json')['html']==read(clip/'sidearm.json')['html']==read(clip/'matches.json')['html']==html
assert read(clip/'paths/after.json')['html']==html
assert read(d/'fallback.json')['html']==html
traced=read(d/'render/programs.json')
assert traced==read(d/'render/witness.json') and traced['html']==render_sha and len(traced['rows'])==150
assert [i for i,r in enumerate(traced['rows'][30:],1) if r['first']]==[26,34,72]
for name in ['before','after']:
 a=read(clip/f'paths/{name}.json')
 for query in a['queries']:del query['ms']
 assert a['queries']==q['queries'] and a['end']==q['end'] and a['views']==q['views']
check=read(clip/'pixels.json')
assert check['before']['html']==logic_sha and check['after']['html']==html
assert len(check['after']['views'])==19
for name,y in check['after']['views'].items():
 x=check['before']['views'][name]
 assert y['changedPixels']==0 and x['sha256']==y['sha256']
 assert x['triangles']>=y['triangles'] and x['rotation']==y['rotation'] and x['eye']==y['eye']
assert 'ERR_BLOCKED_BY_ADMINISTRATOR' in (clip/'local.txt').read_text()
arrivals=set()
for name,count in [('survive',32),('extra',14),('repeat-1101',6),('repeat-1201',6),('cross-1301',4),('cross-1401',4)]:
 files=list((d/name).glob('*.json'))
 assert len(files)==count and all(read(f)['html']==logic_sha for f in files)
 arrivals.update(f.name for f in files if read(f)['moved'])
 if name=='survive':assert len(arrivals)==24
assert arrivals=={f'{n}-{i}-{j}.json' for n in (16,32) for i in range(8) for j in (0,1)}
for name in ['core/status','review/more','final/status','final/other','final/more','final/extras','render/status','warm/status','stream/status']:
 for line in (d/(name+'.txt')).read_text().splitlines():
  label,status=line.split()
  assert status==('1' if label=='local' else '0'),(name,line)
assert 'ERR_BLOCKED_BY_ADMINISTRATOR' in (d/'review/zip-local.txt').read_text()
for line in (r/'remote.txt').read_text().splitlines()[:2]:
 h,name=line.split()
 assert sha(root/'dist'/name)==h
a,b=table(kit/'checklist.csv'),table(r/'checklist.csv')
assert len(a)==len(b)==78 and a[0]==b[0]
pins={}
for source,row in zip(a[1:],b[1:]):
 assert source[:6]==row[:6] and len(row)==11 and all(row)
 assert row[6] in ['通过','失败','待补验','不适用']
 path=r/row[10];assert path.exists(),path
 commit,expect=row[9].split(' / ')
 if commit not in pins:
  pins[commit]=git('show',commit+':dist/SHA256SUMS').decode().split()[0]
 assert pins[commit]==expect
for p in r.glob('*.md'):
 for dest in re.findall(r'\]\(([^)]+)\)',p.read_text()):
  if not dest.startswith(('https:','#')):assert (p.parent/dest).exists(),(p,dest)
for label in ['range','team','royale','opening','defuse','town','bridge','raid']:
 pairs=sorted((r/'cost').glob(label+'-*.json'))
 assert len(pairs) in (1,3) and (label not in ['royale','raid','opening','defuse'] or len(pairs)==3)
 for pair in pairs:
  sample=read(pair)
  if pair.stem.endswith('-0') and any(sample['after'][metric]>sample['before'][metric]*limit for metric,limit in [('median',1.05),('p95',1.10)]):assert len(pairs)==3
  for tag,expected in [('before',old),('after',html)]:
   assert sample[tag]['html']==expected and len(sample[tag]['rows'])==150
with tempfile.TemporaryDirectory() as tmp:
 base=Path(tmp)/'base.html'
 base.write_bytes(git('show',before+':dist/Skybreak.html'))
 budget=subprocess.check_output([sys.executable,'tests/budget5.py',str(base),str(build),str(r/'cost')],cwd=root)
 assert budget==(r/'COST.md').read_bytes()
 warm=Path(tmp)/'prior.html'
 warm.write_bytes(git('show',preload+':dist/Skybreak.html'))
 streams=subprocess.check_output([sys.executable,'tests/stream5.py',str(base),str(warm),str(build),str(clip)],cwd=root)
 assert streams==(r/'STREAM.md').read_bytes()
 assert (b[69][6]=='失败')==('|超预算|' in budget.decode() or '判定为超预算' in streams.decode())
 assert json.loads(subprocess.check_output(['node','tests/index5.js'],cwd=root))==read(clip/'index.json')
print('PASS original, release, traces, sample counts, offline archive, evidence paths and game revisions')
print(Counter((row[1],row[6]) for row in b[1:]))
