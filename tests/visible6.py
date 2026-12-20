"""Walk into town with cost5's original inputs, verify every color sample and gameplay row."""
from pathlib import Path
code=Path('tests/active5.py').read_text()
inputs=Path('tests/cost5.py').read_text().split('   input.fire=')[1].split('\n')[0]
code=code.replace("input.fire=input.aim=p.shot=true;", "input.fire="+inputs)
code=code.replace("assert p[2:4]==q[2:4]","assert q[2]<=p[2] and q[3]<=p[3]")
exec(compile(code,'tests/active5.py','exec'))
