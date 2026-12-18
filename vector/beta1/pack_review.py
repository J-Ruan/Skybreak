"""Offline, no JS fetch or external dependencies. Exercise all 32 pair choices."""
from pathlib import Path
from zipfile import ZipFile,ZIP_DEFLATED
from playwright.sync_api import sync_playwright
from shutil import which
import sys
here=Path(__file__).resolve().parent
with ZipFile(here/'review.zip','w',ZIP_DEFLATED) as z:
 for pattern in ['review.html','before-*/*','after-*/*']:
  for p in sorted(here.glob(pattern)):z.write(p,p.relative_to(here))
with sync_playwright() as pw, ZipFile(here/'review.zip') as z:
 b=pw.chromium.launch(executable_path=which('chromium'))
 page=b.new_page(offline=True)
 def load(r):
  name=r.request.url.split('/',3)[3]
  r.fulfill(body=z.read(name),content_type='image/jpeg' if name.endswith('.jpg') else 'text/html;charset=utf-8')
 page.route('https://review.test/**',load)
 page.goto('https://review.test/review.html')
 for j in range(4):
  page.select_option('select',index=j)
  for i in range(8):
   page.keyboard.press(str(i+1))
   page.evaluate("Promise.all([...document.images].map(img=>img.decode()))")
   assert page.evaluate("buttons[index].getAttribute('aria-pressed')==='true'&&document.images[0].src.endsWith(tags[index]+'.jpg')&&index")==i
 page.locator('figure').click(position={'x':10,'y':25})
 assert int(page.input_value('input'))<=2
 b.close()
 print('PASS 32 pairs and divider')
