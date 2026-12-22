"""Run missing sides only, with the original offsets and trace7 counters.
The broken first attempt is kept separate. Never score these timings."""
from pathlib import Path
import json,hashlib,sys
reference=Path('docs/reports/afterstorm/more/breakdown/opening-0.json')
def prior():
    d=json.loads(reference.read_bytes())
    assert set(d)=={'before'}
    assert d['before']['html']==hashlib.sha256(Path('dist/Skybreak.html').read_bytes()).hexdigest()
    assert len(d['before']['rows'])==150
    return d
prior()
body=Path('tests/inspect7r.py').read_text().rsplit('exec(compile(src,',1)[0]
exec(compile(body,'tests/inspect7r.py','exec'))
def patch(a,b):
    global src
    assert src.count(a)==1
    src=src.replace(a,b)
patch("  pair={}", "  pair=prior() if mode=='opening' else {}")
patch("   print(mode,i,k,flush=True);pair[k]=run", "   if k in pair:continue\n   print(mode,i,k,flush=True);pair[k]=run")
if not globals().get('dry'):
    exec(compile(src,'tests/cost5.py','exec'))
