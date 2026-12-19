from rig8 import *
out=root.parent/'test-output'/'phase9'
if '--capture' in sys.argv:out.mkdir(parents=True,exist_ok=True)
def shot(t,name,draw=True):
 if draw:t.evaluate('render(.016)')
 if '--capture' in sys.argv:t.screenshot(path=out/(name+'.jpg'),quality=93)
def enter(t):
 t.wait_for_selector('#enterGame')
 assert t.evaluate('front.inert&&!localStorage.length&&!live')
 shot(t,'cover',False)
 t.click('#enterGame')
 t.wait_for_selector('#introGate',state='detached')
 t.evaluate("""async()=>{pref.mute=true;pref.reduced=true;pref.quality='low';await manifest.refresh();await prepare();resize();lobby.frame(performance.now())}""")
 t.wait_for_function("()=>{lobby.frame(performance.now());return front.classList.contains('live')}")
 t.evaluate('display.getContext().finish()')
 shot(t,'base',False)
def click(t,k):
 t.click('[data-do="'+k+'"]')
def launch(t,k,n):
 click(t,'mode-'+k)
 t.click('#start')
 t.wait_for_selector('#seed9')
 click(t,'deploy9-'+str(n))
 t.wait_for_function("['play','menu'].includes(state)")
 assert t.evaluate("state==='play'&&s.registered&&manifest.data.active?.id===s.run.id"),t.evaluate('[state,panel,manifest.status()]')
