"""Index selected, immutable predecessor failures. Not a measurement of this release."""
from pathlib import Path
import subprocess,hashlib
out=Path('docs/reports/player-experience-revision/before/lineage')
out.mkdir()
def git(*args):return subprocess.check_output(['git',*args])
def sha(b):return hashlib.sha256(b).hexdigest()
base=git('rev-parse','fc32ead').decode().strip()
for branch,game,report,files in [
 ('fc32ead','2ce317c','player-experience','before/kit.txt before/merge.txt before/gate.txt before/paired.csv final.csv README.md'),
 ('6987231','afe97e0','beta-7','baseline/priority.json baseline/ui/320-base.json baseline/ui/320-base.jpg baseline/switch.summary baseline/debt.summary'),
 ('4f31709','395748d','beta-7-revision','original/start.status original/before/result.json original/before/conflict.png original/before/classic.png'),
 ('6b98ca0','39487e0','beta-7-final','before/status before/probe.txt before/radar/rows.json before/old.csv history/README.md history/corrections.csv history/merge.txt history/budget.txt history/mapped.txt history/failure.txt')]:
 g=git('rev-parse',game).decode().strip()
 for k in [branch,g]:
  git('merge-base','--is-ancestor',k,base)
 rel=Path('docs/reports')/report
 git('diff','--exit-code',base,'HEAD','--',str(rel))
 folder=out/report;folder.mkdir()
 with (folder/'index.txt').open('w')as log:
  print('Historical evidence only',base,rel,file=log)
  print(g,sha(git('show',g+':dist/Skybreak.html')),file=log)
  for name in files.split():
   src=rel/name
   b=git('show',base+':'+str(src))
   assert b==src.read_bytes() and b
   dst=folder/name.replace('/','-')
   if name.endswith('.md'):dst=dst.with_suffix('.txt')
   print(sha(b),name,dst.name,file=log)
   dst.write_bytes(b)
 print('verified',g,folder)
