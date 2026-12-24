"""Build the eight original portrait rigs from CC0 MakeHuman components.
Run with Python, NumPy and ffmpeg. Only needed to change the facial sculpts.
The optional argument is a local component cache. Build.py uses the baked files.
"""
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
from urllib.request import urlopen
import sys, tempfile, json, gzip, subprocess
import numpy as np

root = Path(__file__).resolve().parents[1]/'assets/cast'
root.mkdir(exist_ok=True)
cache = Path(sys.argv[1]) if len(sys.argv)>1 else Path(tempfile.gettempdir())/'skybreak-mh08'
cache.mkdir(exist_ok=True)
mh = 'makehumancommunity/makehuman/a8bc2d54ff0ac92e78ff71431b1023eda42bf482/makehuman/data/'
parts = 'ffunch/vrm-avatar-maker/1435345c66da752e0e7a3b6cbae2c09bb1766c98/web/assets/'
# Shape mixtures, expression, individual sculpt weights and fitted components.
design=[
 ('male',(.71,.26,.03),.18,.28,.14,{'head-square':.36,'chin-width-incr':.23,'eyebrows-angle-down':.22,'nose-curve-convex':.21},'middleage_asian_male','001','short04','brownlight'),
 ('female',(.16,.73,.11),.03,.21,.13,{'head-diamond':.26,'nose-point-up':.33,'chin-prominent-incr':.24,'mouth-scale-horiz-incr':.25},'young_caucasian_female','003','ponytail01','bluegreen'),
 ('female',(.86,.14,0),0,.08,0,{'head-oval':.32,'chin-width-decr':.27,'mouth-scale-vert-incr':.14,'nose-point-up':.11},'young_asian_female','008','bob02','brown'),
 ('male',(.06,.84,.1),.46,.48,.21,{'head-square':.41,'chin-width-incr':.51,'head-fat-incr':.23,'nose-scale-horiz-incr':.34},'middleage_caucasian_male','001','short04','grey'),
 ('male',(.1,.12,.78),.18,.24,.2,{'chin-cleft-incr':.34,'head-fat-decr':.32,'mouth-scale-horiz-incr':.15},'young_african_male','001','short04','brown'),
 ('female',(.64,.36,0),.12,.31,.23,{'head-diamond':.38,'eyebrows-angle-down':.34,'nose-curve-convex':.19,'chin-prominent-incr':.23},'young_asian_female','003','short03','deepblue'),
 ('male',(.35,.55,.1),.15,.29,0,{'mouth-scale-horiz-incr':.26,'nose-point-up':.24,'head-oval':.3,'chin-cleft-incr':.28},'young_caucasian_male','001','short02','green'),
 ('male',(.51,.44,.05),.37,.43,.22,{'head-fat-decr':.5,'nose-curve-convex':.38,'chin-prominent-incr':.41},'middleage_asian_male','001','short01','brown')
]
groups=('asian','caucasian','african')
files=[mh+'3dobjs/base.obj']+[mh+'eyes/high-poly/high-poly.'+ext for ext in ('obj','mhclo')]
for sex,mix,age,stern,slit,shape,skin,brows,hair,eyes in design:
 for region in groups:
  files += [mh+'targets/macrodetails/'+region+'-'+sex+'-'+k+'.target' for k in ('young','old')]
  for side in ('left','right'):
   for k in ['eye-'+side+'-closure','eyebrows-'+side+'-down','eye-'+side+'-slit']:
    files.append(mh+'targets/expression/units/'+region+'/'+k+'.target')
 files += [mh+'targets/'+k.split('-')[0]+'/'+k+'.target' for k in shape]
 files += [parts+'textures/skin_'+skin+'.jpg',parts+'textures/eye_'+eyes+'.jpg']
 for a in (hair,'eyebrow'+brows,'eyelashes01'):
  files+=[parts+'items/'+a+'.'+ext for ext in ('json','bin.gz')]+[parts+'textures/'+a+'.webp']
def obtain(url):
 name=url.split('/')[-1]
 if 'expression/units/' in url:name=url.split('/')[-2]+'-'+name
 target=cache/name
 if not target.exists():target.write_bytes(urlopen('https://raw.githubusercontent.com/'+url,timeout=45).read())
 if url.startswith(parts+'textures/'):
  retina=name.split('.')[0] in ('eye_brownlight','eye_bluegreen','eye_deepblue')
  size='scale=768:-2' if retina else 'crop=768:2048:1280:0' if name.startswith('skin') else 'scale=512:-2' if name.startswith(('eye','short04')) else 'scale=1024:-2'
  subprocess.run(['ffmpeg','-nostdin','-y','-loglevel','error','-i',str(target),'-vf',size,'-c:v','libwebp','-quality','94' if retina else '91',str(root/(target.stem+'.webp'))],check=True)
with ThreadPoolExecutor(4) as w:list(w.map(obtain,sorted(set(files))))
def obj(name):
 v=[];uv=[];f=[];g=''
 for line in (cache / Path(name+'.obj')).read_text().splitlines():
  l=line.split()
  if not l:continue
  if l[0]=='v':v.append(list(map(float,l[1:4])))
  if l[0]=='vt':uv.append(list(map(float,l[1:3])))
  if l[0]=='g':g=l[1]
  if l[0]=='f' and (name!='base' or g=='body'):
   f.append([[int(s)-1 for s in a.split('/')[:2]] for a in l[1:]])
 return np.array(v),np.array(uv),f
base,uv,faces=obj('base')
def delta(k):
 d=np.zeros_like(base);a=np.loadtxt(cache/(k+'.target'));d[a[:,0].astype(int)]=a[:,1:4];return d
