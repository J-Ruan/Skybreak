"""Compare complete color buffers, including low/high/low switches. No bitmap postprocessing."""
import base64,hashlib,json,sys
from pathlib import Path
from rig8 import root,rig
out=Path(sys.argv[1]);out.mkdir(parents=True)
setup=Path('tests/cost5.py').read_text().split('meta=js("""')[1].split('   let ai=')[0]+'''
    advance8(3);
    window.captureClip5=([quality,view])=>{
      pref.quality=quality;resize();
      if(view){
        const [x,y,z,yaw,pitch]=view;
        p.pos.set(x,y,z);p.eye.copy(p.pos);p.eye.y+=1.72;
        p.yaw=yaw;p.pitch=pitch
      }
      const gl=display.getContext(),info=display.info;
      info.autoReset=false;info.reset();
      render(.03);
      const w=gl.drawingBufferWidth,h=gl.drawingBufferHeight;
      const raw=new Uint8Array(w*h*4);
      gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,raw);
      if(gl.getError()||gl.isContextLost())throw Error("WebGL");
      let b='';
      for(let i=0;i<raw.length;i+=16384)b+=String.fromCharCode(...raw.subarray(i,i+16384));
      return [{eye:camera.position.toArray(),rotation:camera.rotation.toArray(),quality,w,h,
               calls:info.render.calls,triangles:info.render.triangles},btoa(b)]
    }
 }'''
frames={
 'raid':[None,[5,4,-106,-2.54,-.22],[0,0,-95,0,.04],[0,0,-95,3.1,-.28],[5,4,-106,.59,-.12],[0,8,-106,2.75,-.22],[-40,0,-102,.51,.02]],
 'royale':[None,[-70,0,-45,3.1,-.04],[76,0,-113,0,0],[78,4,-117,2.2,-.21],[146,0,110,1.57,-.04],[76,0,-113,0,.03],[-70,0,-45,0,-.04]],
 'defuse':[None,None,None,None,None],
}
results={};old={}
for tag,source in [('before',Path(sys.argv[2])),('after',root/'Skybreak.html')]:
 row=results[tag]={'html':hashlib.sha256(source.read_bytes()).hexdigest(),'views':{}}
 with rig((480,270),source=source,auto=False) as (page,js,_):
  page.add_init_script("let rng=41;Math.random=()=>((rng=Math.imul(1664525,rng)+1013904223>>>0)/4294967296);")
  for mode,views in frames.items():
   page.reload();page.keyboard.press('Enter');page.wait_for_selector('#introGate',state='detached')
   js(setup,mode)
   for i,view in enumerate(views):
    quality='high' if i in (2,3) else 'low'
    key=mode+'-'+str(i)
    data,pixels=js('captureClip5',[quality,view])
    raw=base64.b64decode(pixels)
    assert len(raw)==data['w']*data['h']*4 and len(set(raw))>32
    data['sha256']=hashlib.sha256(raw).hexdigest()
    row['views'][key]=data
    if tag=='before':old[key]=raw
    else:
     a=results['before']['views'][key]
     assert all(a[k]==data[k] for k in ('w','h','eye','rotation','quality'))
     data['changedPixels']=sum(u!=v for u,v in zip(memoryview(raw).cast('I'),memoryview(old[key]).cast('I')))
     print(key,quality,a['triangles'],data['triangles'],data['changedPixels'],flush=True)
   (out/'pixels.json').write_text(json.dumps(results,indent=1))
assert not any(v['changedPixels'] for v in row['views'].values())
