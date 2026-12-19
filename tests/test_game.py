"""Run after build.py with Playwright and Chromium installed. No network needed."""
from enter8 import enter8
from pathlib import Path
from shutil import which
from zipfile import ZipFile
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]/'dist'
with ZipFile(root / 'Skybreak.zip') as archive:
    assert archive.namelist() == ['Skybreak.html']
    html = archive.read('Skybreak.html')
    assert html == (root / 'Skybreak.html').read_bytes()
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which('chromium'))
    page = browser.new_page(offline=True, viewport={'width': 960, 'height': 540})
    errors = []
    page.on('request', lambda request: errors.append(request.url[:80]))
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.on('console', lambda event: errors.append(event.text[:500]) if event.type == 'error' else None)
    page.set_content(html.decode());enter8(page)
    page.evaluate('document.fonts.ready')
    page.click('[data-do=mode-classic]')
    page.click('[data-do=arcade]')
    assert page.evaluate('pref.tactical===false')
    page.click('[data-do=tactical]')
    page.click('#start')
    page.wait_for_function("state==='play'")
    page.evaluate('requestAnimationFrame=()=>{}')
    page.wait_for_timeout(400)
    page.evaluate("""()=>{
      window.advance=n=>{for(let u=0;u<n;u++)tick(.01)};
      window.fresh=()=>{
        resetInput();resetGame();clearObjects();
        s.gap=300;s.queue='r';s.spawn=0;s.banner=0;
        tick(0);advance(2)
      };
      fresh()
    }""")

    def check(label, expression):
        ok = page.evaluate('Boolean(' + expression + ')')
        assert ok, label
        print('PASS', label)

    def step(ticks):
        page.evaluate('advance(' + str(ticks) + ')')

    key = page.keyboard
    check('default loadout', 's.tactical && p.mode===0 && p.ammo[0]===50 && p.reserve[0]===100')
    key.down('Shift')
    key.down('w')
    step(39)
    check('sprint', 'p.sprint>.8 && p.stamina<100')
    key.press('c')
    check('slide', 'p.slide>.6 && p.dashCD>0')
    key.up('w')
    key.up('Shift')
    step(78)
    key.press('z')
    step(40)
    check('prone', "p.stance==='prone' && p.eye.y<.56")
    key.press('z')
    key.down('q')
    step(33)
    check('lean', 'p.lean<-.9 && p.eye.x<p.pos.x-.4')
    key.up('q')
    key.press('h')
    key.press('i')
    step(51)
    check('shoulder and inspect', 'p.shoulder<0 && p.inspect>.17')
    key.press('v')
    step(1)
    check('melee cancels inspect', 'p.melee && !p.inspect')
    page.evaluate("fresh();p.pos.set(5.8,0,13.7);advance(2)")
    key.press('Space')
    check('mantle starts', 'p.vault>0')
    step(65)
    check('mantle onto concrete', 'p.ground && p.pos.y>1')
    page.evaluate('fresh();p.pos.set(3,0,17.3);p.reserve[0]=1;advance(3)')
    key.down('f')
    step(47)
    key.up('f')
    check('resupply', 'p.reserve[0]===100 && s.resupplies===1')
    page.evaluate('fresh()')
    for mode, rounds in ((1,1),(2,3),(0,9)):
        key.press('t')
        page.evaluate('window.before=s.bullets')
        key.down('j')
        step(51)
        key.up('j')
        check('trigger ' + str(mode), f'p.fireModes[0]==={mode} && s.bullets-before==={rounds}')
    page.evaluate("G.slots.second=makeItem('w2');refreshGear()")
    key.press('r')
    step(50)
    check('magazine removed', 'p.ammo[0]===0 && p.reserve[0]===137')
    key.press('2')
    step(41)
    check('mid-reload swap', 'p.mode===2 && !p.reload && p.reserve[0]===137')
    key.press('1')
    step(220)
    check('insert before bolt', 'p.chamber[0] && p.ammo[0]===50 && p.reserve[0]===87')
    key.press('2')
    step(40)
    key.press('1')
    step(40)
    check('bolt persists across swaps', 'p.chamber[0] && p.reload')
    step(76)
    check('bolt released', '!p.chamber[0] && !p.reload')
    page.evaluate("G.slots.second=makeItem('w10');refreshGear()")
    key.press('2')
    step(43)
    page.mouse.down(button='right')
    key.down('Shift')
    step(50)
    check('scope hold', 'p.mode===10 && p.aim>.9 && p.breath>.9')
    page.mouse.up(button='right')
    key.up('Shift')
    page.evaluate("G.slots.second=makeItem('w13');refreshGear()")
    key.press('2')
    step(50)
    key.press('y')
    check('MG3', 'p.mode===13 && dialRPM(guns[13])===990')
    key.press('p')
    check('pause', "panel==='pause' && state==='paused'")
    page.click('[data-do=continue]')
    check('resume', "state==='play'")
    page.evaluate("""()=>{
      fresh();
      window.shotAt=(x,z,y)=>{
        const m={mode:0,hit:false,tag:false};
        flights.push({pos:new V(x,y,z),vel:new V(0,0,-184),out:new V(x,y,z),d:0,power:1,shot:m});
        for(let i=0;i<5;i++)rounds(.01)
      };
      spawn('d',new V(0,1.22,10));enemies[0].facing=0;
      shotAt(0,14,1.22)
    }""")
    check('shield stops front', 'enemies[0].hp===enemies[0].max && enemies[0].guardHp===128')
    page.evaluate('shotAt(0,14,1.74)')
    check('head exposed', 's.headshots===1 && enemies[0].hp<enemies[0].max')
    page.evaluate("fresh();spawn('r',new V(15.6,1.22,-11));shotAt(15.6,-7,1.22)")
    check('wood penetration', 's.pierced===1 && s.damage>0 && s.damage<32')
    page.evaluate("fresh();spawn('r',new V(5.8,1.22,11.2));shotAt(5.8,14,.98)")
    check('concrete stops shot', 's.damage===0')
    page.evaluate("""()=>{
      fresh();spawn('r',new V(0,1.22,7));deployEnemyDevice(enemies[0],'smoke',new V(0,0,11));advance(145)
    }""")
    check('smoke blocks sight', 'clouds.length && !clearLine(p.eye,new V(0,1.22,7))')
    page.evaluate("""()=>{
      fresh();spawn('r',new V(0,1.22,7));deployEnemyDevice(enemies[0],'grenade',p.eye);advance(174)
    }""")
    check('grenade detonates', 'p.shield<50 && devices.length===0')
    page.evaluate("""()=>{
      fresh();spawn('t',new V(0,1,3));advance(445)
    }""")
    check('carrier deploys', "enemies[0].sent===2 && enemies.some(e=>e.code==='m')")
    page.evaluate("""()=>{
      for(let i=0;i<14;i++){
        pref.primary=i;fresh();p.shot=true;advance(1);render(.016);
        if(p.ammo[i]!==guns[i].mag-1)throw Error('shot '+i);
        rig.scene.traverseVisible(m=>{if(!m.matrixWorld.elements.every(Number.isFinite))throw Error('matrix '+i)});
        if(!rig.weapon(i).g.visible)throw Error('invisible '+i)
      }
    }""")
    check('14 weapons', 'p.mode===13 && Number.isFinite(p.eye.y)')
    page.evaluate('pref.tactical=false;fresh();jump();advance(12);jump();dash()')
    check('arcade', 'p.jumps===0 && p.dash && !s.tactical && availableAmmo()')
    for i, button in enumerate('1234567890-=[]'):
        key.press(button)
        step(65)
        check('arcade shortcut ' + button, f'p.mode==={i}')
    browser.close()
    assert not errors, errors
    print('Offline bundle verified')
