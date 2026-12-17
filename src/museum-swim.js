/* crown-whale-hotfix-r20261217: one independent whale on transparent art. */
const MuseumSwim=(()=>{
 const P=d=>new Path2D(d);
 const body=P('M61 10.4Q61.2 9 64.8 10.1Q69 11.1 73.9 14.3Q77.8 15.7 81.4 18Q82.6 18.8 84 18.95L83.7 19.92Q81.9 20.38 79.9 20.44Q74 20.3 70.36 18.64Q64.4 16.92 61 10.4Z');
 const dorsal=P('M73.1 14.35Q75.04 12.26 78.33 13.65Q76.87 14.06 75.95 15.57Z');
 const flipper=P('M67.48 16.6Q69.15 16.69 70.55 17.62Q70.89 20.42 72.17 22.64Q69.79 21.66 68.7 19.7Z');
 const tail=P('M82.35 19.14Q84.73 16.43 87.47 17.06Q86.05 17.72 85.14 18.97Q85.21 20.18 86.75 22.03Q84.95 21.86 83.5 20.18L82.45 19.98Z');
 function cruise(c,t,rest=false){
  const q=Math.max(0,Math.min(1,t)),u=q*q*(3-2*q),arc=Math.sin(Math.PI*u);
  const beat=rest?0:Math.sin(q*16.4)*Math.sin(Math.PI*q);
  const x=77-49*u,y=13.95-5.55*arc+.34*beat,s=.89-.10*u;
  c.save();c.translate(x,y);c.rotate(-.055+arc*.12+.04*beat);c.scale(s,s);
  c.translate(-73.8,-16.1);c.globalAlpha=.89;c.filter='blur(.52px)';
  c.fillStyle='#4c88a5';c.fill(dorsal);
  c.fillStyle='#457590';c.fill(flipper);
  c.save();c.translate(82.9,19.35);c.rotate(beat*.32);
  c.scale(1,rest?.94:.87+.13*Math.cos(q*16.4));c.translate(-82.9,-19.35);
  const f=c.createLinearGradient(82,16,85,23);
  f.addColorStop(0,'#82b7cb');f.addColorStop(.6,'#4b829e');f.addColorStop(1,'#345c77');
  c.fillStyle=f;c.fill(tail);c.restore();
  const g=c.createLinearGradient(72,10,69,21.9);
  g.addColorStop(0,'#8fc0d1');g.addColorStop(.33,'#5792ab');
  g.addColorStop(.74,'#44728e');g.addColorStop(1,'#3a627d');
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
 return {cruise,school};
})();
