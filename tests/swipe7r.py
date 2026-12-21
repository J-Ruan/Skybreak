"""Replay the classic touch path with event targets and optional visible retry.
Keep the first failed run separately. Do not mutate the scroll offset."""
from pathlib import Path
src=Path('tests/live7r.py').read_text()
old="""  assert visible(start)
  t.touchscreen.tap(*start['center']);note('start')
  t.wait_for_function("state==='play'||panel==='error'")"""
new="""  assert visible(start)
  js('''()=>{
    window.entryTouches=[];
    for(const type of ['pointerdown','click','pointercancel','pointerup'])
     addEventListener(type,e=>entryTouches.push([Date.now(),type,e.clientX,e.clientY,
       e.target.closest('button')?.dataset.do,e.target.closest('button')?.id,pref.difficulty,
       $('#sortie').scrollTop,$('#start').getBoundingClientRect().top]),true)
  }''')
  for i in range(2):
   start=js(BUTTON,'#start')
   assert visible(start)
   data.setdefault('positions',[]).append(start)
   t.touchscreen.tap(*start['center']);note('tap'+str(i))
   t.wait_for_timeout(1200)
   data['targets']=js('entryTouches');note('result'+str(i))
   if js("state!=='menu'||panel||!front.classList.contains('live')"):break
   if t.locator('#start').is_visible():note('retry-visible')
   else:break
  t.wait_for_function("state==='play'||panel==='error'",timeout=30000)"""
assert src.count(old)==1
exec(compile(src.replace(old,new),'tests/live7r.py','exec'))
