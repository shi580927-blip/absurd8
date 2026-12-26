/* Authored V01 sprite scenes, separate from Tail V05. Manifest-backed, no looping or game state changes. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.ChefAuthoredScenes=api})(typeof globalThis==='undefined'?this:globalThis,function(){
  'use strict';
  const ids=Object.freeze(['yarn','vase','overfeed','fur-rub','chair','butterfly','slippers','sad-bowl']),fps=24,revision='authored-v09';
  const jokes={butterfly:['Записано: успешно отпустил бабочку.','Official record: successfully released a butterfly.'],yarn:['Играл. Проиграл.','I played. I lost.'],vase:['Она сама.','It fell by itself.'],chair:['Так было задумано дизайнером.','The designer intended it this way.'],slippers:['Подписал ваши тапки','I signed your slippers']};
  const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
  const positiveInt=n=>Number.isSafeInteger(n)&&n>0;
  function requireId(id){if(!ids.includes(id))throw Error('Unknown authored scene');}
  function localizedText(portrait){
    const text=portrait?.text;
    const pair=Array.isArray(text)?text:typeof text==='string'?[text,portrait.enText]:[text?.ru,text?.en];
    if(pair.length!==2||pair.some(s=>typeof s!=='string'||!s.trim()||s.length>160))throw Error('Authored portrait needs RU and EN text');
    return Object.freeze(pair.slice());
  }
  function createTimeline(id,data){
    requireId(id);
    const cell=data?.frameSize?.w,width=data?.size?.w,height=data?.size?.h;
    if(data?.fps!==fps||![512,640].includes(cell)||data.frameSize.h!==cell||!positiveInt(width)||!positiveInt(height)||width>8192||height>8192||width*height>32000000||width%cell||height%cell||data.loop===true||data.anchor?.x!==.5||Math.abs(data.anchor?.y-.9)>1e-8||!Number.isFinite(data.anchor?.y))throw Error('Authored manifest geometry invalid');
    if(data.image!==undefined&&data.image!=='atlas.webp')throw Error('Authored atlas filename invalid');
    const frameKeys=Object.keys(data.frames||{}),frames=Object.create(null),slots=new Set();
    if(!frameKeys.length||frameKeys.length>80)throw Error('Authored frame count invalid');
    for(const key of frameKeys){
      const f=data.frames[key];
      if(!/^[a-zA-Z0-9_-]{1,48}$/.test(key)||!f||!Number.isSafeInteger(f.x)||!Number.isSafeInteger(f.y)||f.x<0||f.y<0||f.w!==cell||f.h!==cell||f.x%cell||f.y%cell||f.x+cell>width||f.y+cell>height)throw Error('Authored frame outside atlas');
      const slot=f.x+','+f.y;if(slots.has(slot))throw Error('Authored cells overlap');slots.add(slot);
      frames[key]=Object.freeze({x:f.x,y:f.y,w:cell,h:cell});
    }
    if(!Array.isArray(data.timeline)||!data.timeline.length||data.timeline.length>300)throw Error('Authored timeline invalid');
    const entries=[];let total=0;
    for(const entry of data.timeline){
      if(!Object.hasOwn(frames,entry?.frame)||!positiveInt(entry.ticks)||entry.ticks>300)throw Error('Authored timeline cell invalid');
      total+=entry.ticks;entries.push({key:entry.frame,end:total});
    }
    if(total<240||total>300)throw Error('Authored duration must be 10–12.5 seconds');
    let portrait=null;
    if(data.portrait!==undefined&&data.portrait!==null){
      const p=data.portrait,start=p.startFrame;
      if(p.image!==undefined&&p.image!=='portrait.webp')throw Error('Authored portrait filename invalid');
      if(!Number.isSafeInteger(start)||start<total-84||start>total-48)throw Error('Authored portrait timing must be in final 2–3.5 seconds');
      const text=localizedText(p);
      if(jokes[id]&&text.some((line,i)=>line!==jokes[id][i]))throw Error('Authored portrait must preserve existing joke');
      portrait=Object.freeze({text,startFrame:start,startMs:start*1000/fps,durationMs:(total-start)*1000/fps});
    }
    let openingPortrait=null;
    if(data.openingPortrait){
      const p=data.openingPortrait,text=localizedText(p);
      if(id!=='slippers'||p.image!=='opening.webp'||p.endFrame!==60||!portrait||portrait.startFrame<=p.endFrame||text[0]!=='Пойду искать тапки. Меня посетило вдохновение'||text[1]!=='I am off to find your slippers. Inspiration has struck.')throw Error('Slippers opening portrait invalid');
      openingPortrait=Object.freeze({text,endFrame:p.endFrame,durationMs:p.endFrame*1000/fps});
    }
    const duration=total*1000/fps,reducedDuration=portrait?.durationMs||2000,anchor=Object.freeze({x:data.anchor.x,y:data.anchor.y});
    function sample(elapsed,reduced=false){
      const limit=reduced?reducedDuration:duration,time=clamp(Number.isFinite(elapsed)?elapsed:0,0,limit);
      const tick=reduced?total-1:Math.min(total-1,Math.floor(time*fps/1000+1e-8));
      const key=entries.find(cell=>tick<cell.end).key;
      const showPortrait=!!portrait&&(reduced||time>=portrait.startMs);
      const portraitProgress=showPortrait?clamp((time-(reduced?0:portrait.startMs))/portrait.durationMs,0,1):0;
      const opening=!!openingPortrait&&!reduced&&tick<openingPortrait.endFrame;
      return {key,frame:frames[key],portrait:showPortrait,portraitProgress,openingPortrait:opening,openingProgress:opening?time/openingPortrait.durationMs:0,tick};
    }
    return Object.freeze({sample,anchor,portrait,openingPortrait,duration,reducedDuration,totalTicks:total,size:Object.freeze({w:width,h:height})});
  }
  function clock(timeline,reduced=false){
    const limit=reduced?timeline.reducedDuration:timeline.duration;
    let elapsed=0,previous=null;
    return(now,paused)=>{
      if(paused){previous=null;return {elapsed,done:false}}
      if(previous!==null)elapsed=Math.min(limit,elapsed+clamp(now-previous,0,90));
      previous=now;
      return {elapsed,done:elapsed>=limit};
    };
  }
  // Slippers follows a continuous world-space path independent of frame dimensions.
  // Active-time ticks: opening 0–59, departure 60–112, offscreen pause 113–151,
  // return 152–201, sit 202–219, final pose/portrait 220–287.
  function slippersTravel(tick,width,drawWidth,origin,reduced=false){
    tick=Math.max(0,Number(tick)||0);
    const home=clamp(origin,width*.25,width*.70),off=width+drawWidth*.5+16;
    const mix=(a,b,t)=>a+(b-a)*clamp(t,0,1);
    if(reduced||tick>=202)return {x:home,flip:false,visible:true,phase:tick>=220||reduced?'satisfied':'settle',opening:false};
    if(tick<60)return {x:home,flip:false,visible:true,phase:'opening',opening:true};
    if(tick<113)return {x:mix(home,off,(tick-60)/53),flip:false,visible:true,phase:'depart',opening:false};
    if(tick<152)return {x:off,flip:false,visible:false,phase:'away',opening:false};
    return {x:mix(off,home,(tick-152)/50),flip:false,visible:true,phase:'return',opening:false};
  }
  function loadImage(url){return new Promise((resolve,reject)=>{
    const img=new Image();img.onload=()=>resolve(img);img.onerror=()=>reject(Error('Authored image unavailable'));img.src=url;
  });}
  async function load(id,{fetcher=globalThis.fetch,imageLoader=loadImage}={}){
    requireId(id);const base='assets/images/antics/'+id+'-v01/';
    const response=await fetcher(base+'atlas.json?v='+revision);
    if(!response.ok)throw Error('Authored manifest unavailable');
    const timeline=createTimeline(id,await response.json());
    // Grandma is a separate existing room-helper img, not part of the feeding atlas.
    // Keep that exact stage-3 image decoded and referenced before overfeed reports ready;
    // otherwise a first visit could start the clip while the helper was still loading.
    const grandmaReady=id==='overfeed'?imageLoader('assets/images/helpers/grandma-stage-03-hq.webp?v=20260923-29').then(async image=>{
      if(!image?.naturalWidth||!image?.naturalHeight)throw Error('Overfeed grandma image unavailable');
      if(typeof image.decode==='function')await image.decode();
      return image;
    }):Promise.resolve(null);
    const [atlas,portrait,openingPortrait,grandma]=await Promise.all([imageLoader(base+'atlas.webp?v='+revision),timeline.portrait?imageLoader(base+'portrait.webp?v='+revision):Promise.resolve(null),timeline.openingPortrait?imageLoader(base+'opening.webp?v='+revision):Promise.resolve(null),grandmaReady]);
    if(atlas.naturalWidth!==timeline.size.w||atlas.naturalHeight!==timeline.size.h||timeline.portrait&&(!portrait?.naturalWidth||!portrait?.naturalHeight||portrait.naturalWidth>4096||portrait.naturalHeight>4096))throw Error('Authored image dimensions mismatch');
    if(timeline.openingPortrait&&(!openingPortrait?.naturalWidth||!openingPortrait?.naturalHeight||openingPortrait.naturalWidth>4096||openingPortrait.naturalHeight>4096))throw Error('Opening portrait dimensions mismatch');
    return {timeline,atlas,portrait,openingPortrait,grandma};
  }
  return {ids,fps,createTimeline,clock,load,slippersTravel};
});
