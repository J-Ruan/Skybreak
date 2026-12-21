"""Reach loadout boundaries entirely by ordinary purchases in new accounts."""
import sys,hashlib,json
from pathlib import Path
from rig8 import rig,root
out=Path(sys.argv[1]);out.mkdir(parents=True)
data=dict(sha=hashlib.sha256((root/'Skybreak.html').read_bytes()).hexdigest(),cases={})
for case in sys.argv[2:] or ['slot','mass','stacks','fee']:
 with rig((1280,720),False) as (t,js,_):
  rows=data['cases'][case]=[]
  def action(k):t.locator('[data-do="'+k+'"]:visible').first.click()
  def f(k):t.locator('[data-stock="'+k+'"]:visible').first.click()
  def snap(label):
   info=js("""()=>{let d=manifest.data;return {stock:d.stock,coins:d.coins,kit:d.kit,insured:d.insured,
    serial:d.book.serial,flight:d.flight,active:d.active,history:d.history}}""")
   text=t.inner_text('#modal footer') if t.locator('#modal footer').is_visible() else ''
   print(case,label,info['coins'],len(info['stock']),text[:90],flush=True)
   rows.append([label,info,text])
   (out/'purchases.json').write_text(json.dumps(data,ensure_ascii=False))
   t.screenshot(path=out/(case+'-'+label+'.jpg'))
   return info
  def deal(op):
   f(op);t.wait_for_selector('.veil');f('confirm');t.wait_for_selector('.veil',state='detached')
  def buy(tab,k,n):
   f('filter:'+str(tab));f('pick:'+k)
   t.fill('#quantity',str(n));deal('buy')
  def toggle(i):action('look'+str(i));action('toggleLoad')
  if case=='mass':
   t.click('#rackLaunch');t.click('#inventory [data-id="4"]');t.click('#equip')
   assert js('primaryGun()===4')
  t.click('#navigation [data-base=shop]')
  if case=='mass':
   buy(2,'rifle',900);buy(2,'rifle',750)
   assert js("carryPlan(manifest.data.stock).kg>40")
  elif case=='stacks':
   buy(2,'precision',560)
  else:
   buy(0,'w2',1)
   if case=='slot':buy(0,'w0',1)
   else:
    n=js("Math.floor(manifest.data.coins/listing(manifest.data,'drink').cost)")
    buy(3,'drink',n)
    f('switch')
    pid=js("manifest.data.stock[0].pid")
    f('pick:'+pid);f('equip');f('locate:'+pid);deal('policy')
  a=snap('purchased')
  f('close');action('start');t.wait_for_selector('[data-do=launchRaid]')
  if case=='fee':
   assert a['insured']==a['kit'] and len(a['insured'])==1 and a['coins']<230
   action('launchRaid')
   assert '保费不足' in t.inner_text('#modal') and js("state==='menu'")
   assert snap('refused')==a
   action('adjustLoad');toggle(0)
  else:
   action('adjustLoad')
   for i in range(len(a['stock'])):toggle(i)
   action('applyLoad')
   msg=dict(stacks='最多 13',mass='超出 40',slot='同一部位')[case]
   assert js("panel==='packUI'") and msg in t.inner_text('#modal footer')
   assert snap('refused')==a
   toggle(0)
   if case=='mass':
    action('applyLoad')
    assert js("panel==='packUI'") and '超出 40' in t.inner_text('#modal footer')
    assert snap('still-heavy')==a
    toggle(1)
  action('applyLoad')
  assert js("panel==='outfit'") and snap('corrected')==a
  if case=='fee':assert '免费出发' in t.inner_text('#modal footer')
  else:assert '自带 '+str(len(a['stock'])-(2 if case=='mass' else 1))+' 件' in t.inner_text('#modal footer')
  action('back')
  assert not js('modal.open') and snap('cancelled')==a
