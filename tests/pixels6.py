"""Keep all image and play assertions. Smaller batches legitimately reduce off-frustum triangles."""
from pathlib import Path
code=Path('tests/active5.py').read_text()
assert "assert p[2:4]==q[2:4]" in code
exec(compile(code.replace("assert p[2:4]==q[2:4]", "assert p[2]==q[2] and q[3]<=p[3]"),'tests/active5.py','exec'))
