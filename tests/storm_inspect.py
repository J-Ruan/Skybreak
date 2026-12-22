"""Extra uncut route. Settings via visible controls. No direct clip or gun changes."""
from pathlib import Path
src=Path('tests/storm_film.py').read_text()
program=src[:src.index(" record('01')")]+"""
 record('01')
 def pose(code):
  k='#pose [data-base='+code+']'
  if t.locator(k+':visible').count():tap(k)
  else:act('extras');tap('#modal [data-base='+code+']')
 def look(key):
  t.wait_for_timeout(950)
  record(key)
  data['views'][key].update(js('''()=>({reduced:pref.reduced,mute:pref.mute,
    person:lobby.view?.actor?.rotation.y,version:manifest.data.rev,
    clips:s.lab?.cfg,id:s.lab?.id,shots:s.lab?.shots})'''))
 slide(.29*w,.45*h,144,26);look('drag')
 pose('portrait');look('head');pose('reset')
 pose('motion');look('quiet')
 assert js('pref.reduced')
 nav('shop');look('merchant');stock('close')
 pose('motion');look('restoreMotion')
 assert js('!pref.reduced')
 nav('shop');look('active');stock('close')
 act('sound');look('mute');act('sound')
 assert js('!pref.mute')
 data['fittings']=[]
 for i in [0,4,10]:
  tap('#rackLaunch');t.wait_for_function("!document.querySelector('#equip').disabled")
  tap('#inventory [data-id="'+str(i)+'"]')
  r=t.locator('#bay').bounding_box()
  slide(r['x']+.34*r['width'],r['y']+.47*r['height'],r['width']*.39,24)
  tap('#closer');record('spin'+str(i))
  tap('#resetBay');tap('#forge')
  el='#inventory [data-mod]:not([disabled]):not([data-mod=""])'
  mod=t.locator(el).first.get_attribute('data-mod')
  tap(el);record('fitted'+str(i))
  data['fittings'].append([i,mod,t.inner_text('#specs')])
  tap('#specs [data-trial]')
  t.wait_for_function("state==='play'&&s.mode==='range'")
  t.keyboard.down('j');t.wait_for_function("s.lab.shots>0");t.wait_for_timeout(500);t.keyboard.up('j')
  look('shoot'+str(i))
  v=data['views']['shoot'+str(i)]
  assert v['id']==i and mod in v['clips'].values() and v['shots']>=1
  t.keyboard.press('p');act('menu')
  t.wait_for_function("state==='menu'&&!modal.open&&front.classList.contains('live')")
  if js("document.querySelector('#rack').open"):tap('#rackBack')
 look('09')
 assert js("manifest.data.coins===10000&&!manifest.data.active&&!manifest.data.flight")
"""+src[src.index(" data['inputs']="):]
exec(compile(program,'tests/storm_film.py (inspect and drill)','exec'))
