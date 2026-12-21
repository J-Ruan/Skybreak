"""Independent evidence audit. Exit 0 means internally consistent evidence, even with open items.
Run in a clean checkout, without -O. --negative mutates only a throwaway Git clone.
"""
import argparse,csv,hashlib,json,re,subprocess,sys,tempfile,zipfile
from collections import Counter
from pathlib import Path
from urllib.parse import unquote,urlsplit
from functools import lru_cache
from history7f import errata
from recount7f import demand,measure,digest
ROOT=Path.cwd()
R=Path('docs/reports/beta-7-final')
D=Path('docs/handoff/beta-7-final')
HTML=Path('dist/Skybreak.html')
GAME='2b9e511e79ecdfb41669bf12a12dba7f8c433ed6'
ORIGINAL='39487e0da6eaf412411429d23108229edbfbeebf'
FIRST='c343ae0b7b2818fabf75c1c9a4fcf1fa3d4fe1e7'

def git(*args):return subprocess.check_output(['git',*args])
def rows(path):
 with path.open(encoding='utf-8-sig',newline='')as h:return list(csv.reader(h,strict=True))
def read(p):return json.loads((R/p).read_bytes())
def writecsv(f,data):
 with f.open('w',encoding='utf-8-sig',newline='')as h:csv.writer(h,lineterminator='\n').writerows(data)
@lru_cache(None)
def gamehash(ref):
 demand(re.fullmatch('[0-9a-f]{40}',ref),'bad commit format')
 git('merge-base','--is-ancestor',ref,'HEAD')
 return digest(git('show',ref+':'+str(HTML)))

def files():
 return set(git('ls-tree','-rz','--name-only','HEAD').decode().split('\0'))-{''}
def filecheck(f,tracked):
 demand(f.as_posix() in tracked and f.is_file() and not f.is_symlink() and f.stat().st_size>0,
        'missing evidence '+str(f))

def bindings(tracked):
 result={}
 for folder,prefix,count,n in [('beta-7','B7',74,6),('beta-7-revision','B7R',28,7),('beta-7-final','B7F',32,7)]:
  original=rows(Path('docs/handoff')/folder/'checklist.csv')
  f=R/(prefix+'.csv');filecheck(f,tracked);table=rows(f)
  demand(len(table)==len(original)==count+1 and table[0]==original[0][:n]+'状态 结果或缺口 设备及环境 游戏提交 HTML_SHA256 证据路径 未完项责任及复验'.split(),'sheet schema '+prefix)
  for i,(actual,ref) in enumerate(zip(table[1:],original[1:]),1):
   key=f'{prefix}-{i:02}'
   demand(len(actual)==n+7 and actual[0]==key and actual[:n]==ref[:n],'requirement mismatch '+key)
   status,desc,host,commit,sha,paths,follow=actual[n:]
   demand(status in ['通过','失败','待补验','不适用'] and desc.strip() and host.strip() and paths.strip() and (status=='通过' or follow.strip()),'missing result '+key)
   demand(re.fullmatch('[0-9a-f]{64}',sha),'bad SHA format '+key)
   demand(sha==gamehash(commit),'HTML hash mismatch '+key)
   if key.startswith('B7F-') and i>2:demand(commit==GAME,'wrong candidate '+key)
   for name in paths.split('；'):
    f=R/name
    demand(f.resolve().is_relative_to(R.resolve()),'external evidence '+key)
    filecheck(f,tracked)
   result[key]=status
 return result
def links(tracked):
 total=0
 for f in R.rglob('*.md'):
  filecheck(f,tracked)
  for link in re.findall(r'\[[^\]\n]*\]\(([^)\n]+)\)',f.read_text()):
   parts=urlsplit(link)
   if parts.scheme:continue
   target=(f.parent/unquote(parts.path)).resolve().relative_to(ROOT)
   if target.is_dir():demand(any(k.startswith(str(target)+'/') for k in tracked),'empty linked directory '+str(target))
   else:filecheck(target,tracked)
   total+=1
 print('checked',total,'relative report links')
