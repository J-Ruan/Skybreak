"""Read-only audit of the Beta 7 review evidence. This does not launch the game.
Run with Python 3 from a full checkout containing the measured versions.
"""
from collections import Counter
from hashlib import sha256
from pathlib import Path
from statistics import median
from zipfile import ZipFile
import csv,json,subprocess

if not __debug__:
    raise SystemExit("Assertions must be enabled")
root=Path(__file__).resolve().parents[1]
report=root/'docs/reports/beta-7'
drive=report/'driving'

def blob(revision,path):
    return subprocess.check_output(['git','show',revision+':'+path],cwd=root)

def digest(buf):
    return sha256(buf).hexdigest()

def read(path):
    with path.open(encoding='utf-8-sig') as stream:
        return list(csv.reader(stream))

def payload(path):
    return json.loads(path.read_text(encoding='utf8'))

rev='2389280b9308414b728fea53e1b1a9e0b94e2cf3'
patch='395748d90ad9a26ba9a3ebc52d17bee7eeed69b7'
base=blob(rev,'dist/Skybreak.html')
game=(root/'dist/Skybreak.html').read_bytes()
style=blob(rev,'src/briefing.css')
assert base.count(style)==1
assert base.replace(style,blob(patch,'src/briefing.css'))==game==blob(patch,'dist/Skybreak.html')
with ZipFile(root/'dist/Skybreak.zip') as package:
    assert package.namelist()==['Skybreak.html'] and package.read('Skybreak.html')==game
print('Matrix and download HTML',digest(base),digest(game))

before={key:digest(blob(v,'dist/Skybreak.html')) for key,v in
        [('debt','db843c7'),('b5','987162c'),('b6','3cde495')]}
before['switch']=digest(base)
def group(paths,expected):
    values=[]
    assert len(paths)==3
    for path in paths:
        pair=payload(path)
        a,b=pair['before'],pair['after']
        for field in ('quality','width','height','players','browser','renderer','guards','spawn','clock'):
            assert a[field]==b[field],(path,field)
        for d,sha in zip([a,b],expected):
            assert d['html']==sha and len(d['rows'])==150,path
            frames=sorted(row[0] for row in d['rows'][30:])
            assert median(frames)==d['median'] and frames[113]==d['p95'],path
        values.append([100*(b[key]/a[key]-1) for key in ('median','p95')])
    return tuple(map(median,zip(*values)))

gates=read(report/'budget.csv')[1:]
seen=set()
failed=[]
for batch,scene,num,p50,p95,delta,verdict in gates:
    assert (batch,scene) not in seen and num=='3'
    seen.add((batch,scene))
    paths=sorted((report/'cost'/batch).glob(scene+'-*.json'))
    x,y=group(paths,[before[batch.split('-')[0]],digest(base)])
    assert abs(float(p50)-x)<.0001 and abs(float(p95)-y)<.0001,(batch,scene)
    over=x>5 or y>10
    assert verdict==('失败' if over else '通过')
    if over:
        failed.append((batch,scene))
assert len(seen)==34
print('2389280 pairs',3*len(gates),'over budget',failed)
rain=sorted((drive/'rain-final').glob('raid-*.json'))
x,y=group(rain,[digest(game)]*2)
print('395748d raid switch P50, P95 (%)',round(x,4),round(y,4),'over budget',x>5 or y>10)

for fname in ['car-final/matrix.json','car-priority.json','car-fingers/inputs.json','cases.json']:
    assert payload(drive/fname)['html']==digest(game),fname
views=payload(drive/'car-final/matrix.json')
assert len(views['views'])==18 and views['exit']==[False,'walk',0]
for view in views['views']:
    assert not view['errors'] and len(view['buttons'])==10
    assert all(b['hits']==[True]*5 for b in view['buttons'])
assert len(payload(drive/'car-fingers/inputs.json')['rows'])==40
cases=payload(drive/'car-priority.json')['cases']
assert len(cases)==6 and all(c['retained'] for c in cases)
a=read(root/'docs/handoff/beta-7/checklist.csv')
b=read(report/'checklist.csv')
assert len(a)==len(b)==75
for x,y in zip(a,b):
    assert x[:6]==y[:6] and len(y)==11 and all(y)
for row in b[1:]:
    assert (report/row[-1]).exists(),row[0]
print('Checklist',dict(Counter(row[6] for row in b[1:])))
print('Recorded checksums, frame statistics and evidence paths agree. No gameplay replayed.')
