"""Use live7's compositor and actual destination tap once per view. Record trusted
input, camera metadata and raw screenshots in the same navigation, with no
changes to HTML, RAF, storage, menu state or the match."""
from pathlib import Path
import sys
src=Path('tests/live7.py').read_text()
w,h=map(int,sys.argv[4].split('x'))
src=src.replace("w,h=(320,568) if mode=='cold' else (844,390)","w,h="+str((w,h)))
src=src.replace(" note('cover');",''' js("""()=>{
   window.traceA=[];
   for(const key of ['keydown','pointerdown','pointerup','click','input'])document.addEventListener(key,e=>{
     const b=e.target.closest('button,input,select');
     traceA.push([e.timeStamp+performance.timeOrigin,performance.now()+performance.timeOrigin,e.type,e.isTrusted,e.key||b?.dataset.base||b?.dataset.do||b?.dataset.stock||b?.id,e.clientX,e.clientY])
   },true)
 }""")
 note('cover');''')
route="""
 new=mode=='after'
 shots=out/'images';shots.mkdir()
 data['views']={}
 def record(key,zone=None):
  if new and zone:t.wait_for_function("document.body.dataset.station==='"+zone+"'")
  note(key)
  v=js('''()=>({at:Date.now(),quality:pref.quality,mode:menuMode,coins:manifest.data.coins,
    primary:primaryGun(),operator:manifest.data.operator,display:[display.domElement.width,display.domElement.height],
    port:document.body.dataset.station,seed:typeof seedText==='undefined'?'':seedText,
    actual:s.climate?.seed,weather:panel==='outfit'?portUI.outlook():null,scene:lobby.view?.bay.children.map(o=>o.name).filter(Boolean),
    memory:display.info.memory,calls:display.info.render.calls,sound:Sound.stats(),
    meshes:typeof harborRooms==='undefined'?[]:harborRooms.scene?.children.at(-1).children.map(o=>o.name).filter(Boolean),
    pose:lobby.view?.cam.matrixWorld.elements,frame:performance.now(),gl:display.getContext().getError()})''')
  assert v['gl']==0,v
  data['views'][key]=v
  t.screenshot(path=shots/(key+'.jpg'),quality=97)
 def nav(key):tap('#navigation [data-base='+key+']')
 def stock(k):tap('[data-stock="'+k+'"]')
 def slide(x,y,dx,dy):
  for i in range(9):
   c.send('Input.dispatchTouchEvent',dict(type='touch'+('Move' if i else 'Start'),touchPoints=[dict(x=x+dx*i/8,y=y+dy*i/8,id=1)]))
   t.wait_for_timeout(49)
  c.send('Input.dispatchTouchEvent',dict(type='touchEnd',touchPoints=[]))
  note('rotate')
 record('01')
 nav('roles');t.wait_for_timeout(1350);record('02')
 if t.locator('#pose [data-base=inspect]:visible').count():tap('#pose [data-base=inspect]')
 elif t.locator('[data-do=extras]:visible').count():act('extras');tap('#modal [data-base=inspect]')
 t.wait_for_timeout(540);note('inspect')
 tap('#recruit [data-base=base]')
 tap('#rackLaunch')
 t.wait_for_selector('#rack[open] #inventory [data-id]')
 t.wait_for_function("!document.querySelector('#equip').disabled")
 tap('#inventory [data-id="0"]');record('03')
 r=t.locator('#bay').bounding_box()
 slide(r['x']+.34*r['width'],r['y']+.45*r['height'],r['width']*.37,19)
 if t.locator('#closer:visible').count():tap('#closer');tap('#resetBay')
 tap('#equip');t.wait_for_function("!document.querySelector('#rack').open")
 nav('store');record('04-empty','case');stock('close')
 nav('shop');stock('pick:w0');record('05','shop')
 stock('buy');stock('cancel')
 assert js('manifest.data.coins===10000')
 if t.locator('[data-stock="tab:0"]:visible').count():stock('tab:0')
 stock('filter:3');stock('pick:aid');stock('buy');stock('confirm')
 t.wait_for_function("manifest.data.stock.some(o=>o.key==='aid')")
 stock('close');nav('store')
 stock('pick:'+js("manifest.data.stock[0].pid"));record('04','case')
 stock('close');nav('archive');tap('nav [data-do="d7:tab:1"]');record('06','casefile')
 tap('[data-do="d7:close"]');act('start');act('practice')
 tap('.scenario summary')
 t.fill('#seed','73')
 t.select_option('#weather8','0')
 t.locator('#weather8').scroll_into_view_if_needed()
 record('07-clear','port')
 t.select_option('#weather8','7')
 if new:t.wait_for_function("harborRooms.active==='port/'+climate.names[7]")
 record('07','port')
 act('launchRaid');t.wait_for_function("state==='play'")
 note('combat')
 t.keyboard.down('j');t.wait_for_function("s.bullets>0");t.wait_for_timeout(710);t.keyboard.up('j')
 record('08')
 assert js('!!s.raid.practice&&s.bullets>0')
 t.keyboard.press('p');t.wait_for_function("panel==='pause'")
 act('menu');act('abandonRun');act('menu')
 t.wait_for_function("state==='menu'&&!modal.open")
 t.wait_for_timeout(890);record('09')
 assert js("manifest.data.stock.length===1&&!manifest.data.flight&&!manifest.data.active")
 data['inputs']=js("window.traceA")
"""
src=src[:src.index(" if mode=='ledger':")]+route+src[src.index(' t.wait_for_function("state===\'menu\'")'):]
src=src[:src.index("ff('-safe'")]
src=src.replace("out.mkdir(parents=True)","out.mkdir(parents=True,exist_ok=False)")
exec(compile(src,'tests/live7.py (seven rooms)','exec'))