def history():
 demand(rows(R/'history/corrections.csv')==errata(),'history errata mismatch')
 mapped=(R/'history/mapped.txt').read_text()
 for name,key in [('merge','original/merge.log'),('budget','matrix/budget.log')]:
  f=R/'history'/(name+'.txt')
  demand(key+' <- '+f.name+' '+digest(f.read_bytes())in mapped,'unbound replacement '+key)
 demand('exit 0' in mapped and 'Budget exit 1' in mapped and 'AssertionError: original/merge.log'in(R/'history/failure.txt').read_text(),'old audit controls')
 old=rows(R/'before/old.csv')
 demand(len(old)==39 and sum(r[-1]=='失败'for r in old)==7 and old==rows(D/'baseline/performance.csv'),'old gate')
 demand('audit 1'in(R/'before/status').read_text(),'missing old audit failure')
 print('verified historical errata, recomputed logs and old controls')
def radar():
 for case,rev in [('before',ORIGINAL),('first',FIRST),('extra',GAME)]:
  data=read(case+'/radar/rows.json')
  demand(len(data)==6 and {(r['hand'],r['mode']) for r in data}=={(h,m)for h in ['left','right']for m in ['classic','team','raid']},'radar cases')
  for r in data:
   demand(r['sha']==gamehash(rev) and r['state']=='play' and r['bar']=='walk' and len(r['clips'])==1,'radar binding')
   q=r['clips'][0]
   demand(q['total']>3000 and sum(q['under'].values())==(2146 if case=='before'and r['hand']=='left' else 0),'radar control '+case)
  probe=read(case+'/probe/result.json')
  demand(probe['sha256']==gamehash(rev) and len(probe['checks'])==7 and all(probe['checks'].values()),'probe failure '+case)
 h=read('visual/hud7/hud.json')
 demand(h['html']==gamehash(GAME) and len(h['rows'])==270,'HUD count')
 for r in h['rows']:
  demand(r['buttons'] and all(not x['errors'] and not x['covered'] for x in (r,r['first'])),'HUD collision')
  demand(r['mode']=='range' or r['samples']>0,'empty HUD scan')
 v=read('visual/plates8/plates.json')
 demand(v['html']==gamehash(GAME) and len(v['rows'])==54 and {r['weather']for r in v['rows']}=={0,6,8},'lighting cases')
 for r in v['rows']:
  for k,sample in r['contrast'].items():demand(sample and sample[0]>=(4.5 if k in ('use','skill')else 3),'contrast '+r['file'])
 print('checked three builds of radar + probe, HUD geometry and composed key samples')
def budget(states):
 measured=measure(R)
 demand((R/'final.csv').read_bytes()==(R/'independent.csv').read_bytes(),'second CSV mismatch')
 demand(json.loads(json.dumps(measured))==read('recount.json'),'independent summary not reproducible')
 fail=measured['failed']
 for i,pattern in [(14,'-on'),(15,'switch'),(16,'-silent'),(17,'/')]:
  demand(states[f'B7F-{i}']==('失败' if any(pattern in s for s in fail) else '通过'),'false table verdict B7F-'+str(i))
 print('measured',len(measured['groups']),'groups',measured['series'],'distinct series')
 print('over budget',len(fail),fail)
 return fail
