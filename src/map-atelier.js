// World-space art for the three original stations. No game RNG, collision or loot changes.
const MapAtelier=(()=>{
 const ids=['shallow_station','frost_dock','abyss_ruins'];
 const skins=[
  {base:'#cbe8de',night:'#204c58',tile:'#99ccc1',seam:'#54a8a3',road:'#aedbc9',cream:'#e1eed9',ink:'#2f6374',room:'#daeee4',roomNight:'#305d68',hi:'#e7ffff',edge:'#348a95',sign:'#e2f3e4',signal:'#087e91',trim:'#e0aa68'},
  {base:'#91aabc',night:'#34465d',tile:'#738da1',seam:'#456683',road:'#7c91a5',cream:'#bcc6d0',ink:'#293951',room:'#a8bac8',roomNight:'#465e73',hi:'#ecf5fa',edge:'#5b7697',sign:'#f1c68a',signal:'#ffc974',trim:'#d98a53'},
  {base:'#2a3454',night:'#222a49',tile:'#434c66',seam:'#536386',road:'#364261',cream:'#526584',ink:'#171f34',room:'#3b4a69',roomNight:'#303c5d',hi:'#abbcba',edge:'#687294',sign:'#bae2ce',signal:'#8ecab8',trim:'#bc9e81'}
 ];
 const cache=new WeakMap();
 const PI=Math.PI,TAU=PI*2;
 const glyphs={
  wave:'M-43 10Q-25 10-15-4Q2-22 11-6Q4-10-2 0Q-9 12 8 13Q22 13 43 2M-34 19Q-16 23 2 19t39-5',
  tail:'M-48-19Q-22-24-1-4Q16-25 45-18Q35 3 11 7L6 22H-7L-12 6Q-39 3-48-19Z',
  eye:'M-40 0Q0-32 40 0Q0 32-40 0Z M-12 0a12 12 0 1 0 24 0a12 12 0 1 0-24 0Z',
  star:'M0-24L4-6 20-12 9 0 22 10 5 7 0 26-5 8-21 13-9 1-20-11-4-7Z',
  ship:'M-44 5H43L30 21H-26ZM-19 1V-14H17V1M-8-15V-23H7V-15M26-4H32',
  scope:'M-34 12H33 M-17 10Q9 9 17-10 M-30-11L3-25 11-12-21 2Z M6 10V1',
  flask:'M-8-24H8 M-5-24V-8L-24 15q-4 7 5 8h38q8-1 5-8L5-8v-16 M-16 12q9-8 17 0t16 0',
  firstaid:'M-8-26H8V-8H26V8H8V26H-8V8H-26V-8H-8Z',
  blade:'M-32 15L-8-23H11L35 15 23 21 11 12h-25l-11 8Z'
 };
 const paths={};
 function draw(c,d,fill,stroke,l=1){const p=paths[d]||(paths[d]=new Path2D(d)); if(fill){c.fillStyle=fill;c.fill(p);}if(stroke){c.strokeStyle=stroke;c.lineWidth=l;c.stroke(p);}}
 function line(c,points,col,width=1){c.strokeStyle=col;c.lineWidth=width;c.beginPath();points.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.stroke();}
 function oval(c,x,y,rx,ry,fill,stroke,l=1){c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.lineWidth=l;c.stroke();}}
 function rect(c,x,y,w,h,r,fill,stroke,l=1){if(w<1||h<1)return;c.beginPath();c.roundRect(x,y,w,h,Math.min(r,w*.5,h*.5));if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.lineWidth=l;c.stroke();}}
 function stamp(c,type,x,y,s,col,f){c.save();c.translate(x,y);c.scale(s,s);c.lineCap='round';c.lineJoin='round';draw(c,glyphs[type],f,col,2.3);c.restore();}
 function text(c,s,x,y,ink,size=13,align='center'){c.font='900 '+size+'px "PingFang SC","Microsoft YaHei","Noto Sans CJK SC",sans-serif';c.textBaseline='middle';c.textAlign=align;c.fillStyle=ink;c.fillText(s,x,y);}
 function rail(c,pts,k){
  c.lineCap='round';c.lineJoin='round';
  line(c,pts,'#30475b45',67);line(c,pts,'#8c9eac79',59);
  for(let j=1;j<pts.length;j++){
   const [x,y]=pts[j-1],[xx,yy]=pts[j],dx=xx-x,dy=yy-y,len=Math.hypot(dx,dy)||1,ux=dx/len,uy=dy/len;
   for(let d=13;d<len-6;d+=23){
    const a=x+ux*d,b=y+uy*d;
    line(c,[[a+uy*22,b-ux*22],[a-uy*22,b+ux*22]],'#435165bd',5);
   }
   for(const side of [-17,17]){
    const u=uy*side,v=-ux*side;
    line(c,[[x+u,y+v],[xx+u,yy+v]],'#34495c',5);
    line(c,[[x+u-.8,y+v-1.4],[xx+u-.8,yy+v-1.4]],k.cream,1.3);
   }
  }
 }
 function roomBadge(r,i){
  const t=r.label;
  if(i===0)return /声呐|观测/.test(t)?'scope':/医疗/.test(t)?'firstaid':/实验|培育/.test(t)?'flask':/补给/.test(t)?'ship':'tail';
  if(i===1)return /军械/.test(t)?'blade':/冷链/.test(t)?'star':'ship';
  return /利维坦|鲸/.test(t)?'tail':/星|晶/.test(t)?'star':/潮/.test(t)?'wave':'eye';
 }
 function room(c,r,i,k,night){
  c.save();
  rect(c,r.x,r.y,r.w,r.h,7,night?k.roomNight:k.room);
  c.clip();
  const x=r.x+r.w/2,y=r.y+r.h/2;
  if(i===0){
   for(let x=r.x+8;x<r.x+r.w;x+=46)line(c,[[x,r.y],[x,r.y+r.h]],night?'#86c5c746':'#f5ffff9e',1);
   for(let y=r.y+8;y<r.y+r.h;y+=46)line(c,[[r.x,y],[r.x+r.w,y]],night?'#86c5c746':'#f5ffff9e',1);
   oval(c,x,y,Math.min(83,r.w*.22),Math.min(66,r.h*.24),night?'#33697491':'#87c9bf66',k.seam,2);
   oval(c,x,y,79,60,null,night?'#9cd5cf6f':'#eefdf2d9',3);
   c.globalAlpha=.64;stamp(c,roomBadge(r,i),x,y,1.1,night?k.hi:k.ink);c.globalAlpha=1;
   for(const s of [-1,1]){
     const u=r.x+r.w/2+s*(r.w*.34);
     rect(c,u-14,r.y+35,28,r.h-70,12,night?'#48828c88':'#a6d8ca6f',night?'#a2d1d16b':'#7bb8b6b1',1);
     for(let q=0;q<3;q++)oval(c,u,r.y+r.h*(.25+.24*q),3.3,3.3,night?'#bbddd5':'#5e9d9e');
   }
  }else if(i===1){
   for(let x=r.x+24;x<r.x+r.w;x+=60)line(c,[[x,r.y],[x,r.y+r.h]],'#59758f68',2);
   for(let y=r.y+28;y<r.y+r.h;y+=52)line(c,[[r.x,y],[r.x+r.w,y]],'#d1dfe987',2);
   rect(c,r.x+42,r.y+43,r.w-84,r.h-85,10,null,night?'#d1a270b3':'#ebc085',4);
   c.save();c.setLineDash([10,8]);rect(c,r.x+49,r.y+50,r.w-98,r.h-99,7,null,'#465f76a6',1.7);c.restore();
   const s=Math.min(1.8,r.w/240);
   c.globalAlpha=.76;stamp(c,roomBadge(r,i),x,y,s,night?'#d5dfdf':k.ink);c.globalAlpha=1;
   for(const ofs of [-.32,.32]){const xx=x+r.w*ofs;line(c,[[xx,r.y+55],[xx,r.y+r.h-55]],'#354d60a0',4);}
  }else{
   for(let y=r.y+48;y<r.y+r.h-25;y+=38)for(let x=r.x+24+(Math.round(y/38)%2)*17;x<r.x+r.w-23;x+=57)
     line(c,[[x,y],[x+38,y],[x+42,y+3]],'#77829b36',1.4);
   const long=Math.min(r.w*.285,119),high=Math.min(r.h*.31,93);
   oval(c,x,y,long,high,'#26365594','#6f8da0a6',2.2);
   oval(c,x,y,long-12,high-11,null,'#94886d99',2);
   for(let a=0;a<TAU-.01;a+=PI/8){
    const u=Math.cos(a),v=Math.sin(a);line(c,[[x+u*(long-6),y+v*(high-6)],[x+u*(long+5),y+v*(high+5)]],'#89b29c99',2.2);
   }
   c.globalAlpha=.74;stamp(c,roomBadge(r,i),x,y,1.24,'#a6d0b7');c.globalAlpha=1;
  }
  c.restore();
 }
 function patch(c,m,i,night){
  const k=skins[i],W=m.W,H=m.H,x=(i===1&&m.wing?.center?m.coreW:W)/2,y=H/2;
  c.lineCap='round';c.lineJoin='round';
  const g=c.createLinearGradient(0,H, W*.8,0);
  g.addColorStop(0,night?k.night:k.base);g.addColorStop(1,night?i===0?'#2b6065':i===1?'#344459':'#1c2541':i===0?'#e9f1d7':i===1?'#bccad6':'#424f71');
  c.fillStyle=g;c.fillRect(0,0,W,H);
  // Grout, rivets and rock seams: three different grounds, all kept noticeably below combat cues.
  if(i===0){
   for(let j=45;j<H;j+=65)for(let l=48+(Math.round(j/65)%2)*36;l<W-35;l+=87){
    line(c,[[l,j],[l+57,j],[l+63,j+7]],night?'#75b2b34e':'#72bcb069',1.25);
    if((l+j)%3===0)oval(c,l+9,j+6,1.8,1.8,night?'#9ad7d16f':'#f9fff2');
   }
   oval(c,x,y,555,348,night?'#3a737179':'#a0d8bd7a',k.edge,5);
   oval(c,x,y,518,319,null,night?'#86c9bd96':'#f3f9e5',3);
   c.save();c.setLineDash([19,12]);oval(c,x,y,534,333,null,night?'#9ac6b28e':'#4faba4bc',2.5);c.restore();
   for(const a of [PI*.89,PI*.12,PI*.39,PI*.61,PI*1.37,PI*1.61]){
    const xx=x+Math.cos(a)*533,yy=y+Math.sin(a)*331;
    oval(c,xx,yy,13,13,night?'#2e6470':'#dff1d8',k.edge,2);
    oval(c,xx,yy,4.5,4.5,k.trim);
   }
   line(c,[[m.spawn.x,m.spawn.y+150],[m.spawn.x,m.spawn.y-44],[x-392,y+278]],night?'#50a8a970':'#75bfb3a8',46);
   line(c,[[m.spawn.x,m.spawn.y+140],[m.spawn.x,m.spawn.y-45],[x-392,y+277]],night?'#bdebe89f':'#f0f8db',2.4);
   for(const s of [-1,1])for(let q=0;q<14;q++){
    const xx=s<0?37:W-37, yy=78+q*(H-136)/13;
    c.save();c.translate(xx,yy);c.scale(-s,1);draw(c,'M0 9Q18-7 32 3T66-2',null,night?'#92cbc76d':'#f2ffead9',2.7);c.restore();
   }
  }else if(i===1){
   for(let j=42;j<H;j+=99){
    line(c,[[35,j],[W-35,j]],night?'#8493a155':'#dbe1e882',1.4);
    for(let l=47+(j%2)*43;l<W-40;l+=110)line(c,[[l,j],[l,j+61],[l+10,j+71]],'#384b603b',1.4);
   }
   rail(c,[[36,y+18],[x-642,y+18],[x-337,y+259],[x-337,H-159],[x+(W>=3000?358:604),H-159]],k);
   rail(c,[[x-640,y+20],[x-402,y-235],[x-(W>=3000?389:402),199],[x+652,199],[x+760,392],[W-38,392]],k);
   rail(c,[[x+424,202],[x+618,520],[x+618,y+337],[x+470,y+423],[W-38,y+423]],k);
   // The straight live leg has full-width maintenance platforms on both sides.
   for(const v of [-1,1]){
    const xx=x+618+v*62;
    line(c,[[xx,535],[xx,y+318]],'#5b718586',1.6);
    for(const yy of [520, y+337])rect(c,xx-6,yy-9,12,18,3,'#617a88','#e5bc89',1.6);
   }
   for(let s=0;s<2;s++)for(let j=0;j<14;j++){
    const xx=s?W-40:40,yy=56+j*(H-103)/13,side=s?-1:1;
    c.save(); c.translate(xx,yy);c.scale(side,1);
    draw(c,'M-7-25L26-16 41 11 20 30-6 23Z',night?'#5d7b9888':'#bbdce99d',night?'#c4e5f27f':'#edfaff',1.6);
    draw(c,'M16-17L12 5 21 14 17 28 M12 5L34 9',null,'#7cadca',1.2);c.restore();
   }
   for(const q of [[x-606,y+160],[x+600,y-430],[x+605,H-196]]){
     c.save();c.translate(...q);c.rotate(-PI/2);rect(c,-129,-39,258,78,8,'#40596c4f','#f3bc6e8c',3);
     for(let i=-116;i<120;i+=25)line(c,[[i,-36],[i+12,-25]],k.trim,3);
     c.restore();
   }
  }else{
   for(let j=60;j<H;j+=78)for(let l=54+(Math.round(j/78)%2)*28;l<W-40;l+=95){
    line(c,[[l,j],[l+31,j-5],[l+42,j+1],[l+74,j+2]],'#8290a343',1.1);
    if((l+j)%7===0)line(c,[[l+42,j],[l+39,j+23],[l+51,j+30]],'#aab6ba46',1.1);
   }
   line(c,[[x,H-34],[x,H-421],[x+2,y+322],[x+3,420],[x,38]],'#5459769b',116);
   line(c,[[x,H-36],[x,H-450],[x,432],[x,39]],'#3b4a68de',95);
   for(const sign of [-1,1]){
    line(c,[[x+sign*51,H-39],[x+sign*51,39]],'#78949387',2.5);
    line(c,[[40,y+sign*47],[W-40,y+sign*47]],'#8f9c9f53',2.3);
   }
   oval(c,x,y+44,550,376,null,'#8d9f9b78',5);
   oval(c,x,y+44,560,386,null,'#607c8b7f',3);
   for(let a=0;a<TAU-.01;a+=PI/12)stamp(c,'star',x+Math.cos(a)*550,y+44+Math.sin(a)*375,.38,'#9cbfa993');
   for(const side of [-1,1]){
    const xx=x+side*253, yy=H-210;
    c.save();c.translate(xx,yy);c.scale(side,1);
    draw(c,'M0-37Q29-77 88-47L102-61Q100-27 84-25Q45 0 8-13 M12-5Q43 7 81-16 M5-38L-22-48 -20-20Z',null,'#889ba283',2.1);
    c.restore();
   }
  }
  for(const r of m.rooms)room(c,r,i,k,night);
  // Individual floor-level arrival devices. Colors, shapes, and words are useful even before the first shot.
  const sx=m.spawn.x,sy=m.spawn.y;
  if(i===0){
   oval(c,sx,sy,110,67,night?'#31737b99':'#baf2dad9',night?'#a7e5dc':'#47999e',3.5);
   oval(c,sx,sy,95,55,null,night?'#72b8bc':'#f7fff0',3);
   stamp(c,'tail',sx,sy,1.0,night?'#a2e4dd':'#45858e');
  }else if(i===1){
   rect(c,sx-82,sy-57,169,115,11,night?'#526782':'#9dafba','#f7cc8d',3.5);
   for(let a=-70;a<80;a+=18){line(c,[[sx+a,sy-52],[sx+a+9,sy-41]],'#d99054',4);}
   stamp(c,'ship',sx,sy+2,1.05,night?'#f2d7b6':'#32495d');
  }else{
   oval(c,sx,sy,100,67,'#2d405f','#91a896',3.5);
   oval(c,sx,sy,83,50,null,'#9b8d71',1.8);
   stamp(c,'tail',sx,sy,1.03,'#acd1b4');
   for(let a=0;a<TAU-.1;a+=PI/6)stamp(c,'star',sx+Math.cos(a)*95,sy+Math.sin(a)*61,.19,'#aec4a6');
  }
 }
 function walls(c,m,i,night){
  const k=skins[i];
  for(const w of m.walls){
   const {x,y,w:a,h:b}=w;
   const horizontal=a>=b,len=horizontal?a:b,dep=horizontal?b:a;
   rect(c,x+3,y+5,a,b,5,i===2?'#101a29a1':'#20334555');
   if(w.isCrateWall){
    c.save();c.translate(x,y);
    if(i===0){
     rect(c,0,0,a,b,Math.min(a,b)*.26,night?'#24566a':'#40768a','#224a5c',2.5);
     rect(c,4,4,a-8,b-8,9,night?'#547f86':'#86bcb8',night?'#a3d4d5':'#c9f1dc',2);
     oval(c,a*.48,b*.46,Math.max(2,a*.35),Math.max(2,b*.31),night?'#2f6976':'#73b4b2',night?'#a1ded9':'#d9ffed',1.4);
     for(let s=0;s<3;s++){
       const xx=a*(.33+.18*s),yy=b*(.62-.11*(s%2));
       line(c,[[xx,yy+6],[xx-3,yy],[xx-1,yy-4],[xx+3,yy-6]],s%2?'#f1ad84':'#c8f0d0',2.4);
       oval(c,xx+6,yy-4,1.5,1.5,'#eafdf0');
     }
    }else if(i===1){
     const colors=[['#53768f','#84a4b7'],['#92715f','#bf946e'],['#557f7c','#8cada7']];
     const [body,top]=colors[Math.abs(Math.floor(x*3+y))%3];
     rect(c,0,0,a,b,4,body,'#293b4e',2.4);
     rect(c,4,5,a-8,b-13,3,top,'#d9e7e9a8',1.25);
     for(let z=10;z<len-7;z+=13){
      if(horizontal)line(c,[[z,8],[z,b-9]],'#30495f8a',2);
      else line(c,[[8,z],[a-8,z]],'#30495f8a',2);
     }
     c.save();c.translate(a/2,b/2);if(!horizontal)c.rotate(-PI/2);
     rect(c,-Math.min(29,len*.32),-9,Math.min(58,len*.64),18,3,'#e8cfaa','#435163',1);text(c,'FD–'+(1+Math.floor(x+y)%7),0,.8,'#364d62',11);c.restore();
    }else{
     const ax=a/2,by=b/2;
     rect(c,1,1,a-2,b-2,7,'#444b67','#202b43',3);
     draw(c,'M'+(a*.15)+' '+(b*.18)+'L'+(a*.75)+' '+(b*.1)+' '+(a*.91)+' '+(b*.34)+' '+(a*.87)+' '+(b*.72)+' '+(a*.61)+' '+(b*.88)+' '+(a*.22)+' '+(b*.77)+'Z','#687187','#a1a39c',1.45);
     const s=Math.min(a,b)/83;
     stamp(c,'star',ax,by,Math.min(1,s),'#aed0b7');
     line(c,[[a*.22,b*.23],[a*.38,b*.33],[a*.36,b*.45]],'#374a65',2);
    }
    c.restore(); continue;
   }
   rect(c,x,y,a,b,4,i===0?night?'#335e72':'#5b8e96':i===1?'#526d85':'#52607d',k.ink,2.6);
   if(horizontal){
    rect(c,x+4,y+3,a-8,b*.35,3,i===0?night?'#74a1aa':'#a5d4cc':i===1?'#91a6b8':'#818899',null);
    line(c,[[x+4,y+b*.82],[x+a-5,y+b*.82]],i===0?'#b6e8d796':i===1?'#c4b18a94':'#b0a58b78',1.8);
   }else{
    rect(c,x+3,y+4,a*.35,b-8,3,i===0?night?'#74a1aa':'#a5d4cc':i===1?'#91a6b8':'#818899',null);
    line(c,[[x+a*.82,y+4],[x+a*.82,y+b-5]],i===0?'#b6e8d796':i===1?'#c4b18a94':'#b0a58b78',1.8);
   }
   if(len>43)for(let n=17;n<len-8;n+=i===0?54:i===1?43:51){
    const xx=x+(horizontal?n:dep*.56),yy=y+(horizontal?dep*.56:n);
    if(i===0){
     if(horizontal)rect(c,xx-10,yy-5,24,9,2,night?'#6dabad':'#79c2bd','#d1eed694',1);
     else rect(c,xx-5,yy-10,9,24,2,night?'#6dabad':'#79c2bd','#d1eed694',1);
    }else if(i===1){
     oval(c,xx,yy,3,3,'#35495e','#b4c3c8',1.1);
     if(n%3===2)oval(c,xx+(horizontal?6:0),yy+(horizontal?0:6),1.6,1.6,k.trim);
    }else{
     line(c,horizontal?[[xx-5,yy-3],[xx+2,yy-1],[xx+5,yy+6]]:[[xx-4,yy-5],[xx-2,yy+1],[xx+5,yy+5]],'#293e55',2);
    }
   }
  }
 }
 function paintDoors(c,m,i,night){
  const p=skins[i];
  for(const r of m.rooms)for(const s of r.doors){
   const horizontal=s==='left'||s==='right', x=r.x+(horizontal?(s==='left'?13:r.w-13):r.w/2), y=r.y+(horizontal?r.h/2:(s==='top'?13:r.h-13));
   c.save();c.translate(x,y);c.rotate(({top:0,bottom:PI,left:-PI/2,right:PI/2})[s]);
   rect(c,-r.dw*.5,-11,r.dw,22,4,i===2?'#384e69ba':i===1?'#455c6edc':'#488892bb',i===2?'#89aca2bc':i===1?'#e8bd7ba3':'#addeceab',1.4);
   for(const d of [-1,1]){
    const ff=d*(r.dw*.5-8);line(c,[[ff-3,-10],[ff-3,10]],i===1?'#ffce8b':'#b3f2de',3);
    line(c,[[ff+2,-7],[ff+2,7]],i===1?'#f9daad':p.sign,1);
   }
   c.globalAlpha=.93;for(const n of [-6,3])line(c,[[-8,n],[0,n+5],[8,n]],i===1?'#ffe0a9':'#c5f5df',2.2);
   c.restore();
  }
 }
 function setup(m,i,night){
  let record=cache.get(m);if(!record)cache.set(m,record={});
  const key=night?'night':'day';if(record[key])return record[key];
  const scale=Math.min(.58,1536/m.W,1360/m.H);
  const ground=document.createElement('canvas'),geometry=document.createElement('canvas');
  ground.width=geometry.width=Math.ceil(m.W*scale);ground.height=geometry.height=Math.ceil(m.H*scale);
  const f=ground.getContext('2d'),w=geometry.getContext('2d');
  f.scale(scale,scale);w.scale(scale,scale);
  patch(f,m,i,night);paintDoors(f,m,i,night);walls(w,m,i,night);
  record[key]={ground,geometry,scale};return record[key];
 }
 function layer(c,m,id,night,bounds,kind){
  const i=ids.indexOf(id);
  if(i<0)return false;
  const a=setup(m,i,night),s=a.scale, {l,t,r,b}=bounds;
  if(r<=l||b<=t)return true;
  c.drawImage(a[kind],l*s,t*s,(r-l)*s,(b-t)*s,l,t,r-l,b-t);return true;
 }
 // Outside the existing physical perimeter: water, ice floes or trench silhouettes, never walkable.
 function fringe(c,m,id,night,l,t,r,b){
  if(l>=0&&t>=0&&r<=m.W&&b<=m.H)return;
  const i=ids.indexOf(id);if(i<0)return;
  c.save();const colors=night?[['#224866','#417681'],['#203a53','#3e526e'],['#10172d','#263651']]:
    [['#64b8c8','#a3e0d3'],['#4a6d8a','#849eb2'],['#151e35','#334964']];
  const g=c.createLinearGradient(l,t,r,b);g.addColorStop(0,colors[i][1]);g.addColorStop(1,colors[i][0]);
  c.fillStyle=g;c.fillRect(l-10,t-10,r-l+20,b-t+20);
  c.lineCap='round';
  for(let y=Math.floor(t/83)*83-20;y<b+45;y+=83)for(let x=Math.floor(l/118)*118-20;x<r+97;x+=118){
   if(x>=0&&x<=m.W-46&&y>=0&&y<=m.H-38)continue;
   const hash=Math.abs(Math.floor(x*17+y*29))%31,xx=x+hash,yy=y+hash*.65;
   c.save();c.translate(xx,yy);
   if(i===0){
    draw(c,'M-12 2Q10-12 32 2T76 0 M10 12Q29 4 44 12',null,night?'#93e8e35e':'#e3fff2a6',2.1);
    if(hash%3===0)draw(c,'M3 37q10-9 22 0l7-4-1 9-6-3Q12 48 3 37Z',night?'#b9d2de55':'#4b95ab55');
   }else if(i===1){
    draw(c,'M1-7L25-20 58-11 74 7 57 18 27 17 9 9Z',night?'#86a7bd60':'#b4dce4b8',night?'#c4e0ec46':'#d5eff4d9',1.6);
    draw(c,'M25-18L23-2 38 5 32 15 M38 5L55-4',null,night?'#486a8ba9':'#7caabd91',1.15);
   }else{
    draw(c,'M-10 27Q14 7 27-4L48-9 64-2 94-9 99 53H-15Z',hash%2?'#1b2841ae':'#202e4bd0');
    draw(c,'M2 29L18 22 30 29M48 13L62 6 77 10',null,'#9fabc839',1.65);
    if(hash%3===0){oval(c,24,-13,2,2,'#98c4bb66');oval(c,31,-21,1,1,'#98c4bb66');}
   }
   c.restore();
  }
  c.restore();
 }
 return {has:id=>ids.includes(id),layer,fringe};
})();
