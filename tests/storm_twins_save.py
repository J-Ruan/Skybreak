"""Resume failed profile with synchronous writes. No change to bytes or assertions."""
from pathlib import Path
p=Path('tests/revision_ledger.py')
src=p.read_text()
for x,y in [
    ("for case in ['migrate','twins']:","for case in ['twins']:"),
    ("t.screenshot(path=dest/(case+str(i)+'.png'))","(dest/(case+str(i)+'.png')).write_bytes(t.screenshot(type='png'))"),
    ("t.screenshot(path=dest/'risk.png')","(dest/'risk.png').write_bytes(t.screenshot(type='png'))")]:
    assert src.count(x)==1
    src=src.replace(x,y)
exec(compile(src,str(p),'exec'))
