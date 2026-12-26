"""Compare fixed-time framebuffer pixels against a supplied earlier HTML."""
import base64
from io import BytesIO
from pathlib import Path
from PIL import Image, ImageChops, ImageStat
from rig8 import rig, root
import sys


def captures(path):
    with rig((960,540),source=path,auto=False) as (page,js,_):
        # Real actor and reflection, with a repeatable pose and shader time.
        page.click('#enterGame')
        page.wait_for_selector('#introGate',state='detached')
        js("""async()=>{
          pref.mute=true;pref.quality='high';await prepareBay();resize();
          await portraits.ready();
          lobby.frame(performance.now())
        }""")
        page.wait_for_function("()=>{lobby.frame(performance.now());return front.classList.contains('live')}")
        for w,h,t,z in [(960,540,3.7,0),(960,540,7.42,1.76),(412,824,8.15,0)]:
            page.set_viewport_size(dict(width=w,height=h))
            data=js("""([t,z])=>{
              resize();
              lobby.view.paint(t,-.13,z,.13,0);
              if(display.getContext().getError())throw Error('GL');
              return cv.toDataURL().split(',')[1]
            }""",[t,z])
            yield Image.open(BytesIO(base64.b64decode(data))).convert('RGB')


before=list(captures(Path(sys.argv[1])))
after=list(captures(root/'Skybreak.html'))
assert len(before)==len(after)==3
for a,b in zip(before,after):
    assert a.size==b.size
    delta=ImageChops.difference(a,b)
    error=max(ImageStat.Stat(delta).mean)
    print(a.size, 'max channel MAE',error,'extrema',delta.getextrema())
    assert error<.1
