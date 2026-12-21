"""Cancelled range changes, offline UI export and import in disposable browser profile."""
import hashlib,json,sys,tempfile
from pathlib import Path
from rig8 import rig,root
out=Path(sys.argv[1]);out.mkdir(parents=True)
game=Path(sys.argv[2]) if len(sys.argv)>2 else root/'Skybreak.html'
data=dict(html=hashlib.sha256(game.read_bytes()).hexdigest())
def add(k,v):
 data[k]=v
 (out/'archive.json').write_text(json.dumps(data,ensure_ascii=False,indent=1))
 print(k,str(v)[:160],flush=True)
with rig((844,390),True,game) as (t,js,_), tempfile.TemporaryDirectory() as tmp:
 t.set_default_timeout(18000)
 c=t.context.new_cdp_session(t)
 def act(k):t.tap('[data-do='+k+']')
 def stock(k):t.tap('[data-stock='+k+']')
 def edit(k):t.tap('[data-edit='+k+']')
 def save():
  t.tap('[data-fade=done]');edit('save');t.wait_for_selector('#layout7',state='hidden')
 def read():return js("JSON.parse(localStorage.getItem(manifest.key))")
 def val():return int(t.input_value('.fadeRail input'))
 def check(n):t.wait_for_function("n=>+$('.fadeRail input').value===n",arg=n)
 def assetHash(profile):
  return hashlib.sha256(json.dumps({k:profile.get(k) for k in ['operator','kit','stock','insured','coins','book','inbox','workshop']},ensure_ascii=False,sort_keys=True).encode()).hexdigest()
 act('settings');act('layout');edit('alpha');initial=read();add('assets',assetHash(initial))
 rail=t.locator('.fadeRail input').bounding_box()
 def finger(stage,f=None):
  c.send('Input.dispatchTouchEvent',dict(type='touch'+stage,touchPoints=[] if f is None else [dict(x=rail['x']+rail['width']*f,y=rail['y']+rail['height']/2,id=31)]))
 for mode in ('cancel','blur','rotate'):
  check(10);finger('Start',.25);finger('Move',.85)
  t.wait_for_function("Number($('.fadeRail input').value)>35")
  add(mode+'-drag',val())
  if mode=='blur':js("$('.fadeRail input').blur()")
  if mode=='rotate':
   t.set_viewport_size(dict(width=390,height=844));t.wait_for_function("$('#layout7 output').textContent.includes('竖屏')")
  finger('Cancel')
  if mode=='rotate':edit('alpha')
  check(10);add(mode+'-restored',val())
  assert read()==initial and js("!input.fire&&!heldPointers.size")
 t.locator('.fadeRail input').press('End');save()
 t.set_viewport_size(dict(width=844,height=390));t.wait_for_timeout(240)
 act('layout');edit('alpha')
 t.select_option('.fadePanel select','use');t.locator('.fadeRail input').press('Home')
 t.select_option('.fadePanel select','fire');t.locator('.fadeRail input').press('End')
 save();act('back')
 expected=read();add('directions',expected['settings']['layout7'])
 assert data['directions']['portrait']['alpha']==.4 and data['directions']['landscape']['overrides']=={'fire':.4,'use':1}
 t.tap('[data-base=store]');stock('journal')
 with t.expect_download() as download:stock('download')
 path=Path(tmp)/'archive.json';download.value.save_as(path)
 add('download',hashlib.sha256(path.read_bytes()).hexdigest())
 assert json.loads(path.read_bytes())['settings']['layout7']==data['directions']
 t.keyboard.press('Escape');stock('close')
 act('settings');act('layout');edit('reset');edit('save')
 t.wait_for_selector('#layout7',state='hidden');act('back')
 t.tap('[data-base=store]');stock('journal');before=read()
 assert before['settings'].get('layout7')!=data['directions']
 t.set_input_files('#importFile',dict(name='truncated.json',mimeType='application/json',buffer=path.read_bytes()[:80]))
 t.wait_for_function("$('#fileError').textContent.includes('未导入')")
 add('truncated',t.inner_text('#fileError'));assert read()==before
 for cancel in (True,False):
  t.set_input_files('#importFile',str(path));stock('confirm')
  t.wait_for_selector('[data-stock=replace]')
  if cancel:
   stock('cancel');assert read()==before;add('cancelImport',True);stock('journal')
  else:
   stock('replace');t.wait_for_selector('[data-stock=replace]',state='hidden')
 t.reload();t.tap('#enterGame');t.wait_for_selector('#introGate',state='detached')
 js('manifest.refresh()')
 add('restored',js('pref.layout7'));add('importedAssets',assetHash(read()))
 assert data['directions']==data['restored'] and data['assets']==data['importedAssets']
