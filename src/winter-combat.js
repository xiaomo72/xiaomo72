// Holiday material for the real raid renderer. No state/geometry/network writes.
// World stencils are cached by map; their locations are not part of collision.
const WinterCombat=(()=>{
 const style={
  shallow_station:['nursery','#5bd5a1','#fff0b4','#305952','#eaa4a4','#8bbda866'],
  frost_dock:['gantry','#9ad8e7','#ffe0a2','#3a5667','#ca7379','#93b5cb66'],
  abyss_ruins:['astrolabe','#95c9ff','#ffeeac','#555687','#eba5ff','#94a6de73'],
  corn_valley:['sheaf','#a5c77e','#ffe191','#5a6049','#dc7b71','#cfbd795c'],
  deep_tide:['regalia','#a3e0e6','#ffe7ac','#40618a','#dc8ec2','#9fcadd77']
 };
 const quiet=matchMedia('(prefers-reduced-motion: reduce)'), paths=new Map(), plans=new WeakMap();
 let onActor=false;
 function path(d){let p=paths.get(d);if(!p){p=new Path2D(d);paths.set(d,p);}return p}
 function shape(g,d,f='',s='',w=1.4){
   const p=path(d);
   if(f){g.fillStyle=f;g.fill(p)}
   if(s){g.strokeStyle=s;g.lineWidth=w;g.stroke(p);}
 }
 function line(g,x,y,a,b,stroke,w=1.4){g.beginPath();g.moveTo(x,y);g.lineTo(a,b);g.strokeStyle=stroke;g.lineWidth=w;g.stroke()}
 function dot(g,x,y,r,f,s='',w=1.3){
   g.beginPath();g.arc(x,y,r,0,Math.PI*2);
   g.fillStyle=f;g.fill();if(s){g.strokeStyle=s;g.lineWidth=w;g.stroke()}
 }
 function oval(g,x,y,a,b,f){g.beginPath();g.ellipse(x,y,a,b,0,0,Math.PI*2);g.fillStyle=f;g.fill()}
 const ink='#223645',milk='#fff0ce',gold='#d4a561',blush='#ee888d';
 function onWinter(){return typeof WinterWardrobe!=='undefined'&&WinterWardrobe.enabled}
 function withActor(g,e,t,draw){
   onActor=onWinter()&&e.hp>0;
   try{draw(g,e,t)}finally{onActor=false;}
 }
 function tileBlocked(m,x,y,r){
  return x-r<14||x+r>m.W-14||y-r<16||y+r>m.H-16||
   m.walls.some(w=>w.x<x+r&&w.x+w.w>x-r&&w.y<y+r&&w.y+w.h>y-r)||
   (m.extractZones||[]).some(z=>Math.hypot(x-z.x,y-z.y)<r+z.radius+34)||
   (m.containers||[]).some(c=>Math.hypot(x-c.x,y-c.y)<r+31)||
   (m.bushes||[]).some(b=>Math.hypot(x-b.x,y-b.y)<r+(b.r||18)*.8);
 }
 function plan(m,id){
  const prop=[], rail=[], medallions=[], spawn=m.spawn||{x:m.W/2,y:m.H/2};
  const room=m.rooms||[];
  function add(x,y,d,centers){
   for(const [dx,dy] of centers){
    const px=Math.round(x+dx),py=Math.round(y+dy);
    if(tileBlocked(m,px,py,d)||prop.some(q=>Math.hypot(q.x-px,q.y-py)<d*2+20))continue;
    prop.push({x:px,y:py});return;
   }
  }
  // Scan a fuller arc at each entry, while honoring walls, loot, bushes and exits.
  const entryOffsets=[[112,-54],[106,54],[74,-62],[114,16],[68,63],[150,48],[148,-47],[104,84],[102,-98],[185,-70],[184,70],[206,21],[166,-105]];
  add(spawn.x,spawn.y,30,entryOffsets);
  add(spawn.x,spawn.y,30,entryOffsets.map(([x,y])=>[-x,y]));
  for(const sector of [-1,1])for(const height of [-1,1]){
   for(const [u,v] of [[67,83],[115,104],[162,47],[127,127],[87,136],[205,81],[205,131],[230,70]]){
    const x=spawn.x+sector*u,y=spawn.y+height*v;
    if(tileBlocked(m,x,y,17)||prop.some(p=>Math.hypot(p.x-x,p.y-y)<48))continue;
    medallions.push({x,y,side:sector});break;
   }
  }
  if(id==='deep_tide'&&typeof DeepTide!=='undefined'){
   const {cx,cy}=DeepTide.arena;
   const options=[[106,34],[121,19],[128,5],[138,41],[154,-28],[164,25],[173,-49],[101,62],[148,58],[87,94],[134,-89],[210,-46]];
   add(cx,cy,34,options);
   add(cx,cy,34,options.map(([x,y])=>[-x,y]));
  }
  for(const r of room){
   if(prop.length>=15)break;
   const x=r.x+r.w/2,y=r.y+r.h/2;
   add(x,y,36,[[-r.w*.3,-r.h*.29],[r.w*.3,-r.h*.29],[-r.w*.26,r.h*.24],[r.w*.26,r.h*.24]]);
  }
  for(const [i,w] of m.walls.entries()){
   if(w.w<65||w.h<10||(i%2!==0&&id!=='deep_tide')||rail.length>=32)continue;
   const a=w.x+9,b=w.y+Math.min(w.h*.3,5),c=Math.min(w.x+w.w-9,a+(id==='deep_tide'?132:118));
   if((m.extractZones||[]).some(z=>Math.hypot((a+c)/2-z.x,b-z.y)<z.radius+41))continue;
   rail.push({a,b,c});
  }
  return {prop,rail,medallions};
 }
 function ice(g,x,y,s,color){
  g.save();g.translate(x,y);g.scale(s,s);
  shape(g,'M0 -8L1.8 -2.1L8 0L1.8 2L0 8L-2 2L-8 0L-2 -2Z',color);
  g.restore();
 }
 function bell(g,x,y,s,color=gold){
  g.save();g.translate(x,y);g.scale(s,s);
  shape(g,'M-4 -2Q-5 -7 0 -8Q5 -7 4 -2L6 3Q0 6 -6 3Z',color,ink,1.6);
  line(g,-1,-5,2,-3,milk,1);dot(g,0,5,1.4,milk,ink,.75);g.restore();
 }
 function bow(g,x,y,s,color='#b94763'){
  g.save();g.translate(x,y);g.scale(s,s);
  shape(g,'M-1 -1L-6 7L-2 6L1 8L2 2L5 7L7 6L8 7L6 1Z','#763954',ink,1.2);
  shape(g,'M0 0C-4 -6 -12 -6 -11 -1L-9 4Q-6 5 0 1Q7 6 10 3L12 -1Q11 -6 4 -4Z',color,ink,1.35);
  shape(g,'M-9 -2Q-5 -2 -2 0M3 0Q8 -3 10 -1','',blush,1);
  dot(g,0,0,2.1,gold,ink,1);
  g.restore();
 }
 function holly(g,x,y,s){
  g.save();g.translate(x,y);g.scale(s,s);
  shape(g,'M0 1Q-8 3 -13 -3L-11 -4L-13 -7Q-5 -8 0 -1Q4 -10 10 -9L10 -5L13 -4Q7 3 0 1Z','#559a72',ink,1.25);
  dot(g,-2.5,0,2.65,'#e77280',ink,.8);dot(g,2.1,-1.3,2.6,'#bb4060',ink,.8);dot(g,.2,2,2.55,'#f2978c',ink,.8);
  g.restore();
 }
 function cap(g,x,y,s,flip=1){
  g.save();g.translate(x,y);g.scale(s*flip,s);
  shape(g,'M-9 1Q-7 -11 1 -12Q9 -14 14 -6L16 -4L12 -2Q8 -8 6 1Z','#b83f5d',ink,1.55);
  shape(g,'M-5 -3Q0 -10 8 -10Q3 -7 2 0Z','#f18590');
  shape(g,'M-9 -1Q-3 -3 5 -1Q8 0 7 4Q-2 6 -10 3Z',milk,ink,1.2);
  dot(g,15,-3.5,3.1,milk,ink,1.1);g.restore();
 }
 function pearl(g,x,y,s){
  g.save();g.translate(x,y);g.scale(s,s);
  shape(g,'M0 -9L3 -2L8 0L3 3L0 8L-3 3L-8 0L-3 -2Z','#d5eaea','#446278',1);
  dot(g,0,0,3,'#fff3d8','#aa6a94',.9);g.restore();
 }
 function scenery(g,p,skin,t,still){
  const [kind,a,b,c,d,chalk]=skin;
  g.save();g.translate(p.x,p.y);g.lineJoin='round';g.lineCap='round';
  oval(g,4,16,35,11,'#17263836');
  g.save();g.globalAlpha*=.45;
  shape(g,'M-35 20L-17 22M-33 24L-21 25M20 20L34 18M24 24L31 23','',a,1.4);
  g.restore();
  if(kind==='nursery'){
   oval(g,0,12,29,15,chalk);
   shape(g,'M-20 12L-14 22Q0 27 14 22L20 12Z',c,ink,2);
   shape(g,'M-25 6Q-24 -18 -11 -29Q0 -37 11 -29Q24 -18 25 6Q18 14 0 14Q-18 14 -25 6Z','#579f994c','#376875',2.2);
   shape(g,'M-20 5Q-18 -14 -11 -21M14 -22Q21 -15 21 -7','',a,1.75);
   shape(g,'M0 -28L5 -20L1 -21L14 -9L6 -10L18 2L4 0L4 10H-5V1L-17 3L-6 -9L-12 -9L-1 -20L-6 -19Z','#328a66',ink,1.6);
   for(const [x,y] of [[0,-24],[-4,-13],[6,-7],[-8,1],[3,3]])dot(g,x,y,2.3,(x<0?d:b),ink,.67);
   line(g,-20,19,20,19,b,1.5);
  }else if(kind==='gantry'){
   shape(g,'M-31 12H31V19H-31Z',c,ink,2);
   shape(g,'M-24 12V-29H-15V13ZM26 12V-29H17V13Z','#60748e',ink,2.1);
   shape(g,'M-27 -29H26L31 -18H-32Z','#9c653e',ink,2.3);
   shape(g,'M-23 -30Q-9 -34 3 -30Q20 -33 25 -30L27 -26H-26Z','#ebf2ef','#b3c9d6',1);
   shape(g,'M-21 -17Q0 7 21 -17','',a,1.8);
   for(const [x,y] of [[-16,-11],[0,-3],[16,-11]])bell(g,x,y+4,.48,b);
   bow(g,-19,-10,.54,d);bow(g,20,-10,.54,d);
   line(g,-14,13,14,13,b,1.35);
  }else if(kind==='astrolabe'){
   shape(g,'M-32 13L0 1L32 13L0 26Z',c,ink,1.8);
   shape(g,'M-28 12L0 3L28 12L0 23Z','',chalk,1.05);
   shape(g,'M-22 6Q-36 -14 -16 -32Q1 -48 19 -28Q36 -8 20 6L13 6Q27 -7 14 -24Q1 -40 -11 -25Q-26 -11 -14 7Z','#424473',ink,2.1);
   shape(g,'M-21 -21Q0 -54 22 -22','',a,1.7);
   shape(g,'M0 -35Q15 -20 8 -7L0 3L-8 -7Q-15 -20 0 -35Z','#736bae',a,1.45);
   line(g,0,-31,0,-4,b,1.1);
   ice(g,0,-15,1.05,b);ice(g,-24,-14,.46,d);ice(g,23,-13,.46,d);
  }else if(kind==='sheaf'){
   shape(g,'M-27 13L-19 -21L-9 -23L-12 12ZM28 13L19 -21L10 -23L14 12Z','#886846',ink,2);
   shape(g,'M-26 -15L0 -33L27 -15L22 -13L0 -25L-22 -12Z','#bd794d',ink,2);
   shape(g,'M-25 -15L0 -32L25 -15','',b,1.4);
   shape(g,'M-16 -11Q0 2 18 -11','',a,1.95);
   for(const x of [-13,0,13]) { bell(g,x,x===0?-2:-7,.65,b); }
   shape(g,'M-6 0Q-16 11 -4 14Q6 16 11 1L8 12L1 16L-9 16Z',a,ink,1.3);
   shape(g,'M-6 -1L-8 7L2 14L9 5L8 -1Z','#edba5c',ink,1.3);
   bow(g,-1,10,.68,d);
  }else{
   shape(g,'M-33 12L-24 -2L-26 -26L-15 -30L-11 10ZM33 12L24 -2L26 -26L15 -30L11 10Z',c,ink,2.2);
   shape(g,'M-25 -24Q-18 -49 0 -45Q23 -40 26 -24L17 -24Q8 -39 0 -39Q-10 -43 -18 -24Z','#967aac',ink,2);
   shape(g,'M-24 -27Q-10 -48 0 -44Q14 -43 23 -28','',a,1.70);
   shape(g,'M-15 -18Q0 2 16 -18','',a,1.5);
   for(const [x,y] of [[-12,-14],[-6,-9],[0,-7],[6,-9],[12,-14]])dot(g,x,y,x===0?3:1.7,b,ink,.6);
   pearl(g,0,-34,1.1);bow(g,0,-6,.80,d);
   oval(g,0,19,25,6,chalk);
  }
  if(!still){
   const alpha=.47+Math.sin(t*1.28+p.x*.024)*.12;
   g.globalAlpha*=alpha;
   ice(g,-28,-30,.48,a);ice(g,27,-22,.37,b);
  }
  g.restore();
 }
 function drawMap(g,s,bounds,layer){
  if(!onWinter()||!s?.map||!style[s.mapDef.id])return;
  let scene=plans.get(s.map);
  if(!scene){scene=plan(s.map,s.mapDef.id);plans.set(s.map,scene)}
  const skin=style[s.mapDef.id],still=quiet.matches||document.body.classList.contains('perf-low');
  const {l,t,r,b}=bounds;
  g.save();
  if(layer!=='rail'&&skin[0]==='regalia'&&typeof DeepTide!=='undefined'){
   const {cx,cy}=DeepTide.arena;
   for(const side of [-1,1]){
    const x=cx+side*78,y=cy+54;
    if(x+48<l||x-48>r||y+28<t||y-28>b)continue;
    g.save();g.translate(x,y);g.scale(side,1);g.globalAlpha*=.65;
    shape(g,'M-21 16Q-16 -2 -4 -6Q3 -14 14 -19M-14 10Q-7 9 0 14M-7 0Q-11 -6 -11 -12M-3 -5Q4 -6 10 -2M4 -12Q3 -15 5 -20','','#98c8cc',2);
    for(const [px,py] of [[-11,-12],[0,14],[10,-2],[5,-20],[14,-19]])dot(g,px,py,2.15,'#e2c79e','#617f8b',.9);
    pearl(g,-20,17,.62);g.restore();
   }
  }
  if(layer!=='rail')for(const p of scene.medallions){
   if(p.x+26<l||p.x-26>r||p.y+16<t||p.y-16>b)continue;
   g.save();g.translate(p.x,p.y);g.scale(p.side,1);g.globalAlpha*=.72;
   const [kind,accent,brass,worn,berry,pale]=skin;
   if(kind==='gantry'){
    shape(g,'M-20 7L-10 -7H22L12 7Z','#34607980','#8db2c9',1.3);
    shape(g,'M-16 3L-9 -3M-9 5L-2 -3M4 5L11 -3M12 5L18 -3','',brass,1.8);
   }else if(kind==='astrolabe'){
    shape(g,'M-22 7L-12 -5L0 1L12 -7L20 -2','',accent,1.65);
    ice(g,-12,-5,.60,brass);ice(g,0,1,.8,brass);ice(g,12,-7,.56,berry);
   }else if(kind==='nursery'){
    shape(g,'M-20 6Q-4 -15 19 3Q2 19 -20 6Z',pale,worn,1.28);
    shape(g,'M-15 6Q0 0 17 4','',accent,1.7);dot(g,1,3,1.7,brass);
   }else if(kind==='sheaf'){
    shape(g,'M-17 11Q0 9 19 -9M-9 9Q-19 0 -17 -5Q-10 0 -8 8M3 5Q-4 -3 -2 -9Q2 -7 6 3M11 0Q11 -7 15 -11Q16 -8 13 -2','',brass,1.7);
   }else{pearl(g,-13,0,.58);pearl(g,0,3,.78);pearl(g,13,0,.58)}
   g.restore();
  }
  if(layer!=='rail')for(const p of scene.prop){
   if(p.x+42<l||p.x-42>r||p.y+27<t||p.y-53>b)continue;
   scenery(g,p,skin,s.time,still);
  }
  if(layer!=='prop')for(const w of scene.rail){
   const {a,b:y,c}=w;if(c<l||a>r||y+18<t||y-4>b)continue;
   g.beginPath();g.moveTo(a,y+1);g.quadraticCurveTo((a+c)/2,y+19,c,y+1);
   g.strokeStyle=skin[3];g.lineWidth=3;g.stroke();
   g.strokeStyle=skin[1];g.lineWidth=1;g.stroke();
   for(let j=1;j<=5;j++){
    const u=j/6,x=a+(c-a)*u,dy=y+36*u*(1-u);
    dot(g,x,dy+3,j===3?2.9:2.1,j%2===0?skin[4]:skin[2],ink,.8);
   }
   if(skin[0]==='regalia')pearl(g,(a+c)/2,y+11,.57);
   else if(skin[0]==='gantry')bow(g,(a+c)/2,y+9,.33);
  }
  g.restore();
 }
 // Design the materials per silhouette rather than issuing the same cap.
 const snow='#ffeecf', pewter='#32485d', wine='#913b57', wineLite='#d87187', pine='#367560', mint='#bce3cf';
 function braid(g,d,bright=gold,thick=2.5){shape(g,d,'','#3c3a55',thick+1.7);shape(g,d,'',bright,thick)}
 function shellFabric(g,x,y,flip,t){
   g.save();g.translate(x,y);g.scale(flip,1);
   const tail=Math.sin(t*7);
   g.beginPath();g.moveTo(-9,1);g.quadraticCurveTo(-22,3-tail*2,-25,13+tail*2);
   g.lineTo(-23,18+tail*2);g.quadraticCurveTo(-19,14,-12,13);g.lineTo(-3,4);
   g.fillStyle=wine;g.fill();g.strokeStyle=ink;g.lineWidth=1.35;g.stroke();
   g.beginPath();g.moveTo(-23,14+tail*2);g.quadraticCurveTo(-16,13,-11,9);
   g.strokeStyle=snow;g.lineWidth=1.25;g.stroke();g.restore();
 }
 function helm(g,f){
   g.save();g.scale(f,1);
   shape(g,'M-15 -9Q-15 -20 -8 -23Q4 -28 13 -18L10 -15Q5 -22 -4 -19L-10 -12L-9 -8Z',pine,ink,1.7);
   braid(g,'M-13 -12Q-12 -21 -4 -22Q5 -24 12 -18',mint,1.2);
   shape(g,'M-13 3Q-15 9 -7 12L1 13L8 9L7 5Q0 10 -7 7L-9 4Z',wine,ink,1.45);
   braid(g,'M-9 7Q-1 12 6 7',snow,1.05);
   ice(g,-10,-14,.36,snow);g.restore();
 }
 function jellyCoif(g,e,t){
   const wave=quiet.matches?0:Math.sin(t*5+e.seed)*1.2;
   g.save();g.translate(0,wave);
   shape(g,'M-19 -4Q-18 -15 -11 -18Q0 -22 10 -17Q16 -13 19 -5L14 -7Q8 -14 0 -15Q-11 -15 -14 -7Z','#855481','#512f67',1.25);
   braid(g,'M-17 -7Q-11 -17 0 -17Q12 -17 17 -8','#f5cdb2',1.25);
   for(const [x,y] of [[-15,-7],[-8,-13],[0,-15],[8,-13],[15,-7]]){
     dot(g,x,y,1.45,x===0?'#fff3cf':'#e4b0bf','#663957',.6);
   }
   shape(g,'M-19 3Q0 13 19 3L18 6Q0 15 -18 6Z','#a85275','#682956',1.1);
   braid(g,'M-18 4Q-11 8 -4 8M5 8Q12 7 18 4',snow,1);
   ice(g,0,-7,.42,'#fff1bd');g.restore();
 }
 function frostWing(g,e,t){
   const wing=29+3*Math.sin(t*6+e.seed);
   for(const side of [-1,1]){
     g.save();g.scale(1,side);
     shape(g,'M-11 18Q-6 15 3 12L8 14Q1 21 -8 27Z',wine,'#344a7e',1.3);
     g.translate(0,(wing-29)*.72);
     braid(g,'M-8 24Q-4 20 4 16',snow,1.45);
     braid(g,'M-6 21Q-3 17 2 15','#d68b9e',.85);
     ice(g,-4,20,.32,'#f7d9a0');g.restore();
   }
   shape(g,'M-17 -4Q-13 -6 -10 -2V2Q-16 5 -19 4Z',pine,ink,1.15);
 }
 function crabWool(g,t){
   for(const f of [-1,1]){g.save();g.scale(f,1);
    shape(g,'M17 -13Q20 -7 27 -7L29 -4Q24 2 17 -2Q15 -6 17 -13Z',f===1?wine:pine,ink,1.45);
    braid(g,'M17 -11Q21 -6 26 -6',snow,1.23);g.restore();}
   shape(g,'M-16 4Q0 1 16 4L13 12Q0 17 -13 12Z','#8f425d','#4c2d42',1.45);
   braid(g,'M-13 8Q0 13 12 8',gold,1.2);
   ice(g,0,6,.5,snow);
 }
 function charm(g,e,t){
  if(!onActor)return;
  const id=e.typeId, facing=Math.cos(e.angle||0)<0?-1:1, time=quiet.matches?0:t;
  g.save();g.lineCap='round';g.lineJoin='round';if(e.hitFlash>0)g.globalAlpha*=.30;
  switch(id){
   case 'diver':helm(g,facing);break;
   case 'octo':
    shellFabric(g,-3,8,facing,time);
    shape(g,'M-14 2Q0 9 14 2L14 6Q0 14 -14 6Z',wine,ink,1.2);
    braid(g,'M-13 4Q0 10 13 4',snow,1);
    holly(g,facing*7,-17,.78);
    break;
   case 'crab':crabWool(g,time);break;
   case 'jelly':jellyCoif(g,e,time);break;
   case 'eel':
    shape(g,'M-14 -4Q-6 -4 -4 -2L-6 5Q-12 8 -15 6Q-11 1 -14 -4Z','#8e537e',ink,1.1);
    braid(g,'M-14 4Q-9 5 -6 1',mint,1.4);ice(g,-10,1,.27,snow);break;
   case 'ray':frostWing(g,e,time);break;
   case 'doubao':
    cap(g,0,-25,.91,facing);
    shape(g,'M-16 2L-12 0L-9 14L-2 18L-5 22L-13 18Z',pine,ink,1.25);
    braid(g,'M-12 4L-9 14L-3 18',snow,1.2);
    bell(g,-facing*10,9,.55,'#ffd6a4');break;
   case 'muscle_liang':
    shellFabric(g,-5,-8,facing,time);
    shape(g,'M-14 -14Q-8 -9 1 -10Q10 -12 16 -15L14 -7Q0 0 -14 -8Z',wine,ink,1.45);
    braid(g,'M-13 -10Q1 -4 14 -11',snow,1.45);
    ice(g,0,-6,.5,snow);break;
   case 'tide_shrimp':shape(g,'M-14 -10Q-8 -13 -3 -9L3 -6L2 -2L-5 -4L-13 -5Z','#8c4d81',ink,1.25);braid(g,'M-13 -8Q-8 -8 -5 -6',snow,1.05);bell(g,-6*facing,0,.55);break;
   case 'tide_crab':crabWool(g,time);holly(g,10*facing,-10,.76);break;
  }
  g.restore();
 }
 function leviathan(g,e){
  if(!onActor)return;
  g.save();g.lineCap=g.lineJoin='round';if(e.hitFlash>0)g.globalAlpha*=.3;
  // Armored rear plates and wing cuffs, separate from the muzzle/front warning.
  shape(g,'M-38 -10Q-35 -19 -26 -24L-13 -28L-8 -18L-11 0L-8 18L-13 28L-26 24Q-35 19 -38 11L-31 0Z','#582f59','#221f3e',1.9);
  shape(g,'M-35 -11Q-32 -18 -25 -23L-17 -25L-13 -18L-16 -3L-29 -2Z','#9b5377','#452d57',1.5);
  shape(g,'M-35 10Q-33 16 -25 22L-17 26L-13 17L-16 3L-28 2Z','#9b5377','#452d57',1.5);
  for(const side of [-1,1]){
   g.save();g.scale(1,side);
   shape(g,'M-12 27L0 27Q6 27 6 32L6 41L1 43L-11 42L-13 39Z','#643c68','#212942',1.3);
   braid(g,'M-11 32L5 32M-11 36L3 36','#bde0e8',1.35);
   shape(g,'M-33 11L-25 12L-25 18L-16 19','',snow,1.2);
   for(const i of [-30,-23])dot(g,i,13,1.4,'#ffd9aa','#684567',.65);
   g.restore();
  }
  braid(g,'M-30 0H-22M-11 0H-4','#bce4d8',1.4);
  g.save();g.translate(-22,0);g.rotate(.76);
  shape(g,'M0 -9L7 -2L7 3L0 10L-7 3L-7 -2Z','#2b4660',gold,1.65);
  ice(g,0,0,.83,'#fff1d1');
  g.restore();g.restore();
 }
 function corn(g){
  if(!onActor)return;
  g.save();g.translate(-52,-107);g.scale(6.5,6.5);cap(g,-3,0,1.11,-1);g.restore();
 }
 function cornVest(g){
  if(!onActor)return;
  g.save();g.translate(0,-171);g.scale(6.2,6.2);
  shape(g,'M-9 -2Q-7 -4 0 -3Q8 -5 9 0L3 3L4 10L1 9L-3 12L-2 3Z',wine,ink,1.3);
  braid(g,'M-7 0Q-3 2 1 0Q5 2 7 0',snow,1.2);ice(g,0,0,.32,snow);g.restore();
 }
 function canopy(g){
  if(!onActor)return;
  for(const [x,y,c] of [[-237,-25,milk],[-124,-43,blush],[124,-43,blush],[237,-25,milk]]){
   g.save();g.translate(x,y);g.scale(5,5);ice(g,0,0,1.04,c);g.restore();
  }
 }
 function cat(g){
  if(!onActor)return;
  g.save();g.lineJoin='round';
  shape(g,'M-21 -21Q-16 -33 -8 -33L-4 -28Q-7 -20 -17 -18Z','#a84462',ink,1.3);
  braid(g,'M-19 -21Q-13 -20 -6 -28',snow,1.28);
  holly(g,-9,-28,.51);g.restore();
 }
 function catCape(g,e,t){
  if(!onActor)return;
  const sway=quiet.matches?0:Math.sin(t*4)*.85;
  g.save();g.rotate(sway*.017);if(e.hitFlash>0)g.globalAlpha*=.38;
  shape(g,'M-16 9Q-11 7 -7 12L0 14L7 12Q11 7 16 9L25 16L20 23L11 20L9 16Q2 21 -1 21Q-5 21 -9 16L-11 20L-20 23L-25 16Z','#7b3862','#392841',1.5);
  braid(g,'M-22 17L-18 20L-11 18M22 17L18 20L11 18',snow,1.75);
  pearl(g,0,16,.64);
  shape(g,'M-2 21Q0 26 0 30L4 33L2 26L5 22Z','#e4ad67','#5a3c42',1);g.restore();
 }
 function royalUnder(g,tag,x,y,h,sector,glancing=0){
  if(!onActor||tag!=='queen')return;
  const scale=h/278;
  g.save();g.translate(x+.52*h,y+.463*h);g.rotate(glancing*.36);g.scale(scale,scale);
  if(sector%4===2)g.scale(.80,1);
  const s=sector>4?-1:1;g.scale(s,1);
  shape(g,'M-19 -8C-29 -9 -41 7 -43 24Q-40 37 -44 47Q-16 41 -8 24L4 -6L9 -7L23 -4Q36 5 39 26L36 42Q24 36 17 25L1 7Z','#76567e','#3b3a60',2.2);
  braid(g,'M-41 23Q-32 22 -23 12M-41 41Q-22 36 -10 22M37 26Q32 20 26 16','#d7c9be',1.7);
  for(const [a,b] of [[-33,26],[-26,22],[-20,17],[29,18],[33,23]])dot(g,a,b,1.45,milk,'#65516c',.8);
  g.restore();
 }
 function royal(g,tag,x,y,h,sector,roll=0){
  if(!onActor)return;
  // Every badge is inside the same mirrored local pose as the body.
  const side=(sector>4?-1:1);
  const rig={
    queen:[.538,.481,1.17], shark:[.545,.52,1], lion:[.551,.535,.97],
    clam:[.544,.567,1.03], eel:[.545,.563,.92]
  }[tag];
  if(!rig)return;
  const [xx,yy,scale]=rig;
  g.save();g.translate(x+(xx+(sector%4===2?.038:0)*side)*h,y+yy*h);g.rotate(roll);g.scale(scale,scale);
  if(tag==='queen'){
   shape(g,'M-15 -7L-9 -6L-3 -2L0 1L3 -2L9 -6L15 -7L12 2L5 5Q2 13 0 15Q-2 13 -5 5L-12 2Z','#915379',ink,1.4);
   braid(g,'M-14 -5Q-7 -4 0 3Q7 -4 14 -5',snow,1.3);
   pearl(g,0,5,1.03);dot(g,-10,0,1.25,milk);dot(g,10,0,1.25,milk);
  }else if(tag==='shark'){
   shape(g,'M-12 -5H12V1L8 5L-8 5L-12 1Z','#497481',ink,1.3);braid(g,'M-10 -2H10','#e9d7b7',1.05);bell(g,0,4,.59);
  }else if(tag==='clam'){
   shape(g,'M-12 1Q0 -6 12 1Q9 7 0 7Q-9 7 -12 1Z','#9d6992',ink,1.2);pearl(g,0,1,.95);
  }else if(tag==='lion'){
   shape(g,'M-12 1Q-11 -5 -8 -3Q-6 -10 0 -4Q6 -10 8 -3Q11 -5 12 1Q7 7 0 7Q-7 7 -12 1Z',wine,ink,1.2);pearl(g,0,0,.73);
  }else{
   shape(g,'M-14 -2Q0 -7 14 -2L10 3L6 4L4 1L-8 4L-13 2Z','#437f73',ink,1.1);braid(g,'M-11 0Q1 -3 11 -1',mint,1.2);ice(g,3,0,.36,milk);
  }
  g.restore();
 }
 return {map:drawMap,withActor,charm,leviathan,corn,cornVest,canopy,cat,catCape,royal,royalUnder};
})();
