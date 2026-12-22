"""A changed archive ID is not proof that the new attachment was presented.
Wait for the actual FBO blit / direct draw and two compositor ticks."""
from pathlib import Path
init=Path('tests/storm_slice.py').read_text().split("  snap('01')")[0]
exec(init+"""
  info['proof']=[]
  hit('#navigation [data-base=archive]')
  hit('nav [data-do="d7:tab:1"]')
  for n in range(1,7):
   k='[data-do="d7:chapter:'+str(n)+'"]'
   start=js('performance.now()')
   hit(k)
   t.wait_for_function("n=>harborRooms.active==='casefile/'+n",arg=n)
   built=js('performance.now()')
   wait("document.body.dataset.station==='casefile'")
   js('new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))')
   row=js('''()=>{
    let names=[],mesh=0;
    harborRooms.scene.traverse(o=>{if(o.isMesh)mesh++;if(o.name)names.push(o.name)});
    return {stamp:performance.now(),id:harborRooms.active,shown:document.body.dataset.station,
            text:modal.innerText,mesh,names,scene:harborRooms.scene.uuid}
   }''')
   row.update(begin=start,assembled=built)
   info['proof'].append(row)
   assert row['shown']=='casefile' and row['id']=='casefile/'+str(n) and row['mesh']>1
   snap('chapter-'+str(n))
  assert len(set(r['scene'] for r in info['proof']))==6
  hit('[data-do="d7:close"]')
  wait("!modal.open&&!harborRooms.active&&!document.body.dataset.station")
  assert js('!manifest.data.active&&manifest.data.coins===10000')
  assert not info['errors']
 finally:
  info['events']=js('window.routeLog')
  (out/'checks.json').write_text(json.dumps(info,ensure_ascii=False,indent=1))
  b.close()
""")
