"""Rebuild the offline comparison archive, exercise its controls, and verify game footage."""
from pathlib import Path
import sys, hashlib, json, subprocess, shutil, mimetypes
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED
from playwright.sync_api import sync_playwright
root = Path(__file__).resolve().parent
release = (root/'SHA256SUMS').read_text().split()[0]
def sha(data):
    return hashlib.sha256(data).hexdigest()
def review():
    items = [root/'review.html']
    for kind in ('before','after'):
        items.extend(sorted(p for p in (root/kind).glob('*/*') if p.is_file()))
    assert len(items)==73
    archive = root/'review.zip'
    with ZipFile(archive,'w') as z:
        for f in items:
            name = f.relative_to(root).as_posix()
            z.writestr(ZipInfo(name), f.read_bytes(), compress_type=ZIP_DEFLATED,compresslevel=6)
    with ZipFile(archive) as z, sync_playwright() as pw:
        b = pw.chromium.launch(executable_path=shutil.which('chromium'))
        page = b.new_page(offline=True)
        errors=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        host='https://local.test/'
        def reply(r):
            name=r.request.url[len(host):]
            r.fulfill(content_type=mimetypes.guess_type(name)[0],body=z.read(name))
        page.route(host+'**', reply)
        page.goto(host+'review.html')
        for q in ('high','low'):
            page.select_option('#tier',q)
            for i in range(16):
                page.select_option('#view',str(i))
                sizes=page.evaluate("""async()=>Promise.all([...document.images].map(async im=>{
                    await im.decode();return [im.naturalWidth,im.naturalHeight]}))""")
                assert sizes==([[1113,626]] if q=='high' else [[960,540]])*2
                assert ('1282' in page.inner_text('#note'))==(i==11 and q=='high')
            page.click('#next')
            assert page.input_value('#view')=='0'
        for key,v in [('1','1000'),('2','0')]:
            page.keyboard.press(key)
            assert page.input_value('#slide')==v
        b.close()
        assert not errors,errors
    print('PASS offline comparison 32 pairs, keyboard and warning',archive.name,sha(archive.read_bytes()))
    manifest=json.loads((root/'walk/views.json').read_text())
    assert manifest['build']==release and len(manifest['views'])==30
    poses={}
    for view in manifest['views']:
        file=view['file']
        assert sha((root/'walk'/file).read_bytes())==view['sha256']
        k=file.split('-')[0]
        pose=[view[field] for field in ('mode','eye','rotation','time')]
        assert poses.setdefault(k,pose)==pose
    assert len(poses)==15
    print('PASS 15 day/rain views',release)
def videos():
    lengths={'town':207,'bridge':104,'bank':104,'port':101,'cover':40,'wind':311,'extract':63}
    for tag,n in lengths.items():
        f=root/(tag+'.mp4')
        log=(root/'logs'/('video-'+tag+'.log')).read_text().splitlines()
        assert log[0]=='build '+release and log[-1]=='PASS '+tag
        assert log[-2].startswith(f'{tag} {n-1} ')
        stream,=json.loads(subprocess.check_output(['ffprobe','-v','error','-count_frames','-show_streams','-of','json',f]))['streams']
        assert [stream[k] for k in ('codec_name','width','height','avg_frame_rate','nb_read_frames')]==['h264',800,450,'10/1',str(n)]
        assert float(stream['duration'])==n/10
        print('PASS',tag,n,stream['duration'],f.stat().st_size,sha(f.read_bytes()))
if __name__=='__main__':
    if '--video-only' not in sys.argv:review()
    if '--review-only' not in sys.argv:videos()
