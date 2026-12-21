"""Check committed candidate and anonymous evidence. Never replace a verdict with a rerun.
Run from a clean checkout. Fault fixtures are temporary, not participant data.
"""
import argparse,csv,json,re,subprocess,sys,tempfile,zipfile,shutil,importlib.util
from collections import Counter
from pathlib import Path
from functools import lru_cache
from urllib.parse import urlsplit,unquote
from recount7f import demand,digest,measure
R=Path('docs/reports/player-experience')
D=Path('docs/handoff/player-experience')
G='2ce317c6350e26aac1a32d943ebfeeae138b5e6a'
H=Path('dist/Skybreak.html')
Z=Path('dist/Skybreak.zip')
sets=(('beta-7','B7',74,6),('beta-7-revision','B7R',28,7),('beta-7-final','B7F',32,7),('player-experience','UX',44,7))
def git(*args):return subprocess.check_output(['git',*args])
@lru_cache(None)
def version(commit):
 demand(re.fullmatch('[a-f0-9]{40}',commit),'invalid commit')
 git('merge-base','--is-ancestor',commit,'HEAD')
 return digest(git('show',commit+':'+str(H)))
def read(f):
 with f.open(encoding='utf-8-sig',newline='') as src:return list(csv.reader(src,strict=True))
def write(f,rows):
 with f.open('w',encoding='utf-8-sig',newline='') as out:csv.writer(out,lineterminator='\n').writerows(rows)
def require_file(name,allfiles):
 f=(R/name).resolve()
 demand(f.is_relative_to(R.resolve()),'external file '+name)
 rel=f.relative_to(Path.cwd()).as_posix()
 demand(rel in allfiles and not (R/name).is_symlink() and f.is_file() and f.stat().st_size,'missing evidence '+name)
def binding(key,row,allfiles):
 status,result,device,rev,sha,paths,nextstep=row[-7:]
 demand(status in ['通过','失败','待补验'] and result.strip() and device.strip() and paths.strip(),'bad row '+key)
 demand(status=='通过' or nextstep.strip() not in ('','-','—'),'missing follow-up '+key)
 demand(version(rev)==sha,'false hash '+key)
 if (key.startswith('UX-') and int(key[-2:])>=4) or (key.startswith('B7F-') and int(key[-2:])>=3):
  demand(rev==G,'stale candidate '+key)
 for name in paths.split('；'):require_file(name,allfiles)
 return status
def tables(tracked):
 status={}
 for folder,prefix,size,n in sets:
  source=read(D.parent/folder/'checklist.csv')
  current=read(R/(prefix+'.csv'))
  demand(len(current)==len(source)==size+1 and current[0]==source[0][:n]+'状态 结果或缺口 设备及环境 游戏提交 HTML_SHA256 证据路径 未完项责任及复验'.split(),'schema '+prefix)
  for i,(want,row) in enumerate(zip(source[1:],current[1:]),1):
   key=f'{prefix}-{i:02}'
   demand(len(row)==n+7 and row[0]==key and row[:n]==want[:n],'changed requirement '+key)
   status[key]=binding(key,row,tracked)
  print(prefix,dict(Counter(v for k,v in status.items() if k.startswith(prefix+'-'))))
 return status
def links(tracked):
 count=0
 for f in R.rglob('*.md'):
  for loc in re.findall(r'\]\(([^\s)]+)',f.read_text()):
   u=urlsplit(loc)
   if u.scheme or not u.path:continue
   dest=(f.parent/unquote(u.path)).resolve()
   demand(dest.is_relative_to(Path.cwd()),'outside checkout '+loc)
   p=str(dest.relative_to(Path.cwd()))
   demand(p in tracked and dest.is_file() or dest.is_dir() and any(q.startswith(p+'/')for q in tracked),'lost link '+loc)
   count+=1
 print(count,'local links')
def people(f):
 spec=importlib.util.spec_from_file_location('gate',D/'gate.py')
 mod=importlib.util.module_from_spec(spec);spec.loader.exec_module(mod)
 return mod.usability(f)
def verdicts(status,data):
 for k in ['UX-36','B7F-17']:
  demand(not data['failed'] or status[k]=='失败','false pass '+k)
 if people(R/'blind.csv'):
  for k in ['UX-33','UX-34']:
   demand(status[k]!='通过','unsigned blind claim '+k)
 for k in ('UX-40','UX-41'):
  demand(status[k]!='通过','unsupported external claim '+k)
def check_assets(data):
 demand(len(data['pairs'])*2==data['series'] and data['series']>=228,'missing measurements')
 for p in data['pairs']:
  for side in ['before','after']:
   v=p[side]
   if v.get('audible') and v.get('sound'):
    demand(v['sound']['peak']>0,'no active audio '+p['scene'])
  if p['diffAt']:print('trajectory',p['group'],p['scene'],p['index'],p['diffAt'][0])
