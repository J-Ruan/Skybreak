"""Canvas readbacks, not a replay renderer. Offline Chromium. No audio capture."""
from pathlib import Path
from rig8 import rig,root
import hashlib,sys,base64,subprocess,json
sys.path.insert(0,str(root.parent/'docs/handoff/beta-5'))
from boundary import SETUP
out=Path(sys.argv[1]);out.mkdir(exist_ok=True,parents=True)
old=Path(sys.argv[2])
scenes={
 'signalA':("relay5(0,6)",12),
 'signalB':("relay5(1,6)",12),
 'sidearm':("""const m=fresh5('royale',{seed:41,n:16}),u=m.players[1],fallen=m.players[2];
  keep4(m,[m.me,u,fallen]);for(const a of [m.me,u,fallen]){a.air=0;a.actor.hidden=false}
  place4(m.me,point9(-68,38),PI);place4(u,point9(-68,31));place4(fallen,point9(-68.7,30));
  const empty=makeItem('w7');empty.rounds=0;fallen.slots.main=empty;kill4(fallen);
  if(!m.take(u,m.sites.at(-1)))throw Error('remains');
  p.ground=true;u.sense=0;u.fireAt=.52;""",8),
 'town':("""const m=fresh5('royale',{seed:73,n:32});keep4(m,[m.me,m.players[1]]);
  m.me.air=0;place4(m.me,point9(66,-111.7),PI);p.ground=true;p.pitch=-.45;
  window.plan5=[point9(76,-114),point9(76,-115.4),point9(76,-125.2),point9(76,-132)];""",36),
 'dock':("""const m=fresh5('royale',{seed:43,n:16});keep4(m,[m.me,m.players[1]]);
  m.me.air=0;place4(m.me,point9(-209,136),0);p.ground=true;p.yaw=2.64;p.pitch=-.09;""",24),
 'port':("""fresh5('raid',{id:uniqueId(),load:[],seed:3,contract:1});s.raid.navigate=typeof itinerary5==='function'?'resupply':'goal';raidGuide()""",14)
}
for tag,source in [('before',old),('after',root/'Skybreak.html')]:
 if len(sys.argv)>3 and tag not in sys.argv[3:]:continue
 path=out/tag;path.mkdir(exist_ok=True)
 data={'html':hashlib.sha256(source.read_bytes()).hexdigest(),'frames':{}}
 with rig((640,360),touch=True,source=source) as (t,js,_):
  for k in ['fixtures4','pilot5']:js(Path('tests/'+k+'.js').read_text())
  js(SETUP)
  js("""()=>{
    const c=document.createElement('canvas'),a=c.getContext('2d');c.width=W;c.height=H;
    window.read5=()=>{
      render(.2);a.drawImage(cv,0,0,W,H);a.drawImage(hud,0,0,W,H);
      const m=s.match,b=m?.bomb;
      const gl=display.getContext();if(gl.getError()||gl.isContextLost())throw Error('WebGL');
      return [{time:s.time,pos:p.pos.toArray(),yaw:p.yaw,pitch:p.pitch,hp:p.hp,gun:p.mode,mag:p.ammo[p.mode],kg:G.kg,door:m?.world.doors[1]?.b.off,
        focus:m?.near?.id,task:b?.task?.u.id,why:m?.history?.[0]?.[2],guide:town.guide?.label,bullets:s.bullets,state},c.toDataURL('image/jpeg',.94).split(',')[1]]
    }
  }""")
  def save(key,frame):
   row,pic=frame;track=data['frames'].setdefault(key,[])
   (path/(key+f'{len(track):03d}.jpg')).write_bytes(base64.b64decode(pic));track.append(row)
  def write(): (path/'log.json').write_text(json.dumps(data,ensure_ascii=False))
  for name,(setup,length) in scenes.items():
   print(tag,name,flush=True)
   js('()=>{'+setup+'}')
   if name=='signalB':
    js('document.body.classList.add("touch");render(.016)')
    cdp=t.context.new_cdp_session(t);b=t.locator('#commands9 button[data-key=KeyF]').bounding_box()
    cdp.send('Input.dispatchTouchEvent',dict(type='touchStart',touchPoints=[{'x':b['x']+b['width']/2,'y':b['y']+b['height']/2}]))
    t.screenshot(path=path/'touch.png')
   elif name=='signalA':t.keyboard.down('f')
   for k in range(length):
    save(name,js("""([scene,k])=>{
      for(let step=0;step<20;step++){
       if(scene==='town'){
        const m=s.match;
        input.use=k===0||!!m.door&&!m.door.b.off||!!m.near&&p.pos.z< -122;
        if(k>1&&plan5.length){
          walk5(plan5[0]);if(range(p.pos,plan5[0])<.3)plan5.shift()
        }else input.forward=false
       }else if(scene==='dock'){input.forward=true;p.yaw=2.84+.31*sin(s.time*1.3)}
       else if(scene==='port')input.forward=true;
       tick(.01)
      }
      return read5()
    }""",[name,k]))
   if name=='signalB':
    cdp.send('Input.dispatchTouchEvent',dict(type='touchEnd',touchPoints=[]));js('document.body.classList.remove("touch")')
   elif name=='signalA':t.keyboard.up('f')
   write()
  if tag=='after':
   for name,args in [('loss',[6,32,True,1002,False]),('move',[3,16,True,79,False])]:
    print(tag,name,flush=True)
    js("window.record5=[]")
    code=Path('tests/survive5.js').read_text().replace('m.step(.01);frames++;','m.step(.01);frames++;if(frames%20===0&&s.time>result.jump+12&&record5.length<99)record5.push(read5());')
    data[name]=js(code,args)
    if name=='loss':js('()=>{for(let i=0;i<5;i++){step4(20);record5.push(read5())}}')
    for frame in js('record5'):save(name,frame)
    write()
