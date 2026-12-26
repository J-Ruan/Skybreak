"""Directed tool physics and separation of training, tactical and arcade loadouts."""
from veil import capture
from hunt import choose
from modes import start
from rig9 import enter, rig

with rig((1152,648), auto=False) as (t, js, _):
    enter(t)
    start(t, 'range')
    t.keyboard.press('4')
    assert js('s.lab && !veil.holding()')
    t.keyboard.press('g')
    choose(t, 'hunt-3')
    # Isolate the tool clock so all three actors stay fixed. Preview remains
    # the rendered trajectory. The actual capsule is advanced in fixed steps.
    js("""()=>{
      window.testThrow7=(id,prepare)=>{
        if(!veil.select(id)||!veil.holding())throw Error('cannot select '+id);
        s.time+=.2;
        veil.draw();
        const line=scene.children.find(m=>m.material?.isLineDashedMaterial);
        const {start,count}=line.geometry.drawRange;
        const end=new V().fromBufferAttribute(line.geometry.attributes.position,start+count-1);
        prepare?.(end);
        if(!veil.fire())throw Error('throw failed');
        for(let i=0;i<110;i++){veil.tick(.025);s.time+=.025}
        const event=s.hunt.events.filter(e=>e.at).at(-1);
        if(!event||Math.hypot(end.x-event.at[0],end.z-event.at[1])>.001)
          throw Error('preview diverged from landing');
        return end.toArray()
      }
    }""")
    # The lateral throw meets the container side before reaching the deck.
    js("p.yaw=1.54;p.pitch=-.11;veil.select(0);advance8(14)")
    capture(t, "bank")
    bounced=js("""()=>{
      veil.cancel();
      return testThrow7(0)
    }""")
    assert 6.9 < bounced[0] < 7.5, bounced
    print('PASS deflected preview and impact',bounced)
    assert js('clouds.length===1')
    assert js("""()=>{
      p.yaw=0;p.pitch=-.027;
      const [a,b,c]=enemies;
      a.ai.visible=false;a.ai.lastSeen=a.ai.heard=-10;
      b.ai.visible=true;
      c.ai.visible=false;c.ai.lastSeen=c.ai.heard=-10;c.pos.x=40;
      testThrow7(1);
      return a.ai.source==='lure' && b.ai.source!=='lure' && c.ai.source!=='lure'
    }""")
    print('PASS sound after losing sight, no diversion with sight or out of range')
    print(js("""()=>{
      const [a,b,c]=enemies;
      let obstacle=false;
      const end=testThrow7(2,point=>{
        const at=point.clone();at.y+=.17;
        a.pos.copy(point);a.pos.y=1.22;a.ai.burst=1;a.charge=.83;a.ai.lock=p.eye.clone();
        b.pos.set(30,1.22,1);
        // Locate an occluded position among real low walls near the landing.
        for(let x=-5;x<=5&&!obstacle;x+=.25)for(let z=-5;z<=5;z+=.25){
          const pos=point.clone().add(new V(x,0,z));pos.y=1.22;
          if(pos.distanceTo(at)<5.95&&!lineOfFire(at,pos)){
            c.pos.copy(pos);obstacle=true;break
          }
        }
      });
      if(!obstacle||!a.ai.stunUntil||a.ai.lock||a.ai.burst||a.charge||b.ai.stunUntil||c.ai.stunUntil)
        throw Error('stun eligibility '+JSON.stringify([end,obstacle,a.ai.stunUntil,b.ai.stunUntil,c.ai.stunUntil]));
      return ['occlusion',end,c.pos]
    }"""))
    js("""()=>{
      const e=enemies[0];
      groundThink(e,.01);if(e.behavior!=='震荡')throw Error('not stunned');
      e.age+=2.51;groundThink(e,.01);if(e.behavior==='震荡')throw Error('no recovery');
      testThrow7(0);
      if(!veil.select(0)||veil.holding())throw Error('unlimited supply');
    }""")
    print('PASS preview, finite supply, shock stops aim, cover, distance, recovery')
    t.keyboard.press('p')
    choose(t, 'hunt-3')
    js("enemies.slice().forEach(e=>strike(e,500,false));advance8(10)")
    assert js("state==='play' && !s.hunt.complete && !s.hunt.take && !enemies.length")
    js("p.pos.set(0,0,1);input.use=true;advance8(110);input.use=false;p.pos.set(0,0,15);advance8(100)")
    assert js('s.hunt.take && s.hunt.hold>0')
    js("p.pos.z=9;advance8(4)")
    assert js('!s.hunt.hold')
    js("p.pos.z=15;advance8(185)")
    assert js("s.hunt.complete && !s.hunt.bonus && state==='result'")
    print('PASS clearance alone cannot win, leaving resets extraction, S requires no kills')
    t.click('#modal [data-do=menu]')
    t.wait_for_function("state==='menu'")
    start(t,'classic')
    assert js("s.tactical && veil.select(0) && veil.fire()")
    js("advance8(80);veil.select(0)")
    assert js('!veil.holding()')
    js("clearObjects();nextWave()")
    assert js('veil.select(0) && veil.holding()')
    js("pref.tactical=false;resetGame('classic')")
    assert js("!veil.select(0) && !veil.holding() && !s.tactical")
    js("home()")
    start(t,'raid')
    assert js("veil.select(2) && veil.fire()")
    js("advance8(110);veil.select(2)")
    assert js("!veil.holding()")
    print('PASS tactical wave refill, arcade and raid loadouts')
