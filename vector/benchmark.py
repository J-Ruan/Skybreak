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
        page.set_content((root / name).read_text())
        js = page.evaluate
        js("""()=>{
          requestAnimationFrame=()=>{};pref.quality='high';
          build();resetGame();s.banner=0;display.info.autoReset=false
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
        page.close()
    browser.close()
