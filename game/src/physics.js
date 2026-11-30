export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function particle(x,y,r=7,mass=1,color='#ef644b'){return{x,y,ox:x,oy:y,r,mass,im:mass?1/mass:0,color,owner:null};}
export function constraint(a,b,len,stiffness=1,kind='wood'){return{a,b,len,stiffness,kind,alive:true,solid:false,radius:0,stress:0};}
export function stepWorld(world,dt=1){const ps=world.particles,g=world.gravity,wind=world.wind||0;
 for(const p of ps){if(!p.im)continue;const vx=(p.x-p.ox)*.992,vy=(p.y-p.oy)*.992;p.ox=p.x;p.oy=p.y;p.x+=vx+wind*(p.mass<2?.035:.008);p.y+=vy+g*dt*dt;}
 for(let it=0;it<7;it++){
  for(const c of world.constraints){if(!c.alive)continue;const dx=c.b.x-c.a.x,dy=c.b.y-c.a.y,d=Math.hypot(dx,dy)||.001;if(it===0&&c.kind==='wood'){c.stress=d>c.len*1.14?c.stress+1:Math.max(0,c.stress-.2);if(c.stress>3){c.alive=false;world.snapCount++;world.dust.push({x:(c.a.x+c.b.x)/2,y:(c.a.y+c.b.y)/2,life:28,color:'#f8ad64'});continue;}}const err=(d-c.len)/d*c.stiffness,wa=c.a.im,wb=c.b.im,sum=wa+wb;if(!sum)continue;c.a.x+=dx*err*wa/sum;c.a.y+=dy*err*wa/sum;c.b.x-=dx*err*wb/sum;c.b.y-=dy*err*wb/sum;}
  for(const p of ps){if(!p.im)continue;if(p.y+p.r>world.ground){p.y=world.ground-p.r;p.oy+=(p.y-p.oy)*.12;}if(p.x-p.r<world.left){p.x=world.left+p.r;p.ox=p.x;}if(p.x+p.r>world.right){p.x=world.right-p.r;p.ox=p.x;}}
  for(let i=0;i<ps.length;i++){const a=ps[i];if(!a.im)continue;for(let j=i+1;j<ps.length;j++){const b=ps[j];if(!b.im||a.owner===b.owner)continue;const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||.001,min=a.r+b.r;if(d>=min)continue;const f=(min-d)/d*.52,wa=a.im,wb=b.im,s=wa+wb;a.x-=dx*f*wa/s;a.y-=dy*f*wa/s;b.x+=dx*f*wb/s;b.y+=dy*f*wb/s;}}
  for(const c of world.constraints){if(!c.alive||!c.solid||!c.radius)continue;const a=c.a,b=c.b,dx=b.x-a.x,dy=b.y-a.y,len2=dx*dx+dy*dy||1;for(const p of ps){if(!p.im||p===a||p===b||p.owner===c.owner)continue;const t=clamp(((p.x-a.x)*dx+(p.y-a.y)*dy)/len2,0,1),qx=a.x+dx*t,qy=a.y+dy*t,nx=p.x-qx,ny=p.y-qy,d=Math.hypot(nx,ny)||.001,min=p.r+c.radius;if(d>=min)continue;const push=min-d,wa=p.im,aa=a.im*(1-t),bb=b.im*t,sum=wa+aa+bb;if(!sum)continue;const ux=nx/d,uy=ny/d;p.x+=ux*push*wa/sum;p.y+=uy*push*wa/sum;a.x-=ux*push*aa/sum;a.y-=uy*push*aa/sum;b.x-=ux*push*bb/sum;b.y-=uy*push*bb/sum;}}
 }
 world.constraints=world.constraints.filter(c=>c.alive);
}
export function blast(world,x,y,power=150){for(const p of world.particles){if(!p.im)continue;const dx=p.x-x,dy=p.y-y,d=Math.hypot(dx,dy)||1;if(d<power){const f=(1-d/power)*7;p.ox-=dx/d*f;p.oy-=dy/d*f;}}}
export function snapOverloaded(world){for(const c of world.constraints){if(!c.alive)continue;const d=Math.hypot(c.b.x-c.a.x,c.b.y-c.a.y);if(d>c.len*2.65&&c.kind==='wood'){c.alive=false;world.snapCount++;world.dust.push({x:(c.a.x+c.b.x)/2,y:(c.a.y+c.b.y)/2,life:25,color:'#f8ad64'});}}}
