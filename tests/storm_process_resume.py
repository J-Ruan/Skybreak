"""Keep the successful off trace. Same browser/process options as the
interrupted 3x3 diagnostic. Keep each subsequent complete sample in place."""
from pathlib import Path
import hashlib,sys,json
game=Path('dist/Skybreak.html')
out=Path(sys.argv[1])
digest=hashlib.sha256(game.read_bytes()).hexdigest()
assert digest=='dc87473d5cf92d5306682e7f6fc9800aac515f6547d62a14d2983afdee57c3e0'
source=Path('tests/experience_process.py').read_text()
source=source.replace('3b050e2ac7943080c95b651c17612f3a9b168f2b551603e7144ca445d0096daf',digest)
before="""  d=run(game,scene,level=='live')
  (out/(scene+'-'+level+'.json')).write_text(json.dumps(d))"""
after="""  path=out/(scene+'-'+level+'.json')
  if path.is_file():
   d=json.loads(path.read_bytes());print('reuse',path)
  else:
   d=run(game,scene,level=='live')
   path.write_text(json.dumps(d))"""
assert source.count(before)==source.count('out.mkdir(parents=True)')==1
exec(compile(source.replace(before,after).replace('out.mkdir(parents=True)','assert out.is_dir()'), 'tests/experience_process.py','exec'))
