"""Reuse completed twins, split recording from the encoder subprocess.
Only run missing, previously aborted presentations on identical game bytes."""
from pathlib import Path
import sys,json,hashlib
R=Path('docs/reports/afterstorm/repair')
kind=sys.argv[1]
folder=R/'recover'/kind
def load(k):return json.loads((R/'live'/(k+'.json')).read_bytes())
def omit_indent(text,begin,end):
    i=text.index(begin)
    j=len(text) if not end else text.index(end,i)
    section=text[i:j].splitlines(True)
    assert all(not r.strip() or r.startswith(' ') for r in section)
    return text[:i]+''.join(r[1:] for r in section)+text[j:]
if kind=='live':
    ref=load('audio')['simulation']
    signature=hashlib.sha256(json.dumps(ref,sort_keys=True).encode()).hexdigest()
    for k in ['audio','mute','none']:
        result=load(k)
        assert result['digest']==signature and not result.get('delta')
    assert not (R/'live/pressure.json').exists()
    print('three retained digests',signature,flush=True)
    name='twins6'
    src=Path('tests/twins6.py').read_text()
    cmd="ref=None\nfor mode in ['audio','mute','none','pressure']:"
    assert src.count(cmd)==1
    src=src.replace(cmd,"for mode in ['pressure']:")
    sys.argv[1:]=[str(folder),'--live']
elif kind=='output':
    name='output6'
    src=Path('tests/output6.py').read_text()
    src=omit_indent(src," save(out/'live',data,a)","for label,fx,music,voice")
    src=omit_indent(src,"  save(out/label,data,a)",None)
    sys.argv[1:]=[str(folder)]
else:raise ValueError(kind)
compile(src,'tests/'+name+'.py','exec')
if not globals().get('dry',False):
    exec(compile(src,'tests/'+name+'.py','exec'))
