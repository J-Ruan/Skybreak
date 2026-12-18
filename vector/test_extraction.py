"""No teleports in the navigation pilots. Boundary conditions are separate fixtures."""
from test_bundle import bundle,root
from sys import argv
import json
walk=(root/'test_raid_walk.js').read_text()
with bundle() as t:
    js=t.evaluate
    js("""async()=>{
      requestAnimationFrame=()=>{};pref.quality='high';build();live=true;
      if(!await manifest.acquire())throw Error('lease');
      window.run5=(seed,contract=0,ids=[],gun=3)=>{
        pref.primary=gun;resetGame('raid',{...manifest.begin(ids),seed,contract});proceed()
      }
    }""")
    records=[]
    def snap(name):
        if '--capture' in argv:
            if js("state==='play'"):js('render(.016)')
            t.screenshot(path=str(root/'phase5'/(name+'.jpg')),quality=94)
    def pilot(goal,**kw):
        d=js(walk,dict(goal=goal,**kw))
        print(d['seed'],goal,d['pad'],d['time'],d['hp'],d['result'],d['shots'],d['remaining'], flush=True)
        if d['result']=='pouch':print('opened',js('[G.focus.id,G.focus.items.map(o=>o.key)]'))
        records.append(d)
        return d
    def stop():
        js("()=>{if(pouch.open)closePack();if(!s.raid.ends)settleRaid('放弃')}")
    def pick(keys):
        return js("""keys=>{
          if(!pouch.open)return false;
          for(const k of keys){
            const o=G.focus.items.find(o=>k==='task'?o.task:o.key===k);
            if(!o)return false;
            $('#pouch [data-cell=n'+o.uid+']').click();
            $('#pouch [data-bag=take]').click()
          }
          closePack();return true
        }""",keys)
    pads=set()
    for seed in [*range(7),*range(28,35),*range(56,63)]:
        js("run5("+str(seed)+")")
        assert js("""()=>{
          const r=s.raid,[a,b]=r.pads;
          return a.i!==b.i&&a.route>0&&b.route>0&&!a.need&&!!b.need&&!!r.gold.items.find(o=>o.key==='file')&&
             !sites.some(v=>v.type==='bag'&&v.items.some(o=>o.key==='file'))&&!!town.route.length
        }""")
        d=pilot('normal')
        if d['result']=='撤离成功':pads.add(d['pad'])
        else:raise AssertionError(d)
        stop()
    print('walked exits',pads,flush=True)
    assert pads=={0,1,2} and len({d['drop'] for d in records})==7
    def escape(goal='normal'):
        d=pilot(goal)
        assert d['result']=='撤离成功',d
        return js('manifest.data.last')
    js('run5(0)')
    pilot('alt',stop=True)
    assert js('nearestStation()===s.raid.pads[1].need')
    js('activateStation()')
    assert js("town[s.raid.pads[1].need.id]")
    print('conditional',escape('alt'),flush=True)
    js('run5(2,1)')
    pilot('goal')
    assert pick(['task'])
    receipt=escape()
    assert receipt['bonus']==595 and receipt['found']>=820
    print('mission',receipt,flush=True)
    js('run5(3,0)')
    js("input.use=true;for(let i=0;i<150&&state==='play';i++)tick(.01)")
    assert pick(['w2'])
    pilot('gold')
    assert pick(['w3','file'])
    receipt=escape()
    assert receipt['found']>=8020
    print('prize',receipt,flush=True)
    js("()=>{window.rollSeed=crypto.getRandomValues.bind(crypto);crypto.getRandomValues=a=>{if(a.length===1){a[0]=4;return a}return rollSeed(a)};modeAction('outfit');modeAction('look'+manifest.data.stock.findIndex(o=>o.key==='w3'));modeAction('toggleLoad');}")
    snap('rearm')
    js("modeAction('launchRaid')")
    t.wait_for_function("state==='play'")
    assert js("activeGun().owner==='old'&&wield().cfg.sight==='x4'&&s.raid.seed===4")
    js("()=>{crypto.getRandomValues=rollSeed}")
    pilot('near')
    assert pick(['metal'])
    js("""()=>{openPack();$('.gridBag .cell:has([data-item=metal])').click();$('[data-bag=secure]').click()}""")
    assert js("G.safe[0]?.key==='metal'")
    snap('safe')
    js('closePack()')
    pilot('normal',stop=True)
    js("input.use=true;steps(150)")
    assert js("!!s.raid.holding&&s.raid.progress>1.4")
    snap('extract')
    js("input.back=true;for(let i=0;i<150&&s.raid.holding;i++)tick(.01);input.back=false")
    assert js("!s.raid.holding&&s.raid.progress===0&&s.msg.includes('离开接应区')")
    snap('cancel')
    receipt=escape()
    assert receipt['safe']==595 and receipt['old']>0
    print('carrier',receipt,flush=True)
    snap('success')
    print('PASS complete runs',sum(d['result']=='撤离成功' for d in records),flush=True)
    if '--capture' in argv:(root/'phase5/raids.json').write_text(json.dumps(records,ensure_ascii=False,indent=1))
    # Fixtures below place a subject at the boundary. They never count as runs.
    js("""()=>{
      window.atPad=(index=0)=>{
        resetInput();const q=s.raid.pads[index];
        p.pos.copy(q.pos);p.pos.z+=2.45;p.eye.copy(p.pos);p.eye.y+=1.72;
        p.ground=true;p.yaw=0;p.pitch=-.1;input.use=true;reception(.01)
      };
      run5(0,0,[manifest.data.stock.find(o=>o.key==='w3').pid]);
      atPad(1)
    }""")
    assert js("!s.raid.holding&&padReason(s.raid.pads[1]).startsWith('需先')")
    snap('locked')
    js("atPad();p.pos.y+=4;reception(.01)")
    assert js("!s.raid.holding&&s.msg.includes('楼层')")
    js("""()=>{
      const q=s.raid.pads[0],ref=q.pos.clone(),gate=lifts.find(b=>b.door&&b.y===0);
      const axis=gate.w>gate.d?'z':'x';
      p.pos.set(gate.x,0,gate.z);q.pos.copy(p.pos);q.pos[axis]+=1.2;p.pos[axis]-=1.2;
      p.eye.copy(p.pos);p.eye.y+=1.7;
      placeLift(gate,1);input.use=true;reception(.01);
      if(!s.raid.holding)throw Error('open');
      placeLift(gate,0);reception(.01);q.pos.copy(ref)
    }""")
    assert js("!s.raid.holding&&s.msg.includes('遮挡')")
    js("atPad();s.raid.progress=7.99;s.raid.left=.01;p.safe=0;hurt(500,p.pos,'胸部');tick(.01)")
    assert js("s.raid.receipt.reason==='阵亡'&&manifest.data.last.net<0&&!manifest.data.stock.some(o=>o.key==='w3')")
    snap('loss')
    js("run5(0);atPad();s.raid.progress=7.99;s.raid.left=.01;tick(.01)")
    assert js("s.raid.receipt.reason==='超时'")
    js("run5(0);atPad();s.raid.progress=7.99;s.raid.left=.02;tick(.01)")
    assert js("s.raid.receipt.reason==='撤离成功'")
    js("run5(0);pause();modeAction('restart')")
    assert js("panel==='abandon'&&state==='paused'&&!s.raid.ends")
    js("modeAction('abandonRun')")
    assert js("s.raid.ends&&manifest.data.last.reason==='放弃'")
    print('PASS locked, floor, shutter, fatal, timeout, last tick, abandon')
