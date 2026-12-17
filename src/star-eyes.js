const StarEyes=(()=>{
 const tone=(name,rim,main,light,glint)=>Object.freeze({name,rim,main,light,glint});
 const pairs=Object.freeze({
  gem_star:Object.freeze([tone('星紫','#503181','#9955d6','#d29bfa','#f0cffd'),tone('蜂蜜金','#805421','#d9a339','#f8d573','#fff0bc')]),
  gem_candy:Object.freeze([tone('莓果粉','#832d5c','#d45b8b','#f294b5','#ffdfeb'),tone('薄荷青','#256971','#37a593','#83dabe','#dbfff1')]),
  diva:Object.freeze([tone('翡翠绿','#15504c','#239f7c','#79d29d','#caf6d9'),tone('香槟金','#725135','#d09a58','#ecc489','#ffebc5')])
 });
 // In a frontal image index 0 is the character's anatomical right eye.
 const palette=(id,side,mirror=false)=>pairs[id]?.[side^(mirror?1:0)]||null;
 const rgb=(hex)=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));
 function shades(p){
  const c=[rgb(p.rim),rgb(p.main),rgb(p.light)];
  return light=>{
   const f=Math.max(0,Math.min(.998,(light-.12)/.62)), s=f<.57?0:1,u=s===0?f/.57:(f-.57)/.43;
   return c[s].map((v,i)=>Math.round(v+(c[s+1][i]-v)*u));
  };
 }
 return {pairs,palette,shades};
})();
