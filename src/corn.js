const CornArt = (() => {
  const img={complete:true,naturalWidth:1};
  const pathCache = new Map();
  function getPath(d) {
    let p = pathCache.get(d);
    if (!p) { p = new Path2D(d); pathCache.set(d, p); }
    return p;
  }
  const frames = {
    fall:[50,0,420,500,275,474], land:[515,65,486,418,756,462],
    idle:[1080,0,365,505,1277,484], run:[14,525,455,485,286,992],
    ready:[557,516,400,500,744,992], hit:[975,516,558,500,1207,990]
  };
  function draw(g, x,y, frame, height, face=1, t=0, phase=0, open=0) {
    if (!img.complete || !img.naturalWidth) return false;
    const [sx,sy,sw,sh,ax,ay]=frames[frame]||frames.idle, s=height/460;
    const stride=Math.sin(t*15), puff=Math.sin(t*3.1);
    g.save();g.translate(x,y);g.scale(s*face,s);
    if(frame==='fall') {g.rotate(.083*Math.sin(t*3.6));}
    if(frame==='land'){g.scale(1+.11*Math.sin(phase*3.14159),1-.15*Math.sin(phase*Math.PI));}
    if(frame==='idle'){g.scale(1-puff*.009,1+puff*.009);}
    if(frame==='ready'){g.rotate(-.095*phase);g.scale(1.03,1-.056*phase);}
    if(frame==='run'){g.translate(0,-27*Math.abs(stride));g.rotate(.042*stride);g.scale(1-.031*stride,1+.023*stride);}
    if(frame==='hit'){g.translate(Math.sin(Math.PI*phase)*34,0);g.rotate(.045*Math.sin(phase*Math.PI));}
    if(open>0) {
      g.save();
      const canopyY=-544 - 22*Math.sin(t*3.6), r=5.5;
      const shape=(d,f,k='#304d57',line=6)=>{
        const p=getPath(d);if(f){g.fillStyle=f;g.fill(p);}
        if(k){g.strokeStyle=k;g.lineWidth=line;g.stroke(p);}
      };
      g.lineCap='round';g.lineJoin='round';g.globalAlpha*=Math.min(1,open*2.2);
      g.translate(0,canopyY+260*(1-open));g.scale(open,Math.sqrt(open));
      if(frame==='fall') {
        for(const side of [-1,1]){
          g.save();g.scale(side,1);
          for(const [rx,ry] of [[326,22],[200,-14],[68,-24]]) {
            const endX=(side<0?94:101)/open, endY=(-275-canopyY-260*(1-open))/Math.sqrt(open);
            g.beginPath();g.moveTo(rx,ry);g.lineTo(endX,endY);
            g.strokeStyle='#3e4e59';g.lineWidth=8;g.stroke();
            g.strokeStyle='#ffefbe';g.lineWidth=3.8;g.stroke();
          }g.restore();
        }
      }
      const grad=(a,b)=>{const z=g.createLinearGradient(0,-183,0,33);z.addColorStop(0,a);z.addColorStop(1,b);return z;};
      shape('M -319 21 Q -327 1 -307 -22 Q 0 -139 305 -24 Q 329 1 319 21 Q 241 -20 198 -7 Q 138 -31 68 -16 Q 0 -38 -68 -16 Q -149 -31 -198 -7 Q -252 -18 -319 21Z', '#49725a');
      for (const side of [-1,1]) {
        g.save(); g.scale(side,1);
        shape('M 2 -201 C 194 -206 311 -125 326 22 Q 270 -33 200 -14 C 176 -95 129 -154 2 -201Z',grad('#cdea8b','#68b16b'));
        shape('M 2 -201 C 117 -199 207 -108 200 -14 Q 136 -60 68 -24 Q 25 -143 2 -201Z',grad('#fdf0a5','#efb753'));
        shape('M 206 -117 Q 267 -82 290 -23 M 80 -146 Q 139 -109 151 -70',null,'#fffacc',9);
        shape('M 192 -21 Q 135 -66 75 -32 M 316 9 Q 274 -32 206 -23',null,'#fcf7c6',6);
        g.restore();
      }
      shape('M 0 -201 Q -79 -148 -68 -24 Q 0 -67 68 -24 Q 79 -148 0 -201Z',grad('#e5f5a4','#81c472'));
      shape('M 0 -181 L 0 -68',null,'#eff5b1',7);
      shape('M 0 -202 Q -70 -190 -86 -231 Q -34 -242 0 -202 Q 34 -265 96 -249 Q 74 -197 0 -202 Z','#90c26d');
      shape('M -17 -202 Q 0 -222 17 -202 L 12 -193 L -12 -193 Z','#ffe59b');
      if (typeof WinterCombat !== 'undefined' && WinterCombat.canopy) WinterCombat.canopy(g);
      for(const x of [-326,-200,-68,68,200,326]){
        const cy=Math.abs(x)>300?22:Math.abs(x)>100?-14:-24;
        g.beginPath();g.arc(x,cy,r,0,Math.PI*2);g.fillStyle='#ffe296';g.fill();g.strokeStyle='#364e56';g.lineWidth=3;g.stroke();
      }g.restore();
    }
        const ink='#223357',skin='#ffebdb',blue='#364f89',milk='#fff8e9',leaf='#8fb969',honey='#ffc440';
    const P=(d,f,k=ink,w=6)=>{let a=getPath(d);if(f){g.fillStyle=f;g.fill(a)}if(k){g.lineWidth=w;g.strokeStyle=k;g.stroke(a)}};
    function O(x,y,a,b,f,k=null,w=5,r=0){g.beginPath();g.ellipse(x,y,a,b,r,0,Math.PI*2);if(f){g.fillStyle=f;g.fill()}if(k){g.strokeStyle=k;g.lineWidth=w;g.stroke()}}
    function L(ax,ay,bx,by,col,w){g.beginPath();g.moveTo(ax,ay);g.lineTo(bx,by);g.strokeStyle=col;g.lineWidth=w;g.stroke()}
    function side(fn){for(const j of [-1,1]){g.save();g.scale(j,1);fn(j);g.restore()}}
    function fade(a,b,y,z){let h=g.createLinearGradient(0,y,0,z);h.addColorStop(0,a);h.addColorStop(1,b);return h}
    const air=frame==='fall',low=frame==='land',run=frame==='run',hit=frame==='hit',ready=frame==='ready';
    g.lineCap='round';g.lineJoin='round';
    side(j=>{
      g.save();g.translate(37,-98);g.rotate(run?stride*j*.88:air?-.38+.29*j:low?-.7:hit?-.52:ready?-.32:-.09);
      L(0,0,0,65,ink,41);L(0,0,0,65,skin,30);L(0,42,0,67,milk,30);
      P('M-20 48 H19 L21 63 Q44 65 39 87 Q34 97 -15 93 Q-24 90 -20 48Z',honey);
      P('M-17 84 Q13 87 35 81',null,'#c78343',5);L(-10,59,7,59,'#ffefb2',5);g.restore()
    });
    g.save();if(low)g.translate(0,33);
    side(j=>{
      g.save();g.translate(109,-312);g.rotate(.1*Math.sin(t*4+j)+(run&&j<0?.45:0));
      P('M-4 7 C53 -51 116 21 94 104 Q82 171 115 198 Q84 203 61 181 Q70 213 38 233 Q53 189 21 152 Q-21 111 -4 7Z',fade('#33477f','#536ca7',0,210));
      P('M30 24 Q81 48 63 93 Q48 66 30 24Z','#6880b6',null);
      P('M23 88 Q17 129 52 151 Q27 124 23 88',null,'#899ad0',4);
      P('M4 17 Q0 -31 59 -66 Q61 -5 4 17 Q52 -27 91 0 Q73 21 4 17Z',leaf);
      P('M5 15 L42 -35 M8 13 L58 1',null,'#d0e497',4);
      g.restore()
    });
    P('M-56 -161 L-82 -85 Q0 -63 82 -85 L56 -161Z',blue);
    P('M-48 -210 Q0 -232 48 -210 L69 -116 Q0 -94 -69 -116Z',milk);
    P('M-59 -207 L0 -151 L59 -207 L45 -220 L-48 -220Z',blue);
    P('M-37 -174 Q-22 -190 0 -169 Q28 -193 39 -168 L30 -146 L11 -158 L26 -123 L-5 -130 L0 -160 Q-34 -140 -37 -174Z','#304576',ink,4);
    O(1,-165,10,10,honey,ink,4);
    if (typeof WinterCombat !== 'undefined' && WinterCombat.cornVest) WinterCombat.cornVest(g);
    g.save();g.translate(0,-293);g.rotate(ready?-.11:hit?.14:.038*Math.sin(t*2.8));
    O(0,-4,133,114,fade('#52699d','#24365d',-106,86),ink,7);
    P('M-107 -42 Q-140 101 0 101 Q134 99 104 -50Z',skin,ink,6);
    side(j=>{
      O(77,62,20,9,'#f9b4aa');L(70,58,66,65,'#db8a87',2.3);L(79,58,75,65,'#db8a87',2.3);
      if(low||Math.sin(t*2.04)>.994)P('M22 33 L65 19 M22 33 L64 46',null,ink,8);
      else{
       O(48,34,20,22,'#fffaf2');O(50,33,17,22,fade('#1f2f5a','#789cda',21,54));
       O(56,45,6,3,'#b8d7ff');O(43,27,5,5,'#fff');
       P(ready||hit?'M22 26 Q47 17 76 12':'M22 19 Q48 22 76 15',null,ink,9);
      }
    });
    P(ready||hit?'M-8 69 Q1 61 10 69':'M-8 66 Q-1 60 7 66 Q4 75 -8 66Z','#fba39d','#995f65',3.5);
    P('M-115 -33 Q-140 -94 -38 -110 Q64 -144 116 -55 Q139 8 101 70 Q89 65 89 39 L78 -8 Q66 7 48 7 L31 -27 L34 7 Q1 3 -15 -18 L-11 6 Q-50 2 -67 -39 Q-66 2 -92 39 L-100 78 Q-138 44 -115 -33Z',fade('#526ba5','#2d4277',-105,40),ink,6);
    P('M-81 -55 Q-65 -72 -42 -74 M-25 -71 Q-7 -75 9 -70',null,'#8399cd',9);
    L(51,-28,92,-52,'#fff7bb',5);O(88,-51,13,22,honey,ink,4,-.57);L(81,-57,92,-43,'#ffeb85',5);
    g.save();g.translate(0,-119+2*Math.sin(t*4));g.rotate(-.15);
    side(()=>{P('M 3 5 Q30 -42 82 -37 Q73 14 3 15Z','#97bb72',ink,5)});
    O(0,-10,49,38,fade('#ffed96','#ffc850',-40,27),ink,5);
    for(let k=-1;k<2;k++)O(k*21,-36+4*Math.abs(k),12,11,'#ffe790','#d8983d',2);
    side(()=>{O(32,1,8,4,'#f6a979');P('M13 -10 Q21 -4 29 -12',null,'#745337',4);O(34,20,10,9,creamColor(),ink,3)});
    P('M-8 -3 Q-6 4 0 -2 Q8 4 9 -4',null,'#745337',3.5);
    g.restore();if (typeof WinterCombat !== 'undefined' && WinterCombat.corn) WinterCombat.corn(g);g.restore();
    function creamColor(){return '#fff5dc'}
    let hx=hit?130:ready?-83:run?58:27,hy=hit?-135:ready?-181:-133;
    for(let j of [-1,1]){
      let ax=j*54,ay=-174,bx=air?(j<0?-94:101):low?j*118:hx+14*j,by=air?-275:low?-111:hy+j*8;
      L(ax,ay,bx,by,ink,51);L(ax,ay,bx,by,milk,40);L(ax*.15+bx*.85,ay*.15+by*.85,bx,by,blue,41);
    }
    if(!air&&!low){
      g.save();g.translate(hx,hy);g.rotate(hit?1.43:ready?-.5:.49);
      L(0,23,0,-48,ink,24);L(0,23,0,-48,leaf,13);O(0,-82,41,75,honey,ink,6);
      for(let j=-2;j<=2;j++)for(let i=-1;i<=1;i++)O(i*20,-85+j*21,10,11,'#ffdf71','#ecaa34',2);
      P('M-1 3 Q-54 -22 -49 -77 Q-16 -66 -1 -20 Q21 -56 52 -57 Q45 -11 -1 3Z',leaf,ink,5);g.restore()
    }
    side(j=>{O(air?(j<0?94:101):low?118:j*hx+14,air?-275:low?-111:hy+j*8,20,21,skin,ink,5)});
    g.restore();
    g.restore();
    return true;
  }
  function render(g,e,t){
    const c=e.cast,face=Math.cos(e.angle)<0?-1:1;
    let frame=Math.hypot(e.vx,e.vy)>10?'run':'idle',z=0,x=0,y=23,open=0;
    if(c?.air){
      const age=c.duration-c.remaining;
      if(age<.54)return;
      const drop=c.crash&&c.remaining<.17;
      z=drop?1-c.remaining/.17:(age-.54)/(c.crash?.96:1.57);
      const f=drop?.68:z*(c.crash?.68:1),h=1-f;
      x=Math.sin(f*7.4)*16*h*(drop?1-z:1);
      y-=264*h*(.68+.32*h*h)*(drop?1-z*(.42+.58*z):1);
      frame='fall';open=drop?0:Math.min(1,f*7.5);
      if(drop)for(const j of [-1,1]){
        g.save();g.translate(x+j*(14+z*48),y-80-z*66);g.rotate(j*(.26+z*1.5));
        g.globalAlpha=1-z;g.fillStyle='#bde687';g.fill(getPath('M-13 6Q-6 -12 18 -8Q9 11 -13 6Z'));g.restore();
        g.strokeStyle='#ffda82';g.lineWidth=2;g.beginPath();g.moveTo(x+j*22,y-12);g.lineTo(x+j*25,y-44-z*24);g.stroke();
      }
    }else if(c){
      frame='ready';z=1-c.remaining/c.duration;
    }else if(e.cornAnim>0){
      z=1-e.cornAnim/e.cornLen;frame=e.cornFrame;
      if(frame==='land')open=e.crashed?0:1-z;
      if(frame==='hit'){
        g.save();g.globalAlpha=1-z;g.strokeStyle='#ffda64';g.lineWidth=5;
        g.beginPath();g.arc(0,0,90,e.angle-1.055,e.angle+1.055);g.stroke();g.restore()
      }
    }
    draw(g,x,y,frame,62,face,t,z,open);
    if(!c?.air){
      g.textAlign='center';g.font='bold 12px sans-serif';g.lineWidth=3;g.strokeStyle='#20354a';g.fillStyle='#ffef91';
      g.strokeText('糯玉米',0,-51);g.fillText('糯玉米',0,-51)
    }
  }
  function charm(g,p,t){
    g.save();g.translate(p.x-25,p.y+9+2*Math.sin(t*3));g.rotate(.38+.12*Math.sin(4*t));
    g.strokeStyle='#503316';g.lineWidth=1.6;
    g.beginPath();g.ellipse(0,0,4.6,8.8,0,0,2*Math.PI);g.fillStyle='#ffd457';g.fill();g.stroke();
    g.fillStyle='#fff8be';g.fillRect(-2,-6,1.8,7);
    g.fillStyle='#66cd7a';const leaf=getPath('M0 10Q-8 8 -7 -1L0 5L7 -1Q8 8 0 10Z');
    g.fill(leaf);g.stroke(leaf);g.restore()
  }
  return {draw,img,frames,render,charm};
})();
