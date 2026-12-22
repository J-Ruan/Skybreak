"""Separate trusted player gestures from the game's internal armory tab restore.
No submitted event may be dropped, reordered, or promoted to a trusted action."""
from pathlib import Path

def validate(clip,inspection):
    events=clip['inputs']
    assert events
    if not inspection:
        assert all(x[3] or x[2:5]==['input',False,'weather8'] for x in events)
        return
    assert "gunId=copy.id;socket=copy.socket;$('#forge').click();draft={...copy.cfg};refresh()" in Path('src/locker.js').read_text()
    idx=[i for i,x in enumerate(events) if not x[3]]
    assert len(idx)==3
    assert len([x for x in events if x[2:5]==['click',True,'forge']])==3
    assert len([x for x in events if x[2:5]==['click',True,'menu']])==3
    assert [m[0] for m in clip['fittings']]==[0,4,10]
    for j,(i,gun) in enumerate(zip(idx,(0,4,10))):
        first=0 if not j else idx[j-1]+1
        assert i>=first+4 and events[i][2:]==['click',False,'forge',0,0]
        assert [x[2:5] for x in events[i-4:i]]==[
            ['keydown',True,'p'],['pointerdown',True,'menu'],
            ['pointerup',True,'menu'],['click',True,'menu']]
        assert 0<=events[i][0]-events[i-1][0]<1000
        assert [x[2:5] for x in events[i+1:i+4]]==[
            ['pointerdown',True,'rackBack'],['pointerup',True,'rackBack'],
            ['click',True,'rackBack']]
        keys=[x[2:5] for x in events[first:i-4]]
        assert keys.index(['click',True,'forge'])<keys.index(['keydown',True,'j'])
        frame=clip['views']['shoot'+str(gun)]
        assert frame['id']==gun and frame['shots']>0
        assert clip['fittings'][j][1] in frame['clips'].values()
        print('trusted tab, shooting, pause, return; internal restore after',
              round(events[i][0]-events[i-1][0],2),'ms, trusted back, slot',gun)
