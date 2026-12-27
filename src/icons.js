// Positions in the offline contact sheet. Stable by item key, independent of bag order.
const tileKeys=[
  'w0 w1 w2 w3 w4 w5 w6 w7',
  'w8 w9 w10 w11 w12 w13 w14 plate',
  'h1 h2 h3 v1 v2 v3 v4 v5',
  'light rifle shell precision belt file chip metal',
  'wrap aid case drink repair camo paint wear',
  'iron dot holo x2 x3 x4 x6 x8',
  'suppress brake hider vertical angle slim laser lamp',
  'extended quick combo lightstock tacstock fixed'
].join(' ').split(' ');
const itemTiles=new Map(tileKeys.map((key,i)=>[key,i]));
function itemPicture(key){
  if(key.startsWith('relic'))return homeport.art(+key.slice(5));
  const tile=itemTiles.get(key);
  return '<i class="itemPicture'+(catalog[key].kind==='gun'?' gunArt':'')+'" aria-hidden="true" data-item="'+key+'" style="background-position:'+
    tile%8*100/7+'% '+floor(tile/8)*100/7+'%"></i>'
}
