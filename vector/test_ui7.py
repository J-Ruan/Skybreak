"""Real UI, touch emulation and same-origin upgrade on the exact uploaded HTML."""
from enter8 import enter8
from test_bundle import root,which,sync_playwright
from sys import argv
from subprocess import check_output
folder=root/'phase7'
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=which('chromium'))
 errors=[]
 c=b.new_context(offline=True,has_touch=True,viewport=dict(width=1600,height=900))
 c.add_init_script('const next7=requestAnimationFrame.bind(window);requestAnimationFrame=f=>f.name==="loop"?0:next7(f)')
 url='https://upgrade.test/game'
 src=check_output(['git','show','d42a7f5:vector/Skybreak.html'],cwd=root)
 c.route(url,lambda r:r.fulfill(content_type='text/html; charset=utf-8',body=src))
 t=c.new_page()
 t.on('pageerror',lambda e:errors.append(str(e)))
 js=t.evaluate
 def snap(name):
  if '--capture' in argv:t.screenshot(path=folder/(name+'.jpg'),quality=93)
 t.goto(url)
 js("v=>localStorage.setItem('skybreak.manifest.2',v)",(folder/'test6.json').read_text())
 t.reload();js("depot.open()")
 t.tap('.tile');snap('before')
 old=js("manifest.data.stock")
 src=(root/'Skybreak.html').read_bytes()
 t.reload();enter8(t);js('depot.open()')
 t.tap('.tile');snap('after')
 assert js("manifest.data.stock")==old
 t.tap('[data-stock=close]')
 js("""async()=>{
   await prepare();pref.quality='low';pref.reduced=true;resize();lobby.frame(performance.now()+2500);
   await portraits.ready();lobby.frame(performance.now()+3000);lobby.update()
 }""")
 for w,h in [(1600,900),(1366,768),(844,390),(390,844)]:
  t.set_viewport_size(dict(width=w,height=h))
  js('resize();lobby.view.paint(2.47,-.2,0,0,0);lobby.update()')
  snap('base'+str(w))
  t.tap('[data-base=archive]')
  t.wait_for_selector('.files7')
  for j in [0,2,3,4,5,6,7,1]:
   t.tap('[data-do="d7:tab:'+str(j)+'"]')
   assert js("()=>$('.files7').scrollWidth<=$('.files7').clientWidth+1&&$('.paper7').scrollWidth<=$('.paper7').clientWidth+1"),(w,j)
   if j==1:snap('archive'+str(w))
  t.tap('[data-do="d7:close"]')
  if w<1000:
   t.tap('[data-base=shop]')
   t.tap('[data-stock="filter:0"]')
   js("$('#tiles').scrollTop=75")
   t.tap('[data-stock="pick:w3"]')
   top=js("$('#tiles').scrollTop")
   snap('item'+str(w))
   t.tap('[data-stock=buy]');snap('confirm'+str(w))
   t.tap('[data-stock=cancel]');t.tap('[data-stock="tab:0"]')
   assert js("$('#tiles').scrollTop")>=top
   t.tap('[data-stock=close]')
  print('PASS archive all tabs, responsive',w,h,flush=True)
 assert not errors,errors
 b.close()
