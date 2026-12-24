"""Offline harbor review. Use --capture to save local, unedited browser frames."""
import sys
from rig9 import rig, enter, click
from rig8 import root

out = root.parent / 'test-output' / 'riverwatch'
if '--capture' in sys.argv:
    out.mkdir(exist_ok=True, parents=True)

def run():
    touch='--touch' in sys.argv
    with rig((960, 540) if touch else (1440, 810), touch=touch, auto=False) as (page, js, _):
        def capture(name):
            if '--capture' in sys.argv:
                page.screenshot(path=out/(name+'.jpg'), quality=94)
        def tap(attr, name):
            page.locator(f'[{attr}="{name}"]:visible').first.click(timeout=7000)
        def base(action):
            tap('data-base', action)
        def stock(action):
            tap('data-stock', action)
        def redraw():
            js("""async()=>{
              await portraits.ready();
              lobby.frame(performance.now()+200);
              await portraits.ready();
              display.getContext().finish();
              lobby.frame(performance.now()+500);
              display.getContext().finish()
            }""")
            assert not js('display.getContext().getError()')
        def resize(w,h):
            page.set_viewport_size(dict(width=w,height=h))
            js("resize()")
        def room(name, key):
            page.wait_for_function("""key=>{
              harborRooms.update(performance.now());
              return harborRooms.active.startsWith(key+'/')&&document.body.dataset.station===key
            }""", arg=key, timeout=12000)
            js('display.getContext().finish()')
            assert not js('display.getContext().getError()')
            capture(name)
        def ripple():
            js("pref.reduced=false;document.body.classList.remove('stillWater')")
            page.mouse.move(390,300)
            page.mouse.move(480,380)
            assert js("""()=>{
              const el=document.getElementById('wake');
              return el.getAnimations({subtree:true}).length>0&&
                (!el.showPopover||el.matches(':popover-open'))&&
                getComputedStyle(el).pointerEvents==='none'
            }""")
            js("pref.reduced=true;document.body.classList.add('stillWater')")
        if not touch:
            page.wait_for_selector('#enterGame')
            assert not page.locator('#introGate small').count()
            ripple()
            assert js('!live&&!localStorage.length&&front.inert')
        enter(page)
        js("pref.quality='high';resize()")
        redraw()
        assert js("!!lobby.view.bay.getObjectByName('Blacktide • west apron')")
        if touch:
            for w,h in [(390,844),(320,568),(844,390),(568,320)]:
                resize(w,h)
                redraw()
                capture(f"mobile-{w}")
                btn=page.locator("#dispatch [data-do=warmup]")
                assert btn.is_visible()
                assert btn.evaluate("b=>{const r=b.getBoundingClientRect();return b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))}")
                print('PASS touch lobby',w,h,flush=True)
            resize(1000,575)
            redraw()
            click(page,"mode-raid")
            page.click("#start")
            click(page,"practice")
            page.select_option("#weather8","7")
            assert js("portUI.outlook().initial.includes('雷暴')")
            for code in range(14):
                page.select_option("#weather8",str(code))
                page.wait_for_function("""()=>{
                  harborRooms.update(performance.now());
                  return harborRooms.active==='port/'+portUI.outlook().initial && document.body.dataset.station==='port'
                }""")
                assert js("!!harborRooms.scene.getObjectByName('Blacktide • forecast')")
                assert not js("display.getContext().getError()")
                print('PASS',code,js('harborRooms.active'))
            for w,h in [(390,844),(568,320)]:
                resize(w,h)
                room(f"brief-{w}","port")
                start=page.locator('#modal button[data-do=launchRaid]')
                assert start.is_visible()
                assert start.evaluate("b=>{const r=b.getBoundingClientRect();return b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))}")
            print('PASS mobile')
            return
        capture("base")
        assert page.locator('#dispatch [data-do=warmup] svg').bounding_box()['width']>=24
        page.mouse.move(126,294)
        assert not js("document.querySelector('#wake').getAnimations({subtree:true}).length")
        js("pref.reduced=false;lobby.update()")
        page.mouse.move(296,387)
        assert js("document.querySelector('#wake').getAnimations({subtree:true}).length>0")
        js("pref.reduced=true;lobby.update()")
        page.mouse.move(2,2)
        click(page,'settings')
        assert js("modal.classList.contains('shore')")
        ripple()
        click(page,'back')
        base('roles')
        ripple()
        redraw()
        capture("roles")
        base('portrait')
        redraw()
        assert js("lobby.view.actor.userData.head.children.find(n=>n.name.startsWith('skin_')).morphTargetInfluences[0]===0")
        capture("near")
        base("base")
        base("shop")
        page.wait_for_selector('.traderArt')
        js('harborRooms.update(performance.now())')
        assert js("harborRooms.active==='shop'&&!harborRooms.scene")
        assert not js("document.querySelector('.traderArt').getAnimations({subtree:true}).length")
        def check_selected():
            assert js("""()=>{
              const card=document.querySelector('.depot .tile.active');
              if(!card)return false;
              const mark=getComputedStyle(card,'::before');
              return parseFloat(mark.width)<32&&parseFloat(mark.height)<32
            }""")
        check_selected()
        capture('shop')
        ripple()
        js('pref.reduced=false')
        before=js("[manifest.data.coins,manifest.data.stock.length]")
        stock('pick:w2')
        assert js("document.querySelector('.counterCaption span').textContent.includes('AKM')")
        assert js("document.querySelector('.traderArt').getAnimations({subtree:true}).length>0")
        stock('buy')
        assert js("[manifest.data.coins,manifest.data.stock.length]")==before
        stock('cancel')
        assert js("[manifest.data.coins,manifest.data.stock.length]")==before
        assert not page.locator('.traderArt.signed').count()
        stock('pick:w0')
        price=js("listing(manifest.data,'w0').cost")
        stock('buy')
        stock('confirm')
        page.wait_for_selector(".traderArt.signed")
        assert js("[manifest.data.coins,manifest.data.stock.length]")==[before[0]-price,before[1]+1]
        page.wait_for_function("document.querySelector('.traderArt em').getAnimations().every(a=>a.playState==='finished')")
        capture('receipt')
        print('PASS live plate, operator, preview, cancellation & confirmed ledger',flush=True)
        js("pref.reduced=true")
        for w,h in [(844,390),(568,320),(320,568),(390,844),(1024,600),(1024,1366)]:
            resize(w,h)
            if w<=1000:
                stock('tab:0')
            stock('pick:w0')
            capture(f'detail-{w}-{h}')
            stock('buy')
            stock('cancel')
            assert js('manifest.data.coins')==before[0]-price
            if w<=1000:
                stock('tab:0')
            check_selected()
            capture(f'goods-{w}-{h}')
            print('PASS market', w,h,flush=True)
        resize(1440,810)
        stock('filter:4')
        stock("pick:"+js("manifest.data.stock[0].pid"))
        stock('sell')
        assert js("manifest.data.stock.length===1")
        stock('confirm')
        page.wait_for_selector(".traderArt.signed")
        assert js("manifest.data.stock.length===0 && manifest.data.coins>"+str(before[0]-price))
        stock("filter:3")
        stock("pick:aid")
        stock("buy")
        stock("confirm")
        page.wait_for_selector(".traderArt.signed")
        stock('switch')
        page.wait_for_selector('.depot[data-shop=no]')
        assert not page.locator('.traderArt').count()
        room("supply","case")
        ripple()
        stock('close')
        js("harborRooms.update(performance.now())")
        base("archive")
        click(page,"d7:tab:1")
        room("archive","casefile")
        ripple()
        click(page,"d7:close")
        js("harborRooms.update(performance.now())")
        # Inspect the real draw call to catch side cropping and supports
        # remaining visible when a weapon has been rotated or enlarged.
        js('''()=>{
          const render=display.render;
          display.render=function(stage,camera){
            render.call(this,stage,camera);
            const pad=stage.getObjectByName("Vise • pad");
            if(!pad)return;
            const gun=stage.children.find(g=>g.isGroup&&g.children.length===1&&g.children[0].isObject3D&&g!==pad.parent);
            if(!gun)throw Error("No weapon in rack");
            const p=new THREE.Vector3(), box=new THREE.Box3();
            gun.traverseVisible(m=>{
              if(!m.isMesh||m.isInstancedMesh)return;
              for(let i=0;i<m.geometry.attributes.position.count;i++)
                box.expandByPoint(m.getVertexPosition(i,p).applyMatrix4(m.matrixWorld));
            });
            window.rackCheck={rest:pad.parent.visible,inside:box.min.x>=camera.left&&box.max.x<=camera.right&&box.min.y>=camera.bottom&&box.max.y<=camera.top};
          };
          window.restoreRenderer=()=>display.render=render
        }''')
        page.click("#rackLaunch")
        page.wait_for_selector("#inventory button")
        js("async()=>{await new Promise(requestAnimationFrame);display.getContext().finish()}")
        capture("rack")
        ripple()
        for i in range(14):
            page.locator('#inventory [data-id="'+str(i)+'"]').click()
            js('async()=>{await new Promise(requestAnimationFrame);display.getContext().finish()}')
            assert js("!display.getContext().getError() && !!display.info.render.calls")
            assert js("rackCheck.rest && rackCheck.inside"),(i,js("rackCheck"))
            if i in (2,8,9):
                capture("rack-"+str(i))
        page.click("#closer")
        page.wait_for_function("!rackCheck.rest")
        page.click("#resetBay")
        page.wait_for_function("rackCheck.rest")
        box=page.locator("#bay").bounding_box()
        page.mouse.move(box["x"]+180,box["y"]+155)
        page.mouse.down()
        page.mouse.move(box["x"]+250,box["y"]+155)
        page.mouse.up()
        page.wait_for_function("!rackCheck.rest")
        js("restoreRenderer();true")
        page.click("#rackBack")
        click(page,"mode-raid")
        page.click("#start")
        click(page,"practice")
        page.select_option("#weather8","7")
        assert js("portUI.outlook().initial.includes('雷暴')")
        room('storm','port')
        ripple()
        assert js("!!harborRooms.scene.getObjectByName('Blacktide • forecast')")
        for code,name in [(0,"day"),(3,"dusk"),(4,"fog"),(7,"night")]:
            page.select_option("#weather8",str(code))
            page.wait_for_function('''()=>{
              harborRooms.update(performance.now());
              return harborRooms.active==='port/'+portUI.outlook().initial && document.body.dataset.station==='port'
            }''')
            js('display.getContext().finish()')
            capture(name)
            assert js("!!harborRooms.scene.getObjectByName('Blacktide • forecast')")
        assert js("harborRooms.active.includes('夜间')")
        # Drive the same double-buffered renderer across a lightning peak.
        # Wait for the submitted frame, then present it on the next update.
        js("""async()=>{
          const u=harborRooms.scene.getObjectByName('Blacktide • forecast').material.uniforms;
          const idle=window.requestIdleCallback,flash=pref.flash;
          const origin=(Math.ceil(performance.now()/10600)+1)*10600;
          const tick=async dt=>{
            // WebGL fences only report completion on a later event-loop turn.
            const t=origin+dt;
            for(let i=0;i<10;i++){
              harborRooms.update(t+i);
              display.getContext().finish();
              await new Promise(requestAnimationFrame);
              if(u.clock.value>=t*.001){
                // Present the submitted surface before taking a screenshot.
                // SwiftShader may signal the fence several frames later.
                for(let j=0;j<8;j++){
                  harborRooms.update(t+i+j+1);
                  await new Promise(requestAnimationFrame)
                }
                return u.flash.value
              }
            }
            throw Error('Forecast did not advance '+u.clock.value+' / '+t)
          };
          try{
            if(u.flash.value!==0||u.clock.value!==1.91)throw Error('Reduced motion');
            window.requestIdleCallback=undefined;
            pref.reduced=false;
            pref.flash='off';
            if(await tick(2530)!==0)throw Error('Flash disabled');
            pref.flash='weak';
            const weak=await tick(13130);
            if(weak<.07||weak>.09)throw Error('Weak flash '+weak);
            pref.flash='strong';
            if(await tick(22770)>.001)throw Error('Unexpected flash');
            if(await tick(23730)<.27)throw Error('Missing lightning')
          }finally{pref.reduced=true;pref.flash=flash;window.requestIdleCallback=idle}
        }""")
        capture('lightning')
        js("home();harborRooms.update(performance.now())")
        print("PASS resale, medicine, warehouse, archive, armory, night storm",flush=True)
        redraw()
        assert js("state==='menu'&&!modal.open&&!harborRooms.active")
        click(page,'extras')
        assert not page.locator('[data-base=apron]').count()
        assert not js("portStudio.apron||lobby.view.switchSet")
        page.click('#modal [data-base=reset]')
        base('roles')
        for i in range(8):
            base('role'+str(i))
            page.wait_for_function(f"manifest.data.operator==={i}")
            redraw()
            assert js("lobby.view.actor.userData.head.children.some(n=>n.name.startsWith('skin_'))")
            assert js("lobby.view.actor.userData.head.getObjectByName('groom')?.visible")
            assert js("lobby.view.actor.userData.head.children.find(n=>n.name.startsWith('skin_')).geometry.index.count>100000")
            capture('agent-'+str(i))
            # Sample the skeleton without rasterizing each intermediate pose.
            assert js("""()=>{
              const actor=lobby.view.actor, data=actor.userData,hold=data.hold;
              const bone=n=>actor.getObjectByName(n);
              const foot=()=>['ankle.L','ankle.R'].map(k=>bone(k).getWorldPosition(new THREE.Vector3()));
              let feet,first,travel=0;
              try{
                pref.reduced=false;
                for(let i=0;i<=32;i++){
                  data.update(i*.38,0,0,1,0,{inspect:i>=28?(i-28)/4:0});
                  actor.updateMatrixWorld(true);
                  const here=foot();
                  feet??=here;
                  if(here.some((v,j)=>v.distanceTo(feet[j])>.002))throw Error('Boot slip');
                  first??=bone('pelvis').position.clone();
                  travel=Math.max(travel,first.distanceTo(bone('pelvis').position));
                  for(const [hand,key] of [['wrist.L','left'],['wrist.R','right']]){
                    const grip=hold[key].clone().applyMatrix4(bone('stock').matrixWorld);
                    if(grip.distanceTo(bone(hand).getWorldPosition(new THREE.Vector3()))>.002)throw Error('Detached hand')
                  }
                }
                return travel>.04&&!!bone('ruck')?.children.length
              }finally{pref.reduced=true}
            }""")
            if '--capture' in sys.argv:
                js('lobby.view.paint(1.4,3.32,1.26,0,0);display.getContext().finish()')
                capture('pack-'+str(i))
            if i>0:
                base('portrait')
                redraw()
                capture('close-'+str(i))
                base('reset')
                redraw()
        print('PASS return, idle motion, grip, foot placement and 8 packs',flush=True)
if __name__=='__main__':
    run()
