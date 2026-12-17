/* A room-scale vignette from the approved sprite atlases; no save state. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.ChefButterfly=api})(typeof globalThis==='undefined'?this:globalThis,function(){
  const duration=4300, reducedDuration=1100;
  const phases=['notice','stalk','pounce','escape','settle'];
  const times=[0,800,1950,2650,3520,4300];
  const frames={
    notice:['antics',1127,492,307,419],
    reach:['antics',1440,492,301,417],
    stalk:['stalk',460,92,390,400],
    crouch:['stalk',850,149,407,344],
  };
  const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
  const mix=(a,b,t)=>a+(b-a)*t;
  const ease=t=>t*t*(3-2*t);
  function sample(ms,g,reduced=false){
    const t=clamp(ms,0,duration),i=t>=duration?4:times.findIndex((v,j)=>j>0&&t<v)-1;
    const min=g.w*.18,max=g.w*.82,x=clamp(g.homeX,min,max);
    const dir=g.w-x>x?1:-1, span=Math.min(g.w*.31,dir===1?max-x:x-min), hop=g.h*.16;
    const p=(t-times[i])/(times[i+1]-times[i]),e=ease(p);
    const y=clamp(g.floor,g.h*.42,g.h*.91);
    const offsets=[0,.09,.63,1,.91,0];
    const catX=x+dir*span*mix(offsets[i],offsets[i+1],e);
    const catY=y-(i===2?Math.sin(p*Math.PI)*hop:0);
    const points=[[1.27,.57],[.52,.40],[1.02,.37],[1.13,.53],[1.40,.17],[1.59,.04]];
    const flutter=Math.sin(t*.023)*g.h*.028;
    const bx=clamp(x+dir*span*mix(points[i][0],points[i+1][0],e),g.w*.09,g.w*.91);
    const by=clamp(y-g.h*mix(points[i][1],points[i+1][1],e)+flutter,g.h*.09,g.h*.76);
    const pose=['notice',p<.65?'stalk':'crouch','reach','crouch','notice'][i];
    if(reduced)return {phase:'settle',cat:{x,y,dir,pose:'notice',alpha:1},wing:{x:clamp(x+dir*span*.8,g.w*.09,g.w*.91),y:clamp(y-g.h*.38,g.h*.09,g.h*.76),dir,flap:.86,alpha:1},spark:0};
    return {
      phase:phases[i],
      cat:{x:catX,y:catY,dir:i===4&&p>.20?-dir:dir,pose,alpha:i===0?clamp(p*6,0,1):i===4?clamp((1-p)*4,0,1):1},
      wing:{x:bx,y:by,dir,flap:.22+.78*Math.abs(Math.sin(t*.037)),alpha:i===0?clamp(p*5,0,1):i===4?1-e:1},
      spark:i===2?Math.sin(p*Math.PI):0
    };
  }
  function paintWing(ctx,wing,size,spark){
    ctx.save();ctx.translate(wing.x,wing.y);ctx.globalAlpha=wing.alpha;
    if(spark>.06){
      ctx.fillStyle='#ffeab0';
      for(let i=0;i<5;i++){
        const a=i*Math.PI*2/5, d=size*(.81+spark*.8);
        ctx.beginPath();ctx.arc(Math.cos(a)*d,Math.sin(a)*d,size*.07*(.65+spark),0,Math.PI*2);ctx.fill();
      }
    }
    ctx.rotate(.18*wing.dir);ctx.scale(size,size);
    ctx.shadowColor='#080c326e';ctx.shadowBlur=size*.42;
    for(const dir of [-1,1]){
      ctx.save();ctx.scale(dir*wing.flap,1);
      const gradient=ctx.createLinearGradient(0,.15,.86,-.84);
      gradient.addColorStop(0,'#1d4489');gradient.addColorStop(.52,'#67dffa');gradient.addColorStop(1,'#9981ee');
      ctx.fillStyle=gradient;ctx.strokeStyle='#e3faff';ctx.lineWidth=.055;
      ctx.beginPath();ctx.moveTo(0,.10);ctx.bezierCurveTo(.26,-.77,1.22,-1.16,.94,-.47);ctx.bezierCurveTo(.77,-.02,.31,.09,0,.10);
      ctx.bezierCurveTo(.60,.09,.83,.43,.58,.54);ctx.bezierCurveTo(.38,.64,.20,.45,0,.10);ctx.fill();ctx.stroke();
      ctx.fillStyle='#effbff';ctx.beginPath();ctx.ellipse(.56,-.30,.12,.08,-.57,0,Math.PI*2);ctx.fill();ctx.restore();
    }
    ctx.shadowBlur=0;ctx.strokeStyle='#382844';ctx.lineWidth=.075;ctx.lineCap='round';
    ctx.beginPath();ctx.moveTo(0,.32);ctx.lineTo(0,-.28);ctx.lineTo(-.12,-.49);ctx.moveTo(0,-.28);ctx.lineTo(.12,-.49);ctx.stroke();ctx.restore();
  }
  function clock(reduced=false){
    let elapsed=0,previous=null;
    const limit=reduced?reducedDuration:duration;
    return (now,paused)=>{
      if(paused){previous=null;return {elapsed,done:false}}
      if(previous!==null)elapsed=Math.min(limit,elapsed+clamp(now-previous,0,90));
      previous=now;
      return {elapsed,done:elapsed>=limit};
    };
  }
  return {duration,reducedDuration,frames,sample,paintWing,clock};
});
