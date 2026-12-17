"""Read the unmodified ab33eca build with --before, then replay on the new bundle."""
from test_bundle import bundle
from sys import argv
with bundle() as page:
    js=page.evaluate
    js("()=>{requestAnimationFrame=()=>{};build();live=true;isolate(0);proceed();walk(.01)}")
    result=js("""()=>{
      const total=()=>[...G.bag,...Object.values(G.slots),...nearBins().flatMap(b=>b.items)].reduce((a,o)=>a+(o?.key==='light'?o.n:o?.mods&&caliber(def(o).gun)==='light'?o.rounds-(o.aidAmmo||0):0),0);
      const click=k=>$('[data-cell='+k+']').click(),act=k=>$('[data-bag='+k+']').click();
      const before=total();openPack();click('emain');act('drop');click('eside');act('unload');click('b0');act('drop');act('close');
      for(let n=0;n<3;n++){
        input.recover=true;steps(340,fieldTick);openPack();click('eside');act('unload');
        const k=G.bag.findIndex(o=>o?.key==='light');
        if(k>=0){click('b'+k);act('drop')}act('close')
      }
      openPack();for(const b of nearBins())for(const o of b.items.slice())transact('n'+o.uid,'take',true);
      const after=total();closePack();isolate();proceed();
      G.slots.body.hp=0;const broken=desc(G.slots.body);protectedDamage(30,'胸部');
      G.bag[0].n=148;const item=makeItem('rifle',12);leaveItems([item]);
      transact('b0','n'+item.uid,true);
      return [before,after,broken,G.counts.absorbed,G.counts.pick,G.counts.drop,G.bag[0].n,G.counts.outUnits]
    }""")
    print(result)
    if '--before' in argv:
        assert result[:2]==[162,186] and result[3:7]==[0,1,1,10]
    else:
        assert result[:2]==[162,162] and '已破损' in result[2] and result[3:]==[0,0,1,10,138]
        js("""()=>{
          for(const [slot,key] of [['head','h1'],['body','v1'],['plate','plate']]){
            for(const n of [catalog[key].max,1,0]){
              const o=makeItem(key);o.hp=n;
              if(!desc(o).includes(n?'剩余可吸收 '+n:'已破损'))throw Error(key);
              const a=armorDamage({[slot]:o},30,slot==='head'?'头部':'胸部');
              if(a.absorbed!==n-o.hp||a.absorbed!==min(n,round(a.raw*def(o).rate)))throw Error(slot)
            }
          }
          isolate();proceed();const check=b=>{if(!b)throw Error('transfer audit')};
          G.bag[0].n=148;const o=makeItem('rifle',12);leaveItems([o]);
          const tx=(a,b)=>transact(a,b,true);
          tx('n'+o.uid,'b0');check(G.counts.inUnits===2&&!G.counts.drop);
          splitCell('b0');tx('b0','b4');check(G.counts.pick===1&&!G.counts.drop);
          const w=makeItem('w0');leaveItems([w]);tx('emain','n'+w.uid);
          check(G.counts.inUnits===3&&G.counts.outUnits===1);
          G.bag=G.bag.map(()=>makeItem('dot'));check(tx('n'+o.uid,'take').error&&G.counts.inUnits===3);
          G.slots.main.rounds=G.slots.side.rounds=0;input.recover=true;
          steps(320,fieldTick);check(G.slots.side.aidAmmo===8&&G.rescueCD);
          steps(60,tickMagazine);check(p.mode===14&&unload(activeGun()));
          for(let i=0;i<8;i++)shoot();
          steps(360,fieldTick);check(!activeGun().rounds);steps(1620,fieldTick);
          check(activeGun().aidAmmo===8);
          G.bag[0]=makeItem('extended');check(!changePart('magazine',G.bag[0])&&!changePart('magazine',null,true));
          G.bag[0]=makeItem('light',9);reload();steps(40,tickMagazine);selectSlot('main');steps(60,tickMagazine);
          check(reserveOf('light')===9&&!G.slots.side.aidAmmo);
          isolate();check(!G.rescueCD&&!G.slots.side.aidAmmo)
        }""")
        print('PASS rescue, real rounds, rollback, all armor slots and boundary accounting')
