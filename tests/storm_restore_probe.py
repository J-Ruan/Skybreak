"""Split low/auto and high/ultra diagnostics. Log driver messages as well as errors."""
from pathlib import Path
import sys
section=sys.argv.pop()
assert section in ('high','low')
src=Path('tests/storm_context.py').read_text()
base='  w,h=size'
assert src.count(base)==1
src=src.replace(base,"  if (quality in ['high','ultra'])!="+str(section=='high')+":continue\n"+base)
src=src.replace("  t.on('pageerror',","  t.on('console',lambda e:print(e.type,e.text[:250],flush=True) if 'INVALID' in e.text or e.type=='error' else None)\n  t.on('pageerror',")
exec(compile(src,'tests/storm_context.py','exec'))
