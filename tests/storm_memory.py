"""The independent 360-round histories include the original 300th checkpoint."""
from pathlib import Path
base=Path('tests/revision_memory.py').read_text().replace('docs/reports/player-experience-revision','docs/reports/afterstorm')
before="('plain',300),('edit',300),('extended-plain',360),('extended-edit',360)"
assert base.count(before)==1
exec(compile(base.replace(before,"('plain',360),('edit',360)"),'tests/revision_memory.py','exec'))
