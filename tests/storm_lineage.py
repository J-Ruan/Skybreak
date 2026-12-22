"""Verify inherited calibration evidence in place and the handoff merge tree."""
from pathlib import Path
from subprocess import check_output as command
from hashlib import sha256
import os
def git(*args):return command(['git',*args])
def digest(b):return sha256(b).hexdigest()
def get(commit,path):return git('show',commit+':'+str(path))
base='197d790b6ee67ea5afeda2ba804a344058275cdb'
merge='3a66d2f38ecacaa0a92fb7f5d2152ae832277fd1'
source='11b3e82dbaeb763d2fe33b6a2c5fcf59daaf521f'
pin='32820bd31eccc39fd6a4dd654d34a6e83dbf68fa'
for r in (source,base,merge,'fc0a9898','b912ef1b',pin):
 ref=git('rev-parse',r).decode().strip()
 git('merge-base','--is-ancestor',ref,'HEAD')
 print(ref,*[digest(get(ref,'dist/Skybreak.'+e))for e in ('html','zip')])
for r in (base,merge):
 git('diff','--exit-code',source,r,'--','src','assets','dist','build.py')
 print('game tree identical to',source,r)
print('Historical results only, verified against preserved git objects. Not new measurements.')
for p in sorted(Path('docs/reports/player-experience-revision/before/lineage').glob('*/index.txt')):
 lines=get(base,p).decode().splitlines()
 assert get(base,p)==p.read_bytes()
 hist,folder=lines[0].split()[-2:]
 revision,sha=lines[1].split()
 assert digest(get(revision,'dist/Skybreak.html'))==sha
 print(lines[0],lines[1])
 for line in lines[2:]:
  h,relative,name=line.split()
  file=p.parent/name
  assert digest(get(hist,folder+'/'+relative))==digest(file.read_bytes())==h
  print(h,str(file))
