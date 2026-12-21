"""Secondary modes no longer displace the primary. Check both, plus the original assets."""
from pathlib import Path
src=Path('tests/train7.py').read_text()
src=src.replace("  t.tap('[data-do=mode-defuse]')","""  t.tap('[data-do=mode-team]')
  t.tap('[data-do=creative]');t.tap('[data-do=mode-defuse]')
  assert js("panel==='brief9'&&menuMode==='team'")
  t.keyboard.press('Escape');t.keyboard.press('Escape')""")
src=src.replace("old['mode']=='defuse'","old['mode']==old['saved']=='team'")
exec(compile(src,'tests/train7.py (experience)','exec'))
