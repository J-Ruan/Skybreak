// A small fixed pool keeps transient ripples out of the scene graph.
// No frame loop, pointer capture, audio or touch interception.
(()=>{
  const home=$('#front'),reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const surface=document.createElement('div');
  surface.id='wake';surface.setAttribute('aria-hidden','true');
  home.append(surface);
  const rings=Array.from({length:6},()=>surface.appendChild(document.createElement('i')));
  let index=0,x=-100,y=-100,last=-100,hit;
  document.addEventListener('pointermove',e=>{
    if(e.pointerType!=='mouse'||e.buttons||pref.reduced||reduce.matches||document.pointerLockElement)return;
    const scope=e.target.closest('#front.live,#modal.shore[open],#rack.shore[open],#introGate');
    if(!scope)return;
    const button=e.target.closest('button,summary');
    if(button!==hit){
      hit?.style.removeProperty('--gleam');
      hit=button
    }
    if(button){
      const b=button.getBoundingClientRect();
      button.style.setProperty('--gleam',Math.round(e.clientX-b.left)+'px '+Math.round(e.clientY-b.top)+'px')
    }
    if(scope!==home||home.inert||home.hidden||home.classList.contains('gallery')||modal.open||$('#rack').open)return;
    const now=performance.now();
    if(now-last<104||(e.clientX-x)**2+(e.clientY-y)**2<28**2)return;
    x=e.clientX;y=e.clientY;last=now;
    const ring=rings[index++%rings.length];
    ring.style.left=x+'px';ring.style.top=y+'px';
    ring.animate([
      {opacity:0,transform:'scale(.1)'},
      {opacity:.65,transform:'scale(.34)',offset:.24},
      {opacity:0,transform:'scale(1)'}
    ],{duration:618,easing:'ease-out'})
  },{passive:true})
})();