def negative():
 with tempfile.TemporaryDirectory() as tmp:
  c=Path(tmp)/'trial';git('clone','--shared','-nq','.',str(c))
  subprocess.run(['git','checkout','-q','--detach',git('rev-parse','HEAD').decode().strip()],cwd=c,check=True)
  def run(label,f,content,reason):
   saved=f.read_bytes()
   try:
    if content is None:f.unlink()
    elif isinstance(content,list):writecsv(f,content)
    else:f.write_bytes(content)
    p=subprocess.run([sys.executable,'tests/audit7final.py'],cwd=c,text=True,capture_output=True)
    print(label,'exit',p.returncode,p.stdout,p.stderr,flush=True)
    demand(p.returncode==2 and reason in p.stderr,'injection missed '+label)
   finally:f.write_bytes(saved)
  f=c/R/'B7F.csv'
  run('delete',c/R/rows(f)[1][-2].split('；')[0],None,'missing evidence')
  for kind,x,msg in [('path','history/merge.txt','bad SHA format'),('wrong','f'*64,'HTML hash mismatch')]:
   data=rows(f);data[3][-3]=x;run(kind,f,data,msg)
  d=c/R/'matrix/cost/b6-silent-extra'
  run('remove confirmation',d/'bridge-0.json',None,'incomplete triplet')
  a,b=[json.loads((d/('bridge-'+str(i)+'.json')).read_bytes()) for i in (0,1)]
  b['after']['rows']=a['after']['rows']
  run('duplicate',d/'bridge-1.json',json.dumps(b).encode(),'reused frame series')
  verdict=c/R/'final.csv';data=rows(verdict)
  bad=next((r for r in data if r[-1]=='失败'),None)
  if bad is None:
   verdict=c/R/'before/old.csv';data=rows(verdict);bad=next(r for r in data if r[-1]=='失败');why='old gate'
  else:why='false verdict'
  bad[-1]='通过';run('false pass',verdict,data,why)
  subprocess.run(['git','diff','--exit-code'],cwd=c,check=True)
 print('6/6 negative controls rejected by specific checks')

def touch():
 sha=gamehash(GAME)
 data=read('aliases/aliases.json')
 demand(data['html']==sha and len(data['rows'])==18,'alias coverage')
 expected=(0,1,10,37,55,59,60)
 for row in data['rows']:
  demand(tuple(s['n']for s in row['runs'])==expected,'alpha steps')
  for s in row['runs']:
   keys={k['face']:k for k in s['keys']if k['rect'][2]}
   demand(set(keys)=={'pause','use'} and all(k['hit'] and min(k['rect'][2:])>=44 for k in keys.values()),'key hit')
   demand(keys['use']['alias']==('use' if row['mode']=='raid' else 'KeyF') and keys['use']['alpha']==(100-s['n'])/100 and keys['pause']['alpha']==.45,'inheritance')
 d=read('impact/impact.json')
 demand(d['html']==sha and len(d['rows'])==12,'shot count')
 for hand in ('left','right'):
  for action in ('End','Cancel'):
   cases=[x for x in d['rows'] if x['hand']==hand and x['end']==action]
   demand([x['n'] for x in cases]==[0,37,60],'shot matrix')
   for x in cases:
    demand(x['steps']==cases[0]['steps']and len(x['steps'])==30 and x['steps'][-1]==[1,1,0,False,0],'shot timing')
    demand(x['box'][:4]==cases[0]['box'][:4]and x['box'][4]==(100-x['n'])/100,'trigger motion')
 d=read('extra/controls/controls.json')
 demand(d['html']==sha and len(d['rows'])==42 and d['cool']['cool'],'alpha controls')
 demand({(r['key'],r['n'])for r in d['rows']}=={(k,n)for k in ('pause','fire','aim','use','skill','reload')for n in expected},'control keys')
 for r in d['rows']:
  for phase in ('start','during','end'):
   q=r[phase]
   demand(q['alpha']==(100-r['n'])/100 and q['opacity']==1 and q['hits']==[True]*5 and q['rect']==r['start']['rect'],'press geometry')
  demand(not any(r['end'][k] for k in ('fire','use','held','recover')),'release')
 a=read('extra/archive/archive.json')
 demand(a['html']==sha and a['importedAssets']==a['assets']and a['directions']==a['restored']and a['cancelImport']and a['truncated'],'archive')
 for mode in ('blur','cancel','rotate'):demand(a[mode+'-drag']!=10 and a[mode+'-restored']==10,'cancel '+mode)
 centers=read('extra/centers/centers.json')
 demand(len(centers)==6,'centers')
 for q in centers:
  demand(q['html']==sha and q['before']==q['after']and not q['more0'][-1]and q['more1'][-1] and q['pause'][0]=='paused' and q['continue'][0]=='play','radar center')
 fingers=read('extra/fingers/shots.json')
 demand(len(fingers)==3 and fingers[0]==fingers[1]==fingers[2] and len(fingers[0])==40,'multi-touch series')
 for i in [0,37,60]:
  x=read('extra/fingers/'+str(i)+'/inputs.json')
  demand(x['html']==sha and len(x['rows'])==40 and len(x['checks'])==6,'finger count')
  for _,_,b,h,a in x['rows']:demand(h[0]>b[0] and h[1]!=b[1] and h[2]>0 and h[3] and h[4]!=b[2] and h[5]==3 and not any(a[:4]),'finger state')
 q=read('extra/guards/data.json')
 demand(q['html']==sha and len(q['rows'])==38 and len(q['edits'])==5 and not q['failures'],'layout safety')
 a=read('extra/lease/race.json')
 demand(a['html']==sha and a['before']==a['after'] and not a['held'] and len(a['runs'])==12 and all(all(q) for q in a['runs']),'lease and assets')
 targets=read('extra/short/entry.json')
 demand(len(targets)==9 and len(read('extra/short/runs.json')['runs'])==9,'deployment routes')
 for k,y in targets.items():
  demand(min(y['rect'][2:])>=44 and len(y['points'])==5 and all(q['ok']for q in y['points']),'first screen hit '+k)
 q=read('extra/zoom/zoom.json')
 demand(len(q)==4 and {i['target']for i in q}=={1,1.25,1.5} and all(i['html']==sha and i['zoomVerified'] and i['fontVerified'] and i['ok']for i in q),'profile zoom')
 sample=read('extra/contrast/pixels.json')['samples']
 demand(len(sample)==30 and min(i['textRatio']for i in sample)>=4.5 and min(i['accentRatio']for i in sample)>=3 and not any(i['line']['hits'] for i in sample),'composited contrast')
 print('checked touch controls, cancel, import, hit timing, multi-touch')

