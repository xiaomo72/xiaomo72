(()=>{
  'use strict';
  const poses={"butler":{"h":[15,10,11,5,3,4,4,3,2,6,4,3,4,3,3,5,3,4,7,5,5,5,3,4,4,3,3,4,3,2,3,2,3,14,9,9]},"sakura":{"h":[16,11,10,6,4,3,5,3,3,4,3,3,4,3,3,5,3,3,6,4,3,5,3,4,5,3,3,4,3,2,3,2,3,15,10,9]},"aurora":{"h":[14,9,9,5,3,4,4,3,3,4,3,2,4,3,2,6,4,5,6,4,3,5,3,3,4,3,3,4,3,2,3,2,3,14,10,9]},"royal":{"h":[16,11,11,5,3,4,5,3,3,5,3,4,4,3,3,8,5,5,6,4,3,5,3,3,4,3,3,4,3,2,3,2,1,16,11,10]},"gpt_eclipse":{"h":[15,10,11,5,3,3,4,3,2,4,3,3,6,4,4,3,2,3,4,3,3,4,3,3,7,5,4,4,3,3,3,2,3,14,10,9]},"gem_candy":{"h":[14,9,9,4,3,2,3,2,2,3,2,3,3,2,3,3,2,2,3,2,3,6,4,4,4,3,3,3,2,3,3,2,1,14,10,9]},"claude_crimson":{"h":[15,10,9,6,4,4,4,3,3,6,4,3,3,2,3,2,1,2,6,4,3,4,3,3,4,3,3,7,5,4,3,2,3,15,10,9]},"noel_whale":{"h":[12,8,9,4,3,3,3,2,3,3,2,3,3,2,2,3,2,3,4,3,2,5,3,3,4,3,3,3,2,3,4,3,3,14,9,9]},"noel_dragon":{"h":[16,11,10,5,3,3,4,3,3,5,3,3,6,4,3,4,3,3,7,5,5,7,5,5,5,3,4,4,3,2,3,2,3,17,11,11]},"noel_cat":{"h":[14,9,9,4,3,2,4,3,3,5,3,3,3,2,3,5,3,4,4,3,2,6,4,5,4,3,2,3,2,3,3,2,1,15,10,10]},"noel_scribe":{"h":[15,10,9,4,3,3,4,3,3,4,3,2,4,3,2,4,3,3,6,4,3,6,4,5,5,3,4,7,5,5,4,3,3,15,10,10]},"azure":{"h":[14,10,9,4,3,2,3,2,3,3,2,2,4,3,2,3,2,2,5,3,3,4,3,2,4,3,2,3,2,3,3,2,3,13,9,9]},"gpt_lotus":{"h":[15,10,10,6,4,5,4,3,3,4,3,2,4,3,3,6,4,3,8,6,5,4,3,3,4,3,3,4,3,2,4,3,2,18,12,12]},"gem_star":{"h":[16,11,11,5,3,4,3,2,2,3,2,2,3,2,2,4,3,2,4,3,2,3,2,3,3,2,2,3,2,2,2,1,2,16,11,11]},"claude_amber":{"h":[13,9,9,5,3,4,4,3,3,4,3,2,6,4,3,4,3,3,3,2,3,5,3,3,8,6,5,5,3,3,4,3,2,16,11,10]},"feiyue_court":{"h":[6.2,6.2,6.2,2.7,2.7,2.7,2.5,2.5,2.5,2.2,2.2,2.2,2.2,2.2,2.2,2.1,2.1,2.1,3.5,3.5,3.5,2.8,2.8,2.8,2.24,2.24,2.24,2.3,2.3,2.3,2.44,2.44,2.44,3.2,3.2,3.2],"cell":[160,190]},"feiyue_summer":{"h":[5.4,5.4,5.4,2.3,2.3,2.3,2.2,2.2,2.2,1.9,1.9,1.9,2.0,2.0,2.0,2.4,2.4,2.4,3.36,3.36,3.36,2.2,2.2,2.2,1.9,1.9,1.9,2.16,2.16,2.16,2.48,2.48,2.48,3.2,3.2,3.2],"cell":[160,190]}},items=new Map();
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  function get(id){
    if(!Object.prototype.hasOwnProperty.call(poses,id))return null;
    let rec=items.get(id);
    if(rec){items.delete(id);items.set(id,rec);return rec;}
    const img=new Image(),ends=[];let duration=0;
    for(const n of poses[id].h)ends.push(duration+=n);
    const cell=poses[id].cell||[128,166];
    rec={img,ends,duration,ok:false,failed:false,cell:cell.map(n=>n*2)};
    items.set(id,rec);
    if(items.size>3)items.delete(items.keys().next().value);
    function checkSize(){return img.naturalWidth===6*rec.cell[0]&&img.naturalHeight===6*rec.cell[1];}
    function useStandard(){
      rec.cell=cell;
      img.onload=()=>{rec.ok=checkSize();rec.failed=!rec.ok;};
      img.onerror=()=>{rec.failed=true;};
      img.src='/motion-r1/'+id+'.webp';
    }
    img.onload=()=>{if(checkSize())rec.ok=true;else useStandard();};
    img.onerror=useStandard;
    img.src='/motion-r1/hd/'+id+'.webp';
    return rec;
  }
  function celAt(rec,time){
    const tick=motion.matches?0:(Math.max(0,time)*60)%rec.duration;
    return Math.max(0,rec.ends.findIndex(n=>n>tick));
  }
  // Measured on the aligned HD cels; normalized coordinates also fit the fallback atlas.
  const lobbyFeiSilhouette={
    feiyue_court:{body:241/380,sole:363/380},
    feiyue_summer:{body:233/380,sole:363/380}
  };
  function draw(ctx,id,time,w,h,record,lobby=false){
    const rec=record||get(id);
    if(!rec?.ok)return false;
    const frame=celAt(rec,time);
    const [cw,ch]=rec.cell;
    const fit=lobby&&lobbyFeiSilhouette[id];
    const scale=fit ? Math.min(h*.852/(ch*fit.body),w/(cw*.61)) : Math.min(w/cw,h/ch)*.94;
    const y=fit ? h*.974-ch*fit.sole*scale : (h-ch*scale)*.90;
    ctx.save();ctx.imageSmoothingQuality='high';
    ctx.drawImage(rec.img,(frame%6)*cw,Math.floor(frame/6)*ch,cw,ch,(w-cw*scale)/2,y,cw*scale,ch*scale);
    ctx.restore();ctx.canvas.dataset.motionFrame=String(frame+1);ctx.canvas.dataset.motionTotal='36';return true;
  }
  const active=new WeakMap(),pulses=new WeakMap();
  function mount(stage,id,mood){
    const stop=active.get(stage);if(stop)stop();
    stage.classList.remove('whale-painted-motion');
    // Unregistered portraits keep their original static art.
    if(mood!=='default')return false;
    const rec=get(id);if(!rec)return false;
    const old=[...stage.children],canvas=document.createElement('canvas'),context=canvas.getContext('2d');
    if(!context)return false;
    canvas.className='whale-motion-cel';canvas.hidden=true;canvas.setAttribute('role','img');
    canvas.setAttribute('aria-label',stage.title.replace(/^点一点和/,'').replace(/互动$/,'')+'待机');
    stage.append(canvas);
    let raf=0,closed=false,last=null,elapsed=0,visible=true,observer,boost=null,painted=null;
    const close=()=>{
      if(closed)return;closed=true;
      cancelAnimationFrame(raf);observer?.disconnect();canvas.remove();
      document.removeEventListener('visibilitychange',pageVisibility);
      for(const item of old)if(item.dataset.motionFallback==='yes'){
        item.style.removeProperty('display');delete item.dataset.motionFallback;
      }
      if(active.get(stage)===close){active.delete(stage);pulses.delete(stage);stage.classList.remove('whale-painted-motion');}
    };
    function bubble(){if(!closed&&!raf&&!document.hidden&&visible)raf=requestAnimationFrame(frame);}
    function pause(){
      if(raf)cancelAnimationFrame(raf);
      raf=0;last=null;boost=null;
    }
    function pageVisibility(){if(document.hidden)pause();else bubble();}
    if('IntersectionObserver' in window){
      observer=new IntersectionObserver(entries=>{visible=entries[0]?.isIntersecting!==false;if(visible)bubble();else pause();});
      observer.observe(stage);
    }
    document.addEventListener('visibilitychange',pageVisibility);
    function frame(t){
      raf=0;
      if(!canvas.isConnected||rec.failed){close();return;}
      if(document.hidden||!visible){pause();return;}
      if(rec.ok){
        const box=stage.getBoundingClientRect(),dp=Math.max(1,Math.min(3,devicePixelRatio||1)),w=box.width,h=box.height;
        if(w>0&&h>0){
          if(canvas.hidden){for(const e of old){e.style.display='none';e.dataset.motionFallback='yes';}
            canvas.hidden=false;stage.classList.add('whale-painted-motion');}
          const rw=Math.max(1,Math.round(w*dp)),rh=Math.max(1,Math.round(h*dp));
          const resized=rw!==canvas.width||rh!==canvas.height;
          const dt=last!==null?Math.min(.10,Math.max(0,t-last)/1000):0;
          last=t;
          let rate=1;
          if(boost){
            const p=(t-boost.at)/boost.ms;
            if(p>=1)boost=null;
            else if(p>0)rate+=boost.amount*Math.sin(Math.PI*p)**2;
          }
          elapsed+=dt*rate;
          const time=elapsed,n=celAt(rec,time)+1;
          const changedFit=!painted||painted.w!==w||painted.h!==h||painted.dp!==dp;
          if(resized||changedFit||canvas.dataset.motionFrame!==String(n)){
            if(resized){canvas.width=rw;canvas.height=rh;}
            context.setTransform(dp,0,0,dp,0,0);
            context.clearRect(0,0,rw/dp,rh/dp);
            draw(context,id,time,w,h,rec,stage.id==='mascotStage');painted={w,h,dp};
          }
        }else last=null;
      }
      bubble();
    }
    active.set(stage,close);
    if(stage.id==='mascotStage')pulses.set(stage,(amount,ms)=>{if(!motion.matches)boost={amount,ms,at:performance.now()};});
    bubble();return true;
  }
  window.WhaleLobbyMotion=Object.freeze({mount,draw,pulse:(stage,amount,ms)=>pulses.get(stage)?.(amount,ms)});
})();
