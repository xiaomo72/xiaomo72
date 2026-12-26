(()=>{
"use strict";
const host=document.querySelector(".idle-stage");
if(!host)return;
const can=host.firstElementChild;
const ctx=can.getContext("2d");
const R={"whale_0":[1,1,38,38],"whale_1":[40,1,38,38],"whale_2":[79,1,38,38],"gpt_0":[118,1,38,38],"gpt_1":[157,1,38,38],"gpt_2":[196,1,38,38],"gemini_0":[235,1,38,38],"gemini_1":[274,1,38,38],"gemini_2":[313,1,38,38],"claude_0":[352,1,38,38],"claude_1":[391,1,38,38],"claude_2":[430,1,38,38],"wenchun_0":[469,1,38,38],"wenchun_1":[1,40,38,38],"wenchun_2":[40,40,38,38],"kimi_0":[79,40,38,38],"kimi_1":[118,40,38,38],"kimi_2":[157,40,38,38],"qwen_0":[196,40,38,38],"qwen_1":[235,40,38,38],"qwen_2":[274,40,38,38],"glm_0":[313,40,38,38],"glm_1":[352,40,38,38],"glm_2":[391,40,38,38],"queen_0":[430,40,56,48],"queen_1":[1,89,56,48],"void_whale_0":[58,89,54,40],"void_whale_1":[113,89,54,40],"corn_0":[168,89,38,42],"corn_1":[207,89,38,42],"pet_whale_0":[246,89,20,16],"pet_whale_1":[267,89,20,16],"pet_corn_0":[288,89,20,18],"pet_corn_1":[309,89,20,18]};
const rm=matchMedia("(prefers-reduced-motion:reduce)");
let img=null,vis=false,raf=0,t=0,last=0,w=0,h=0;

// Ambient bubbles & stars
const motes=[];
for(let i=0;i<24;i++){
  motes.push({x:(i*47%100)/100,y:(i*29%72)/100,s:1+(i%3)*0.6,sp:0.04+(i%5)*0.015,ph:i*1.3});
}

// 8-hero pixel squad formation + pets + boss (virtual arena 480x180, right-weighted so left title stays crystal clear!)
const HEROES=[
  {id:"claude",  x:208, y:92,  kind:"rune",    col:"#fbbf24", int:1.35, ph:0.2},
  {id:"gpt",     x:256, y:88,  kind:"ice",     col:"#a5b4fc", int:1.45, ph:0.7},
  {id:"kimi",    x:194, y:118, kind:"moon",    col:"#e2e8f0", int:1.25, ph:1.1},
  {id:"gemini",  x:246, y:116, kind:"star",    col:"#f0abfc", int:0.95, ph:0.4},
  {id:"whale",   x:298, y:112, kind:"bubble",  col:"#38bdf8", int:1.05, ph:0.0},
  {id:"qwen",    x:208, y:144, kind:"lantern", col:"#93c5fd", int:1.18, ph:0.9},
  {id:"glm",     x:260, y:144, kind:"ink",     col:"#f8fafc", int:1.38, ph:0.5},
  {id:"wenchun", x:310, y:142, kind:"qi",      col:"#d8b4fe", int:0.98, ph:0.3},
];
const BOSSES=[
  {id:"queen",      name:"潮冠人鱼女王", y:108, sc:1.35, accent:"#f0abfc"},
  {id:"void_whale", name:"虚空星骸巨鲸", y:106, sc:1.30, accent:"#5eead4"},
];
const FLOATS=["✦8.4M","✦12.6M","+¥950K","🦊26.4M","✦19.2M","🌙月印×5"];

function drawSpr(key,cx,cy,sc,flash){
  const r=R[key]; if(!r||!img)return;
  const dw=Math.round(r[2]*sc), dh=Math.round(r[3]*sc);
  const dx=Math.round(cx-dw/2), dy=Math.round(cy-dh/2);
  ctx.drawImage(img,r[0],r[1],r[2],r[3],dx,dy,dw,dh);
  if(flash){
    ctx.save();
    ctx.globalCompositeOperation="lighter";
    ctx.globalAlpha=0.42;
    ctx.drawImage(img,r[0],r[1],r[2],r[3],dx,dy,dw,dh);
    ctx.restore();
  }
}

function drawProj(kind,px,py,u){
  const x=Math.round(px), y=Math.round(py);
  if(kind==="bubble"){
    ctx.fillStyle="#38bdf8";ctx.fillRect(x-4,y-3,8,6);
    ctx.fillStyle="#bae6fd";ctx.fillRect(x-3,y-2,6,4);
    ctx.fillStyle="#fff";ctx.fillRect(x-2,y-2,2,2);
  }else if(kind==="ice"){
    ctx.fillStyle="#818cf8";ctx.fillRect(x-5,y-1,10,3);
    ctx.fillStyle="#e0e7ff";ctx.fillRect(x-3,y-2,7,5);
  }else if(kind==="star"){
    ctx.fillStyle="#f0abfc";ctx.fillRect(x-4,y-1,9,3);ctx.fillRect(x-1,y-4,3,9);
    ctx.fillStyle="#fef08a";ctx.fillRect(x-1,y-1,3,3);
  }else if(kind==="rune"){
    ctx.fillStyle="#f59e0b";ctx.fillRect(x-4,y-3,8,6);
    ctx.fillStyle="#fef3c7";ctx.fillRect(x-2,y-2,4,4);
  }else if(kind==="qi"){
    ctx.fillStyle="#a855f7";ctx.fillRect(x-5,y-4,10,8);
    ctx.fillStyle="#e9d5ff";ctx.fillRect(x-3,y-2,7,4);
    ctx.fillStyle="#fef08a";ctx.fillRect(x+1,y-1,3,2);
  }else if(kind==="moon"){
    ctx.fillStyle="#312e81";ctx.fillRect(x-4,y-1,9,3);ctx.fillRect(x-1,y-4,3,9);
    ctx.fillStyle="#f8fafc";ctx.fillRect(x-3,y,7,1);ctx.fillRect(x,y-3,1,7);
  }else if(kind==="lantern"){
    ctx.fillStyle="#6366f1";ctx.fillRect(x-3,y-3,6,6);
    ctx.fillStyle="#fef3c7";ctx.fillRect(x-2,y-2,4,4);
    ctx.fillStyle="#f5cf7a";ctx.fillRect(x-1,y+3,2,3);
  }else{
    ctx.fillStyle="#0f172a";ctx.fillRect(x-6,y-3,12,6);
    ctx.fillStyle="#f8fafc";ctx.fillRect(x-5,y-2,10,2);
  }
}

function draw(now){
  if(!w||!h)return;
  const calm=rm.matches;
  const tt=calm?1.2:now;
  const VW=480, VH=180;
  ctx.save();
  ctx.imageSmoothingEnabled=false;
  // Cover-scale virtual 480x180 pixel battlefield into canvas, right-anchored on narrow mobile
  const sc=Math.max(w/VW, h/VH);
  const ox=w-VW*sc;
  const oy=(h-VH*sc)*0.5;
  ctx.clearRect(0,0,w,h);
  ctx.translate(Math.round(ox),Math.round(oy));
  ctx.scale(sc,sc);

  // 1. Deep Abyssal Pixel Sky + Underwater God-rays
  const grad=ctx.createLinearGradient(0,0,0,136);
  grad.addColorStop(0,"#071730");
  grad.addColorStop(0.55,"#0f2d52");
  grad.addColorStop(1,"#183766");
  ctx.fillStyle=grad;
  ctx.fillRect(0,0,VW,140);

  ctx.fillStyle="rgba(125,211,252,0.06)";
  for(let i=0;i<4;i++){
    const rx=130+i*98+Math.sin(tt*0.45+i)*14;
    ctx.beginPath();
    ctx.moveTo(rx,0);ctx.lineTo(rx+26,0);
    ctx.lineTo(rx-22,138);ctx.lineTo(rx-48,138);
    ctx.closePath();ctx.fill();
  }

  // 1.5 Crescent Moon & Distant Swimming Giant Whale Silhouette
  ctx.fillStyle="rgba(254,249,195,0.12)";
  ctx.beginPath();ctx.arc(432,28,19,0,Math.PI*2);ctx.fill();
  ctx.fillStyle="#fef9c3";
  ctx.beginPath();ctx.arc(432,28,10,0,Math.PI*2);ctx.fill();
  ctx.fillStyle="#081a36";
  ctx.beginPath();ctx.arc(436,26,8.5,0,Math.PI*2);ctx.fill();

  const wx=VW+50-((tt*14)%(VW+120)), wy=36+Math.sin(tt*0.9)*6;
  ctx.fillStyle="rgba(56,189,248,0.14)";
  ctx.beginPath();ctx.ellipse(wx,wy,24,8,0,0,Math.PI*2);ctx.fill();
  ctx.beginPath();ctx.moveTo(wx+18,wy);ctx.lineTo(wx+32,wy-7);ctx.lineTo(wx+32,wy+6);ctx.closePath();ctx.fill();

  // 2. Parallax Pixel Seafloor Ruins & Coral Pillars
  ctx.fillStyle="rgba(8,20,44,0.46)";
  const farOff=Math.floor((tt*7)%72);
  for(let x=-farOff;x<VW+72;x+=72){
    ctx.fillRect(x,104,72,34);
    ctx.fillRect(x+14,90,32,16);
    ctx.fillRect(x+24,78,14,14);
  }
  // Glowing rune pillars in mid-back
  for(let x=196;x<VW;x+=96){
    ctx.fillStyle="#18224d";ctx.fillRect(x,54,14,84);
    ctx.fillStyle="#2dd4bf";ctx.fillRect(x+6,66,2,26);
    ctx.fillStyle="#ccfbf1";ctx.fillRect(x+6,72+Math.round(Math.sin(tt*2.4+x)*4),2,6);
  }

  // 3. Ambient Pixel Bubbles & Starlight
  for(const m of motes){
    const mx=(m.x*VW+Math.sin(tt+m.ph)*6+VW)%VW;
    const my=((m.y-tt*m.sp)%0.76+0.76)%0.76*VH;
    ctx.fillStyle=m.ph>15?"rgba(254,240,138,0.55)":"rgba(186,230,253,0.45)";
    ctx.fillRect(Math.floor(mx),Math.floor(my),Math.ceil(m.s),Math.ceil(m.s));
  }

  // 4. Scrolling Layered Pixel Seafloor
  ctx.fillStyle="#15375c";ctx.fillRect(0,132,VW,48);
  ctx.fillStyle="#1c4774";
  const scrl=Math.floor((tt*24)%24);
  for(let x=-scrl;x<VW+24;x+=24){
    ctx.fillRect(x,136,12,14);
    ctx.fillRect(x+12,154,12,16);
  }
  ctx.fillStyle="#38bdf8";
  ctx.globalAlpha=0.55;ctx.fillRect(0,132,VW,2);
  ctx.globalAlpha=0.18;ctx.fillRect(0,134,VW,4);
  ctx.globalAlpha=1;

  // 5. Rotating Eclipse Constellation Halo behind squad
  ctx.save();
  ctx.strokeStyle="rgba(192,132,252,0.36)";
  ctx.lineWidth=1.5;
  ctx.setLineDash([4,4]);
  ctx.beginPath();ctx.arc(258,116,44+Math.sin(tt*2.2)*2,tt*0.5,tt*0.5+Math.PI*2);ctx.stroke();
  ctx.restore();

  const animF=Math.floor(tt*3.4)%2;

  // 6. Draw 8 Pixel Heroes (with staggered auto-attack recoil & 3-frame expression swaps!)
  const bossIdx=Math.floor(tt/9)%BOSSES.length;
  const boss=BOSSES[bossIdx];
  const bx=414, by=boss.y+Math.round(Math.sin(tt*3.6)*3);
  let bossHit=false;

  for(const hr of HEROES){
    const cyc=((tt+hr.ph)%hr.int)/hr.int;
    const isAtk=cyc<0.24;
    const hf=isAtk?2:animF;
    const rec=isAtk?Math.round((1-cyc/0.24)*5):0;
    const bob=Math.round(Math.sin(tt*4.8+hr.x*0.09)*1.4);
    ctx.fillStyle="rgba(3,10,24,0.45)";
    ctx.beginPath();ctx.ellipse(hr.x+rec,hr.y+21,15,3.5,0,0,Math.PI*2);ctx.fill();
    drawSpr(hr.id+"_"+hf,hr.x+rec,hr.y+bob,1.18,false);

    // Flying pixel projectile during attack phase
    if(cyc<0.55){
      const u=cyc/0.55;
      const px=hr.x+16+(bx-hr.x-24)*u;
      const py=hr.y-4+(by-hr.y)*u-Math.sin(u*Math.PI)*14;
      drawProj(hr.kind,px,py,u);
      if(u>0.82)bossHit=true;
    }
  }

  // 6.5 Companion Pets & Parachuting Corn Girl cameo!
  drawSpr("pet_whale_"+animF,332,74+Math.sin(tt*3.4)*4,1.15,false);
  drawSpr("pet_corn_"+animF,274,62+Math.cos(tt*3.8)*3.5,1.1,false);
  const cyCorn=32+Math.sin(tt*2.2)*5;
  drawSpr("corn_"+animF,346,cyCorn,0.88,false);

  // 7. Draw Majestic Pixel Boss + Aura + Impact Bursts + Crisp Boss HP Bar + Floating Crit Numbers!
  ctx.strokeStyle=boss.accent;
  ctx.globalAlpha=0.35+Math.sin(tt*5)*0.15;
  ctx.lineWidth=1.8;
  ctx.beginPath();ctx.ellipse(bx,by+34,34,7,0,0,Math.PI*2);ctx.stroke();
  ctx.globalAlpha=1;
  ctx.fillStyle="rgba(3,10,24,0.5)";
  ctx.beginPath();ctx.ellipse(bx,by+34,27,5.5,0,0,Math.PI*2);ctx.fill();
  drawSpr(boss.id+"_"+animF,bx+(bossHit?(Math.sin(tt*60)>0?2:-2):0),by,boss.sc,bossHit);
  if(bossHit){
    const pulse=(tt*9)%1;
    ctx.strokeStyle="rgba(254,240,138,"+(0.75-pulse*0.65)+")";
    ctx.lineWidth=1.5;
    ctx.beginPath();ctx.arc(bx-8,by-2,10+pulse*18,0,Math.PI*2);ctx.stroke();
    for(let k=0;k<6;k++){
      const a=k*Math.PI/3+tt*4;
      ctx.fillStyle=k%2?"#fef08a":"#7dd3fc";
      ctx.fillRect(Math.round(bx-8+Math.cos(a)*(8+pulse*16)),Math.round(by-2+Math.sin(a)*(8+pulse*16)),2,2);
    }
  }

  // Mini Boss HP bar
  const hpRatio=1-((tt*0.18)%0.72);
  ctx.fillStyle="rgba(6,14,28,0.84)";ctx.fillRect(368,54,90,7);
  ctx.fillStyle="#ef4444";ctx.fillRect(369,55,Math.round(88*hpRatio),5);
  ctx.fillStyle="#fde047";ctx.fillRect(369,55,Math.round(88*hpRatio),1.5);

  // Floating pixel crit damage numbers!
  ctx.font="bold 9px ui-monospace,monospace";
  ctx.textAlign="center";
  for(let i=0;i<3;i++){
    const ft=((tt*1.05+i*0.33)%1);
    const fx=bx-18+i*18, fy=by-18-ft*24;
    ctx.globalAlpha=Math.max(0,1-ft*1.15);
    const txt=FLOATS[(Math.floor(tt)+i)%FLOATS.length];
    ctx.fillStyle="#06101f";ctx.fillText(txt,fx+1,fy+1);
    ctx.fillStyle=i===1?"#fde047":(i===2?"#5eead4":"#ffffff");
    ctx.fillText(txt,fx,fy);
  }
  ctx.globalAlpha=1;
  ctx.restore();
}

function fit(){
  const b=host.getBoundingClientRect();
  if(!b.width||!b.height)return;
  const d=Math.min(devicePixelRatio||1,3,1800/b.width);
  const nw=Math.round(b.width*d), nh=Math.round(b.height*d);
  if(nw!==w||nh!==h){can.width=w=nw;can.height=h=nh;}
  draw(t);
}
function tick(s){
  raf=0;
  if(!vis||document.hidden||rm.matches||!img)return;
  if(last)t=(t+Math.min(0.08,(s-last)/1000))%360;
  last=s;
  draw(t);
  raf=requestAnimationFrame(tick);
}
function sync(){
  if(vis&&!document.hidden&&!rm.matches&&img){
    if(!raf){last=0;raf=requestAnimationFrame(tick);}
  }else{
    if(raf)cancelAnimationFrame(raf);
    raf=0;last=0;draw(t);
  }
}
new ResizeObserver(fit).observe(host);
window.addEventListener("resize",fit);
new IntersectionObserver(([e])=>{vis=e.isIntersecting;sync();},{rootMargin:"20px"}).observe(host);
document.addEventListener("visibilitychange",sync);
rm.addEventListener("change",sync);
const im=new Image();
im.onload=()=>{img=im;fit();sync();};
im.src="/hub/idle-atlas-r1.png";
})();
