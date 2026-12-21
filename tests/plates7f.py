"""Capture composed controls on actual backgrounds. Keep the measured samples and coordinates."""
from pathlib import Path
import hashlib,sys,json
from PIL import Image
from rig8 import rig,root
game=Path(sys.argv[2]) if len(sys.argv)>2 else root/'Skybreak.html'
out=Path(sys.argv[1]);out.mkdir(parents=True)
data=dict(html=hashlib.sha256(game.read_bytes()).hexdigest(),rows=[],checks=[])
def save():(out/'plates.json').write_text(json.dumps(data,ensure_ascii=False))
def lum(rgb):
 def ch(x):return x/3294.6 if x<=10 else ((x/255+.055)/1.055)**2.4
 return sum(a*ch(b) for a,b in zip((.2126,.7152,.0722),rgb))
def pixel(im,x,y):
 c=list(im.getpixel((x,y)))[:3];return (x,y,c,lum(c))
def contrast(im,r):
 # The first opaque white core nearest the center, and its immediate painted
 # outline. Keep the weakest of four independent quadrants with such a core.
 x,y,w,h=r
 samples=[]
 for sx in [-1,1]:
  for sy in [-1,1]:
   cores=[]
   for i in range(0,int(w*.36)):
    for j in range(0,int(h*.33)):
     p=pixel(im,int(x+w/2)+i*sx,int(y+h/2)+j*sy)
     if min(p[2])>=235:
      # Locate the edge of the opaque ink, even for thick symbols.
      if any(min(pixel(im,p[0]+dx,p[1]+dy)[2])<215 for dx,dy in ((1,0),(0,1),(-1,0),(0,-1))):
       cores.append((i*i+j*j,p))
   if not cores:continue
   _,a=min(cores)
   near=[pixel(im,a[0]+i,a[1]+j)for i in range(-2,3) for j in range(-2,3) if i*i+j*j<=5]
   b=min(near,key=lambda q:q[-1])
   samples.append(((a[3]+.05)/(b[3]+.05),a,b))
 if not samples:return None
 return min(samples)
with rig((844,390),True,game) as (t,js,_):
 js(Path('tests/pilot5.js').read_text())
 for scene,sky in [('day',0),('interior',6),('rain',8)]:
  js("""([scene,sky])=>{document.body.classList.add('touch');
   fresh5('raid',{id:4,contract:0,seed:41,weather:sky,load:[],cfg:{},mod:false});
   advance8(40);
   if(scene==='interior'){p.pos.set(-40,0,-104);p.eye.copy(p.pos);p.eye.y+=1.72;advance8(60)}
   render(.016)
  }""",[scene,sky])
  for size in [1,1.2,1.4]:
   for turn in [-.6,.78]:
    for n in [0,37,60]:
     row=js("""([size,turn,n])=>{
      pref.captionSize=size;pref.opaque=size===1.4;p.pitch=turn;
      pref.layout7={landscape:{alpha:(100-n)/100}};touchPlan.mark();render(.016);
      const boxes={};
      for(const k of ['fire','aim','reload','use','skill','pause']){
       const el=$('#overlay [data-face='+k+']'),r=el.getBoundingClientRect();
       if(!r.width)continue;
       boxes[k]=[[r.x,r.y,r.width,r.height],getComputedStyle(el).backgroundColor,el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))]
      }
      return {size,turn,n,boxes,weather:s.climate?.id,indoor:s.climate?.indoor,rain:s.climate?.rain,night:s.climate?.night}
     }""",[size,turn,n])
     name=f'{scene}-{size}-{turn}-{n}.png'
     t.screenshot(path=out/name);im=Image.open(out/name)
     row['file']=name
     row['contrast']={k:contrast(im,v[0])for k,v in row['boxes'].items()}
     data['rows'].append(row)
     save()
  js('home()');print(scene,len(data['rows']),flush=True)
 for key in ['fire','aim','reload','use','skill','pause']:
  rows=[r for r in data['rows'] if key in r['boxes']]
  assert rows and all(r['boxes'][key][2] for r in rows)
  assert len(set(str(r['boxes'][key][0])for r in rows))==1
  values=[r['contrast'][key][0] for r in rows if r['contrast'][key]]
  floor=4.5 if key in ['use','skill'] else 3
  data['checks'].append([key,len(values),len(rows),min(values,default=0),floor])
print(data['checks'])
save()
assert all(n==total and score>=floor for key,n,total,score,floor in data['checks'])
