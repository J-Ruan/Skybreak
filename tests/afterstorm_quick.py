"""Audit the released review bytes and the requested short run. No new game runs.
Usage at repository root: python -B tests/afterstorm_quick.py [--timings]
Timings mode reports only complete native pairs. It never produces the full gate files.
"""
from pathlib import Path
from hashlib import sha256
from zipfile import ZipFile
from statistics import median
import csv,json,subprocess,sys

sys.path.insert(0,'docs/handoff/afterstorm')
import response

R=Path('docs/reports/afterstorm')
PIN='4e408a1e3d3558084d28f02ce58ea46132b8c21b'
SHA='70cda098e1992c17f8cf0f4ea672ed02ea5c32eeda5af208f766dc7b3e327f62'
def read(p):
    return json.loads((R/p).read_bytes())
def verify(p):
    d=read(p)
    assert d.get('html',d.get('sha'))==SHA and not d.get('errors'),p
    return d
def timings():
    writer=csv.writer(sys.stdout,lineterminator='\n')
    writer.writerow(['历史','路径','阶段','旧1','旧2','旧3','新1','新2','新3','旧中位','新中位','三对均慢','新侧超时'])
    seen=set()
    for tag,ref,kind in [('px','2ce317c','raf'),('px','2ce317c','rapid'),('394','39487e0','rapid')]:
        values=[]
        for side in ('before','after'):
            for i in range(3):
                d=read(f'native/{tag}/response/{kind}/{side}-{i}.json')
                assert d['html']==(SHA if side=='after' else response.fingerprint(ref))
                key=sha256(json.dumps([d['marks'],d['events'],d['frames']]).encode()).digest()
                assert key not in seen
                seen.add(key)
                values.append(response.events(d,side=='after' or tag=='px',kind))
        for stage,vals in zip(response.LABELS,zip(*values)):
            x,y=vals[:3],vals[3:]
            writer.writerow([ref,kind,stage,*[round(v,1) for v in (*vals,median(x),median(y))],
                             all(n>o for o,n in zip(x,y)),stage!='点击准备至练习编号录入' and max(y)>=10000])

def main():
    subprocess.run(['git','diff','--exit-code',PIN,'--','src','assets','dist','build.py','docs/handoff'],check=True)
    html=Path('dist/Skybreak.html').read_bytes()
    assert sha256(html).hexdigest()==SHA==response.fingerprint(PIN)
    with ZipFile('dist/Skybreak.zip') as z:
        assert z.namelist()==['Skybreak.html'] and z.read('Skybreak.html')==html
    print('Review',PIN,SHA)
    states=dict(x.split() for x in (R/'status').read_text().splitlines())
    for name in 'web1 pixel clips firstclick first drill-scroll probe gate-ui stock upgrade retail clues drill risk restore headroom zip-route pcm'.split():
        assert states[name]=='0',name
    assert (R/'control/status').read_text().splitlines()==['screens 0']
    assert not (R/'matrix/cost').exists() and not (R/'final.csv').exists()
    records=[read(f'first-click/{side}-{i}.json') for i in range(3) for side in ['old','new']]
    assert response.first(records,response.fingerprint('2ce317c'),SHA)==0
    assert len(verify('probe/probe.json')['geometry'])==52
    screens=[verify(x.relative_to(R)) for x in sorted((R/'replay/screens7').glob('*.json'))]
    sizes={tuple(x['size']) for x in screens}
    assert len(sizes)==14 and all(sum(tuple(x["size"])==size for x in screens)==18 for size in sizes)
    controls=[b for s in screens for b in s['row']]
    assert controls and all(b['pass'] and b['samples']==[1]*5 for b in controls)
    for tab in ['shop','shop-items','store','store-items']:
        assert verify('replay/screens7/568-'+tab+'.json')['row']
    print('Layout:',len(sizes),'sizes,',len(screens),'screens,',len(controls),'buttons,',5*len(controls),'hit tests')
    crew=[verify(f'crew/{s}/audit.json') for s in ['1600x900','844x390','568x320','320x568']]
    assert len(crew[0]['operators'])==8 and len(crew[0]['guns'])==14
    points=[p for group in crew for p in group['points']]
    assert len(points)==105 and all(p['hits']==[True]*5 for p in points)
    drills=verify('drill/actions.json')['drills']
    assert len(drills)==8 and all(a['shots']>0 and a['training'] and not a['registered'] for a in drills)
    assert len(verify('clues/checks.json')['proof'])==6
    print('8 operator drills, 14 primary selections, 6 archive items, 525 hit tests')
    migration=verify('upgrade/ledger.json')
    assert migration['old']==response.fingerprint('11b3e82')
    e=migration['events']
    assert e[0][1]==e[1][1] and '估值 714' in e[4][1] and '实扣保费 0' in e[4][1]
    verify('stock/report.json');verify('risk/ledger.json');verify('retail/steps.json')
    print('Old inventory unchanged on import. 714 value, 0 premium')
    paths=list((R/'paths').glob('*/runs.json'))+[R/'mouse/runs.json',R/'keyboard/runs.json']
    assert len(paths)==11
    practice=official=0
    for path in paths:
        rows=verify(path.relative_to(R))['runs']
        assert len({(x["mode"],x["trial"]) for x in rows})==9 and len(rows)==9 and {a['mode'] for a in rows}==set('raid defuse royale range team classic'.split())
        for row in rows:
            assert row['events'] and all(e[-1] for e in row['events']) and not any(row['home'])
            assert not row['after']['active'] and not row['after']['flight']
            if row['mode']=='royale':assert row['air']==2
            elif row['mode']!='defuse':assert row['active'][0]>0
            if row['trial']:
                assert row['after']==row['before']
                practice+=1
            else:
                assert len(row['after']['reports'])==len(row['before']['reports'])+1
                official+=1
    routes=list(csv.reader((R/'routes.csv').open(encoding='utf-8-sig')))[1:]
    assert len(routes)==99 and practice==44 and official==55
    assert all(row[-1]=='True' and (row[8]=='0' and row[-2]=='True' if row[3]=='True' else row[8]=='1') for row in routes)
    print('99 routes / 6 modes. 44 practice or range with no asset change. 55 official with one new report each.')
    videos=(R/'film/SHA256SUMS').read_text().splitlines()
    assert len(videos)==5
    for line in videos:
        want,name=line.split()
        path=Path(name)
        assert sha256((R/path).read_bytes()).hexdigest()==want
        record=verify(path.with_suffix('.json'))
        if path.stem.startswith('after-'):
            for index in range(1,8):
                key=f'{index:02}'
                assert record['views'][key]['gl']==0 and (R/path.with_suffix('')/(key+'.jpg')).is_file()
    print('5 recordings and 28 page stills, zero GL errors in named views')
    print('Outside scope: battle timing matrix, unfinished legacy comparisons, endurance. External verification remains open.')

if __name__=='__main__':
    if not __debug__:raise RuntimeError('run with assertions enabled')
    if sys.argv[1:]==['--timings']:timings()
    else:main()
