from pathlib import Path
import hashlib, json, sys,shutil
from playwright.sync_api import sync_playwright
game,out=map(Path,sys.argv[1:3])
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=shutil.which('chromium'))
 t=b.new_page(viewport={'width':844,'height':390},has_touch=True,offline=True)
 t.route('https://startup.test/',lambda r:r.fulfill(body=game.read_bytes(),content_type='text/html;charset=utf-8'))
 t.set_default_timeout(60000)
 t.on('pageerror',lambda e:print('ERROR',str(e)[:95]))
 t.goto('https://startup.test/')
 t.evaluate("""()=>{
   window.profile4={gl:{},cpu:[],tasks:[],events:[]};
   const log=profile4;
   localStorage.setItem('skybreak.v1',JSON.stringify({quality:'low'}));pref.quality='low';
   new PerformanceObserver(l=>l.getEntries().forEach(x=>log.tasks.push([x.startTime,x.duration]))).observe({type:'longtask'});
   function timed(name,f,post){
     return function(...args){
       const a=performance.now();const ret=f.apply(this,args),z=performance.now();
       if(z-a>1)log.cpu.push([name,a,z-a]);
       if(post)post(ret);return ret
     }
   }
   for (const method of ['compileShader','linkProgram','shaderSource','texImage2D','drawElements','drawArrays','texSubImage2D','getProgramParameter','getShaderParameter','getUniformLocation','getActiveUniform','bufferData','blitFramebuffer','checkFramebufferStatus','getParameter','getError','getContextAttributes','createShader','getProgramInfoLog','getShaderInfoLog','getAttribLocation','getActiveAttrib']){
     let raw=WebGL2RenderingContext.prototype[method];
     WebGL2RenderingContext.prototype[method]=function(...args){
       const a=performance.now(),ret=raw.apply(this,args),z=performance.now();
       const row=log.gl[method]??=[0,0,0];
       row[0]++;row[1]+=z-a;row[2]=Math.max(row[2],z-a);
       if(z-a>10)log.cpu.push([method,a,z-a]);return ret
     }
   }
   makeHangar=timed('makeHangar',makeHangar,h=>{
     h.show=timed('show',h.show);h.paint=timed('paint',h.paint);
     display.render=timed('render',display.render)
   });
   lobby.frame=timed('lobby',lobby.frame);
   window.createRig=timed('rig',createRig);
   prepareBay=timed('bay',prepareBay);
   document.addEventListener('click',e=>log.events.push([e.target.id,e.timeStamp,performance.now()]),true);
 }""")
 t.tap('#enterGame');t.wait_for_selector('#front.live')
 t.wait_for_timeout(200)
 data=t.evaluate('profile4');data['html']=hashlib.sha256(game.read_bytes()).hexdigest()
 out.write_text(json.dumps(data,indent=1))
 print(data['tasks'])
 print([(k,round(a),round(x)) for k,a,x in data['cpu'] if x>35][:42])
 print(sorted(data['gl'].items(),key=lambda z:-z[1][1])[:6])
 b.close()
