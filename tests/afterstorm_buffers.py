"""Hash actual studio geometry from two local packages, without a render.
Expose only the forecast builder in a local diagnostic page. Never used by gates."""
import sys, hashlib, json,statistics
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright
left,right,out=map(Path,sys.argv[1:]);out.mkdir(parents=True)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=which('chromium'))
 for n,src in enumerate([left,right]):
  html=src.read_text()
  key="return {update,release,receipt()"
  assert html.count(key)==1
  html=html.replace(key,"return {approach,update,release,receipt()")
  t=b.new_page(offline=True)
  t.route('https://storm.test/',lambda r:r.fulfill(content_type='text/html;charset=utf-8',body=html))
  t.goto('https://storm.test/')
  t.evaluate("""async()=>{await prepareBay();return true}""")
  rows=t.evaluate("""async()=>{
   const digest=async a=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',a)),v=>v.toString(16).padStart(2,'0')).join('');
   const rows=[];
   for(const name of ['apron','晴','夜间雷暴','浓雾']){
    const root=new T.Group(),start=performance.now();
    sceneryObjects(()=>name==='apron'?portStudio.apron(root):harborRooms.approach(root,name));
    const ms=performance.now()-start,meshes=[];
    root.traverse(o=>{if(o.geometry?.attributes?.enamel)meshes.push(o)});
    const checked=[];
    for(const o of meshes){
     const result={name:o.name,vertices:o.geometry.attributes.position.count};
     for(const [k,a]of Object.entries({...o.geometry.attributes,index:o.geometry.index}))
       result[k]=await digest(a.array);
     checked.push(result)
    }
    rows.push({name,ms,checked});
   }
   return rows
  }""")
  assert all(r['checked']for r in rows)
  data={'sha':hashlib.sha256(src.read_bytes()).hexdigest(),'rows':rows}
  (out/('old.json' if not n else 'new.json')).write_text(json.dumps(data,indent=1,ensure_ascii=False))
  print(n,[(r['name'],round(r['ms'],2),len(r['checked']),sum(i['vertices']for i in r['checked']))for r in rows],flush=True)
  t.close()
  if n:
   for p,q in zip(original,rows,strict=True):
    assert p['checked']==q['checked'],p['name']
  else:original=rows
 b.close()
