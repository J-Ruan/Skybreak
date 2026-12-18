"""A matched image with wrong metadata, and an incomplete set, must both fail."""
import json,tempfile,subprocess,sys,shutil
from pathlib import Path
here=Path(__file__).resolve().parent
with tempfile.TemporaryDirectory() as tmp:
 target=Path(tmp)/'negative'
 shutil.copytree(here/'before-low',target)
 meta=target/'views.json'
 data=json.loads(meta.read_text())
 for missing in [False,True]:
  data['views'][0]['fov']+=-1 if missing else 1
  meta.write_text(json.dumps(data))
  if missing:(target/'08-bridge.jpg').unlink()
  check=subprocess.run([sys.executable,str(here/'compare.py'),str(here/'before-low'),str(target)],capture_output=True)
  assert check.returncode and (b'FileNotFound' if missing else b'01-east fov') in check.stderr
  print('PASS rejected', 'missing 08' if missing else 'FOV change',check.returncode)
