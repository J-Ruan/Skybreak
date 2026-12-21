"""Same keyboard probe. Three cards with one distinct training shortcut and two workshop choices."""
from pathlib import Path
src=Path('tests/keyboard7.py').read_text()
a,b=src.index(" for k in ['raid'"),src.index(' t.wait_for_function("state===\'play\'")')
src=src[:a]+"""
 for k in ['raid','team','classic']:
  press('Enter');assert js('menuMode')==k;press('ArrowRight')
 select('creative');select('mode-royale');assert js("panel==='brief9'")
 press('Escape');t.wait_for_function("panel==='creative'")
 press('Escape');t.wait_for_function('!modal.open');assert js("menuMode==='classic'")
 select('mode-raid');select('start');t.wait_for_function("panel==='outfit'")
 select('practice')
 goto('.scenario summary');press('Enter');t.wait_for_function("document.activeElement.id==='seed'")
 press('5');press('3');assert t.input_value('#seed')=='53'
 press('Escape');t.wait_for_function('!modal.open')
 select('warmup');t.wait_for_function("state==='play'&&s.mode==='range'")
 press('p');select('menu');t.wait_for_function("state==='menu'&&!modal.open")
 select('creative');select('mode-defuse');select('practice');select('trial9-10')
"""+src[b:]
exec(compile(src,'tests/keyboard7.py (experience)','exec'))
