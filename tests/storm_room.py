"""Room integration on unmodified HTML, via the same fresh profile as the first three rooms."""
from pathlib import Path
init=Path('tests/storm_slice.py').read_text().split("  snap('01')")[0]
exec(init+'''
  t.set_default_timeout(11000)
  def openpage(name):
   btn='[data-base='+name+']:visible'
   if not t.locator(btn).count():hit('[data-do=extras]')
   hit(btn)
  def room(k,frame):
   wait("document.body.dataset.station==='"+k+"'||document.querySelector('[role=alert]')?.innerText.includes('错误')")
   snap(frame)
   print(js("({room:harborRooms.active,n:harborRooms.scene.children.length,resources:display.info.memory,buttons:[...modal.querySelectorAll('button')].filter(e=>e.offsetWidth).map(e=>[e.textContent,e.dataset.stock||e.dataset.do])})"),flush=True)
  def stock(k):hit('[data-stock="'+k+'"]')
  def back():
   wait("!modal.open&&!harborRooms.active");assert not js("!!document.body.dataset.station")
  openpage('store');room('case','04')
  stock('close');back()
  openpage('shop');room('shop','05')
  if not t.locator('[data-stock=buy]:visible').count():stock('tab:2')
  assert js("document.querySelector('#subtotal').textContent.includes('8,531')")
  stock('buy');stock('cancel');assert js('manifest.data.coins===10000')
  stock('buy');stock('confirm');wait("manifest.data.coins<10000")
  assert js('manifest.data.coins===8531&&manifest.data.stock[0].key==="w0"')
  stock('close');back()
  openpage('store');room('case','04-item');stock('close');back()
  openpage('archive');hit('nav [data-do="d7:tab:1"]');room('casefile','06')
  hit('[data-do="d7:chapter:5"]');wait("harborRooms.active==='casefile/5'")
  hit('[data-do="d7:close"]');back()
  hit('#start');room('port','07')
  hit('[data-do="practice"]')
  for idx in (7,0):
   t.select_option('#weather8',str(idx))
   t.wait_for_function("harborRooms.active==='port/'+climate.names["+str(idx)+"]")
   assert js("document.querySelector('.weatherTag').textContent===portUI.outlook().initial")
   snap('07-'+str(idx))
  hit('[data-do=back]');back()
  assert js("manifest.data.coins===8531&&!manifest.data.active")
  assert not info['errors'],info['errors']
 except Exception:
  print(js("({panel,pos:modal.innerText.slice(0,850),station:document.body.dataset.station})"),flush=True)
  t.screenshot(path=out/'last.jpg',quality=95)
  raise
 finally:
  info['events']=js('window.routeLog');print(info['errors'],info['warnings'][:5],flush=True)
  (out/'steps.json').write_text(json.dumps(info,ensure_ascii=False,indent=1))
  b.close()
''')
