// A single transparent top layer crosses native dialogs without moving focus.
// Never consume a pointer event or animate during play, drags or reduced motion.
(()=>{
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const surface=document.createElement('div');
  surface.id='wake';surface.setAttribute('aria-hidden','true');
  const floating=typeof surface.showPopover==='function';
  if(floating)surface.popover='manual';
  document.body.append(surface);
  const rings=Array.from({length:6},()=>surface.appendChild(document.createElement('i')));
  let index=0,x=-100,y=-100,last=-100,hit,layer=null;
  function clear(){
    if(!layer)return;
    for(const ring of rings)for(const a of ring.getAnimations())a.cancel();
    if(floating&&surface.matches(':popover-open'))surface.hidePopover();
    hit?.style.removeProperty('--gleam');
    hit=layer=null;last=-100
  }
  // Opening a dialog can change top-layer order. Clean up transient feedback
  // on navigation, including the cover fade and the transition to a match.
  const observer=new MutationObserver(clear);
  for(const el of document.querySelectorAll('dialog'))observer.observe(el,{attributes:true,attributeFilter:['open']});
  observer.observe($('#front'),{attributes:true,attributeFilter:['inert','hidden']});
  document.addEventListener('pointerdown',clear,{passive:true,capture:true});
  document.addEventListener('keydown',clear,{capture:true});
  document.addEventListener('pointermove',e=>{
    if(e.pointerType!=='mouse'||e.buttons||pref.reduced||reduce.matches||document.pointerLockElement)return;
    const gate=$('#introGate'),host=gate||$('#layout7[open]')||$('#rack.shore[open]')||$('#modal.shore[open]')||$('#front.live');
    if(!host||host.inert||host.hidden||host.classList.contains('leaving')||
       (!gate&&state!=='menu'&&state!=='result'))return;
    if(layer!==host){
      clear();layer=host;
      if(!floating&&host.tagName==='DIALOG')host.prepend(surface);
      else if(!floating)document.body.append(surface)
    }
    const button=e.target.closest('button,summary');
    if(button!==hit){
      hit?.style.removeProperty('--gleam');
      hit=button
    }
    if(button){
      const b=button.getBoundingClientRect();
      button.style.setProperty('--gleam',Math.round(e.clientX-b.left)+'px '+Math.round(e.clientY-b.top)+'px')
    }
    const now=performance.now();
    if(now-last<104||last>0&&(e.clientX-x)**2+(e.clientY-y)**2<28**2)return;
    x=e.clientX;y=e.clientY;last=now;
    if(floating&&!surface.matches(':popover-open'))surface.showPopover();
    const ring=rings[index++%rings.length];
    const bounds=surface.getBoundingClientRect();
    ring.style.left=(x-bounds.left)+'px';ring.style.top=(y-bounds.top)+'px';
    ring.animate([
      {opacity:0,transform:'scale(.1)'},
      {opacity:.62,transform:'scale(.34)',offset:.24},
      {opacity:0,transform:'scale(1)'}
    ],{duration:610,easing:'ease-out'})
  },{passive:true})
})();
