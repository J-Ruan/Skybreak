"""Reconcile the diagnostic trace from inspect7r. Keep these separate from the scored matrix."""
import csv
import hashlib
import json
from pathlib import Path
import sys

root=Path('docs/reports/afterstorm')
digest=hashlib.sha256(Path('dist/Skybreak.html').read_bytes()).hexdigest()
for scene in ('town','raid','bridge','opening','royale'):
    data=json.loads((root/'more/breakdown'/(scene+'-0.json')).read_bytes())
    assert set(data)=={'before','after'}
    for key,series in data.items():
        assert series['html']==digest and series['audible']==(key=='after')
        rows=series['rows']
        assert len(rows)==150 and len(series['cdp'])==16
        assert all(abs(row[0]-row[16]-row[21]['draw']-row[21]['wait'])<.001 for row in rows)
        if key=='after':
            assert rows[-1][19]>rows[30][19] and series['afterSound']['peak']>0
        if scene=='raid':
            assert max(row[20] for row in rows)>.5
    for a,b in zip(data['before']['rows'],data['after']['rows']):
        assert a[3:5]+a[8:13]+a[14:16]+[a[18]]==b[3:5]+b[8:13]+b[14:16]+[b[18]],scene
code=Path('tests/extract7f.py').read_text()
key="['iterations/cost-before','extra/breakdown']"
assert code.count(key)==1
sys.argv=['tests/extract7f.py',str(root),str(root/'diagnostic'),'diag']
exec(compile(code.replace(key,"['more/breakdown']"),'tests/extract7f.py (trace)','exec'))
with (root/'diagnostic/instrumented.csv').open(encoding='utf-8-sig') as stream:
    results=list(csv.reader(stream))
assert len(results)==11
for row in results[1:]:
    print(*row[1:16])
