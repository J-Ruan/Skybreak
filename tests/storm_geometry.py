"""Live camera, eight crew and all primary slots. Disposable browser store.
Record projected hit regions and real trusted pointer actions distinct from rig8.
"""
from pathlib import Path
base=Path('tests/storm_slice.py').read_text().split("  snap('01')")[0]
exec(base+'''
  t.set_default_timeout(24000)
  info['points']=[];info['operators']=[];info['guns']=[]
  def point(k,important=False):
   o=t.locator(k+':visible').first
   o.scroll_into_view_if_needed()
   data=o.evaluate("""el=>{
    const r=el.getBoundingClientRect(),x=r.x,y=r.y,w=r.width,h=r.height;
    const hits=[[w/2,h/2],[3,h/2],[w-3,h/2],[w/2,3],[w/2,h-3]].map(([a,b])=>{
     const n=document.elementFromPoint(x+a,y+b);return el.contains(n)||n?.tagName
    })
    return {x,y,w,h,hits}
   }""")
   data.update(k=k,limit=44 if important else 32)
   info['points'].append(data)
  def nav(k): hit('#navigation [data-base='+k+']')
  def drag(sel):
   r=t.locator(sel).bounding_box()
   x,y=r['x']+r['width']*.27,r['y']+r['height']*.45
   t.mouse.move(x,y);t.mouse.down()
   t.mouse.move(x+r['width']*.41,y+20,steps=9);t.mouse.up()
  def stock(k):hit('[data-stock="'+k+'"]')
  point('#start',True);point('#creative')
  snap('01')
  c=t.context.new_cdp_session(t)
  # Portrait has its Change operator button over the old landscape
  # coordinates. Both fingers must begin on the live turntable.
  px,py=(w*.53,h*.344) if h>w else (w*.316,h*.415)
  info['origins']=js("""([x,y])=>[-25,25].map(d=>document.elementFromPoint(x+d,y)?.id)""",[px,py])
  assert info['origins']==['turntable']*2,info['origins']
  def pinch(name,space):
   points=[dict(id=i,x=px+space*(2*i-1),y=py) for i in (0,1)]
   c.send("Input.dispatchTouchEvent",dict(type="touch"+name,touchPoints=points if space else []))
  pinch('Start',25);pinch('Move',34);pinch('Move',104);pinch('End',0)
  wait('lobby.view.cam.position.z<5.1')
  snap('pinch')
  nav('roles')
  wait("front.classList.contains('gallery')")
  if w<1000: roleIDs=[1,0]
  else: roleIDs=[1,2,3,4,5,6,7,0]
  for i in roleIDs:
   key='#recruit [data-base=role'+str(i)+']'
   point(key);hit(key)
   t.wait_for_function("""i=>manifest.data.operator===i&&lobby.view.actor?.parent&&
   !portraits.pending.size&&document.querySelector('#identity h2').textContent===operators[i][0]""",arg=i)
   t.wait_for_timeout(1220)
   info['operators'].append(js("""()=>({id:manifest.data.operator,name:document.querySelector('#identity').innerText,cam:lobby.view.cam.position.toArray(),gun:lobby.view.actor.userData.hold.id})"""))
   snap('role-'+str(i))
  for key in ['turn','inspect','portrait','reset']:
   selector='#pose [data-base='+key+']'
   if not t.locator(selector+':visible').count():
    hit('[data-do=extras]');selector='#modal [data-base='+key+']'
   point(selector);hit(selector);t.wait_for_timeout(616);snap(key)
  hit('#recruit [data-base=base]')
  hit('#rackLaunch');wait("!document.querySelector('#equip').disabled&&document.querySelector('#rack').open")
  for i in (range(14) if w>=1000 else [0,4,10]):
   key='#inventory [data-id="'+str(i)+'"]'
   point(key);hit(key);t.wait_for_timeout(170)
   info['guns'].append(js("({slot:document.querySelector('#slot').innerText,label:document.querySelector('#specs').innerText,gl:display.getContext().getError()})"))
   if i in (0,2,4,10,13):snap('weapon-'+str(i))
   if i in (0,4,10):
    drag('#bay');hit('#closer');snap('reverse-'+str(i))
    hit('#resetBay');hit('#forge')
    hit('#inventory [data-mod]:not([disabled]):not([data-mod=""])')
    snap('parts-'+str(i));hit('#specs [data-cancel]')
  hit('#intel');snap('intel')
  hit('#arms');hit('#rackBack')
  nav('store');wait("document.body.dataset.station==='case'")
  point('[data-stock=close]');point('[data-stock=switch]')
  stock('switch');wait("document.body.dataset.station==='shop'")
  point('[data-stock="pick:w0"]')
  stock('pick:w0');point('[data-stock=buy]',True)
  stock('close')
  nav('archive');hit('nav [data-do="d7:tab:1"]')
  for i in range(1,7):
   k='[data-do="d7:chapter:'+str(i)+'"]'
   point(k);hit(k)
   t.wait_for_function("harborRooms.active==='casefile/"+str(i)+"'")
   snap('chapter-'+str(i))
  hit('[data-do="d7:close"]')
  hit('#start');wait("document.body.dataset.station==='port'")
  point('[data-do=launchRaid]',True)
  bad=[d for d in info['points'] if min(d['w'],d['h'])<d['limit']-.02 or not all(a==True for a in d['hits'])]
  print('bad',bad,flush=True)
  assert not bad and not info['errors']
 finally:
  info['events']=js('window.routeLog');print(info['errors'],flush=True)
  (out/'audit.json').write_text(json.dumps(info,ensure_ascii=False,indent=1))
  b.close()
''')
