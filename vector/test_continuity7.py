"""Local file load, insured favorite through capacity overflow, reimport and retry."""
from enter8 import enter8
from test_bundle import root,which,sync_playwright
from zipfile import ZipFile
from tempfile import TemporaryDirectory
import json
with sync_playwright() as pw, TemporaryDirectory() as temp:
 b=pw.chromium.launch(executable_path=which('chromium'))
 with ZipFile(root/'Skybreak.zip') as z:
  assert z.namelist()==['Skybreak.html']
  from pathlib import Path
  html=Path(z.extract('Skybreak.html',temp))
  assert (root/'Skybreak.html').read_bytes()==html.read_bytes()
 c=b.new_context(offline=True)
 t=c.new_page()
 js=t.evaluate
 url=html.as_uri()
 errors=[]
 t.on('request',lambda req:errors.append(req.url[:64]) if req.url!=url else None)
 t.on('pageerror',lambda e:errors.append(e.stack))
 t.add_init_script("const raf=requestAnimationFrame.bind(window);requestAnimationFrame=f=>f.name==='loop'?0:raf(f)")
 try:
  t.goto(url);enter8(t)
 except Exception as e:
  if 'ERR_BLOCKED_BY_ADMINISTRATOR' not in str(e):raise
  print('LIMIT Chromium policy blocks file://, supplying exact extracted bytes via offline route instead')
  url='https://extracted.test/Skybreak.html'
  t.route(url,lambda r:r.fulfill(body=html.read_bytes(),content_type='text/html; charset=utf-8'))
  t.goto(url);enter8(t)
 assert js("manifest.refresh()")
 assert js("manifest.data.book.xp===0&&!manifest.memory")
 print('PASS unpacked offline ZIP identical',url.split(':')[0],html.stat().st_size,flush=True)
 sample=json.loads((root/'phase7'/'test6.json').read_text())
 sample['capacity']=60
 sample['stats'][0]['uses']=1  # One recorded use before the upgrade.
 sample['stock']+= [dict(key='chip',owner='old',n=1,pid='extra'+str(i)) for i in range(56)]
 gun,other=sample['stock'][:2]
 gun['favorite']=True
 print(js("""async blob=>{
  const ok=window.expect7=(v,s)=>{if(!v)throw Error(s+' '+manifest.status())};
  const v=manifest.preview(blob);
  await manifest.restore(v,manifest.data.rev);
  const deal=cmd=>confirmDeal(quoteDeal(cmd));
  const [a,b]=manifest.data.stock;
  let refused=false;try{quoteDeal({op:'equip',pid:b.pid})}catch{refused=true}
  ok(refused,'lock');
  const pid=a.pid;
  await deal({op:'sell',pid:manifest.data.stock.at(-1).pid,n:1});
  await deal({op:'remove',pid,slot:'sight'});
  const m=manifest.data.stock.find(o=>o.key==='x4');ok(m.favorite,'optic detached');
  await deal({op:'fit',pid:m.pid,to:pid});
  ok(manifest.data.stock[0].mods.sight.favorite,'optic attached');
  await deal({op:'equip',pid});await deal({op:'policy',pid});
  await manifest.update(manifest.data.rev,d=>{
    d.stock.push(mint('chip',1));d.inbox.push(mint('file',1));
    manifest.log(d,'运输凭证'.repeat(30)+'<img id=untrusted>',1,0);return d
  });
  await depot.open();document.querySelector('[data-stock=journal]').click();
  ok(!document.querySelector('#untrusted')&&document.querySelector('#content').innerText.includes('<img id=untrusted>'),'escape');
  home();
  await prepare();await manifest.acquire();
  resetGame('raid',{...manifest.begin([pid]),seed:12});proceed();
  const a1=abilityKit.activate(),a2=abilityKit.activate();
  ok(a1&&!a2&&manifest.data.flight.used===1,'valid skill checkpoint');
  ok(manifest.checkpoint([])&&manifest.checkpoint([]),'repeat checkpoint');
  const put=Storage.prototype.setItem;
  Storage.prototype.setItem=function(k,v){if(k===manifest.key)throw Error('simulated');put.call(this,k,v)};
  settleRaid('阵亡');const frozen=JSON.stringify(s.raid.receipt);
  ok(manifest.data.flight&&manifest.data.book.serial===0,'no partial reward');
  Storage.prototype.setItem=put;
  act('retrySave');
  ok(!manifest.data.flight&&manifest.data.returns[0].favorite&&manifest.data.returns[0].pid===pid&&JSON.stringify(s.raid.receipt)===frozen,'retry');
  ok(manifest.data.stats[0].uses===2&&manifest.data.book.serial===1,'single use');
  home();
  const value=manifest.value(manifest.data);
  await deal({op:'claim',pid:manifest.data.inbox[0].pid});
  await manifest.refresh();
  const d=manifest.data,o=d.inbox.find(v=>v.pid===pid);
  ok(o&&o.favorite&&!o.rounds&&!Object.keys(o.mods).length,'pending');
  ok(value===manifest.value(d),'revaluation');
  const copy=manifest.preview(archive.pack(d));await manifest.restore(copy,d.rev);
  const old=manifest.data.stock.find(v=>v.pid===b.pid);
  ok(old.locked&&!old.favorite&&old.rounds===30&&old.mods.sight.pid===b.mods.sight.pid,'sibling');
  await deal({op:'sell',pid:manifest.data.stock.at(-1).pid,n:1});
  const total=manifest.value(manifest.data);
  await deal({op:'claim',pid});ok(total===manifest.value(manifest.data),'claim value');
  ok(manifest.data.stock.find(o=>o.pid===pid).favorite,'claim favorite');
  await manifest.acquire();resetGame('raid',{...manifest.begin([]),seed:123});proceed();
  ok(abilityKit.activate()&&!abilityKit.activate(),'skill');
  manifest.checkpoint([]);return ['PASS retry, insured body, pending, re-import, detachment and identity',pid]
 }""",json.dumps(sample)),flush=True)
 for i in range(2):
  t.reload();enter8(t);assert js('manifest.refresh()')
  data=js('manifest.data')
  assert data['last']['reason']=='中断放弃' and data['stats'][0]['uses']==3 and data['book']['serial']==2
  assert data['book']['reports'][0]['xp']==0
 assert not errors,errors
 print('PASS twice reloaded, one checkpoint, no growth, no external requests')
 b.close()
