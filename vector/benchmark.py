"""Synchronous GPU readback. Compare identical cameras and passes, not game FPS."""
from pathlib import Path
from shutil import which
from statistics import median
from sys import argv
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parent
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which('chromium'))
    for name in argv[1:] or ['Skybreak.html']:
        page = browser.new_page(offline=True, viewport={'width': 960, 'height': 540})
        page.evaluate('''()=>{
          // Hold the automatic lobby before its first frame. The benchmark owns the renderer.
          const frame=requestAnimationFrame.bind(window);
          requestAnimationFrame=fn=>fn.name==='loop'?0:frame(fn);
          let seed=400;
          Math.random=()=>(seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
        }''')
        page.set_content((root / name).read_text())
        js = page.evaluate
        js("""()=>{
          requestAnimationFrame=()=>{};pref.quality='high';
          build();live=true;resetGame();s.banner=0;display.info.autoReset=false
        }""")
        print(name, js("""()=>{
          const gl=display.getContext();
          return gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)
        }"""))
        measure = """()=>{
          const gl=display.getContext();
          display.info.reset();const t=performance.now();
          render(.016);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4));
          return [Math.round(performance.now()-t),display.info.render.calls,
            display.info.render.triangles,display.info.memory.geometries,display.info.memory.textures]
        }"""
        js(measure)
        samples = [js(measure) for _ in range(6)]
        print('ms / calls / triangles / geometries / textures', samples, 'median ms', median(s[0] for s in samples))
        if js("typeof lifts!=='undefined'"):
            js("""()=>{
              clearObjects();s.gap=300;
              window.shutter=lifts.find(b=>b.x===28);
              shutter.goal=1;for(let i=0;i<100;i++)tickPort(.01)
            }""")
            for _ in range(3):
                circuit = []
                for index in [1, 3, 4, 2, 0, 1]:
                    js("""i=>{
                      const [,x,y,z,yaw]=deployments[i];
                      p.pos.set(x,y,z);p.yaw=yaw;walk(.01)
                    }""", index)
                    circuit.append(js(measure))
                    assert js("shutter.off&&shutter.goal===1&&enemies.length===0")
                print('circuit', circuit)
            # Same camera on L2, beside the command center's locker and safe.
            js('''()=>{
              p.pos.set(4,4,-111);p.pitch=-.25;p.yaw=1.18;walk(.01);
              state="play";live=true;
              if(typeof sites!=='undefined'){
                for(const b of localLoot())if(b.type)b.open=true
              }
            }''')
            js(measure)
            dense = [js(measure) for _ in range(5)]
            print('depot',dense,'median',median(row[0] for row in dense))
            if js("typeof openPack==='function'"):
                js('openPack()')
                samples = [js(measure) for _ in range(5)]
                print('inventory background',samples,'median',median(row[0] for row in samples))
                js('closePack()')
                before = js(measure)
                timings = [js('''()=>{
                  const start=performance.now();
                  openPack();void pouch.offsetHeight;const duration=performance.now()-start;
                  closePack();return duration
                }''') for _ in range(20)]
                after = js(measure)
                print('20 reopens, layout median ms',median(timings),'before',before,'after',after)
                assert after[3:]==before[3:]
        if js("typeof teamContext==='function'"):
            js("()=>{resetGame('team');proceed();for(let i=0;i<480;i++)tick(.01)}")
            js(measure)
            dense=[js(measure) for _ in range(5)]
            print('team',js('[s.time,s.team.score,enemies.length,flights.length]'),dense,'median',median(a[0] for a in dense))
            js("resetGame('range');proceed()")
            js(measure)
            before=js(measure)
            timings=js("""()=>Array.from({length:20},()=>{
              const t=performance.now();resetLab();return performance.now()-t
            })""")
            after=js(measure)
            print('20 range resets, CPU median ms',median(timings),'before',before,'after',after)
            assert before[3:]==after[3:]
            js('manifest.acquire()')
            for j in range(3):
                js("""()=>{
                  for(let i=0;i<4;i++)for(const key of ['classic','raid','team','range','raid','classic']){
                    resetGame(key,key==='raid'?{seed:3,...manifest.begin([])}:{});proceed();tick(.01);
                    if(s.raid){drawPads();settleRaid('放弃')}
                  }
                }""")
                js(measure)
                frames=[js(measure) for _ in range(4)]
                print((j+1)*4,'mode cycles',frames,'median',median(a[0] for a in frames))
                if j>0:assert frames[-1][3:]==last
                last=frames[-1][3:]
        page.close()
    browser.close()
