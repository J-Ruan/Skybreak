"""Offline continuation. A seeded chapter-one save, controlled positions and combat.
Real UI launches, holds, inventory operations, clock, receipts and archive views."""
from pathlib import Path
import sys
from rig9 import enter, rig

out = Path(__file__).resolve().parents[1] / 'test-output'
out.mkdir(exist_ok=True)

def run(t, js):
    def snap(name):
        if '--capture' in sys.argv:
            if js("state==='play'"):
                js('render(.016)')
            t.screenshot(path=out/('r2-'+name+'.jpg'), quality=94)
    def click(action):
        t.click('#modal [data-do="'+action+'"]:visible')
    def check(expr):
        assert js(expr), (expr, js("""[state,panel,s.run?.chapter,s.mission?.stage,
          s.mission?.near?.name,p.pos?.toArray(),s.msg,manifest.status(),modal.innerText.slice(0,180)]"""))
    def arrive(target):
        js("""()=>{const q=""" +target+ """;
          p.safe=1000;
          for(let i=0;i<8;i++){
            const a=i*PI/4;
            p.pos.copy(q.pos);p.pos.y=q.floor??q.pos.y;
            p.pos.z+=1.6*cos(a);p.pos.x+=1.6*sin(a);
            p.vel.set(0,0,0);p.eye.copy(p.pos);p.eye.y+=1.72;p.ground=true;
            p.pitch=-.37;p.yaw=-a;advance8(4);
            if(accessible(q)&&p.ground)break
          }}""")
    def hold(n=125):
        t.keyboard.down('f')
        js(f'advance8({n})')
        t.keyboard.up('f')
    def deploy(n):
        t.wait_for_function("panel==='outfit'")
        check(f"manifest.data.book.track==={n}&&!manifest.data.flight")
        if n==2:snap('brief')
        click('launchRaid')
        t.wait_for_function("state==='play'")
        check(f"s.mission.chapter==={n}&&manifest.data.flight!=null")
        if n<5:check(f's.raid.contract==={n-2}')
        print('launched',n,flush=True)
    def depart(n):
        arrive('s.raid.pads[0]')
        hold(12)
        js('advance8(805)')
        check("state==='result'&&!manifest.data.flight&&s.freeze.storyDone")
        check(f"manifest.data.book.story==={n}&&manifest.data.book.fieldNotes.includes({n})")
        snap('report'+str(n))
        click('silver:go:'+str(n+1) if n<5 else 'silver:final')
    def loot_proof(n):
        q=f'sites.find(b=>b.items?.some(o=>o.proof==={n}))'
        arrive(q)
        if n==4:
            js('p.pitch=-.73;advance8(240)')
            snap('order')
        js("()=>{const q="+q+";q.open=true;openPack(q)}")
        snap('proof'+str(n))
        t.click('.vicinity .storyProof')
        t.click('[data-bag=take]')
        t.click('[data-bag=close]')
        js('advance8(10)')
        check(f"G.bag.some(o=>o?.proof==={n})&&s.mission.observed")
    enter(t)
    js("""async()=>{await manifest.update(manifest.data.rev,d=>{
        d.book.story=1;d.induction='done';d.operator=5;return d});lobby.update();await dossier.open(1)}""")
    check("!document.querySelector('.logTracks')")
    click('d7:start:2')
    deploy(2)
    arrive('s.mission.objects[0]')
    hold()
    check('s.mission.active&&s.mission.observed')
    # A nearby grenade legitimately suppresses story dialogue. Check both states.
    js('clearObjects();advance8(350)')
    check('''(()=>{devices.push({kind:'grenade',obj:{position:p.eye}});
      try{return silverline.caption(s.mission)===''}finally{devices.pop()}})()''')
    snap('terminal')
    check("silverline.caption(s.mission).includes('夜刃 · 我')")
    before=js("s.mission.download")
    js('p.pos.z+=6;advance8(150)')
    check("s.mission.wait&&s.mission.download==="+str(before))
    arrive('s.mission.objects[0]')
    js('advance8(870)')
    check("G.bag.some(o=>o?.evidence==='data')")
    depart(2)
    deploy(3)
    arrive('s.mission.objects[1]')
    hold()
    check('s.mission.stage===0')
    arrive('s.mission.objects[0]')
    snap('bed')
    hold()
    check('s.mission.stage===1')
    snap('chart-light')
    arrive('s.mission.objects[1]')
    hold()
    check('s.mission.stage===2')
    snap('signal-light')
    loot_proof(3)
    depart(3)
    deploy(4)
    js("strike(s.raid.elite,9999,false)")
    check('s.run.commander')
    loot_proof(4)
    depart(4)
    deploy(5)
    arrive('s.mission.cart')
    hold()
    check('s.mission.active&&s.mission.observed')
    js('advance8(560)')
    check("s.mission.wait&&s.mission.cart.name==='护送运输车'")
    js('''()=>{const a=s.mission.cart.pos;p.pos.copy(a);p.pos.y=0;p.pos.z+=4;p.pos.x-=2;
      p.pitch=-.18;p.yaw=atan2(2,4);p.vel.set(0,0,0);advance8(10)}''')
    snap('escort')
    js("""()=>{const m=s.mission;
      for(let i=0;i<4500&&m.active;i++){
        p.pos.copy(m.cart.pos);p.pos.y=0;p.pos.z+=1.5;p.ground=true;
        tick(.01)
      }}""")
    check("s.mission.passed&&s.mission.stop===3")
    if '--capture' in sys.argv:
        js('''()=>{const q=s.mission.cart.pos;
          p.pos.set(q.x-2,0,q.z-3);p.eye.copy(p.pos);p.eye.y+=1.72;
          p.pitch=.39;p.yaw=atan2(1,-1.7);p.vel.set(0,0,0);advance8(10)}''')
        snap('reply')
    depart(5)
    check("state==='menu'&&!manifest.data.active&&!manifest.data.book.track")
    snap('radio-brief')
    click('d7:start:6')
    t.wait_for_function("state==='play'")
    check("s.tactical&&s.run.chapter===6&&s.mode==='classic'")
    arrive('s.mission.objects[0]')
    hold()
    check("s.mission.passed&&!town.target")
    # End waves deterministically; the combat balance is outside this test.
    for i in range(1,5):
        js("clearObjects();finishWave()")
        assert '塔台回执' in t.locator('#modal').inner_text()
        if i==4:snap('signal-wave')
        click('boost0')
        check(f's.wave==={i+1}&&s.mission.passed&&s.run.waves==={i}')
    arrive('s.mission.objects[0]')
    js('s.banner=0')
    snap('tower')
    js("""()=>{let boss=enemies.find(e=>e.type===3);
      strike(boss,99999,false);clearObjects();finishWave()}""")
    check("s.freeze.boss&&s.freeze.storyDone&&manifest.data.book.story===6&&!manifest.data.active")
    snap('ending')
    click('silver:tracks')
    t.wait_for_selector('.logTracks')
    t.locator('.logTracks').scroll_into_view_if_needed()
    saved=js('JSON.stringify(manifest.data.book)')
    t.click('.logTracks [data-track="1"]')
    assert '十九，已接收' in t.locator('.trackText:visible').inner_text()
    snap('tracks')
    t.click('.logTracks [data-track="0"]')
    assert t.locator('.trackText:visible').inner_text().count('海风')==4
    snap('public')
    assert saved==js('JSON.stringify(manifest.data.book)')
    check("""(()=>{const d=manifest.preview(archive.pack(manifest.data));
      return d.book.story===6&&d.book.fieldNotes.join(',')==='2,3,4,5,6'})()""")
    click('d7:open:1')
    t.wait_for_selector('.evidence.current [data-do="silver:tracks"]')
    click('silver:tracks')
    check("!!document.querySelector('.logTracks')")
    print('PASS chapters 2–6, field notes, receipts, track switch, exported save')

if __name__=='__main__':
    with rig((1200,720),auto=False) as (t,js,_):
        t.set_default_timeout(30000)
        run(t,js)
