"""Repeated mode transitions on one renderer and regular touch controls."""
from enter8 import enter8
from test_bundle import bundle,root
from sys import argv
from playwright.sync_api import sync_playwright
from shutil import which
with bundle() as t:
    js=t.evaluate
    js('document.fonts.ready')
    for w,h in [(1600,900),(1366,768)]:
        t.set_viewport_size(dict(width=w,height=h))
        assert js("""()=>[...$$('#modes button'),$('#start')].every(b=>{
          const r=b.getBoundingClientRect();
          return r.x>=0&&r.bottom<=innerHeight&&document.elementFromPoint(r.x+r.width/2,r.y+r.height/2).closest('button')===b
        })""")
        if '--capture' in argv:t.screenshot(path=str(root/'phase5'/('menu.jpg' if w==1600 else 'compact.jpg')),quality=94)
    t.set_viewport_size(dict(width=1600,height=900))
    js("""async()=>{
      requestAnimationFrame=()=>{};build();live=true;await manifest.acquire();
      window.initial=JSON.stringify([pref,bench.data]);window.origHandler=window.onkeydown;
      window.loopModes=()=>{
        const counts=[];
        for(const key of ['classic','raid','team','range','raid','classic']){
          const opt=key==='raid'?{...manifest.begin([]),seed:2}:{};
          resetGame(key,opt);proceed();steps(3);
          if(s.mode!==key||p.reload||p.shot||p.swap||input.fire||shots.length||flights.length||
            s.score||s.kills||G.counts.search||G.med||modal.open||pouch.open||
            window.onkeydown!==origHandler||p.mode!==3||p.hp!==100||
            (key==='classic')!==(s.wave===1)||Object.keys(s).filter(k=>['raid','lab','team'].includes(k)&&s[k]).length!==(key==='classic'?0:1))throw Error('leak '+key);
          if(s.lab&&(scene===harborScene||sites.length||enemies.length!==1||s.lab.shots||town.target))throw Error('lab');
          if(s.team&&(enemies.length!==9||sites.length||s.team.events.length||G.slots.plate))throw Error('teams');
          if(s.raid){if(!sites.length||town.route.length===0||!G.slots.body)throw Error('raid');drawPads();settleRaid('放弃')}
          counts.push([key,scene.children.length,enemies.length,sites.length])
        }
        if(JSON.stringify([pref,bench.data])!==initial)throw Error('profile');
        return counts
      }
    }""")
    js("outfit()")
    if '--capture' in argv:t.screenshot(path=str(root/'phase5/briefing.jpg'),quality=94)
    js("resetGame('raid',{...manifest.begin([]),seed:3});proceed();steps(10);render(.016);act('chart')")
    assert js("state==='paused'&&panel==='chart'")
    if '--capture' in argv:t.screenshot(path=str(root/'phase5/map.jpg'),quality=94)
    js("()=>{const time=s.raid.left;loop(performance.now()+9000);if(time!==s.raid.left)throw Error('map clock');proceed();settleRaid('放弃')}")
    last=None
    for i in range(10):
        counts=js('loopModes()')
        if i>=2:assert last==counts,(last,counts)
        last=counts
        print('PASS cycle',i+1,counts,flush=True)
    js("manifest.free();home()")
    t.click('#rackLaunch')
    t.click('#forge')
    t.click('[data-mod=x4]')
    t.click('[data-trial]')
    t.wait_for_function("state==='play'")
    assert js("s.lab&&wield().cfg.sight==='x4'&&!bench.read(3).sight")
    t.keyboard.press('b')
    t.click('[data-do=labStock]')
    t.click('[data-do=menu]')
    t.wait_for_selector('[data-socket=sight]')
    assert js("!bench.read(3).sight&&$('[data-socket=sight]').textContent.includes('4 倍镜')")
    print('PASS draft restored')
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=which('chromium'))
    for w,h in [(844,390),(390,844)]:
        t=b.new_page(viewport=dict(width=w,height=h),has_touch=True,offline=True)
        t.set_default_timeout(60000)
        errors=[]
        t.on('pageerror',lambda e:errors.append(str(e)))
        t.on('request',lambda e:errors.append(e.url[:80]))
        t.set_content((root/'Skybreak.html').read_text());enter8(t)
        js=t.evaluate
        js("()=>{const f=requestAnimationFrame.bind(window);requestAnimationFrame=fn=>fn.name==='loop'?0:f(fn)}")
        if '--capture' in argv:t.screenshot(path=str(root/'phase5'/('touch'+str(w)+'.jpg')),quality=93)
        for mode in ['raid','team','range']:
            t.tap('[data-do=mode-'+mode+']')
            t.tap('#start')
            if mode=='raid':t.tap('[data-do=launchRaid]')
            if mode=='team':t.tap('[data-do=fight]')
            t.wait_for_function("state==='play'")
            js("requestAnimationFrame=()=>{}")
            t.tap('#packKey')
            if mode=='raid':
                assert js("pouch.open")
                t.tap('[data-bag=close]')
            if mode=='team':
                assert js("state==='play'&&!$('#scores').hidden")
                t.tap('#packKey')
            if mode=='range':
                assert js("panel==='lab'")
                t.tap('[data-do=labGun7]')
                t.tap('[data-do=continue]')
            t.tap('[data-do=pause]')
            assert js("state==='paused'")
            t.tap('#modal [data-do=menu]')
            if mode=='raid':
                t.tap('[data-do=abandonRun]')
                t.tap('#modal [data-do=menu]')
            assert js("state==='menu'&&!input.fire&&!modal.open"),mode
        print('PASS mobile',w,h,flush=True)
        assert not errors,errors
        t.close()
    b.close()
