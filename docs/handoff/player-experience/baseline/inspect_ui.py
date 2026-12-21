"""Diagnostic only. Run against a clean 6b98ca0 checkout from its root."""
import sys
sys.path.insert(0,'tests')
from rig8 import rig
with rig((1920,1080)) as (t,js,_):
 js('()=>{pref.mute=true;pref.reduced=true;lobby.frame(performance.now());lobby.update()}')
 def count(id):
  print(id,js("""sel=>{
   let e=document.querySelector(sel),v=e.innerText;
   let b=e.getBoundingClientRect(),btns=Array.from(e.querySelectorAll("button")).filter(x=>x.offsetWidth&&x.offsetHeight)
   return {len:v.replace(/\\s+/g,'').length,sample:v.slice(0,70),buttons:btns.length,height:e.scrollHeight,visible:e.clientHeight,launch:btns.filter(x=>x.dataset.do==='launchRaid').map(x=>[x.innerText,x.getBoundingClientRect().top])}
   }""",id),flush=True)
 js("modeAction('mode-team')"); count('#front');print(js('document.querySelector("#identity").innerText'),flush=True)
 t.click('[data-do=guide]');count('#modal');t.keyboard.press('Escape')
 t.click('[data-do=mode-raid]');t.click('#start');t.wait_for_selector('#seed');count('#modal')
