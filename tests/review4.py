"""Offline consistency checks for the pinned Beta 4 report and downloaded artifacts."""
import csv,hashlib,json,re,subprocess
from pathlib import Path
from statistics import median
repo=Path(__file__).resolve().parents[1]
report=repo/'docs/reports/beta-4'
handoff=repo/'docs/handoff/beta-4'
game=repo/'dist'
def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()
def read(path):
    return json.loads(path.read_text(encoding='utf-8'))
def rows(path):
    with path.open(encoding='utf-8-sig') as file:
        return list(csv.reader(file))
template=rows(handoff/'checklist.csv')
actual=rows(report/'checklist.csv')
assert len(template)==len(actual)==71 and actual[0]==template[0]
for spec,r in zip(template[1:],actual[1:]):
    assert spec[:6]==r[:6] and len(r)==11 and all(r),r
    assert r[6] in ('通过','失败','待补验','不适用') and (report/r[10]).exists(),r
for doc in report.rglob('*.md'):
    for link in re.findall(r'\]\(([^)]+)\)',doc.read_text()):
        if not link.startswith('https://'):
            assert (doc.parent/link.split('#')[0]).exists(),(doc,link)
for name in ('range','retake','rounds'):
    assert digest(handoff/f'baseline/{name}.json')==digest(report/f'before/{name}.json')
html=digest(game/'Skybreak.html')
for name in ('range','retake','rounds','shooting','rules','matches','active','assets','edge','guard','extra','trace','lab/lab'):
    d=read(report/f'final/{name}.json')
    assert d.get('html',d.get('html_sha256'))==html,name
downloads=(report/'download.txt').read_text()
videos=list((report/'film').glob('*.mp4'))
assert len(videos)==5
for path in videos+[game/'Skybreak.html',game/'Skybreak.zip']:
    assert digest(path) in downloads,path
for name in ('film','more'):
    assert read(report/f'film/{name}-after.json')['html']==html
    assert read(report/f'film/{name}-before.json')['html']==read(report/'before/range.json')['html']
clip=read(report/'final/clip.json')
assert clip['after']['html']==html
paired_before=read(report/'final/paired/before.json')
paired_after=read(report/'final/paired/after.json')
assert paired_before['html']==clip['before']['html'] and paired_after['html']==html
assert paired_before['matches']==paired_after['matches'] and len(paired_after['matches'])==4
assert len(clip['before']['frames'])==len(clip['after']['frames'])==16
for a,b in zip(clip['before']['frames'],clip['after']['frames']):
    assert all(a[k]==b[k] for k in a if k!='triangles')
    assert b['triangles']<=a['triangles']
    if a['tier'] in ('high','ultra'):
        assert b['triangles']==a['triangles']
def budget_ok(pairs):
    return all(median(p['after'][key]/p['before'][key] for p in pairs)<=limit
               for key,limit in [('median',1.05),('p95',1.10)])
prior=sorted((report/'initial-cost').glob('opening-*.json'))
assert len(prior)==3 and not budget_ok(list(map(read,prior)))
for mode,count in dict(range=1,team=10,defuse=10,royale=32,opening=10).items():
    initial=read(report/'initial-cost'/f'{mode}-0.json')
    assert initial['after']['html']==clip['before']['html']
    pairs=sorted((report/'cost').glob(mode+'-*.json'))
    assert len(pairs) in (1,3),mode
    for path in pairs:
        p=read(path)
        assert p['after']['html']==html and p['before']['html']==read(report/'before/range.json')['html']
        if mode!='team':
            assert p['before']['start']==p['after']['start']
        for field in ['quality','players','width','height','renderer','browser']:
            assert p['before'][field]==p['after'][field],field
        for side,run in p.items():
            assert run['quality']=='low' and run['players']==count and len(run['rows'])==150
            assert run['start']==initial[side]['start']
            for a,b in zip(initial[side]['rows'],run['rows']):
                assert a[8:13]+a[14:]==b[8:13]+b[14:],(path,side)
            times=sorted(v[0] for v in run['rows'][30:])
            assert times[113]==run['p95'] and median(times)==run['median']
    if mode=='opening' or not budget_ok([read(pairs[0])]):
        assert len(pairs)==3
    assert budget_ok(list(map(read,pairs))),mode
status=(report/'regression/status.txt').read_text().splitlines()
assert len([x for x in status if x.endswith(' PASS')])==14
assert 'ERR_BLOCKED_BY_ADMINISTRATOR' in (report/'regression/local.txt').read_text()
assert [r[0] for r in actual[1:] if r[6]!='通过']==['B4-63','B4-64','B4-65']
subprocess.run(['python','tests/verify.py'],check=True,cwd=repo)
print('PASS checklist / references / baseline / evidence binding / seven download hashes / frame counts / budgets / clip parity / gameplay counters')
