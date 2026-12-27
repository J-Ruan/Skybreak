"""Control, accessibility, kit, live HUD and inventory regressions."""
from rig9 import rig,enter,click,root
with rig(auto=False) as (page,js,_):
    def capture(name):
        page.screenshot(path=root.parent/'test-output'/('clear-'+name+'.jpg'),quality=92)
    page.on('console',lambda msg:print(msg.text[:250]) if msg.type=='warning' and 'Error' in msg.text else None)
    enter(page)
    print('lobby')
    page.click('[data-base=archive]')
    page.wait_for_selector('.records10')
    assert js("$('.seasonEntry').scrollHeight<=$('.seasonEntry').clientHeight+2")
    capture('archive')
    page.click('.records10 summary')
    assert js("$('.records10').open")
    js("home();openScreen('settings')")
    click(page,'pref-clarity')
    def adjust(key,value):
        js("""([k,n])=>{const el=$('[data-opt='+k+']');if(el.type==='checkbox')el.checked=n;else el.value=n;
        el.dispatchEvent(new Event('input',{bubbles:true}))}""",[key,value])
    for key,value in [('hudZoom',1.05),('hudAlpha',.9),('colorMode','redGreen'),('captionAlpha',.45),
                      ('ads4',1.65),('gunSound',.4),('pauseBed',.1),('lowLife',.3)]:
        adjust(key,value)
    capture('settings')
    click(page,'pref-input')
    page.click('.keyConfig summary')
    click(page,'bind-KeyF')
    page.keyboard.press('w')
    assert js("clarity.code('KeyW')==='KeyF'&&clarity.code('KeyF')==='KeyW'"),js('pref.bindings')
    click(page,'bind-KeyM')
    page.keyboard.press('l')
    assert js("clarity.code('KeyL')==='KeyM'&&clarity.hints('M 地图')==='L 地图'")
    js("home()")
    js("""async()=>{
        await manifest.flush();
        await manifest.update(manifest.data.rev,d=>{
          const w=mint('w1',1),w2=mint('w2',1);
          d.stock.push(w,w2,mint('rifle',18),mint('wrap',1),mint('relic0',1));
          d.kit=[w.pid];d.recent=planOf([w2]);return d
        })
    }""")
    print('keys',js('[pref.hudZoom,pref.ads4,pref.gunSound,pref.pauseBed,pref.bindings]'))
    click(page,'mode-raid')
    page.click('#start')
    page.wait_for_selector('[data-do=kit10-plans]')
    def kit(k):click(page,'kit10-'+k)
    kit('plans')
    for n in range(3):
        kit('save'+str(n))
        assert js(f'manifest.data.plans[{n}][0].key==="w1"')
    kit('last')
    assert js('kitOf(manifest.data)[0].key==="w2"')
    kit('apply0')
    assert js('kitOf(manifest.data)[0].key==="w1"')
    before=js('JSON.stringify(manifest.data.stock)')
    kit('stock')
    assert js('turnaround.pending&&$("[data-do=launchRaid]").disabled'),js('content.innerText')
    capture('quote')
    kit('cancel')
    assert js('JSON.stringify(manifest.data.stock)')==before
    kit('stock')
    kit('accept')
    assert js("""kitOf(manifest.data).some(o=>o.key==='aid')&&kitOf(manifest.data)[0].rounds===guns[1].mag&&manifest.data.coins<10000"""),js('content.innerText')
    cost=js('manifest.data.coins')
    kit('stock')
    assert js('manifest.data.coins')==cost
    assert js('!turnaround.pending&&manifest.held')
    capture('kit')
    print('kit ok',cost)
    click(page,'launchRaid')
    page.wait_for_function("state==='play'||panel==='error'")
    assert js("state==='play'")
    page.keyboard.down('f')
    assert js('input.forward&&!input.use')
    page.keyboard.up('f')
    assert js('!input.forward')
    page.keyboard.down('w')
    assert js('input.use&&!input.forward')
    page.keyboard.up('w')
    page.keyboard.press('l')
    assert js("panel==='chart'")
    page.keyboard.press('l')
    assert js("state==='play'&&!modal.open")
    js("advance8(20);s.time=21;render(.016);display.getContext().finish()")
    assert js("$('#ability').getBoundingClientRect().bottom<H-153*instrumentScale(W,H)")
    assert js("(()=>{const v=p.aim;p.aim=1;const ok=[1,2,3,4,6,8].every(power=>clarity.sensitivity({power})===pref.sensitivity*pref['ads'+power]);p.aim=v;return ok})()")
    capture('hud')
    js("pref.immersion=true;p.hp=18;p.ammo[p.mode]=3;render(.016);display.getContext().finish()")
    capture('low')
    js("pref.immersion=false;s.raid.holding=s.raid.pads[0];settleRaid('撤离成功')")
    assert js("panel==='debrief'&&!!$('.after10')"),js('content.innerText')
    capture('end')
    click(page,'again10')
    page.wait_for_function("panel==='outfit'")
    assert js("selection.length>0&&!manifest.data.flight")
    print('replay ok')
    js("home()")
    js('depot.open()')
    page.wait_for_selector('#tiles')
    js("""()=>{
      const [a,b]=Array.from($$('#tiles .tile')).filter(t=>t.querySelector('.gunArt'));
      if(!b)throw Error('两件枪械未入库');
      const dataTransfer=new DataTransfer();
      a.dispatchEvent(new DragEvent('dragstart',{bubbles:true,dataTransfer}));
      b.dispatchEvent(new DragEvent('dragover',{bubbles:true,clientX:470,clientY:300,dataTransfer}));
    }""")
    assert js("!!$('#compare10')&&$('#compare10').innerText.includes('换弹')")
    capture('compare')
    js("document.dispatchEvent(new DragEvent('dragend'))")
    page.locator('#find').fill('AUG')
    assert js("$$('#tiles .tile').length===1")
    page.locator('#find').fill('')
    page.locator('#sort').select_option(index=5)
    assert js("!!$('#tiles .treasure10')")
    page.reload()
    page.click('#enterGame')
    page.wait_for_selector('#introGate',state='detached')
    assert js('manifest.refresh()')
    assert js("pref.gunSound===.4&&pref.pauseBed===.1&&pref.hudAlpha===.9&&pref.ads4===1.65&&clarity.code('KeyW')==='KeyF'")
    print('PASS persistent controls, quote, loadout, HUD, replay and comparison')
