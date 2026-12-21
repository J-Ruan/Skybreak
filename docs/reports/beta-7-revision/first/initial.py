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
exec(compile(code.replace("tap('mode-'+mode);before=assets();tap('start')",hook),'tests/paths7.py','exec'))
