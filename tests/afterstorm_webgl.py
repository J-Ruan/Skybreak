"""Remove WebGL2 exactly as in feedback_edges, then cover all of the rooms.
Also check the real fallback for WebGL1 without standard derivatives."""
import hashlib,json,sys
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright
out=Path(sys.argv[1]);out.mkdir(parents=True)
source=Path(sys.argv[2]) if len(sys.argv)>2 else Path('dist/Skybreak.html')
html=source.read_bytes()
for rescue in [True,False]:
 d={'sha':hashlib.sha256(html).hexdigest(),'steps':[],'errors':[]}
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path=which('chromium'))
  t=b.new_page(viewport={'width':960,'height':540},offline=True)
  t.route('https://storm.test/',lambda r:r.fulfill(body=html,content_type='text/html;charset=utf-8'))
  t.add_init_script("""const get1=HTMLCanvasElement.prototype.getContext;
   HTMLCanvasElement.prototype.getContext=function(k,...args){return k==='webgl2'?null:get1.call(this,k,...args)};""")
  if rescue:
   t.add_init_script("""const ext=WebGLRenderingContext.prototype.getExtension;
   WebGLRenderingContext.prototype.getExtension=function(k){return k.toLowerCase()==='oes_standard_derivatives'?null:ext.call(this,k)}""")
  t.on('pageerror',lambda e:d['errors'].append(e.stack))
  t.on('console',lambda e:d['errors'].append(e.text[:1400]) if e.type=='error' else None)
  t.set_default_timeout(45000)
  def hit(k):t.locator(k+':visible').first.click()
  wait=t.wait_for_function;js=t.evaluate
  def read(key,condition='true'):
   wait(condition)
   t.screenshot(path=out/(key+'.jpg'),quality=92)
   row=js("""()=>({mode:state,panel,station:document.body.dataset.station,op:manifest.data.operator,
     wallet:manifest.data.coins,version:display?.getContext().getParameter(display.getContext().VERSION),
     gl:display?.getContext().getError(),programs:display?.info.programs.length})""")
   row['key']=key;d['steps'].append(row)
   print(key,row,flush=True)
   assert row['wallet']==10000 and not row.get('gl') and not d['errors'],d['errors'][:1]
   if not rescue:assert row['version'].startswith('WebGL 1.')
  try:
   t.goto('https://storm.test/');hit('#enterGame')
   if rescue:
    wait("!!document.querySelector('#dock [data-base=retry3d]')")
    hit('#storageLink')
    read('rescue','modal.open');continue
   read('base','front.classList.contains("live")&&lobby.view?.actor')
   hit('#navigation [data-base=roles]');hit('#recruit [data-base=role3]')
   read('crew','manifest.data.operator===3')
   hit('#recruit [data-base=base]');hit('#rackLaunch')
   read('armory',"$('#rack').open&&!$('#equip').disabled");hit('#rackBack')
   for k,station in [('store','case'),('shop','shop')]:
    hit('#navigation [data-base='+k+']')
    read(k,"document.body.dataset.station==='"+station+"'");hit('[data-stock=close]')
   hit('#navigation [data-base=archive]');hit('nav [data-do="d7:tab:1"]')
   read('files',"document.body.dataset.station==='casefile'");hit('[data-do="d7:close"]')
   if js("menuMode!=='raid'"):hit('[data-do=mode-raid]')
   hit('#start');read('port',"document.body.dataset.station==='port'");hit('[data-do=back]')
   wait("!modal.open")
   hit('[data-do=warmup]');wait("state==='play'&&!!s.lab")
   t.keyboard.down('j');wait("s.lab.shots>0");t.keyboard.up('j');read('range')
   t.keyboard.press('p');hit('#content [data-do=menu]');read('returned',"state==='menu'&&!modal.open")
  finally:
   b.close()
   (out/('backup.json' if rescue else 'views.json')).write_text(json.dumps(d,indent=1,ensure_ascii=False))
