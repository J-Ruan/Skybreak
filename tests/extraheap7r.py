"""Separate post-gate samplers. Include the failed in-air voice assertion."""
import csv
import hashlib
import json
from pathlib import Path
import sys


def extra(folder):
    game=hashlib.sha256(Path("dist/Skybreak.html").read_bytes()).hexdigest()
    yield ["组别","返厅次数","本次发射","战场活动声部","返厅前普通音源","返厅战场声部",
           "返厅普通音源","排队","待播无线电","路径","DOM","监听","纹理","几何","程序",
           "GC 后堆 B","编译代码 B","堆减代码 B","后备存储 B","弱引用记录","指向的模型",
           "池外模型","持有槽位","WeakRef 对象","浏览器长动画帧记录"]
    for label,total in [('bounded',150), ('mixheap',60), ('fireheap',60)]:
        d=json.loads((folder/label/'heap.json').read_bytes())
        assert d['html']==game and d['audio'] and len(d['rows'])==total
        for n,r in enumerate(d['rows'],1):
            assert r['cycle']==n
            a=r['active']['mixer']
            h=r['home']
            m=h['mixer']
            ref=r['retained']
            owner=ref.get('ownership',[])
            assert not any([h['errors'],h['commands'],h['live'],ref['outside']])
            assert not any(m[k] for k in ['live','pending','queued','radio','paths'])
            assert not set(ref)-{'pool','unique','model','ownership','outside'}
            shots=r['active'].get('shots','')
            if label=='bounded':
                assert len(owner)==ref['unique'] and all(owner)
            if label=='fireheap':
                assert shots>0 and a['live']>0
            census=r.get('heap',{})
            used=r['memory']['usedSize']
            code=census.get('code',[0,''])[1]
            yield [label,n,shots,a['live'],a['pending'],m['live'],m['pending'],m['queued'],int(bool(m['radio'])),m['paths'],
                   r['dom']['nodes'],r['dom']['jsEventListeners'],h['textures'],h['geo'],h['programs'],
                   used,code,used-code if code else '',r['memory']['backingStorageSize'],
                   len(ref.get('model',[])),ref['unique'],ref['outside'],' '.join(f'{k}[{i}]' for k,i in owner),
                   census.get('object WeakRef',[''])[0],census.get('native PerformanceLongAnimationFrameTiming',[''])[0]]


if __name__=="__main__":
    rows=list(extra(Path(sys.argv[1])))
    with Path(sys.argv[2]).open("x",encoding="utf-8-sig",newline="") as output:
        csv.writer(output,lineterminator="\n").writerows(rows)
