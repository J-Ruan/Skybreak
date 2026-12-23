"""Five unresolved training activations. Target the live dummy before shooting.
Do not change the game, its clock or the player position. Use the native U twice
for placement. Check consumed charges and visible effects before returning.
"""
from pathlib import Path
init=Path('tests/storm_slice.py').read_text().split("  snap('01')")[0]
exec(init+'''
  info['drills']=[]
  def read():
   return js("""()=>{const a=s.skill;return {id:a.id,op:manifest.data.operator,started:s.time,
       used:a.used,preview:a.preview,left:a.left,reason:a.reason,mark:a.mark?.toArray(),
       distance:a.distance,targets:enemies.map(e=>[e.hp,e.hidden,e.pos.toArray()]),
       hp:p.hp,box:a.box?.hp,life:a.life,model:a.unit?.parent===scene,
       ammo:a.ammo,training:s.lab.training,shots:s.lab.shots,
       event:a.log.slice(),coins:manifest.data.coins,live:!!manifest.data.active,registered:!!s.registered}}""")
  for i in [7,2,3,4,6]:
   hit('#navigation [data-base=roles]')
   hit('#recruit [data-base=role'+str(i)+']')
   wait("manifest.data.operator==="+str(i))
   hit('#identity [data-base=drill]')
   wait("state==='play'&&s.lab?.training&&p.ground")
   d={'before':read()};info['drills'].append(d)
   t.keyboard.press('u')
   d['first']=read()
   if i!=7:
    assert d['first']['preview'] and not d['first']['used'],d
    t.keyboard.press('u')
   r=d['result']=read()
   print(i,r,flush=True)
   assert r['op']==i==r['id'] and r['used']==1 and not r['preview'] and r['life']>0,d
   assert r['left']==d['before']['left']-1 and not r['shots'] and r['coins']==10000 and not r['registered'] and not r['live']
   if i==7:assert r['distance']>0 and r['mark'] in [z[2] for z in r['targets']]
   else:assert r['model']
   if i==3:assert r['box']==240
   if i==6:assert r['ammo']>0
   snap('used-'+str(i))
   t.keyboard.press('p')
   hit('#content [data-do=menu]')
   wait("!modal.open&&state==='menu'&&front.classList.contains('live')")
   assert js("manifest.data.coins===10000&&!manifest.data.flight&&!manifest.data.active&&!manifest.data.stock.length")
 finally:
  info['events']=js('window.routeLog')
  (out/'actions.json').write_text(json.dumps(info,ensure_ascii=False,indent=1))
  b.close()
''')
