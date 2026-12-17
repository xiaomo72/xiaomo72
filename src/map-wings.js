const MapWings=(()=>{
 const specs={
  shallow_station:{name:'潮汐采样栈桥',k:'reef',wide:490,colors:['#234d60','#73cfb0','#d3fff0'],title:'浅湾夜光群'},
  frost_dock:{name:'旧港环形调车场',k:'rail',wide:530,colors:['#303854','#ded5ae','#ffe5a0'],title:'调度员的下班铃'},
  abyss_ruins:{name:'星镜偏殿',k:'ruin',wide:495,colors:['#26234b','#a693ee','#e9caff'],title:'镜中星潮'},
  [CornValley.id]:{name:'稻草风灯田',k:'corn',wide:480,colors:['#54513b','#f6ca79','#fff4bb'],title:'玉米风灯队'}
 };
 const tau=Math.PI*2;
 function add(id,W,H,walls,rooms){
  const spec=specs[id];if(!spec)return null;
  const x=W-36,w=spec.wide,a=Math.round(H*.33),b=Math.round(H*.68),gap=90,newW=W+w;
  const ylo=a-155,yhi=b+162;
  walls[0]={x:0,y:0,w:newW,h:36};walls[1]={x:0,y:H-36,w:newW,h:36};
  walls[3]={x:newW-36,y:0,w:36,h:H};
  const wall=(x,y,w,h)=>{if(w>0&&h>0)walls.push({x,y,w,h,isCrateWall:true});};
  wall(x,36,36,a-gap-36);wall(x,a+gap,36,b-a-gap*2);wall(x,b+gap,36,H-b-gap-36);
  wall(W,36,w-36,ylo-36);wall(W,yhi,w-36,H-yhi-36);
  if(spec.k!=='rail'){wall(W+155,a-128,45,70);wall(W+152,b+55,57,70);}
  const nodes=spec.k==='ruin'?[{id:'s',x:W+131,y:a+22},{id:'n',x:W+369,y:b-22}]:[{id:'bell',x:W+w-104,y:spec.k==='rail'?b+93:Math.round((a+b)/2)}];
  rooms.push({x:W+18,y:ylo+18,w:w-72,h:yhi-ylo-36,label:spec.name,doors:[],wing:true});
  const loop=spec.k==='rail'?makeLoop(W+111,a-65,W+w-98,b+68,72):null;
  // Tie the central return to the existing x=cx+618 north–south freight leg.
  const center=loop?{loop:makeLoop(W/2-365,485,W/2+618,H/2+441,97),start:370,speed:196,central:true}:null;
  return {W:newW,x:W,ylo,yhi,a,b,w,...spec,nodes,loop,center};
 }
 function nearby(s,line){
  if(s.ended||!s.map.wing)return null;
  const p=s.player;
  return s.map.wing.nodes.find(n=>Math.hypot(n.x-p.x,n.y-p.y)<68&&line(p.x,p.y,n.x,n.y,s.map.walls))||null;
 }
 const controls=s=>s.mapWing||(s.mapWing={at:-99,hit:-99,seen:false});
 function interact(s,n,fb,blocked){
  const w=s.map.wing;if(!w||!n||s.ended)return false;
  const st=controls(s);
  if(s.time-st.at<1.9)return true;
  if(w.k==='ruin'){
   const d=w.nodes.find(m=>m.id!==n.id);
   if(!d||blocked(d.x,d.y,s.player.radius+4,s.map.walls))return true;
   Object.assign(s.player,{x:d.x,y:d.y,vx:0,vy:0,dashTimer:0});
   Object.assign(s.camera,{x:d.x,y:d.y});
  }
  st.at=s.time;
  fb.note(w.k==='corn'?3:2);
  if(!st.seen){st.seen=true;fb.toast('彩蛋 · '+w.title,'good',1600);}
  return true;
 }
 const speed=174,offs=[0,92,184],half=[42,40,40],width=19;
 const wrap=(v,n)=>((v%n)+n)%n;
 function makeLoop(l,t,r,b,k){
  const q={len:0,segments:[],nodes:[]};
  const add=(n,pos)=>{q.segments.push([q.len,n,pos]);q.len+=n;};
  const line=(x,y,dx,dy)=>add(Math.hypot(dx,dy),f=>({x:x+dx*f,y:y+dy*f,ang:Math.atan2(dy,dx)}));
  const curve=(x,y,z)=>add(k*Math.PI/2,f=>{const a=z+f*Math.PI/2;return {x:x+k*Math.cos(a),y:y+k*Math.sin(a),ang:a+Math.PI*.5};});
  line(l+k,t,r-l-2*k,0);curve(r-k,t+k,-Math.PI/2);line(r,t+k,0,b-t-2*k);curve(r-k,b-k,0);
  line(r-k,b,l-r+2*k,0);curve(l+k,b-k,Math.PI/2);line(l,b-k,0,t-b+2*k);curve(l+k,t+k,Math.PI);
  for(let d=0;d<q.len;d+=13)q.nodes.push({...at(q,d),d});
  return q;
 }
 function at(q,d){d=wrap(d,q.len);const [s,n,p]=q.segments.find(([s,n])=>d<s+n);return p((d-s)/n);}
 const head=(w,t)=>(w.start??200)+t*(w.speed??speed);
 function cars(w,t){return offs.map((d,i)=>({...at(w.loop,head(w,t)-d),i,half:half[i]}));}
 function railStatus(w,t,p){
  let n=null,sq=Infinity;
  for(const k of w.loop.nodes){const d=(p.x-k.x)**2+(p.y-k.y)**2;if(d<sq){sq=d;n=k;}}
  const v=w.speed??speed,wait=wrap(n.d-head(w,t),w.loop.len)/v,ago=wrap(head(w,t)-n.d,w.loop.len)/v;
  return {distance:Math.sqrt(sq),wait,passing:ago<(offs[2]+52)/v||wait<.29,warn:wait<2.3,d:n.d};
 }
 function hits(p,c){
  const x=p.x-c.x,y=p.y-c.y,co=Math.cos(c.ang),si=Math.sin(c.ang);
  return Math.max(0,Math.abs(x*co+y*si)-c.half)**2+Math.max(0,Math.abs(-x*si+y*co)-width)**2<=p.radius*p.radius;
 }
 function tide(w,t){return t%9>=3.2&&t%9<6.1;}
 function tick(s,dt,cb){
  const w=s.map.wing,p=s.player;
  if(w?.k!=='rail'||s.ended)return;
  const state=controls(s),cool=state.railHits??=(new WeakMap());
  for(const route of [w,w.center]){
   if(!route)continue;
   const st=state[route.central?'yardTrack':'wingTrack']??={};
   const rs=railStatus(route,s.time,p),headDistance=head(route,s.time);
   const signal=Math.ceil((headDistance-rs.d)/route.loop.len)+':'+Math.ceil(rs.wait);
   if(rs.distance<128&&rs.warn&&!rs.passing&&st.signal!==signal){st.signal=signal;cb.note?.(2);}
   const bodies=[...cars(route,s.time-dt/2),...cars(route,s.time)];
   const hit=target=>bodies.find(c=>hits(target,c));
   const shove=(target,c,distance)=>{
    const si=Math.sin(c.ang),co=Math.cos(c.ang);
    const d=(-(target.x-c.x)*si+(target.y-c.y)*co)<0?-distance:distance;
    return [-si*d,co*d];
   };
   if(rs.distance<=82&&s.time-(state.hit??-99)>=1.9&&p.dashTimer<=0&&p.invulnTimer<=0){
    const c=hit(p);
    if(c){state.hit=s.time;cb.hit(115,null);if(p.hp>0)cb.push(...shove(p,c,63));cb.toast('撞上环线列车，退到黄线外。','warn',1250);}
   }
   if(s.ended)return;
   const count=s.enemies.length;
   for(let i=0;i<count;i++){
    const e=s.enemies[i];
    if(e.hp<=0||e.cast?.air||s.time-(cool.get(e)??-99)<1.9)continue;
    const c=hit(e);if(!c)continue;
    cool.set(e,s.time);
    cb.hitEnemy(e,...shove(e,c,e.isBoss?20:52));
   }
  }
 }
 function current(s){
  const w=s.map.wing,p=s.player;
  if(w?.k!=='reef'||!tide(w,s.time)||Math.abs(p.y-(w.a+108))>42||p.x<w.x+70||p.x>w.x+w.w-73)return null;
  return {x:83,y:0};
 }
 const line=(c,x,y,a,b,stroke,width=2)=>{c.strokeStyle=stroke;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.stroke();};
 const oval=(c,x,y,a,b,fill,stroke)=>{c.beginPath();c.ellipse(x,y,a,b,0,0,tau);if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=2;c.stroke()}};
 function box(c,x,y,w,h,fill,stroke){c.fillStyle=fill;c.fillRect(x,y,w,h);if(stroke){c.strokeStyle=stroke;c.lineWidth=2;c.strokeRect(x,y,w,h);}}
 function placard(c,x,y,label,edge,small=false){
  c.save();c.font=(small?'700 12px':'800 15px')+' system-ui,sans-serif';c.textAlign='center';c.textBaseline='middle';
  const w=c.measureText(label).width+24;
  c.beginPath();c.roundRect(x-w/2,y-12,w,24,6);c.fillStyle='#101c35e9';c.fill();c.strokeStyle=edge;c.lineWidth=1.4;c.stroke();
  c.fillStyle='#f7f8ff';c.fillText(label,x,y);c.restore();
 }
 function locomotive(c,central){
  c.save();box(c,-53,13,103,13,'#14192c80');
  for(const xx of [-30,-6,14,35]){oval(c,xx,19,7,6,'#151b33','#93abb9');oval(c,xx,-19,7,6,'#151b33','#93abb9');}
  c.beginPath();c.roundRect(-47,-19,91,38,8);const g=c.createLinearGradient(0,-20,0,20);
  g.addColorStop(0,central?'#f2bb8f':'#8dd3e6');g.addColorStop(.39,central?'#9c5644':'#357493');g.addColorStop(1,central?'#4d343c':'#1c3152');
  c.fillStyle=g;c.fill();c.strokeStyle='#192139';c.lineWidth=2.5;c.stroke();
  box(c,-39,-13,34,26,'#3e4663','#b4b98f');for(let j=0;j<4;j++)line(c,-36+j*8,-10,-36+j*8,10,'#c7b678',1.6);
  box(c,4,-13,19,26,'#234b68','#e5d4a7');box(c,7,-10,13,5,'#a5e5f1');box(c,7,5,13,5,'#78bfd8');
  box(c,27,-14,9,28,'#426779');line(c,37,-11,37,11,'#874936',3);
  for(const y of [-11,11])oval(c,43,y,4,4,'#fff3af','#e7a567');
  c.restore();
 }
 function landmark(c,w,time){
  const x=w.x,a=w.a,b=w.b,cy=(a+b)*.5,k=w.k,edge=w.colors[1];
  placard(c,x+162,a-26,w.name,edge);
  if(k==='reef'){
   for(const [xx,yy,col] of [[x+170,cy-52,'#8bf6cc'],[x+255,cy-52,'#83dbfc'],[x+340,cy-52,'#ebc6ff']]){
    c.save();const g=c.createLinearGradient(xx-26,0,xx+26,0);g.addColorStop(0,'#42879c');g.addColorStop(.48,col);g.addColorStop(1,'#2a687b');
    oval(c,xx,yy+21,28,12,'#112d42');box(c,xx-24,yy-31,48,48,g,'#152c4e');oval(c,xx,yy-31,24,9,col,'#28475b');
    for(let j=0;j<4;j++)oval(c,xx-9+(j%2)*18,yy+8-(time*18+j*14)%26,2.2,2.2,'#d1fff2');c.restore();
   }
  }else if(k==='rail'){
   for(const yy of [a+61,b+49]){
    box(c,x+71,yy-20,147,27,'#51667f','#19243a');
    for(let j=0;j<3;j++){line(c,x+77+j*45,yy-15,x+96+j*45,yy+1,'#deca92',4);line(c,x+94+j*45,yy-15,x+113+j*45,yy+1,'#b09e79',3);}
   }
   for(const d of [0,w.loop.len*.25,w.loop.len*.5,w.loop.len*.75]){
    const v=at(w.loop,d),wait=wrap(d-head(w,time),w.loop.len)/speed,xx=v.x+Math.sin(v.ang)*36,yy=v.y-Math.cos(v.ang)*36;
    line(c,xx,yy,xx,yy-23,'#c3c0a8',4);box(c,xx-10,yy-42,20,22,'#233046','#a59f83');oval(c,xx,yy-36,4,4,wait<2.3?'#ff6b58':'#87dfc0');
   }
  }else if(k==='ruin'){
   for(const n of w.nodes){
    const d=c.createRadialGradient(n.x,n.y,5,n.x,n.y,56);d.addColorStop(0,'#baa3ff88');d.addColorStop(1,'#babaee00');oval(c,n.x,n.y,56,44,d);
    for(let j=0;j<6;j++){const a=j*tau/6;const xx=n.x+40*Math.cos(a),yy=n.y+22*Math.sin(a);c.save();c.translate(xx,yy);c.rotate(.78);box(c,-3,-3,6,6,'#e4cdff');c.restore();}
    c.save();c.translate(n.x,n.y);c.strokeStyle='#d9b8fba8';c.lineWidth=3;c.stroke(new Path2D('M-32 10 V-4 Q-23 -45 0 -50 Q23 -45 32 -4 V10'));c.restore();
   }
  }else{
   for(const xx of [x+129,x+207,x+285]){
    const yy=b-88;line(c,xx,yy-25,xx,yy+22,'#867257',4);line(c,xx-16,yy-15,xx+16,yy-15,'#a99a6f',4);
    oval(c,xx,yy-26,10,9,'#e4bd76','#705836');box(c,xx-14,yy-36,28,6,'#9e633d','#69523b');
   }
  }
 }
 function drawTrack(c,w,time,l,t,r,b){
  const bounds=w.loop.nodes;
  if(!bounds.some(n=>n.x>l-79&&n.x<r+79&&n.y>t-79&&n.y<b+79))return;
  c.save();
   const q=w.loop,v=w.speed??speed;
   for(const [shift,col,width] of [[0,(w.central?'#283341':'#181e32'),57],[-25,'#c8a368',1.5],[25,'#c8a368',1.5],[-10,'#e4d9c0',2.6],[10,'#e4d9c0',2.6]]){
    c.beginPath();for(const [i,n] of q.nodes.entries()){
     const xx=n.x-Math.sin(n.ang)*shift,yy=n.y+Math.cos(n.ang)*shift;if(i)c.lineTo(xx,yy);else c.moveTo(xx,yy);
    }c.closePath();c.strokeStyle=col;c.lineWidth=width;c.stroke();
   }
   for(let d=0;d<q.len;d+=24){
    const n=at(q,d),nx=Math.sin(n.ang),ny=Math.cos(n.ang);if(n.x<l-55||n.x>r+55||n.y<t-55||n.y>b+55)continue;
    line(c,n.x+nx*17,n.y-ny*17,n.x-nx*17,n.y+ny*17,'#b4a49399',2.2);
    if(wrap(d-head(w,time),q.len)<v*2.3&&d%48===0){oval(c,n.x+nx*27,n.y-ny*27,3.4,3.4,'#ffa176');oval(c,n.x-nx*27,n.y+ny*27,3.4,3.4,'#ffa176');}
   }

  if(w.central){
   const n=at(w.loop,0);
   if(n.x>l-170&&n.x<r+170&&n.y>t-70&&n.y<b+70)placard(c,n.x+110,n.y-39,'港务调度环线','#dba172',true);
  }
  c.restore();
 }
 function paint(c,s,l,t,r,b){
  const w=s.map.wing;if(w?.center)drawTrack(c,w.center,s.time,l,t,r,b);
  if(!w||r<w.x-120||l>w.W||b<w.ylo-40||t>w.yhi+40)return;
  const time=s.time,k=w.k,[dark,light,white]=w.colors,Y=(w.a+w.b)/2,lo=w.ylo,hi=w.yhi,x=w.x;
  c.save();
  c.beginPath();c.rect(x-28,lo,w.w+30,hi-lo);c.clip();
  box(c,x,lo,w.w,hi-lo,dark);
  for(let yy=Math.max(lo+18,Math.floor((t-35)/72)*72);yy<=Math.min(hi-12,b+36);yy+=72){
   for(let xx=x+38;xx<x+w.w-35;xx+=68){
    if(k==='corn'){
     line(c,xx-22,yy+7,xx+22,yy+7,'#a8a3686f',3);
     if((xx+yy)%3===0){line(c,xx,yy+7,xx-7,yy-12,'#96a851',3);oval(c,xx,yy,6,11,'#e6b653');}
    }else if(k==='reef'){
     line(c,xx-13,yy,xx+13,yy-4,'#a0e5c44f');oval(c,xx-6,yy+6,3,2,'#bcffe6a0');
    }else if(k==='ruin'){
     c.save();c.translate(xx,yy);c.rotate(.785);box(c,-6,-6,12,12,'#352d66','#b2a2d863');c.restore();
    }else line(c,xx-19,yy,xx+25,yy,'#adbadb5c',2);
   }
  }
  for(const yy of [w.a,w.b]){
   box(c,x-12,yy-38,w.w-20,76,light+'2c');
   line(c,x-11,yy-37,x+w.w-38,yy-37,light+'77');
   line(c,x-11,yy+38,x+w.w-38,yy+38,light+'77');
  }
  if(k==='reef'){
   const fy=w.a+108,is=tide(w,time);
   box(c,x+69,fy-42,w.w-142,84,is?'#5bd8ca8b':'#83c5c64a','#8fffe69c');
   for(let j=0;j<13;j++){const xx=x+77+(j*29+(is?time*94:0))%(w.w-155);line(c,xx-8,fy-10,xx+8,fy,white+'9a');line(c,xx+8,fy,xx-8,fy+10,white+'9a');}
   for(let j=0;j<3;j++){oval(c,x+185+j*66,w.b-120,32,25,'#306d72','#7bdccc');oval(c,x+185+j*66,w.b-125,13,6,'#a8f8b2');}
  }else if(k==='rail'){
   drawTrack(c,w,time,l,t,r,b);
  }else if(k==='ruin'){
   for(const n of w.nodes)for(let j=1;j<=3;j++)oval(c,n.x,n.y,12+j*11,9+j*8,null,light+'99');
   line(c,w.nodes[0].x,w.nodes[0].y,w.nodes[1].x,w.nodes[1].y,light+'66',3);
  }else{
   for(const xx of [x+112,x+279]){
    const y=w.a+126;line(c,xx,y,xx,y+62,'#e8d49d',5);oval(c,xx,y,10,10,light);
    for(let j=0;j<4;j++){const z=time*1.28+j*tau/4;line(c,xx,y,xx+36*Math.cos(z),y+36*Math.sin(z),'#ffeac0',5);}
   }
  }
  landmark(c,w,time);
  const age=time-(s.mapWing?.at??-99);
  if(age<9){
   for(let j=0;j<12;j++){
    const xx=x+70+((j*71+age*(k==='corn'?27:47))%(w.w-145)),yy=Y+57*Math.sin(j+age*.73)+((j%3)-1)*27;
    if(k==='reef'){
     c.fillStyle=j%2===0?'#8cefed':'#f4bde9';c.save();c.translate(xx,yy);c.fill(new Path2D('M-12 0 Q-6 -6 5 -2 L12 -7 L11 4 L4 3 Q-7 6 -12 0Z'));c.restore();
    }else if(k==='corn'){
     const droop=Math.max(0,35-age*3.2);oval(c,xx,yy+droop,7,11,j%2?'#fff3aa':'#ffc069',light);line(c,xx,yy+droop+10,xx-2,yy+droop+19,'#fff5ba',1);
    }else if(k==='rail')oval(c,xx,yy,4,4,'#ffee97');
    else{line(c,xx-7,yy,xx+7,yy,white);line(c,xx,yy-7,xx,yy+7,white);}
   }
  }
  for(const n of w.nodes){oval(c,n.x,n.y+6,22,13,'#172945',light);oval(c,n.x,n.y,13,10,age<9?white:light);}
  c.restore();
 }
 function objects(c,s,l,t,r,b){
  const w=s.map.wing;if(w?.k!=='rail')return;
  for(const route of [w,w.center])for(const u of cars(route,s.time).reverse()){
   if(u.x+55<l||u.x-55>r||u.y+55<t||u.y-55>b)continue;
   c.save();c.translate(u.x,u.y);c.rotate(u.ang);
   if(u.i===0)locomotive(c,route.central);
   else{
    box(c,-39,-17,79,34,u.i===1?'#66868d':'#877979','#182244');
    for(const x of [-30,-18,-6,6,18,30])line(c,x,-12,x,11,'#f3e0bb50',2.3);
    line(c,-37,13,37,13,'#b5d9d1',2.8);
   }
   c.restore();
  }
 }
 function mini(c,w,t,sx,sy){
  if(w?.k!=='rail')return;
  for(const route of [w,w.center]){
  c.save();c.beginPath();for(const [i,n] of route.loop.nodes.entries()){if(i)c.lineTo(n.x*sx,n.y*sy);else c.moveTo(n.x*sx,n.y*sy);}
  c.closePath();c.strokeStyle='#ffe0a2';c.lineWidth=1.5;c.stroke();
  const q=cars(route,t)[0];oval(c,q.x*sx,q.y*sy,2.8,2.8,route.central?'#f79c79':'#fff8c2','#4a2831');c.restore();
  }
 }
 return {add,nearby,interact,tick,current,paint,objects,mini,cars,at,railStatus,hits};
})();
