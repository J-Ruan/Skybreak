"""Replay every test_game assertion on the current navigation, and account for
one local offline synthesis worker by its exact object URL, type and code.
Keep the original "errors" collector for any other request and JS error."""
import sys
from pathlib import Path
assert len(sys.argv)==1
sys.argv.append('test_game')
adapter=Path('tests/experience_legacy.py').read_text()
stop="exec(compile(src,"
assert adapter.count(stop)==1
exec(compile(adapter[:adapter.index(stop)],'experience_legacy selectors','exec'))
def subst(old,new):
 global src
 assert src.count(old)==1,old
 src=src.replace(old,new)
subst("    page.on('request', lambda request: errors.append(request.url[:80]))",'''    requests,created=[],[]
    page.on('request',lambda request:requests.append((request.url,request.resource_type)))
    page.on('worker',lambda worker:created.append(worker.url))
    page.evaluate("""()=>{
        const create=URL.createObjectURL;
        window.offlineBlobs=[];
        URL.createObjectURL=function(b){
           const url=create.call(this,b);
           offlineBlobs.push({url,type:b.type,code:b.text()});return url
        }
    }""")''')
subst("    browser.close()",'''    records=page.evaluate("""async()=>Promise.all(offlineBlobs.map(async b=>({...b,code:await b.code})))""")
    local=[b for b in records if b['url'] in created]
    assert len(local)==1 and len(created)==1 and local[0]['url'].startswith('blob:null/'),created
    b=local[0]
    assert b['type']=='text/javascript' and 'for(const phase of samples()){}' in b['code']
    assert b['code'].endswith('postMessage([rng,pcm],Object.values(pcm).map(v=>v.buffer));')
    assert 'importScripts(' not in b['code'] and 'fetch(' not in b['code']
    for url,kind in requests:
        if (url,kind)!=(b['url'],'script'):errors.append((url,kind))
    print("Locally created offline audio worker",created,len(b['code']),requests)
    browser.close()''')
exec(compile(src,'tests/test_game.py (new navigation and exact blob accounting)','exec'))
