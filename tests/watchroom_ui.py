"""Season and archive views in an isolated synthetic profile. No external assets."""
from pathlib import Path
from rig9 import rig,enter
import sys

out=Path(__file__).resolve().parents[1] / 'test-output'
out.mkdir(exist_ok=True)

def run(t,js):
    def click(k):
        t.click('#modal [data-do="'+k+'"]:visible')
    def snap(name):
        if '--capture' in sys.argv:
            t.screenshot(path=out/('r3-'+name+'.jpg'),quality=94)
    def seed(n):
        js("""async n=>{home();await manifest.update(manifest.data.rev,d=>{
          d.book.story=n;d.induction='done';d.book.track=0;
          if(n===6){
            d.book.secret={vault:true,docs:[1,2,3],lab:true};
            d.book.journals=[0,1,2,3,4,5,6,7]
          }
          return d
        });lobby.update();await dossier.open(8)}""",n)
    enter(t)
    t.click('[data-base=archive]')
    t.wait_for_selector('.seasonEntry')
    snap('overview')
    click('d7:collect')
    snap('start')
    assert js("!document.querySelector('[data-do=\"silver:tracks\"]')")
    click('d7:index:2')
    click('d7:leaf:15')
    assert not t.locator('[data-do="d7:equipWatch:5"]').count()
    click('d7:watch:5')
    t.wait_for_function("manifest.data.book.watch===5")
    assert js("!manifest.data.flight&&!manifest.data.book.track&&manifest.data.operator===0")
    click('d7:watch:5')
    t.wait_for_function("manifest.data.book.watch==null")
    seed(2)
    click('d7:act:0')
    click('silver:tracks')
    t.click('[data-track="1"]')
    assert '来源隐藏' in t.locator('.trackText:visible').inner_text()
    assert '七床' not in t.locator('.logTracks').inner_text()
    snap('signal')
    click('d7:open:8')
    click('d7:index:2')
    click('d7:leaf:15')
    snap('job')
    click('d7:equipWatch:5')
    t.wait_for_function("panel==='outfit'")
    assert js("manifest.data.operator===5&&manifest.data.book.track===2&&manifest.data.book.watch===5&&!manifest.data.flight")
    t.wait_for_function("()=>{harborRooms.update(performance.now());return document.body.dataset.station==='port'}")
    snap('prep')
    t.click('#modal [data-do=launchRaid]')
    t.wait_for_function("state==='play'")
    assert js('s.run.operator===5&&s.run.chapter===2')
    t.keyboard.press('p')
    assert '无声回执' in t.locator('#modal').inner_text()
    js("settleRaid('放弃')")
    assert js("!manifest.data.book.journals&&manifest.data.book.watch===5")
    js("home();dossier.open(8)")
    click('d7:index:2')
    click('d7:watch:5')
    t.wait_for_function("manifest.data.book.watch==null")
    seed(4)
    click('d7:act:1')
    snap('map')
    seed(6)
    snap('complete')
    assert '18 / 18' in t.locator('.indexHead').inner_text()
    saved=js('JSON.stringify(manifest.data.book)')
    click('d7:index:1')
    click('d7:leaf:9')
    snap('lab')
    click('d7:index:2')
    click('d7:leaf:11')
    click('d7:pair:1')
    click('d7:leaf:15')
    assert t.locator('.pair article').count()==2
    snap('compare')
    click('d7:tab:5')
    snap('crew')
    click('d7:journal:2')
    assert '十九床' in t.locator('.reading').inner_text()
    t.set_viewport_size({'width':390,'height':844})
    click('d7:tab:8')
    snap('mobile')
    click('d7:index:2')
    click('d7:pair:5')
    click('d7:leaf:11')
    assert t.locator('.pair article').count()==2
    js("document.querySelector('.reading').scrollIntoView({block:'start'})")
    snap('phone-pair')
    assert js("document.querySelector('.paper7').scrollWidth<=document.querySelector('.paper7').clientWidth+1")
    assert saved==js('JSON.stringify(manifest.data.book)')
    assert js("""(()=>{for(const patch of [{journals:[1,1]},{journals:[8]},{watch:8},{watch:2},{journals:[1,'2']}]){
      let d=structuredClone(manifest.data);Object.assign(d.book,patch);
      try{manifest.preview(archive.pack(d))}catch{continue}return false
    }
    let d=structuredClone(manifest.data);delete d.book.journals;
    return manifest.preview(archive.pack(d)).book.story===6})()""")
    t.set_viewport_size({'width':1200,'height':720})
    click('d7:close')
    # The fixed clock disables the normal loop. Wait for an actual paint after
    # the canvas resize, including any outstanding portrait loads and GPU fences.
    before=js("()=>{resize();lobby.update();return display.info.render.frame}")
    t.wait_for_function("n=>{lobby.frame(performance.now());return display.info.render.frame>n}",arg=before)
    js("display.getContext().finish()")
    snap('boats')
    print('PASS season, early signal, selection and tracking, comparison, mobile layout, backup')

if __name__=='__main__':
    with rig((1200,720),auto=False) as (t,js,_):
        t.set_default_timeout(15000)
        run(t,js)
