/* One-shot Tail V05 atlas: authored drawing cels, fixed frame anchor, active-time clock. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.ChefTailV05=api})(typeof globalThis==='undefined'?this:globalThis,function(){
  'use strict';
  const base='assets/images/antics/tail-v05/';
  const fps=24,totalTicks=290,portraitTick=225;
  const duration=totalTicks*1000/fps,portraitStart=portraitTick*1000/fps,portraitDuration=(totalTicks-portraitTick)*1000/fps;
  const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
  function createTimeline(data){
    if(data?.name!=='KS-tail-animation-v05'||data.fps!==fps||data.loop!==false||data.frameSize?.w!==512||data.frameSize?.h!==512||data.size?.w!==3072||data.size?.h!==2560||data.anchor?.x!==.5||data.anchor?.y!==.890625||data.portrait?.startFrame!==portraitTick||data.portrait?.text!=='Хвост повержен. Я великолепен.'||data.image!=='KS-tail-animation-v05-atlas.webp'||data.portrait?.image!=='KS-tail-animation-v05-portrait.webp')throw Error('Tail V05 manifest mismatch');
    const entries=[],frames=data.frames;
    if(Object.keys(frames).length!==29)throw Error('Tail V05 expected 29 drawings');
    for(const frame of Object.values(frames)){
      if(!['x','y','w','h'].every(k=>Number.isInteger(frame[k]))||frame.x<0||frame.y<0||frame.w!==512||frame.h!==512||frame.x%512||frame.y%512||frame.x+frame.w>data.size.w||frame.y+frame.h>data.size.h)throw Error('Tail V05 frame outside atlas');
    }
    let at=0;
    for(const cell of data.timeline){
      if(!Object.hasOwn(frames,cell.frame)||!Number.isInteger(cell.ticks)||cell.ticks<=0)throw Error('Tail V05 invalid drawing timing');
      const end=at+cell.ticks;entries.push({key:cell.frame,end});at=end;
    }
    if(at!==totalTicks||entries.at(-1)?.key!=='catch5'||entries.at(-2)?.end!==portraitTick)throw Error('Tail V05 timeline mismatch');
    function sample(elapsed,reduced=false){
      const limit=reduced?portraitDuration:duration,time=clamp(elapsed,0,limit);
      // Reduced motion still shows the same final expression and portrait, without cycling poses.
      const tick=reduced?totalTicks-1:Math.min(totalTicks-1,Math.floor(time*fps/1000+1e-8));
      const key=entries.find(cell=>tick<cell.end).key;
      const portrait=reduced||time>=portraitStart;
      const portraitProgress=portrait?clamp((time-(reduced?0:portraitStart))/portraitDuration,0,1):0;
      return {key,frame:frames[key],portrait,portraitProgress,tick};
    }
    return {sample,anchor:data.anchor};
  }
  function clock(reduced=false){
    const limit=reduced?portraitDuration:duration;
    let elapsed=0,previous=null;
    return(now,paused)=>{
      if(paused){previous=null;return {elapsed,done:false}}
      if(previous!==null)elapsed=Math.min(limit,elapsed+clamp(now-previous,0,90));
      previous=now;
      return {elapsed,done:elapsed>=limit};
    };
  }
  function loadImage(url){return new Promise((resolve,reject)=>{
    const image=new Image();image.onload=()=>resolve(image);image.onerror=()=>reject(Error('Tail V05 image unavailable'));image.src=url;
  });}
  async function load(){
    const response=await fetch(base+'KS-tail-animation-v05-atlas.json');
    if(!response.ok)throw Error('Tail V05 manifest unavailable');
    const data=await response.json(),timeline=createTimeline(data);
    const [atlas,portrait]=await Promise.all([loadImage(base+data.image),loadImage(base+data.portrait.image)]);
    if(atlas.naturalWidth!==data.size.w||atlas.naturalHeight!==data.size.h||!portrait.naturalWidth)throw Error('Tail V05 image dimensions mismatch');
    return {timeline,atlas,portrait};
  }
  return {fps,totalTicks,portraitTick,duration,portraitStart,portraitDuration,createTimeline,clock,load};
});
