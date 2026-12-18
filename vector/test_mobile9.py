"""Touch, modal and hit-area coverage on the production DOM and renderer."""
from rig9 import *
with rig((1366,768),touch=True) as (t,js,snap):
 cdp=t.context.new_cdp_session(t)
 js("pref.mute=true;pref.flash='weak';pref.reduced=true")
 for w,h in [(390,844),(844,390),(1366,768),(1600,900)]:
  t.set_viewport_size(dict(width=w,height=h))
  js("resize();home();lobby.frame(performance.now())")
  for mode in ['classic','royale','defuse']:
   t.tap('[data-do=mode-'+mode+']')
   missing=js("""()=>[...$$('#modes button'),$('#start')].filter(b=>{
     const r=b.getBoundingClientRect();
     return r.left<0||r.right>innerWidth||r.bottom>innerHeight||document.elementFromPoint(r.x+r.width*.5,r.y+r.height*.5)?.closest('button')!==b
   }).map(b=>b.dataset.do)""")
   print(w,h,mode,'covered',missing,flush=True)
   if missing:
    shot(t,'blocked',False)
    print(js("""()=>[...$$('#modes button'),$('#pose'),$('#sortie')].map(b=>{
     const r=b.getBoundingClientRect();return [b.dataset.do,r.toJSON(),document.elementFromPoint(r.x+r.width*.5,r.y+r.height*.5)?.outerHTML.slice(0,115)]
    })"""))
   assert not missing
  if w>900:continue
  t.tap('#start')
  t.tap('[data-do=trial9-10]')
  t.wait_for_function("state==='play'")
  assert js("!manifest.data.active&&s.match.practice&&s.match.live===false")
  shot(t,'phone'+str(w))
  t.tap('[data-key=KeyB]')
  t.tap('[data-do=buy9-8]')
  t.tap('[data-do=skip9]')
  js("tick(.01);render(.01)")
  assert js("s.match.live&&p.mode===8&&!s.registered")
  def pos(sel,id):
   r=t.locator(sel).bounding_box()
   return dict(x=r['x']+r['width']/2,y=r['y']+r['height']/2,id=id)
  def dispatch(event,*points):cdp.send('Input.dispatchTouchEvent',dict(type=event,touchPoints=list(points)))
  stick,fire=pos('#pad',1),pos('[data-touch=fire]',2)
  dispatch('touchStart',stick)
  stick['y']-=32;dispatch('touchMove',stick)
  dispatch('touchStart',stick,fire);js("advance8(27)")
  print('multi',w,js('[input.y,input.fire,s.run.shots,p.move]'),flush=True)
  assert js("input.fire&&input.y&&s.run.shots>0&&p.move>0")
  dispatch('touchEnd')
  t.tap('[data-key=KeyM]')
  print('map',js("[state,panel,$('#map9')?.getBoundingClientRect(),$('#map9')?.parentElement.id]"),flush=True)
  t.tap('#map9',timeout=4500)
  assert js("!!s.match.pin")
  t.keyboard.press('Escape')
  assert js("state==='play'&&!input.use")
  js("window.dispatchEvent(new Event('blur'))")
  assert js("state==='paused'&&!input.fire&&!input.y")
  t.tap('[data-do=continue]')
  t.tap('[data-do=pause]');t.tap('[data-do=quit9]');t.tap('[data-do=menu]')
  assert js("!s.match&&!manifest.data.book.serial")
 print('PASS viewpoints, real touch, two pointers, blur, Escape')
