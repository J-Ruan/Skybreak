"""Controlled defenders with genuine touch events across the 5s boundary.
Muted 10Hz capture sampled from the viewport at 100ms of simulation per frame."""
import sys,hashlib,json,subprocess,math
from pathlib import Path
from rig8 import rig
sys.path.insert(0,'docs/handoff/beta-7-revision')
from probe import BUTTON,TEXT,move,visible
out=Path(sys.argv[1]);out.mkdir(parents=True)
src=Path(sys.argv[2])
data=dict(html=hashlib.sha256(src.read_bytes()).hexdigest(),events=[],rows=[],moves=[])
def save():(out/'events.json').write_text(json.dumps(data,ensure_ascii=False))
with rig((844,390),True,src) as (t,js,_):
 c=t.context.new_cdp_session(t)
 js(Path('tests/fixtures4.js').read_text())
 t.tap('[data-do=settings]')
 if not js("pref.mute"):t.tap('[data-opt=mute]')
 t.tap('[data-do=layout]')
 for k,x,y in [('fire',394,115),('reload',450,115),('aim',605,182)]:
  data['moves'].append([k,x,y,move(t,k,x,y)])
 t.tap('[data-edit=save]');t.tap('[data-do=back]')
 js("""()=>{
  const m=boot4(43);Sound.set(0,0,0);Sound.stopRadio();signal4(m,0,5.55);
  pref.simple=true;pref.captionSize=1.4;window.receipts=[];
  for(const k of ['pointerdown','pointerup','pointercancel','gotpointercapture','lostpointercapture'])
   addEventListener(k,e=>receipts.push([s.time,e.pointerId,e.type,e.target.dataset.touch||e.target.id,e.clientX,e.clientY]),true);
  render(.01)
 }""")
 pad=js(BUTTON,'#pad')['center'];fire=js(BUTTON,'[data-touch=fire]')
 data['fire']=fire;data['layout']=js('pref.layout7')
 fingers=[[pad[0],pad[1]-25],[344,190],fire['center']]
 def send(kind,n):
  c.send('Input.dispatchTouchEvent',dict(type='touch'+kind,touchPoints=[dict(id=i+1,x=x,y=y) for i,(x,y) in enumerate(fingers[:n])]))
 for i in range(28):
  if i==1:
   for j in [1,2,3]:send('Start',j)
  if 1<i<17:
   fingers[1][0]+=2;send('Move',3)
  if i==17:
   send('Cancel',0)
   t.wait_for_function('receipts.filter(r=>r[2]==="pointercancel").length===3')
  if i==20:send('Start',1);send('Start',2);send('Start',3)
  if i==23:send('End',2);send('End',1);send('End',0)
  row=js("""()=>{
   advance8(10);render(.1);
   return {time:s.time,caption:Sound.subtitle(),mute:pref.mute,held:heldPointers.size,shoot:input.fire,
    walk:input.y,yaw:p.yaw,pos:p.pos.toArray(),shots:s.bullets,ammo:p.ammo[p.mode],left:s.match.deadline-s.time}
  }""")
  row['target']=js(BUTTON,'[data-touch=fire]')
  row['line']=[v for v in js(TEXT) if '最后五秒' in v['text']]
  t.screenshot(path=out/f'{i:03}.png')
  data['rows'].append(row);data['events']=js('receipts');save()
subprocess.run(['ffmpeg','-loglevel','error','-framerate','10','-i','%03d.png','-c:v','libx264','-threads','2','-pix_fmt','yuv420p','-crf','16','-movflags','+faststart','warning.mp4'],cwd=out,check=True)
r=data['rows']
checks=data['checks']=dict(capture=all(v['held']==3 and v['shoot'] and v['walk'] for v in r[2:17]),
  still=all(v['target']['rect']==fire['rect'] and visible(v['target']) for v in r),
  warning=any(v['line'] for v in r[5:12]) and not any(l['hits'] for v in r for l in v['line']),
  move=r[1]['pos']!=r[11]['pos'] and r[1]['yaw']!=r[11]['yaw'],
  fire=r[10]['shots']>r[0]['shots'] and r[22]['shots']>r[19]['shots'],
  cancel=all(not (v['held'] or v['walk'] or v['shoot']) for v in r[17:20]+r[24:]) and r[17]['shots']==r[19]['shots'] and r[24]['shots']==r[-1]['shots'])
save();print(checks);assert all(checks.values())
