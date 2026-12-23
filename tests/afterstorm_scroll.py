"""Short portrait. No element.tap auto-scroll or injected game state."""
from pathlib import Path
init=Path('tests/storm_slice.py').read_text().split("  snap('01')")[0]
exec(init+'''
  hit('#navigation [data-base=roles]')
  wait("front.classList.contains('gallery')")
  t.wait_for_timeout(1200)
  def inspect():
   return js("""()=>{
     const n=document.querySelector('#identity'),b=n.querySelector('[data-base=drill]'),p=n.getBoundingClientRect(),r=b.getBoundingClientRect()
     return {top:p.y,bottom:p.bottom,x:r.x+r.width/2,y:r.y+r.height/2,h:r.height,w:r.width,
       scroll:n.scrollTop,max:n.scrollHeight-n.clientHeight,hit:[[.5,.5],[3/r.width,.5],[1-3/r.width,.5],[.5,3/r.height],[.5,1-3/r.height]].map(([u,v])=>b.contains(document.elementFromPoint(r.x+u*r.width,r.y+v*r.height)))}
    }""")
  info['initial']=q=inspect()
  snap('before')
  if not all(q['hit']):
   c=t.context.new_cdp_session(t)
   for i in range(9):
    c.send('Input.dispatchTouchEvent',dict(type='touchMove' if i else 'touchStart',touchPoints=[dict(x=q['x'],y=q['bottom']-80-i*11,id=1)]))
    t.wait_for_timeout(55)
   c.send('Input.dispatchTouchEvent',dict(type='touchEnd',touchPoints=[]))
   t.wait_for_timeout(750)
  info['scrolled']=v=inspect()
  print(q,v,flush=True)
  snap('after')
  assert all(v['hit']) and v['h']>=44 and v['w']>=44
  t.touchscreen.tap(v['x'],v['y'])
  wait("state==='play'&&s.lab?.training")
  snap('range')
  assert js("manifest.data.coins===10000&&!manifest.data.active&&!manifest.data.flight&&s.skill.id===0")
  assert js("routeLog.filter(e=>e[2]==='click'&&e[3]&&e[4]==='drill').length===1")
 finally:
  info['events']=js('window.routeLog')
  (out/'scroll.json').write_text(json.dumps(info,ensure_ascii=False,indent=1))
  b.close()
''')
