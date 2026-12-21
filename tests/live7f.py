"""Same in-game route before and after. Continuous frames and destination tap via live7."""
from pathlib import Path
import sys
sys.path.insert(0,'docs/handoff/beta-7-revision')
from probe import BUTTON,TEXT
src=Path('tests/live7.py').read_text()
src=src[:src.index(" if mode=='ledger':")]+"""
 act('settings');act('layout')
 tap('[data-edit=hand]');tap('[data-edit=alpha]')
 if t.locator('.fadePanel').count():
  for k,n in [('all',37),('fire',55),('use',0)]:
   t.select_option('.fadePanel select',k)
   slider=t.locator('.fadeRail input')
   slider.press('Home')
   for i in range(n//6):slider.press('PageUp')
   for i in range(n%6):slider.press('ArrowRight')
   assert t.input_value('.fadeRail input')==str(n)
   note(k+str(n))
  tap('[data-fade=done]')
 tap('[data-edit=save]');act('back');act('mode-classic');act('start')
 t.wait_for_function("state==='play'")
 note('classic-walk')
 pts=js('''()=>{
  let x,y;const orig=ctx.clip;
  ctx.clip=function(){const m=this.getTransform();x=m.e;y=m.f;return orig.apply(this,arguments)};
  try{drawHUD()}finally{delete ctx.clip}
  return [x*innerWidth/ctx.canvas.width,y*innerHeight/ctx.canvas.height]
 }''')
 data['center']=pts;t.touchscreen.tap(*pts);note('center')
 data['outcome']=js('[state,panel,s.bullets,!!input.fire,!$("#extra").hidden]')
 if js("state==='paused'"):act('continue')
 t.wait_for_function("state==='play'")
 tap('[data-touch=more]');tap('[data-touch=more]')
 fire=js(BUTTON,'[data-touch=fire]');t.touchscreen.tap(*fire['center']);note('fire')
 tap('[data-touch=reload]');t.wait_for_timeout(1600);note('reload')
 act('pause');note('pause')
"""+src[src.index(" t.wait_for_timeout(520);c.send"):]
exec(compile(src,'tests/live7.py','exec'))
