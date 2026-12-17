function workshopHTML(id,cfg,slot,news){
  const g=derive(id,cfg),base=derive(id,bench.read(id));
  const row=(label,read,unit='',less=false)=>{
    const a=read(base),b=read(g),change=round((b-a)*100)/100;
    return '<div><span>'+label+'</span><b>'+b+unit+'</b><em class="'+(!change?'':(less?b<a:b>a)?'gain':'cost')+'">'+(change>0?'+':'')+(change||'—')+'</em></div>'
  };
  const mass=v=>+(catalog['w'+id].kg+Object.values(v.cfg).reduce((x,k)=>x+parts[k].kg,0)).toFixed(2);
  return '<div class="role">改装工坊　/　预览</div><h2>'+g.name+'</h2>'+
    '<div class="benchRows">'+row('弹匣',v=>v.mag,' 发')+row('换弹',v=>+v.load.toFixed(2),' s',true)+
    row('后坐',v=>round(v.kick*10000),'',true)+row('举镜',v=>round(v.ads*100),'%')+row('听距',v=>round(v.noise),' m',true)+
    row('空重',mass,' kg',true)+row('倍率',v=>v.power,'×')+'</div>'+
    '<div class="mounts">'+Object.entries(sockets).map(([k,n])=>'<button data-socket="'+k+'" class="'+(slot===k?'lit':'')+'">'+n+'<small>'+(parts[cfg[k]]?.name||'原厂')+'</small></button>').join('')+'</div>'+
    '<div class="schemes">'+[1,2,3].map(i=>'<div><button data-plan="'+i+'">方案 '+i+'</button><button data-store="'+i+'">存入</button></div>').join('')+'</div>'+
    '<div class="schemes"><button data-trial>进靶场</button><button data-restore>还原原厂</button><button data-cancel>取消预览</button></div><output>'+news+'</output>'
}
function fittingCards(id,cfg,slot){
  return [{key:'',name:'原厂',tip:'卸下改装件'},...Object.values(parts).filter(m=>m.slot===slot)].map(m=>{
    const valid=!m.key||compatible(id,m.key);
    return '<button data-mod="'+m.key+'" aria-pressed="'+((cfg[slot]||'')===m.key)+'" '+(valid?'':'disabled')+'><b>'+m.name+'</b><span>'+(valid?m.tip:'不兼容')+'</span></button>'
  }).join('')
}
