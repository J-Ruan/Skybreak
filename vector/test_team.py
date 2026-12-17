"""Two real matches. A second set of fixtures isolates event ordering."""
from test_bundle import bundle,root
from sys import argv
import json
with bundle() as t:
    js=t.evaluate
    js("""()=>{
      requestAnimationFrame=()=>{};pref.quality='high';build();live=true;
      window.arenaStart=()=>{resetGame('team');proceed()};
      window.roundsOf=(active,n)=>{
        for(let i=0;i<n&&state==='play';i++){
          if(active&&!s.team.me.dead){
            const v=enemies.filter(o=>o.player.side&&clearLine(p.eye,o.pos)).sort((a,b)=>range(p.pos,a.pos)-range(p.pos,b.pos))[0];
            input.aim=input.fire=p.shot=!!v;
            if(v){const d=v.pos.clone().sub(p.eye);p.yaw=atan2(d.x,-d.z);p.pitch=atan2(d.y+.16,hypot(d.x,d.z))}
            else{p.pitch=0;p.yaw=PI/2}
            input.forward=!v&&p.pos.x<0
          }
          tick(.01)
        }
      }
    }""")
    for active in [False,True]:
        js('arenaStart()')
        js("roundsOf("+str(active).lower()+",420)")
        js("roundsOf("+str(active).lower()+",39000)")
        events=js('s.team.events')
        score=js('s.team.score')
        assert [sum(r['team']==i for r in events) for i in (0,1)]==score
        assert len({(r['target'],r['targetLife']) for r in events})==len(events)
        assert all(any(r['team']==i and r['shooter'] and r['source']=='射击' for r in events) for i in (0,1))
        assert bool(js("s.team.me.kills"))==active
        assert js("s.team.ends&&s.team.respawns&&state==='result'&&s.team.players.every(v=>v.wait===null)")
        print('PASS', 'active' if active else 'idle',score,js('[s.team.me.kills,s.team.me.deaths,s.team.me.assists,s.time]'),flush=True)
        if '--capture' in argv:
            (root/'phase5'/('active.json' if active else 'idle.json')).write_text(json.dumps(events,ensure_ascii=False,indent=1))
            if active:t.screenshot(path=str(root/'phase5/score.jpg'),quality=94)
    js("""()=>{
      arenaStart();const t=s.team,[me,ally,helper,,,enemy,other]=t.players;
      const test=(v,k)=>{if(!v)throw Error(k)};
      const shot=attackOf(ally),hit=(v,a,n=200)=>teamHit(v.actor,a,n,'胸部');
      const ray={shot:{attack:shot},pos:helper.actor.pos.clone().add(new V(0,0,1))};
      test(!traceBody(ray,new V(0,0,-1),2),'friendly ray');
      pause();const left=t.left;loop(performance.now()+10000);
      test(state==='paused'&&t.left===left,'paused');proceed();
      hit(enemy,shot);test(enemy.actor.hp===100,'protected');
      for(const u of t.players)u.shield=0;
      hit(helper,shot);test(helper.actor.hp===100,'friendly');
      hit(enemy,attackOf(helper),15);hit(ally,attackOf(other));hit(enemy,shot);hit(enemy,shot);
      test(ally.dead&&ally.kills===1&&helper.assists===1&&t.score.join()==='1,1','delayed');
      const q=t.bases[0][0];other.actor.pos.copy(q);other.actor.pos.y+=1.2;
      test(chooseBirth(me).point!==q,'camped spawn');
      for(const u of t.players)if(!u.dead)hit(u,null);
      test(t.players.every(v=>v.dead),'wipe');steps(490);
      test(t.players.every(v=>!v.dead)&&t.score.join()==='1,1','respawn');
      t.left=.005;tick(.01);test(t.extra&&!t.ends,'OT');
      t.left=.005;tick(.01);test(t.ends&&t.score.join()==='1,1','draw');
      arenaStart();const u=s.team.players[5];u.shield=0;hit(u,attackOf(s.team.me));
      s.team.left=.01;tick(.01);test(s.team.ends&&s.team.score.join()==='1,0','time win')
    }""")
    print('PASS timed win, overtime draw, wipe, protected, assist, delayed, friendly')
    js("arenaStart()")
    t.keyboard.down('Tab')
    assert js("()=>{const left=s.team.left;tick(.01);return !$('#scores').hidden&&state==='play'&&s.team.left<left}")
    t.keyboard.up('Tab')
    assert js("$('#scores').hidden")
    print('PASS scoreboard live, paused clock, friendly ray')
    if '--capture' in argv:
        # Separate spectator run. Reposition only the rendering eye, not a participant.
        js('setTestSeed(315);arenaStart()')
        for side in [0,1]:
            result=js("""side=>{
              for(let i=0;i<2400;i++){
                tick(.01);
                const f=flights.find(f=>f.shot.attack.side===side&&f.tracer);
                if(!f||!s.team.me.dead)continue;
                const u=s.team.players[f.shot.attack.id],a=u.actor,b=a.target;
                if(u.dead||!b?.player?.id||b.player.dead||range(a.pos,b.pos)>21||range(a.pos,b.pos)<5)continue;
                const dir=b.pos.clone().sub(a.pos).normalize();
                for(const j of [-1,1]){
                  const eye=a.pos.clone().addScaledVector(dir,-3.1).add(new V(1.65*dir.z*j,.88,-1.65*dir.x*j));
                  if(!lineOfFire(eye,a.pos)||!lineOfFire(eye,b.pos))continue;
                  const d=a.pos.clone().lerp(b.pos,.45).sub(eye);
                  p.eye.copy(eye);p.yaw=atan2(d.x,-d.z);p.pitch=atan2(d.y,hypot(d.x,d.z));
                  render(.016);return [s.time,u.name,b.player.name]
                }
              }
            }""",side)
            print('Observer',side,result,flush=True)
            assert result
            t.screenshot(path=str(root/'phase5'/('red.jpg' if side else 'team.jpg')),quality=94)
