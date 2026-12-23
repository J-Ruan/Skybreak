"""Separate a deterministic offline preview from actual user-triggered real-time output.
The original failed offline sample remains untouched. Preserve every original audio assertion.
"""
from hashlib import sha256
import json
from pathlib import Path
import sys

out = Path(sys.argv[1])
game = Path('dist/Skybreak.html')
assert sha256(game.read_bytes()).hexdigest() == 'bb20c5b3d65d99e6f8c0e16010c5abf053f1b533847e42b5cb2db1ae7752ca28'
if sys.argv[2] == 'offline':
    code = Path('tests/audition7.py').read_text()
    # OfflineAudioContext may finish an entire 1.2 s interval before the
    # promise of resume() resolves. Pause after one extra 128-sample quantum
    # so the next test cannot cancel a source before it has even started.
    for old, new in [
        ('const done=ac.startRendering();', '''
        const guard=seq.map((_,i)=>ac.suspend(i*1.2+.104));
        const done=ac.startRendering();'''),
        ('await ac.resume();', "if(k==='muted')await ac.resume();"),
        ('const text=await label;', 'const text=await label;await guard[i];'),
        ('stats:Sound.stats()})', 'stats:Sound.stats()});await ac.resume()'),
        ("assert not data['events']", """assert all(0<=r['time']-r['trigger']<.010 for r in rows)
 assert not data['events']"""),
    ]:
        assert code.count(old) == 1
        code = code.replace(old,new)
    exec(compile(code, 'tests/audition7.py (quantum guard)', 'exec'))
elif sys.argv[2] == 'live':
    from playwright.sync_api import sync_playwright
    from shutil import which
    out.mkdir(parents=True)
    data = dict(html=sha256(game.read_bytes()).hexdigest(), errors=[])
    with sync_playwright() as pw:
        b = pw.chromium.launch(executable_path=which('chromium'))
        t = b.new_page(viewport={'width':844,'height':390}, has_touch=True, offline=True)
        t.on('pageerror',lambda e:data['errors'].append(str(e)))
        t.route('https://audition.test/',lambda r:r.fulfill(body=game.read_bytes(),content_type='text/html;charset=utf-8'))
        t.set_default_timeout(60000)
        # A parallel, unconnected analyser observes the final gain, without
        # changing the normal output connection, music, level or clock.
        t.add_init_script("""(()=>{
          const connect=AudioNode.prototype.connect, start=AudioBufferSourceNode.prototype.start;
          window.samples=[];window.sources=[];window.trusted=[];window.tactical=[];
          AudioNode.prototype.connect=function(dest,...args){
            const ret=connect.call(this,dest,...args);
            if(dest instanceof AudioDestinationNode&&!window.meter){
              const a=window.meter=this.context.createAnalyser();
              a.fftSize=4096;connect.call(this,a);
              const v=new Float32Array(a.fftSize);
              setInterval(()=>{a.getFloatTimeDomainData(v);
                let peak=0;for(const x of v)peak=Math.max(peak,Math.abs(x));
                window.samples.push([a.context.currentTime,peak,Sound.audition()]);
              },20);
            }
            return ret
          };
          AudioBufferSourceNode.prototype.start=function(...args){
            if(Sound.audition())window.sources.push([this.context.currentTime,args[0],this.buffer.duration,this.buffer.sampleRate]);
            return start.apply(this,args)
          };
          document.addEventListener('click',e=>{
            if(e.target.closest('[data-do=try-voice]'))window.trusted.push([e.isTrusted,e.timeStamp,performance.now()])
          },true)
        })()""")
        try:
            t.goto('https://audition.test/')
            t.tap('#enterGame')
            t.wait_for_selector('#front.live')
            t.tap('[data-do=settings]:visible')
            t.evaluate('Sound.audit(evt=>window.tactical.push(evt))')
            t.tap('[data-do=try-voice]:visible')
            t.wait_for_function("document.querySelector('#audition').textContent.includes('最后五秒')")
            t.wait_for_function("window.samples.some(x=>x[2])&&!Sound.audition()")
            t.screenshot(path=out/'voice.jpg')
            data.update(t.evaluate('''()=>({trusted:window.trusted,samples:window.samples,sources:window.sources,tactical:window.tactical,clock:window.meter.context.state,
                label:document.querySelector('#audition').textContent})'''))
            assert len(data['trusted'])==len(data['sources'])==1 and data['trusted'][0][0]
            assert not data['tactical'] and not data['errors'] and data['clock']=='running'
            begin,at,duration,hz=data['sources'][0]
            active=[peak for t0,peak,on in data['samples'] if on and at<t0<at+duration]
            assert active and max(active)>.01
            print(data['label'],data['sources'],len(active),max(active),data['clock'])
        finally:
            (out/'audio.json').write_text(json.dumps(data,ensure_ascii=False,indent=1))
            b.close()
else:
    raise ValueError('choose offline or live')
