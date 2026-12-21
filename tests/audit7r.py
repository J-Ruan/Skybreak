"""Offline integrity review of a revision checkout, with complete Git history.
The budget script's nonzero status is retained. No new performance claims."""
from pathlib import Path
import csv,json,hashlib,subprocess,re,collections,sys
here=Path('docs/reports/beta-7-revision')
hand=Path('docs/handoff/beta-7-revision')
def read(p):return json.loads(p.read_text())
def rows(p):
 with p.open(encoding='utf-8-sig') as handle:return list(csv.reader(handle))
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def git(*args):return subprocess.check_output(['git',*args])
game=Path('dist/Skybreak.html')
subprocess.run([sys.executable,'tests/verify.py'],check=True)
git('merge-base','--is-ancestor','69872311c9625097066e63b7e9d63c7c188106e0','HEAD')
for k in ['assets','build.py']:assert not git('diff','--stat','6987231','HEAD','--',k)
for folder,rev,ok in [('original/before','395748d',False),('patch/probe2','d51bd9e',True),('smoke/probe','HEAD',True)]:
 x=read(here/folder/'result.json')
 assert x['sha256']==hashlib.sha256(git('show',rev+':'+str(game))).hexdigest()
 assert set(k for k,v in x['checks'].items() if not v)==(set() if ok else {'custom','editor','start','ammo'})
 print(folder,x['checks'])
for k in ['smoke/guards/data','smoke/inherit/record','ui/drive/matrix','ui/fingers/inputs']:
 path=here/(k+'.json')
 d=read(path);assert d.get('html',d.get('new'))==sha(game),k
for group in ['on1','off1','on2','off2','plain','edit']:
 d=read(here/'deep'/group/'heap.json')
 assert d['html']==sha(game) and len(d['rows'])==(90 if group in ['plain','edit'] else 60)
 assert all('heap' in d['rows'][n-1] for n in [6,12,24,36,48,60])
# The in-air voice experiment deliberately remains a captured failure.
for group,count,rc in [('bounded',150,0),('mixheap',60,1),('fireheap',60,0)]:
 d=read(here/'deep'/group/'heap.json')
 assert d['html']==sha(game) and len(d['rows'])==count
 assert int((here/'deep'/(group+'.status')).read_text())==rc
 for r in d['rows']:
  assert r['retained']['outside']==0
  assert not any(r['home']['mixer'][k] for k in ['live','queued','pending','paths','radio'])
  if group=='fireheap':assert r['active']['shots']>0 and r['active']['mixer']['live']>0
  if group=='mixheap':assert not r['active']['mixer']['live']
assert len(rows(here/'extra.csv'))==271
for sub in ['raf','rapid']:
 for label,digest in [('before',hashlib.sha256(git('show','395748d:dist/Skybreak.html')).hexdigest()),('after',sha(game))]:
  for n in range(3):
   d=read(here/'deep'/sub/f'{label}-{n}.json')
   assert d['html']==digest and d['marks'][-1][0]=='resume1'
for record in ('after-warning/events','after-bottom/live','after-retap/live','gate/clock','short/clock','repeat/live'):
 assert read(here/'film'/(record+'.json'))['html']==sha(game)
for case in ('range','retake','rounds'):
 assert read(here/'suite/tactics'/(case+'.json'))['html']==sha(game)
assert len(rows(here/'suite/blind/listening.csv'))==55
assert all(row[2]==sha(game) and not row[6] for row in rows(here/'suite/blind/listening.csv')[1:])

for prefix,count,n in [('beta-7',74,6),('beta-7-revision',28,7)]:
 master=rows(hand.parent/prefix/'checklist.csv')
 actual=rows(here/('crosswalk.csv' if n==6 else 'checklist.csv'))
 assert len(actual)==count+1 and [x[:n] for x in master]==[x[:n] for x in actual]
 for line in actual[1:]:
  assert all(x.strip() for x in line[n:n+5]),line[0]
  assert line[n] in ['通过','失败','待补验','不适用']
  for part in line[n+4].split('；'):
   if not part.startswith('https://'):assert (here/part).exists(),part
 print(prefix,dict(collections.Counter(x[n]for x in actual[1:])))
for f in here.rglob('*.md'):
 for uri in re.findall(r'\]\(([^)]+)\)',f.read_text()):
  if uri.startswith(('https://','#')):continue
  assert (f.parent/uri.split('#')[0]).exists(),(f,uri)
result=subprocess.run([sys.executable,hand/'budget.py',here/'cost',game],stdout=subprocess.PIPE)
assert result.returncode in [0,1]
assert (here/'final.csv').read_bytes()==result.stdout
# Derive the verdict for every timing section from all primary AND confirmation groups.
budget=rows(here/'final.csv')[1:]
assert len(rows(here/'raw.csv'))-1==6*len(budget)
assert len(rows(here/'tails.csv'))-1==42*len(budget)
verdict={x[0]:x[7]for x in rows(here/'checklist.csv')[1:]}
for n,include in [(17,lambda g:'-on' in g),(18,lambda g:g.startswith('switch')),
                  (19,lambda g:'-silent' in g),(20,lambda g:True)]:
 subset=[x[-1]for x in budget if include(x[0])]
 assert subset and verdict[f'B7R-{n}']==('失败' if '失败' in subset else '通过')
print('Budget exit',result.returncode,'| file and evidence integrity checked. No game replay.')
