"""Isolated Chromium profile zoom, not an emulated DPR or injected CSS zoom.
Different default web font size is a separate browser check, not OS accessibility."""
from rig8 import sync_playwright,which,root
import json,sys,tempfile,hashlib,math
from pathlib import Path
sys.path.insert(0,'docs/handoff/beta-7-revision')
from probe import BUTTON,visible
out=Path(sys.argv[1]);out.mkdir(parents=True)
source=(Path(sys.argv[2]) if len(sys.argv)>2 else root/'Skybreak.html').read_bytes()
url='https://review.test/'
rows=[]
with sync_playwright() as pw:
 for target,font in [(1,16),(1.25,16),(1.5,16),(1.5,24)]:
  with tempfile.TemporaryDirectory() as dest:
   prefs=Path(dest)/'Default'/'Preferences';prefs.parent.mkdir()
   pref={'partition':{'default_zoom_level':{'x':math.log(target)/math.log(1.2)}},'webkit':{'webprefs':{'default_font_size':font}}}
   prefs.write_text(json.dumps(pref))
   b=pw.chromium.launch_persistent_context(dest,executable_path=which('chromium'),offline=True,no_viewport=True,args=['--window-size=1440,960'])
   b.route(url,lambda r:r.fulfill(content_type='text/html;charset=utf-8',body=source))
   t=b.pages[0];js=t.evaluate;t.set_default_timeout(90000);t.goto(url)
   rec=dict(target=target,font=font,prefs=pref,html=hashlib.sha256(source).hexdigest())
   rec['metrics']=js("""()=>{
     const q=document.createElement('span');q.style.fontSize='medium';document.body.append(q);
     const size=getComputedStyle(q).fontSize;q.remove();
     return {browser:navigator.userAgent,outer:[outerWidth,outerHeight],inner:[innerWidth,innerHeight],ratio:devicePixelRatio,
       visual:visualViewport.scale,medium:size,root:getComputedStyle(document.documentElement).fontSize}
   }""")
   m=rec['metrics'];rows.append(rec)
   print(m,flush=True)
   rec['zoomVerified']=abs(m['ratio']/rows[0]['metrics']['ratio']-target)<.005 and m['visual']==1 and abs(m['inner'][0]*target-rows[0]['metrics']['inner'][0])<=2
   rec['fontVerified']=m['medium']==str(font)+'px'
   def save():(out/'zoom.json').write_text(json.dumps(rows,ensure_ascii=False))
   save()
   if rec['zoomVerified']:
    rec['enter']=js(BUTTON,'#enterGame')
    t.click('#enterGame');t.wait_for_selector('#introGate',state='detached')
    t.click('[data-do=mode-classic]');t.wait_for_timeout(450)
    rec['action']=js(BUTTON,'#start')
    t.screenshot(path=out/f'{target}-{font}-classic.png')
    t.click('[data-do=settings]');t.click('[data-do=layout]')
    rec['edit']={k:js(BUTTON,'[data-edit='+k+']') for k in ['save','cancel','reset','size','alpha','hand']}
    t.screenshot(path=out/f'{target}-{font}-edit.png')
    t.keyboard.press('Escape')
    rec['focus']=js("document.activeElement.dataset.do")
    rec['ok']=rec['focus']=='layout' and all(visible(o) and min(o['rect'][2:])>=44 for o in [rec['action'],rec['enter'],*rec['edit'].values()])
   save();b.close()
assert all(r.get('ok') and r['zoomVerified'] and r['fontVerified'] for r in rows)
