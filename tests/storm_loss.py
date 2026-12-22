"""Resume only missing driver cases after a recorded tab crash."""
from pathlib import Path
import sys,json,hashlib
initial=json.loads(Path('docs/reports/afterstorm/restore/result.json').read_bytes())
assert initial['sha256']==hashlib.sha256(Path(sys.argv[2]).read_bytes()).hexdigest()
missing=[c['quality'] for c in initial['cases'] if 'error' in c and ('Target crashed' in c['error'] or 'Timeout' in c['error'])]
assert missing
source=Path('tests/storm_context.py').read_text()
s='  w,h=size'
assert source.count(s)==1
exec(compile(source.replace(s,'  if quality not in missing:continue\n'+s),'tests/storm_context.py','exec'))
