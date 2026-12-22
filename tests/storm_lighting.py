"""Isolated visual investigation. Project the rotor without writing to the live scene."""
from pathlib import Path
init=Path('tests/storm_slice.py').read_text().split("  snap('01')")[0]
exec(init+"""
  t.set_default_timeout(30000)
  info['clearance']={}
  def check(name):
   t.wait_for_timeout(1700)
   snap(name)
   row=js('''()=>{
     const {bay,actor,cam}=lobby.view,rotor=bay.children.find(o=>o.name.endsWith('rotor'));
     const pivot=actor.userData.head.getWorldPosition(new THREE.Vector3()).project(cam);
     const x=(pivot.x+1)*.5*W,y=(1-pivot.y)*.5*H;
     const p=rotor.geometry.attributes.position;
     const pos=new THREE.Vector3(),angle=rotor.rotation.clone(),q=new THREE.Quaternion();
     let lower=0,under=0;
     const radius=(front.classList.contains('gallery')?.169:.065)*H;
     for(let step=0;step<360;step++){
       angle.y=step*Math.PI/180;q.setFromEuler(angle);
       for(let j=0;j<p.count;j++){
         pos.fromBufferAttribute(p,j).applyQuaternion(q).add(rotor.position).project(cam);
         const xx=(pos.x+1)*.5*W,yy=(1-pos.y)*.5*H;
         if(Math.abs(xx-x)<radius){
           lower=Math.max(lower,yy);
           if(yy>=y-radius&&yy<=y+radius)under++
         }
       }
     }
     const overlap=[...front.querySelectorAll('button')].filter(el=>{
       const r=el.getBoundingClientRect();
       return r.width&&x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom
     }).map(el=>el.innerText)
     return {W,H,x,y,radius,lower,under,overlap}
   }''')
   info['clearance'][name]=row;print(name,row,flush=True)
  check('home')
  hit('#navigation [data-base=roles]');wait("front.classList.contains('gallery')")
  check('roles')
  hit('#recruit [data-base=base]')
  for w,h in [(568,320),(320,568),(844,390),(1280,720)]:
   t.set_viewport_size(dict(width=w,height=h))
   wait('()=>W===innerWidth&&H===innerHeight')
   check(str(w)+'x'+str(h))
  hit('#rackLaunch')
  wait("document.querySelector('#rack[open] #inventory [data-id]')&&!document.querySelector('#equip').disabled")
  for i in [0,4,10]:
   hit('#inventory [data-id="'+str(i)+'"]')
   t.wait_for_timeout(540);snap('slot-'+str(i))
  hit('#rackBack');wait("!document.querySelector('#rack').open")
  hit('#start');hit('[data-do=practice]');hit('.scenario summary')
  for k in [7,0]:
   t.select_option('#weather8',str(k))
   wait("harborRooms.active==='port/'+climate.names["+str(k)+"]")
   t.wait_for_timeout(1050)
   snap('sea-'+str(k))
  assert not info['errors'] and all(not d['overlap'] for d in info['clearance'].values())
  assert all(not d['under'] for d in info['clearance'].values())
 finally:
  info['events']=js('window.routeLog')
  (out/'checks.json').write_text(json.dumps(info,ensure_ascii=False,indent=1))
  b.close()
""")
