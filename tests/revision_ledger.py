"""Same-origin upgrade with real purchases, plus two identical items on the short landscape screen."""
from pathlib import Path
import sys,json,hashlib,re
from rig8 import rig,root
dest=Path(sys.argv[1]);dest.mkdir(parents=True)
legacy=Path(sys.argv[2]);game=root/'Skybreak.html'
digest=lambda f:hashlib.sha256(f.read_bytes()).hexdigest()
log=dict(html=digest(game),old=digest(legacy),events=[])
def keep(k,v):
 log['events'].append([k,v]);(dest/'ledger.json').write_text(json.dumps(log,ensure_ascii=False,indent=1))
 print(k,str(v)[:115],flush=True);return v
for case in ['migrate','twins']:
 with rig((1366,768),True,legacy if case=='migrate' else game,auto=False) as(t,js,_):
  t.set_default_timeout(15000)
  def tap(q):t.locator(q+':visible').first.tap()
  def act(k):tap('[data-do="'+k+'"]')
  def f(k):tap('[data-stock="'+k+'"]')
  def gate():tap('#enterGame');t.wait_for_selector('#introGate',state='detached')
  def data(k):
   return keep(k,js("""()=>{const {coins,stock,kit,history,insured,book,active,flight}=manifest.data;
     return {coins,stock,kit,history,insured,xp:book.xp,serial:book.serial,active,flight}}"""))
  def buy(tab,k,n):
   f('filter:'+str(tab));f('pick:'+k);t.fill('#quantity',str(n))
   f('buy');f('confirm');t.wait_for_selector('.veil',state='detached')
   if t.locator('[data-stock="tab:0"]:visible').count():f('tab:0')
  def short():
   t.set_viewport_size({'width':568,'height':320});act('start');act('adjustLoad')
  def detail(i,cost):
   act('look'+str(i));text=keep(case+'-detail',t.inner_text('.uxItem'))
   assert ids[i][-8:] in text and text.count('估值')==1 and re.findall(r'估值\s*(\d+)',text)==[str(cost)]
   t.screenshot(path=dest/(case+str(i)+'.png'))
  def back():
   act('pause');act('menu');act('abandonRun');t.wait_for_function("state==='result'||panel==='debrief'||panel==='summary'")
  gate();tap('[data-base=shop]')
  if case=='migrate':
   buy(2,'belt',73);buy(3,'drink',1);f('close');act('mode-team')
   old=data('legacy');ids=[x['pid'] for x in old['stock']]
   assert old['coins']==9123 and len(set(ids))==2 and js("pref.lastMode==='team'")
   t.route(t.url,lambda r:r.fulfill(content_type='text/html;charset=utf-8',body=game.read_bytes()))
   t.reload(timeout=60000);gate()
   assert js("!!document.getElementById('creative')&&menuMode==='team'")
   # rig8 holds the animation loop. Open the depot to await the normal manifest read.
   tap("[data-base=store]");t.wait_for_selector(".depot")
   assert data("upgrade")==old
   f("close")
   act('mode-raid');short()
   for i,cost in enumerate([584,130]):detail(i,cost);act('toggleLoad')
   act('applyLoad')
   assert js('selection')==ids
   footer=keep('risk',t.inner_text('#modal footer'))
   assert all(v in footer for v in ['714','实扣保费 0','确认带入并出发'])
   t.screenshot(path=dest/'risk.png')
   act('practice');act('launchRaid');t.wait_for_function("state==='play'",timeout=90000)
   assert js('s.raid.practice') and data('trial')==old
   js('advance8(6);render(.03)');back();assert data('trial-end')==old
   act('outfit');act('official');act('adjustLoad')
   for i in range(2):act('look'+str(i));act('toggleLoad')
   act('applyLoad');assert js('selection')==ids
   act('launchRaid');t.wait_for_function("state==='play'",timeout=90000)
   a=data('deployed');assert a['flight']['stake']==714 and a['flight']['fee']==0 and not a['stock'] and a['coins']==old['coins']
   js('advance8(6);render(.03)');back();b=data('abandon')
   assert not b['stock'] and b['coins']==old['coins'] and b['serial']==old['serial']+1 and not b.get('flight')
   act('menu');t.reload(timeout=60000);gate();tap('[data-base=store]');t.wait_for_selector('.depot')
   assert data('reload')==b
  else:
   buy(3,'drink',2);f('switch')
   if js('manifest.data.stock.length')==1:
    f('pick:'+js('manifest.data.stock[0].pid'));t.fill('#quantity','1');f('split')
    t.wait_for_function('manifest.data.stock.length===2')
   twin=data('split');ids=[o['pid']for o in twin['stock']]
   assert len(set(ids))==2 and all(o['n']==1 for o in twin['stock'])
   f('close');short()
   for i in [1,0]:detail(i,130);act('toggleLoad')
   act('applyLoad');assert set(keep('both',js('selection')))==set(ids) and '260' in t.inner_text('#modal footer')
   act('adjustLoad');act('look1');act('toggleLoad');act('applyLoad')
   assert keep('one',js('selection'))==ids[:1] and '130' in t.inner_text('#modal footer')
   act('launchRaid');t.wait_for_function("state==='play'",timeout=90000)
   a=data('one-in-field');assert a['stock']==twin['stock'][1:] and a['flight']['stake']==130
   js('advance8(6);render(.03)');back();b=data('one-settled')
   assert b['stock']==a['stock'] and b['coins']==twin['coins'] and b['serial']==twin['serial']+1
