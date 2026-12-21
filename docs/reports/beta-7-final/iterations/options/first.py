"""Keep all original groups and assertions. Replace the old cycle tap with the native range."""
from pathlib import Path
s=Path('tests/options7.py').read_text()
key="edit('alpha');"
assert s.count(key)==2
s=s.replace(key,"edit('alpha');t.locator('.fadeRail input').press('End');t.tap('[data-fade=done]');")
s=s.replace("assert 'fire' in data['saved']", "assert data['saved']['landscape']['alpha']==.4\nassert 'fire' in data['saved']")
exec(compile(s,'tests/options7.py','exec'))
