"""Measure from the live navigation, retain the camera used by ray picking.
Standalone candidate for comparing camera placement before another freeze."""
from pathlib import Path
import difflib,sys,hashlib
d=Path(sys.argv[1])
d.mkdir(parents=True)
file=Path('dist/Skybreak.html')
outpath=Path(sys.argv[2])
source=Path('src/hangar.js')
a=source.read_text()
head='  function paint(t,yaw,zoom,inspect,depart){'
tail='    if(scale>1||offset||portrait)cam.setViewOffset(W,H,W*offset,portrait&&!front.classList.contains(\'gallery\')?H*(.039+focus*.17):0,W,H);'
insert="""  // The briefing chip and range action sometimes span the operator's
  // helmet in a shallow landscape. Fit the portrait under the real controls,
  // including a safe inset. Keep the camera fixed while the crew breathes.
  let edgeW=0,edgeH=0,edge=0;
  function headroom(portrait){
    if(edgeW===W&&edgeH===H)return edge;
    edgeW=W;edgeH=H;edge=0;
    const x=(portrait?.5:.317)*W;
    for(const selector of ['#dock .signal7','#dispatch header button','#creative']){
      const r=$(selector)?.getBoundingClientRect();
      if(r?.width&&r.top<H*.43&&x+.105*H>r.left&&x-.105*H<r.right)
        edge=max(edge,r.bottom+max(7,H*.014))
    }
    return edge
  }
"""
frame="""    let up=portrait&&!front.classList.contains('gallery')?H*(.039+focus*.17):0;
    if(!front.classList.contains('gallery')&&full>0){
      const edge=headroom(portrait);
      const top=point.set(0,2.09,.105).project(cam).y*.5;
      const base=point.set(0,0,.125).project(cam).y*.5;
      const room=(H*.936-edge)/H;
      if(!portrait&&edge>0&&room>0)cam.zoom=min(cam.zoom,room/(top-base));
      const dy=H*(.5-top*cam.zoom)-edge;
      up=mix(up,min(up,dy),full)
    }else edgeW=0;
    if(cam.zoom!==1||offset||portrait||up)cam.setViewOffset(W,H,W*offset,up,W,H);"""
doc=file.read_text()
for old,new in [(head,insert+head),(tail,frame)]:
 assert a.count(old)==doc.count(old)==1
 doc=doc.replace(old,new)
before=a
a=a.replace(head,insert+head).replace(tail,frame)
(d/'camera.patch').write_text(''.join(difflib.unified_diff(before.splitlines(True),a.splitlines(True),'a/src/hangar.js','b/src/hangar.js')))
with outpath.open('x') as f:f.write(doc)
print(hashlib.sha256(outpath.read_bytes()).hexdigest())
src=Path('tests/storm_slice.py').read_text().split("  snap('01')")[0]
sys.argv[1:]=[str(d/'views'),str(outpath),'568x320']
exec(src+"""
  for w,h in [(568,320),(320,568),(844,390),(1280,720),(390,844),(320,512),(740,360)]:
   t.set_viewport_size(dict(width=w,height=h))
   wait('()=>W===innerWidth&&H===innerHeight')
   t.wait_for_timeout(1500)
   key=str(w)+'x'+str(h);snap(key)
   row=js('''()=>{const {actor,cam}=lobby.view;
     const h=actor.userData.head.getWorldPosition(new THREE.Vector3()).project(cam);
     const x=(h.x+1)*W*.5,y=(1-h.y)*H*.5;
     return {x,y,buttons:[...front.querySelectorAll('button')].filter(el=>{
       let r=el.getBoundingClientRect();return r.width&&x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom
     }).map(el=>el.innerText)}}''')
   print(key,row,flush=True);info['frames'][key]['head']=row
  assert not any(r['head']['buttons'] for r in info['frames'].values())
 finally:
  (out/'flight.json').write_text(json.dumps(info,ensure_ascii=False,indent=1))
  b.close()
""")
