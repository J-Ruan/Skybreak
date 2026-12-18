"""Persistent browser origin, offline routed HTML and mocked failures."""
from enter8 import enter8
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parent
url='https://skybreak.test/game.html'
key='skybreak.manifest.3'
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=which('chromium'))
    context=b.new_context(offline=True)
    context.add_init_script('const nextFrame=requestAnimationFrame.bind(window);requestAnimationFrame=f=>f.name==="loop"?0:nextFrame(f)')
    context.route(url,lambda r:r.fulfill(content_type='text/html; charset=utf-8',body=(root/'Skybreak.html').read_bytes()))
    errors=[]
    def fresh():
        page=context.new_page()
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.on('request',lambda e:errors.append(e.url[:60]) if e.url!=url else None)
        page.goto(url);enter8(page)
        return page
    t=fresh()
    js=t.evaluate
    js("""()=>{requestAnimationFrame=()=>{};build();live=true;
      window.steps=(n,fn)=>{for(let i=0;i<n;i++)fn(.01)};
      window.go=(ids=[])=>{const r=manifest.begin(ids);if(!r)throw Error('lock');resetGame('raid',{...r,seed:0});proceed()};
      window.keep=(k,n=1)=>{const o=makeItem(k,n);if(!stow(o))throw Error(k);return o};
      window.sel=o=>selectedCell='b'+G.bag.indexOf(o);
      window.account=(reason)=>{if(reason==='撤离成功')s.raid.holding=s.raid.pads[0];settleRaid(reason);return manifest.data.last};
      window.giveChip=async()=>{
        manifest.free();localStorage.removeItem('skybreak.manifest.3');localStorage.setItem('skybreak.manifest.1',JSON.stringify({version:1,rev:0,flight:null,last:null,stock:[{key:'chip',pid:'old1',owner:'old',n:1}]}));
        if(!await manifest.acquire())throw Error('claim');
      }
    }""")
    for reason,net in [('撤离成功',4795),('阵亡',2840),('超时',2840),('放弃',-1360),('free',0)]:
        js('giveChip()')
        result=js("""why=>{
          go(why==='free'?[]:['old1']);
          if(why==='free'){
            const starter=sites.find(b=>b.starter);starter.open=true;
            for(const o of starter.items.slice())if(transact('n'+o.uid,'take',true).error)throw Error('starter');
            if(raidValue())throw Error('loan');why='撤离成功'
          }else{
            sel(keep('file'));if(storeSmall())throw Error('secure');keep('metal');
            if(why==='放弃'&&storeSmall(0))throw Error('remove')
          }
          const r=account(why);account(why);
          if(r!==manifest.data.last)throw Error('duplicate');
          return [r.net,r.after,manifest.data.stock.map(o=>o.key)]
        }""",reason)
        print('balance',reason,result,flush=True)
        assert result[:2]==[net,1360+net]
    js('giveChip()')
    js("""()=>{
      go();const w=makeItem('w3',1,{sight:'x4',magazine:'combo'});w.chamber=true;w.rounds=36;
      stow(w);const v=keep('v3');v.hp=19;account('撤离成功');
      window.persisted=manifest.data.stock.find(o=>o.key==='w3')
    }""")
    assert js("""async()=>{
      const raw=localStorage.getItem('skybreak.manifest.3');
      await outfit();modeAction('look'+manifest.data.stock.indexOf(persisted));modeAction('trial');
      // Wait for the asynchronous deployment transition, independent of GPU speed.
      for(let n=0;n<100&&state==='loading';n++)await new Promise(done=>setTimeout(done,10));
      if(!s.lab?.trial||wield().cfg.sight!=='x4')throw Error('no trial');
      p.shot=true;steps(50,tick);labPanel(true);labAction('labStock');
      resetGame('team');proceed();steps(410,tick);home();
      if(!await manifest.acquire())throw Error('claim');
      return raw===localStorage.getItem('skybreak.manifest.3')
    }""")
    print('PASS trial and arena preserve the complete record')
    assert js("""()=>{
      pref.primary=3;go(manifest.data.stock.filter(o=>o.pid!=='old1').map(o=>o.pid));
      const w=activeGun();
      if(w.pid!==persisted.pid||!p.chamber[3]||w.rounds!==36||w.mods.sight.pid!==persisted.mods.sight.pid||G.slots.body.hp!==19)throw Error('line 59 '+JSON.stringify([p.mode,p.reload,activeGun(),manifest.data.flight]));
      reload();steps(80,tickMagazine);shoot();
      if(w.rounds!==35)throw Error('line 61 '+JSON.stringify([p.mode,p.reload,activeGun(),manifest.data.flight]));
      if(changePart('magazine',null,true))throw Error('line 62 '+JSON.stringify([p.mode,p.reload,activeGun(),manifest.data.flight]));
      const mod=markItem(makeItem('extended'),'loan');stow(mod);if(changePart('magazine',mod))throw Error('line 63 '+JSON.stringify([p.mode,p.reload,activeGun(),manifest.data.flight]));
      reload();steps(280,tickMagazine);
      const a=collectAssets(carried());
      if(!w.lots.some(o=>o.owner==='loan')||a.items.find(o=>o.key==='w3').rounds>30||a.old!==manifest.data.flight.stake-catalog.rifle.value||a.found)throw Error('line 66 '+JSON.stringify([a.old,a.found,a.items.map(o=>[o.key,o.n,o.rounds]),manifest.data.flight]));
      const own=keep('brake');G.active='second';refreshGear();if(changePart('muzzle',own))throw Error('line 67 '+JSON.stringify([p.mode,p.reload,activeGun(),manifest.data.flight]));
      account('撤离成功');return manifest.data.stock.some(o=>o.pid===own.pid)
    }""")
    print('PASS mixed ammunition, detachable parts, identity and durability')
    assert js("""()=>{
      go(manifest.data.stock.map(o=>o.pid));
      const sub=keep('v2');sel(sub);if(!storeSmall())throw Error('line 73 '+JSON.stringify([p.mode,p.reload,activeGun(),manifest.data.flight]));
      const o=keep('metal',2);sel(o);if(!storeSmall())return false;
      if(splitCell(selectedCell)||storeSmall())return false;
      account('阵亡');return manifest.data.stock.length===1&&manifest.data.stock[0].key==='metal'
    }""")
    audit=js((root/'test_ledger.js').read_text())
    print('PASS ownership audit',audit,flush=True)
    assert sum(audit)==1000 and min(audit)>0
    other=fresh()
    assert not other.evaluate('manifest.acquire()')
    other.close()
    assert js("""()=>{
      G.bag.fill(null);const o=keep('file');sel(o);
      const save=Storage.prototype.setItem;
      Storage.prototype.setItem=()=>{throw Error('quota')};
      if(!storeSmall()||G.safe[0]||!G.bag.includes(o))return false;
      Storage.prototype.setItem=save;if(storeSmall())return false;
      return manifest.data.flight.safe.length===1
    }""")
    t.reload();enter8(t)
    js("outfit()")
    assert js("manifest.data.last.reason==='中断放弃'&&manifest.data.stock.some(o=>o.key==='file')")
    js("manifest.free();localStorage.setItem('skybreak.manifest.3','{!')")
    t.reload();enter8(t)
    assert js("async()=>await manifest.acquire()&&manifest.status().includes('损坏')&&localStorage.getItem('skybreak.manifest.3')==='{!'")
    t.reload();enter8(t)
    assert js("""async()=>{
      Object.defineProperty(window,'localStorage',{get(){throw Error()}});
      if(!await manifest.acquire())return false;
      for(let i=0;i<2;i++){const r=manifest.begin([]);if(!manifest.settle(r.id,[],'放弃'))return false}
      return manifest.status().includes('仅本次')
    }""")
    assert not errors,errors
    print('PASS two tabs, quota rollback, interrupted flight, invalid and unavailable storage')
    b.close()
