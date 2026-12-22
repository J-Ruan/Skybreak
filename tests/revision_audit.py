"""Check committed candidate and anonymous evidence. Never replace a verdict with a rerun.
Run from a clean checkout. Fault fixtures are temporary, not participant data.
"""
import argparse,csv,json,re,subprocess,sys,tempfile,zipfile,shutil,importlib.util
from collections import Counter
from pathlib import Path
from functools import lru_cache
from urllib.parse import urlsplit,unquote
from recount7f import demand,digest,measure
R=Path('docs/reports/player-experience-revision')
D=Path('docs/handoff/player-experience')
PX='2ce317c6350e26aac1a32d943ebfeeae138b5e6a'
G='11b3e82dbaeb763d2fe33b6a2c5fcf59daaf521f'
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
 if rev==G and any(name.startswith(('before/','diagnostic/','first-build/')) for name in paths.split('；')):
  demand(any(not name.startswith(('before/','diagnostic/','first-build/')) for name in paths.split('；')),'historical evidence only '+key)
 for name in paths.split('；'):require_file(name,allfiles)
 return status
def exact_row(key,row,want,n,tracked):
 demand(len(row)==n+7 and row[0]==key and row[:n]==want[:n],'changed requirement '+key)
 return binding(key,row,tracked)
def tables(tracked):
 status={}
 for folder,prefix,size,n in sets:
  source=read(D.parent/folder/'checklist.csv')
  current=read(R/(prefix+'.csv'))
  demand(len(current)==len(source)==size+1 and current[0]==source[0][:n]+'状态 结果或缺口 设备及环境 游戏提交 HTML_SHA256 证据路径 未完项责任及复验'.split(),'schema '+prefix)
  for i,(want,row) in enumerate(zip(source[1:],current[1:]),1):
   key=f'{prefix}-{i:02}'
   status[key]=exact_row(key,row,want,n,tracked)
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
  p=R/('mouse' if size=='1366x768' else ('more/' if size in ('1280x720','1920x1080') else 'paths/')+size)/'runs.json'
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
  z=get('risk/ledger.json');d={r[0]:r[1]for r in z['rows'] if len(r)==2}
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
  wrong=row.copy()
  wrong[-4],wrong[-3]=wrong[-3],wrong[-4]
  reject('swapped columns',lambda:exact_row(row[0],wrong,read(D/'checklist.csv')[15],7,tracked),'invalid commit')
  wrong=row.copy()
  wrong[-4]='2b9e511e79ecdfb41669bf12a12dba7f8c433ed6'
  wrong[-3]=version(wrong[-4])
  reject('old build',lambda:binding(row[0],wrong,tracked),'stale candidate')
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
  batch=read(isolated/'final.csv')
  item=batch[1]
  item[-1]='通过' if item[-1]=='失败' else '失败'
  write(isolated/'final.csv',batch)
  reject('false group score',lambda:measure(isolated),'false verdict')
  shutil.copyfile(R/'final.csv',isolated/'final.csv')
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
def check_samples(status):
 def j(path):return json.loads((R/path).read_bytes())
 sha=version(G);orig=version('2b9e511e79ecdfb41669bf12a12dba7f8c433ed6')
 for mode in ('raid','classic','team'):
  d=j('first/'+mode+'.json')
  demand(d['sha']==sha and d['initial']==['raid',10000,0,0] and d['mode']==mode and d['steps']==2 and not d['errors'],'bad fresh profile')
  demand(d['combat'][0]==mode and d['combat'][1]>0 and d['combat'][4]==10000 and all(e[-1]for e in d['events']),'missing player shot')
 for key in ('slot','mass','stacks','fee'):
  z=j('bounds/'+key+'/purchases.json')
  account={label:q for label,q,_ in z['cases'][key]}
  demand(z['sha']==sha and account['purchased']==account['refused']==account['corrected']==account['cancelled'],'charge before launch '+key)
  if key=='mass':demand(account['still-heavy']==account['refused'],'insufficient correction')
 for rev,tag in [(version(PX),'before'),(sha,'after')]:
  d=j(f'control/warnings/{tag}/events.json')
  demand(d['html']==rev and len(d['checks'])==6 and all(d['checks'].values()) and len(d['rows'])==28 and all(q['mute']for q in d['rows']),'warning conflict')
 d=j('more/windows/points.json')
 demand(d['html']==sha and len(set((x,y)for x,y,*_ in d['rows']))==19 and not d['issues'],'layout coverage')
 for w,h,k,elements in d['rows']:
  demand(elements and all(z[-1] and all(z[-2])and min(z[3:5])>=(44 if z[0] in ('warmup','start','mode-raid','mode-classic','mode-team')else 32) for z in elements),'layout coordinates '+str((w,h,k)))
 d=j('ui/drive/matrix.json')
 demand(d['html']==sha and len(d['views'])==18 and d['exit']==[False,'walk',0],'driver')
 demand(sum(sum(sum(b['hits'])for b in a['buttons'])for a in d['views'])==900 and not any(a['errors']for a in d['views']),'driver targets')
 d=j('ui/pixels/pixels.json')
 demand(d['before']['html']==orig and d['after']['html']==sha and len(d['after']['views'])==19,'views')
 for k,v in d['after']['views'].items():
  demand(not v['changedPixels'] and all(v[prop]==d['before']['views'][k][prop] for prop in ['w','h','eye','rotation','quality','sha256']),'pixel drift '+k)
 v=j('ui/voices/delta.json')
 demand(v['sameEvents'] and v['sameActions'] and v['eventCount'][0]==v['eventCount'][1]>0,'sound events')
 guns=read(R/'suite/guns.csv')[1:]
 demand(len({s[1]for s in guns})==15 and {s[0]for s in guns}=={'player','friend','enemy'},'audio sources')
 peaks=read(R/'suite/levels.csv')[1:]
 demand({r[0]for r in peaks}=={'default','max','mono','live'} and all(float(r[2])<=-1 and 0<=float(r[6])<10**(-70/20) for r in peaks),'mix threshold')
 dist={r[0]:float(r[4])for r in read(R/'suite/distance.csv')[1:]if float(r[1])==30}
 demand(len(dist)==4 and min(dist.values())>=6 and abs(j('balance.json')[-1]['swapDelta'])<=3,'distance or simultaneous fire')
 demand(len(read(R/'suite/blind/listening.csv'))==55,'blank test form')
 for k,n in [('heap/on1',60),('heap/on2',60),('heap/off1',60),('heap/off2',60),('heap/edit',90),('heap/plain',90),
             ('bounded',150),('fireheap',60),('plain',300),('edit',300),('extended-plain',360),('extended-edit',360)]:
  doc=j(k+'/heap.json')
  demand(doc['html']==sha and len(doc['rows'])==n,'return samples '+k)
  for i,row in enumerate(doc['rows'],1):
   h=row['home'];r=row['retained'];m=h['mixer']
   demand(row['cycle']==i and not r['outside'] and h['state']=='menu' and not h['commands'] and not h['errors'] and not h['live'],'return '+k)
   demand(not any(m[t]for t in ['queued','paths','pending','live','radio']),'battle residue '+k)
   if k=='fireheap':demand(row['active']['shots']>0 and row['active']['mixer']['live']>0,'no live shots')
 d=j('more/gallery/rounds.json')
 demand(d['html']==sha and len(d['rounds'])==60 and all(not any(x[k]for k in ('held','open','game','errors'))for x in d['rounds']),'hub')
 for v,b in [('394',version('39487e0da6eaf412411429d23108229edbfbeebf')),('Skybreak',orig),('px',version(PX))]:
  for tag,ref in [('before',b),('after',sha)]:
   for speed in ('raf','rapid'):
    for i in range(3):
     r=j(f'native/{v}/response/{speed}/{tag}-{i}.json')
     demand(r['html']==ref and r['events'] and r['frames'] and r['marks'][-1][0]=='home','native coverage')
     for act in ('start','launchRaid','abandonRun'):
      demand(sum(tuple(e[:2])==('click',act)for e in r['events'])==1,'repeat '+act)
  if any(r[-1]=='True'for r in read(R/f'native/{v}/table/paired.csv')[1:]):
   demand(status['UX-38']=='失败','response regression')
 clips=read(R/'media.csv')[1:]
 demand(len(clips)==len({v[0]for v in clips})==8,'film count')
 for row in clips:
  k,h,rev=row[:3]
  demand(rev==(version(PX) if k.startswith('before')else sha) and digest((R/'film'/(k+'.mp4')).read_bytes())==h and int(row[8])>0 and int(row[9])>0,'clip '+k)
 print('source, first inputs, ledger boundaries, warnings, 19 layouts, 900 driver points, 19 pixel pairs, audio, exits, native interactions and clips checked')

