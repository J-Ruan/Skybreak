"""Check correspondence before stitching unretouched WebGL captures."""
import json, argparse, hashlib
from pathlib import Path
from PIL import Image
tags='01-east 02-west 03-rain 04-night 05-hall 06-b 07-town 08-bridge'.split()

def read(path):
    data=json.loads((path/'views.json').read_text())
    shots={v['tag']:v for v in data['views']}
    if len(data['views'])!=8 or set(tags)!=shots.keys():
        raise ValueError('incomplete views')
    for tag,row in shots.items():
        f=path/(tag+'.jpg')
        if hashlib.sha256(f.read_bytes()).hexdigest()!=row['sha256'] or list(Image.open(f).size)!=row['size']:
            raise ValueError(tag+' image')
    return data,shots

def compare(before,after,out):
    a,l=read(before)
    b,r=read(after)
    for key in ['quality','seed']:
        if a[key]!=b[key]:raise ValueError(key)
    for tag in tags:
        x,y=l[tag],r[tag]
        for k in ['mode','weather','climate','size']:
            if x[k]!=y[k]:raise ValueError(tag+' '+k)
        for k in ['time','fov','eye','rotation']:
            for u,v in zip(*[q[k] if isinstance(q[k],list) else [q[k]] for q in (x,y)],strict=True):
                if u!=v and not abs(u-v)<=.001:raise ValueError(tag+' '+k)
    out.mkdir(exist_ok=True,parents=True)
    for tag in tags:
        w,h=l[tag]['size']
        pair=Image.new('RGB',(2*w,h))
        for i,path in enumerate((before,after)):
            pair.paste(Image.open(path/(tag+'.jpg')),(w*i,0))
        pair.save(out/(tag+'.jpg'),quality=95,subsampling=0)
    print('PASS',a['quality'],a['seed'],tags)

if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('before',type=Path)
    p.add_argument('after',type=Path)
    p.add_argument('--out',type=Path)
    a=p.parse_args()
    compare(a.before,a.after,a.out or a.after.with_name('pairs-'+a.after.name))
