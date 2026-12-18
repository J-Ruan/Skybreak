"""UI, deterministic formal draw, real 10 ms controls and collision, cross-origin restore."""
from enter8 import enter8
from test_bundle import root,which,sync_playwright
from sys import argv
import json
folder=root/'phase7'
folder.mkdir(exist_ok=True)
old=json.loads((root/'phase6/legacy.json').read_text())
old.update(version=2,coins=8158,capacity=90,safeSize=3,inbox=[],returns=[],epoch=1,sold={},kit=[],insured=[],plans=[None]*3,recent=None,history=[],operator=0,stats=[dict(runs=1,wins=0,uses=0) for _ in range(8)])
old['stock'][1].update(locked=True,mods={'sight':dict(key='dot',owner='old',pid='red-02',n=1)})
old['stock'][0]['mods']['sight']['favorite']=True
blob=json.dumps(old,ensure_ascii=False,indent=2)
if '--capture' in argv:(folder/'test6.json').write_text(blob+'\n')
walk=(root/'test_raid_walk.js').read_text().replace("let q=goal===","let q=goal==='story'?missions.objective():goal===")
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=which('chromium'))
 errors=[]
 def page(site):
  c=b.new_context(offline=True,viewport=dict(width=1600,height=900))
  c.add_init_script("""const nextFrame=requestAnimationFrame.bind(window);requestAnimationFrame=f=>f.name==='loop'?0:nextFrame(f);
   const random7=crypto.getRandomValues.bind(crypto);
   crypto.getRandomValues=v=>v.length===1&&v instanceof Uint32Array?(v[0]=0,v):random7(v);
   let rng=4091;Math.random=()=>(rng=(Math.imul(rng,1664525)+1013904223)>>>0)/4294967296""")
  url='https://'+site+'.test/Skybreak.html'
  c.route(url,lambda r:r.fulfill(content_type='text/html; charset=utf-8',body=(root/'Skybreak.html').read_bytes()))
  t=c.new_page();t.on('pageerror',lambda e:errors.append(str(e)))
  t.on('console',lambda e: print(e.text[:180]) if e.type=='warning' and not 'WebGL' in e.text and 'deprecated' not in e.text else None)
  t.set_default_timeout(12000);t.goto(url);enter8(t)
  return t
 t=page('old')
 def js(*args):return t.evaluate(*args)
 def do(k,attr='do'):
  t.locator(('#modal ' if js('modal.open') else '')+'[data-'+attr+'="'+k+'"]:visible').first.click()
 def capture(name):
  if '--capture' in argv:
   if js("state==='play'"):js("render(.016)")
   t.screenshot(path=str(folder/(name+'.jpg')),quality=92)
 def wait(v):
  t.wait_for_function(v)
 def load():
  assert js("manifest.refresh()")
  js("""async()=>{await prepare();lobby.frame(performance.now()+500);await portraits.ready();lobby.frame(performance.now()+3000);lobby.update()}""")
 def navigate(goal,**kw):
  d=js(walk,dict(goal=goal,**kw))
  print(goal,d['result'],d['time'],d['hp'],d['at'],d['msg'],flush=True)
  return d
 js("s=>localStorage.setItem('skybreak.manifest.2',s)",blob)
 t.reload();enter8(t);load()
 print('migration',js('[manifest.status(),manifest.data.rev,pref.quality]'),errors,flush=True)
 assert js("manifest.data.migrated&&manifest.data.capacity===90&&manifest.data.safeSize===3&&manifest.data.book.xp===0")
 assert js("localStorage.getItem('skybreak.manifest.2.backup')")==blob
 capture('migration')
 do('roles','base');do('role2','base');wait("manifest.data.operator===2");do('base','base')
 js("""async()=>{let pid=manifest.data.stock[0].pid;for(const op of ['star','equip','policy'])await confirmDeal(quoteDeal({op,pid}));lobby.update()}""")
 do('archive','base');do('d7:tab:1');do('d7:track:1')
 wait('manifest.data.book.track===1');capture('tracking')
 do('d7:start:1');t.fill('#seed','333');do('launchRaid')
 wait("state==='play'")
 assert js("s.raid.practice&&s.run.practice")
 js("pause();act('menu');act('abandonRun')")
 assert js("manifest.data.book.xp===0&&manifest.data.book.serial===0&&manifest.data.coins===8158")
 print('PASS practice x1')
 do('menu')
 do('d7:start:1');do('launchRaid');wait("state==='play'")
 print('seed',js("[s.raid.seed,s.raid.practice,manifest.data.flight?.id,activeGun().rounds,s.run.chapter]"))
 assert js("!s.raid.practice&&s.run.chapter===1&&activeGun().rounds===17")
 t.keyboard.down('f')
 js("for(let i=0;i<155&&state==='play';i++)tick(.01)")
 t.keyboard.up('f')
 print('first',js("[panel,G.focus?.id]"))
 assert js("G.focus?.id==='Start0'")
 js("closePack()")
 navigate('story',stop=True)
 t.keyboard.down('f')
 js("for(let n=0;n<60;n++)tick(.01)")
 capture('hx17')
 js("for(let n=0;n<72;n++)tick(.01)")
 t.keyboard.up('f')
 print('device',js("[s.mission.stage,s.msg,state,G.bag.map(o=>o?.evidence)]"))
 assert js("s.mission.stage===1&&G.bag.some(o=>o?.evidence==='black')")
 for target in ['near','gold']:
  result=navigate(target,distance=21,sidearm=True,heal=True)
  print('search',js("[s.run.boxes,G.focus?.id]"))
  assert result['result']=='pouch'
  if target=='near':
   loc=js("G.focus.items.find(o=>o.key==='aid').uid")
   t.click('[data-cell="n'+str(loc)+'"]');t.click('[data-bag=take]')
  js("closePack()")
 d=navigate('normal',distance=18,sidearm=True,heal=True)
 print('interaction counters',d['counts'])
 assert d['counts']['search']==3 and d['counts']['heal']>=1 and js("s.run.boxes.join()==='Start0,Z13,L4'")
 print('outcome',js("[s.raid.receipt?.reason,manifest.status(),manifest.data.book.story,s.freeze?.failure,manifest.data.last?.total]"),errors,flush=True)
 assert d['result']=='撤离成功' and js("manifest.data.book.story===1")
 capture('earnings')
 do('d7:read:1');capture('report')
 do('d7:tab:1');do('d7:claim:c1');wait('manifest.data.book.claims.c1')
 do('d7:wear:badge:c1');wait("manifest.data.book.gear.badge==='回声'")
 capture('badge')
 do('d7:close')
 js("""async()=>{lobby.update();lobby.view.show(manifest.data.operator,primaryGun(),bench.read(primaryGun()),kitOf(manifest.data));
  await portraits.ready();lobby.view.paint(2.47,-.16,0,0,0)}""");capture('awarded')
 js('depot.open()');do('journal','stock')
 with t.expect_download() as event:do('download','stock')
 data=event.value.path().read_bytes()
 expected=js('manifest.data')
 gun=next(o for o in expected['stock'] if o['pid']==old['stock'][0]['pid'])
 assert gun['rounds']==d['ammo'] or js("s.run.guns.scar.shots===17-"+str(gun['rounds']))
 assert gun['mods']['sight']['favorite'] and gun['mods']['sight']['pid']==old['stock'][0]['mods']['sight']['pid']
 assert js("manifest.data.stock.find(o=>o.pid==='dc0ceeb996fa1b8eea0215eab0e39cca').favorite")
 print('saved',[(o['pid'],o.get('rounds')) for o in expected['stock'] if o['key']=='w3'],len(data))
 t.reload();enter8(t);assert js("manifest.refresh()") and js("manifest.data")==expected
 t.context.close()
 t=page('new');js("depot.open()")
 def upload():
  do('journal','stock')
  t.set_input_files('#importFile',dict(name='full.json',mimeType='application/json',buffer=data))
  wait("!!document.querySelector('[data-stock=confirm]')")
 empty=js("manifest.backup()");upload();capture('preview');do('cancel','stock')
 assert js("manifest.backup()")==empty
 upload();do('confirm','stock')
 if js("!!document.querySelector('[data-stock=replace]')"):do('replace','stock')
 wait("manifest.data.book.story===1")
 for _ in range(2):
  t.reload();enter8(t);assert js('manifest.refresh()')
  got=js('manifest.data');expected['rev']=got['rev'];assert got==expected
 js('lobby.update()');do('archive','base');do('d7:tab:1')
 assert not t.locator('[data-do="d7:claim:c1"]').count()
 capture('restored');do('d7:start:2');wait("panel==='outfit'")
 assert js('contract===0&&manifest.data.book.track===2')
 assert not errors,errors
 print('PASS restore all business fields equal except rev, double reload, no repeat, chapter 2 ready')
 b.close()
