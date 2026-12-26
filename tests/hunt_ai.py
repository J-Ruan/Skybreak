"""Directed checks using real ground actors and a controlled simulation clock."""
from hunt import capture, choose, save
from modes import start
from rig9 import rig, enter

with rig((1280, 720), auto=False) as (t, js, _):
    enter(t)
    start(t, 'range')
    before = js(save)
    capture(t, 'intro')
    t.keyboard.press('g')
    capture(t, 'menu')
    choose(t, 'hunt-0')
    js("""()=>{
      const [e,q,f]=enemies,b=q.ai,at=p.eye.clone();
      const check=(value,msg)=>{if(!value)throw Error(msg)};
      squad.send(e,q,at);
      check(b.packet&&b.packet.point!==at&&!b.memory,'detached radio message');
      at.x=42;s.time=.2;q.age=.2;squad.think(q,b);
      check(!b.memory,'radio delay');
      s.time=q.age=.8;squad.think(q,b);
      check(b.source==='radio'&&b.memory.x===0&&!b.visible,'radio snapshot');
      q.age=s.time=9;b.route=[at];squad.think(q,b);
      check(!b.memory&&!b.route.length,'expire search');
      squad.send(e,q,at);town.jam=true;squad.think(q,b);
      check(!b.packet&&!b.memory,'jam pending');
      town.jam=false;squad.send(e,q,at);b.visible=true;squad.think(q,b);
      check(!b.packet,'prefer sight');
      const line=e.pos.clone().add(new V(0,.12,10));
      f.pos.copy(e.pos).add(new V(0,0,3));
      check(squad.obstructed(e,line),'lane blocked');
      f.pos.x+=2;check(!squad.obstructed(e,line),'lane clear');
      const projectile={pos:q.pos.clone().add(new V(.75,.16,-.5)),tracer:true,shot:{}};
      const pass=()=>squad.pass(projectile,new V(0,0,1),1);
      pass();pass();check(b.press===1&&!b.duckUntil,'one count per shot');
      projectile.shot={};pass();
      check(b.duckUntil>q.age&&s.hunt.pins===1,'suppressed');
      projectile.shot={};pass();check(!b.press,'resists repeat suppression')
    }""")
    print("PASS packet, timeout, jamming, line of fire, suppression and cooldown")
    t.keyboard.press('p')
    choose(t, 'hunt-menu')
    choose(t, 'hunt-1')
    js("for(let i=0;i<490 && !enemies.some(e=>e.aid>.18);i++)tick(.01)")
    assert js("enemies.some(e=>e.code==='m'&&e.aid>0)")
    capture(t, 'aid')
    js("strike(enemies[2],10,false);tick(.01)")
    assert js("!enemies[2].healing && s.hunt.events.some(e=>e.type==='interrupt')")
    capture(t, 'interrupt')
    t.keyboard.press('p')
    choose(t, 'hunt-1')
    js('advance8(800)')
    assert js('s.hunt.heal>0')
    print("PASS medic treatment and interruption")
    t.keyboard.press('p')
    choose(t, 'hunt-menu')
    choose(t, 'hunt-2')
    js("for(let i=0;i<600 && !enemies[0].ai.lock;i++)tick(.01)")
    assert js("!!enemies[0].ai.lock")
    capture(t, 'locked')
    x = js("enemies[0].ai.lock.x")
    t.keyboard.down('d')
    js("advance8(17)")
    assert js("enemies[0].ai.lock.x") == x and js("p.eye.x") > x+.2
    capture(t, 'dodge')
    js('advance8(38)')
    t.keyboard.up('d')
    assert js('enemies[0].ammo===2 && !enemies[0].ai.lock')
    assert js(save) == before
    t.keyboard.press('p')
    choose(t, 'hunt-lab')
    assert js("!!s.lab && !s.hunt && enemies.every(e=>e.dummy)")
    print("PASS sniper commitment, sidestep, exit and inventory")
