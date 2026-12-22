"""Inspect layout overlays separately from game screenshots.
Proof files contain overprinted concepts. Never count them as gameplay."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import sys, json, hashlib, shutil
from urllib.parse import urlparse
dest=Path(sys.argv[1])
dest.mkdir(parents=True)
site=Path('docs').resolve()
def serve(r):
    f=(site / urlparse(r.request.url).path[1:]).resolve()
    assert f.is_relative_to(site)
    r.fulfill(path=f)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=shutil.which('chromium'))
    c=b.new_context(viewport=dict(width=1630,height=1160),offline=True)
    c.route('https://proof.test/**',serve)
    t=c.new_page()
    errors=[]
    t.on('pageerror',lambda e:errors.append(str(e)))
    t.goto('https://proof.test/reports/afterstorm/compare.html')
    rows=[]
    for size in t.locator('option').all_text_contents():
        t.select_option('#format',label=size)
        for i,btn in enumerate(t.locator('nav button').all(),1):
            btn.click()
            t.evaluate('Promise.all([...document.images].map(img=>img.decode()))')
            data=t.evaluate("""()=>[...document.images].map(im=>{
               const r=im.getBoundingClientRect();
               return [im.src,im.naturalWidth,im.naturalHeight,r.width,r.height]
            })""")
            assert all(abs(w/h-a/d)<0.001 for _,w,h,a,d in data)
            for selector,alpha in [('#start',0),('#end',1)]:
                t.click(selector)
                assert t.evaluate('Number(actual.style.opacity)')==alpha
            if '16' in size:
                t.locator('#fade').focus()
                t.keyboard.press("Home")
                for _ in range(5):t.keyboard.press('PageUp')
                assert t.evaluate('Number(actual.style.opacity)')==.5
                t.screenshot(path=dest/f'overlay-only-{i:02}.jpg',quality=87)
            rows.append([i,size,data])
    assert len(rows)==35 and not errors
    (dest/'positions.json').write_text(json.dumps(rows,ensure_ascii=False,indent=1))
    print(len(rows),'comparisons',hashlib.sha256((site/'reports/afterstorm/compare.html').read_bytes()).hexdigest())
    b.close()
