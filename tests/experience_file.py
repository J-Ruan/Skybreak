"""Retain extraction, real file URL, input, jump, settlement and reload assertions."""
from pathlib import Path
src=Path('tests/test_file9.py').read_text()
old="click(t,'mode-royale');t.click('#start');t.fill('#seed9','8');"
assert src.count(old)==1
src=src.replace(old,"""click(t,'creative');click(t,'mode-royale')
 assert not t.locator('#seed9').count()
 click(t,'practice');t.click('.scenario summary')
 t.wait_for_function("document.activeElement.id==='seed9'")
 t.fill('#seed9','8');""")
exec(compile(src,'tests/test_file9.py (experience)','exec'))
