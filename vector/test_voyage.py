"""Navigation, reception, economy and a second paid departure. No direct repositioning."""
from test_bundle import bundle,root
from sys import argv
from statistics import mean
with bundle() as t:
 js=t.evaluate
 walk=(root/'test_raid_walk.js').read_text()
 js("""async()=>{
  requestAnimationFrame=()=>{};pref.quality='high';build();live=true;await manifest.refresh();
  pref.primary=3;pref.difficulty=1;
  window.depart6=async(seed,practice=false)=>{
    if(!manifest.held&&!await manifest.acquire())throw Error('lease');
    const run=practice?{id:uniqueId(),load:[],practice}:manifest.begin([]);
    resetGame('raid',{...run,seed});proceed()
  };
  window.take6=k=>{
    const o=G.focus.items.find(o=>o.key===k);if(!o)throw Error(k);
    $('#pouch [data-cell=n'+o.uid+']').click();$('#pouch [data-bag=take]').click()
  };
  window.bank6=()=>{take6('file');$('.gridBag .cell:has([data-item=file])').click();$('[data-bag=secure]').click();closePack()};
  window.quit6=()=>{pause();act('menu');act('abandonRun')};
 }""")
 def snap(name):
  if '--capture' in argv:
   if js("state==='play'"):js('render(.016)')
   t.screenshot(path=str(root/'phase6'/(name+'.jpg')),quality=93)
 def go(goal,**kw):
  d=js(walk,dict(goal=goal,**kw))
  print(d['seed'],goal,d['result'],d['time'],d['hp'],d['kills'],flush=True)
  return d
 start=js('manifest.backup()')
 times=[]
 for i in range(21):
  js('depart6(3,true)')
  d=go('gold')
  assert d['result']=='pouch' and js('G.focus===s.raid.gold')
  js("bank6();quit6()")
  assert js('manifest.backup()')==start
  times.append(d['time'])
 print('PASS practice x21 net 0, mean time',mean(times),flush=True)
 js('depart6(3)')
 go('gold')
 js('bank6();quit6()')
 assert js("manifest.data.last.net===420&&manifest.data.stock[0].sealed")
 print('PASS formal abandonment',js("[manifest.data.last.elapsed,manifest.data.last.net,cashOut(manifest.data.stock[0])]"))
 pads={}
 for seed in [*range(7),*range(56,63)]:
  js('depart6('+str(seed)+')')
  name=js('s.raid.pads[1].name')
  go('alt',stop=True)
  assert js("state==='play'&&nearestStation()===s.raid.pads[1].need")
  js('activateStation()')
  assert js('town[s.raid.pads[1].need.id]')
  d=go('alt')
  assert d['result']=='撤离成功',d
  pads[name]=pads.get(name,0)+1
  assert js('manifest.data.last.net===0')
 print('PASS conditional',pads,flush=True)
 js("depart6(3)")
 js("input.use=true;for(let i=0;i<150&&state==='play';i++)tick(.01);take6('w2');closePack()")
 go('gold')
 js("take6('w3');take6('file')")
 snap('loot')
 js('closePack()')
 d=go('normal',distance=16)
 assert d['result']=='撤离成功' and d['hp']<100,d
 snap('extracted')
 print('PASS moved under fire',js('[manifest.data.last.net,manifest.data.last.elapsed]'))
 print('trade',js("""async()=>{
  home();const gun=manifest.data.stock.find(o=>o.mods),pid=gun.pid;
  const trade=c=>confirmDeal(quoteDeal(c));
  const f=manifest.data.stock.find(o=>o.key==='file'&&!o.sealed);
  await trade({op:'sell',pid:f.pid});await trade({op:'buy',key:'vertical'});
  await trade({op:'fit',pid:manifest.data.stock.find(o=>o.key==='vertical').pid,to:pid});
  await trade({op:'equip',pid});await trade({op:'policy',pid});await trade({op:'operator',id:2});
  window.ship6=kitOf(manifest.data)[0];window.before6=manifest.backup();
  await start('range',{id:3,cfg:configOf(ship6),storeReturn:true});
  p.shot=true;steps(40);labPanel(true);labAction('labStock');home();
  if(manifest.backup()!==before6)throw Error('trial changed stock');
  await outfit();return itemLabel(ship6)
 }"""),flush=True)
 snap('deploy')
 assert js("""async()=>{
  await start('raid',{seed:4,id:uniqueId(),load:structuredClone(kitOf(manifest.data))});
  return activeGun().pid===ship6.pid&&activeGun().rounds===ship6.rounds&&wield().cfg.grip==='vertical'&&wield().cfg.sight==='x4'&&hasRole(2)
 }""")
 js("steps(95)")
 snap('second')
 print('PASS second departure',js('[itemLabel(activeGun()),manifest.data.coins]'),flush=True)
 js("for(let n=0;n<60100&&state==='play';n++)tick(.01)")
 assert js("['阵亡','超时'].includes(manifest.data.last.reason)&&manifest.data.returns[0].pid===ship6.pid")
 snap('policy')
 js("home();depot.open()")
 assert js("manifest.data.stock.some(o=>o.pid===ship6.pid&&!o.rounds&&!Object.keys(o.mods).length)")
 print('PASS insured loss',js('[manifest.data.last.reason,manifest.data.last.elapsed,itemLabel(manifest.data.stock.find(o=>o.pid===ship6.pid))]'))
