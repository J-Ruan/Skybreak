"""Run the original 3x3 instrumentation with a pinned input HTML and SHA."""
import sys,hashlib
from pathlib import Path
game=Path(sys.argv[2]);pin=sys.argv[3]
assert len(pin)==64 and hashlib.sha256(game.read_bytes()).hexdigest()==pin
s=Path('tests/experience_process.py').read_text()
s=s.replace("game=Path('dist/Skybreak.html')","game=Path(sys.argv[2])").replace('3b050e2ac7943080c95b651c17612f3a9b168f2b551603e7144ca445d0096daf',pin)
exec(compile(s,'tests/experience_process.py','exec'))
