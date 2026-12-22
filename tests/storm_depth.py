"""Test a shared instance depth pre-pass on the existing solid range props.
Position and shading pass are unchanged. Reject any pixel deviation.
"""
from pathlib import Path
import sys,hashlib,difflib
p=Path('src/range.js')
old=p.read_text()
tag='  });sc.add(batch);'
patch=tag+'''
  const occluder=new T.InstancedMesh(cube,new T.MeshBasicMaterial({colorWrite:false}),0);
  occluder.instanceMatrix=batch.instanceMatrix;
  occluder.count=batch.count;
  occluder.renderOrder=-4;
  sc.add(occluder);'''
src=Path('dist/Skybreak.html').read_text()
assert src.count(tag)==old.count(tag)==1
f=Path(sys.argv[1])
assert not f.exists()
f.write_text(src.replace(tag,patch))
print(''.join(difflib.unified_diff(old.splitlines(True),old.replace(tag,patch).splitlines(True),'a/src/range.js','b/src/range.js')),end='')
print('isolated trial',hashlib.sha256(f.read_bytes()).hexdigest(),file=sys.stderr)
