"""Direct fixed-step Chromium capture, no overlays, frame interpolation or sound."""
from pathlib import Path
from subprocess import Popen,PIPE
from shutil import which
from playwright.sync_api import sync_playwright

folder=Path(__file__).resolve().parent
out=folder/'phase4'
out.mkdir(exist_ok=True)
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=which('chromium'))
    t=b.new_page(offline=True,viewport=dict(width=1152,height=648))
    errors=[]
    t.on('pageerror',lambda e:errors.append(str(e)))
    t.on('console',lambda e:errors.append(e.text[:300]) if e.type=='error' else None)
    js=t.evaluate
    js("""()=>{
      let seed=4717;
      Math.random=()=>(seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
    }""")
    t.set_content((folder/'Skybreak.html').read_text())
    js("""()=>{
      const frame=requestAnimationFrame.bind(window);
      requestAnimationFrame=fn=>fn.name==='loop'?0:frame(fn);
      pref.primary=3;pref.quality='high';sync()
    }""")
    t.click('#rackLaunch')
    t.wait_for_selector('#inventory [data-id="3"]')
    t.click('#forge')
    with Popen(['ffmpeg','-loglevel','error','-y','-f','image2pipe','-framerate','15',
                '-vcodec','mjpeg','-i','-','-c:v','libx264','-threads','2','-crf','17',
                '-pix_fmt','yuv420p','-movflags','+faststart',str(out/'equipment.mp4')],stdin=PIPE) as enc:
        def capture(repeat=1):
            if repeat>1:
                t.wait_for_timeout(180)
            data=t.screenshot(type='jpeg',quality=94)
            enc.stdin.write(data*repeat)
        capture(18)
        for slot,key in [('sight','x4'),('muzzle','suppress'),('grip','angle'),
                         ('magazine','combo'),('stock','fixed'),('rail','laser'),('skin','camo')]:
            t.click('[data-socket='+slot+']')
            t.click('[data-mod='+key+']')
            capture(8 if slot!='skin' else 18)
        print('workshop',flush=True)
        t.click('#equip')
        t.click('#start')
        t.wait_for_function("state==='play'")
        t.keyboard.down('f')
        def advance():
            js("""()=>{
              for(let j=0;j<7&&state==='play';j++)tick(1/105);
              render(1/15)
            }""")
            capture()
        for i in range(16):
            advance()
        t.keyboard.up('f')
        assert js("pouch.open&&G.focus.starter")
        for key,command in [('rifle','take'),('v2','ebody'),('w3','esecond')]:
            cell=js("key=>'n'+G.focus.items.find(o=>o.key===key).uid",key)
            t.click('[data-cell='+cell+']')
            capture(14)
            t.click('[data-bag='+command+']')
            capture(9)
        print('inventory',flush=True)
        t.click('[data-bag=close]')
        for i in range(45):
            js("""i=>{
              const target=enemies.filter(e=>clearLine(p.eye,e.pos)).sort((a,b)=>a.pos.distanceTo(p.eye)-b.pos.distanceTo(p.eye))[0];
              input.aim=i>=4&&i<37;input.fire=!!target&&i>9&&i<33;
              if(target){
                const v=target.pos.clone().sub(p.eye);
                if(target.type===4)v.y+=.45;
                p.yaw=mix(p.yaw,atan2(v.x,-v.z),.45);
                p.pitch=mix(p.pitch,atan2(v.y,hypot(v.x,v.z)),.54)
              }
            }""",i)
            advance()
        print('engagement',js('[s.time,s.kills,s.hits,s.bullets,p.ammo[3]]'),flush=True)
        t.keyboard.press('r')
        for i in range(27):
            advance()
        print('reload',js('[s.time,p.ammo[3],p.reserve[3]]'),flush=True)
        enc.stdin.close()
        assert enc.wait()==0
    assert not errors,errors
    b.close()
