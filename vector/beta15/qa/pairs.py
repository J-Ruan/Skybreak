"""Compare core/extra renders against the packaged Beta 1 or a local recapture."""
import argparse,hashlib,json,math
from pathlib import Path
from PIL import Image
p=argparse.ArgumentParser(description=__doc__)
p.add_argument("candidate",type=Path)
p.add_argument("out",type=Path)
p.add_argument("--before",type=Path,default=Path(__file__).resolve().parents[1]/'baseline')
p.add_argument('--self-test', action='store_true', help='only check the known Beta 1 fixture against itself')
args=p.parse_args()
if args.self_test and args.candidate.resolve()!=args.before.resolve():
    p.error('--self-test only accepts the baseline as both inputs')
ref="7e52bc6b0f713db0fcc0d5301113341be50afc41b537c538145a2a3f02c5d121"
groups={"core":"01-east 02-west 03-rain 04-night 05-hall 06-b 07-town 08-bridge",
        "extra":"09-workshop 10-road 11-fan 12-bridge 13-port 14-shore 15-town 16-hall"}
def check(ok,msg):
    if not ok: raise ValueError(msg)
def same(a,b):
    if type(a) is list and type(b) is list:
        return len(a)==len(b) and all(same(x,y) for x,y in zip(a,b))
    if type(a) in (int,float) and type(b) in (int,float):
        return math.isfinite(a) and math.isfinite(b) and abs(a-b)<=.001
    return a==b
def load(folder,q,tags):
    m=json.loads((folder/'views.json').read_text())
    check(m['quality']==q and m['seed']==41,str(folder)+' seed/quality')
    check([v['tag'] for v in m['views']]==tags,str(folder)+' incomplete views')
    for v in m['views']:
        f=folder/(v['tag']+'.jpg')
        check(hashlib.sha256(f.read_bytes()).hexdigest()==v['sha256'],str(f)+' SHA')
        with Image.open(f) as img:
            check(list(img.size)==v['size'],str(f)+' dimensions')
            img.verify()
    return m
pairs=[]
builds=set()
for g,names in groups.items():
    for q in ('low','high'):
        key=g+'-'+q
        a,b=[load(root/key,q,names.split()) for root in (args.before,args.candidate)]
        check(a['html_sha256']==ref,key+' wrong baseline HTML')
        builds.add(b['html_sha256'])
        if a['browser']!=b['browser']:print('WARNING: browser differs',key)
        for l,r in zip(a['views'],b['views']):
            if l.get('errors'):
                print('BASELINE GL WARNING',key,l['tag'],l['errors'])
            check((args.self_test and key=='extra-high' and r['tag']=='12-bridge') or not r.get('errors'),key+'/'+r['tag']+' candidate GL errors')
            for k in ['mode','weather','climate','size','time','eye','rotation','fov']:
                check(same(l[k],r[k]),key+'/'+l['tag']+' '+k)
            pairs.append((key,l['tag']+'.jpg',l['size']))
check(len(builds)==1,'mixed candidate builds')
args.out.mkdir(parents=True,exist_ok=False)
for key,name,(w,h) in pairs:
    pair=Image.new('RGB',(2*w,h))
    for i,folder in enumerate((args.before,args.candidate)):
        with Image.open(folder/key/name) as pic:pair.paste(pic,(w*i,0))
    pair.save(args.out/(key+'-'+name),quality=95,subsampling=0)
print('BASELINE SELF-CHECK ONLY' if args.self_test else 'PASS',len(pairs),'matched pairs. Inspect visually.',builds.pop())
