"""Run the archived UX driver unchanged except for the shared UX route on the
2ce317c pair. --fixed uses trusted touch coordinates, only in a separate trace.
--trace also records timings of JS substeps, stacked LoAF attribution and the
first time Start is actually hittable. No waits or markers added to main runs.
"""
from pathlib import Path
from hashlib import sha256
import sys
f=Path('tests/experience_response.py')
program=f.read_text()
def sub(a,b):
 global program
 assert program.count(a)==1,a
 program=program.replace(a,b)
if sha256(Path(sys.argv[2]).read_bytes()).hexdigest()=='3b050e2ac7943080c95b651c17612f3a9b168f2b551603e7144ca445d0096daf':
 sub('   if n:\n    assert not t.locator','   if True:\n    assert not t.locator')
if '--fixed' in sys.argv:assert '--trace' in sys.argv and '--rapid' in sys.argv
if '--trace' in sys.argv:
 sub("exec(compile(src,",'''exec(Path('tests/revision_instrument.py').read_text())
exec(compile(src,''')
exec(compile(program,str(f),'exec'))
