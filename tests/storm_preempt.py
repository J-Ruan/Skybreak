"""Isolated F2 scheduling experiment. Do not modify dist or shift a timing marker.
Reorder nothing inside city(), including its private random stream. Partition
the original build into smaller cooperative units when the user is in the UI.
"""
import sys,difflib,hashlib,subprocess
from pathlib import Path
target=Path(sys.argv[1])
game=Path('dist/Skybreak.html').read_bytes()
assert not target.exists()
assert game==subprocess.check_output(['git','show','32820bd3:dist/Skybreak.html'])
html=game.decode()
for path,ops in {
 'src/world.js':[
 ('  const stream=buildDistricts(', '  const stream=await buildDistricts('),
 ('  const rotor=new T.Group();','  if(state==="menu")await yieldBuild();\n  const rotor=new T.Group();'),
 ('  // Outer deck,','  if(state==="menu")await yieldBuild();\n  // Outer deck,'),
 ('  // Maintenance girders,','  if(state==="menu")await yieldBuild();\n  // Maintenance girders,'),
 ('  // Thin slatted barricades','  if(state==="menu")await yieldBuild();\n  // Thin slatted barricades')],
 'src/districts.js':[
 ('function buildDistricts(', 'async function buildDistricts('),
 ('  office(0,0xc06b35);office(3,0x19a79c);office(4,fire);',
 '  if(state==="menu")await yieldBuild();\n  office(0,0xc06b35);office(3,0x19a79c);office(4,fire);'),
 ('  group(40,-70);','  if(state==="menu")await yieldBuild();\n  group(40,-70);'),
 ('  group(0,-138);','  if(state==="menu")await yieldBuild();\n  group(0,-138);'),
 ('  group(-40,-70);','  if(state==="menu")await yieldBuild();\n  group(-40,-70);'),
 ('  group(-40,0);','  if(state==="menu")await yieldBuild();\n  group(-40,0);')]
}.items():
 original=edited=Path(path).read_text()
 for x,y in ops:
  assert edited.count(x)==html.count(x)==1,x
  edited=edited.replace(x,y)
  html=html.replace(x,y)
 print(''.join(difflib.unified_diff(original.splitlines(True),edited.splitlines(True),'a/'+path,'b/'+path)),end='')
target.write_text(html)
print('trial',hashlib.sha256(target.read_bytes()).hexdigest(),file=sys.stderr)
