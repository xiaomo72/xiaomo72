/* Canvas layers traced to the native atlas; neither atlas nor collectible foreground is edited. */
const MuseumSwim=(()=>{
 const P=d=>new Path2D(d),cache=new WeakMap(),U=2.56;
 const body=P('M61 10.4Q61.2 9 64.8 10.1Q69 11.1 73.9 14.3Q77.8 15.7 81.4 18Q82.6 18.8 84 18.95L83.7 19.92Q81.9 20.38 79.9 20.44Q74 20.3 70.36 18.64Q64.4 16.92 61 10.4Z');
 const dorsal=P('M73.1 14.35Q75.04 12.26 78.33 13.65Q76.87 14.06 75.95 15.57Z');
 const flipper=P('M67.48 16.6Q69.15 16.69 70.55 17.62Q70.89 20.42 72.17 22.64Q69.79 21.66 68.7 19.7Z');
 const tail=P('M82.35 19.14Q84.73 16.43 87.47 17.06Q86.05 17.72 85.14 18.97Q85.21 20.18 86.75 22.03Q84.95 21.86 83.5 20.18L82.45 19.98Z');
 const shore=P('M0 0H100V26L84 26 79 21 76 19 73 20 71 24 55 24 54 15.9 46 15.9 45 24 0 25Z');
 const protectedTip=P('M74.85 19.16Q75.91 19.28 77.25 21.8L78.12 26.9 72.5 26.9 72.8 24.7Q74.9 22.5 74.85 19.16Z');
 const whale=new Path2D();[body,dorsal,flipper,tail].forEach(i=>whale.addPath(i));
 const canvas=()=>{const el=document.createElement('canvas');el.width=el.height=256;return el;};
 function prepare(tile){
  if(cache.has(tile))return cache.get(tile);
  const patch=canvas(),clean=canvas(),k=patch.getContext('2d'),cx=tile.getContext('2d'),b=clean.getContext('2d');
  k.scale(U,U);k.lineWidth=1.45;k.lineJoin='round';
  k.stroke(whale);k.fill(whale);k.globalCompositeOperation='destination-out';k.fill(protectedTip);
  const mask=k.getImageData(0,0,256,256).data,original=cx.getImageData(0,0,256,256).data,
   filled=k.createImageData(256,256),d=filled.data,dirs=[[-1,0],[1,0],[0,-1],[0,1],[-1,-1],[1,-1],[-1,1],[1,1]];
  // Replace the stationary silhouette with neighboring water, without moving or sampling the silver crown tip.
  for(let y=17;y<65;y++)for(let x=148;x<231;x++){
   const n=(y*256+x)*4,alpha=mask[n+3];if(!alpha)continue;
   let z=0,r=0,g=0,b=0;
   for(const [dx,dy] of dirs)for(let j=1;j<=30;j++){
    const u=x+dx*j,v=y+dy*j;if(u<1||u>254||v<1||v>254)break;
    const q=(v*256+u)*4;
    if(mask[q+3]>10||v>46&&original[q]+original[q+1]>237)continue;
    const w=(dy===0?1.25:.8)/Math.pow(2+j,1.35);z+=w;
    r+=w*original[q];g+=w*original[q+1];b+=w*original[q+2];break;
   }
   if(z){d[n]=r/z;d[n+1]=g/z;d[n+2]=b/z;d[n+3]=alpha;}
  }
  k.resetTransform();k.globalCompositeOperation='source-over';k.putImageData(filled,0,0);
  b.drawImage(tile,0,0);b.drawImage(patch,0,0);
  const p={patch,clean};cache.set(tile,p);return p;
 }
 function cruise(c,t){
  const q=Math.max(0,Math.min(1,t)),x=73.8-91*q,y=16.1-5.2*Math.sin(q*Math.PI*.86),
   beat=Math.sin(q*17.8),s=1-.25*q;
  if(x< -15)return;
  c.save();c.clip(shore);c.translate(x,y+beat*.42);c.rotate(-.062+q*.098+beat*.032);c.scale(s,s);
  c.translate(-73.8,-16.1);c.globalAlpha=.93-.19*q;c.filter='blur(.45px)';
  c.fillStyle='#104b77';c.fill(dorsal);
  c.fillStyle='#113e68';c.fill(flipper);
  c.save();c.translate(82.9,19.35);c.rotate(beat*.36);c.scale(1,.79+.21*Math.cos(q*17.8));c.translate(-82.9,-19.35);
  const f=c.createLinearGradient(82,16,85,23);f.addColorStop(0,'#3a79a4');f.addColorStop(.64,'#14476f');f.addColorStop(1,'#1f517e');
  c.fillStyle=f;c.fill(tail);c.restore();
  const g=c.createLinearGradient(72,11,69,21);g.addColorStop(0,'#4f9bc1');g.addColorStop(.26,'#225a86');g.addColorStop(.67,'#103961');g.addColorStop(1,'#173d66');
  c.fillStyle=g;c.fill(body);c.restore();
 }
 const fish=P('M-3.6 0Q-1.4-2.1 1.2-1.04Q2.2-.65 2.85-.3V.3Q1.2 1.8-.9 1.35Q-2.9 1-3.6 0Z'),
  fins=P('M2.25-.4Q4.2-1.56 5.1-1.35Q4.1-.05 5.3 1.25Q3.85 1.2 2.35.37Z');
 function school(c,t,mask){
  c.save();c.clip(mask);c.filter='blur(.27px)';
  for(let i=0;i<4;i++){
   const q=t-i*.057;if(q<0||q>1)continue;
   const x=108-91*q,y=88+7*Math.sin(q*1.9)+i*1.9+1.2*Math.sin(q*9+i),
    s=1.02-i*.16,w=Math.sin(q*27+i*1.35);
   c.save();c.translate(x,y);c.rotate(-.04+w*.08);c.scale(s,s);
   c.globalAlpha=.81-.14*i;c.fillStyle=i%2?'#ab6eaa':'#c186b6';
   c.save();c.translate(2.4,0);c.rotate(w*.47);c.scale(.74+.26*Math.cos(q*26+i),1);c.translate(-2.4,0);c.fill(fins);c.restore();
   const g=c.createLinearGradient(0,-1.7,0,1.4);g.addColorStop(0,'#e9b2c9');g.addColorStop(.45,'#966498');g.addColorStop(1,'#593b6e');
   c.fillStyle=g;c.fill(fish);c.restore();
  }
  c.restore();
 }
 return {prepare,cruise,school};
})();
