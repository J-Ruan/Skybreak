"""Equivalent to paths7. Nine routes through the interactive hub, held simulation clock."""
import sys
from pathlib import Path
import os
w,h=map(int,sys.argv.pop(2).split('x'))
kind=sys.argv.pop(2)
src=Path('tests/paths7.py').read_text()
def change(a,b):
 global src
 assert src.count(a)==1,a
 src=src.replace(a,b)
change('844,390),True','w,h),kind=="touch"')
change('t.set_default_timeout(20000)','''t.set_default_timeout(60000)
 js("""()=>{window.eventsPX=[];for(const type of ['click','keydown','pointerdown'])document.addEventListener(type,e=>{
 const b=e.target.closest?.('button');eventsPX.push([performance.now(),state,panel,type,e.key||b?.dataset.do||b?.id,e.clientX,e.clientY,e.isTrusted])
 },true)}""")
 data['size']=[w,h];data['input']=kind''')
change(""" def tap(k):t.locator('[data-do="'+k+'"]:visible').first.tap()""", """ def press(el):
  if kind=='touch':el.tap()
  elif kind=='mouse':el.click()
  else:
   for i in range(100):
    if el.evaluate('e=>e===document.activeElement'):break
    t.keyboard.press('Tab')
   else:raise AssertionError(str(el))
   t.keyboard.press('Enter')
 def tap(k):press(t.locator('[data-do="'+k+'"]:visible').first)""")
change("  tap('mode-'+mode);before=assets();tap('start')","""  before=assets()
  base=js("menuMode");start=js("eventsPX.length")
  if mode=='range':tap('warmup')
  elif mode in ['defuse','royale']:tap('creative');tap('mode-'+mode)
  else:
   if mode!=base:tap('mode-'+mode)
   tap('start')
  if trial and mode!='range':
   tap('practice')
   if kind=='keyboard':press(t.locator('.scenario summary'))
   else:t.locator('.scenario summary').tap() if kind=='touch' else t.locator('.scenario summary').click()
""")
change("   t.fill('#seed','73' if trial else '')","""   t.wait_for_selector('[data-do=launchRaid]')
   if trial:
    t.fill('#seed','73')
   else:assert t.locator('#seed').count()==0 and '免费出发' in t.inner_text('#modal')
   row['risk']=t.inner_text('#modal footer')""")
change("row['load']=t.inner_text('#content .load7')",'''row['load']=js("document.querySelector('#content .load7').textContent")''')
change("  if mode=='team':tap('fight')","  if mode=='team':assert not js(\"panel==='teamSetup'\")")
change("   if trial:t.fill('#seed9','43')","""   if trial:t.fill('#seed9','43')
   else:assert t.locator('#seed9').count()==0""")
change("  js(\"()=>{advance8(20);render(.03)}\")","""  row['initialKg']=js("G.kg")
  row['entry']=js("eventsPX.slice("+str(start)+")")
  row['steps']=sum(e[3]=='click' for e in row['entry'])
  if not trial or mode=='range':
   assert row['steps']<=dict(team=2,classic=2,range=1,raid=2+(base!='raid'),royale=3,defuse=3)[mode]
  if mode=='royale':
   if kind=='touch':t.tap('[data-key=KeyF]')
   else:t.keyboard.press('Space')
  elif mode=='defuse':
   if kind=='touch':t.tap('[data-key=KeyB]');assert js("panel==='shop9'");tap('continue')
   else:t.keyboard.press('b');assert js("panel==='shop9'");t.keyboard.press('Escape')
  else:
   if kind=='touch':t.tap('[data-touch=fire]')
   else:t.keyboard.down('j');js('advance8(16)');t.keyboard.up('j')
  js("()=>{advance8(20);render(.03)}")
  row['active']=js("[s.bullets,!!s.match?.me.air,s.match?.phase,s.run?.id]")
  if mode=='royale':
   row['air']=js("s.match.me.air")
   assert row['air']==2
  if mode not in ('defuse','royale'):assert row['active'][0]>0
  if kind=="touch":assert js("touch()")""")
change("('复试' in row['load'])","('练习' in row['risk'])")
change("t.tap('#packKey');", "t.tap('#packKey') if kind=='touch' else t.keyboard.press('b');")
change("  tap('pause')", "  if kind=='touch':tap('pause')\n  else:t.keyboard.press('p')")
change("tap('continue');tap('pause')","tap('continue');tap('pause') if kind=='touch' else t.keyboard.press('p')")
change("   t.keyboard.press('Escape');t.wait_for_function", "   t.keyboard.press('Escape');t.wait_for_function")
change("  data['runs'].append(row)","""  row['events']=js("eventsPX.slice("+str(start)+")")
  assert all(e[-1] for e in row['events'])
  if mode in ('range','defuse','royale'):assert js('menuMode')==base
  data['runs'].append(row)""")
change("{row['combat']['kg']:.2f}", "{row['initialKg']:.2f}")
exec(compile(src,'tests/paths7.py (experience routes)','exec'))
