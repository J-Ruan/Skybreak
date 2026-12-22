from pathlib import Path
base=Path('tests/storm_projection.py').read_text().split('  print(js')[0]
exec(base+"""
  print(js(\"\"\"()=>[...document.querySelectorAll('body *')].filter(el=>{
    const r=el.getBoundingClientRect(),g=getComputedStyle(el);
    return g.visibility==='visible'&&r.x<150&&r.right>=150&&r.top<70&&r.bottom>=70
  }).map(o=>[o.tagName,o.id,o.className,getComputedStyle(o).background.slice(0,90)])\"\"\"))
  print(js("Array.from(content.children,x=>[x.nodeName,x.className,x.offsetTop,x.offsetHeight,getComputedStyle(x).boxShadow])"))
  for i,rule in enumerate(['#modal #content>h2{visibility:hidden}', '#modal #content>footer{visibility:hidden}', '#modal #content>.uxScroll{visibility:hidden}', '#modal #content>.briefArt{visibility:hidden}', '#modal #content{background:none!important;border:0!important;box-shadow:none!important}']):
   t.add_style_tag(content=rule)
   t.screenshot(path=out/('layer%d.jpg'%i))
 finally:
  print(info['errors'])
  b.close()
''')
""")
