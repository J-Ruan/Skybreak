// Coordinates in each orientation are normalized centers in the safe rect.
// Editor and actual gameplay share the same resolver and minimum hit sizes.
// CSS pixels, independent of the WebGL scale. Reserve space for the
// largest caption even when radio is quiet, before any pointer is captured.
function instrumentScale(width,height){
  return clamp(min(width/1370,height/789),width<height?.75:.63,1.75)*pref.hudZoom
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
      const a=raw.overrides?.[k];
      if(Number.isFinite(a)&&a>=.4&&a<=1)(v.overrides??={})[k]=a;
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
    const pauseY=other+(portrait?72:0);
    at('pause',edge,pauseY);at('more',edge,pauseY+d);
    // Place optional actions in the closest available edge slot, accounting
    // for compact landscape screens with two separate top corners.
    const W=innerWidth,H=innerHeight,sc=instrumentScale(W,H);
    const center={x:W/2-left,y:H/2-top,w:56,h:56};
    const guards=[];
    function strip(label,width,y,height,x=W/2){
      guards.push({label,x:x-left,y:y-top,w:width,h:height})
    }
    const side=max(left,W-left-w);
    const lane=min(W-16,portrait?max(180,min(W-112,320)):min(W-6*d-2*side,344));
    const alertY=portrait?min(H*.37,H/2-92):min(H/2-46,182*sc);
    // Keep the map opposite Pause. With two short columns the map and bag
    // buttons would otherwise sit across its lower rows. Move just those
    // two fixed controls to a column between the map and the clock.
    const sideEdge=flip?W-left-w:left;
    const mapTop=portrait?top+max(76,116*sc):top;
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
    // Driving has separate fixed controls on the right, regardless of the walking preset.
    const driveMap={...radar,x:left};
    const narrow=!portrait&&w<640;
    const inset=portrait||narrow?unit+5:2*d+2;
    const missionWidth=portrait?min(158,w-mapSize-unit-10):min(144,W/2-99-inset-(flip?left:W-left-w));
    const missionX=flip?left+inset:left+w-inset-missionWidth;
    const missionY=portrait?mapTop+18:top+3;
    const bottomY=top+h;
    const infoY=top+max(43,sc*59);
    const infoW=min(w-8,max(188,288*sc));
    strip('区域与任务',missionWidth,missionY+max(20,26*sc),max(40,52*sc),missionX+missionWidth/2);
    strip('得分与天气',infoW,infoY+11,22);
    if(portrait)strip('区域栏',w,mapTop+mapSize+10,20,left+w/2);
    const hintY=portrait&&H*.58+17*sc>=top+min(points.use.y,points.pack.y)-unit/2
      ?H/2-40:H*(portrait?.58:.69);
    const caption={width:lane,y:alertY,radar,driveMap,hintY,missionX,missionY,missionWidth,
      infoY,infoW,top,bottomY,left,right:left+w};
    const headH=top+max(60,111*sc),lowH=H-bottomY+(portrait?94:max(47,77*sc));
    strip('计时与任务',max(lane,(portrait?282:408)*sc),headH/2,headH);
    strip('警告字幕',lane,alertY,24+18*sc);
    strip('靶场报告',266*sc,top+102*sc,104*sc);
    strip('交互进度',min(lane,290*sc),H/2+sc*52,sc*66);
    strip('行动提示',lane,hintY,40*sc);
    strip('接应进度',260*sc,H/2-120*sc,44*sc);
    strip('弹量栏',portrait?W:300*sc,H-lowH/2,lowH);
    strip('生命值',221*sc,bottomY-24,47,left+111*sc);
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
    if(portrait){
      edgeSlot('gate',true);edgeSlot('station',false);edgeSlot('abort',true)
    }else{
      // Keep the column beside Pause available for context actions. Its
      // distance to the task panel is independent of the warning width.
      if(narrow){
        at('gate',edge-d,other+44);at('abort',edge-2*d,other+44)
      }else{
        at('gate',edge-d,other);at('abort',edge-d,other+d)
      }
      edgeSlot('station',false)
    }// Trial driving is exclusive with facilities in the training bay.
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
  // A slider drag is one edit. Keep the native range node and focus throughout.
  const opacity=(v,k)=>v.overrides?.[k]??v.alpha;
  const percent=a=>round((1-a)*100);
  let sheet,sliding,saving=false,opened;
  function endSlide(cancel=false){
    if(!sliding)return;
    const before=sliding.before;
    sliding=null;
    if(cancel)working=before;
    else if(JSON.stringify(before)!==JSON.stringify(working))stash(before);
    if(sheet)preview()
  }
  function dismiss(){
    endSlide(true);
    sheet=null;paint('预览未写入，点保存后生效。');
    editor.querySelector('[data-edit=alpha]').focus({preventScroll:true})
  }
  function preview(){
    const key=sheet.querySelector('select').value;
    const n=percent(opacity(working,key)),solo=key!=='all'&&working.overrides?.[key]!=null;
    const range=sheet.querySelector('input');
    range.value=n;range.setAttribute('aria-valuetext',n+'% 透明');
    sheet.querySelector('b').textContent=n+'%';
    sheet.querySelector('small').textContent=key==='all'?'全局 · 单独设置的按键不变':solo?'已单独设置':'跟随全部';
    sheet.querySelector('[data-fade=follow]').disabled=!solo;
    sheet.querySelector('[data-fade=undo]').disabled=!record.length;
    for(const el of sheet.querySelectorAll('.sampleKey')){
      el.dataset.face=key==='all'?'pause':key;
      el.textContent=keys[key]||'暂停';
      el.style.setProperty('--opacity',opacity(working,key))
    }
    for(const el of editor.querySelectorAll('.layoutStage .placed7')){
      el.style.setProperty('--opacity',opacity(working,el.dataset.face))
    }
    editor.querySelector('[data-edit=alpha]').textContent='透明度 '+percent(working.alpha)+'%'
  }
  function fade(){
    if(sheet)return;
    sheet=document.createElement('section');
    sheet.className='fadePanel';
    sheet.setAttribute('aria-label','按键透明度');
    sheet.innerHTML='<header>按键透明度 <small></small></header>'+
      '<div class="fadePick"><select aria-label="透明度目标"><option value="all">全部按键</option>'+
      Object.entries(keys).map(([k,v])=>'<option value="'+k+'">'+v+'</option>').join('')+
      '</select><button data-fade="follow">跟随全部</button><b aria-live="polite"></b></div>'+
      '<div class="fadeRail"><button data-fade="minus" aria-label="减少 1%">−</button>'+
      '<input type="range" min="0" max="60" step="1" aria-label="按键透明度" aria-describedby="fadeInfo">'+
      '<button data-fade="plus" aria-label="增加 1%">＋</button></div>'+
      '<div id="fadeInfo">0% 不透明，数值越大越淡　上限 60%</div>'+
      '<div class="fadeCompare"><div><span class="sampleKey"></span>亮处</div><div><span class="sampleKey"></span>暗处</div></div>'+
      '<footer><button data-fade="undo">撤销</button><button data-fade="reset">仅重置透明度</button><button data-fade="done">返回布局</button></footer>';
    for(const el of editor.children)el.inert=true;
    editor.append(sheet);
    const select=sheet.querySelector('select'),range=sheet.querySelector('input');
    function apply(n){
      const key=select.value;
      if(!Number.isInteger(n)||n<0||n>60||n===percent(opacity(working,key)))return;
      if(!sliding)stash();
      if(key==='all')working.alpha=(100-n)/100;
      else (working.overrides??={})[key]=(100-n)/100;
      preview()
    }
    range.onpointerdown=e=>{
      if(sliding||!e.isPrimary){e.preventDefault();return}
      sliding={id:e.pointerId,before:structuredClone(working)}
    };
    range.oninput=()=>apply(range.valueAsNumber);
    range.onpointerup=e=>{if(sliding?.id===e.pointerId)endSlide()};
    range.onpointercancel=range.onlostpointercapture=e=>{if(sliding?.id===e.pointerId)endSlide(true)};
    range.onblur=()=>endSlide(true);
    select.onchange=()=>{endSlide(true);preview()};
    sheet.onclick=e=>{
      const cmd=e.target.dataset.fade;if(!cmd||sliding)return;
      if(cmd==='done'){dismiss();return}
      if(cmd==='minus'||cmd==='plus'){apply(range.valueAsNumber+(cmd==='plus'?1:-1));return}
      if(cmd==='undo'){if(record.length)working=record.pop()}
      else{
        stash();
        if(cmd==='follow')delete working.overrides[select.value];
        if(cmd==='reset'){working.alpha=def().alpha;delete working.overrides}
      }
      if(working.overrides&&!Object.keys(working.overrides).length)delete working.overrides;
      preview();if(e.target.disabled)range.focus({preventScroll:true})
    };
    preview();range.focus({preventScroll:true})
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
    if(!touch()){dirty=true;return}
    if(caption?.W!==innerWidth||caption?.H!==innerHeight)dirty=true;
    const m=s.match,dead=m?.me.dead||s.team?.me.dead,air=m?.me.air;
    const mode=(dead?'observe':air?'air':s.driver?'drive':'walk')+s.mode;
    if(mode!==previous||lastBar!==m?.bar){
      if(previous&&mode!==previous)resetInput();
      overlay.dataset.control=dead?'observe':air?'air':s.driver?'drive':'walk';
      overlay.dataset.game=s.mode;
      $('#mapTouch').hidden=!!(s.team||s.lab||s.hunt||m);
      $('#stormTouch').hidden=!!(s.team||s.lab||s.hunt||m);
      previous=mode;lastBar=m?.bar;dirty=true
    }
    if(!dirty)return;
    dirty=false;
    const v=read(orientation()),r=compute(v);
    caption={...r.caption,W:innerWidth,H:innerHeight};
    // Static screen-space exclusions, refreshed only at a layout change.
    caption.keys=Object.values(r.points).map(q=>({...q,x:q.x+r.left,y:q.y+r.top}));
    const sign=$('#roadSign');
    if(sign){
      const classic=s.mode==='classic';
      sign.style.setProperty('--wx',(innerWidth/2-caption.infoW/2)+'px');
      sign.style.setProperty('--wy',(classic?caption.infoY:caption.infoY+max(19,25*instrumentScale(innerWidth,innerHeight)))+'px');
      sign.style.setProperty('--ww',caption.infoW*(classic?.5:1)+'px')
    }
    overlay.classList.toggle('southpaw',v.hand==='left');
    for(const [k,sel] of Object.entries({...fixed,...editable})){
      for(const el of $$(sel)){
        if(!el.hasAttribute('aria-label'))el.setAttribute('aria-label',keys[k]||names[k]);
        el.dataset.face=k;position(el,r.points[k],r,opacity(v,k))
      }
    }
  }
  function clear(){lastBar=undefined;previous='';mark()}
  function open(){
    Sound.stopPreview();resetInput();
    editor=$('#layout7');dir=orientation();working=read(dir);record=[];drag=null;
    opened=JSON.stringify(pref.layout7);editor.showModal();paint('拖动橙框，避开字幕、弹量与灰色按键。')
  }
  function paint(hint=''){
    sheet=null;sliding=null;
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
      if(!['警告字幕','弹量栏','雷达','区域与任务'].includes(zone.label))continue;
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
      el.textContent=k==='map'?'地图 / 试驾':keys[k]||names[k];stage.append(el);el.dataset.face=k;position(el,q,r,opacity(v,k));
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
        position(el,next,r,opacity(v,k));el.classList.toggle('conflict',!ok);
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
  function stash(snapshot=working){record.push(structuredClone(snapshot));if(record.length>30)record.shift()}
  async function close(save){
    if(saving)return;
    if(save){
      const data={...pref.layout7};
      const r=compute(working);
      if(r.invalid){paint();return}
      data[dir]=structuredClone(working);
      saving=true;editor.inert=true;
      try{await manifest.saveLayout(data,opened);options7.sample()}
      catch(e){
        editor.inert=false;
        editor.querySelector('output').textContent='未保存 · '+e.message;
        editor.querySelector('[data-edit=save]').focus({preventScroll:true});return
      }finally{editor.inert=false;saving=false}
    }
    drag=sliding=sheet=null;editor.close();editor.replaceChildren();mark();resetInput();
    $('[data-do=layout]')?.focus()
  }
  function setup(){
    document.body.insertAdjacentHTML('beforeend','<div id="safe7"></div><dialog id="layout7" aria-label="编辑触控布局"></dialog>');
    editor=$('#layout7');
    window.addEventListener('blur',()=>endSlide(true));
    editor.oncancel=e=>{e.preventDefault();close(false)};
    editor.onclick=e=>{
      const k=e.target.dataset.edit;if(!k||drag||sheet||saving)return;
      if(k==='alpha'){fade();return}
      if(k==='save'||k==='cancel'){close(k==='save');return}
      if(k==='undo'){if(record.length)working=record.pop()}
      else{
        stash();
        if(k==='reset')working=def();
        if(k==='hand'){
          working.hand=working.hand==='left'?'right':'left';
          for(const q of Object.values(working.positions))q[0]=1-q[0]
        }
        if(k==='size')working.size=working.size===1?1.15:working.size===1.15?.9:1;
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
      if(!editor.open||saving)return;
      drag=null;endSlide(true);
      if(dir!==orientation()){dir=orientation();working=read(dir);record=[];paint('方向已改变，已载入'+(dir==='portrait'?'竖屏':'横屏')+'上次保存的布局。')}
      else{const reopen=!!sheet;paint();if(reopen)fade()}
    };
    window.addEventListener('resize',reflow);
    new ResizeObserver(reflow).observe($('#safe7'))

  }
  return {mark,clear,setup,frame,open,read,compute,caption:()=>caption}
})();
