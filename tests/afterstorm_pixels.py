"""Reuse only the fixed input release's already captured readbacks.
This is an exact geometry/trajectory test. Never count these samples as timings.
"""
from pathlib import Path
import sys,hashlib,subprocess
past=Path('docs/reports/afterstorm-32820bd3/pixels')
git=lambda *args:subprocess.check_output(['git',*args])
assert git('rev-parse','6ba30ed0:docs/reports/afterstorm/pixels')==git('rev-parse','HEAD:'+past.as_posix())
git('diff','--exit-code','6ba30ed0','--','tests/rig8.py','tests/cost5.py','tests/revision_pixels.py','tests/revision_pixel_check.py')
git('diff','--exit-code','HEAD','--',str(past))
assert Path(sys.argv[1]).read_bytes()==git('show','11b3e82:dist/Skybreak.html')
checker=Path('tests/revision_pixel_check.py').read_text().split('if __name__')[0]
assert checker.count('2ce317c:')==1
exec(checker.replace('2ce317c:','11b3e82:'))
driver=Path('tests/revision_pixels.py').read_text()
injection="""edit('pair[k]=run(p,mode)', '''pair[k]=run(p,mode) if k=='after' else json.loads((past/f'{mode}-{i}.json').read_bytes())['before']''')
"""
assert driver.count('from revision_pixel_check import verify')==1 and driver.count('sys.argv[4:]=')==1
exec(compile(driver.replace('from revision_pixel_check import verify','').replace('sys.argv[4:]=',injection+'sys.argv[4:]='),'tests/revision_pixels.py','exec'))
