(()=>{
  'use strict';
  const N='http://www.w3.org/2000/svg';
  // Original, small vector marks stay on the margins of the HD pose, not over the face.
  const strokes={
    bubble:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z M7 9q1-2 3-3',
    watch:'M10 3h4m-2 0v3 M12 6a8 8 0 1 0 0 16 8 8 0 0 0 0-16zm0 4v4l3 1',
    petal:'M4 16C4 9 12 3 20 4c0 6-4 15-12 16l-4-4z M7 17l8-7',
    aurora:'M3 17q6-14 13-8l5 1M4 20q5-9 11-6l6 1M15 4l2-2m3 6l2-1',
    fan:'M3 13q8-12 18 0l-9 8z M12 21l-5-12m5 12V7m0 14l4-12',
    pearl:'M12 3l2 5 5 2-5 2-2 5-2-5-5-2 5-2z M5 18q7 5 14 0',
    ink:'M4 18q2-9 9-13 3 3 7 2-2 7-10 7l4-4m-9 8q9 5 14 0',
    star:'M12 2l2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5z',
    candy:'M7 9l-4-3v12l4-3m10-6 4-3v12l-4-3 M7 8h10v8H7z M8 12l3-4m0 8l6-7',
    page:'M3 6q5-1 9 3 5-4 9-3v12q-4-1-9 3-5-4-9-3z M12 9v12',
    seal:'M5 4h14v16H5z M9 8h6v7h-3v-4h-3v6',
    bell:'M10 4q2-4 4 0M6 9q0-5 6-5t6 5l1 6 2 3H3l2-3zm4 11q2 4 4 0',
    snow:'M12 2v20M3 7l18 10M3 17L21 7 M9 5l3 3 3-3m-6 14 3-3 3 3',
    gift:'M4 10h16v11H4z M3 7h18v4H3zm9 0v14 M12 7Q4 0 7 7m5 0q8-7 5 0',
    letter:'M3 6h18v13H3z M3 7l9 7 9-7m-16 10 3-3m8 0 3 3',
    butterfly:'M12 12C10 4 3 2 3 7c0 4 4 5 9 5-6 1-7 7-3 7 2 0 3-3 3-7zm0 0c2-8 9-10 9-5 0 4-4 5-9 5 6 1 7 7 3 7-2 0-3-3-3-7z',
    tide:'M2 17q5-8 9-7 5 0 7-5 2 6-4 9 5 0 8-3-3 7-10 7-4-2-10 2'
  };
  // [motif, tint, path, tempo lift, line]
  const cast=Object.freeze({
    azure:['bubble','#9beaff','rise',.29,'接住这颗泡泡。小心，捏破就不算数了。'],
    butler:['watch','#ffe3a5','swing',.18,'叮。给你留了一分钟，慢慢整备。'],
    sakura:['petal','#ffc3db','drift',.31,'别追，樱瓣一碰就绕远啦。'],
    aurora:['aurora','#b8f5ff','arc',.24,'看，潮光拐了个弯。'],
    royal:['fan','#ffe1a0','open',.20,'今晚风急，借你半扇。'],
    gpt_lotus:['pearl','#dcf1ff','orbit',.15,'这颗珠子听话。你碰她一下，她就亮了。'],
    gpt_eclipse:['ink','#ffbfae','sink',.21,'墨还没干。等一息，龙纹就会浮起来。'],
    gem_star:['star','#ffdfa8','dart',.44,'你点中了！这颗星归你，下一颗归我。'],
    gem_candy:['candy','#ffd2ee','bounce',.40,'给你一块。不是诱饵，真的！'],
    claude_amber:['page','#ffe4ad','turn',.17,'正好翻到这页。刚才那句，我念给你听。'],
    claude_crimson:['seal','#ffb0a7','stamp',.26,'盖好了。你的名字，今晚不会被潮水冲掉。'],
    noel_whale:['bell','#ffe6a5','swing',.28,'听见铜铃了吗？是回港的信号。'],
    noel_dragon:['snow','#d9edff','drift',.14,'轻一点，角尖上那片雪还没化。'],
    noel_cat:['gift','#ffdfac','bounce',.42,'嘘！等巡完最后一圈再拆。'],
    noel_scribe:['letter','#ffe0d5','turn',.19,'这一封不用投邮，你收好就行。'],
    feiyue_court:['butterfly','#ffbfab','flutter',.19,'别惊它。旧宫里，还有活东西认得路。'],
    feiyue_summer:['tide','#a4f2ec','sweep',.25,'潮头让开了。正好，陪我走到渡口。']
  });
  const routes={
    rise:[[0,9,-10],[4,-5,3],[10,-22,10]],
    swing:[[0,4,-16],[-7,-7,15],[7,-9,-12]],
    drift:[[-8,-8,-22],[1,-4,9],[12,7,26]],
    arc:[[-12,5,-12],[0,-10,0],[12,-4,15]],
    open:[[0,6,-14],[-11,-5,0],[5,-10,16]],
    orbit:[[1,6,-10],[9,-8,12],[-3,-15,24]],
    sink:[[-4,-10,-14],[1,0,0],[8,13,-10]],
    dart:[[-13,7,-15],[7,-7,12],[15,-19,34]],
    bounce:[[0,8,-8],[4,-13,10],[10,5,20]],
    turn:[[-7,4,-19],[4,-5,7],[11,-13,30]],
    stamp:[[0,-12,0],[0,3,-1],[2,-2,0]],
    flutter:[[-4,6,-12],[4,-8,15],[5,-21,-18]],
    sweep:[[-15,7,-7],[-7,-4,0],[16,-9,4]]
  };
  const active=new WeakMap(),quiet=matchMedia('(prefers-reduced-motion: reduce)');
  function cancel(stage){
    const prev=active.get(stage);if(prev)prev();
  }
  function makeMark(d,key,color){
    const svg=d.createElementNS(N,'svg');svg.setAttribute('viewBox','0 0 24 24');
    const path=d.createElementNS(N,'path');path.setAttribute('d',strokes[key]);path.setAttribute('fill','none');
    path.setAttribute('stroke',color);path.setAttribute('stroke-width','2');
    path.setAttribute('stroke-linecap','round');path.setAttribute('stroke-linejoin','round');svg.append(path);
    return svg;
  }
  function play(stage,id){
    if(!Object.prototype.hasOwnProperty.call(cast,id)||!stage?.isConnected)return null;
    if(active.has(stage))return {accepted:false};
    const [motif,tint,route,tempo,line]=cast[id];
    const d=stage.ownerDocument,layer=d.createElement('span');layer.className='whale-tap-reaction';
    layer.setAttribute('aria-hidden','true');layer.dataset.motif=motif;
    const duration=quiet.matches?650:1110;
    if(!quiet.matches)window.WhaleLobbyMotion?.pulse(stage,tempo,duration);
    const jobs=[];
    for(let i=0;i<(quiet.matches?1:3);i++){
      const s=makeMark(d,motif,tint);s.style.left=[72,18,83][i]+'%';s.style.top=[36,48,57][i]+'%';
      s.style.width=[21,15,12][i]+'%';layer.append(s);
      if(!quiet.matches&&s.animate){
        const keys=routes[route].map(([x,y,r],j)=>({transform:'translate('+((i===1?-1:1)*x)+'px,'+y+'px) rotate('+r+'deg) scale('+[.62,1,.78][j]+')',opacity:[0,1,0][j]}));
        jobs.push(s.animate(keys,{duration:905,delay:i*75,easing:'ease-out',fill:'both'}));
      }
    }
    stage.append(layer);
    let timer=0;
    const stop=()=>{clearTimeout(timer);jobs.forEach(a=>a.cancel());layer.remove();if(active.get(stage)===stop)active.delete(stage);};
    active.set(stage,stop);timer=setTimeout(stop,duration);
    return {accepted:true,line,motif};
  }
  window.WhaleLobbyReact=Object.freeze({play,cancel});
})();
