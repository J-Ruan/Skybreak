"""Locate an uncollected panel after real input. Only anonymous node types leave the heap."""
import sys,json
from pathlib import Path
from collections import deque
def trace(c):
 parts=[]
 def receive(arg):parts.append(arg['chunk'])
 c.on('HeapProfiler.addHeapSnapshotChunk',receive)
 c.send('HeapProfiler.takeHeapSnapshot',{'reportProgress':False})
 c.remove_listener('HeapProfiler.addHeapSnapshotChunk',receive)
 doc=json.loads(''.join(parts));parts.clear()
 meta=doc['snapshot']['meta']
 n,e,words=doc['nodes'],doc['edges'],doc['strings']
 nf,ef=meta['node_fields'],meta['edge_fields']
 sn,se=len(nf),len(ef)
 def label(i):
  kind=meta['node_types'][0][n[i]]
  if kind not in ('object','native','synthetic','closure','code'):return kind
  name=words[n[i+1]]
  if name.startswith('<'):name=name.split(' ')[0][:24]
  return kind+' '+(name if name and len(name)<60 and (name.isidentifier() or name.startswith(('<','(','system /'))) else 'unknown')
 targets={}
 bounds={}
 cursor=0
 for i in range(0,len(n),sn):
  limit=cursor+n[i+nf.index('edge_count')]*se
  bounds[i]=(cursor,limit)
  for q in range(cursor,limit,se):
   if meta['edge_types'][0][e[q]]=='property' and words[e[q+1]]=='__sky_case':
    targets[i]=words[n[e[q+2]+1]]
  cursor=limit
 parent={0:None};queue=deque([0]);chains=[]
 while queue:
  i=queue.popleft()
  if i in targets:
   trail=[];k=i
   while k is not None:trail.append(label(k));k=parent[k]
   chains.append([targets[i],trail])
  for q in range(*bounds[i],se):
   if meta['edge_types'][0][e[q]]=='weak':continue
   k=e[q+2]
   if k not in parent:parent[k]=i;queue.append(k)
 return dict(reachable=chains,marked=len(targets))
src=Path('tests/experience_return.py').read_text()
if '--retain' in sys.argv:src=src.replace("wait_for_selector('.depot').dispose()","wait_for_selector('.depot')")
src=src.replace('range(60)','range(4)')
src=src.replace("def watch():js(\"released.push(new WeakRef(document.querySelector('#content').lastElementChild))\")", """def watch():
  js('''()=>{const q=document.querySelector('#content').lastElementChild;q.__sky_case=panel;released.push(new WeakRef(q))}''')""")
src=src.replace("  data['rounds'].append(r)", """  if i==3:
   t.wait_for_timeout(700)
   c.send('HeapProfiler.collectGarbage')
   r.update(trace=trace(c),nodes=js("released.map(v=>v.deref()?.__sky_case)"))
   print('evidence',r['trace'],r['nodes'],flush=True)
  data['rounds'].append(r)""")
exec(compile(src,'tests/experience_return.py (owners)','exec'))
