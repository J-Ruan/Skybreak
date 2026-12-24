"""Offline harbor review. Use --capture to save local, unedited browser frames."""
import sys
from rig9 import rig, enter, click
from rig8 import root

out = root.parent / 'test-output' / 'quay'
if '--capture' in sys.argv:
    out.mkdir(exist_ok=True, parents=True)

def run():
    with rig((1440, 810), auto=False) as (page, js, _):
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
        enter(page)
        js("pref.quality='high';resize()")
        redraw()
        assert js("lobby.view.painted")
        capture("base")
        base('roles')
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
        capture('shop')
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
        stock('close')
        js("harborRooms.update(performance.now())")
        base("archive")
        click(page,"d7:tab:1")
        room("archive","casefile")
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
        assert js("harborRooms.active.includes('夜间')")
        js("home();harborRooms.update(performance.now())")
        print("PASS resale, medicine, warehouse, archive, armory, night storm",flush=True)
        redraw()
        assert js("state==='menu'&&!modal.open&&!harborRooms.active")
        click(page,'extras')
        base('apron')
        redraw()
        assert not js("lobby.view.painted")
        capture('geometry')
        click(page,'extras')
        base('apron')
        redraw()
        assert js("lobby.view.painted")
        base('roles')
        for i in range(8):
            base('role'+str(i))
            page.wait_for_function(f"manifest.data.operator==={i}")
            redraw()
            assert js("lobby.view.actor.userData.head.children.some(n=>n.name.startsWith('skin_'))")
            capture('agent-'+str(i))
        print('PASS return, 3D fallback, 8 operators',flush=True)
if __name__=='__main__':
    run()
