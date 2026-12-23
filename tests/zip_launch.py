"""Cold-load from an extracted ZIP via in-memory Playwright fulfilment or --local, native timers."""
from rig9 import *
from zipfile import ZipFile
from tempfile import TemporaryDirectory
with TemporaryDirectory() as temp,sync_playwright() as pw:
 archive=Path(sys.argv[1]) if len(sys.argv)>1 and sys.argv[1].endswith('.zip') else root/'Skybreak.zip'
 with ZipFile(archive) as z:
  assert z.namelist()==['Skybreak.html']
  file=Path(z.extract('Skybreak.html',temp))
 assert file.read_bytes()==(root/'Skybreak.html').read_bytes()
 b=pw.chromium.launch(executable_path=which('chromium'))
 t=b.new_page(offline=True,viewport={'width':960,'height':540})
 t.set_default_timeout(120000)
 errors=[];t.on('pageerror',lambda e:errors.append(e.stack))
 t.on('request',lambda r:errors.append(r.url[:100]) if r.url.startswith(('http:','https:')) and r.url!=url else None)
 t.on('console',lambda e:errors.append(e.text[:200]) if e.type=='error' else None)
 url=file.as_uri() if '--local' in sys.argv else 'https://package.test/'
 if '--local' not in sys.argv:
  t.route(url,lambda r:r.fulfill(content_type='text/html;charset=utf-8',body=file.read_bytes()))
 print('offline origin',url,flush=True)
 t.goto(url);t.wait_for_selector('#enterGame')
 assert t.evaluate('front.inert&&!live&&!localStorage.length')
 t.click('#enterGame')
 t.wait_for_selector('#front.live',state='attached')
 t.wait_for_selector('#introGate',state='detached')
 print('file intro → base',t.evaluate("[...$$('#modes b')].map(n=>n.textContent)"),flush=True)
 t.evaluate("pref.mute=true;pref.quality='low';pref.reduced=true;resize()")
 click(t,'creative');click(t,'mode-royale');assert not t.locator('#seed9').count()
 click(t,'practice');t.click('.scenario summary')
 t.wait_for_function("document.activeElement.id==='seed9'")
 t.fill('#seed9','8');click(t,'trial9-16')
 t.wait_for_function("state==='play'&&s.match?.me.air===1&&s.time>0")
 t.keyboard.press('Space')
 t.wait_for_function('s.match.me.air!==1')
 t.keyboard.press('Escape')
 assert t.evaluate("state==='paused'&&s.match.practice&&!manifest.data.active")
 print('jump',t.evaluate('[s.time,s.match.me.air,p.pos.toArray()]'),flush=True)
 click(t,'quit9');click(t,'menu')
 t.reload();t.wait_for_selector('#enterGame')
 assert t.evaluate('front.inert&&!live')
 b.close()
 assert not errors,errors
 print('PASS extracted ZIP, offline, native frames, menu, refresh')
