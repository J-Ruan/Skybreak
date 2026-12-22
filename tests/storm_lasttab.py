"""Run the missed cross-tab assertion only. The first part is archived in suite/maps."""
from pathlib import Path
src=Path("tests/bounds5.py").read_text()
head=src[:src.index(" run('blind'")]
tail=src[src.index(" # Separate page"):]
assert 'assert not locked and free' in tail
exec(compile(head+tail,'tests/bounds5.py','exec'))
