    const newFeiCels=Object.fromEntries(['feiyue_court','feiyue_summer'].map(key=>{
      const load=suffix=>{const im=new Image();im.decoding='async';im.src='/motion-r1/'+key+suffix+'.webp';return im;};
      return [key,{idle:load(''),cut:load('-strike')}];
    }));
    function normalFeiCel(c,s,low){
      const f=s.fei,p=s.player,z=f.at,rank=s.bladeForge?.rank||0;
      if(low||f.unsheathe||p.dashTimer>0||f.scene||f.edgeUntil>s.time||rank>0||remaining(s)>0)return false;
      const bank=newFeiCels[summerFX(s)?'feiyue_summer':'feiyue_court'];
      let i=0,im=bank.idle,w=160,col=6;
      const scale=summerFX(s)?.47:.45;
      let face=f.face||1;
      if(z){
        // Keep the original directional, empowered and combo-specific silhouette.
        if(z.axis!=='east'&&z.axis!=='west'||f.chain!==1||z.k.edge||z.k.returnEdge)return false;
        const u=s.time-z.when,start=z.k.start,end=z.k.end;
        const phase=u<start?Math.min(5,Math.floor(6*u/Math.max(.001,start))):6+Math.min(5,Math.floor(6*(u-start)/Math.max(.001,end-start)));
        i=Math.max(0,Math.min(11,phase));im=bank.cut;w=216;col=4;face=z.axis==='west'?-1:1;
      }else{
        if(f.wasRunning||f.turnAt>=0||f.vertical||f.brake>s.time)return false;
        i=Math.floor(s.time*17)%36;
      }
      if(!im.naturalWidth)return false;
      c.save();c.scale(face,1);
      c.drawImage(im,w*(i%col),190*Math.floor(i/col),w,190,-w*scale/2,10-181*scale,w*scale,190*scale);
      c.restore();return true;
    }
