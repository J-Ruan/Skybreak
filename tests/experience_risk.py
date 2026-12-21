"""Mixed risk fixture entirely via the in-game merchant, not a ledger edit."""
from pathlib import Path
import sys,json,hashlib
from rig8 import rig,root
out=Path(sys.argv[1]);out.mkdir(parents=True)
src=root/'Skybreak.html'
log={'sha':hashlib.sha256(src.read_bytes()).hexdigest(),'rows':[]}
with rig((1280,720),True,src,auto=False) as (t,js,_):
 t.on('pageerror',lambda e:print(e,flush=True))
 t.set_default_timeout(15000)
 def snap(stage):
  d=js("""()=>{const d=manifest.data;return {balance:d.coins,ids:d.stock.map(o=>[o.pid,o.key,o.n]),kit:d.kit,insured:d.insured,transactions:d.history.map(q=>[q.id,q.label,q.delta]),flight:d.flight,serial:d.book.serial,level:d.book.xp,visible:document.querySelector('#modal').innerText}}""")
  print(stage,d['balance'],d['ids'],flush=True)
  log['rows'].append([stage,d]);(out/'ledger.json').write_text(json.dumps(log,ensure_ascii=False))
  t.screenshot(path=out/(stage+'.jpg'),quality=90);return d
 def k(a):t.tap('[data-do="'+a+'"]:visible')
 def f(a):t.tap('[data-stock="'+a+'"]:visible')
 t.tap('#enterGame');t.wait_for_selector('#introGate',state='detached')
 t.tap('[data-base=shop]')
 for tab,stock,n in [(2,'belt',73),(3,'drink',1)]:
  f('filter:'+str(tab));f('pick:'+stock);t.fill('#quantity',str(n));f('buy');f('confirm')
  t.wait_for_selector('.veil',state='detached')
  if t.locator('[data-stock="tab:0"]').is_visible():f('tab:0')
 bought=snap('bought');assert [o[1:] for o in bought['ids']]==[['belt',73],['drink',1]]
 f('close');k('start')
 t.wait_for_selector('[data-do=launchRaid]');assert '免费出发' in snap('free')['visible']
 k('adjustLoad')
 for i in (0,1):k('look'+str(i));k('toggleLoad')
 k('applyLoad');mixed=snap('mixed')
 assert all(a in mixed['visible'] for a in ('584','130','714','实扣保费 0','确认带入并出发'))
 k('adjustLoad');k('look1');k('toggleLoad');assert '584' in snap('withoutDrink')['visible']
 k('back');assert '714' in snap('cancel')['visible']
 k('adjustLoad');k('basicLoad');k('applyLoad');assert '免费出发' in snap('reset')['visible']
 k('adjustLoad')
 for i in (0,1):k('look'+str(i));k('toggleLoad')
 k('applyLoad')
 for w,h in [(1920,1080),(1440,900),(1366,768),(1280,720),(1180,820),(1024,768),(768,1024),(915,412),(854,480),(844,390),(812,375),(740,360),(667,375),(640,360),(568,320),(390,844),(375,667),(360,800),(320,568)]:
  t.set_viewport_size(dict(width=w,height=h))
  for at in ['top','end']:
   if at=='end':js("document.querySelector('.uxScroll').scrollTop=1e5")
   else:js("document.querySelector('.uxScroll').scrollTop=0")
   r=js("""()=>[...document.querySelectorAll('#modal footer>*,.leaveUI')].map(e=>{
    const {x,y,width:w,height:h}=e.getBoundingClientRect();
    return [x,y,w,h,x>=0&&y>=0&&x+w<=innerWidth+.1&&y+h<=innerHeight+.1&&(!e.matches('button')||h>=44&&w>=44)&&
    [[3,h/2],[w-3,h/2],[w/2,h/2],[w/2,3],[w/2,h-3]].every(([a,b])=>e.contains(document.elementFromPoint(x+a,y+b)))]
   })""")
   log['rows'].append([w,h,at,r])
   assert len(r)==3 and all(n[-1] for n in r),(w,h,r)
   if at=='top':t.screenshot(path=out/f'{w}.jpg')
 k('practice');k('launchRaid');t.wait_for_function("state==='play'",timeout=90000)
 assert js('s.raid.practice&&!manifest.data.flight')
 def leave():
  js("advance8(6);render(.03)")
  k('pause');k('menu');k('abandonRun')
 def same(a,b):assert {k:v for k,v in a.items() if k!='visible'}=={k:v for k,v in b.items() if k!='visible'}
 leave();same(snap('trial'),bought);k('outfit')
 assert js('dispatchUI.practice')
 k('official');k('adjustLoad')
 for i in (0,1):k('look'+str(i));k('toggleLoad')
 k('applyLoad');k('launchRaid');t.wait_for_function("state==='play'",timeout=90000)
 actual=snap('deployed');assert actual['flight']['fee']==0 and actual['flight']['stake']==714 and not actual['ids'] and actual['balance']==bought['balance']
 leave();settled=snap('settled')
 assert settled['balance']==bought['balance'] and settled['serial']==bought['serial']+1 and not settled['flight'] and not settled['ids']
 k('menu');t.reload();t.tap('#enterGame');t.wait_for_selector('#introGate',state='detached')
 t.tap('[data-base=store]');t.wait_for_selector('.depot');same(settled,snap('reload'))
