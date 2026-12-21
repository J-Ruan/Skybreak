"""Independent, anonymous touch replay. Run in checkout root, argument is a fresh output directory."""
import hashlib,sys,json
from pathlib import Path
sys.path[:0]=['tests','docs/handoff/beta-7-revision']
from rig8 import rig
from probe import BUTTON,TEXT,move,visible,swipe
out=Path(sys.argv[1]);out.mkdir(parents=True)
game=Path(sys.argv[2]) if len(sys.argv)>2 else Path('dist/Skybreak.html')
res=dict(html=hashlib.sha256(game.read_bytes()).hexdigest(),rows=[])
def save():(out/'result.json').write_text(json.dumps(res,ensure_ascii=False,indent=1))
def shot(name):t.screenshot(path=out/(name+'.png'))
def tap(key):t.tap('[data-do='+key+']')
def edit(key):t.tap('[data-edit='+key+']')
for w,h in [(844,390),(568,320),(320,568)]:
 with rig((w,h),True,game) as (t,js,_):
  t.set_default_timeout(45000)
  tap('settings');tap('layout')
  # Save left handed with the actual editor, then enter the classic game normally.
  edit('hand');edit('save');tap('back')
  tap('mode-classic')
  shot(f'{w}-base')
  hit=js(BUTTON,'#start')
  if w==568:
   swipe(t,453,208,453,98)
   shot('568-scrolled')
  t.tap('#start')
  t.wait_for_function("state==='play'")
  js('()=>{advance8(20);render(.02)}')
  shot(f'{w}-left')
  entry={'view':[w,h],'button':hit,'mode':js('s.mode'),'left':js("pref.layout7[innerWidth<innerHeight?'portrait':'landscape'].hand")}
  # Detect the actual two-dimensional radar draw on the HUD and test
  # which real DOM element receives taps at the radar coordinates.
  entry['radar']=js("""()=>{
    const old=ctx.clip,rows=[];
    ctx.clip=function(...args) {
      let t=ctx.getTransform(),x=t.e,y=t.f;
      const el=document.elementFromPoint(x,y)?.closest('button');
      rows.push({x,y,target:el?.dataset.do||el?.dataset.touch||el?.id||null});
      return old.apply(this,args)
    };
    try{drawHUD()}finally{delete ctx.clip}
    return rows
  }""")
  entry['pause']=js(BUTTON,'#overlay [data-do=pause]')
  entry['more']=js(BUTTON,'#overlay [data-touch=more]')
  entry['hits']=[q for q in js(TEXT.replace("[data-touch],#ability,#commands9 button","#overlay button,#pad")) if q['hits']]
  print(w,entry['radar'],entry['hits'][:3],flush=True)
  res['rows'].append(entry)
  save()
  if w==844:
   x,y=[entry['radar'][0][k] for k in ('x','y')]
   t.touchscreen.tap(x,y);t.wait_for_timeout(220)
   entry['afterTap']=js('[state,panel]');shot('844-tap');save()
with rig((320,568),True,game) as (t,js,_):
 tap('settings');tap('layout')
 res['move']=move(t,'fire',170,162);shot('320-move')
 edit('save');tap('layout')
 res['overlap']=js("""()=>{
   const q=document.querySelector('[data-move=fire]').getBoundingClientRect();
   const o=document.querySelector('#layout7 output').getBoundingClientRect();
   return {fire:q.toJSON(),message:o.toJSON(),value:pref.layout7}
 }""")
 shot('320-reopen')
 print('move:',res['move'],res['overlap'],flush=True);save()
