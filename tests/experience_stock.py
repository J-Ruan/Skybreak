"""Use purchases, confirmations and reloads with real, anonymous offline inventory."""
from pathlib import Path
import sys,json,hashlib
from rig8 import rig,root
out=Path(sys.argv[1]);out.mkdir(parents=True)
source=root/'Skybreak.html'
record=dict(html=hashlib.sha256(source.read_bytes()).hexdigest(),cases={})
for device in sys.argv[2:] or ['mouse','keyboard','touch']:
 with rig((1280,720),device=='touch',source,auto=False) as (t,js,_):
  data=record['cases'][device]=[]
  t.set_default_timeout(7000)
  def click(q):
   e=t.locator(q+':visible').first
   if device=='touch':e.tap()
   elif device=='keyboard':
    # Dedicated keyboard action on a focused real control. Full Tab sequences in paths.
    e.press('Enter')
   else:e.click()
  def snap(label,screen=False):
   d=js("""()=>{let {coins,stock,kit,insured,history,rev,book}=manifest.data;
     return {coins,stock,kit,insured,history,rev,xp:book.xp,serial:book.serial}}""")
   print(device,label,len(d['stock']),d['coins'],flush=True)
   data.append((label,d));(out/'steps.json').write_text(json.dumps(record,ensure_ascii=False))
   if screen:t.screenshot(path=out/(device+'-'+label+'.jpg'))
   return d
  def f(k):click('[data-stock="'+k+'"]')
  def pick(pid):f('pick:'+pid)
  def gate():
   click('#enterGame');t.wait_for_selector('#introGate',state='detached')
  def commit():
   f('confirm');t.wait_for_selector('.veil',state='detached')
  gate()
  click('[data-base=shop]')
  f('filter:3');pick('drink');t.fill('#quantity','2');f('buy');commit()
  f('switch')
  a=snap('purchase',True)
  assert len(a['stock']) in [1,2]
  if len(a['stock'])==1:
   pick(a['stock'][0]['pid']);t.fill('#quantity','1');f('split');t.wait_for_function('manifest.data.stock.length===2')
  pair=snap('split',True)
  assert [x['n'] for x in pair['stock']]==[1,1]
  first,second=[item['pid'] for item in pair['stock']]
  assert first!=second
  t.fill('#find',second)
  assert t.locator('[data-stock="pick:'+first+'"]').count()==0
  pick(second);click('details:has([data-copy]) summary')
  assert t.input_value('[data-copy]')==second
  f('lock');t.wait_for_selector('[data-stock=lock]:text("解锁")')
  assert not t.locator('[data-stock=trash]').count()
  locked=snap('protected')
  assert [x.get('locked',False) for x in locked['stock']]==[False,True]
  f('lock');t.wait_for_selector('[data-stock=lock]:text("锁定")')
  t.fill('#find','')
  for k in ['cancel','confirm']:
   click('.danger summary');f('trash')
   text=t.inner_text('.veil')
   assert '能量饮料' in text and '×1' in text and second[-8:] in text and '无法撤销' in text
   snap('quote-'+k,True)
   f(k);t.wait_for_selector('.veil',state='detached')
   x=snap(k)
   assert [y['pid'] for y in x['stock']]==([first,second] if k=='cancel' else [first])
   assert pair['coins']==x['coins']
  assert len(x['history'])==len(pair['history'])+1
  t.reload(timeout=60000);gate();click('[data-base=store]');t.wait_for_selector('.depot')
  final=snap('reload',True)
  for key in ('coins','stock','kit','insured','history','xp','serial'):assert x[key]==final[key],key
