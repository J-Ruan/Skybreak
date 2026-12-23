"""Alternate builders in one renderer, retaining all runs. Diagnostic only.
No game changes on disk. 3 warm-ups and 12 measured pairs for each view."""
from pathlib import Path
import hashlib,json,statistics,sys,shutil
from playwright.sync_api import sync_playwright
old,new,out=map(Path,sys.argv[1:])
def part(body):
 f=body.index('const portStudio=(()=>')
 return body[f:body.index('function repairStation(',f)]
source=new.read_text()
scene=source.index('const harborRooms=(()=>')
builder=source[scene:source.index('})();',scene)+5]
assert 'return {update,release,receipt()' in builder
builder=builder.replace('return {update,release,receipt()','return {approach,update,release,receipt()')
setup=';window.paired=[];'
for file in (old,new):
 setup+='(()=>{'+part(file.read_text())+builder+';paired.push([portStudio,harborRooms]);})();'
source=source[:scene]+setup+source[scene:]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=shutil.which('chromium'))
 t=b.new_page(offline=True);t.route('https://storm.test/',lambda r:r.fulfill(content_type='text/html;charset=utf-8',body=source))
 t.goto('https://storm.test/')
 t.evaluate("async()=>{await prepareBay();return true}")
 result=t.evaluate("""()=>{
  const data=[];
  for(const tag of ['apron','晴']){
   for(let n=-3;n<12;n++){
    const row={tag,n,t:[],vertices:[]};
    for(const i of (n%2?[1,0]:[0,1])){
     const [studio,port]=paired[i],root=new T.Group();
     const start=performance.now();
     sceneryObjects(()=>tag==='apron'?studio.apron(root):port.approach(root,tag));
     row.t[i]=performance.now()-start;
     let count=0;
     root.traverse(o=>{if(o.geometry?.attributes?.enamel)count+=o.geometry.attributes.position.count});
     row.vertices[i]=count
    }
    data.push(row)
   }
  }
  return data
 }""")
 b.close()
with out.open('x')as f:json.dump({'sha':[hashlib.sha256(file.read_bytes()).hexdigest()for file in (old,new)],'rows':result},f,ensure_ascii=False,indent=1)
for tag in ['apron','晴']:
 rows=[r['t']for r in result if r['n']>=0 and r['tag']==tag]
 assert all(a==b and a>0 for a,b in [r['vertices']for r in result])
 print(tag,len(rows),*[round(statistics.median(c),2)for c in zip(*rows)],'new faster',sum(a>b for a,b in rows))
