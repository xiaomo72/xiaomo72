// Key names are DOM text at the display's native scale, not pixels in the terrain cache.
const MapLabels=(()=>{
 let retained=new WeakMap(),nodes=[],root=null,visible=0;
 function get(m,id,f){
  if(retained.has(m))return retained.get(m);
  const names={
   shallow_station:'浅湾科研站 · 浮岛入口',
   frost_dock:'霜鲸港船坞 · 入港栈桥',
   abyss_ruins:'深渊潮汐遗迹 · 古鲸门'
  };
  const all=[{x:Math.max(124,m.spawn.x+(id==='frost_dock'?15:0)),y:m.spawn.y-77,t:names[id],kind:'entry',priority:4}];
  for(const r of m.rooms)all.push({x:r.x+r.w/2,y:r.y+39,t:r.label,kind:'room',priority:1});
  for(const z of m.extractZones)all.push({x:z.x,y:z.y+z.radius+18,t:z.name,kind:'exit',priority:3});
  for(const l of MapEvents.labels(f))all.push({...l,priority:2});
  all.sort((a,b)=>b.priority-a.priority);retained.set(m,all);return all;
 }
 function clear(){if(root&&visible){root.hidden=true;visible=0;}}
 function draw(m,id,f,view){
  root??=document.getElementById('mapLabels');if(!root)return;
  const {l,t,w,h,dx,dy,zoom=1}=view;
  const picked=[];
  for(const a of get(m,id,f)){
   const X=(a.x-l+dx)*zoom,Y=(a.y-t+dy)*zoom;
   if(X<-10||X>w+10||Y<17||Y>h-16)continue;
   const safeW=Math.min(w-20,a.t.length*13+24),x=Math.round(Math.max(safeW/2+4,Math.min(w-safeW/2-4,X))),y=Math.round(Y);
   if(picked.some(z=>Math.abs(z.y-y)<22&&Math.abs(z.x-x)<(z.safeW+safeW)*.53))continue;
   picked.push({...a,x,y,safeW});if(picked.length===12)break;
  }
  root.hidden=!picked.length;visible=picked.length;
  for(let i=0;i<nodes.length||i<picked.length;i++){
   let node=nodes[i];const join=picked[i];
   if(!node){node=document.createElement('span');node.className='map-pos-label';nodes.push(node);root.append(node);}
   if(!join){node.hidden=true;continue;}
   if(node.hidden)node.hidden=false;
   if(node.textContent!==join.t)node.textContent=join.t;
   if(node.dataset.kind!==join.kind)node.dataset.kind=join.kind;
   const position=join.x+':'+join.y;
   if(node.dataset.pos!==position){
    node.dataset.pos=position;node.style.transform='translate3d('+join.x+'px,'+join.y+'px,0) translate(-50%,-50%)';
   }
  }
 }
 return {draw,clear};
})();
