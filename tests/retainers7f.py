"""Additional short-cycle diagnostic. Emit anonymized parent types only. No heap file."""
import sys
from pathlib import Path
from collections import defaultdict,Counter
def owners(c):
 parts=[]
 def chunk(e):parts.append(e['chunk'])
 c.on('HeapProfiler.addHeapSnapshotChunk',chunk)
 c.send('HeapProfiler.takeHeapSnapshot',{'reportProgress':False})
 c.remove_listener('HeapProfiler.addHeapSnapshotChunk',chunk)
 doc=json.loads(''.join(parts));parts.clear()
 nf=doc['snapshot']['meta']['node_fields'];ef=doc['snapshot']['meta']['edge_fields']
 nt=doc['snapshot']['meta']['node_types'][0];et=doc['snapshot']['meta']['edge_types'][0]
 nodes=doc['nodes'];edges=doc['edges'];step=len(nf);stride=len(ef)
 name=nf.index('name');kind=nf.index('type');degree=nf.index('edge_count')
 to=ef.index('to_node');ek=ef.index('type')
 def label(i):
  typ=nt[nodes[i+kind]]
  if typ in ('object','native','synthetic'):
   text=doc['strings'][nodes[i+name]]
   if text.isidentifier() and len(text)<64:return typ+' '+text
  return typ
 selected=['native PerformanceLongTaskTiming','native PerformanceLongAnimationFrameTiming','native PerformanceScriptTiming','object WeakRef']
 targets={i:label(i)for i in range(0,len(nodes),step)if label(i)in selected}
 evidence=defaultdict(Counter)
 for depth in range(3):
  above={};mark=0
  for i in range(0,len(nodes),step):
   end=mark+stride*nodes[i+degree]
   for edge in range(mark,end,stride):
    dest=edges[edge+to]
    if dest not in targets or et[edges[edge+ek]]=='weak':continue
    tag=targets[dest]+' <- '+label(i)
    evidence[str(depth)][tag]+=1
    above.setdefault(i,tag)
   mark=end
  targets=above
 summary={depth:dict(group.most_common(32)) for depth,group in evidence.items()}
 print('holders',summary,flush=True);return summary
script=Path('tests/endurance7f.py').read_text().split('exec(compile(key+suffix,')[0]
exec(compile(script,'tests/endurance7f.py','exec'))
inject('range(150)','range(12)')
inject("    data['rows'].append(row)","    if i==11:row['holders']=owners(c)\n    data['rows'].append(row)")
exec(compile(key+suffix,'tests/bounded7r.py','exec'))
