"""Real locker selection and classic tactical inspect, controlled QA frames."""
import base64,sys,json
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from rig8 import rig
out=Path(sys.argv[1]);out.mkdir(exist_ok=True,parents=True)
with rig((1152,648),source=Path(sys.argv[2])/'Skybreak.html') as (page,js,_):
 js('()=>{pref.mute=true;pref.tactical=true;pref.primary=2}')
 for i in map(int,sys.argv[3:]):
  if i!=14:
   js('()=>locker.open()')
   page.locator(f'#rack [data-id="{i}"]').click()
   page.wait_for_timeout(240)
   page.screenshot(path=out/f'{i:02d}-rack.jpg',quality=94)
   page.keyboard.press('Escape');page.wait_for_selector('#rack',state='hidden')
  js("""i=>{
    front.hidden=true;overlay.hidden=false;state='play';pref.primary=i===14?2:i;
    resetInput();resetGame('classic',{seed:41,practice:true});
    if(i===14)selectSlot('side');advance8(60);
    if(p.mode!==i)throw Error('slot');
    inspectWeapon();advance8(60)
  }""",i)
  for tag in ['inspect','reverse']:
   m,img=js("""tag=>{
     if(tag==='reverse')advance8(65);
     render(.016);if(display.getContext().getError())throw Error('GL');
     return [[p.mode,p.inspect],cv.toDataURL('image/jpeg',.94).split(',')[1]]
   }""",tag)
   print(tag,m,flush=True)
   (out/f'{i:02d}-{tag}.jpg').write_bytes(base64.b64decode(img))
  js('home()')
