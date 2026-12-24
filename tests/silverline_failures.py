"""Exercise settlement boundaries in a disposable touch profile."""
from rig9 import rig, enter
from pathlib import Path
import sys

out = Path(__file__).resolve().parents[1] / 'test-output'
out.mkdir(exist_ok=True)

def run(t, js):
    def snap(name):
        if '--capture' in sys.argv:
            if js("state==='play'"):
                js('render(.016)')
            t.screenshot(path=out/('r2-'+name+'.jpg'),quality=94)
    def book():
        return js("structuredClone(manifest.data.book)")
    def check(ok):
        assert js(ok), (ok,js("[state,panel,s.run?.chapter,manifest.status(),s.msg]"))
    def raid():
        js("act('d7:start:2')")
        t.wait_for_function("panel==='outfit'")
        t.tap('#modal [data-do=launchRaid]')
        t.wait_for_function("state==='play'")
        js("""()=>{const q=s.mission.objects[0];
          p.pos.copy(q.pos);p.pos.y=q.floor;p.pos.z+=1.6;p.eye.copy(p.pos);p.eye.y+=1.72;
          p.vel.set(0,0,0);p.ground=true;p.safe=500;p.pitch=-.37;p.yaw=0;advance8(8);
          input.use=true;advance8(145);input.use=false}""")
        check("s.mission.active&&s.mission.observed")
    enter(t)
    js("""async()=>{await manifest.update(manifest.data.rev,d=>{
      d.induction='done';d.book.story=1;return d});lobby.update()}""")
    raid()
    snap('mobile')
    js("settleRaid('放弃')")
    check("s.freeze.excluded&&!document.querySelector('.signalCard')")
    assert not book().get('fieldNotes')
    js("home()")
    raid()
    js("p.hp=0;tick(.01)")
    check("s.freeze.observed&&!s.freeze.storyDone")
    assert book()['story']==1 and book()['fieldNotes']==[2]
    snap('failure')
    t.tap('[data-do="silver:go:2"]')
    t.wait_for_function("panel==='outfit'")
    check("!manifest.data.flight&&manifest.data.book.track===2")
    js("home()")
    js("dossier.open(1)")
    check("!document.querySelector('[data-do=\"silver:tracks\"]')")
    check("document.querySelector('.evidence.current').innerText.includes('现场速记')")
    js("""()=>{for(const v of [[2,2],[1],[3],['2'],null]){
        const d=structuredClone(manifest.data);d.book.fieldNotes=v;
        try{manifest.preview(archive.pack(d))}catch(e){continue}
        throw Error('invalid note accepted')
    }}""")
    check("""(()=>{const d=structuredClone(manifest.data);delete d.book.fieldNotes;
      return manifest.preview(archive.pack(d)).book.story===1})()""")
    js("""async()=>{home();await manifest.update(manifest.data.rev,d=>{
      d.book.story=5;d.book.track=6;return d});pref.tactical=true;await start('classic')}""")
    check("s.mission.chapter===6&&!s.mission.passed")
    js("s.wave=5;s.run.boss=true;finish(true)")
    check("!s.freeze.storyDone&&s.freeze.storyStop==='radio'&&manifest.data.book.story===5")
    t.tap('[data-do="silver:final"]')
    t.tap('[data-do="d7:start:6"]')
    t.wait_for_function("state==='play'")
    js("""()=>{const q=s.mission.objects[0];
      p.pos.copy(q.pos);p.pos.y=q.floor;p.pos.z+=1.6;p.eye.copy(p.pos);p.eye.y+=1.72;
      p.safe=500;p.ground=true;p.pitch=-.37;p.yaw=0;advance8(6);
      input.use=true;advance8(240);input.use=false}""")
    check("s.mission.passed")
    snap('mobile-radio')
    js("s.wave=5;finish(true)")
    check("s.freeze.storyStop==='boss'&&!s.freeze.storyDone&&manifest.data.book.story===5")
    check("manifest.preview(archive.pack(manifest.data)).book.fieldNotes.join(',')==='2,6'")
    print('PASS abandoned, defeated, invalid and legacy saves, missing radio/boss, touch retry')

if __name__=='__main__':
    with rig((390,844),touch=True,auto=False) as (t,js,_):
        run(t,js)
