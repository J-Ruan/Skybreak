"""Short landscape through all six actual launches. Preserve the account assertions in paths7."""
from pathlib import Path
import sys
code=Path('tests/paths7.py').read_text().replace('(844,390)','(568,320)').replace('timeout(20000)','timeout(60000)')
sys.path.insert(0,str(Path('docs/handoff/beta-7-revision').resolve()))
from probe import BUTTON,visible
hook="""tap('mode-'+mode);before=assets()
  hit=js(BUTTON,'#start')
  hit['scroll']=js("()=>{const e=$('#sortieOptions');return [e.scrollTop,e.clientHeight,e.scrollHeight,e.getBoundingClientRect().bottom]}")
  print(tag,'start',visible(hit),hit['rect'],hit['scroll'],flush=True)
  data.setdefault('entry',{})[tag]=hit
  (out/'entry.json').write_text(json.dumps(data['entry'],ensure_ascii=False))
  x,y,w,h=hit['rect']
  assert w>=44 and h>=44 and visible(hit) and y>=hit['scroll'][3]-.1 and y+h<=320
  t.touchscreen.tap(*hit['center'])"""
assert code.count("tap('mode-'+mode);before=assets();tap('start')")==1
# On a shallow display the team dialog has to scroll to reach Fight.
# Wait for that scroll to settle before sampling the actual tap.
code=code.replace("if mode=='team':tap('fight')","""if mode=='team':
   t.locator('[data-do=fight]').scroll_into_view_if_needed()
   sample=js(BUTTON,'[data-do=fight]');print('fight',sample,flush=True)
   assert visible(sample)
   t.touchscreen.tap(*sample['center'])
   t.wait_for_timeout(350);print('dispatched',js('[state,panel]'),flush=True)""")
code=code.replace(' t.set_default_timeout(60000)', ''' t.set_default_timeout(60000)
 t.on('console',lambda e:print(e.type,e.text[:700],flush=True) if e.type=='warning' else None)
 js("()=>{const warn=console.warn;console.warn=(...items)=>warn(...items.map(x=>x?.stack||x))}")''')
code=code.replace("  t.wait_for_function(\"state==='play'\")", '''  t.wait_for_function("state==='play'||panel==='error'")
  if js("panel==='error'"):
   t.screenshot(path=out/'failed.jpg')
   raise RuntimeError(t.inner_text('#content'))''')
exec(compile(code.replace("tap('mode-'+mode);before=assets();tap('start')",hook),'tests/paths7.py','exec'))
