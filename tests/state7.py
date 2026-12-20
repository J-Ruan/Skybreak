"""Additional controlled cases for loadout changes and touch transitions, using the release unchanged."""
from rig8 import rig,root
from pathlib import Path
import hashlib,json,sys,subprocess
out=Path(sys.argv[1]);out.mkdir(parents=True)
data={'html':hashlib.sha256((root/'Skybreak.html').read_bytes()).hexdigest()}
frames=out/'frames'
if '--film' in sys.argv:
 frames.mkdir()
 data['cuts']={}
with rig((844,390),True) as (t,js,_):
 for f in ('fixtures4','pilot5'):js(Path('tests/'+f+'.js').read_text())
 def rec(name,x):
  data[name]=x;print(name,str(x)[:105].strip(),flush=True)
  (out/'cases.json').write_text(json.dumps(data,ensure_ascii=False))
  t.screenshot(path=out/(name+'.jpg'),quality=94)
  if '--film' in sys.argv and 'control' in x:
   i=len(data['cuts'])*10
   data['cuts'][name]=i/10
   for j in range(10):
    if j:js("advance8(10);render(.016);void 0")
    t.screenshot(path=frames/f'{i+j:04}.jpg',quality=94)
   (out/'cases.json').write_text(json.dumps(data,ensure_ascii=False))
 js("""()=>{
  window.db7=manifest.data;window.saved7=structuredClone(db7);
  const w=mint('w2',1),a=mint('v3',1);a.hp=12;
  db7.coins=10000;db7.stock=[w,a];db7.kit=[];db7.insured=[];
  window.plan7=key=>{
    const d=db7,run=cmd=>applyDeal(d,cmd);
    const add=(o)=>run({op:'equip',pid:o.pid});
    if(key==='equipped'){add(w);add(a);run({op:'policy',pid:a.pid})}
    if(key==='modified'){
      run({op:'buy',key:'dot',n:1});
      run({op:'fit',pid:d.stock.find(q=>q.key==='dot').pid,to:w.pid})
    }
    if(key==='full')while(d.stock.length<d.capacity)d.stock.push(mint('aid',1));
    if(key==='sold')run({op:'sell',pid:d.stock.at(-1).pid,n:1});
    const before=JSON.stringify(d);
    selection=d.kit.slice();showStock();
    const load=$('#content .load7').textContent,kg=carryPlan(kitOf(d)).kg.toFixed(2);
    if(JSON.stringify(d)!==before||!load.includes(kg+' / 40 kg')||
      (key!=='loan'&&(!load.includes('12/')||!load.includes('保险费 '+premium(a))))||
      load.includes('仓库已满')!==(key==='full'))throw Error(key+' '+load);
    return {coins:d.coins,n:d.stock.length,kg,load,mods:configOf(w),kit:d.kit,insured:d.insured}
  }
 }""")
 for name in ('loan','equipped','modified','full','sold'):rec(name,js('plan7',name))
 assert data['loan']['coins']==data['equipped']['coins'] and data['modified']['coins']<data['equipped']['coins']
 assert data['sold']['coins']>data['full']['coins'] and data['modified']['mods']
 js("""()=>{
  closeModal();Object.assign(db7,saved7);
  pref.simple=true;pref.mute=true;pref.opaque=true;pref.captionSize=1.4;
  document.body.classList.add('touch');Sound.set(0,0,0);
  window.state7=()=>{
   render(.016);
   const buttons=[...document.querySelectorAll('#overlay button,#pad')].filter(e=>e.getBoundingClientRect().width>0&&getComputedStyle(e).visibility!=='hidden');
   return {state,control:overlay.dataset.control,dead:s.match?.me.dead,air:s.match?.me.air,driver:!!s.driver,
     keys:buttons.map(e=>[e.dataset.touch||e.dataset.key||e.id,e.textContent.slice(0,12)]),
     held:heldPointers.size,fire:!!input.fire,move:input.y,subtitle:Sound.subtitle(),shots:s.bullets,weather:s.climate?.rain}
  }
 }""")
 for n in (0,8):
  js("""n=>{defense4(n?1:0,0,4.95,true);p.ground=true;climate.reset(43,n);Sound.stopRadio();step4(12);Sound.update()}""",n)
  rec('warning'+str(n),js('state7()'))
  assert data['warning'+str(n)]['subtitle']=='最后五秒！'
 js("fresh5('royale',{seed:41,n:16,weather:2});advance8(30);void 0")
 rec('air',js('state7()'))
 t.tap('#commands9 [data-key=KeyF]')
 js("advance8(50)")
 rec('drop',js('state7()'))
 js("""()=>{const m=s.match;m.me.air=0;m.me.actor.hidden=false;
   const car=fleet.cars[0];Object.assign(car,{x:222,z:110,yaw:-PI/2});fleet.publish(car);
   place4(m.me,fleet.transform(car,-1.62));p.ground=true;advance8(3)}""")
 rec('walk',js('state7()'))
 js("input.board=true;advance8(48);input.board=false")
 rec('drive',js('state7()'));assert data['drive']['driver']
 js("fleet.action('ride');advance8(4)");rec('foot',js('state7()'))
 assert not data['foot']['driver']
 c=t.context.new_cdp_session(t)
 def pt(q):
  r=t.locator(q).first.bounding_box();return [r['x']+r['width']/2,r['y']+r['height']/2]
 def send(k,pairs):
  c.send('Input.dispatchTouchEvent',dict(type='touch'+k,touchPoints=[dict(x=x,y=y,id=i+1)for i,(x,y) in enumerate(pairs)]))
 trigger=pt('[data-touch=fire]')
 send('Start',[trigger]);send('Move',[[410,186]]);send('End',[])
 t.wait_for_function('!heldPointers.size',timeout=2000)
 rec('slide',js('state7()'));assert not data['slide']['fire']
 pts=[pt('#pad'),[396,179],trigger];pts[0][1]-=20
 for i in range(1,4):send('Start',pts[:i])
 send('Move',[pts[0],[429,179],trigger])
 rec('held',js('()=>{advance8(3);return state7()}'));assert data['held']['held']==3
 rec('death',js('()=>{kill4(s.match.me);advance8(2);return state7()}'))
 send('Cancel',[])
 r=data['death'];assert r['dead'] and not any(r[k] for k in ('fire','held','move'))
 js("home()");assert not js('heldPointers.size||input.fire||Sound.subtitle()')

if '--film' in sys.argv:
 subprocess.run(['ffmpeg','-loglevel','error','-framerate','10','-i',str(frames/'%04d.jpg'),
                 '-c:v','libx264','-crf','17','-pix_fmt','yuv420p','-movflags','+faststart',str(out/'states.mp4')],check=True)
