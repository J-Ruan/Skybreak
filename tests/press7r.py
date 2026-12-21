"""Sample the entire touch transition in CSS pixels, including the held state."""
import hashlib,sys,json
from pathlib import Path
from rig8 import rig
sys.path.insert(0,'docs/handoff/beta-7-revision')
from probe import BUTTON,visible
out=Path(sys.argv[1]);out.mkdir(parents=True)
src=Path(sys.argv[2])
d=dict(html=hashlib.sha256(src.read_bytes()).hexdigest(),rows=[])
with rig((568,320),True,src) as (t,js,_):
 c=t.context.new_cdp_session(t)
 def send(on,x,y):
  c.send('Input.dispatchTouchEvent',dict(type='touchStart' if on else 'touchEnd',
    touchPoints=[dict(id=1,x=x,y=y)] if on else []))
 def press(sel,minimum):
  t.locator(sel).scroll_into_view_if_needed()
  a=js(BUTTON,sel)
  row=dict(selector=sel,min=minimum,before=a,during=[],release=[])
  def sample():
   hit=js(BUTTON,sel)
   hit['style']=js("sel=>{const s=getComputedStyle($(sel));return [s.scale,s.filter,$(sel).matches(':active')]}",sel)
   return hit
  send(True,*a['center'])
  for delay in [10,45,85,120]:
   t.wait_for_timeout(delay);row['during'].append(sample())
  send(False,*a['center'])
  for delay in [5,65,150]:
   t.wait_for_timeout(delay);row['release'].append(sample())
  row['pass']=all(visible(b) and min(b['rect'][2:])>=minimum for b in [a,*row['during'],*row['release']])
  print(sel,row['pass'],[b['rect'][2:4] for b in row['during']],flush=True)
  d['rows'].append(row);(out/'press.json').write_text(json.dumps(d,ensure_ascii=False))
 for sel in ['[data-base=roles]','#navigation [data-base=base]','[data-do=mode-classic]']:press(sel,32)
 t.tap('[data-do=settings]');t.tap('[data-do=layout]')
 press('[data-move=fire]',44)
assert all(x['pass'] for x in d['rows'])
