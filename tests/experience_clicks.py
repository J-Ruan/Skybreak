"""Actual down and up on the start, exit and irreversible transaction controls. Do not patch handlers."""
from pathlib import Path
import ast,hashlib,json,sys
from rig8 import root,rig
dest=Path(sys.argv[1]);dest.mkdir(parents=True)
sizes=ast.literal_eval(next(q[6:]for q in Path('tests/experience_ui.py').read_text().splitlines() if q.startswith('sizes=')))
file=root/'Skybreak.html'
data={'sha':hashlib.sha256(file.read_bytes()).hexdigest(),'hits':[],'states':[]}
def save():(dest/'data.json').write_text(json.dumps(data,ensure_ascii=False))
for touch in [True,False]:
 group=[s for s in sizes if (s[0]<950)==touch]
 with rig(group[0],touch,file,auto=False) as (t,js,_):
  t.set_default_timeout(12000)
  js("""()=>{window.delivered=[];for(let k of ['pointerdown','pointerup','click'])document.addEventListener(k,e=>{
    let b=e.target.closest('button');delivered.push([e.type,b?.dataset.do||b?.dataset.stock||b?.id,e.isTrusted])
  },true)}""")
  def tap(q):
   e=t.locator(q+':visible').first
   if touch:e.tap()
   else:e.click()
  def point(q,i):
   e=t.locator(q+':visible').first;e.wait_for()
   key,x,y,a,b=e.evaluate("e=>{let{x,y,width,height}=e.getBoundingClientRect();return [e.dataset.do||e.dataset.stock||e.id,x,y,width,height]}")
   dx,dy=[(a/2,b/2),(3,b/2),(a-3,b/2),(a/2,3),(a/2,b-3)][i]
   assert key and min(a,b)>=44 and x>=-0.01 and y>=-0.01 and x+a<=w+.01 and y+b<=h+.01,(key,x,y,a,b,w,h)
   js('delivered.length=0')
   if touch:t.touchscreen.tap(x+dx,y+dy)
   else:t.mouse.click(x+dx,y+dy)
   seq=js('delivered.slice()')
   data['hits'].append([w,h,i,key,x,y,a,b,seq]);save()
   assert seq==[[k,key,True]for k in ('pointerdown','pointerup','click')],seq
  tap('#enterGame');t.wait_for_selector('#introGate',state='detached')
  for w,h in group:
   t.set_viewport_size({'width':w,'height':h});t.wait_for_timeout(120)
   for i in range(5):
    point('#start',i);t.wait_for_function("panel==='outfit'")
    assert '免费出发' in t.inner_text('#modal footer')
    point('.leaveUI',i);t.wait_for_function('!modal.open')
   print(w,h,len(data['hits']),flush=True)
  if not touch:continue
  w,h=844,390;t.set_viewport_size({'width':w,'height':h});t.wait_for_timeout(150)
  def stock(k):tap('[data-stock="'+k+'"]')
  tap('[data-base=shop]');stock('filter:3')
  for i in range(5):
   stock('pick:drink')
   if t.locator('#quantity:visible').count():t.fill('#quantity','1')
   stock('buy');stock('confirm');t.wait_for_function('manifest.data.stock.length===1')
   stock('switch')
   pid=js('manifest.data.stock[0].pid')
   stock('pick:'+pid)
   for action in ['cancel','confirm']:
    if not t.locator('[data-stock=trash]:visible').count():tap('.danger summary')
    stock('trash');assert pid[-8:] in t.inner_text('.veil')
    e=t.locator('.veil [data-stock='+action+']')
    e.scroll_into_view_if_needed()
    if action=='cancel':stock('cancel');assert js('manifest.data.stock[0].pid')==pid
    else:point('.veil [data-stock=confirm]',i)
    t.wait_for_selector('.veil',state='detached')
   t.wait_for_function('manifest.data.stock.length===0')
   d=js('[manifest.data.coins,manifest.data.history.length]');data['states'].append([pid,d]);save()
   assert d==[10000-(i+1)*147,(i+1)*2]
   stock('switch');stock('filter:3')
assert len(data['hits'])==195
