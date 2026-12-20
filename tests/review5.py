"""Offline review integrity check. Does not run Chromium or certify real hardware."""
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
game='5f68415cd54069e070599b441463516150e84c15'
before='db843c7e35faf0baba6c2f1ec8efecb7c388d06a'
build=root/'dist/Skybreak.html'
html=sha(build)
assert html=='6a9510dc91d5551d471888054a2a2cf64a36bd9eaea6a32a75e85ad6532cbdee'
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
 assert read(d/'core'/(name+'.json'))['html']==html,name
assert read(d/'core/shooting.json')['html_sha256']==html
assert [x['loss'] for x in read(d/'core/range.json')['cases']]==[0,0,1,2,4]
assert len(read(d/'core/retake.json')['cases'])==96 and len(read(d/'core/rounds.json')['matches'])==8
assert len(read(d/'core/active.json')['matches'])==4
assert all(x['mode']==x['gunId']==14 and x['debit']==x['flights']==1 for x in read(d/'core/sidearm.json')['cases'])
assert [x['after']['total'] for x in read(d/'core/boundary.json')['cargo']]==[201,201]
for name in ['proof','bounds','port','routes','window','summary','lifetime','contact','power','audio']:
 assert read(d/(name+'.json'))['html']==html,name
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
assert len(read(r/'film/transit.json')['shots'])==106
assert len(read(d/'port.json')['draws'])==21
assert sum(x['hasTask'] and x['exit']=='撤离成功' and x['before']==x['after'] for x in read(d/'port.json')['active'])==12
for number in [16,32]:
 for seed in [41,43,73,79,219,*range(1001,1026),2947,3389,6491,8507]:
  x=read(d/f'generated/{seed}-{number}.json')
  assert x['html']==html and x['repeat'] and not x['fail'] and len(x['proof'])==67
 for i in range(8):
  a,b=[read(d/f'survive/{number}-{i}-{j}.json') for j in [0,1]]
  assert a['flight']==b['flight'] and a['seed']==b['seed'] and b['ending'] and b['rank']
  for v in a,b:assert v['html']==html and v['first']['gun'] and v['transfer']['shots']
assert len(read(d/'routes.json')['runs'])==24
for tag,expected in [('before',old),('after',html)]:
 for name in ['data','log']:assert read(r/f'film/{tag}-{name}.json')['html']==expected
 assert read(d/f'review/paired/{tag}.json')['html']==expected
assert read(r/'views/surfaces.json')['html']==html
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
 assert len(pairs) in (1,3) and (label!='opening' or len(pairs)==3)
 for pair in pairs:
  sample=read(pair)
  for tag,expected in [('before',old),('after',html)]:
   assert sample[tag]['html']==expected and len(sample[tag]['rows'])==150
print('PASS original, release, traces, sample counts, offline archive, evidence paths and game revisions')
print(Counter((row[1],row[6]) for row in b[1:]))
