"""Resume an interrupted cost5/6 script. Use the original run function and side order.
Verify and retain every existing side, including a single 150-frame side.
A crash before returning from run() leaves that side unmeasured.
"""
from pathlib import Path
import hashlib,sys,json,os,datetime
driver=sys.argv.pop(1)
assert driver in ['5','6']
if driver=='6':
 code=Path('tests/cost6.py').read_text()
 assert code.count('exec(compile(')==1
 exec(compile(code.split('exec(compile(')[0],'tests/cost6.py','exec'))
else:src=Path('tests/cost5.py').read_text()
def change(a,b):
 global src
 assert src.count(a)==1
 src=src.replace(a,b)
change("if dest.exists():raise FileExistsError(dest)","if dest.exists():print('check retained',dest,flush=True)")
change("  pair={}","""  path=out/f'{mode}-{i}.json'
  pair=json.loads(path.read_bytes()) if path.exists() else {}
  assert not set(pair)-{'before','after'}
  previous=dict(pair)""")
change("   print(mode,i,k,flush=True);","""   if k in pair:
    assert pair[k]['html']==hashlib.sha256(p.read_bytes()).hexdigest() and len(pair[k]['rows'])==150
    print('retain',mode,i,k,flush=True);continue
   if previous:
    assert len(previous)==1
    save=out.parent.parent/'partials'
    save.mkdir(exist_ok=True)
    prefix=out.name+'-'+path.stem+'-'+next(iter(previous))
    saved=save/(prefix+'.partial')
    if not saved.exists():saved.write_bytes(path.read_bytes())
    assert saved.read_bytes()==path.read_bytes()
   print(mode,i,k,datetime.datetime.now(datetime.timezone.utc),flush=True);""")
change("   (out/f'{mode}-{i}.json').write_text(json.dumps(pair))","""   for side,data in previous.items():assert pair[side]==data
   pending=path.with_suffix('.new')
   pending.write_text(json.dumps(pair))
   os.replace(pending,path)""")
exec(compile(src,'tests/cost5.py (resume missing sides)','exec'))
