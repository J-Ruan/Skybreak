"""Use live7's unmodified capture, browser clock, render loop and original audio bus."""
from pathlib import Path
import sys
src=Path('tests/live7.py').read_text()
w,h=map(int,sys.argv[4].split('x'))
src=src.replace('w,h=(320,568) if mode==\'cold\' else (844,390)','w,h='+str((w,h)))
route="""
 act('mode-team');act('mode-classic');act('mode-raid')
 tap('[data-base=store]');tap('[data-stock=close]')
 if not t.locator('[data-do=guide]:visible').count():act('extras')
 act('guide');act('back')
 if mode=='before':
  act('mode-defuse');act('start');act('menu');act('mode-raid')
 else:
  act('creative');act('mode-defuse');act('back');act('back')
 act('start')
 if mode!='before':
  act('practice');tap('.scenario summary')
 t.fill('#seed','73');note('practice')
 act('launchRaid');t.wait_for_function("state==='play'")
 note('combat')
 t.keyboard.down('j');t.wait_for_timeout(1100);t.keyboard.up('j');note('shot')
 t.touchscreen.tap(int(w*.56),int(h*.45));act('pause');act('menu');act('abandonRun');act('menu')
"""
src=src[:src.index(" if mode=='ledger':")]+route+src[src.index(' t.wait_for_function("state===\'menu\'")'):]
src=src.replace('t.set_default_timeout(90000)','t.set_default_timeout(45000)')
exec(compile(src,'tests/live7.py (experience)','exec'))
