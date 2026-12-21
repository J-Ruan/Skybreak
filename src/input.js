// Coordinates in each orientation are normalized centers in the safe rect.
// Editor and actual gameplay share the same resolver and minimum hit sizes.
// CSS pixels, independent of the WebGL scale. Reserve space for the
// largest caption even when radio is quiet, before any pointer is captured.
function instrumentScale(width,height){
  return clamp(min(width/1370,height/789),width<height?.75:.63,1.75)
}
const touchPlan=(()=>{
  const keys={fire:'开火',aim:'瞄准',reload:'换弹',use:'互动',skill:'技能'};
  const fixed={pad:'#pad',jump:'[data-touch=jump]',crouch:'[data-touch=crouch]',swap:'[data-touch=swap]',
    dash:'[data-touch=dash]',medicine:'[data-touch=medicine]',more:'[data-touch=more]',pause:'[data-do=pause]',
    pack:'#packKey,#commands9 [data-key=KeyB]',map:'#commands9 [data-key=KeyM],#mapTouch',
    gate:'[data-touch=gate],#commands9 [data-key=KeyG],#commands9 [data-key=Enter]',
    abort:'#abortAbility',station:'[data-touch=station]',ride:'#ride8',yard:'#yard8'};
  const editable={fire:'[data-touch=fire]',aim:'[data-touch=aim]',reload:'[data-touch=reload]',
    use:'[data-touch=use],#commands9 [data-key=KeyF]',skill:'#ability'};
  const names={pad:'移动',jump:'跳',crouch:'蹲',swap:'切枪',dash:'冲刺',medicine:'治疗',more:'更多',pause:'暂停',pack:'背包',map:'地图',gate:'切换',abort:'取消',station:'设施',ride:'上车',yard:'试驾'};
  const orientation=()=>innerWidth<innerHeight?'portrait':'landscape';
  const def=()=>({hand:'right',size:1,alpha:.9,positions:{}});
  function read(dir){
    const raw=pref.layout7?.[dir],v=def();
    if(!raw)return v;
    if(raw.hand==='left')v.hand='left';
    if([.9,1,1.15].includes(raw.size))v.size=raw.size;
    if(Number.isFinite(raw.alpha))v.alpha=clamp(raw.alpha,.4,1);
    for(const k of Object.keys(keys)){
      const q=raw.positions?.[k];
      if(Array.isArray(q)&&q.length===2&&q.every(n=>Number.isFinite(n)&&n>=0&&n<=1))v.positions[k]=q.slice()
    }
    return v
  }
  const overlaps=(a,b)=>abs(a.x-b.x)<(a.w+b.w)/2+2&&abs(a.y-b.y)<(a.h+b.h)/2+2;
  const valid=(q,list)=>!list.some(p=>overlaps(q,p));
  function compute(v){
    const metrics=$('#safe7').getBoundingClientRect(),{left,top,width:w,height:h}=metrics;
    const portrait=orientation()==='portrait',flip=v.hand==='left',points={};
    const gap=4,unit=max(44,min(floor(min(w/(portrait?6.2:9),(h-96)/4))-gap,round((portrait?min(60,w*.14):min(64,h*.139))*v.size)));
    const d=unit+gap,pad=min(2*d-5,max(68,w*.28)),foot=portrait?94:47;
    const at=(k,x,y,width=unit,height=width)=>{
      points[k]={x:flip?w-x:x,y,w:width,h:height}
    };
    const bottom=h-foot-unit/2,edge=w-unit/2,other=unit/2;
    const grid=(k,x,y)=>at(k,edge-x*d,bottom-y*d);
    grid('fire',1,1);grid('aim',1,2);grid('reload',2,0);
    grid('use',0,2);grid('skill',2,1);grid('jump',0,1);
    grid('crouch',0,0);grid('swap',1,0);grid('medicine',2,2);
    at('pad',pad/2,h-foot-pad/2,pad);
    const start=h-foot-pad-gap-unit/2;
    at('dash',other,start);at('ride',other+d,start);
    at('map',other,start-d);at('pack',other+d,start-d);
    at('pause',edge,other);at('more',edge,other+d);
    // Place optional actions in the closest available edge slot, accounting
    // for compact landscape screens with two separate top corners.
    const W=innerWidth,H=innerHeight,sc=instrumentScale(W,H);
    const center={x:W/2-left,y:H/2-top,w:56,h:56};
    const guards=[];
    function strip(label,width,y,height,x=W/2){
      guards.push({label,x:x-left,y:y-top,w:width,h:height})
    }
    const lane=min(W-16,portrait?max(180,min(W-112,320)):max(204,min(W-6*d-32,344)));
    const alertY=portrait?min(H*.37,H/2-60):min(H/2-46,182*sc);
    // Keep the map opposite Pause. With two short columns the map and bag
    // buttons would otherwise sit across its lower rows. Move just those
    // two fixed controls to a column between the map and the clock.
    const sideEdge=flip?W-left-w:left;
    const mapTop=max(top,(portrait?116:15)*sc);
    let mapSize=(portrait?118:161)*sc;
    if(!portrait&&mapTop+mapSize+2>top+points.map.y-unit/2){
      const column=W/2-204*sc-unit-3-sideEdge;
      if(column>unit&&2*d<=start-unit/2){
        at('map',column+unit/2,other);at('pack',column+unit/2,other+d);
        mapSize=min(mapSize,column-3,top+start-unit/2-mapTop-3)
      }
    }
    const mapX=flip?W-sideEdge-mapSize:sideEdge;
    const radar={x:mapX,y:mapTop,size:mapSize};
    const hintY=portrait&&H*.58+17*sc>=top+min(points.use.y,points.pack.y)-unit/2
      ?H/2-40:H*(portrait?.58:.69);
    const caption={width:lane,y:alertY,radar,hintY};
    const headH=max(60,115*sc),lowH=(portrait?151:77)*sc;
    strip('计时与任务',max(lane,(portrait?282:408)*sc),headH/2,headH);
    strip('警告字幕',lane,alertY,24+18*sc);
    strip('交互进度',min(lane,290*sc),H/2+sc*52,sc*66);
    strip('行动提示',lane,hintY,40*sc);
    strip('接应进度',260*sc,H/2-120*sc,44*sc);
    strip('弹量栏',portrait?W:300*sc,H-lowH/2,lowH);
    strip('生命值',221*sc,H-53*sc,68*sc,116*sc);
    strip('编辑栏',W,top+h-foot/2,foot);
    guards.push({...center,label:'准星'});
    strip('雷达',mapSize,mapTop+mapSize/2,mapSize,mapX+mapSize/2);

    const within=q=>q.x>=q.w/2&&q.x<=w-q.w/2&&q.y>=q.h/2&&q.y<=h-q.h/2;
    function edgeSlot(k,right){
      const used=Object.values(points);
      let fallback;
      for(let col=0;col<floor(w/d);col++)for(let row=0;row<floor(h/d);row++){
        const x=right?edge-col*d:other+col*d;
        const q={x:flip?w-x:x,y:other+row*d,w:unit,h:unit};
        if(!valid(q,[center,...used]))continue;
        if(valid(q,guards)){points[k]=q;return}
        fallback??=q
      }
      if(fallback)points[k]=fallback
    }
    edgeSlot('gate',true);edgeSlot('station',false);edgeSlot('abort',true);// Trial driving is exclusive with facilities in the training bay.
    points.yard={...points.map};
    // Reconcile old layouts locally. Keep a valid simultaneous swap, and
    // only fall back for keys that collide or depend on a rejected move.
    const keep={...points},wanted={...points},rejected={};
    function conflict(k,q,set){
      if(!within(q))return '屏幕边缘';
      const zone=guards.find(b=>overlaps(q,b));
      if(zone)return zone.label;
      const other=Object.keys(set).find(id=>id!==k&&overlaps(q,set[id]));
      return other?(keys[other]||names[other]):''
    }
    for(const [k,[x,y]] of Object.entries(v.positions)){
      const q=wanted[k];
      wanted[k]={...q,x:clamp(x*w,q.w/2,w-q.w/2),y:clamp(y*h,q.h/2,h-q.h/2)}
    }
    // An invalid legacy key must not displace a neighbouring legal one
    // before its own HUD conflict has been discarded.
    for(const k of Object.keys(v.positions)){
      const reason=conflict(k,wanted[k],{});
      if(reason){rejected[k]=reason;wanted[k]=keep[k]}
    }
    for(let pass=0;pass<5;pass++){
      let changed=false;
      for(const k of Object.keys(keys)){
        if(wanted[k]===keep[k])continue;
        const reason=conflict(k,wanted[k],wanted);
        if(!reason)continue;
        rejected[k]=reason;wanted[k]=keep[k];changed=true
      }
      if(!changed)break
    }
    return {left,top,w,h,unit,points:wanted,invalid:!!Object.keys(rejected).length,
            center,guards,caption,rejected,reason:(k,q)=>conflict(k,q,wanted)}
  }
  function position(el,q,r,alpha){
    if(!el||!q)return;
    el.classList.add('placed7');
    const css=el.style;
    css.setProperty('--px',r.left+q.x-q.w/2+'px');css.setProperty('--py',r.top+q.y-q.h/2+'px');
    css.setProperty('--pw',q.w+'px');css.setProperty('--ph',q.h+'px');
    css.setProperty('--opacity',alpha)
  }
  let caption,dirty=true,previous='',editor,working,record,drag,dir,lastBar;
  function mark(){dirty=true}
  function frame(){
    if(!touch())return;
    const m=s.match,dead=m?.me.dead||s.team?.me.dead,air=m?.me.air;
    const mode=(dead?'observe':air?'air':s.driver?'drive':'walk')+s.mode;
    if(mode!==previous||lastBar!==m?.bar){
      if(previous&&mode!==previous)resetInput();
      overlay.dataset.control=dead?'observe':air?'air':s.driver?'drive':'walk';
      overlay.dataset.game=s.mode;
      $('#mapTouch').hidden=!!(s.team||s.lab||m);
      $('#stormTouch').hidden=!!(s.team||s.lab||m);
      previous=mode;lastBar=m?.bar;dirty=true
    }
    if(!dirty)return;
    dirty=false;
    const v=read(orientation()),r=compute(v);
    caption=r.caption;
    overlay.classList.toggle('southpaw',v.hand==='left');
    for(const [k,sel] of Object.entries({...fixed,...editable})){
      for(const el of $$(sel)){
        if(!el.hasAttribute('aria-label'))el.setAttribute('aria-label',keys[k]||names[k]);
        position(el,r.points[k],r,v.alpha)
      }
    }
  }
  function clear(){lastBar=undefined;previous='';mark()}
  function open(){
    Sound.stopPreview();resetInput();
    editor=$('#layout7');dir=orientation();working=read(dir);record=[];drag=null;
    editor.showModal();paint('拖动橙框，避开字幕、弹量与灰色按键。')
  }
  function paint(hint=''){
    const v=working,r=compute(v);
    if(r.invalid){
      for(const k of Object.keys(r.rejected))delete v.positions[k];
      const k=Object.keys(r.rejected)[0];
      hint=keys[k]+'与'+r.rejected[k]+'冲突，已预览修正，取消不写入。'
    }
    editor.innerHTML='<div class="layoutStage"></div><div class="layoutTools">'+
      '<strong>'+(dir==='portrait'?'竖屏':'横屏')+'布局</strong>'+
      '<button data-edit="hand">'+(v.hand==='left'?'左手':'右手')+'</button>'+
      '<button data-edit="size">尺寸 '+round(v.size*100)+'%</button>'+
      '<button data-edit="alpha">透明度 '+round(100-v.alpha*100)+'%</button>'+
      '<button data-edit="undo" '+(record.length?'':'disabled')+'>撤销</button>'+
      '<button data-edit="reset">本方向默认</button><button data-edit="cancel">取消</button>'+
      '<button data-edit="save">保存</button></div><output aria-live="polite"></output>';
    const stage=editor.firstElementChild;
    const footer=r.guards.find(g=>g.label==='编辑栏');
    for(const zone of r.guards){
      if(!['警告字幕','弹量栏'].includes(zone.label))continue;
      const y=zone.y-zone.h/2;
      const height=min(zone.h,footer.y-footer.h/2-y);
      if(height<18)continue;
      const guide=document.createElement('div');
      guide.className='reserved7';guide.textContent=zone.label;
      guide.style.cssText='left:'+(zone.x+r.left-zone.w/2)+'px;top:'+(y+r.top)+'px;width:'+zone.w+'px;height:'+height+'px';
      stage.append(guide)
    }
    for(const [k,q] of Object.entries(r.points)){
      // Map and test drive are mutually exclusive and share a slot.
      if(k==='yard')continue;
      const el=document.createElement(keys[k]?'button':'span');
      el.textContent=k==='map'?'地图 / 试驾':keys[k]||names[k];stage.append(el);position(el,q,r,v.alpha);
      if(!keys[k])continue;
      el.dataset.move=k;
      el.onpointerdown=e=>{
        if(drag)return;
        el.setPointerCapture(e.pointerId);
        drag={i:e.pointerId,x:e.clientX-q.x,y:e.clientY-q.y};
        el.classList.add('moving')
      };
      const place=(x,y,finish)=>{
        const next={...q,x:clamp(x,q.w/2,r.w-q.w/2),y:clamp(y,q.h/2,r.h-q.h/2)};
        const reason=r.reason(k,next),ok=!reason;
        editor.querySelector('output').textContent=ok?'松手放置'+keys[k]:'请避开'+reason;
        position(el,next,r,1);el.classList.toggle('conflict',!ok);
        if(!finish)return;
        if(!ok){
          paint('与'+reason+'冲突，已撤回。');
          editor.querySelector('[data-move='+k+']').focus({preventScroll:true});return
        }
        stash();working.positions[k]=[next.x/r.w,next.y/r.h];paint('已移动'+keys[k]+'，保存后生效。');
        editor.querySelector('[data-move='+k+']').focus({preventScroll:true})
      };
      el.onpointermove=e=>{if(drag?.i===e.pointerId)place(e.clientX-drag.x,e.clientY-drag.y,false)};
      el.onpointerup=e=>{if(drag?.i===e.pointerId){const d=drag;drag=null;place(e.clientX-d.x,e.clientY-d.y,true)}};
      el.onpointercancel=el.onlostpointercapture=e=>{if(drag?.i===e.pointerId){drag=null;paint('本次移动已取消')}};
      el.onkeydown=e=>{
        const d={ArrowLeft:[-5,0],ArrowRight:[5,0],ArrowUp:[0,-5],ArrowDown:[0,5]}[e.code];
        if(d){e.preventDefault();place(q.x+d[0],q.y+d[1],true)}
      }
    }
    editor.querySelector('output').textContent=hint
  }
  function stash(){record.push(structuredClone(working));if(record.length>30)record.shift()}
  function close(save){
    if(save){
      const data={...pref.layout7};
      const r=compute(working);
      if(r.invalid){paint();return}
      data[dir]=structuredClone(working);
      pref.layout7=data;options7.saveChange()
    }
    drag=null;editor.close();editor.replaceChildren();mark();resetInput();
    $('[data-do=layout]')?.focus()
  }
  function setup(){
    document.body.insertAdjacentHTML('beforeend','<div id="safe7"></div><dialog id="layout7" aria-label="编辑触控布局"></dialog>');
    editor=$('#layout7');
    editor.oncancel=e=>{e.preventDefault();close(false)};
    editor.onclick=e=>{
      const k=e.target.dataset.edit;if(!k||drag)return;
      if(k==='save'||k==='cancel'){close(k==='save');return}
      if(k==='undo'){if(record.length)working=record.pop()}
      else{
        stash();
        if(k==='reset')working=def();
        if(k==='hand'){working.hand=working.hand==='left'?'right':'left';working.positions={}}
        if(k==='size')working.size=working.size===1?1.15:working.size===1.15?.9:1;
        if(k==='alpha')working.alpha=working.alpha>.8?.7:working.alpha>.5?.45:1
      }
      paint();
      const next=editor.querySelector('[data-edit='+k+']');
      (next.disabled?editor.querySelector('[data-edit=reset]'):next).focus({preventScroll:true})
    };
    // Safe area and zoom can change without a window orientation event.
    const geometry=()=>{
      const b=$('#safe7').getBoundingClientRect();
      return [innerWidth,innerHeight,b.x,b.y,b.width,b.height].join('/')
    };
    let last=geometry();
    const reflow=()=>{
      const size=geometry();if(last===size)return;
      last=size;
      mark();
      if(!editor.open)return;
      drag=null;
      if(dir!==orientation()){dir=orientation();working=read(dir);record=[];paint('方向已改变，已载入该方向上次保存的布局。')}
      else paint()
    };
    window.addEventListener('resize',reflow);
    new ResizeObserver(reflow).observe($('#safe7'))

  }
  return {mark,clear,setup,frame,open,read,compute,caption:()=>caption}
})();
