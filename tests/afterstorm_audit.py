"""Run the previous positive and negative accounting checks. Source the
11b3e82 route from the immutable previous evidence, validated by git tree.
Do not import any previous timing or score into the new run."""
from pathlib import Path
from subprocess import check_output
archive=Path('docs/reports/afterstorm-32820bd3')
def tree(rev):return check_output(['git','rev-parse',rev])
assert tree('HEAD:'+str(archive))==tree('6ba30ed0:docs/reports/afterstorm')
check_output(['git','diff','--exit-code','HEAD','--',str(archive)])
program=Path('tests/storm_audit.py').read_text()
def change(old,new):
 global program
 assert program.count(old)==1,old
 program=program.replace(old,new)
change('32820bd31eccc39fd6a4dd654d34a6e83dbf68fa','8e904d85c03e78c43d2b3d958aa722ac4db8dbdc')
change("def visual(name):\n old.require_file(name,tracked)\n p=R/name","""def visual(name):
 old.require_file(name,tracked)
 p=old.R/name""")
change("d=json.loads((R/'film'/(key+'.json')).read_bytes())","""old.R=archive if key.startswith('before-') else R
 old.require_file('film/'+key+'.json',tracked)
 d=json.loads((old.R/'film'/(key+'.json')).read_bytes())""")
change("  assert d['views'][k]['gl']==0","""  assert d['views'][k]['gl']==0
 old.R=R""")
exec(compile(program,'tests/storm_audit.py (continuation)','exec'))
