"""Enter the skill range eight times on a disposable profile via on-screen controls.
No state injection. U may open a placement preview or require a valid target.
"""
from pathlib import Path
init=Path('tests/storm_slice.py').read_text().split("  snap('01')")[0]
exec(init+'''
  info['drills']=[]
  for i in range(8):
   hit('#navigation [data-base=roles]')
   hit('#recruit [data-base=role'+str(i)+']')
   t.wait_for_function("i=>manifest.data.operator===i&&$('#identity h2').textContent===operators[i][0]",arg=i)
   name=js("$('#identity').innerText")
   for cmd in ['portrait','turn','inspect','reset']:
    key='#pose [data-base='+cmd+']'
    if not t.locator(key+':visible').count():
     hit('[data-do=extras]');key='#modal [data-base='+cmd+']'
    hit(key)
    t.wait_for_timeout(320)
   hit('#identity [data-base=drill]')
   wait("state==='play'&&s.lab?.training")
   t.keyboard.down('j');wait("s.lab.shots>0");t.keyboard.up('j')
   t.keyboard.press('u');t.wait_for_timeout(500)
   d=js("({id:s.skill.id,used:s.skill.used,preview:s.skill.preview,shots:s.lab.shots,training:s.lab.training,registered:!!s.registered,op:manifest.data.operator,coins:manifest.data.coins,live:!!manifest.data.active})")
   d['label']=name;info['drills'].append(d)
   assert d['op']==d['id']==i and d['coins']==10000 and not d['registered'] and not d['live'],d
   snap('practice-'+str(i))
   t.keyboard.press('p')
   hit('#content [data-do=menu]')
   wait("!modal.open&&state==='menu'&&front.classList.contains('live')")
  assert js("manifest.data.coins===10000&&!manifest.data.flight&&!manifest.data.active&&!manifest.data.stock.length")
 finally:
  info['events']=js('window.routeLog')
  (out/'actions.json').write_text(json.dumps(info,ensure_ascii=False,indent=1))
  b.close()
''')
