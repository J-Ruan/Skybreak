"""Fixed stay, 60 independent starts per page. Anonymous match references
are weak. Keep only counts and types, never raw browser snapshots."""
from pathlib import Path
import json,sys,hashlib
from rig8 import rig,root
# Keep exactly the previous heap classifier and the privacy restrictions.
code=Path('tests/heap6.py').read_text().split('out=Path(sys.argv')[0]
exec(compile(code,'tests/heap6.py','exec'))
out=Path(sys.argv[1]);out.mkdir(parents=True)
audio=sys.argv[2]=='on'
html=Path(sys.argv[3]) if len(sys.argv)>3 else root/'Skybreak.html'
data={'html':hashlib.sha256(html.read_bytes()).hexdigest(),'audio':audio,'rows':[]}
with rig((640,360),source=html,auto=False) as (page,js,_):
 page.add_init_script("let r7=41;Math.random=()=>((r7=Math.imul(1664525,r7)+1013904223>>>0)/4294967296);")
 page.reload();page.keyboard.press('Enter');page.wait_for_selector('#introGate',state='detached')
 js("async()=>{await manifest.refresh();pref.quality='low';await prepare();resize()}")
 for k in ['fixtures4','pilot5']:js(Path('tests/'+k+'.js').read_text())
 c=page.context.new_cdp_session(page)
 js("""audio=>{
    window.weak7=[];window.enabled7=audio;
    pref.mute=!audio;Sound.set(audio?.45:0,0,audio?.6:0);if(audio)Sound.unlock();
    window.stats7=()=>({mixer:Sound.stats(),audio:Sound.portNodes(),textures:display.info.memory.textures,
      geo:display.info.memory.geometries,programs:display.info.programs.length,commands:$$('#commands9').length,
      live:!!s.match,errors:display.getContext().getError(),state})
 }""",audio)
 for i in range(60):
    current=js("""i=>{
       const m=fresh5('royale',{n:32,seed:41,weather:i%3}),u=m.players[1];
       pref.mute=!enabled7;Sound.set(enabled7?.45:0,0,enabled7?.6:0);
       const refs={match:m,world:m.world,nav:m.world.nav,player:u,actor:u.actor,model:u.actor.model,commands:$('#commands9')};
       for(const [k,v] of Object.entries(refs))if(v)weak7.push({k,i,ref:new WeakRef(v)});
       input.jump=true;advance8(12);input.jump=false;advance8(100);
       Sound.cue('ping');render(.016);Sound.weather('thunder');
       return stats7()
    }""",i)
    js("home()")
    page.wait_for_timeout(650)
    c.send('HeapProfiler.collectGarbage')
    row=dict(cycle=i+1,dom=c.send('Memory.getDOMCounters'),memory=c.send('Runtime.getHeapUsage'),
             active=current,home=js('stats7()'),retained=js("""()=>{
               weak7=weak7.filter(x=>x.ref.deref()!==undefined);
               const live={};for(const {i,k} of weak7)(live[k]??=[]).push(i+1);
               const meshes=weak7.filter(x=>x.k==='model').map(x=>x.ref.deref());
               const cached=new Set(Object.values(models).flat().map(o=>o.model));
               return {...live,unique:new Set(meshes).size,pool:cached.size,outside:meshes.filter(x=>!cached.has(x)).length}
             }"""))
    if i+1 in (6,12,24,36,48,60):row['heap']=census(c)
    data['rows'].append(row)
    print(i+1,row['memory']['usedSize'],row['dom']['jsEventListeners'],{k:len(v)if isinstance(v,list) else v for k,v in row['retained'].items()},flush=True)
    (out/'heap.json').write_text(json.dumps(data,ensure_ascii=False,separators=(',',':')))
 for row in data['rows']:
    h=row['home']
    assert h['state']=='menu' and not any(h[k]for k in ['errors','commands','live'])
    assert not any(h['mixer'][k]for k in ['queued','radio','pending','live','paths'])
    if audio:assert row['active']['mixer']['state']=='running' and h['audio']==9
