"""Check the additional A/B traces and reproduce the build in a separate directory."""
import hashlib
import json
from pathlib import Path
from statistics import median
import subprocess
import tempfile

root=Path(__file__).resolve().parents[1]
evidence=root/'docs/reports/beta-5/data/driver'
source='266d64e4e2101246c6586de314c9ea9928bed10f'
control='db843c7e35faf0baba6c2f1ec8efecb7c388d06a'

def read(name):
    return json.loads((evidence/name).read_text())

def download_hash(revision):
    return subprocess.check_output(['git','show',revision+':dist/SHA256SUMS'],cwd=root,text=True).split()[0]

def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()

def check():
    ref,game=map(download_hash,(control,source))
    # Patch only an empty temporary directory, and compare the generated artifact
    # to the two independent measurements. Never change the tracked game.
    with tempfile.TemporaryDirectory() as tmp:
        snapshot=subprocess.check_output(['git','archive',source,'build.py','src','assets'],cwd=root)
        subprocess.run(['tar','-xf','-'],input=snapshot,cwd=tmp,check=True)
        subprocess.run(['patch','--batch','-p1'],cwd=tmp,check=True,input=(evidence/'trial.diff.txt').read_bytes())
        subprocess.run(['python','build.py'],cwd=tmp,check=True)
        trial=digest(Path(tmp)/'dist/Skybreak.html')
    state=read('state.json')
    assert state['html']==trial and len(state['rows'])==150
    for mode in ('royale','opening'):
        data=read(f'active/{mode}.json')
        for name,expected in [('before',game),('after',trial)]:
            q=data[name]
            assert q['html']==expected and len(q['rows'])==150
            assert q['bytes']==sum(v[0] for v in q['rows'])
            assert q['calls']==sum(v[1] for v in q['rows'])
        for i,(x,y) in enumerate(zip(data['before']['rows'],data['after']['rows'])):
            assert x[4:]==y[4:]
            if mode=='opening' or i:
                assert x[2:4]==y[2:4]
            if mode=='royale':
                page=state['rows'][i]
                assert page['programs']==22
                assert [page[k] for k in ('time','bullets','live','rgba')]==y[4:]
        a,b=data['before'],data['after']
        print(mode,'upload bytes',a['bytes'],b['bytes'],'calls',a['calls'],b['calls'])
        ratios=[]
        for i in range(3):
            pair=read(f'cost/{mode}-{i}.json')
            a,b=pair['before'],pair['after']
            assert all(a[k]==b[k] for k in ('players','renderer','browser','clock','quality','width','height','spawn'))
            for v,h in [(a,ref),(b,trial)]:
                assert v['html']==h and len(v['rows'])==150
                samples=sorted(r[0] for r in v['rows'][30:])
                assert v['median']==median(samples) and v['p95']==samples[113] and v['worst']==samples[-1]
            ratios.append([100*(b[k]/a[k]-1) for k in ('median','p95')])
        x,y=map(median,zip(*ratios))
        print(mode,f'median {x:+.2f}% p95 {y:+.2f}%', 'over budget' if x>5 or y>10 else 'within budget')
    print('Verified experimental build, 300 color buffers, matched game state and six trial pairs')

if __name__=='__main__':
    check()
