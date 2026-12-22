from pathlib import Path
base=Path('tests/storm_slice.py').read_text().split("  snap('01')")[0]
exec(base+'''
  snap("01")
  hit('#start');wait("document.body.dataset.station==='port'")
  t.wait_for_timeout(720)
  snap("07")
  print(js("""()=>[document.elementsFromPoint(150,70).map(o=>o.id),...[modal,content,cv,front].map(n=>{
  const s=getComputedStyle(n);return [n.id,s.position,s.display,s.visibility,s.background,s.filter,s.boxShadow,n.getBoundingClientRect().toJSON()]})]"""))
  print(js("""()=>{
  const render=display.render;window.colors=[];
  display.render=function(s,c){const val=render.apply(this,arguments);if(!colors.length){
   const gl=this.getContext(),arr=new Uint8Array(4);
   for(let i=0;i<10;i++){
    gl.readPixels(150,gl.drawingBufferHeight-(.05+.1*i)*gl.drawingBufferHeight,1,1,gl.RGBA,gl.UNSIGNED_BYTE,arr);
    colors.push([...arr])
   }
   console.log(c.view);
  }return val}
  }"""))
  wait('colors.length>0');print(js('colors'))
  print(js("""()=>[getComputedStyle(modal,'::backdrop').background,getComputedStyle(modal,'::backdrop').backdropFilter,getComputedStyle(document.querySelector('.briefArt')).display, document.querySelector('.briefArt').getBoundingClientRect().toJSON(),getComputedStyle(modal).opacity]"""))
  for i,rule in enumerate(['#modal[open]::backdrop{background:none!important}', '#modal[open]{background:none!important}', '#content{box-shadow:none!important}','#modal[open]{overflow:visible!important}']):
   t.add_style_tag(content=rule)
   t.screenshot(path=out/('css%d.jpg'%i))
  t.add_style_tag(content='#modal[open][data-screen=outfit]{visibility:hidden!important}#modal[open]::backdrop{background:none!important}')
  t.screenshot(path=out/'gl.jpg')
 finally:
  print(info['errors'])
  b.close()
''')
