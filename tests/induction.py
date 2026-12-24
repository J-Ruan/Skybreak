"""Guide light. Walk the actual port with simulation inputs, then test each chapter receipt."""
from rig9 import click, enter, rig
from pathlib import Path
import sys

out=Path(__file__).resolve().parents[1]/'test-output'
out.mkdir(exist_ok=True)
# Aim at the next real waypoint. No position/stage changes in the prologue.
walk="""()=>{const l=s.raid.lesson,q=l.points[l.step],pad=l.step===5;
 let route=[],last;
 for(let i=0;i<7000;i++){
   if(pad?!padReason(q):accessible(q,1.94)){
     resetInput();const v=q.pos.clone().sub(p.eye);
     p.yaw=atan2(v.x,-v.z);p.pitch=atan2(v.y,hypot(v.x,v.z));
     advance8(14);return true
   }
   if(last!==town.route){
     last=town.route;route=last.slice();
     while(route.length>1&&p.pos.distanceTo(route[1])<p.pos.distanceTo(route[0]))route.shift();
     if(route.length>1&&range(route[0],p.pos)<.74)route.shift()
   }
   while(route.length&&range(p.pos,route[0])<.48)route.shift();
   const v=route[0]||q.pos;
   p.yaw=atan2(v.x-p.pos.x,p.pos.z-v.z);p.pitch=0;input.forward=true;
   tick(.01)
 }
 return false}"""
def check(t,js):
    t.set_default_timeout(45000)
    def snap(name):
        if '--capture' in sys.argv:
            if js("state==='play'"):js("render(.016)")
            t.screenshot(path=out/(name+'.jpg'),quality=91)
    def state():
        return js('[state,panel,p.pos?.toArray(),s.raid?.lesson?.step,s.msg,town.route.slice(0,2),p.supply?.name,manifest.status()]')
    def stage(i):
        assert js('s.raid.lesson.step')==i,state()
        print('step',i+1,js('p.pos.toArray()'),flush=True)
    def use(n=140):
        t.keyboard.down('f')
        js('advance8('+str(n)+')')
        t.keyboard.up('f')
    enter(t)
    js("lobby.update()")
    before=js("structuredClone(manifest.data)")
    assert before['induction']=='pending'
    snap("invite")
    click(t,'beacon:begin')
    t.wait_for_function("state==='play'")
    js('advance8(50)')
    stage(0)
    snap('lesson')
    assert js('!s.skill&&!enemies.length&&!manifest.data.flight&&s.run.practice')
    assert js(walk),state()
    stage(1)
    use(40)
    js("advance8(5)")
    assert js("!p.interact")
    use()
    stage(2)
    assert js(walk),state()
    use()
    assert js('pouch.open'),state()
    snap("supply")
    t.keyboard.press('Escape')
    js("advance8(10)")
    stage(2)
    use()
    t.click('.vicinity .practiceCell')
    t.click('[data-bag=take]')
    t.click('[data-bag=close]')
    js("advance8(40)")
    stage(3)
    js("""()=>{p.pitch=.62;p.shot=true;advance8(35)}""")
    stage(3)
    js("""()=>{const v=s.raid.lesson.points[3].pos.clone().sub(p.eye);
      p.yaw=atan2(v.x,-v.z);p.pitch=atan2(v.y,hypot(v.x,v.z));advance8(20)}""")
    snap('target')
    t.keyboard.down('j');js("advance8(65)");t.keyboard.up('j')
    stage(4)
    assert js(walk),state()
    use()
    stage(5)
    assert js(walk),state()
    use(12)
    js("advance8(310)")
    assert js("s.raid.holding&&state==='play'")
    snap('exit')
    t.keyboard.down('s');js("advance8(150)");t.keyboard.up('s')
    assert js('!s.raid.holding&&s.raid.progress===0'),state()
    assert js(walk),state()
    use(10)
    js("advance8(803)")
    assert js("state==='result'"),state()
    t.wait_for_function("manifest.data.induction==='done'")
    snap("success")
    after=js('structuredClone(manifest.data)')
    for k in before:
        if k not in ['rev','induction','settings']:assert before[k]==after[k],k
    click(t,'beacon:first')
    t.wait_for_function("panel==='outfit'")
    assert js("manifest.data.book.track===1&&!manifest.data.flight&&!dispatchUI.practice")
    snap("outfit")
    print('PASS offline prologue and confirmation',flush=True)
    # Isolate field and settlement rules by placing player at a valid quest location.
    def deploy():
        click(t,'launchRaid')
        t.wait_for_function("state==='play'")
        assert js('s.run.chapter===1&&!s.raid.practice&&!!manifest.data.flight')
    def at_case():
        js("""()=>{const q=s.mission.objects[0];p.pos.copy(q.pos);p.pos.y=0;p.pitch=-1;
            p.eye.copy(p.pos);p.eye.y+=1.72;p.vel.set(0,0,0);p.ground=true;
            p.safe=100;advance8(3)}""")
        assert js('s.mission.hxSeen'),state()
    def depart():
        js("""()=>{p.pos.copy(s.raid.pads[0].pos);p.eye.copy(p.pos);p.eye.y+=1.72;
            p.vel.set(0,0,0);p.ground=true;p.safe=100;advance8(10)}""")
        use(15);js("advance8(805)")
        assert js("state==='result'&&!manifest.data.flight"),state()
    for mode in ['early','seen','missing','success']:
        deploy()
        if mode!='early':at_case()
        if mode in ['early','seen']:
            js("p.hp=0;tick(.01)")
        else:
            use()
            assert js("G.bag.some(o=>o?.evidence==='black')"),state()
            if mode=='missing':assert js("!transact('b'+G.bag.findIndex(o=>o?.evidence==='black'),'drop',true).error")
            depart()
        print(mode,js("document.querySelector('.signalCard')?.innerText"),flush=True)
        assert js("!!manifest.data.book.hxSeen")==(mode!='early')
        assert js("manifest.data.book.story")==int(mode=='success')
        snap("report-"+mode)
        click(t,'beacon:second' if mode=='success' else 'beacon:first')
        t.wait_for_function("panel==='outfit'")
    assert js("manifest.data.book.track===2&&!manifest.data.flight")
    assert js('''()=>{const d=manifest.preview(archive.pack(manifest.data));
        return d.induction==='done'&&d.book.hxSeen&&d.book.story===1&&d.book.track===2}''')
    print('PASS formal mission handoff and save validation',flush=True)

if __name__=='__main__':
    with rig((1120,660),auto=False) as (t,js,_):
        check(t,js)
