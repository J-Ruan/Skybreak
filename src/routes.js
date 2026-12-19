// Lazy multi-storey navigation grid. Only cells touched by a moving leaf
// are invalidated; the static columns are shared by all units of a class.
function portGraph(radius){
  const tank=radius>1,hound=radius<.4,height=tank?2.1:hound?1.1:1.92,r=radius+.026;
  const columns=new Map();
  function column(x,z){
    const id=x+256*z,old=columns.get(id);
    const revision=portIndex.revisions.get(cellId(x,z))||0;
    if(old&&old.local===revision&&(!old.moving||old.version===navVersion))return old;
    const cells=[];columns.set(id,cells);cells.local=revision;
    if(abs(x)>edge-r||z<north+r||z>south-r)return cells;
    if(tank&&rooms.some(b=>overlaps(b,{x,z},r)))return cells;
    const o={x,z},blocks=nearby(o).filter(b=>overlaps(b,o,r));
    cells.moving=mobileCell(x,z)||blocks.some(b=>b.dynamic);
    cells.version=navVersion;
    for(const b of blocks){
      if(!(b.floor||b.step)||tank&&(b.step||b.h!==0))continue;
      if(blocks.some(k=>!k.off&&k.h>b.h+.001&&k.lo<b.h+height))continue;
      if(!cells.some(v=>v.y===b.h))cells.push(new V(x,b.h,z))
    }
    return cells
  }
  function nearest(o,feet=o.y,reach=4,accessible=false){
    let best=Infinity,result;
    for(let d=0;d<=reach&&d*d<=best+2;d++){
      for(let i=-d;i<=d;i++)for(let j=-d;j<=d;j++){
        if(abs(i)!==d&&abs(j)!==d)continue;
        for(const v of column(round(o.x)+i,round(o.z)+j)){
          const cost=(v.x-o.x)**2+(v.z-o.z)**2+3*(v.y-feet)**2;
          if(cost<best&&(!accessible||connected(v))){best=cost;result=v}
        }
      }
    }
    return result
  }
  function neighbor(v,i,j){
    for(const n of column(v.x+i,v.z+j))if(abs(v.y-n.y)<=.51){
      // Hounds can fit between grid samples. Check the swept midpoint too.
      if(hound){
        const m={x:v.x+i*.5,z:v.z+j*.5};
        if(nearby(m).some(b=>!b.off&&b.h>max(v.y,n.y)&&b.lo<min(v.y,n.y)+height&&overlaps(b,m,r)))continue
      }
      return n
    }
  }
  // A floor may fit a unit but have no exit (e.g. above the press hall).
  // Certify paths to tested public entrances lazily. A moving gate invalidates
  // the certificates, not the static geometry. Vehicles stay in road lanes.
  let revision=-1;
  const reachable=new Map();
  function connected(start){
    if(tank)return true;
    if(revision!==navVersion){
      revision=navVersion;reachable.clear();
      for(const entry of nodes){
        const near=nearest(entry);
        if(near)reachable.set(near,true)
      }
    }
    if(reachable.has(start))return reachable.get(start);
    const seen=new Set([start]);
    let open=false;
    outer:for(const v of seen){
      for(let k=0;k<4;k++){
        const n=neighbor(v,k<2?k*2-1:0,k<2?0:k*2-5);
        if(!n||seen.has(n))continue;
        if(reachable.get(n)){open=true;break outer}
        seen.add(n)
      }
    }
    for(const n of seen)reachable.set(n,open);
    return open
  }
  // Binary min-heap A*. A bounded local Dijkstra search uses the same
  // clearance tests when scoring cover, firing lanes and squad spacing.
  function search(start,end,score){
    if(!start||!end)return [];
    const heap=[],cost=new Map(),prev=new Map();
    function add(v,d,via){
      if((cost.get(v)??Infinity)<=d)return;
      cost.set(v,d);prev.set(v,via);
      const rank=d+(score?0:hypot(v.x-end.x,v.z-end.z)+abs(v.y-end.y)*2);
      let i=heap.length;
      while(i&&heap[(i-1)>>1].rank>rank){heap[i]=heap[(i-1)>>1];i=(i-1)>>1}
      heap[i]={v,d,rank}
    }
    add(start,0,null);
    let best=Infinity,last;
    while(heap.length){
      const {v,d}=heap[0],tail=heap.pop();
      if(heap.length){
        let i=0;
        while(i*2+1<heap.length){
          let j=i*2+1;
          if(j+1<heap.length&&heap[j+1].rank<heap[j].rank)j++;
          if(heap[j].rank>=tail.rank)break;
          heap[i]=heap[j];i=j
        }
        heap[i]=tail
      }
      if(d>cost.get(v))continue;
      if(!score&&v===end){last=v;break}
      if(score&&d>13)break;
      if(!score||d>1&&(v.x+v.z)%3===0){
        const value=score?score(v,d):v.distanceToSquared(end)+d*.01;
        if(value<best){last=v;best=value}
      }
      for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
        if(!i&&!j)continue;
        const n=neighbor(v,i,j);
        if(!n||cost.get(n)<=d+1)continue;
        if(i&&j&&(!neighbor(v,i,0)||!neighbor(v,0,j)))continue;
        add(n,d+(i&&j?1.414:1),v)
      }
    }
    const path=[];
    for(let n=last;n;n=prev.get(n))path.push(n);
    return path.reverse()
  }
  const nodes=sectors.map(a=>new V(...a.entry));
  return {column,nearest,search,nodes,patrol:nodes.length}
}
