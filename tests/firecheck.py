"""Seeded input runs, plus actual WebGL samples. Usage: python tests/firecheck.py 2 0 ..."""
from rig8 import rig,root
import sys,json,base64,hashlib
out=root.parent/'test-output'
out.mkdir(exist_ok=True)
ids=list(map(int,sys.argv[1:])) or [2,0,4,10,1,3,5,6,7,8,9,11,12,13,14]
print(hashlib.sha256((root/'Skybreak.html').read_bytes()).hexdigest())
with rig((800,450)) as (page,js,_):
 js("""()=>{
  pref.mute=true;pref.assist=pref.shake=false;front.hidden=true;overlay.hidden=false;state='play';
  resetGame('range',{practice:true,seed:41,id:2,cfg:{}});
  window.events=[];const cue=Sound.cue;
  Sound.cue=function(id,...rest){if(/^gun/.test(id))events.push([s.time,id]);return cue(id,...rest)};
  window.arm=id=>{
    resetInput();Object.assign(s.lab,{id:id===14?2:id,type:0,distance:10,cover:0,cfg:{},noAssist:true});
    resetLab();if(id===14){G.slots.side=makeItem('w14');selectSlot('side')}
    advance8(75);events.length=0;render(.016);
    if(p.mode!==id||p.swap)throw Error('wrong slot')
  };
  window.snapshot=()=>{
    render(.02);const im=document.createElement('canvas'),a=im.getContext('2d');im.width=W;im.height=H;
    a.drawImage(cv,0,0);a.drawImage(hud,0,0);if(display.getContext().getError())throw Error('GL');
    return im.toDataURL('image/jpeg',.91).split(',')[1]
  };
 }""")
 def shot(name):
  (out/(name+'.jpg')).write_bytes(base64.b64decode(js('snapshot()')))
 for i in ids:
  for fast in ([False,True] if i==13 else [False]):
   js("arm",i)
   if fast:page.keyboard.press('y')
   if i in [0,2,4,10]:
    page.keyboard.down('d')
    js('advance8(40)');page.keyboard.up('d')
    data=js("""()=>Array.from({length:11},()=>{const r=[p.move,spreadFor(),sightGap(400)];advance8(3);return r})""")
    assert data[0][2]>data[-1][2]
    print('stop',i,data)
    js('arm',i);shot(str(i)+'hip')
    js('input.aim=true;advance8(9)');shot(str(i)+'mid')
   js('input.aim=true;advance8(55)')
   count=js('p.ammo[p.mode]')
   page.keyboard.down('j')
   js('advance8(1)');shot(str(i)+'ads')
   js('advance8(7)')
   if i in [0,2,4,10]:shot(str(i)+'hit')
   if i in [9,10,14]:
    page.keyboard.up('j');js('advance8(142)');page.keyboard.press('j');js('advance8(1)')
   else:
    js('advance8(p.mode===2?18:p.mode===4?110:48)')
    page.keyboard.up('j')
   row=js("""()=>[p.mode,dialRPM(wield()),s.bullets,s.lab.shots,p.ammo[p.mode],events,p.returnPitch,s.lab.pellets]""")
   print(row,flush=True)
   assert count-row[4]==row[2]==row[3]==len(row[5]) and row[2]>=2
   if i==2:assert row[2]==3
   if i==13:assert row[1]==(990 if fast else 660)
 print("PASS",ids)
