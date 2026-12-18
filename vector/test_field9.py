"""Real controls, including the entire 5v5. Frame stepping only, no bot, clock
or result injection. Each result must survive the same profile validator as import."""
from rig9 import *
with rig((1366,768),auto=False) as (t,js,snap):
 enter(t)
 for k,n in [('defuse',10),('royale',32)]:
  keys=t.keyboard;launch(t,k,n)
  shot(t,k)
  keys.press('m');t.wait_for_selector('#map9')
  t.click('#map9',position={'x':142,'y':190})
  shot(t,k+'-chart',False)
  click(t,'zoom9');keys.press('m')
  if k=='defuse':
   teams=set();seen=set()
   for _ in range(360):
    state,r,side,phase,dead,carry,cash=js('[state,s.match.round,s.match.attack,s.match.phase,s.match.me.dead,s.match.bomb.owner===s.match.me,s.match.me.cash]')
    if state=='result':break
    assert state=='play',js('[state,panel,document.pointerLockElement?.id]')
    if r not in seen:
     assert phase=='buy'
     seen.add(r);teams.add(side);keys.press('b');t.wait_for_selector('#arms9')
     if r==1:shot(t,'shop',False)
     click(t,'buy9-'+('3' if cash>=2500 else '8'))
     click(t,'continue')
     keys.press('Digit4')
     js('advance8(1500)')
     print('round',r,side,js('[s.match.phase,p.mode,s.match.me.cash]'),flush=True)
     if carry:keys.press('g')
     left='d' if side else 'a';keys.down(left);js('advance8(230)');keys.up(left)
     keys.down('w');js('advance8(135)');keys.up('w')
     t.mouse.down();js('advance8(59)');t.mouse.up()
     if r==1:shot(t,'advance')
    if dead:keys.press('Space')
    if carry:keys.press('g')
    js('advance8(400)')
   assert teams=={0,1} and 5<=len(seen)<=10
  else:
   js('advance8(800)');keys.press('Space')
   js('advance8(500)');shot(t,'glide')
   js('advance8(1000)');shot(t,'land')
   if js('!s.match.me.dead'):
    keys.press('b');t.wait_for_selector('#load9,#modal[data-screen=load9]');keys.press('b')
   for _ in range(75):
    if js('s.match.ends'):break
    js('advance8(1000)')
    if js('s.match.me.dead&&!s.match.ends'):
     keys.press('Space');keys.press('Enter');break
  print(k,js('[state,panel,manifest.status(),manifest.data.active,s.freeze?.match,s.match.events.slice(-3),s.run.shots]'),flush=True)
  assert js('state==="result"&&!manifest.data.active&&manifest.data.book.reports[0].id===s.freeze.id')
  shot(t,k+'-result',False)
  click(t,'menu')
 assert js("state==='menu'&&manifest.data.book.serial===2&&Object.keys(manifest.data.book.best).length===2")
 print('PASS',js('manifest.data.book.best'))