def center(v):return v[13606:13622].mean(axis=0)
def fit(v,name):
 lines=(cache / Path(name+'.mhclo')).read_text().splitlines()
 for i,l in enumerate(lines):
  if l.startswith('verts '):break
 scales=np.ones(3)
 for s in lines[:i]:
  if '_scale ' in s:
   k,a,b,n=s.split()[:4];ix='xyz'.index(k[0]);scales[ix]=abs(v[int(a),ix]-v[int(b),ix])/float(n)
 l=[]
 for s in lines[i+1:]:
  if not s.strip():continue
  if not s.strip()[0].isdigit():break
  l.append(list(map(float,s.split()[:9])))
 m=np.array(l)
 return (v[m[:,:3].astype(int)]*m[:,3:6,None]).sum(axis=1)+m[:,6:9]*scales

def gear(name,v):
 j=json.load(open(cache/(name+'.json')));data=gzip.decompress((cache / Path(name+'.bin.gz')).read_bytes())
 d={k:np.frombuffer(data,dtype=t,count=n,offset=i) for k,(i,n,t) in j['layout'].items()}
 scale=np.ones(3)
 for k,(a,b,x) in j['scale'].items():
  i='xyz'.index(k);scale[i]=abs(v[a,i]-v[b,i])/x
 p=(v[d['refs'].reshape(-1,3)]*d['weights'].reshape(-1,3,1)).sum(1)+d['offsets'].reshape(-1,3)*scale
 return p[d['source']],d['uv'].reshape(-1,2),d['indices'].reshape(-1,3)

# Keep only the fitted head, down to the collar. UV below the head island is
# reserved for the interior of the mouth and the back of the neck.
def unpack(faces,uv):
 triangles=[]
 for face in faces:
  for i in range(2,len(face)):triangles.append([face[0],face[i-1],face[i]])
 pairs,indices=np.unique(np.array(triangles).reshape(-1,2),axis=0,return_inverse=True)
 return pairs[:,0],uv[pairs[:,1]],indices.reshape(-1,3)
def occlusion(v,f):
 tri=v[f]
 samples=np.vstack([v,tri.mean(1),((tri+np.roll(tri,1,axis=1))*.5).reshape(-1,3)])
 result=np.zeros(len(v))
 for i in range(60):
  z=(i+.5)/30-1;r=np.sqrt(1-z*z);theta=2.39996323*i
  a,b=np.cos(theta),np.sin(theta)
  x,y,t=(samples@np.array([[-b,a,0],[-z*a,-z*b,r],[r*a,r*b,z]]).T).T
  ix=np.rint((x-x.min())*38).astype(int)+192*np.rint((y-y.min())*38).astype(int)
  depth=np.full(ix.max()+1,-10.)
  np.maximum.at(depth,ix,t)
  result+=depth[ix[:len(v)]]-t[:len(v)]<.022
 return np.clip(.23+result*.025,.27,1)
blob=bytearray()
def put(a,ty):
 while len(blob)%2:blob.append(0)
 start=len(blob)
 blob.extend(np.array(a,dtype=ty).tobytes())
 return start
cacheUV={}
def record(p,t,f,texture,blink=None,ao=None):
 template=(t.tobytes(),f.tobytes())
 if template not in cacheUV:
  cacheUV[template]=[put(np.rint(np.clip(t,0,1)*65535),'<u2'),put(f,'<u2')]
 return [texture,len(p),f.size,put(np.rint(p*48000),'<i2'),*cacheUV[template],
         put(np.rint(np.clip(blink*5200,-127,127)),'i1') if blink is not None else -1,
         put(np.rint(ao*255),'u1') if ao is not None else -1]
rigs=[]
for i,(sex,mix,age,stern,slit,shape,skin,brows,hair,eyes) in enumerate(design):
 v=base.copy();blink=np.zeros_like(v)
 for g,w in zip(groups,mix):
  v+=w*((1-age)*delta(g+'-'+sex+'-young')+age*delta(g+'-'+sex+'-old'))
  for s in ('left','right'):
   v+=w*(delta(g+'-eyebrows-'+s+'-down')*stern+delta(g+'-eye-'+s+'-slit')*slit)
   blink+=w*delta(g+'-eye-'+s+'-closure')*(1-.24*slit)
 for k,n in shape.items():v+=n*delta(k)
 origin=center(v)
 # Equal eye height across characters keeps eye motion and headgear independent.
 scale=.125/(v[:13380,1].max()-origin[1])
 def project(a):return (a-origin)*scale+[0,0,.077]
 mesh=[]
 a=np.array(faces);a=a[((v-origin)[a[:,:,0],1]>-1.46).any(1)]
 inds,t,f=unpack(a,uv)
 p=project(v[inds])
 t[:,0]=(t[:,0]-.625)/.375
 t[t[:,0]<0]=[.02,.9]
 mesh.append(record(p,t,f,'skin_'+skin,blink[inds]*scale,occlusion(p/.115,f)))
 _,eyeUV,eyeF=obj('high-poly')
 for offset in (266,798):
  ix,t2,f2=unpack([q for q in eyeF if offset<=q[0][0]<offset+266],eyeUV)
  mesh.append(record(project(fit(v,'high-poly')[ix]),t2,f2,'eye_'+eyes))
 for name in ('eyebrow'+brows,'eyelashes01',hair):
  g,t2,f2=gear(name,v)
  d=(gear(name,v+blink)[0]-g)*scale if 'lash' in name else None
  mesh.append(record(project(g),t2,f2,name,d))
 rigs.append(mesh)
 print(i,skin,hair,'bounds',p.min(0).round(3),p.max(0).round(3),len(blob))
(root/'faces.buf').write_bytes(blob)
(root/'layout.json').write_text(json.dumps(rigs,indent=1)+'\n')
