"""Original 20 x 5 GL pixel/trajectory assertions, using the assigned release."""
from pathlib import Path
import sys,hashlib,subprocess
assert Path(sys.argv[1]).read_bytes()==subprocess.check_output(['git','show','11b3e82:dist/Skybreak.html'])
checker=Path('tests/revision_pixel_check.py').read_text().split('if __name__')[0]
assert checker.count('2ce317c:')==1
exec(checker.replace('2ce317c:','11b3e82:'))
driver=Path('tests/revision_pixels.py').read_text()
assert driver.count('from revision_pixel_check import verify')==1
exec(compile(driver.replace('from revision_pixel_check import verify',''),'tests/revision_pixels.py','exec'))
