"""Cold page and real lobby submissions, without overriding the animation clock."""
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright
import argparse, json
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread

root = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser()
parser.add_argument("file", nargs="?", type=Path, default=root/"dist/Skybreak.html")
parser.add_argument("--name", default="startup")
parser.add_argument("--ms", type=int, default=10000)
parser.add_argument("--size", default="1152x648")
parser.add_argument('--deploy',action='store_true')
parser.add_argument('--fallback',action='store_true')
args = parser.parse_args()
out = root/"test-output"
out.mkdir(exist_ok=True)
w,h = map(int,args.size.split("x"))
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=which("chromium"))
    t=browser.new_page(viewport=dict(width=w,height=h))
    t.set_default_timeout(90000)
    errors=[]
    def failure(e):
        errors.append(str(e)[:250])
        print('Page error',errors[-1])
    t.on('pageerror',failure)
    t.on("console",lambda e:errors.append(e.text[:250]) if e.type=="error" else None)
    # Avoid shipping the entire game through the DevTools protocol.
    content=args.file.read_bytes()
    class Page(BaseHTTPRequestHandler):
        def do_GET(self):
            if self.path!='/':return self.send_error(404)
            self.send_response(200)
            self.send_header('Content-Type','text/html;charset=utf-8')
            self.send_header('Content-Length',str(len(content)))
            self.end_headers()
            self.wfile.write(content)
    server=ThreadingHTTPServer(('127.0.0.1',0),Page)
    Thread(target=server.serve_forever,daemon=True).start()
    url=f'http://127.0.0.1:{server.server_port}/'
    t.route('**/*',lambda r:r.continue_() if r.request.url==url else r.abort())
    t.add_init_script("""window.probe8={frames:[],tasks:[],steps:[],raf:[]};
      new PerformanceObserver(list=>{for(const task of list.getEntries())probe8.tasks.push([Math.round(task.startTime),Math.round(task.duration)])}).observe({type:'longtask',buffered:true});
      document.addEventListener('click',()=>probe8.enter=performance.now(),{capture:true,once:true});
      function watch(t){if(probe8.enter)probe8.raf.push(t);requestAnimationFrame(watch)}
      requestAnimationFrame(watch);
      new MutationObserver(()=>{
        if(!probe8.button&&document.getElementById('enterGame'))probe8.button=performance.now();
        if(!probe8.live&&document.getElementById('front')?.classList.contains('live'))probe8.live=performance.now();
      }).observe(document,{subtree:true,childList:true,attributes:true,attributeFilter:['class']})""")
    if args.fallback:
        t.add_init_script('window.Worker=undefined')
    t.goto(url,wait_until='domcontentloaded')
    t.wait_for_selector('#enterGame')
    t.evaluate("""()=>{
      const mark=(k,f)=>(...a)=>{
        const t=performance.now(),r=f(...a),dt=performance.now()-t;
        if(dt>4)probe8.steps.push([k,Math.round(t),+dt.toFixed(1)]);
        return r
      };
      Sound.unlock=mark('unlock',Sound.unlock);
      const make=makeHangar;
      makeHangar=mark('hangar',()=>{const v=make(),paint=v.paint;
        v.show=mark('show',v.show);
        v.paint=(...args)=>{
          const t=performance.now();
          paint(...args);
          probe8.frames.push([Math.round(t),+(performance.now()-t).toFixed(1),display.info.render.calls,display.info.render.triangles,live,args[0]])
        };return v});
      makeInfantry=mark('operator',makeInfantry);
      portraits.create=mark('head',portraits.create);
      lighting=mark('lighting',lighting);createRig=mark('rig',createRig);
      city=mark('city',city);
    }""")
    t.click('#enterGame')
    t.wait_for_function('!!probe8.live')
    t.wait_for_timeout(args.ms)
    result=t.evaluate("""()=>({...probe8,done:performance.now(),paint:performance.getEntriesByType('paint').map(p=>[p.name,p.startTime]),size:[cv.width,cv.height],low,worldReady:live,quality:pref.quality})""")
    (out/(args.name+'.json')).write_text(json.dumps(result))
    t.screenshot(path=out/(args.name+'.jpg'),quality=94)
    frames=[v for v in result['frames'] if v[0]<result['live']+args.ms]
    if len(frames)>2:
        from statistics import median
        gaps=[b[0]-a[0] for a,b in zip(frames[1:],frames[2:])]
        print('post-compile gaps median/worst (ms)',median(gaps),max(gaps),
              'clock ratio',round((frames[-1][5]-frames[1][5])*1000/(frames[-1][0]-frames[1][0]),3))
    print('sizes',len(content),result['size'],'low',result['low'],'paint',result['paint'])
    print('button, enter, live, span',*[round(result[key]) for key in ['button','enter','live','done']])
    print('steps',result['steps'][:15],'frames',len(frames),frames[:3],frames[-2:])
    print('long tasks',result['tasks'][:20],errors)
    if args.deploy:
        t.evaluate('''()=>{
          document.addEventListener('click',e=>{
            if(e.target.closest('#start'))probe8.plan=performance.now();
            if(e.target.closest('[data-do=launchRaid]'))probe8.deploy=performance.now();
          },true);
          const observe=()=>{if(state==='play')probe8.play=performance.now();else requestAnimationFrame(observe)};
          requestAnimationFrame(observe)
        }''')
        t.click('#start')
        t.click('[data-do=practice]')
        t.wait_for_timeout(2000)
        t.click('[data-do=launchRaid]')
        t.wait_for_function('probe8.play>0')
        data=t.evaluate('''()=>({sheet:probe8.plan,deploy:probe8.deploy,play:probe8.play,mode:s.mode,
                                 audio:Sound.stats().mix.ready,err:display.getContext().getError()})''')
        print('deployment',data,errors)
        assert data['mode']=='raid' and data['audio'] and not data['err']
        (out/(args.name+'.json')).write_text(json.dumps(dict(result,raid=data)))
    assert not errors and frames and frames[0][3]>0
    server.shutdown()
    server.server_close()
    browser.close()
