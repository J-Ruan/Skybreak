"""Recover derived tables from the same measurements. Preserve incomplete originals.
Use the separately scheduled UI capture for output6 when the suite browser crashed.
"""
from pathlib import Path
import hashlib,json,sys
R=Path("docs/reports/afterstorm")
out=R/'repair'/'audio'
out.mkdir(parents=True)
source=Path('tests/report6.py').read_text()
assert source.count("root/(key+'.json')")==1
source=source.replace("root/(key+'.json')","(sources[key.split('/')[0]])/(key+'.json')")
sources={name:R/'suite' for name in ('salvo','lifetime','output','space6')}
def success(key,file):
 return key+' 0' in file.read_text().splitlines()
if not success('output',R/'suite/status'):
 arm='ui' if success('output',R/'ui/status') else 'repair'
 if not success('output',R/arm/'status'):arm='repair/recover'
 assert success('output',R/arm/'status')
 sources['output']=R/arm
if not success('lifetime',R/'suite/status'):
 assert success('lifetime',R/'repair/status')
 sources['lifetime']=R/'repair'
for k,v in sources.items():print(k,v)
assert not list(out.glob('*.csv'))
sys.argv[1:]=[str(out),'dist/Skybreak.html']
exec(compile(source,'tests/report6.py','exec'))
for f in sorted(out.glob('*.csv')):
 old=R/'suite'/f.name
 if old.exists():assert f.read_bytes()==old.read_bytes()
 print(f.name,hashlib.sha256(f.read_bytes()).hexdigest())
