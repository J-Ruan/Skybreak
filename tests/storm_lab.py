"""Build an isolated renderer in a fresh directory. Source patches only.
No changes to the scored worktree, no edits to a built ZIP or HTML.
"""
import sys,hashlib,subprocess,shutil,difflib
from pathlib import Path as P
import json
dest=P(sys.argv[1]).resolve()
spec=sys.argv[2:]
R=P('docs/reports/afterstorm')
pin='32820bd31eccc39fd6a4dd654d34a6e83dbf68fa'
subprocess.run(['git','diff','--exit-code',pin,'--','src','assets','build.py','dist'],check=True)
def digest(p):return hashlib.sha256(p.read_bytes()).hexdigest()
dest.mkdir(parents=True)
for f in ('src','assets'):shutil.copytree(f,dest/f)
shutil.copy2('build.py',dest)
for name in spec:
 patch=(R/name).resolve()
 assert patch.is_relative_to(R.resolve()) and patch.suffix=='.patch'
 subprocess.run(['git','apply','--whitespace=error',str(patch)],check=True,cwd=dest)
subprocess.run([sys.executable,'-B','build.py'],cwd=dest,check=True)
files=sorted((dest/'dist').glob('Skybreak.*'))
assert len(files)==2
result=dict(pin=pin,reference=digest(P('dist/Skybreak.html')),components=spec)
result['artefacts']={p.name:digest(p) for p in files}
print(json.dumps(result,indent=1))
(dest/'lab.json').write_text(json.dumps(result,indent=1))
