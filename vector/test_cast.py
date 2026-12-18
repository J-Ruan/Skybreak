"""Validate packed vertex streams, embedded assets, notices and the offline zip."""
from pathlib import Path
from zipfile import ZipFile
from base64 import b64encode
import json, struct

root=Path(__file__).resolve().parent
cast=root/'cast'
data=(cast/'faces.buf').read_bytes()
rigs=json.loads((cast/'layout.json').read_text())
assert len(rigs)==8 and all(len(row)==6 for row in rigs)
maps=list(cast.glob('*.webp'))
assert {k[0] for rig in rigs for k in rig}=={f.stem for f in maps}
for row in rigs:
 for key,n,count,pos,uv,ix,blink,ao in row:
  # UV and triangle streams can be shared by multiple characters.
  assert count%3==0 and all(x>=0 and x%2==0 for x in [pos,uv,ix])
  assert pos+n*6<=len(data) and uv+n*4<=len(data) and ix+count*2<=len(data)
  assert max(struct.unpack_from('<%dH'%count,data,ix))<n
  assert blink==-1 or 0<=blink and blink+n*3<=len(data)
  assert ao==-1 or 0<=ao and ao+n<=len(data)
print('PASS',len(rigs),'rigs, triangle indices and stream bounds')
raw=(root/'Skybreak.html').read_bytes()
with ZipFile(root/'Skybreak.zip') as z:
 assert z.namelist()==['Skybreak.html'] and z.read('Skybreak.html')==raw
assert all(x not in raw for x in (b'/*CAST_DATA*/',b'/*CAST_LAYOUT*/',b'/*CAST_ATLAS*/'))
assert (cast/'NOTICE.txt').read_bytes() in raw
assert (cast/'layout.json').read_bytes() in raw and b64encode(data) in raw
assert all(b64encode(f.read_bytes()) in raw for f in maps)
print('PASS zip & single file',len(raw),'bytes incl. notice and',len(maps),'textures')
