"""Buy, split, stack, sort, select and sell using visible controls on an empty anonymous account."""
import sys,hashlib,json
from pathlib import Path
from rig8 import rig,root
dest=Path(sys.argv[1]);dest.mkdir(parents=True)
game=root/'Skybreak.html'
report={'sha':hashlib.sha256(game.read_bytes()).hexdigest(),'events':[]}
with rig((1280,720),False,game,auto=False) as (t,js,_):
 t.set_default_timeout(15000)
 def button(k):return t.locator('[data-stock="'+k+'"]:visible').first
 def f(k):button(k).click()
 def item(pid):return button('pick:'+pid)
 def commit():f('confirm');t.wait_for_selector('.veil',state='detached')
 def snap(k):
  a=js('()=>{const {coins,stock,kit,history}=manifest.data;return {coins,stock,kit,history}}')
  report['events'].append([k,a])
  (dest/'report.json').write_text(json.dumps(report,ensure_ascii=False))
  print(k,a['coins'],[d['n'] for d in a['stock']],len(a['history']),flush=True)
  return a
 def enter():
  t.click('#enterGame');t.wait_for_selector('#introGate',state='detached')
 def wait(n):t.wait_for_function('manifest.data.stock.length==='+str(n))
 enter();t.click('[data-base=shop]');f('filter:3');f('pick:drink')
 t.fill('#quantity','2');f('buy');commit();f('switch');wait(1)
 a=snap('buy');one=a['stock'][0]['pid']
 def split():
  item(one).click()
  t.fill('#quantity','1');f('split');wait(2)
  s=snap('split');assert [d['n'] for d in s['stock']]==[1,1]
  return s['stock'][1]['pid']
 for method in ('drag','move'):
  two=split()
  if method=='drag':
   item(two).drag_to(item(one))
  else:
   item(two).click();f('move');item(one).click()
  wait(1);b=snap(method)
  assert b['stock']==a['stock'] and b['coins']==a['coins']
  t.screenshot(path=dest/(method+'.jpg'))
 two=split()
 f('filter:4');assert t.locator('button.tile').count()==0
 f('filter:5');assert t.locator('button.tile').count()==2
 for i in (1,2,3,4,0):
  t.select_option('#sort',index=i)
  assert sorted(js("Array.from(document.querySelectorAll('button.tile'),e=>e.dataset.stock.slice(5))"))==sorted([one,two])
 t.click('[data-mark="'+one+'"]');item(two).click();f('mark:'+two)
 assert '2' in button('batch').inner_text()
 pre=snap('marked')
 for action in ['cancel','confirm']:
  f('batch');text=t.inner_text('.veil')
  print('quote',text,flush=True);assert '能量饮料' in text
  t.screenshot(path=dest/(action+'.jpg'))
  f(action);t.wait_for_selector('.veil',state='detached')
  if action=='cancel':assert pre==snap('cancel')
 wait(0);post=snap('sold')
 assert post['coins']>a['coins'] and len(post['history'])==len(pre['history'])+1
 t.reload(timeout=60000);enter();t.click('[data-base=store]');t.wait_for_selector('.depot')
 assert post==snap('reload')
