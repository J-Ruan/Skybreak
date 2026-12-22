"""Build the original frame and audio map. Encode it once using mux7f.py."""
from pathlib import Path
src=Path('tests/timeline7.py').read_text()
assert src.count("subprocess.run(['ffmpeg'")==1
exec(compile(src.split("subprocess.run(['ffmpeg'")[0],'tests/timeline7.py','exec'))
