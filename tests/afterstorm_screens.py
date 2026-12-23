"""Current warehouse uses a toolbar on large screens and stock tabs on small screens.
Open actual controls before checking all of the old hit and visibility assertions."""
from pathlib import Path
import sys
sys.argv.insert(1,'screens7')
original=Path('tests/experience_legacy.py').read_text()
stop="exec(compile(src,"
assert original.count(stop)==1
exec(compile(original[:original.index(stop)],'tests/experience_legacy.py','exec'))
replace("""      for btn in ('save:0','expand'):""","""      elif t.locator('[data-stock=tools]:visible').count():
       check(k+'-items')
       click('[data-stock=tools]')
       assert t.locator('[data-stock=tools]').get_attribute('aria-expanded')=='true'
      for btn in ('save:0','expand'):""")
replace("""     if k in ('store','shop') and t.locator('[data-stock="tab:0"]:visible').count():""","""     if k in ('store','shop') and t.locator('[data-stock=tools]:visible').count():
      click('[data-stock=tools]')
      assert t.locator('[data-stock=tools]').get_attribute('aria-expanded')=='false'
     if k in ('store','shop') and t.locator('[data-stock="tab:0"]:visible').count():""")
if '--intake' in sys.argv:
    replace('inspect="""async()=>{', '''sizes=[x for x in sizes if x[0] in (568,1280,1366,1920)]
extras=[x for x in extras if x[0] in (1093,2560)]
inspect="""async()=>{''')
exec(compile(src,'tests/screens7.py (current controls)','exec'))
