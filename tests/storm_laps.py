"""Extend the native 60 rounds in experience_return.py with the other rooms.
Keep original guide / workshop / stock / input / assets assertions unchanged.
No second copy of that run is required.
"""
from pathlib import Path
import sys
original=Path('tests/experience_return.py').read_text()
def substitute(x,y):
 global original
 assert original.count(x)==1,x
 original=original.replace(x,y)
substitute(" js('window.released=[]')",""" js('window.released=[];window.roomRefs=[]')
 data['states']=[]
 browser=b.new_browser_cdp_session()
 def rss():
  result=[]
  for proc in browser.send('SystemInfo.getProcessInfo')['processInfo']:
   try:
    q=Path('/proc/'+str(proc['id'])+'/status').read_text()
    result.append([proc['type'],int(q.split('VmRSS:')[1].split()[0])])
   except (OSError,IndexError):pass
  return result
 def visit(k,button,condition):
  start=js('performance.now()');t.locator(button+':visible').first.tap()
  t.wait_for_function(condition)
  record=js('''()=>{if(harborRooms.scene)roomRefs.push(new WeakRef(harborRooms.scene));return {
    time:performance.now(),memory:display.info.memory,programs:display.info.programs.length,
    room:harborRooms.active,gl:display.getContext().getError(),panel,role:manifest.data.operator,
    body:document.body.dataset.station,gun:primaryGun(),dims:[W,H],voice:Sound.stats(),
    p:display.info.render.calls,t:display.info.render.triangles}}''')
  record.update(which=k,round=i+1,elapsed=record['time']-start)
  data['states'].append(record);assert not record['gl']
 def exitroom(button):
  t.locator(button+':visible').first.tap()
  t.wait_for_function("state==='menu'&&!panel&&!modal.open&&!harborRooms.active&&!document.body.dataset.station")
""")
substitute("  tap('mode-'+", """  visit('roles','#navigation [data-base=roles]',"front.classList.contains('gallery')")
  t.tap('#recruit [data-base=base]')
  visit('armory','#rackLaunch',"document.querySelector('#rack').open&&!document.querySelector('#equip').disabled")
  t.tap('#rackBack')
  t.wait_for_function("!document.querySelector('#rack').open")
  visit('market','#navigation [data-base=shop]',"document.body.dataset.station==='shop'")
  exitroom('[data-stock=close]')
  t.tap('#navigation [data-base=archive]')
  visit('files','nav [data-do="d7:tab:1"]',"document.body.dataset.station==='casefile'")
  exitroom('[data-do="d7:close"]')
  if js("menuMode!=='raid'"):tap('mode-raid')
  visit('port','#start',"document.body.dataset.station==='port'")
  exitroom('[data-do=back]')
  tap('mode-'+""")
substitute("  t.tap('#navigation [data-base=store]');", """  visit('case','#navigation [data-base=store]',"document.body.dataset.station==='case'");""")
substitute("   r.update(memory=",'''   r.update(rss=rss(),previousScenes=js("roomRefs.filter(o=>!!o.deref()).length"),memory=''')
substitute("  data['rounds'].append(r);",'''  r.update(mixer=js('Sound.stats()'),resident=js('harborRooms.active'),pending=js('!!manifest.data.active||!!manifest.data.flight'))
  assert not r['resident'] and not r['pending'] and not any(r['mixer'].get(k) for k in ['live','queued','paths','dispatched'])
  data['rounds'].append(r);''')
if '--pilot' in sys.argv:substitute('range(60)','range(2)')
exec(compile(original,'experience_return.py with rooms','exec'))
