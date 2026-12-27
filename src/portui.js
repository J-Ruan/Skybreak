// The weather choice is intentionally ephemeral. Never persist a training override.
const portUI=(()=>{
 let roll=0,overrideId=-1;
 const shell=document.createElement('div');
 shell.id='road';
 shell.innerHTML='<div id="roadSign"></div><div id="roadControls">'+
   [['left','◀'],['right','▶'],['back','刹 / 倒'],['forward','油门'],['hand','手刹'],['lights','灯'],['cam','视角']].map(([id,v])=>'<button data-car="'+id+'">'+v+'</button>').join('')+
   '</div><button id="hunt6" data-do="hunt-menu" hidden>G　猎网演习</button><button id="ride8" data-car="ride">上车</button><button id="yard8" data-car="yard">试驾</button>';
 $('#overlay').append(shell);
 function plan(){roll=crypto.getRandomValues(new Uint32Array(1))[0]%1000000000;overrideId=-1}
 function outlook(){
   const choice=dispatchUI.practice?dispatchUI.forecast:-1;
   const n=climate.names.length;
   const k=choice>=0?choice:n+climate.trend(seedText===''?roll:+seedText);
   const labels=(k<n?[k]:climate.sequences[k-n]).map(i=>climate.names[i]);
   return {initial:labels[0],title:climate.label(k),route:labels.length>1?labels.join('　→　'):'固定天气'}
 }
 function forecast(){
   const {title,route}=outlook();
   return '<section class="portBrief"><small>港口气象　 /　'+(dispatchUI.practice?'练习':'正式航次')+'</small><b>'+title+'</b><span>'+route+'</span></section>'
 }
 function override(){
   return '<label class="row" id="trialSky" >练习天气<select id="weather8"><option value="-1">按种子</option>'+climate.options()+'</select></label>'
 }
 function selected(){return +($('#weather8')?.value??overrideId)}
 document.addEventListener('input',e=>{
   if(e.target.id==='weather8')overrideId=selected();
   if(!['seed','weather8'].includes(e.target.id)||!$('.portBrief'))return;
   dispatchUI.remember();$('.portBrief').outerHTML=forecast();$('#uxWeather').textContent=outlook().initial;

 });
 function place(){
   scene=harborScene;impacts=harborImpacts;
   enemies.length=0;
   const k=s.lab.vehicle||0;
   p.pos.set(k?38.16:-25.57,0,k?10.7:11.6);p.eye.copy(p.pos);p.eye.y+=1.72;p.yaw=.95;p.pitch=-.24;
   notice('长按 O 上车 · B 切换风暴、车辆与复位',4)
 }
 function yard(){
   const l=s.lab;
   sheet('lab','港务试车场　/　免费演练',
     '<p>蓝线起步，橙线刹停。皮卡道有凸起的地磅。沿车道冲破围栏，观察同一处缺口。巡逻车起点北侧有低窗和木板，向南看三种箱体状态。</p>'+
     '<label class="row">天气与时段<select id="demoSky">'+climate.options()+'</select></label>'+
     btn('port8sky','应用天气')+btn('port8demo','巡逻车起点')+btn('port8truck','皮卡起点')+btn('port8reset','复位试车场',true)+
     '<p>长按 O 上车，W / S 油门与倒车，A / D 转向，空格制动，T 切镜头，N 车灯，停稳按 O 离车。长按手刹并前进或后退可拖移受困残骸。</p>'+
     btn('continue','继续',true)+btn('port8range','返回标准靶场')+btn('menu','返回基地'));
   $('#demoSky').value=l.weather??0
 }
 function command(k){
   const l=s.lab;if(!l)return;
   const weather=Number($('#demoSky')?.value??l.weather??2);
   if(k==='port8sky'){l.weather=weather;climate.reset(0,weather);proceed();return}
   const vehicle=k==='port8truck'?1:k==='port8reset'?l.vehicle:0;
   const opts={id:l.id,cfg:l.cfg,trial:l.trial,packing:l.packing,draft:l.draft,storeReturn:l.storeReturn};
   if(k!=='port8range')Object.assign(opts,{yard:true,vehicle,weather});
   resetGame('range',opts);proceed()
 }
 const active=new Map();
 for(const b of shell.querySelectorAll('button')){
   const k=b.dataset.car;
   b.onpointerdown=e=>{
     if(state!=='play'||[...active.values()].includes(k))return;
     e.preventDefault();e.stopPropagation();
     if(k==='yard')return s.lab.yard?yard():command('port8demo');
     b.setPointerCapture(e.pointerId);active.set(e.pointerId,k);
     if(['cam','ride','lights'].includes(k))fleet.action(k);else input[k]=true;
     b.classList.add('pressed')
   };
   b.onpointerup=b.onlostpointercapture=b.onpointercancel=e=>{
     if(!active.delete(e.pointerId))return;
     if(![...active.values()].includes(k)){input[k==='ride'?'board':k]=false;b.classList.remove('pressed')}
   }
 }
 function draw(){
   const w=s.climate,v=s.driver,l=s.lab;
   const near=fleet.closest(),ride=$('#ride8'),yard=$('#yard8');
   hudControl(ride,!near&&!v,v?'离车':s.board?round(s.board*100)+'%':'长按上车');
   hudControl($('#hunt6'),!hunt.available()||touch()||p.aim>.2);
   hudControl(yard,!l||l.training||v,l?.yard?'试驾设置':'港区试驾');
   const sign=$('#roadSign');
   hudControl(sign,pref.immersion&&!v&&!near||!!s.hunt||s.raid?.lesson||touch()&&s.mission?.chapter===6||s.team||s.match&&!v&&!near||l&&!l.yard);
   if(!w||sign.hidden)return;
   const compact=W<870;
   let line=climate.names[w.id];
   if(v){
     line+='　'+v.name+'　'+(abs(v.speed)*3.6).toFixed(abs(v.speed)*3.6<fleet.exitLimit+1?2:0)+' km/h'+(v.speed<0?' R':'')+'　'+v.hp+'/'+v.max;
     if(v.lights)line+=' ◉';
     if(!l)line+='　HP '+Math.ceil(p.hp);
     const fault=!v.hp?'动力失效':v.tyre?'轮胎受损':!v.glass?'前窗碎裂':v.hp<v.max*.48?'引擎受损':'';
     const note=s.msgT?escapeText(s.msg):(compact?'停稳离车':'空格制动　T 视角　N 车灯　O 离车');
     line+='<br>'+(fault?fault+'　':'')+note+
       '<i style="width:'+100*v.hp/v.max+'%"></i>'
   }else if(near)line+='　'+near.name+'　'+(s.board?round(s.board*100)+' %':'长按 O 上车');
   else if(l?.yard)line+='　B 设置 · '+round(s.run.port.metres)+' m';
   if(!touch())line=clarity.hints(line);
   if(sign.dataset.value!==line){sign.dataset.value=line;sign.innerHTML=line}
   if(v)return;
   // A short line-of-sight cue, plus a permanent V on the mini map.
   if(!p.aim&&!near)for(const car of fleet.cars){
     const d=range(p.pos,car);if(d>24||!car.hp)continue;
     const at=fleet.transform(car,0,0,car.height+.48);
     if(!lineOfFire(p.eye,at))continue;
     const q=at.project(camera);if(abs(q.x)>.86||abs(q.y)>.55||abs(q.z)>1)continue;
     const x=(q.x+1)*W/2,y=(1-q.y)*H/2;
     ctx.save();ctx.fillStyle='#041722df';ctx.fillRect(x-46,y-13,92,23);
     ctx.fillStyle='#75ffdc';ctx.font='bold 12px sans-serif';ctx.textAlign='center';ctx.fillText(car.name+' '+round(d)+'m',x,y+3);ctx.restore()
   }
 }
 return {reset:()=>active.clear(),draw,yard,place,command,plan,outlook,forecast,override,selected,get seed(){return roll}}
})();
