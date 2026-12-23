"""Keep the original anonymous retention assertions at 300, add 330 and 360."""
from pathlib import Path
source=Path("tests/owners7f.py").read_text()
for original,revised in [
    ("('plain',300),('edit',300)", "('plain',360),('edit',360)"),
    ("if count==300:", "if count==360:"),
    ("240,270,300}<=hist", "240,270,300,330,360}<=hist"),
    ("(240,300)]", "(240,300),(60,360),(300,360)]"),
]:
    assert original in source,original
    source=source.replace(original,revised)
exec(compile(source, "tests/owners7f.py (through cycle 360)", "exec"))
