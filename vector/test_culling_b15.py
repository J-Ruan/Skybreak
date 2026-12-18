"""Validate reprojection of retained instances after a turn and the mirror fallback."""
from rig8 import rig
with rig((480,270)) as (page,js,_):
 rows=js("""()=>{
    front.hidden=true;overlay.hidden=false;state='play';pref.mute=true;
    resetGame('royale',{seed:41,n:16,practice:true,weather:0});
    const w=s.match.world,sets=scene.children.filter(o=>o.isInstancedMesh&&o.instanceMatrix.usage===T.DynamicDrawUsage&&o.instanceColor);
    if(sets.length!==4)throw Error('expected rocks, trees, canopy, undergrowth');
    const radii=[3.1,3.4,10,1.1],full=sets.map(o=>[o.count,o.instanceMatrix.array.slice(),o.instanceColor.array.slice()]);
    const report=[];
    for(const [x,z,yaw,quality] of [[76,-119,-.72,'low'],[76,-119,2.4,'low'],[159,109,0,'high'],[76,-119,-.72,'low']]){
      pref.quality=quality;resize();
      p.pos.set(x,0,z);p.eye.set(x,1.72,z);p.yaw=yaw;p.pitch=-.1;p.swayX=p.swayY=p.aim=0;camera.fov=67;
      render(.016);
      const mirror=environment.lit.deckUniforms.useMirror.value;
      if(display.getContext().getError()||mirror!==(quality==='high'))throw Error('wrong pass');
      if(x===76&&!w.rooms[1].fixtures.visible)throw Error('missing near fittings');
      const frustum=new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
      const counts=sets.map((o,i)=>{
        const [n,mat,col]=full[i],bounds=new T.Sphere(new V(),radii[i]);let kept=0;
        for(let j=0;j<n;j++){
          bounds.center.fromArray(mat,16*j+12);
          if(!mirror&&!frustum.intersectsSphere(bounds))continue;
          for(let k=0;k<16;k++)if(mat[j*16+k]!==o.instanceMatrix.array[kept*16+k])throw Error(['stale matrix',i,j,k,x,yaw]);
          for(let k=0;k<3;k++)if(col[j*3+k]!==o.instanceColor.array[kept*3+k])throw Error('stale tint');
          kept++
        }
        if(kept!==o.count||(!mirror&&kept>=n))throw Error('bounds or count');
        return [kept,n]
      });
      report.push(counts)
    }
    home();return report
 }""")
 print(rows)
 assert rows[0]==rows[3] and rows[0]!=rows[1]
 print('PASS turn, mirror, restore, matrices and colours')