def revision_ui():
 spec=importlib.util.spec_from_file_location('revision_gate',D.parent/'player-experience-revision/gate.py')
 gate=importlib.util.module_from_spec(spec);spec.loader.exec_module(gate)
 return gate.ui
def probe_issues(raw):
 demand(revision_ui()(raw,version(G))==0,'misdirected input or duplicate price')
def row_keys(rows):
 demand([r[0] for r in rows]==[f'UX-{i:02}' for i in range(1,45)],'missing or duplicate UX task')
def extra_negatives(status,tracked):
 probe=json.loads((R/'probe/probe.json').read_bytes())
 from copy import deepcopy
 misclick=deepcopy(probe);misclick['taps'][0][4][0][0]='turn'
 reject('turn instead of workshop',lambda:probe_issues(misclick),'misdirected')
 price=deepcopy(probe);price['items'][0][1]+=' · 估值 584'
 reject('duplicate heavy ammo price',lambda:probe_issues(price),'duplicate price')
 fake=dict(status,**{'UX-40':'通过'})
 reject('emulator labeled physical',lambda:verdicts(fake,{'failed':[]}), 'unsupported external claim')
 short=read(R/'UX.csv')[1:]
 reject('lost line',lambda:row_keys(short[:-1]),'missing or duplicate')
 stale=short[29].copy();stale[-2]='diagnostic/edges/edges.json'
 reject('same revision, prior evidence',lambda:binding(stale[0],stale,tracked),'historical evidence only')
 rolled=deepcopy(probe)
 rolled['html']=version('2ce317c6350e26aac1a32d943ebfeeae138b5e6a')
 reject('earlier probe',lambda:probe_issues(rolled),'probe version')
