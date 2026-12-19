// Public signs and fixed approaches. Loot is sampled separately for each address.
const districts5=[
  ['观测室','远射',[1,6,3],[9,10,9,10,3]],
  ['街市','近战',[0,7,8,8,5],[0,7,8,3]],
  ['船台工装','重火力',[1,8,6],[4,11,12,13,6]],
  ['风机检修','改装步枪',[1,2,5],[3,1,6,5]],
  ['盐泵站','医疗',[2,8,5],[1,3,5]],
  ['林地急救','治疗',[0,8,1],[8,2,1]],
  ['巡检岗','防护',[0,7,8],[0,7,8,2]],
  ['海事值守','远射',[5,6,8],[9,10,10,1]],
  ['西街药房'],['转运仓'],['旅舍'],['修械铺']
];
function distribute5(m,place){
  const {world:w,rnd}=m,used=[];
  function open(o){
    const v=w.nav.nearest(o);
    return v&&abs(v.x)<304&&abs(v.z)<304&&ceiling(v,.8)===Infinity&&
      !nearby(v).some(b=>!b.off&&b.lo<2&&overlaps(b,v,.86))&&!used.some(a=>range(a,v)<6)?v:null
  }
  function put(i,zone,slot,pos,role){
    const key=(i+1)*100+slot,roll=n=>rnd(key,28300+n),pick=(list,n)=>list[floor(roll(n)*list.length)];
    const high=zone>=0&&w.poi[zone][3]==='高',inside=slot===2||slot===3;
    const items=[],add=(...a)=>items.push(makeItem(...a));
    const arms=zone<0?[0,1,2,3,5,6,7,8]:districts5[zone][slot===0?2:3];
    const gun=pick(slot===1?districts5[zone][2]:arms,2),type=caliber(gun),supply=()=>add(type,min(catalog[type].stack,ceil(guns[gun].mag*(.55+roll(4)*.8))));
    const protect=()=>add('v'+(high&&inside?3+floor(roll(7)*3):1+floor(roll(7)*(zone===5?2:3))));
    switch(role){
      case '枪架':
        add('w'+gun,1,{sight:inside?(type==='precision'?'x6':'x2'):pick(['dot','iron'],3),muzzle:inside?'brake':'hider'});
        supply();break;
      case '救护柜':
        add(roll(5)<(zone===4?.92:.17)?'case':'aid');add('wrap',1+floor(roll(1)*2));break;
      case '工装柜':protect();add('h'+(high&&inside?2+floor(roll(9)*2):1+floor(roll(9)*2)));break;
      case '弹带箱':supply();add('light',12+floor(roll(1)*25));break
    }
    if(inside&&i<8&&slot===2){
      if(role!=='工装柜')protect();
      if(role!=='救护柜')add('aid')
    }
    const id=(zone<0?'wild':('area'+zone+'/room'+i))+'/L'+(slot===3?2:1)+'/'+slot+(zone<0?'/'+i:'');
    const q=place(pos,items,role,id);
    Object.assign(q,{id,zone,room:inside?i:null,slot,level:slot===3?2:1});
    used.push(pos)
  }
  for(const [i,r] of w.rooms.entries()){
    const {x,z,upper}=r,zone=i<8?i:1;
    if(i<8){
      r.entry=open(point9(x-11,z+9));
      if(!r.entry)throw Error('blocked entry '+i);
      put(i,i,0,r.entry,'枪架');
      put(i,i,1,open(point9(x+11,z-4))||open(point9(x+12,z+10)),rnd(i,28701)<.36?'枪架':rnd(i,28702)<.55?'弹带箱':'救护柜')
    }
    put(i,zone,2,point9(x+2,z-2.4),['枪架','救护柜','工装柜','枪架','救护柜','救护柜','工装柜','救护柜','救护柜','弹带箱','工装柜','枪架'][i]);
    if(upper)put(i,zone,3,point9(x+4,z+1.8,4),i===1||i===8?'工装柜':'枪架')
  }
  for(let i=0;i<34;i++){
    let pos;
    for(let k=0;!pos&&k<128;k++){
      const j=i*128+k;
      if(!k&&i<3){pos=open(point9(...[[130,-94],[-214,160],[18,136]][i]));continue}
      pos=open(point9(rnd(j,228)*578-289,rnd(j,911)*578-289))
    }
    if(!pos)throw Error('no clear field site');
    put(i,-1,4,pos,['枪架','工装柜','救护柜','弹带箱'][floor(rnd(i,5402)*4)])
  }
}
// Use the same batched geometry cache as the rest of the island. Cut seals
// and raised lids survive a second visit, even when the container is empty.
function cabinet5(role,state){
  const c=({'枪架':0xb86828,'弹带箱':0x4f7256,'工装柜':0x347692,'救护柜':0xab4541})[role];
  const black=0x222f33,white=0xf3ebcf;
  return portArt.batch('supply5'+role+state,b=>{
    b(0,.17,0,1.22,.32,.7,black);
    for(const k of [-1,1]){
      b(0,.33,k*.34,1.25,.42,.055,c);
      b(k*.59,.32,0,.075,.44,.7,c);
      b(k*.4,.31,.38,.1,.15,.04,black);
      b(k*.4,.34,.406,.084,.05,.022,white);
      if(role==='救护柜'){
        b(0,.33,k*.378,.28,.085,.025,white);b(0,.33,k*.38,.085,.29,.025,white)
      }else if(role==='工装柜')b(0,.34,k*.38,.26,.18,.04,white,0,0,.78);
      else for(let j=-1;j<2;j++)b(j*.11,.34,k*.38,.061,.21,.022,white,0,0,-.29)
    }
    if(state!==2){
      if(role==='枪架'){
        b(0,.72,0,.94,.17,.14,black);b(.47,.75,0,.37,.068,.066,black);b(.08,.61,0,.14,.21,.1,black);
        for(const k of [-1,1])b(.36*k,.6,0,.055,.49,.24,c)
      }else for(let j=-1;j<2;j++)b(j*.34,.52,0,.28,.32,.41,state?0xb89c55:white)
    }
    b(0,state?.83:.54,-.31,1.23,state?.61:.09,.082,c,state?-.16:0);
    if(!state)b(-.27,.57,0,.08,.09,.8,0xffcb50);
    else b(0,.91,-.257,1.02,.075,.033,state===1?0xffbd3e:black)
  })
}
function landing5(m,u,plane,open){
  const {world:w,rnd}=m;
  let best,cost=Infinity;
  // Independent preferences, expected congestion from flight path and public risk.
  for(const [i,[,x,z,risk]] of w.poi.entries()){
    const t=clamp((x+305)/610),h=abs(z-mix(plane[0].z,plane[1].z,t));
    const riskCost=(rnd(u.id,432)>.5?1:-1)*(risk==='高'?1:risk==='低'?-1:0);
    const busy=h<75&&risk==='高'?1:0;
    const score=h/310+riskCost*.3+busy*.26+2.9*rnd(u.id,791+i);
    if(score>=cost||h>261)continue;
    const r=w.rooms[i],angle=tau*rnd(u.id,i+811);
    const spread=20+24*rnd(u.id,i+891);
    const dest=open(point9(r.x+spread*cos(angle),r.z+spread*sin(angle)));
    if(dest&&ceiling(dest,1)===Infinity){cost=score;best=dest}
  }
  // Some soloists follow the road grid, away from a projected hot drop.
  if(rnd(u.id,4901)<.24){
    const x=[-245,-68,105,234][floor(rnd(u.id,4902)*4)],v=open(point9(x,180*rnd(u.id,4903)-90));
    if(v)return v
  }
  return best||open(point9(-68,0))
}
// Two-way stair link. Enter at the foot and follow real treads, never lerp
// vertically through a ceiling. A ground-floor route still uses the door mask.
function islandRoute5(w,a,b){
  const room=o=>o.y>.06&&w.rooms.find(r=>r.upper&&abs(o.x-r.x)<8.5&&abs(o.z-r.z)<16);
  const ra=room(a),rb=room(b);
  const link=(r,v)=>{
    const x=r.x+5,z=r.z,d=v.z-z;
    const route=[point9(x,z+17)];
    if(d<15)route.push(point9(x,z+15));
    if(d<6.5)route.push(point9(x,z+6.5,4));
    return route
  };
  if(ra&&rb===ra&&a.x>ra.x+2&&b.x>ra.x+2){
    const head=a.z>ra.z+6.5&&b.z<ra.z+6.5?[point9(ra.x+5,ra.z+6.5,4)]:[];
    return [...head,b.clone()]
  }
  const head=ra?link(ra,a).reverse():[],tail=rb?link(rb,b):[];
  const ground=w.nav.path(head.at(-1)||a,tail[0]||b);
  return ground.length?[...head,...ground,...tail,...(rb?[b.clone()]:[])]:[]
}
