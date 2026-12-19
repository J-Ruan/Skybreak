// A map is selected by a format, never by a stale harbour deployment index.
const formats=Object.freeze({
  raid:{name:'黑潮撤离',map:'port',people:[1],gear:'stock',clock:600,result:'flight',practice:true},
  team:{name:'团队竞技',map:'dock',people:[10],gear:'team',clock:360,result:'rating'},
  range:{name:'训练靶场',map:'bay',people:[1],gear:'trial',clock:0,result:'practice'},
  classic:{name:'经典五波',map:'port',people:[1],gear:'local',clock:0,result:'waves'},
  defuse:{name:'爆破模式',map:'gate',place:'潮门枢纽',people:[10],gear:'shop',clock:90,result:'rounds',practice:true},
  royale:{name:'大逃杀',map:'mist',place:'雾脊群岛',people:[16,32],gear:'ground',clock:40,result:'place',practice:true}
});
function expedition(k){return Object.hasOwn(formats,k)&&!!formats[k].place}
function matchXP(r){
  const a=r.match;
  if(r.mode==='defuse')return 10*a.score[0]+min(45,15*(a.plant+a.disarm))+(r.success?55:r.result==='平局'?20:0);
  return 20*(a.rank<=a.n/2)+25*(a.rank<=a.n/4)+35*(a.rank<=3)+50*(!!r.success&&a.rank===1)
}
