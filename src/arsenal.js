// Game balance for the short Cloudport arena. Ranges are in game units.
// The last column describes the distinguishing play style in the armory.
const arsenalRows=[
 // name   family       magazine RPM reload base  recoil zoom  reach spread weight
 ['P90',  '冲锋枪',     50,1000,2.8, 32, .0054,21, 16,.011,.86,'顶置弹匣，持续近战，移动时依然容易控制。'],
 ['AUG',  '突击步枪',   30, 750,2.2, 41, .0063,28, 33,.008,1.01,'连射稳定，适合用瞄具持续追踪空中目标。'],
 ['AKM',  '突击步枪',   30, 600,2.5, 48, .0145,18, 31,.014,1.03,'单发伤害高，长连射时枪口上跳明显。'],
 ['SCAR-L','突击步枪',  30, 625,2.1, 41, .006, 25, 31,.009,.98,'回正快，适合中距离短点射。'],
 ['M249', '轻机枪',     75, 800,4.6, 44, .009, 22, 35,.017,1.32,'弹链供弹，火力持久，换弹需要较长时间。'],
 ['ARX',  '突击步枪',   30, 820,2.3, 42, .0097,25, 27,.011,1.0,'射速快，短时间内可以打出高爆发。'],
 ['ACE32','突击步枪',   30, 680,2.35,46, .011, 24, 30,.012,1.08,'重弹突击步枪，在威力与射速间取平衡。'],
 ['AA12', '霰弹枪',     20, 300,3.1, 19, .023, 15,  9,.077,1.18,'全自动弹鼓供弹，每发九枚弹丸，近距离可同时命中多个目标。'],
 ['Uzi',  '冲锋枪',     25,1200,1.74,26, .0047,16, 12,.013,.72,'机动性强，射速极高，注意剩余弹量。'],
 ['AMR',  '狙击步枪',    5,  68,3.6,126, .046, 54, 55,.038,1.48,'半自动重型狙击步枪，对装甲目标伤害提升。'],
 ['M24',  '狙击步枪',    5,  46,2.85,79, .029, 51, 52,.028,1.14,'栓动狙击步枪，开镜后精度高，弱点命中倍率高。'],
 ['M338', '轻机枪',     75, 610,4.8, 58, .016, 30, 43,.018,1.42,'重型弹链供弹，单发威力强，适合压制装甲目标。'],
 ['PKM',  '轻机枪',    100, 650,5.2, 51, .012, 19, 38,.016,1.35,'百发弹箱，换弹较慢，适合长时间持续射击。'],
 ['MG3',  '轻机枪',     75, 660,4.4, 40, .009, 20, 34,.017,1.33,'按 Y 在 660 与 990 发／分之间切换。高速模式后坐力更强。'],
 ['K9','半自动手枪',12,425,1.55,36,.009,19,21,.016,.68,'轻型弹副武器，逐次扣动扳机。']
];
const guns=arsenalRows.map(([name,kind,mag,rpm,load,damage,kick,zoom,reach,spread,weight,info],id)=>({
  name,kind,mag,rpm,load,damage,kick,zoom,reach,spread,weight,info,id,
  delay:60/rpm,scope:id===9||id===10,heavy:kind==='轻机枪',pellets:id===7?9:1,
  key:'1234567890-=[]'[id]
}));
const hotkeys=[...'1234567890'].map(k=>'Digit'+k).concat('Minus','Equal','BracketLeft','BracketRight');
const dialRPM=g=>g.id===13&&p.rapid?990:g.rpm;
const primaryGun=()=>guns[Number(pref.primary)]?.id<14?Number(pref.primary):0;
function burstMode(){
  if(p.mode!==13||p.swap)return;
  p.rapid=!p.rapid;if(s.tactical)activeGun().rapid=p.rapid;Sound.cue('switch',0,13);notice('MG3  /  '+dialRPM(guns[13])+' 发／分')
}
