"""Run from an intact Git clone. Keep the packaged files untouched when verifying."""
from pathlib import Path
from zipfile import ZipFile
from subprocess import check_call, run
from hashlib import sha256
from tempfile import mkdtemp
from sys import argv, executable
import os

root=Path(__file__).resolve().parents[1]
os.chdir(root)
base='cast portraits operators passives hangar account restore faults resilience voyage game gear icons touch port fronts assets extraction runs team contracts balance audit range hold seeds loot modes bay'.split()
extra='review7 profile7 story7 continuity7 progress7 missions7 ui7 cycles7 honors7'.split()
if __name__=='__main__':
 for line in Path('phase7/SHA256SUMS').read_text().splitlines():
  expected,name=line.split()
  assert sha256(Path(name).read_bytes()).hexdigest()==expected,name
 with ZipFile('Skybreak.zip') as z:
  assert z.namelist()==['Skybreak.html'] and z.read('Skybreak.html')==Path('Skybreak.html').read_bytes()
 print('PASS both SHA-256 and extracted bytes')
 if '--package' in argv:raise SystemExit
 for obj in ['421f845','d42a7f5']:
  check_call(['git','cat-file','-e',obj+':vector/Skybreak.html'])
 out=Path(mkdtemp(prefix='skybreak7-'))
 print('Evidence folder',out,flush=True)
 failed=[]
 for suite in (extra if '--new' in argv else base+extra):
  path=out/(suite+'.log')
  with path.open('wb') as log:
   code=run([executable,'-u','test_'+suite+'.py'],stdout=log,stderr=log).returncode
  skipped='SKIP' in path.read_text()
  print(suite,code,'incomplete' if skipped else '',flush=True)
  if code or skipped:failed.append(suite)
 if failed:raise SystemExit('Please inspect '+str(out)+' / '+', '.join(failed))
