"""Reuse the original draw-order observer, comparing three immutable packages.
No patching, injected preloader or simulated return values. See storm_rng.py.
Usage: python tests/afterstorm_rng.py out original.html incoming.html
"""
from pathlib import Path
import hashlib
import json
import sys
from rig8 import rig
out=Path(sys.argv[1]);out.mkdir(parents=True)
legacy,incoming,source=Path(sys.argv[2]),Path(sys.argv[3]),Path('dist/Skybreak.html')
for html,digest in zip((legacy,incoming,source),(
 '8f0c027ea366d38805625a91b22738e0b276b6a1dcbd8afd9f6ef61d0a53a6d6',
 'dc87473d5cf92d5306682e7f6fc9800aac515f6547d62a14d2983afdee57c3e0',
 'bb20c5b3d65d99e6f8c0e16010c5abf053f1b533847e42b5cb2db1ae7752ca28')):
 assert hashlib.sha256(html.read_bytes()).hexdigest()==digest
driver=Path('tests/storm_rng.py').read_text()
start=driver.index("setup=Path(")
stop=driver.index("print('original==isolated'")
observer=driver[start:stop].replace("('frozen',source),('isolated',trial)","('incoming',incoming),('current',source)")
assert 'trial' not in observer
exec(compile(observer,'storm_rng observer','exec'))
assert obs['original']['actions']!=obs['incoming']['actions']
assert obs['original']['actions']==obs['current']['actions']
for k in ('ready','first10'):
 def read(n):
  return next(r[1:3] for r in obs[n]['sample'] if r[0]==k)
 assert read('original')==read('current'),k
print('town / ready, first 10 ticks and actions match the reference')
