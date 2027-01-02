// Test actual wrist and palm coordinates after rotation, mirroring and recoil.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const src=name=>fs.readFileSync(__dirname+'/../src/'+name+'.js','utf8');
const {art,skins,weapons}=vm.runInNewContext(src('data')+src('diva')+src('art').replace('    getSkin,profile,','    getSkin,profile,heldItem,motion,')+
  '\n;({art:Art,skins:SKINS,weapons:WEAPONS})',{Image:class {},requestAnimationFrame:()=>1});
const styles=new Set(),eyes=new Set();
let count=0;
for(const skin of skins) {
  const profile=art.profile(skin);
  styles.add(profile.label);
  eyes.add(profile.key);
  const svg=art.renderWhalePortraitSVG(skin.id);
  if(skin.id==='diva'){assert.match(svg,/canvas.*data-singer/);continue}
  if(skin.id==='feiyue_court'||skin.id==='feiyue_summer'){assert.match(svg,/fei-portrait/);continue}
  assert.match(svg,/class="doll-eyes"/);
  assert.equal((svg.match(/class="doll-arm /g)||[]).length,2);
  assert.doesNotMatch(svg,/NaN|undefined|<image/);
  for(const weapon of weapons)for(let i=0;i<8;i++)for(const action of ['idle','run','dash','fire','reload']){
    const time=1.43, m=art.motion(skin,time,action==='run',action==='dash');
    const p={angle:i*Math.PI/4,weapon,recoil:action==='fire'?1:0,dashTimer:action==='dash' ? .2:0,
      reloadTimer:action==='reload'?weapon.reloadTime/2:0};
    let tx=[1,0,0,1,0,0];
    const stack=[],ends=[],palms=[];
    const xy=(x,y)=>[tx[0]*x+tx[2]*y+tx[4],tx[1]*x+tx[3]*y+tx[5]];
    const ctx=new Proxy({
      save(){stack.push(tx.slice())},restore(){tx=stack.pop()},
      scale(x,y){tx[0]*=x;tx[1]*=x;tx[2]*=y;tx[3]*=y},
      translate(x,y){[tx[4],tx[5]]=xy(x,y)},
      rotate(t){const c=Math.cos(t),s=Math.sin(t),[a,b,d,e,x,y]=tx;
        tx=[a*c+d*s,b*c+e*s,d*c-a*s,e*c-b*s,x,y]},
      quadraticCurveTo(a,b,x,y){ends.push(xy(x,y))},
      ellipse(x,y,rx,ry){if(rx===3.9&&ry===3.55)palms.push(xy(x,y))},
    },{get:(o,k)=>o[k]??(()=>{})});
    art.heldItem(ctx,p,skin,time,m);
    assert.equal(stack.length,0);
    assert.equal(palms.length,2);
    for(let h=0;h<2;h++)assert(Math.hypot(...palms[h].map((n,j)=>n-ends[h][j]))<1e-6);
    count++;
  }
}
assert(styles.size>=12);
assert(eyes.size>=12);
console.log(count,'hand animation checks passed');
