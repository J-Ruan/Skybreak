"""Uninstrumented UI intervals on a continuous profile. Keep suspended
audio identifiable. Browser observations are not measurements of panel refresh."""
from pathlib import Path
from collections import Counter
import statistics as st
import json,hashlib,csv,math
R=Path('docs/reports/afterstorm')
p=R/'more/gallery/rounds.json'
d=json.loads(p.read_bytes())
assert d['html']==hashlib.sha256(Path('dist/Skybreak.html').read_bytes()).hexdigest()
rs,actions=d['rounds'],d['states']
print('recorded',len(rs),'complete laps',len(actions),'visits')
ids=['roles','armory','market','files','port','case']
assert rs and len(actions)==len(rs)*len(ids)
assert all(a['which']==ids[i%6] and a['round']==i//6+1 and not a['gl'] for i,a in enumerate(actions))
summary=[['页','样本','首开ms','重入中位ms','P95ms','最慢ms','最慢轮','最长时声音状态','最长时声音时钟秒']]
for key in ids:
    samples=[a for a in actions if a['which']==key]
    times=[a['elapsed'] for a in samples]
    worst=max(samples,key=lambda r:r['elapsed'])
    summary.append([key,len(times),times[0],st.median(times[1:]) if len(times)>1 else '',sorted(times)[math.ceil(.95*len(times))-1],max(times),worst['round'],worst['voice']['state'],worst['voice']['clock']])
    print(*summary[-1])
check=[['轮','累计ms','相邻ms','声音状态','时钟','声部','队列','路径','未决音源','应用节点','纹理','几何','程序','DOM节点','监听器','堆B','旧场景弱引用','旧对话框','GPU进程KiB']]
for i,r in enumerate(rs):
    assert r['assets']==[10000,0,0] and r['mode']==['team','classic','raid'][i%3] and r['live'] and r['state']=='menu'
    assert not any(r[k] for k in ('game','held','open','errors','resident','pending'))
    m=r['mixer']
    assert not any(m[k] for k in ('live','queued','paths','dispatched'))
    check.append([i+1,r['t'],r['t']-rs[i-1]['t'] if i else '',m['state'],m['clock'],m['live'],m['queued'],m['paths'],m['pending'],r['dom'],r['info']['textures'],r['info']['geometries'],r['programs'],r.get('counters',{}).get('nodes'),r.get('counters',{}).get('jsEventListeners'),r.get('memory',{}).get('usedSize'),r.get('previousScenes'),r.get('dialogs'),dict(r.get('rss',[])).get('GPU')])
for name,rows in [('visits',summary),('releases',check)]:
    with (R/(name+'.csv')).open('x',encoding='utf-8-sig',newline='') as f:
        csv.writer(f,lineterminator='\n').writerows(rows)
print('returns',Counter(r['mixer']['state'] for r in rs))
assert len(rs)==60
assert all(r['mixer']['state']=='running' for r in rs) and rs[-1]['clock']>rs[0]['clock'], 'not evidence of live audio on every return'
