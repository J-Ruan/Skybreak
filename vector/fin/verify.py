"""Offline Playwright suites. Run from a full Git checkout."""
import argparse,os,re,sys,subprocess,tempfile
from pathlib import Path
from hashlib import sha256
from zipfile import ZipFile
from concurrent.futures import ThreadPoolExecutor
root=Path(__file__).resolve().parents[1]
old='fronts runs profile7 port extraction hangar voyage cycles7 portraits team game cast gear ui7 resilience story7 account review7 operators faults icons assets passives restore touch missions7 range progress7 contracts modes honors7 seeds continuity7 balance audit loot hold bay'.split()
new='review8 entry8 climate8 drive8 damage8 vehicle8 journey8 forecast8 transfer8 cycles8 perf8'.split()
extra='descent9 file9 account9 lines9 tyres9 rounds9 mist9 save9 places9 field9 cycles9 mobile9 perf9 surfaces9 end9 routes9'.split()
beta=["residency_b1","matrix_b1","compat_b1","render_b1","perf_b1"]
added=['floor_b15','reflection_b15','scenery_b15','climate_b15','upgrade_b15','stream_b15','culling_b15','perf_b15']
perf=['perf_b1','perf_b15']
all_suites=old+new+extra+beta+added
def package():
 for line in Path('fin/SHA256SUMS').read_text().splitlines():
  expect,file=line.split()
  assert sha256(Path(file).read_bytes()).hexdigest()==expect,file
 with ZipFile('Skybreak.zip') as z:
  assert z.namelist()==['Skybreak.html'] and z.read('Skybreak.html')==Path('Skybreak.html').read_bytes()
 print('PASS HTML, ZIP and extracted bytes')
if __name__=='__main__':
 os.chdir(root)
 parser=argparse.ArgumentParser(description=__doc__)
 parser.add_argument('--package',action='store_true')
 parser.add_argument('--jobs',type=int,default=1)
 parser.add_argument('--out',type=Path)
 parser.add_argument('--capture',action='store_true')
 parser.add_argument('suites',nargs='*')
 args=parser.parse_args()
 package()
 print('HTML SHA256',sha256(Path('Skybreak.html').read_bytes()).hexdigest(),flush=True)
 if args.package:sys.exit()
 if not args.suites:
  subprocess.run(['sha256sum','-c','fin/EVIDENCE.sha256','--quiet'],check=True)
  subprocess.run([sys.executable,'fin/audit.py'],check=True)
  sys.exit()
 for ref in ['d641b72','ac77596','08654d3','10f641c','421f845','d42a7f5','88085e9']:
  subprocess.check_call(['git','cat-file','-e',ref+':vector/Skybreak.html'])
 suites=args.suites or all_suites
 if suites==['core']:suites=[k for k in all_suites if k not in perf]
 if suites==['timing']:
  sys.exit(subprocess.call([sys.executable,'-u','fin/perf.py','--high','room']))
 if suites==['legacy']:suites=old
 if suites==['new']:suites=extra
 if suites==['v8']:suites=new
 if suites==['previous']:suites=old+new
 assert len(old)==len(set(old))==38 and set(suites)<=set(all_suites)-set(perf)
 out=args.out or Path(tempfile.mkdtemp(prefix='skybreak2-'))
 out.mkdir(parents=True,exist_ok=True)
 print('Logs',out,flush=True)
 def run(name):
  cmd=[sys.executable,'-u','test_'+name+'.py']
  if args.capture and name in extra:cmd.append('--capture')
  path=out/(name+'.log')
  if path.exists():raise FileExistsError(path)
  with path.open('xb') as stream:
   data=subprocess.run(cmd,stdout=stream,stderr=subprocess.STDOUT)
  log=path.read_text(errors='replace')
  if name=='review8' and not data.returncode:
   result=subprocess.run([sys.executable,'phase8/check_review.py','/dev/stdin'],input=path.read_bytes(),capture_output=True)
   log+=result.stdout.decode()+result.stderr.decode()
   if result.returncode:log+='FAIL review'
  (out/(name+'.log')).write_text('\n'.join(v.rstrip() for v in log.splitlines()).strip()+'\n')
  status='FAIL' if data.returncode or not log.strip() or re.search(r'\b(SKIP|FAIL|Traceback|Uncaught)\b',log) else 'PASS'
  print(name,data.returncode,status,flush=True)
  return name,data.returncode,status
 with ThreadPoolExecutor(args.jobs) as pool:
  records=list(pool.map(run,[k for k in suites if k not in ('bay','perf8','perf9',*perf)]))
 for k in ('bay','perf8','perf9',*perf):
  if k in suites:records.append(run(k))
 (out/'status.tsv').write_text(''.join(f'{k}\t{code}\t{status}\n' for k,code,status in records))
 failed=[k for k,_,s in records if s!='PASS']
 if failed:sys.exit('Failed or incomplete: '+str(failed))
 package()
