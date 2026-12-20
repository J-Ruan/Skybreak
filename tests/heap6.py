"""Inspect post-GC heap by node type. Never persist raw strings or the user's heap."""
from pathlib import Path
from rig8 import rig,root
from collections import Counter
from hashlib import sha256
import json,sys

def census(session):
    blocks=[]
    def add(event):
        blocks.append(event['chunk'])
    session.on('HeapProfiler.addHeapSnapshotChunk',add)
    session.send('HeapProfiler.takeHeapSnapshot',{'reportProgress':False})
    session.remove_listener('HeapProfiler.addHeapSnapshotChunk',add)
    data=json.loads(''.join(blocks))
    meta=data['snapshot']['meta']
    keys=meta['node_fields']
    types=meta['node_types'][0]
    nodes=data['nodes']
    n=Counter()
    size=Counter()
    for i in range(0,len(nodes),len(keys)):
        group=types[nodes[i+keys.index('type')]]
        # For JS or DOM objects keep only the constructor, never dynamic string contents.
        if group in ['object','native']:
            name=data['strings'][nodes[i+keys.index('name')]]
            if name.isidentifier() and len(name)<60:
                group+=' '+name
        n[group]+=1
        size[group]+=nodes[i+keys.index('self_size')]
    return {k:[n[k],size[k]] for k in sorted(n)}

out=Path(sys.argv[1])
out.mkdir(parents=True)
with rig((640,360)) as (page,js,_):
    for k in ['fixtures4','pilot5']:
        js(Path('tests/'+k+'.js').read_text())
    session=page.context.new_cdp_session(page)
    js("()=>{pref.mute=false;Sound.set(.45,0,.6);Sound.unlock()}")
    result={'html':sha256((root/'Skybreak.html').read_bytes()).hexdigest(),'rows':[]}
    for i in range(36):
        js("""i=>{
           const m=fresh5('royale',{n:32,seed:41,weather:i%3});
           pref.mute=false;Sound.set(.45,0,.6);
           input.jump=true;advance8(12);input.jump=false;advance8(100);
           Sound.cue('ping');render(.016);Sound.weather('thunder')
        }""",i)
        js("home()")
        page.wait_for_timeout(650)
        session.send('HeapProfiler.collectGarbage')
        row=dict(cycle=i+1,dom=session.send('Memory.getDOMCounters'),
                 mem=session.send('Runtime.getHeapUsage'),mix=js("Sound.stats()"))
        if i+1 in (6,16,26,36):
            row['heap']=census(session)
        result['rows'].append(row)
        print(i+1,row['mem']['usedSize'],row['mix']['live'],len(row.get('heap',{})),flush=True)
        (out/'heap.json').write_text(json.dumps(result,ensure_ascii=False,indent=1))
