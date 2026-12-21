"""Measure both interaction routes and conditional command aliases on the actual game overlay."""
from pathlib import Path
import json,sys,hashlib
from rig8 import rig
out=Path(sys.argv[1]);out.mkdir(parents=True)
game=Path(sys.argv[2]);data={'html':hashlib.sha256(game.read_bytes()).hexdigest(),'rows':[]}
with rig((844,390),True,game)as (t,js,_):
 js(Path('tests/pilot5.js').read_text())
 for mode in ['raid','defuse','royale']:
  js("""mode=>{document.body.classList.add('touch');
    fresh5(mode,{seed:41,n:mode==='royale'?32:10,id:4,contract:0,cfg:{},load:[],mod:false});
    advance8(20);
    if(mode==='royale'){s.match.me.air=0;s.match.me.actor.hidden=false;p.ground=true}
    render(.016)
  }""",mode)
  for w,h in [(320,568),(568,320),(844,390)]:
   t.set_viewport_size(dict(width=w,height=h));js("resize()")
   for hand in ('left','right'):
    runs=[]
    for fade in [0,1,10,37,55,59,60]:
     result=js("""([hand,n])=>{
      const alpha=(100-n)/100;
      pref.layout7={[innerWidth<innerHeight?'portrait':'landscape']:{hand,alpha:.45,overrides:{use:alpha}}};
      touchPlan.mark();drawHUD();portUI.draw();
      return Array.from($$('#overlay [data-face=use],#overlay [data-face=pause]'),e=>{
       const {x,y,width:w,height:h}=e.getBoundingClientRect(),style=getComputedStyle(e),face=e.dataset.face;
       return {face,alias:e.dataset.touch||e.dataset.key||e.dataset.do,rect:[x,y,w,h],color:style.backgroundColor,
         alpha:+style.getPropertyValue('--opacity'),hit:e.contains(document.elementFromPoint(x+w/2,y+h/2))}
      })
     }""",[hand,fade])
     runs.append(dict(n=fade,keys=result))
    data['rows'].append(dict(view=[w,h],mode=mode,hand=hand,runs=runs))
    (out/'aliases.json').write_text(json.dumps(data,ensure_ascii=False))
  js("home()")
for row in data['rows']:
 geometry=[]
 for run in row['runs']:
  visible=[k for k in run['keys'] if k['rect'][2]>0]
  assert sorted(k['face']for k in visible)==['pause','use'],row
  assert all(k['hit']and min(k['rect'][2:])>=44 for k in visible)
  use=next(k for k in visible if k['face']=='use')
  assert use['alias']==('use'if row['mode']=='raid'else 'KeyF')
  assert all(k['alpha']==(.45 if k['face']=='pause'else (100-run['n'])/100)for k in run['keys'])
  geometry.append([k['rect']for k in visible])
 assert all(g==geometry[0] for g in geometry)
print(len(data['rows']),'groups x 7 alpha, fixed and context keys')
