"""Offline WebGL checks. Fixtures use actual combat ticks and the range reset."""
import sys
from pathlib import Path
from modes import start
from rig9 import rig, enter

capture = "--capture" in sys.argv
out = Path(__file__).resolve().parents[1] / "test-output"
out.mkdir(exist_ok=True)

def exercise(t, js):
    enter(t)
    start(t, "range")
    js("""()=>{
      window.equip5=(id,opts={})=>{
        Object.assign(s.lab,{id,type:0,cfg:{},distance:10,cover:0},opts);
        resetLab();advance8(4);s.msgT=0
      };
      window.draw5=()=>{render(.032);display.getContext().finish();return display.getContext().getError()};
      window.until5=t=>{for(let i=0;p.reload&&p.reload<t&&i<700;i++)advance8(1)};
    }""")
    def snap(name, draw=True):
        if draw:
            assert js("draw5()")==0, name
        if capture:
            t.screenshot(path=out/f"r5-{name}.jpg", quality=94)

    js("equip5(2)")
    t.keyboard.press("i")
    js("advance8(80)")
    assert js("p.inspect>.28")
    snap("akm")
    t.keyboard.press("j")
    js("advance8(9)")
    assert js("!p.inspect&&s.bullets===1")
    snap("shot")
    js("equip5(10,{distance:25});input.aim=true;advance8(65);input.sprint=true;advance8(33)")
    assert js("p.aim>.98&&p.breath>.8")
    js("for(let i=0;i<6;i++)render(.12)")
    snap("scope")
    js("input.sprint=false;p.shot=true;advance8(1);draw5();advance8(90)")
    snap("bolt")
    assert js("scene.getObjectByName('spent-brass')?.visible")
    print("PASS inspection interrupt, M24 ADS, breath, bolt and floor",flush=True)
    for i in [0,4,7,8,9,11,12,13,14,2,1,3,5,6,10]:
        js("id=>{equip5(id);inspectWeapon();advance8(Math.round(handlingCards[id][0]*68))}",i)
        assert js("p.inspect>.6&&p.inspect<.72&&draw5()===0"), i
        if i in (0,4,7,8,9,12,13,14):snap("inspect"+str(i),False)
        assert js("""()=>{
          input.aim=true;advance8(70);
          if(p.inspect||p.aim<.97||draw5())return false;
          p.shot=true;advance8(1);if(draw5())return false;
          input.aim=false;advance8(11);
          if(s.bullets!==1||p.ammo[p.mode]!==p.mag[p.mode]-1)return false;
          reload();until5(.34);
          return p.reload>.33&&!p.empty&&p.ammo[p.mode]===0
        }"""),i
        if i in (0,7):snap("tac"+str(i))
        assert js("""()=>{
          until5(1);
          if(p.reload||p.ammo[p.mode]!==p.mag[p.mode]||p.chamber[p.mode])return false;
          activeGun().rounds=0;refreshGear();reload();until5(.78);
          return p.empty&&p.chamber[p.mode]&&p.ammo[p.mode]===p.mag[p.mode]&&draw5()===0
        }"""),i
        if i in (2,4,10):snap("dry"+str(i),False)
        assert js("until5(1);!p.reload&&!p.chamber[p.mode]&&!p.empty"),i
        print("PASS",js("wield().name"),flush=True)

    js("""equip5(2);G.slots.side=makeItem('w14');activeGun().rounds=0;refreshGear();
      reload();until5(.72);selectSlot('side');advance8(30)""")
    assert js("p.mode===14&&!p.reload")
    js("selectSlot('main');advance8(35)")
    assert js("p.mode===2&&p.chamber[2]")
    js("p.shot=true;advance8(1)")
    assert js("p.reload>=.77&&!s.bullets")
    js("advance8(80);p.shot=true;advance8(2)")
    assert js("s.bullets===1")
    print("PASS interrupted chamber and sidearm return",flush=True)
    js("equip5(13);burstMode();input.fire=true;advance8(68)")
    assert js("s.bullets>9&&crossfire.pose.heat>.8")
    snap("mg3")
    js("input.fire=false;advance8(18)")
    snap("smoke")
    js("inspectWeapon();advance8(81)")
    snap("pattern")
    js("advance8(410);draw5()")
    assert js("!scene.getObjectByName('spent-brass').visible&&!crossfire.pose.heat")
    js("equip5(1);input.sprint=input.forward=true;pref.edgeBlur=true;advance8(38)")
    snap("run")
    assert js("p.sprint>.8&&!edgeBlur.hidden&&p.step>0")
    js("input.forward=input.sprint=false;advance8(8)")
    assert js("crossfire.pose.stop>.19"),js("crossfire.pose")
    js("advance8(100);draw5()")
    assert js("Math.abs(crossfire.pose.stop)<.01&&edgeBlur.hidden")
    js("equip5(1);input.forward=input.sprint=true;advance8(41);toggleCrouch();advance8(12)")
    assert js("p.slide>0")
    snap("slide")
    js("input.forward=input.sprint=false;advance8(118);pref.edgeBlur=false;input.leanL=true;advance8(33)")
    assert js("!p.slide&&p.lean<-.5")
    snap("lean")
    print("PASS sustained fire, expiry, inertia, slide, lean",flush=True)
    js("""equip5(3);pref.mute=true;sync();Sound.audit(null);window.path5=()=>{
       const q={mode:0,gun:guns[0]};const o=p.eye.clone().add(new V(.62,.22,-2));
       Sound.fire(q,o,{id:3},false);Sound.contact({shot:q},o,new V(0,0,1),4,null,null)
    };path5()""")
    assert js("s.nearPass?.angle>0&&p.hp===100")
    snap("pass")
    js("advance8(34);pref.flyby=false;path5()")
    assert js("s.nearPass.until<s.time")
    js("pref.flyby=true;incoming(p.eye.clone().add(new V(-2,0,-1)),'射击',12);p.pain=.38")
    snap("hurt")
    js("pref.trauma=0;pref.shake=false")
    snap("quiet")
    assert js("s.bearings.length===1&&combatMotion()===0")
    js("pref.trauma=.65;pref.shake=true;equip5(9,{type:3,plate:1});input.aim=true;advance8(60);p.shot=true;advance8(8)")
    snap("armor")
    assert js("s.confirmation?.plate"), js("s.lab.last")
    js("advance8(94);p.shot=true;advance8(6)")
    assert js("s.confirmation?.broken"),js("s.lab.last")
    snap("break")
    js("equip5(10,{distance:10});input.aim=true;advance8(65);p.pitch=.003;p.shot=true;advance8(7)")
    assert js("s.confirmation?.head"),js("s.lab.last")
    snap("head")
    print("PASS flyby, damage direction, head, armor and break",flush=True)

if __name__=="__main__":
    with rig((1280,720) if capture else (900,506),auto=False) as (t,js,_):
        exercise(t,js)
