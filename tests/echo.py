"""Controlled offline scenarios for chapter 2 and the last eight seconds.
Run with --capture for a private gallery. Rooms and player placement are scripted.
"""
from watchroom import deploy, rig, enter, out
import sys

def run(t,js):
    enter(t)
    def snap(name):
        if '--capture' not in sys.argv:return
        if js("state==='play'"):js("render(.016)")
        t.screenshot(path=out/('r4-'+name+'.jpg'),quality=94)
    def launch():
        js(deploy.replace('d.book.story=5','d.book.story=1'),[5,2])
        js("""()=>{
          s.raid.reserve=0;p.safe=100;window.m4=s.mission;window.r4=s.raid;
          window.q4=m4.objects[0];window.pad4=r4.pads[0];
          window.face4=(q,z=1.6)=>{
            p.pos.copy(q.pos);p.pos.y=q.floor??q.pos.y;p.pos.z+=z;
            p.ground=true;p.eye.copy(p.pos);p.eye.y+=1.72;p.vel.set(0,0,0);
            p.yaw=0;p.pitch=q===q4?-.37:-.61
          };
          face4(q4);advance8(8);
          window.hold4=()=>{input.use=true;advance8(123);input.use=false};
        }""")
    launch()
    # Off, on, jammed, active combat. Same guard position, same launch.
    results=js("""()=>{
      const result=[];
      for(const mode of ['off','on','pulse','combat']){
        const e=postGuard(clearSpot(new V(q4.pos.x+2,q4.floor,q4.pos.z+2)));
        if(mode==='pulse')abilityKit.activate();
        if(mode==='combat')p.pain=.6;
        const m={};echo.begin(m,q4,mode!=='off');
        result.push([e.ai?.source||'',!!e.ai?.visible,!!jammed(e.pos)]);
        if(e.ai)e.ai.memory=null;
        echo.begin(m,q4);if(e.ai?.memory)throw Error('repeated noise');
        clearObjects();abilityKit.clear();p.pain=0
      }
      return result
    }""")
    assert [r[0] for r in results]==['','sound','sound',''] and results[2][2],results
    assert not any(r[1] for r in results)
    print('PASS terminal investigation',results)
    js("""()=>{
      window.log4=[];Sound.audit(e=>{if(e.kind==='publicLoop')log4.push(e.type)});
      const raw=Sound.cue;window.cues4=[];
      Sound.cue=(...args)=>{cues4.push(args[0]);return raw(...args)};
      for(let i=0;i<G.bag.length;i++)if(!G.bag[i])G.bag[i]=makeItem('wrap');
      refreshGear();advance8(360);hold4();advance8(342);
    }""")
    assert js("m4.linked&&m4.spoken&&Sound.subtitle('echo')===Sound.script('echo2')")
    snap('first')
    before=js('m4.download')
    js("face4(q4,5);advance8(120)")
    assert js("m4.wait&&m4.reason.includes('4 米')&&!Sound.subtitle('echo')")
    assert before==js('m4.download')
    snap('pause')
    assert js("""()=>{face4(q4);p.pos.y-=4;if(echo.pauseReason(q4)!=='返回 L2')return false;
       face4(q4);p.ground=false;if(!echo.pauseReason(q4).includes('落地'))return false;
       face4(q4);s.driver=true;const reason=echo.pauseReason(q4);s.driver=false;
       return reason.includes('下车')}""")
    js("advance8(455)")
    snap('third')
    js("advance8(425)")
    assert js("m4.download===12&&!m4.active&&m4.stage===0&&!G.bag.some(o=>o?.evidence)")
    snap('full')
    # Reserve one slot but leave less than the mass of a data module.
    js("""()=>{
      G.bag[G.bag.length-1]=null;
      const clean=G.bag.slice();
      let i=G.bag.length-2;
      for(;i>0&&burden()<38.1;i--){
        if(G.bag[i]?.key!=='wrap')continue;
        G.bag[i]=makeItem('metal',Math.min(4,floor((39.9-burden()+.08)/1.24)))
      }
      if(G.bag[i]?.key!=='wrap')throw Error('no ballast slot');
      G.bag[i]=makeItem('light',floor((39.94-burden()+.08)/.012));
      refreshGear();hold4();
      if(G.kg>40||G.kg<=39.62||m4.stage!==0||m4.active)throw Error('mass check '+G.kg);
      G.bag=clean;refreshGear();hold4()
    }""")
    assert js("m4.stage===1&&G.bag.filter(o=>o?.evidence==='data').length===1")
    snap('packed')
    js("hold4()")
    assert js("G.bag.filter(o=>o?.evidence==='data').length===1")
    assert js("log4.filter(x=>x==='event').length===4"),js("log4")
    print('PASS one loop per segment, paused clock, full bag, mass limit, retry once')
    js("""()=>{
      Sound.audit(null);
      const i=G.bag.findIndex(o=>o?.evidence==='data');
      const tx=transact('b'+i,'drop',true);if(tx.error)throw Error(tx.error);
      hold4();if(pouch.open)closePack();face4(pad4);advance8(4)
    }""")
    assert js("!pouch.open&&!G.bag.some(o=>o?.evidence==='data')&&m4.stage===1")
    snap('missing')
    js("input.use=true;advance8(388)")
    assert js('r4.holding&&r4.progress>3')
    snap('defend')
    js("face4(pad4,5);advance8(4)")
    assert js("!r4.holding&&!r4.progress&&s.msg.includes('取消')")
    snap('cancel')
    js("face4(pad4);advance8(4);cues4.length=0;input.use=true;advance8(731)")
    assert js("r4.progress>7&&cues4.filter(x=>x==='confirmPad').length===2&&!cues4.includes('ping')"),js("cues4")
    snap('final')
    js("advance8(80)")
    assert js("s.freeze.success&&!s.freeze.storyDone&&manifest.data.book.story===1")
    snap('receipt')
    print('PASS drop without duplication, cancellation, two cues, no false delivery')
    for reason in ['阵亡','超时']:
        launch()
        js("""reason=>{face4(pad4);input.use=true;advance8(799);
          if(reason==='阵亡')p.hp=0;else r4.left=.01;
          tick(.01)}""",reason)
        assert js('s.freeze.result')==reason
    print('PASS timeout and death before completion')
    launch()
    js("pref.mute=false;sync();Sound.unlock();Sound.stopRadio()")
    t.wait_for_function("Howler.ctx?.state==='running'")
    assert js("""()=>{
      Sound.set(.65,0,.85);
      for(let i=1;i<=6;i++){
        s.time+=2;Sound.say('echo'+i,'echo',1);
        if(Sound.stats().radio!=='echo'+i||Sound.stats().mix.voices!==1)return false
      }
      Sound.say('last','clock',10);
      if(Sound.stats().radio!=='last'||Sound.subtitle('echo'))return false;
      Sound.stopRadio();Sound.set(.65,0,0);
      Sound.say('echo2','echo',1);
      return !Sound.stats().radio&&Sound.subtitle('echo')===Sound.script('echo2')
    }""")
    js("settleRaid('放弃')")
    print('PASS all six dialogue clips on the live voice bus, priority and muted captions')

if __name__=='__main__':
    with rig((1200,720),auto=False) as (t,js,_):
        run(t,js)