def content(states):
 sha=gamehash(GAME)
 d=read('ui/drive/matrix.json')
 demand(d['html']==sha and len(d['views'])==18 and d['exit']==[False,'walk',0],'driver')
 demand(sum(sum(sum(b['hits'])for b in a['buttons'])for a in d['views'])==900 and not any(a['errors']for a in d['views']),'driver targets')
 d=read('ui/pixels/pixels.json')
 demand(d['before']['html']==gamehash(ORIGINAL) and d['after']['html']==sha and len(d['after']['views'])==19,'views')
 for k,v in d['after']['views'].items():
  demand(not v['changedPixels'] and all(v[prop]==d['before']['views'][k][prop] for prop in ['w','h','eye','rotation','quality','sha256']),'pixel drift '+k)
 v=read('ui/voices/delta.json')
 demand(v['sameEvents'] and v['sameActions'] and v['eventCount'][0]==v['eventCount'][1]>0,'sound events')
 a=read('extra/fade/fade.json')
 demand(a['html']==sha and a['pass'] and a['assetsEqual'] and len(a['values'])==50 and {(v[0],v[1]) for v in a['values'][:42]}=={(k,n)for k in ('all','fire','aim','use','skill','reload')for n in (0,1,10,37,55,59,60)} and a['example']==[55,0,20,20,20,20],'fade')
 for k,n in [('heap/on1',60),('heap/on2',60),('heap/off1',60),('heap/off2',60),('heap/edit',90),('heap/plain',90),
             ('bounded',150),('fireheap',60),('plain',300),('edit',300)]:
  doc=read(k+'/heap.json')
  demand(doc['html']==sha and len(doc['rows'])==n,'return samples '+k)
  for i,row in enumerate(doc['rows'],1):
   h=row['home'];r=row['retained'];m=h['mixer']
   demand(row['cycle']==i and not r['outside'] and h['state']=='menu' and not h['commands'] and not h['errors'] and not h['live'],'return '+k)
   demand(not any(m[t]for t in ['queued','paths','pending','live','radio']),'battle residue '+k)
   if k=='fireheap':
    demand(row['active']['shots']>0 and row['active']['mixer']['live']>0,'no live shots '+k)
 for tag,ref in [('before',ORIGINAL),('after',GAME)]:
  for mode in ('raf','rapid'):
   for i in range(3):
    r=read(f'response/{mode}/{tag}-{i}.json')
    demand(r['html']==gamehash(ref) and r['events'] and r['frames'] and r['marks'][-1][0]=='resume1','native coverage')
  d=read('extra/'+tag+'/live.json')
  demand(d['html']==gamehash(ref) and d['frames'] and d['actions'] and d['chunks']>0,'live clip '+tag)
  demand((R/'extra'/tag/'tap.flac').read_bytes()[:4]==b'fLaC' and (R/'extra'/tag/'aligned.mp4').read_bytes()[4:8]==b'ftyp','media signature')
 for k in (23,24,25,26):demand(states[f'B7F-{k}']!='通过','external signoff unsupported')
 print('validated drives, pixels, audio, controls, return cycles, live input and media')
