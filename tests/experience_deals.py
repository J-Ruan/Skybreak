"""Anonymous accounts. Buy through the store and use the same writer and quote as a player."""
import hashlib,json,sys
from pathlib import Path
from rig8 import rig,root
dest=Path(sys.argv[1]);dest.mkdir(parents=True)
source=root/'Skybreak.html'
log=dict(html=hashlib.sha256(source.read_bytes()).hexdigest(),cases={})
for case in sys.argv[2:] or ['backup','policy','safe','block','duel','death']:
 print('begin',case,flush=True)
 with rig((1366,768),False,source,auto=False) as(t,js,_):
  steps=log['cases'][case]=[]
  t.set_default_timeout(20000)
  def f(k):t.locator('[data-stock="'+k+'"]:visible').first.click()
  def act(k):t.locator('[data-do="'+k+'"]:visible').first.click()
  def deal(k):
   f(k);t.wait_for_selector('.veil')
   print(k,t.inner_text('.veil')[:115],flush=True)
   f('confirm');t.wait_for_selector('.veil',state='detached')
  def snap(label,shot=False):
   d=js("""()=>{const {coins,capacity,safeSize,stock,kit,insured,plans,history,inbox,returns,last,flight,book}=manifest.data;
    return {coins,capacity,safeSize,stock,kit,insured,plans,history,inbox,returns,last,flight,serial:book.serial,xp:book.xp}}""")
   steps.append([label,d]);(dest/'accounts.json').write_text(json.dumps(log,ensure_ascii=False))
   print(label,d['coins'],d['kit'],d['insured'],d['serial'],flush=True)
   if shot:t.screenshot(path=dest/(case+'-'+label+'.jpg'),quality=88)
   return d
  def enter():
   t.click('#enterGame');t.wait_for_selector('#introGate',state='detached')
  def store():
   t.click('#navigation [data-base=store]');t.wait_for_selector('.depot')
  enter()
  if case=='safe':
   store();t.click('.stockOptions:has([data-stock=safe]) summary');deal('safe')
   d=snap('larger',True);assert d['coins']==1200 and d['safeSize']==3
   f('expand');assert '余额不足' in t.inner_text('.statusLine') and d==snap('rejected',True)
   continue
  if case=='duel':
   u=t.context.new_page();u.goto(t.url);u.click('#enterGame');u.wait_for_selector('#introGate',state='detached')
   act('start');t.wait_for_selector('[data-do=launchRaid]');assert js('manifest.held')
   a=snap('quoted')
   u.click('#navigation [data-base=store]');u.wait_for_selector('.depot')
   text=u.inner_text('.depot');print(text[:175],flush=True)
   u.screenshot(path=dest/'busy.jpg')
   assert '只读' in text
   act('back')
   u.click('[data-stock=refresh]');u.wait_for_function("!document.querySelector('.depot').innerText.includes('只读')")
   assert snap('released')==a
   u.close();continue
  t.click('#navigation [data-base=shop]')
  f('filter:0');f('pick:w2');deal('buy');f('switch')
  a=snap('purchase');pid=a['stock'][0]['pid'];assert a['coins']<10000 and len(a['stock'])==1
  if case=='backup':
   t.click('.stockOptions:has([data-stock=expand]) summary');deal('expand')
   d=snap('larger',True);assert d['capacity']==90 and d['coins']==a['coins']-3800
   f('journal')
   with t.expect_download() as get:f('download')
   original=get.value.path().read_bytes()
   print('export',len(original),hashlib.sha256(original).hexdigest(),flush=True)
   def upload(s):t.set_input_files('#importFile',dict(name='backup.json',mimeType='application/json',buffer=s))
   upload(b'{"version":')
   t.wait_for_function("document.querySelector('#fileError').innerText.includes('未导入')")
   assert snap('malformed',True)==d
   upload(original);t.wait_for_selector('.veil');f('cancel')
   assert snap('cancel')==d
   f('journal');upload(original);f('confirm');f('replace');t.wait_for_selector('.veil',state='detached')
   assert snap('restore',True)==d
   continue
  f('pick:'+pid)
  if case=='block':
   f('lock');t.wait_for_function('manifest.data.stock[0].locked')
   f('close');act('start');act('adjustLoad');act('look0');act('toggleLoad')
   assert '已锁定' in t.inner_text('#modal footer')
   snap('locked',True);act('applyLoad')
   assert '免费出发' in t.inner_text('#modal footer')
   act('back');store();f('pick:'+pid);f('lock');t.wait_for_function('!manifest.data.stock[0].locked')
   unlocked=snap('unlocked')
   assert unlocked['stock']==[dict(a['stock'][0],locked=False)]
   f('close');act('start');act('adjustLoad');act('look0');act('toggleLoad');act('trial')
   t.wait_for_function("state==='play'&&s.mode==='range'",timeout=90000)
   t.keyboard.down('j');js('advance8(16)');t.keyboard.up('j');assert js('s.bullets>0')
   t.keyboard.press('p');act('menu');t.wait_for_function("panel==='packUI'")
   assert snap('trial',True)==unlocked
   act('applyLoad');assert '确认带入并出发' in t.inner_text('#modal footer')
   continue
  f('equip');t.wait_for_selector('[data-stock=policy]')
  t.click('.stockOptions:has([data-stock="save:0"]) summary')
  deal('save:0');deal('basic');assert not snap('basic')['kit']
  deal('fill:0');b=snap('restored');assert b['kit']==[pid] and b['coins']==a['coins']
  f('locate:'+pid);deal('policy');b=snap('insured',True)
  assert b['insured']==[pid] and b['coins']==a['coins']
  fee=js('premium(manifest.data.stock[0])')
  f('outfit');t.wait_for_selector('[data-do=launchRaid]')
  assert '实扣保费 '+str(fee) in t.inner_text('#modal footer')
  act('practice');assert '练习不扣费' in t.inner_text('#modal footer')
  act('official');snap('ready',True)
  t.locator('[data-do=launchRaid]').dblclick()
  t.wait_for_function("state==='play'",timeout=90000)
  c=snap('deploy');assert len(c['flight']['policies'])==1 and c['flight']['fee']==fee and c['coins']==b['coins']-fee
  assert not c['stock'] and c['flight']['policies'][0]['pid']==pid
  if case=='death':
   t.keyboard.down('j');js('advance8(30)');t.keyboard.up('j')
   for i in range(170):
    if not js("()=>{for(let k=0;k<400&&state==='play';k++)tick(.01);return state==='play'}"):break
   assert js("state==='result'&&panel==='debrief'&&!!manifest.data.last")
  else:
   js('advance8(10)');t.keyboard.press('p');act('menu');act('abandonRun')
  d=snap('result',True)
  assert d['last']['id']==c['flight']['id'] and not d['flight'] and d['serial']==b['serial']+1
  assert d['coins']==c['coins'] and d['last']['fee']==fee
  assert len([q for q in d['history'] if q['label']=='出战保险'])==1
  if case=='death':
   assert d['last']['reason'] in ('阵亡','超时') and d['last']['claims']==[c['flight']['policies'][0]['policy']]
  else:assert not d['returns'] and not d['last']['claims']
  act('menu');t.reload(timeout=60000);enter();store()
  z=snap('reload',True);assert z['serial']==d['serial'] and z['coins']==d['coins']
  if case=='death':
   gun,=[w for w in z['stock']+z['inbox'] if w['pid']==pid]
   assert gun['rounds']==0 and not gun['mods']
  else:assert not z['stock']
