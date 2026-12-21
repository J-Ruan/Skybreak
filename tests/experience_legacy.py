"""Replay the original tests with only the controller changes demanded by the new hub."""
from pathlib import Path
import sys
test=sys.argv.pop(1)
src=Path('tests/'+test+'.py').read_text()
def replace(a,b):
 global src
 assert src.count(a)==1,a
 src=src.replace(a,b)
if test=='modes':
 a=src.index("   click(page,'mode-'+mode)")
 b=src.index('   page.wait_for_function',a)
 src=src[:a]+"""   if mode=='range':click(page,'warmup')
   elif mode in ('defuse','royale'):
    click(page,'creative');click(page,'mode-'+mode);click(page,'practice')
    click(page,'trial9-10' if mode=='defuse' else 'trial9-16')
   else:
    click(page,'mode-'+mode);page.click('#start')
    if mode=='raid':click(page,'launchRaid')
"""+src[b:]
elif test=='test_entry8':
 replace("==='classic,defuse,raid,range,royale,team'", """==='classic,raid,team'&&document.querySelectorAll('#dispatch [data-do=warmup]').length===1&&document.querySelectorAll('#front [data-do=creative]').length===1""")
 replace("  t.click('[data-base=archive]')","""  t.click('[data-do=creative]')
  assert js("[...$$('#modal .storyCard')].map(e=>e.dataset.do).join()==='mode-defuse,mode-royale'")
  t.keyboard.press('Escape');assert js('!modal.open')
  t.click('[data-base=archive]')""")
elif test=='test_game':
 replace("    page.click('[data-do=arcade]')","    page.click('#ruleSummary')\n    page.click('[data-do=arcade]')")
 replace("    page.click('#start')","    page.locator('#modal [data-do=back]:visible').last.click()\n    page.click('#start')")
elif test=='feedback_edges':
 # The hangar no longer builds the entire world before its first frame.
 replace(""" t.wait_for_function("live||document.querySelector('#dock [data-base=store]')")""", ' t.wait_for_function("()=>{lobby.frame(performance.now()+1000);return !!lobby.view?.actor||document.querySelector(\'#dock [data-base=store]\')}")\n if js(\'!!lobby.view?.actor\'):js(\'prepare()\')\n assert js("live||document.querySelector(\'#dock [data-base=store]\')")')
elif test=='screens7':
 a=src.index("    for mode in ['classic'")
 b=src.index("    click('[data-base=roles]",a)
 src=src[:a]+"""    for mode in ['classic','team','raid']:
     click('[data-do=mode-'+mode+']')
     assert js('menuMode')==mode
     check(mode)
    assert t.locator('[data-do=warmup]:visible').count()==1
    for mode in ['defuse','royale']:
     click('[data-do=creative]')
     check('creative')
     click('[data-do=mode-'+mode+']')
     assert js("panel==='brief9'&&menuMode==='raid'")
     check(mode);t.keyboard.press('Escape')
     assert js("panel==='creative'")
     t.keyboard.press('Escape');assert not js('modal.open')
"""+src[b:]
 replace("     click('[data-base='+k+']' if k in ('store','shop','archive') else '[data-do='+k+']')","""     sel='[data-base='+k+']' if k in ('store','shop','archive') else '[data-do='+k+']'
     if not t.locator(sel+':visible').count():click('[data-do=extras]')
     click(sel)""")
 replace("     check(k)","""     if k=='guide':
      # Closed <details> can expose stale layout rectangles in Chromium.
      # Open the actual section and require all six controls before inspection.
      click('#fieldGuide>details:has([data-do=help-team])>summary')
      assert t.locator('#fieldGuide>details[open] [data-do^=help-]:visible').count()==6
     if k in ('store','shop'):
      if t.locator('[data-stock="tab:1"]:visible').count():
       check(k+'-items')
       click('[data-stock="tab:1"]')
      for btn in ('save:0','expand'):
       click('details.stockOptions:has([data-stock="'+btn+'"])>summary')
      assert t.locator('.stockOptions[open] button:visible').count()==12
     check(k)
     if k in ('store','shop') and t.locator('[data-stock="tab:0"]:visible').count():
      click('[data-stock="tab:0"]')""")
 replace("   fail=[r['name']", "   assert v['row'],scene\n   fail=[r['name']")
elif test=='goals7':
 replace("$('#identity .next7')?.textContent","$('#dock')?.textContent")
 replace("$('#identity .signal7')?.textContent","$('#dock .signal7')?.textContent")
 replace(" tap('skipWarmup');assert not row('skip')['coach']"," tap('guide');tap('help-tips');assert not row('skip')['coach']")
 replace(" tap('guide');tap('showWarmup');assert row('restored')['coach']"," tap('help-tips');assert row('restored')['coach']")
 replace(" tap('d7:fold');row('fold');tap('d7:fold')",""" t.locator('#fieldGuide summary',has_text='完整规则').tap()
 assert 'open' in t.locator('#fieldGuide>details').last.evaluate('e=>e.outerHTML.slice(0,70)')
 row('fold');t.locator('#fieldGuide summary',has_text='完整规则').tap();tap('back')""")
 replace(" assert '3/6' in row('story')['task']",""" assert js("manifest.data.book.story===3&&manifest.data.book.track===4")
 assert js("career.stories[3][0]") in row('story')['task']""")
 replace("assert '待领取' in x['attention'] and '恢复通航' in x['task']","assert '待领取' in x['attention'] and js('manifest.data.book.story===6&&career.prizes(manifest.data.book).length>0')")
 replace("'.next7 p','#warmup b'","'#dock button','[data-do=warmup]'")
else:raise ValueError(test)
exec(compile(src,'tests/'+test+'.py (new navigation)','exec'))