def regression(states):
 def status(paths):
  items=[row.split() for p in paths for row in (R/p).read_text().splitlines()]
  demand(all(len(r)==2 and r[1] in ('0','1')for r in items),'bad status')
  return len(items),sorted(k for k,rc in items if rc!='0')
 suite=['suite/status']+['suite/'+k+'/status.txt' for k in ('archive','fixes','maps','port','tactics')]
 demand(status(suite)==(57,['active4','closing','edges','local']),'original command receipts')
 demand(status(['ui/status'])==(27,['options']),'UI command receipts')
 demand(status(['extra/status'])==(28,['options']) and status(['options-recheck/status'])==(1,[]),'extra command receipts')
 x=read('options-recheck/options/options.json')
 demand(x['html']==gamehash(GAME) and x['before']==x['after']and x['saved']['landscape']==x['restored'][0]['landscape'] and x['saved']['landscape']['alpha']==.4 and 'fire' in x['saved']['landscape']['positions'],'settings transaction')
 for k in ('active','relay','gate1','gate2','gate3','gate4','gate5'):
  demand(k+' 0' in (R/'ui/status').read_text().splitlines(),'alternate input '+k)
 for path,count,key in [('doors',48,'cases'),('hearing',12,'cases'),('radio/radio',12,'rows'),('paths/runs',9,'runs')]:
  d=read('ui/'+path+'.json')
  demand(d['html']==gamehash(GAME) and len(d[key])==count,'UI coverage '+path)
 for tag in ['before','after']:
  w=read('extra/'+tag+'-warning/events.json')
  demand(len(w['checks'])==6 and all(w['checks'].values()) and len(w['rows'])==28 and all(r['mute']for r in w['rows']),'warning input')
 demand('ERR_BLOCKED_BY_ADMINISTRATOR' in (R/'package/local.txt').read_text(),'local error receipt')
 demand('PASS 15 weapons x 2 configurations x 2 reload types x 401 samples' in (R/'suite/archive/log/compare.txt').read_text(),'classic reload')
 sounds=rows(R/'suite/guns.csv')[1:]
 demand(len({s[1] for s in sounds})==15 and {s[0] for s in sounds}=={'player','friend','enemy'},'audio cases')
 peaks=rows(R/'suite/levels.csv')[1:]
 demand({r[0] for r in peaks}=={'default','max','mono','live'} and all(float(r[2])<=-1 and 0<=float(r[6])<10**(-70/20) for r in peaks),'output limit')
 dist={r[0]:float(r[4])for r in rows(R/'suite/distance.csv')[1:] if float(r[1])==30}
 demand(len(dist)==4 and min(dist.values())>=6 and abs(read('balance.json')[-1]['swapDelta'])<=3,'distance and balance')
 demand(len(rows(R/'suite/blind/listening.csv'))==55,'blank test form')
 for line in (R/'analysis/media.txt').read_text().splitlines():
  if line.startswith(('aligned.mp4 ','tap.flac ','warning.mp4 ')):
   name,h,*_=line.split()
   demand(any(digest(q.read_bytes())==h for q in (R/'extra').glob('*/'+name)),'media sha '+name)
 demand('PASS three continuous clips' in (R/'analysis/media.txt').read_text(),'decode verification')
 with tempfile.TemporaryDirectory()as tmp:
  t=Path(tmp)
  for name,folder in [('timing7f',R/'extra'),('extract7f',R)]:
   subprocess.run([sys.executable,'tests/'+name+'.py',str(folder),str(t/name)],check=True)
   for f in (t/name).glob('*.csv'):
    demand(rows(f)==rows(R/'analysis'/f.name),'derived data drift '+f.name)
 for f in rows(R/'analysis/interactive.csv')[1:]:
  demand(all(float(x)>0 for x in f[2:-1]) and f[-1]==gamehash(GAME if 'after' in f[1]else ORIGINAL),'traced response')
 demand(any(r[-1]=='True'for r in rows(R/'analysis/paired.csv')[1:]) and all(states[k]=='失败'for k in ['B7-64','B7R-22','B7F-22']),'native regression hidden')
 demand(all(states[k]=='待补验' for k in ('B7F-13','B7F-20','B7F-23','B7F-24','B7F-25','B7F-26')),'unsupported external or long-term result')
 print('verified old failures, equivalent inputs, audio limits, timed trace and metrics, acknowledged gaps')