def extra_checks(status):
 for table, n in [('focus',39),('checklist',178)]:
  template=read(D.parent/'player-experience-revision'/(table+'.csv'))
  completed=read(R/(table+'.csv'))
  demand(len(completed)==len(template)==n+1,'bad index size '+table)
  for base,entry in zip(template[1:],completed[1:]):
   k=base[0]
   sheet=read(R/(k.split('-')[0]+'.csv'))[int(k.split('-')[1])]
   demand(entry==base+sheet[-7:]+['待负责人复测'],'bad index mapping '+k)
 print('39 focus items and 178 rows mapped without reviewer signatures')
 from revision_pixel_check import verify
 verify(R/"pixels")
 row_keys(read(R/'UX.csv')[1:])
 probe_issues(json.loads((R/'probe/probe.json').read_bytes()))
 e=json.loads((R/'edges/edges.json').read_bytes())
 demand(e['html']==version(G) and not e['errors'] and len(e['sizes'])==70 and len(e['resize'])==94,'incomplete transforms')
 for w,h,safe,rows,taps in e['sizes']:
  demand(len(taps)==5 and all(r['ok'] for r in rows),'hit regions')
  for ev,modes in taps:
   demand(modes==['mode-defuse','mode-royale'] and [i[:3]for i in ev]==[[k,'creative',True]for k in ('pointerdown','pointerup','click')],'touch dispatch')
 demand(all(not row[-1] for row in e['resize']),'broken rotation')
 demand(len(e['motion'])==28 and all([r[1]for r in seq] in ([action],['extras',action]) and all(v[2] for v in seq)for i,action,seq in e['motion']),'poses')
 for size in ['320x568','360x800','390x844','568x320','844x390','768x1024','1280x720','1366x768','1920x1080','mouse','keyboard']:
  src=R/(size if size in ['mouse','keyboard'] else 'paths/'+size)/'runs.json'
  f=json.loads(src.read_bytes())
  demand(f['html']==version(G) and len(f['runs'])==9 and all(all(e[-1]for e in run['events'])and not any(run['home']) for run in f['runs']),'input route '+size)
 a,b=[json.loads((R/'freeze/bay'/(key+'.json')).read_bytes())for key in ('old','new')]
 demand(a['html']==version('2ce317c6350e26aac1a32d943ebfeeae138b5e6a') and b['html']==version(G),'bay hashes')
 demand(len(a['rows'])==len(b['rows'])==26 and all(l[4:]==r[4:] and not l[4] for l,r in zip(a['rows'],b['rows'])) and len(set(r[-1]for r in b['rows']))==26,'bay readback')
 print('UI and accounting probe, 350 touch sequences, 94 resizes, 28 poses, 99 paths, 26 bay frames verified')

def main():
 if not __debug__:raise RuntimeError('disable -O')
 a=argparse.ArgumentParser();a.add_argument('--negative',action='store_true')
 args=a.parse_args()
 git('diff','--exit-code','HEAD','--',str(R),'tests','src','assets','dist','build.py')
 git('diff','--exit-code',G,'HEAD','--','src','assets','dist','build.py')
 git('diff','--exit-code','fc32ead','HEAD','--','docs/reports/player-experience','docs/handoff/player-experience')
 git('diff','--exit-code','6b98ca0','HEAD','--','docs/reports/beta-7-final')
 tracked=set(git('ls-tree','-rz','--name-only','HEAD').decode().split('\0'))
 demand(version(G)==digest(H.read_bytes()) and git('show',G+':'+str(Z))==Z.read_bytes(),'release mismatch')
 with zipfile.ZipFile(Z)as z:demand(z.namelist()==['Skybreak.html'] and z.read('Skybreak.html')==H.read_bytes(),'archive')
 status=tables(tracked);demand(len(status)==178,'count')
 links(tracked)
 data=measure(R)
 verdicts(status,data);check_assets(data);check_routes(status);check_samples(status)
 extra_checks(status)
 if args.negative:negatives(tracked,status,data);extra_negatives(status,tracked)
 print('Consistency only. Not acceptance.',len(status),dict(Counter(status.values())),len(data['groups']),data['failed'])
if __name__=='__main__':main()
