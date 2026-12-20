"""Offline Chromium with real DOM, pointer hit tests and touch/click navigation.
The game loop is stepped for base frames. No CSS overrides except declared stress cases.
"""
from rig8 import rig,root
from pathlib import Path
import sys,hashlib,json,traceback
out=Path(sys.argv[1]);out.mkdir(parents=True)
source=Path(sys.argv[2]) if len(sys.argv)>2 else root/'Skybreak.html'
digest=hashlib.sha256(source.read_bytes()).hexdigest()
quick='--quick' in sys.argv
sizes=[(320,568),(360,800),(390,844),(568,320),(844,390),(768,1024),(1280,720),(1366,768),(1920,1080)]
extras=[(1093,614),(911,512),(2560,1080),(430,932),(932,430)]
inspect="""async()=>{
 const top=document.querySelector('dialog[open]')||document.querySelector('#front');
 const row=[],x=document.activeElement;
 const label=e=>e?.dataset.do||e?.dataset.base||e?.dataset.stock||e?.dataset.opt||e?.id||e?.getAttribute('aria-label')||e?.innerText?.slice(0,22);
 for(const b of top.querySelectorAll('button,input,select,a,summary')){
    const {width:w,height:h,x,y}=b.getBoundingClientRect();
    if(!w||!h||b.disabled||b.closest('[hidden],[inert]')||getComputedStyle(b).visibility==='hidden')continue;
    const name=label(b),large=b.matches('#enterGame,#start,.hot,.close,#equip,[data-do=warmup],[data-do=skipWarmup],[data-stock=close],[data-stock=confirm],[data-do=back],[data-do=menu],[data-do="d7:close"],[aria-label*=关闭]');
    const min=large?44:32,original=[x,y,w,h],prior=[];
    if(!b.matches('#front #navigation *'))for(let a=b.parentElement;a;a=a.parentElement){
       const r=a.getBoundingClientRect(),s=getComputedStyle(a);
       if(/auto|scroll/.test(s.overflowY)&&a.scrollHeight>a.clientHeight){
         prior.push([a,a.scrollTop,a.scrollLeft]);
         const t=b.getBoundingClientRect();a.scrollTop+=t.y-r.y+(h-a.clientHeight)*.5
       }
       if(/auto|scroll/.test(s.overflowX)&&a.scrollWidth>a.clientWidth){
         prior.push([a,a.scrollTop,a.scrollLeft]);
         const t=b.getBoundingClientRect();a.scrollLeft+=t.x-r.x+(w-a.clientWidth)*.5
       }
    }
    const {x:left,y:t}=b.getBoundingClientRect();
    const samples=[[w/2,h/2],[3,h/2],[w-3,h/2],[w/2,3],[w/2,h-3]].map(([dx,dy])=>{
       const el=document.elementFromPoint(left+dx,t+dy);return b.contains(el)&&el?1:label(el)||0
    });
    row.push({name,original,at:[left,t],samples,min,pass:samples.every(v=>v===1)&&w>=min-.01&&h>=min-.01});
    for(const [e,y,x]of prior.reverse()){e.scrollTop=y;e.scrollLeft=x}
 }
 return {size:[innerWidth,innerHeight],focus:label(x),state,panel,mode:menuMode,row}
}"""
miss=0
for mobile in (True,False):
 with rig(touch=mobile,source=source) as (t,js,_):
  t.set_default_timeout(8000)
  def click(selector):
   loc=t.locator(selector+':visible').first
   loc.scroll_into_view_if_needed()
   if mobile:loc.tap()
   else:loc.click()
  def check(scene):
   global miss
   v=js(inspect);v.update(html=digest,touch=mobile);path=out/f'{w}-{scene}'
   path.with_suffix('.json').write_text(json.dumps(v,ensure_ascii=False))
   fail=[r['name'] for r in v['row'] if not r['pass']]
   if fail:miss+=len(fail);print(path.name,len(fail),fail[:9],flush=True)
   if scene=='base' or w in (320,390,568,844,1366):
    t.screenshot(path=path.with_suffix('.jpg'),quality=89)
  for w,h in sizes+([] if quick else extras):
   if mobile!=(w in [320,360,390,568,844,768,430,932]):continue
   t.set_viewport_size(dict(width=w,height=h))
   if w in (430,932):
    js("""()=>{const css=document.documentElement.style;
      css.setProperty('--north','27px');css.setProperty('--south','16px');
      css.setProperty('--east','12px');css.setProperty('--west','12px');
      css.fontSize='20px';pref.reduced=true}""")
   js('resize()')
   js("""async()=>{
    for(let n=0;n<40;n++){
     lobby.frame(performance.now()+1000);
     await new Promise(r=>setTimeout(r,110));
     if(front.classList.contains('live')&&!portraits.pending.size&&n>0)break
    }
   }""")
   t.wait_for_timeout(300)
   check('base')
   try:
    for mode in ['classic','team','defuse','range','royale','raid']:
     click('[data-do=mode-'+mode+']')
     assert js('menuMode')==mode
     if mode=='classic':check('classic')
    click('[data-base=roles]');check('roles');click('#navigation [data-base=base]')
    for k in ['settings','guide','compare','armory','store','shop','archive'][:1 if quick else 7]:
     click('[data-base='+k+']' if k in ('store','shop','archive') else '[data-do='+k+']')
     t.wait_for_selector('dialog[open]')
     if k=='armory':t.wait_for_selector('#equip:enabled')
     check(k)
     if k=='store':
      click('[data-stock=journal]');check('ledger')
      t.keyboard.press('Escape');t.wait_for_timeout(100)
     t.keyboard.press('Escape');t.wait_for_selector('dialog[open]',state='detached')
    assert js("state==='menu'")
   except Exception:
    (out/f'{w}-error.txt').write_text(traceback.format_exc())
    t.screenshot(path=out/f'{w}-error.jpg')
    print('interaction error',w,traceback.format_exc()[-340:],flush=True);miss+=1
    js("()=>{if($('#rack').open)$('#rack').close();home()}")
print('issues',miss)
assert not miss,miss
