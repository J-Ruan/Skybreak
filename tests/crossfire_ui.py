"""Crossfire controls, save defaults and material responses on a touch viewport."""
from crossfire import capture, out
from rig9 import enter, rig

with rig((915, 480),touch=True,auto=False) as (t,js,_):
    enter(t)
    def tap(action):
        t.tap('[data-do="'+action+'"]')
    def button(action):
        t.tap('[data-touch="'+action+'"]')
    def picture(name):
        js("render(.05)")
        if capture:
            t.screenshot(path=out/f"r5-{name}.jpg",quality=94)

    tap("settings")
    tap("pref-view")
    for k in ["edgeBlur","flyby"]:
        t.tap('[data-opt="'+k+'"]')
    js("""()=>{
      for(const k of ['motion','trauma']){
        const bar=document.querySelector('[data-opt="'+k+'"]');
        bar.value=.2;bar.dispatchEvent(new Event('input',{bubbles:true}));
      }
    }""")
    assert js("pref.motion===.2&&pref.trauma===.2&&pref.edgeBlur&&!pref.flyby")
    t.wait_for_function("manifest.data.settings.motion===.2&&manifest.data.settings.trauma===.2")
    js("""()=>{
      const d=structuredClone(manifest.data);
      for(const k in combatDefaults)delete d.settings[k];
      archive.hydrate(d)
    }""")
    assert js("pref.motion===.7&&pref.trauma===.65&&pref.flyby&&!pref.edgeBlur")
    js("archive.hydrate(manifest.data)")
    assert js("pref.motion===.2&&pref.trauma===.2&&pref.edgeBlur&&!pref.flyby")
    tap("reset-view")
    assert js("pref.motion===.7&&pref.trauma===.65&&pref.flyby&&!pref.edgeBlur")
    print("PASS settings, saved preferences and legacy defaults",flush=True)
    tap("back")
    tap("warmup")
    t.wait_for_function("state==='play'")
    js("advance8(150)")
    button("more")
    button("inspect")
    button("more")
    js("advance8(72)")
    assert js("touch()&&p.inspect>0")
    picture("touch")
    button("fire")
    js("advance8(25)")
    assert js("!p.inspect&&s.bullets")
    button("reload")
    js("advance8(63)")
    assert js("p.reload>0")
    picture("mobile-reload")
    print("PASS touch inspection, fire cancel and reload",flush=True)

    js("""()=>{
      window.events5=[];Sound.audit(e=>events5.push(e));
      window.cover5=(id,cover)=>{
        Object.assign(s.lab,{id,type:0,distance:5,cfg:{},cover});
        resetLab();advance8(5);s.msgT=0
      };
      cover5(3,2);p.pos.z=7.95;advance8(30);p.shot=true;advance8(3)
    }""")
    assert js("p.wall>.8&&!s.bullets"),js("[p.wall,p.pos,s.bullets]")
    picture("wall")
    js("input.back=true;advance8(55);input.back=false")
    assert js("!s.bullets&&!p.finger"), "blocked tap fired after release"
    js("p.shot=true;advance8(4)")
    assert js("p.wall<.1&&s.bullets===1&&!s.hits"),js("[p.wall,p.pos,s.bullets,s.hits]")
    picture("steel")
    js("advance8(95)")
    assert js("events5.some(e=>e.kind==='casing')"), "casing audio event"
    js("cover5(3,2);p.pos.z=7.95;advance8(34);input.fire=true;advance8(10)")
    assert js("!s.bullets")
    js("input.back=true;advance8(55)")
    assert js("s.bullets>=2"),"held automatic trigger did not resume"
    js("cover5(2,1);input.aim=true;advance8(60);p.shot=true;advance8(5)")
    assert js("s.hits===1&&s.penTime>0")
    picture("wood")
    js("""cover5(2,1);p.pos.z=8.39;labWorld.barrier.h=1.2;advance8(12);jump();advance8(17)""")
    assert js("p.vault>0&&crossfire.pose.recover>0")
    js("advance8(120)")
    assert js("!p.vault&&p.ground&&crossfire.pose.recover<.01")
    print("PASS wall obstruction, steel, wood, vault recovery and casing audio",flush=True)
