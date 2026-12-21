"""Offline anonymous profile. Native controls, drag, keyboard, persistence and contention."""
import hashlib,json,sys
from pathlib import Path
from rig8 import rig,root
out=Path(sys.argv[1]);out.mkdir(parents=True)
game=Path(sys.argv[2]) if len(sys.argv)>2 else root/'Skybreak.html'
report={'html':hashlib.sha256(game.read_bytes()).hexdigest(),'values':[]}
def log(k,v):
 report[k]=v
 (out/'fade.json').write_text(json.dumps(report,ensure_ascii=False,indent=1))
 print(k,str(v)[:140],flush=True)
with rig((844,390),True,game) as (t,js,_):
 t.set_default_timeout(16000)
 def edit(k):t.tap('[data-edit='+k+']')
 def tap(k):t.tap('[data-do='+k+']')
 def fx(k):t.tap('[data-fade='+k+']')
 def choose(key):t.select_option('.fadePanel select',key)
 def number():return int(t.input_value('.fadePanel input'))
 def value(n):
  v=js("""n=>{const r=$('.fadePanel input');r.value=n;r.dispatchEvent(new Event('input',{bubbles:true}));
   const q=$('.fadePanel select').value, sample=$('.sampleKey'),target=$('#layout7 [data-face='+(q==='all'?'pause':q)+']');
   const info=o=>[getComputedStyle(o).backgroundColor,+o.style.getPropertyValue('--opacity'),getComputedStyle(o).opacity];
   return [q,r.valueAsNumber,$('.fadePanel b').textContent,info(sample),info(target)]}""",n)
  report['values'].append(v)
  assert v[1:3]==[n,str(n)+'%'] and v[3]==v[4] and abs(v[3][1]-(100-n)/100)<.00001 and v[3][-1]=='1',v
 def shot(k):t.screenshot(path=out/(k+'.png'))
 def saved():return js('JSON.parse(localStorage.getItem(manifest.key))')
 def assets():
  return js('()=>{let {settings,rev,...rest}=JSON.parse(localStorage.getItem(manifest.key));return rest}')
 def close():
  edit('save');t.wait_for_selector('#layout7',state='hidden')
 tap('settings');tap('layout');edit('alpha');assert number()==10
 prior=assets()
 shot('default')
 for key in ['all','fire','aim','reload','use','skill']:
  choose(key)
  for n in [0,1,10,37,55,59,60]:value(n)
  if key!='all':fx('follow')
 fx('reset');assert number()==10
 choose('all');value(37);choose('fire');value(55);choose('use');value(0);choose('all');value(20)
 def group():
  return js("""()=>['fire','use','aim','reload','skill','pause'].map(k=>Math.round(100-100*+$('#layout7 [data-face='+k+']').style.getPropertyValue('--opacity')))""")
 log('example',group());assert group()==[55,0,20,20,20,20]
 fx('undo');assert group()==[55,0,37,37,37,37];choose('fire');fx('follow');assert number()==37
 shot('follow');fx('minus');assert number()==36
 t.locator('.fadeRail input').press('ArrowRight');assert number()==37;fx('follow')
 choose('all')
 rail=t.locator('.fadeRail input').bounding_box()
 client=t.context.new_cdp_session(t)
 def touch(event,x):
  client.send('Input.dispatchTouchEvent',dict(type='touch'+event,touchPoints=[] if event=='End' else [dict(x=rail['x']+rail['width']*x,y=rail['y']+20,id=31)]))
 touch('Start',.6)
 for i in range(59,0,-2):touch('Move',i/100)
 touch('End',0);log('drag',number());assert number()<7
 fx('undo');assert number()==37
 assert js('!input.fire&&!heldPointers.size')
 fx('done');edit('hand');edit('size');close()
 expect=saved()['settings']['layout7']
 log('saved',expect)
 assert expect['landscape']['alpha']==.63 and expect['landscape']['overrides']=={'use':1}
 tap('layout');edit('alpha');fx('reset');assert group()==[10]*6
 fx('undo');assert group()==[37,0,37,37,37,37];t.keyboard.press('Escape')
 t.wait_for_selector('#layout7',state='hidden')
 assert js("document.activeElement.dataset.do==='layout'")
 tap('layout');edit('reset');edit('cancel');assert saved()['settings']['layout7']==expect
 tap('layout');edit('alpha');value(59)
 t.set_viewport_size(dict(width=320,height=568));t.wait_for_function("$('#layout7 output').textContent.includes('竖屏')")
 edit('alpha');assert number()==10;value(1);shot('portrait');fx('done');close()
 both=saved()['settings']['layout7'];log('rotated',both)
 assert both['landscape']==expect['landscape'] and both['portrait']['alpha']==.99
 tap('layout');edit('alpha');value(60);fx('done')
 js("""()=>{window.write7=Storage.prototype.setItem;Storage.prototype.setItem=function(){throw new DOMException('QuotaExceededError')}}""")
 edit('save');t.wait_for_function("$('#layout7 output').textContent.includes('未保存')")
 log('quota',t.inner_text('#layout7 output'))
 assert saved()['settings']['layout7']==both and js('pref.layout7')==both
 js('Storage.prototype.setItem=write7;true')
 close();both=saved()['settings']['layout7'];assert both['portrait']['alpha']==.4
 tap('layout');edit('alpha');value(37);fx('done')
 lock=t.context.new_page();lock.goto(t.url)
 lock.evaluate("""()=>new Promise(done=>navigator.locks.request('skybreak.manifest.1',()=>{done(true);return new Promise(r=>window.unlock7=r)}))""")
 edit('save');t.wait_for_function("$('#layout7 output').textContent.includes('占用')")
 log('contention',t.inner_text('#layout7 output'));assert saved()['settings']['layout7']==both
 lock.evaluate('unlock7()');lock.close()
 edit('cancel')
 tap('back');t.reload();t.tap('#enterGame');t.wait_for_selector('#introGate',state='detached')
 js('manifest.refresh()')
 log('reloaded',js('pref.layout7'));assert js('pref.layout7')==both
 log('assetsEqual',assets()==prior);assert report['assetsEqual']
 log('legacy',js("""()=>[.9,.7,.45,1,.4,null,NaN,Infinity,'bad',-5,7].map(alpha=>{
   pref.layout7={portrait:{alpha,overrides:{bad:1,use:1,fire:Infinity,aim:-1,skill:'1'}}};
   const v=touchPlan.read('portrait');return [Math.round(100-v.alpha*100),v.overrides]
 })"""))
 assert [x[0] for x in report['legacy']]==[10,30,55,0,60,10,10,10,10,60,0] and all(x[1]=={'use':1} for x in report['legacy'])
 log('pass',True)
