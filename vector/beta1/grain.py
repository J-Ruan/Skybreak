"""Author the three repeatable wear channels. Optional, the PNG is tracked."""
import numpy as np
from PIL import Image,ImageDraw
from scipy.ndimage import gaussian_filter
from pathlib import Path
rng=np.random.default_rng(1709)
n=512
y,x=np.indices((n,n))
def grain(s):
    a=gaussian_filter(rng.normal(size=x.shape),s,mode='wrap')
    return a/a.std()
# Aggregate and chipped, branching hairlines
mask=Image.new('L',(n,n))
draw=ImageDraw.Draw(mask)
def crack(p,a,count,depth):
    for i in range(count):
        a+=rng.normal()*.22
        q=p+np.array([np.cos(a),np.sin(a)])*rng.uniform(1,6)
        for dx in (-n,0,n):
            for dy in (-n,0,n):
                draw.line([tuple(v+[dx,dy]) for v in (p,q)],int(rng.uniform(110,250)),1+depth)
        p=q
        if depth and i%11==5:crack(p,a+rng.choice([-1,1])*.81,10,0)
for _ in range(5):crack(rng.random(2)*n,rng.uniform(0,6),34,1)
a=np.asarray(mask,dtype=float)
stone=140+grain(0)*19+grain(3)*8+grain(32)*9-.52*a+.13*np.roll(a,2,0)
# Saw cut with growth rings bent around knots
v=y+grain((18,51))*3+grain((5,28))*.65
for u,w in rng.integers(0,n,(8,2)):
    dx,dy=[(z+n/2)%n-n/2 for z in (x-u,y-w)]
    r=(dx/31)**2+(dy/9)**2
    v+=np.exp(-r)*dy*3
wood=135+grain((.6,16))*20+grain((4,90))*12+grain(0)*7+np.cos(v*(np.pi/4))*24
stain=125+grain((21,1))*21+grain((55,9))*27+grain(1)*8
Image.fromarray(np.stack([stone,wood,stain],axis=-1).clip(0,255).astype('uint8')).save(Path(__file__).with_name('wear.png'))
