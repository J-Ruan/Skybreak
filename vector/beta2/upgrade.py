"""Anonymous full export from d641b72. Verify import, reload, receipt replays and persisted serial."""
import subprocess,tempfile,json,sys,hashlib
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from rig8 import rig,root,Path
with tempfile.TemporaryDirectory() as tmp:
 path=Path(tmp)/'d641b72.html'
 path.write_bytes(subprocess.check_output(['git','show','d641b72:vector/Skybreak.html'],cwd=root))
 for x in [path,root/'Skybreak.html']:print(x.name,hashlib.sha256(x.read_bytes()).hexdigest(),flush=True)
 with rig((640,360),source=path) as (page,js,_):
  raw=js("""async input=>{
   const save=manifest.preview(input);save.stock[0].favorite=true;
   await manifest.restore(save,manifest.data.rev);return archive.pack(manifest.data)
  }""",(root/'phase9/test8.json').read_text())
 with rig((640,360)) as (page,js,_):
  js('async raw=>{await manifest.restore(manifest.preview(raw),manifest.data.rev)}',raw)
  expected=json.loads(raw)
  for field in ('stock','kit','insured','coins','book','workshop','plans','orders'):
   assert js('k=>manifest.data[k]',field)==expected.get(field)
  print('PASS anonymous Beta 1.5 export and restore',len(expected['stock']))
  print(js("""async()=>{
   if(!await manifest.acquire())throw Error('lock');
   const serial=manifest.data.book.serial;
   s.mode='royale';s.time=0;s.tactical=true;s.level=1;s.score=0;sortie.init({});
   const r=s.run;r.port.weather=[[0,0]];r.route=[[0,0,0,0]];r.port.kills[0]=4;
   Object.assign(r,{duration:13,elapsedMs:13000,time:Date.now(),result:'战败',damage:450,kills:4,
    success:false,excluded:false,match:{map:'mist',n:32,places:[],zones:[],rank:3,lived:13,inside:2}});
   if(!manifest.enter(r)||!manifest.complete(r)||manifest.complete(r)||manifest.data.book.serial!==serial+1)
     throw Error('receipt');
   manifest.free();return ['PASS single settlement',serial,manifest.data.book.serial]
  }"""))
  page.reload()
  assert js("front.inert&&!live")
  page.keyboard.press('Enter');page.wait_for_selector('#introGate',state='detached')
  assert js("async()=>{await manifest.refresh();return manifest.data.book.serial}")==expected['book']['serial']+1
  print('PASS restored serial after refresh')