def check_routes(status):
 def get(path):return json.loads((R/path).read_bytes())
 entries=0
 for size in ['320x568','360x800','390x844','568x320','844x390','768x1024','1280x720','1366x768','1920x1080']:
  p=R/'more'/size/'runs.json'
  if not p.is_file():
   demand(status['UX-30']!='通过','missing route '+size);continue
  d=get(p.relative_to(R))
  demand(d['html']==version(G) and d['size']==list(map(int,size.split('x'))),'wrong route version or size')
  if len(d['runs'])!=9:demand(status['UX-30']!='通过','partial route '+size)
  for q in d['runs']:
   demand(q['events'] and not any(q['home']) and all(e[-1] for e in q['events']),'input cleanup '+size)
   before,after=q['before'],q['after']
   if q['trial']:demand(before==after,'practice changed assets')
   else:demand(len(after['reports'])==1+len(before['reports']),'bad receipt')
   entries+=1
 print('trusted-input routes',entries)
 if status['UX-30']=='通过':demand(entries==81,'incomplete routes')
 if status['UX-15']=='通过':
  z=get('more/risk/ledger.json');d={r[0]:r[1]for r in z['rows'] if len(r)==2}
  demand(z['sha']==version(G) and d['deployed']['flight']['stake']==714 and d['deployed']['flight']['fee']==0,'wrong transaction')
  demand(d['bought']['balance']==d['reload']['balance'] and not d['reload']['ids'],'failed persistence')
def reject(name,fn,reason):
 try:fn()
 except ValueError as e:
  demand(reason in str(e),'wrong failure '+str(e));print('rejected',name,str(e)[:115]);return
 raise RuntimeError('false acceptance '+name)
def negatives(tracked,status,data):
 with tempfile.TemporaryDirectory() as tmp:
  isolated=Path(tmp)
  row=read(R/'UX.csv')[15]
  fake=row.copy();fake[-3]='0'*64
  reject('hash',lambda:binding(fake[0],fake,tracked),'false hash')
  fake=row.copy();fake[-2]='__absent__.json'
  reject('missing file',lambda:binding(fake[0],fake,tracked),'missing evidence')
  false=dict(status);false['UX-36' if data['failed'] else 'UX-33']='通过'
  reject('false green',lambda:verdicts(false,data),'false pass' if data['failed'] else 'unsigned blind')
  src=R/'matrix/cost';dst=isolated/'matrix/cost'
  shutil.copytree(src,dst)
  shutil.copyfile(R/'final.csv',isolated/'final.csv')
  confirm=dst/'debt-check'
  confirm.rename(isolated/'missing')
  reject('confirmation',lambda:measure(isolated),'missing confirmation')
  (isolated/'missing').rename(confirm)
  a,b=[dst/'debt'/('opening-'+str(i)+'.json')for i in [0,2]]
  shutil.copyfile(a,b)
  reject('duplicate series',lambda:measure(isolated),'reused frame series')
  temp=isolated/'fixture-only.csv'
  header=read(D/'blind.csv')[0]
  write(temp,[header])
  demand(people(temp)==1,'accepted empty survey');print('rejected empty survey')
  # Boundary fixtures are discarded. No simulated answers enter the real survey.
  modes=['黑潮撤离','团队竞技','经典五波','团队竞技','黑潮撤离']
  rows=[[f'fixture-{i}',version(G),'fixture',mode,mode,'5000']+['fixture','通过']*3 for i,mode in enumerate(modes)]
  rows[0][4]='其他';write(temp,[header]+rows);demand(people(temp)==0,'80% boundary')
  rows[1][4]='其他';write(temp,[header]+rows);demand(people(temp)==1,'accepted 60%');print('rejected misclicks')
def main():
 if not __debug__:raise RuntimeError('disable -O')
 a=argparse.ArgumentParser();a.add_argument('--negative',action='store_true')
 args=a.parse_args()
 git('diff','--exit-code','HEAD','--',str(R),'tests','src','assets','dist','build.py')
 git('diff','--exit-code',G,'HEAD','--','src','assets','dist','build.py')
 git('diff','--exit-code','6b98ca0','HEAD','--','docs/reports/beta-7-final')
 tracked=set(git('ls-tree','-rz','--name-only','HEAD').decode().split('\0'))
 demand(version(G)==digest(H.read_bytes()) and git('show',G+':'+str(Z))==Z.read_bytes(),'release mismatch')
 with zipfile.ZipFile(Z)as z:demand(z.namelist()==['Skybreak.html'] and z.read('Skybreak.html')==H.read_bytes(),'archive')
 status=tables(tracked);demand(len(status)==178,'count')
 links(tracked)
 data=measure(R)
 verdicts(status,data);check_assets(data);check_routes(status)
 if args.negative:negatives(tracked,status,data)
 print('Consistency only. Not acceptance.',len(status),dict(Counter(status.values())),len(data['groups']),data['failed'])
if __name__=='__main__':main()
