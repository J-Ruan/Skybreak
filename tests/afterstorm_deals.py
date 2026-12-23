"""The base now uses a kit tab. Preserve old anonymous transactions and their checks.
Only navigate the affected visible tab for the exact missing or hidden control.
"""
from pathlib import Path
import sys

case=sys.argv[2]
if case in ('block','duel'):
    import runpy
    runpy.run_path('tests/experience_deals.py',run_name='__main__')
    raise SystemExit(0)
assert case in ('safe','backup','policy','death','fee')
path=Path('tests/experience_bounds.py' if case=='fee' else 'tests/experience_deals.py')
source=path.read_text()
old="""  def f(k):t.locator('[data-stock="'+k+'"]:visible').first.click()"""
assert source.count(old)==1
source=source.replace(old,"""  def kit_tab():
   el=t.locator('[data-stock="tools"]:visible,[data-stock="tab:1"]:visible').first
   text=el.inner_text().strip()
   assert text in ('出战','整备与预设')
   if el.get_attribute('aria-expanded')!='true':el.click()
   print('navigation', text,flush=True)
  def f(k):
   target=t.locator('[data-stock="'+k+'"]:visible').first
   if not target.count() and (k in ('basic','safe','expand','outfit') or k.startswith(('fill:','save:','locate:'))):
    kit_tab()
   target.click()""")
if case!='fee':
    old="t.click('.stockOptions:has([data-stock="
    assert source.count(old)==3
    source=source.replace(old,"kit_tab();"+old)
exec(compile(source, str(path)+' (visible kit tab)', 'exec'))
