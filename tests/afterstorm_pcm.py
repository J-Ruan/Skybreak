"""Compare every generated mono buffer and RNG handoff with the pre-worker
implementation. Inspect private state in separate test copies, never in timing runs."""
import hashlib,json,sys,shutil,subprocess
from pathlib import Path
from playwright.sync_api import sync_playwright
out=Path(sys.argv[1])
out.mkdir(exist_ok=False,parents=True)
games=[('reference',subprocess.check_output(['git','show','32820bd3:dist/Skybreak.html']))]
games.extend((mode,Path('dist/Skybreak.html').read_bytes()) for mode in ('worker','fallback','interrupt'))
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=shutil.which('chromium'))
 for mode,body in games:
  page=b.new_page(offline=True);errors=[]
  page.on('pageerror',lambda x:errors.append(str(x)))
  needle=b'window.Sound = {...field,warm'
  assert body.count(needle)==1
  probe=b"""window.checkPCM=async()=>{let all={};for(const [k,v] of Object.entries(bank)){
   const raw=v.getChannelData(0);
   all[k]=[raw.length,...new Uint32Array(await crypto.subtle.digest('SHA-256',raw))];
  }return {all,rng}};window.isPrimed=()=>typeof primed!=='undefined'&&primed;
  """
  url='https://bank.test/'
  page.route(url,lambda r:r.fulfill(content_type='text/html;charset=utf-8',body=body.replace(needle,probe+needle)))
  if mode=='fallback':page.add_init_script('window.Worker=undefined')
  page.goto(url)
  if mode=='worker':
   page.evaluate('Sound.warm()')
   page.wait_for_function('isPrimed()')
  if mode=='fallback':page.evaluate('Sound.warm()')
  if mode=='interrupt':page.evaluate('Sound.warm();Sound.unlock()')
  page.evaluate('Sound.unlock()')
  result=page.evaluate('checkPCM()')
  record=dict(mode=mode,sha=hashlib.sha256(body).hexdigest(),browser=b.version,errors=errors,result=result)
  (out/(mode+'.json')).write_text(json.dumps(record))
  print(mode,len(result['all']),result['rng'],errors,flush=True)
  if mode=='reference': ref=result
  assert not errors and len(result['all'])>50 and result==ref
  page.close()
 b.close()
