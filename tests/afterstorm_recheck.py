"""Run serial measurement batches. First runs use the unchanged cost5/6 drivers.
Resume only unreturned sides. Never automatically repeat a measured failure.
Use from repository root with a scratch directory for the historic HTML files.
"""
from pathlib import Path
import csv, hashlib, json, sys, os, subprocess as sp, runpy, fcntl, datetime as dt

R=Path('docs/reports/afterstorm')
D=Path('docs/handoff/afterstorm')
G=Path('dist/Skybreak.html')
PIN='399bceb6a0d3e8e846c3ec6dc6d57ed1e57fcf21'
T=Path(sys.argv[1]).resolve()
T.mkdir(exist_ok=True,parents=True)
lock=(T/'afterstorm.lock').open('a')
fcntl.flock(lock,fcntl.LOCK_EX|fcntl.LOCK_NB)
def git(*args):return sp.check_output(['git',*args])
def sha(path):return hashlib.sha256(path.read_bytes()).hexdigest()
def utc():return dt.datetime.now(dt.timezone.utc).isoformat()
def check():
 git('diff','--exit-code',PIN,'--','src','assets','build.py','dist')
 git('diff','--exit-code','6ba30ed0','--','docs/handoff','tests/cost5.py','tests/cost6.py','tests/rig8.py','tests/revision_response.py','tests/recount7f.py')
check()
assert not sys.flags.optimize
game=sha(G)
sources={'switch':G}
for key,ref in [('debt','db843c7'),('b5','987162c'),('b6','3cde495'),('394','39487e0'),('Skybreak','2b9e511'),('px','2ce317c'),('download','11b3e82')]:
 path=T/(('b4' if key=='debt' else key)+'.html')
 body=git('show',ref+':dist/Skybreak.html')
 if not path.exists():path.write_bytes(body)
 assert path.read_bytes()==body
 sources[key]=path
M=R/'matrix'
cost=M/'cost'
M.mkdir(exist_ok=True)
hashes={key:sha(v) for key,v in sources.items()}
meta={'game':PIN,'hashes':hashes,'browser':sp.check_output(['chromium','--version']).decode().strip(),
 'cpu':'0-3','clock':'fixed 3 x 10 ms plus synchronous readback for cost5/6, native RAF for response'}
if (M/'environment.json').exists():assert json.loads((M/'environment.json').read_text())==meta
else:(M/'environment.json').write_text(json.dumps(meta,indent=1))
def run(key,*args,allowed=(0,),scope='logs'):
 check()
 if (R/'suspend.txt').exists():raise SystemExit('Suspended between batches')
 i=1
 while (R/scope/(key+'.txt')).exists():
  i+=1;key=key.split('__')[0]+'__'+str(i)
 print(utc(),key,flush=True)
 rc=sp.call(['bash','tests/storm_run.sh',key,scope,'接续版首次采集或仅接回断点',*args])
 with (R/'status').open('a') as f:print(key,rc,file=f)
 if rc not in allowed:raise RuntimeError((key,rc))
 return rc
def snapshot(title):
 # Opt-in handshake. Allow an external archivist a bounded interval to
 # save completed groups before the next measurement. No command execution.
 import time
 if (T/'enable-checkpoint').is_file():
  flag=T/'checkpoint-ready'
  flag.write_text(title+'\n')
  for _ in range(120):
   if not flag.exists():break
   time.sleep(1)
  else:raise SystemExit('Archive not acknowledged. Resume from the saved series.')
  check()
