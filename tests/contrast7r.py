"""Read unedited PNG frames. Record exact foreground, background and accent
coordinates in CSS pixels at DPR 1. Compare glyph cores, not antialiased edges."""
from rig8 import rig,root
from PIL import Image
import sys,hashlib,json,statistics
from pathlib import Path
sys.path.insert(0,'docs/handoff/beta-7-revision')
from probe import TEXT
out=Path(sys.argv[1]);out.mkdir(parents=True)
source=Path(sys.argv[2]) if len(sys.argv)>2 else root/'Skybreak.html'
data=dict(html=hashlib.sha256(source.read_bytes()).hexdigest(),samples=[])
def lum(rgb):
 def lin(x):return x/3294.6 if x<=10 else ((x/255+.055)/1.055)**2.4
 r,g,b=map(lin,rgb[:3]);return .2126*r+.7152*g+.0722*b
def read(img,xa,xb,ya,yb):
 return [[x,y,list(img.getpixel((x,y)))[:3],lum(img.getpixel((x,y)))] for y in range(ya,yb) for x in range(xa,xb)]
def median(v):return sorted(v,key=lambda p:p[-1])[len(v)//2]
def closest(v,goal):return min(v,key=lambda p:sum(abs(x-y) for x,y in zip(p[2],goal)))
def ratio(a,b):return round((a[-1]+.05)/(b[-1]+.05),3)
with rig((844,390),True,source) as (t,js,_):
 js(Path('tests/fixtures4.js').read_text());t.tap('[data-do=settings]');t.tap('[data-do=back]')
 js("""()=>{
  const m=boot4(43);Sound.set(0,0,0);Sound.stopRadio();signal4(m,0,4.95);m.step(.01);
  window.plates=[];
  const paint=ctx.fillRect;ctx.fillRect=function(x,y,w,h){
   if(['#06141ef2','#06141e','#ffa54b','rgba(6, 20, 30, 0.949)'].includes(this.fillStyle)||this.fillStyle.startsWith('rgba(6, 20, 30,')){
    const m=this.getTransform();plates.push([this.fillStyle,m.a*x+m.e,m.d*y+m.f,m.a*w,m.d*h])
   }
   return paint.apply(this,arguments)
  }
 }""")
 for size in [1,1.2,1.4]:
  for opaque in [False,True]:
   for angle in [-1,-.48,.05,.6,1.1]:
    sizeId=f'{size}-{int(opaque)}-{angle}'
    js("""([size,opaque,angle])=>{plates=[];pref.captionSize=size;pref.opaque=opaque;p.pitch=angle;render(.016)}""",[size,opaque,angle])
    name=sizeId+'.png';t.screenshot(path=out/name)
    txt=next(v for v in js(TEXT) if '最后五秒' in v['text'])
    q=js('plates.slice(-2)')
    _,x,y,w,h=q[0];assert w>50 and h>10,q
    img=Image.open(out/name)
    l,u,r,d=map(round,txt['bounds'])
    fg=closest(read(img,l,r,u,d),[255,223,174])
    icon=closest(read(img,round(x),round(x)+3,round(y)+3,round(y+h)-3),[255,165,75])
    bg=max(read(img,round(x)+4,round(x+w)-2,round(y)+1,round(y)+3)+read(img,round(x)+4,round(x+w)-2,round(y+h)-3,round(y+h)-1),key=lambda v:v[-1])
    sky=median(read(img,round(x),round(x+w),round(y)-6,round(y)-1))
    data['samples'].append(dict(name=name,angle=angle,size=size,opaque=opaque,rect=q,line=txt,
     fg=fg,bg=bg,icon=icon,adjacent=sky,textRatio=ratio(fg,bg),accentRatio=ratio(icon,bg)))
    (out/'pixels.json').write_text(json.dumps(data,ensure_ascii=False))
print('min',*[min(r[k] for r in data['samples']) for k in ['textRatio','accentRatio']])
assert all(r['textRatio']>=4.5 and r['accentRatio']>=3 and not r['line']['hits'] for r in data['samples'])
