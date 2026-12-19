"""Scripted active practice matches and synthetic touch recordings."""
import json,sys,hashlib,subprocess
from pathlib import Path
from rig8 import rig,root
out=Path(sys.argv[1]);out.mkdir(exist_ok=True,parents=True)
def play_four(js,rows,log):
 js(Path(__file__).with_name('fixtures4.js').read_text())
 for seed,site in [(41,0),(73,1),(43,0),(79,1)]:
  # Full unaltered match. Fixed route instructions use own position and public objective only.
  row=js("""([seed,site])=>{
    closeModal();front.hidden=true;overlay.hidden=false;state='play';pref.mute=true;
    resetGame('defuse',{practice:true,n:10,seed});
    const m=s.match,before=[manifest.data.coins,manifest.data.book.serial];
    const first=m.attack,events=[],ticks=[];
    let round0=0,route=[],sent=false;
    for(let i=0;i<150000&&!m.ends;i++){
      if(m.live&&!m.me.dead){
        if(m.round!==round0){
          round0=m.round;sent=false;route=[];
          m.command(1-site);events.push([s.time,'order',1-site])
        }
        if(s.time-m.go>1&&!sent){sent=true;m.command(site);events.push([s.time,'order',site])}
        if(i%20===0){
          const b=m.bomb,goal=m.armed?b.pos:m.world.pads[site];
          const d=range(p.pos,goal);
          if(i%100===0)ticks.push([m.round,+s.time.toFixed(1),p.pos.toArray(),p.hp,b.state,s.bullets]);
          if(!route.length||i%100===0)route=m.world.nav.path(p.pos,goal);
          while(route.length&&range(route[0],p.pos)<1.1)route.shift();
          const q=route[0]||goal;
          input.forward=d>1.35;
          input.use=d<1.65&&(m.armed&&m.attack===1||b.owner===m.me);
          input.fire=!input.use&&i%160===0;
          if(d>1.35)p.yaw=atan2(q.x-p.pos.x,p.pos.z-q.z);
          if(input.use&&b.task?.u!==m.me)events.push([s.time,'F'])
        }
      }
      m.step(.01)
    }
    check4(m.ends&&m.history.length===m.round&&!manifest.data.active,'active game');
    return {seed,site,first,history:m.history,events,ticks,score:m.score,kills:m.me.kills,plant:m.plant,
      disarm:m.disarm,before,after:[manifest.data.coins,manifest.data.book.serial]}
  }""",[seed,site])
  print(seed,site,row['first'],row['score'],len(row['ticks']),flush=True)
  assert row['before']==row['after']
  rows['matches'].append(row)
  log.write_text(json.dumps(rows,ensure_ascii=False))

# Additional paired test only. Set the same random stream before the page
# captures Math.random. Keep the original runs and the touch test independent.
if '--paired' in sys.argv:
 old=out/'before.html'
 old.write_bytes(subprocess.check_output(['git','show','a8a1c56:dist/Skybreak.html']))
 pair={}
 for side,path in [('before',old),('after',root/'Skybreak.html')]:
  with rig((640,360),source=path,touch=True,auto=False) as (t,js,_):
   t.add_init_script('let rng4=41;Math.random=()=>((rng4=Math.imul(1664525,rng4)+1013904223>>>0)/4294967296)')
   t.reload();t.keyboard.press('Enter');t.wait_for_selector('#introGate',state='detached')
   js("async()=>{await manifest.refresh();pref.quality='low';await prepare();resize()}")
   pair[side]={'html':hashlib.sha256(path.read_bytes()).hexdigest(),'matches':[]}
   play_four(js,pair[side],out/(side+'.json'))
 assert pair['before']['matches']==pair['after']['matches']
 print('PASS four paired matches including recorded route, score, economy, commands and interactions')
 sys.exit(0)

rows={'html':hashlib.sha256((root/'Skybreak.html').read_bytes()).hexdigest(),'matches':[],'inputs':[]}
with rig((640,360),touch=True) as (t,js,_):
 play_four(js,rows,out/'active.json')
 js('closeModal();state="play";document.body.classList.add("touch")')
 cdp=t.context.new_cdp_session(t)
 for site,(w,h) in enumerate([(844,390),(390,844)]):
  t.set_viewport_size(dict(width=w,height=h))
  js('site=>{resize();defense4(site,3,23,true);render(.016)}',site)
  box=t.locator('#commands9 button[data-key=KeyF]').bounding_box()
  for i in range(18):
   if i in (0,7):
    points=[] if i else [{'x':box['x']+box['width']/2,'y':box['y']+box['height']/2}]
    cdp.send('Input.dispatchTouchEvent',dict(type='touchStart' if points else 'touchEnd',touchPoints=points))
   row=js("()=>{step4(15);render(.15);return [s.time,input.use,s.match.bomb.task?.u.id,s.match.bomb.lead?.id]}")
   if i==1:assert row[2]==0,row
   if i==8:assert row[2]!=0,row
   rows['inputs'].append([site,i,row])
   t.screenshot(path=out/f'touch{w}-{i:02}.jpg',quality=85)
  print('touch',site,rows['inputs'][-1],flush=True)
  js('site=>{attack4(site);render(.016)}',site)
  t.keyboard.down('f');js('step4(305)');t.keyboard.up('f')
  assert js('s.match.armed&&s.match.plant===1')
  t.keyboard.down('d');js('step4(56);render(.016)');t.keyboard.up('d')
  t.screenshot(path=out/f'plant{site}.jpg',quality=85)
  rows['inputs'].append(js('()=>[s.match.bomb.site,range(p.pos,s.match.bomb.pos),s.match.plant,log4]'))
  js('site=>{defense4(site,0,9,true)}',site)
  t.keyboard.down('f');js('step4(501)');t.keyboard.up('f')
  assert js('s.match.disarm===1')
  rows['inputs'].append(js('()=>[s.match.disarm,s.match.history]'))
 (out/'active.json').write_text(json.dumps(rows,ensure_ascii=False))
