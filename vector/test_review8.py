"""Adapted from the handoff probe. Red/green, contention and failed write."""
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright
import json,subprocess
def log(case,result):
 print(json.dumps(dict(case=case,observed=result),ensure_ascii=False),flush=True)
out=Path(__file__).resolve().parent/'phase8'
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=which('chromium'))
 for name,html in [('old',subprocess.check_output(['git','show','421f845:vector/Skybreak.html'])),('seven',Path('Skybreak.html').read_bytes())]:
  c=b.new_context(offline=True,viewport=dict(width=1366,height=768))
  url='https://isolated.test/Skybreak.html'
  c.route(url,lambda route:route.fulfill(content_type='text/html; charset=utf-8',body=html))
  t=c.new_page()
  t.set_default_timeout(90000)
  errors=[]
  t.on('pageerror',lambda e:errors.append(str(e)))
  js=t.evaluate
  t.goto(url)
  if name=='seven':
   assert js('front.inert && !live && !localStorage.length')
   js("window.__entered=$('#enterGame').textContent==='进入游戏'");t.keyboard.press('Enter')
   t.wait_for_selector('#introGate',state='detached')
   t.wait_for_function('document.querySelector("#dock") && document.querySelector("#dock").innerText.includes("保存")')
  t.wait_for_timeout(2500)
  t.screenshot(path=out/(name+'.jpg'),quality=91)
  log('startup-'+name,js("""()=>({start:document.querySelector('#start').innerText,button:window.__entered||false,base:!!document.querySelector('#navigation'),label:document.querySelector('#modes').innerText.slice(0,22)})"""))
  if name=='old':c.close()
 assert js('manifest.refresh()')
 log('dailyPrevious',js("""()=>{
   const d=structuredClone(manifest.data),b=d.book;
   const clock=new Date();clock.setDate(clock.getDate()-1);
   const past=career.daily(career.day(+clock));
   for(const o of past.items)o.n=career.tasks[o.id][2];
   past.until=Date.now()+3600000;
   b.previous=[past,structuredClone(past)];
   try{
     const parsed=manifest.preview(archive.pack(d)), coins=parsed.coins,xp=parsed.book.xp;
     const ids=career.prizes(parsed.book).map(v=>v.id);
     career.claim(parsed,'all');manifest.check(parsed);
     return {accepted:true,count:ids.length,unique:new Set(ids).size,coins:parsed.coins-coins,xp:parsed.book.xp-xp}
   }catch(e){return {accepted:false,error:e.message}}
 }"""))
 log('classicSearch',js("""async()=>{
   await prepare();pref.tactical=true;resetGame('classic');
   const bins=sites.filter(b=>!b.open&&b.id).slice(0,5);
   for(const o of bins)sortie.search(o);
   const d=structuredClone(manifest.data),r=sortie.receipt('战败');
   career.apply(d,r);manifest.check(d);
   return {mode:r.mode,boxes:r.boxes,eligible:career.feats.find(x=>x[0]==='walk')[3],available:career.prizes(d.book).map(p=>p.id),cumulative:d.book.awards.boxes}
 }"""))
 log('challenge',js("""()=>{
   const values=[];
   for(const sec of [179.99,180,180.01,180.49,180.51]){
    const d=structuredClone(manifest.data);d.book.xp=500;d.book.challenge=true;
    resetGame('raid',{id:uniqueId(),load:[],seed:0});s.time=sec;
    for(const o of sites.filter(b=>!b.open&&b.id).slice(0,3))sortie.search(o);
    const r=sortie.receipt('撤离成功');career.apply(d,{...r,challenge:true});
    values.push({time:sec,shown:r.duration,earned:!!d.book.awards.sprint})
   }return values
 }"""))
 print(js('''async()=>{
   const d=structuredClone(manifest.data),b=d.book;
   for(let i=0;i<4;i++){
    resetGame('classic');sites.filter(o=>o.id&&!o.open).slice(0,5).forEach(sortie.search);
    career.apply(d,sortie.receipt('战败'))
   }
   if(b.awards.boxes||b.awards.search)throw Error('classic');
   resetGame('raid',{id:uniqueId(),load:[],seed:0});sites.filter(o=>o.id&&!o.open).slice(0,5).forEach(sortie.search);
   career.apply(d,sortie.receipt('阵亡'));if(b.awards.search!==5)throw Error('raid');
   const bad=structuredClone(manifest.data);
   for(const key of [20240230,20251232,20341301]){
     bad.book.daily=career.daily(key);let rejected=false;
     try{manifest.preview(archive.pack(bad))}catch{rejected=true}
     if(!rejected)throw Error('invalid day')
   }
   return JSON.stringify({case:'classic20',observed:'PASS raid-only and invalid dates'})
 }'''))
 assert not errors,errors
 log('pageErrors',errors)
 b.close()
