"""Readback smoke matrix. For isolated contrasts use test_lines9 instead."""
from rig9 import *
import json
with rig((844,390),touch=True) as (t,js,snap):
 js("""()=>{
  pref.mute=true;front.hidden=true;overlay.hidden=false;state='play';
  const gl=display.getContext(),buf=new Uint8Array(80*32*4);
  window.at9=(x,y,z,yaw=0)=>{p.pos.set(x,y,z);p.eye.set(x,y+1.72,z);p.pitch=-.19;p.yaw=yaw};
  window.sample9=tag=>{
   const row=[tag,p.pos.toArray(),p.stance,!!p.aim,s.driver?.cam,s.driver?.lights,s.climate.ids];
   for(const movement of [0,.0007]){
     p.pitch+=movement;p.eye.x+=movement*6;
     render(.016);
     const a=gl.drawingBufferWidth,b=gl.drawingBufferHeight;
     gl.readPixels(a/2-40,b*.39,80,32,gl.RGBA,gl.UNSIGNED_BYTE,buf);
     let peak=0,minL=255,hash=0;
     for(let i=0;i<buf.length;i+=4){
       const l=(buf[i]+buf[i+1]+buf[i+2])/3;
       minL=min(minL,l);peak=max(peak,l);hash=Math.imul(31,hash)+round(l)|0
     }
     if(gl.getError()||!hash||peak===0)throw Error(tag);
     row.push([a,b,camera.fov,round(minL),round(peak),hash])
   }
   return row
  }
 }""")
 for quality in ['low','auto','high','ultra']:
  js('q=>{pref.quality=q;density=1;resize()}',quality)
  for tag,pose in [
    ('port',"resetGame('classic');p.pitch=-.15"),
    ('foundry',"at9(41.9,0,-62);p.stance='crouch';p.eye.y=1.06;p.aim=1"),
    ('bay',"resetGame('range',{});p.pitch=-.16"),
    ('patrol',"resetGame('range',{yard:true,weather:2,vehicle:0});if(!fleet.enter(fleet.cars[0]))throw Error('seat');input.forward=true;advance8(42)"),
    ('patrol-follow',"fleet.action('cam');fleet.action('lights');advance8(14)"),
    ('pickup',"resetGame('range',{yard:true,weather:7,vehicle:1});if(!fleet.enter(fleet.cars[1]))throw Error('seat2');input.forward=true;advance8(42)"),
    ('pickup-follow',"fleet.action('cam');fleet.action('lights');advance8(14)"),
    ('overpass',"resetGame('defuse',{seed:3});at9(-13,4,-12.39,PI/2)"),
    ('below',"at9(-4,0,-12.39,PI/2);p.aim=1"),
    ('bridge',"resetGame('royale',{seed:1,n:16,weather:2});s.match.jump(s.match.me);advance8(1500);at9(132,0,108,PI/2)")]:
   row=js('()=>{'+pose+';return sample9("'+tag+'")}')
   print(quality,json.dumps(row),flush=True)
 print('PASS 4 x 10 x 2')
