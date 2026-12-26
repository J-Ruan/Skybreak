// Independent 256-sample blocks. A finite difference predictor followed by
// signed Rice residuals preserves the original Int16 values exactly. This
// function is also copied into the effect worker, so it has no dependencies.
function unpack16(encoded){
  const raw=atob(encoded),size=raw.charCodeAt(0)+256*raw.charCodeAt(1)+65536*raw.charCodeAt(2);
  const out=new Int16Array(size);
  let p=3;
  for(let base=0;base<size;base+=256){
    const tag=raw.charCodeAt(p++),order=tag>>4,k=tag&15,mask=(1<<k)-1;
    let bits=0,n=0,a=0,b=0,c=0,d=0;
    for(let i=base;i<Math.min(size,base+256);i++){
      let q=0;
      while(!bits){
        if(p>=raw.length)throw Error('Incomplete packed data');
        q+=n;bits=raw.charCodeAt(p++);n=8
      }
      const zeros=31-Math.clz32(bits&-bits);
      bits>>>=zeros+1;n-=zeros+1;
      while(n<k){bits|=raw.charCodeAt(p++)<<n;n+=8}
      const u=((q+zeros)<<k)|(bits&mask);
      bits>>>=k;n-=k;
      const delta=(u>>>1)^-(u&1);
      const pred=order===0?0:order===1?a:order===2?2*a-b:order===3?3*(a-b)+c:4*(a-c)+6*b-d;
      d=c;c=b;b=a;out[i]=a=pred+delta
    }
  }
  return out
}
