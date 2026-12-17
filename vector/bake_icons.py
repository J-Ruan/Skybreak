"""Optional art build. Render the game's original models to one transparent WebP.
Run before build.py only when changing models or adding new items.
"""
from base64 import b64decode
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parent
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which("chromium"))
    page = browser.new_page(offline=True)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('console',lambda e: errors.append(e.text) if e.type=='error' else None)
    for lib in ['three.min','world','arsenal','gear','icons','marksman','assault',
                'belts','compact','optics','fittings','viewmodel']:
        page.add_script_tag(content=(root / (lib+'.js')).read_text())
    assert not errors, errors
    assert page.evaluate("""tileKeys.length<=64 && itemTiles.size===tileKeys.length &&
        tileKeys.length===Object.keys(catalog).length && tileKeys.every(k=>catalog[k])""")
    result = page.evaluate((root/'icon_studio.js').read_text())
    assert result.startswith('data:image/webp;base64,') and not errors, errors
    print('Baked',page.evaluate('tileKeys.length'),'thumbnails')
    (root/'items.webp').write_bytes(b64decode(result.split(',')[1]))
    browser.close()