def frames():
 rows=list(csv.reader((D/'baseline/budget.csv').open(encoding='utf-8-sig')))[1:]
 ordered=[tuple(row[:2]) for row in rows]
 assert len(ordered)==len(set(ordered))==38
 def core(group):return group.removesuffix('-extra').removesuffix('-check')
 original=[(g,m) for g,m in ordered if core(g)==g]
 # Cover all previously failing first groups first. No overlapping jobs.
 priority=[('switch','town'),('switch','opening'),('switch','raid'),('b6-silent','range'),('b6-silent','bridge'),('b6-silent','town'),('b5-silent','defuse'),('b5-silent','range')]
 assert len(original)==27 and set(priority)<=set(original)
 todo=priority+[k for k in original if k not in priority]+[k for k in ordered if k not in original]
 secondary={(core(g),m) for g,m in ordered if g!=core(g)}
 measure=runpy.run_path('docs/handoff/beta-7-revision/budget.py')['summarize']
 for step,(group,mode) in enumerate(todo,1):
  base=core(group);ref=base.split('-')[0]
  audio=(False,True) if ref=='switch' else (True,True) if base.endswith('-on') else (None,None)
  typ='5' if audio[0] is None else '6'
  folder=cost/group
  sides=[folder/f'{mode}-{j}.json' for j in range(3)]
  complete=all(p.exists() and len(json.loads(p.read_bytes()))==2 for p in sides)
  if not complete:
   driver=['tests/storm_missing.py',typ] if any(p.exists() for p in sides) else ['tests/cost'+typ+'.py']
   run('matrix-'+group+'-'+mode,'python',*driver,sources[ref],G,folder,'--confirm',*(['--switch'] if ref=='switch' else []),mode)
  p,q,diff=measure(folder,mode,hashes[ref],game,audio)
  print(group,mode,round(p,3),round(q,3),diff,flush=True)
  if (p>5 or q>10) and group==base and (base,mode) not in secondary:todo.append((group+'-extra',mode))
  if not complete:
   with (M/'completed.tsv').open('a') as f:print(utc(),group,mode,p,q,diff,*(sha(x) for x in sides),sep='\t',file=f)
   if step%6==0:snapshot(f'战斗前 {step} 组')
 proc=sp.run(['python','docs/handoff/beta-7-final/budget38.py',cost,G],stdout=sp.PIPE)
 assert proc.returncode in (0,1)
 if (R/'final.csv').exists():assert (R/'final.csv').read_bytes()==proc.stdout
 else:(R/'final.csv').write_bytes(proc.stdout)
 run('gate-budget','python',D/'gate.py','budget',allowed=(0,1))
 snapshot('战斗完整批次')
def response():
 for ref in ['px','394','Skybreak']:
  for speed in ['rapid','raf']:
   out=R/'native'/ref/'response'/speed
   if all((out/f'{side}-{i}.json').is_file() for i in range(3) for side in ['before','after']):continue
   run('native-'+ref+'-'+speed,'python','tests/revision_response.py',out,sources[ref],G,*(['--rapid'] if speed=='rapid' else []))
  snapshot(f'{ref} 原生操作')
 run('gate-response','python',D/'gate.py','response',allowed=(0,1))
 snapshot('原生响应复算')
def media():
 for size in ['844x390','568x320','320x568','1920x1080','inspect']:
  # reuse the immutable before films and adapt the original packaging,
  # keeping its HTML, input provenance and audio assertions unmodified.
  driver=Path('tests/storm_media.sh').read_text()
  assert driver.count('modes="before after"')==1
  sp.run(['bash','-c',driver.replace('modes="before after"','modes=after'),'_',str(T),size],check=True)
def paths():
 for size in '320x568 360x800 390x844 568x320 844x390 768x1024 1280x720 1366x768 1920x1080 mouse keyboard'.split():
  touch='x' in size
  out=R/'paths'/size if touch else R/size
  if (out/'runs.json').exists():
   assert any(line==size+' 0' for line in (R/'status').read_text().splitlines());continue
  run(size,'python','tests/experience_paths.py',out,size if touch else '1366x768','touch' if touch else size,G)
def longplay():
 for name,cmd in [('heap',['bash','tests/replay7r.sh',T,R/'heap','heap']),
   ('bounded',['python','tests/bounded7r.py',R/'bounded','on',G,'edit']),('fireheap',['python','tests/fireheap7r.py',R/'fireheap','on',G])]+[
   (k,['python','tests/revision_endurance.py',R/k,'on',G,k,'360']) for k in ['plain','edit']]:
  if name+' 0' in (R/'status').read_text().splitlines():continue
  assert not (R/name).exists()
  run(name,*cmd)
for job in sys.argv[2:]:
 {'frames':frames,'response':response,'media':media,'paths':paths,'longplay':longplay}[job]()
