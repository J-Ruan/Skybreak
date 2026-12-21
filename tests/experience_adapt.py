"""Legacy UI scripts, same assertions and timing limits with the current visible controls."""
import sys
from pathlib import Path
case=sys.argv.pop(1)
folder=Path('docs/handoff')
rev=folder/'beta-7-revision'
sys.path.insert(0,str(rev))
test={'edge':folder/'beta-7-final/edge.py','probe':rev/'probe.py',
      'press':'tests/press7r.py','guards':'tests/guards7r.py',
      'short':'tests/experience_paths.py'}
src=Path(test[case]).read_text()
def adapt(a,b,n=1):
 global src
 assert src.count(a)==n,a
 src=src.replace(a,b)
def settings(indent):
 return ('\n'+indent).join(["if not t.locator('[data-do=settings]:visible').count():t.tap('[data-do=extras]')",
               "t.tap('[data-do=settings]:visible');t.tap('[data-do=layout]')"])
if case=='edge':
 adapt("  tap('settings');tap('layout')\n  #", "  "+settings('  ')+"\n  #")
 adapt(" tap('settings');tap('layout')", " "+settings(' '))
 adapt("edit('save');", "edit('save');t.wait_for_selector('#layout7',state='hidden');",2)
 adapt("tap('back')","tap('back')\n  if js(\"panel==='extras'\"):tap('back')")
 adapt("  res['rows'].append(entry)", """  assert entry['mode']=='classic' and entry['left']=='left' and visible(hit)
  assert not entry['hits'] and entry['radar'] and all(v['target'] is None for v in entry['radar'])
  res['rows'].append(entry)""")
 src+="""
assert len(res['rows'])==3 and res['rows'][0]['afterTap'][0]=='play'
a=res['overlap']['fire'];b=res['overlap']['message']
assert min(a['right'],b['right'])<=max(a['left'],b['left']) or min(a['bottom'],b['bottom'])<=max(a['top'],b['top'])
"""
elif case=='probe':
 adapt("document.querySelector('#sortie').scrollTop","document.querySelector('#dispatch').scrollTop")
 adapt('t.tap("[data-edit=save]")','t.tap("[data-edit=save]");t.wait_for_selector("#layout7",state="hidden")',src.count('t.tap("[data-edit=save]")'))
elif case=='press':
 adapt("'[data-base=roles]'","'#navigation [data-base=roles]'")
 adapt('press(sel,32)','press(sel,44 if "mode-classic" in sel else 32)')
 adapt("t.tap('[data-do=settings]');t.tap('[data-do=layout]')",settings(' '))
elif case=='guards':
 adapt("edit('save');js('manifest.flush()');saved=", "edit('save');t.wait_for_selector('#layout7',state='hidden');js('manifest.flush()');saved=")
 adapt(" tap('layout');reopened=", " assert set(saved['landscape']['positions'])==set(keys)\n tap('layout');reopened=")
elif case=='short':
 # Apply the 568 landscape assertions to each of the nine migrated entry flows.
 from probe import BUTTON,visible
 sys.argv[2:2]=['568x320','touch']
 hook="""  def hit(k):
   sel='[data-do="'+k+'"]'
   item=js(BUTTON,sel)
   item['scroll']=js("()=>{const e=$('#dispatch');return [e.scrollTop,e.clientHeight,e.scrollHeight,$('#modes').getBoundingClientRect().bottom]}")
   x0,y0,w0,h0=item['rect']
   print(tag,k,item['rect'],item['scroll'],flush=True)
   data.setdefault('entry',{})[tag]=item
   (out/'entry.json').write_text(json.dumps(data['entry'],ensure_ascii=False))
   assert visible(item) and w0>=44 and h0>=44 and y0>=0 and y0+h0<=320
   if k=='start':assert item['scroll'][0]==0 and y0>=item['scroll'][3]-.1
   t.touchscreen.tap(*item['center'])
  before=assets()
"""
 adapt("  before=assets()\n  base=",hook+"  base=")
 adapt("if mode=='range':tap('warmup')","if mode=='range':hit('warmup')")
 adapt("   tap('start')","   hit('start')")
 adapt("tap('creative');tap('mode-'+mode)","tap('creative');hit('mode-'+mode)")
exec(compile(src,str(test[case])+' (visible controls)','exec'))