def main():
 p=argparse.ArgumentParser(description=__doc__)
 p.add_argument('--negative',action='store_true')
 args=p.parse_args()
 demand(__debug__,'enable Python assertions')
 if args.negative:return negative()
 tracked=files()
 print('candidate',GAME,gamehash(GAME),'report checkout',git('rev-parse','HEAD').decode().strip())
 demand(digest(HTML.read_bytes())==gamehash(GAME),'HTML digest')
 git('diff','--exit-code',GAME,'--','src','assets','build.py','dist')
 with zipfile.ZipFile('dist/Skybreak.zip')as archive:
  demand(archive.namelist()==['Skybreak.html'] and archive.read('Skybreak.html')==HTML.read_bytes(),'offline archive')
 states=bindings(tracked)
 print('sheets',len(states),dict(Counter(states.values())))
 fail=budget(states)
 history();radar();touch();content(states);regression(states)
 links(tracked)
 inventory={k for k in tracked if k.startswith(str(R)+'/') and not k.startswith(str(R)+'/audit/') and k!=str(R/'SHA256SUMS')}
 listed=set()
 for line in (R/'SHA256SUMS').read_text().splitlines():
  sha,k=line.split('  ',1);f=R/k
  if k=='before/compare.txt':
   demand(f.as_posix() in tracked and f.read_bytes()==b'' and 'compare 0' in (R/'before/status').read_text(),'empty cmp output control')
  else:filecheck(f,tracked)
  demand(f.as_posix() not in listed and digest(f.read_bytes())==sha,'artifact checksum '+k)
  listed.add(f.as_posix())
 demand(listed==inventory,'artifact inventory differs '+str(list(inventory^listed)[:5]))
 git('diff','--exit-code','HEAD','--',str(R),'tests')
 print('metadata PASS',len(listed),'bound files, historical originals preserved')
 print('release assessment', 'OPEN' if fail or any(v!='通过'for v in states.values()) else 'no open items')
if __name__=='__main__':
 try:main()
 except (ValueError,KeyError,TypeError,IndexError,AssertionError,subprocess.CalledProcessError,OSError)as e:
  sys.exit(print('INVALID:',e,file=sys.stderr) or 2)
