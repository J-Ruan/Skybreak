"""Run from the baseline vector/ directory. Only a new offline test profile is used."""
from enter8 import enter8
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright
import json
observations={}
def log(case, result):
    observations[case]=result
    print(json.dumps(dict(case=case, observed=result), ensure_ascii=False), flush=True)
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=which('chromium'))
    c=b.new_context(offline=True)
    url='https://isolated.test/Skybreak.html'
    c.route(url,lambda r:r.fulfill(content_type='text/html; charset=utf-8',body=Path('Skybreak.html').read_bytes()))
    c.add_init_script('const frame6=requestAnimationFrame.bind(window);requestAnimationFrame=f=>f.name==="loop"?0:frame6(f)')
    t=c.new_page()
    errors=[]
    t.on('pageerror',lambda e:errors.append(str(e)))
    js=t.evaluate
    t.goto(url);enter8(t)
    assert js("manifest.refresh()")
    log('preview',js("""()=>{
        const results={};
        for(const [field,patch] of Object.entries({
          impossibleWins:d=>d.stats[0]={runs:0,wins:9,uses:0},
          impossibleUses:d=>d.stats[0]={runs:0,wins:0,uses:99},
          unknownOperator:d=>d.operator=8,
          negativeCoins:d=>d.coins=-1,
          duplicatePID:d=>{let o=mint('aid',1);d.stock=[o,o]}
        })){
            const d=structuredClone(manifest.data);patch(d);
            try{manifest.preview(d.version===3?archive.pack(d):JSON.stringify(d));results[field]='accepted'}catch(e){if(d.version===3&&field.startsWith('impossible')&&!e.message.includes('stats[0].'))throw e;results[field]='rejected'}
        }
        return results
    }"""))
    log('insuredReturn',js("""async()=>{
        const deal=c=>confirmDeal(quoteDeal(c));
        await deal({op:'buy',key:'w3'});
        const pid=manifest.data.stock[0].pid;
        for(const op of ['star','equip','policy'])await deal({op,pid});
        const before=structuredClone(manifest.data);
        if(!await manifest.acquire())throw Error('no lease');
        build();live=true;const run=manifest.begin([pid]);
        resetGame('raid',{...run,seed:2718});proceed();
        s.raid.holding=s.raid.pads[0];settleRaid('撤离成功');
        const last=manifest.data.last;
        const after=structuredClone(manifest.data);
        manifest.settle(run.id,run.load,'撤离成功');
        const stable=JSON.stringify(after)===JSON.stringify(manifest.data);
        manifest.free();
        return {name:catalog.w3.name,samePID:pid===after.stock[0].pid,
          favorite:[!!before.stock[0].favorite,!!after.stock[0].favorite],
          wallet:[before.coins,after.coins],fee:last.fee,net:last.net,total:last.total,walletChange:last.walletChange,
          inventory:[last.before,last.after],sameReceiptStable:stable}
    }"""))
    log('abilityBeforeReload',js("""async()=>{
        await manifest.acquire();
        const run=manifest.begin([]);
        resetGame('raid',{...run,seed:2718});proceed();
        const used=abilityKit.activate();
        const saved=manifest.checkpoint([]);
        return {used,saved,localUses:s.skill.used,stats:manifest.data.stats[0]}
    }"""))
    t.reload();enter8(t)
    assert js('manifest.refresh()')
    log('afterReload', js("({reason:manifest.data.last.reason,stats:manifest.data.stats[0],flight:!!manifest.data.flight})"))
    log('pageErrors',errors)
    b.close()

r=observations['insuredReturn']
assert all(v=='rejected' for v in observations['preview'].values())
assert r['samePID'] and r['sameReceiptStable'] and all(r['favorite'])
assert r['inventory']==[1630,1630] and r['wallet']==[8158,7918] and r['fee']==240
assert r['net']==0 and r['total']==r['walletChange']==-240
assert observations['afterReload']['stats']==dict(runs=2,wins=1,uses=1)
assert not errors
print('PASS review 6')
