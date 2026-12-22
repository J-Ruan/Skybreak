"""Resume only the independent twins profile after a failed browser launch."""
from pathlib import Path
p=Path("tests/revision_ledger.py")
src=p.read_text()
pair="for case in ['migrate','twins']:"
assert src.count(pair)==1
exec(compile(src.replace(pair,"for case in ['twins']:"),str(p),'exec'))
