/* Vignettes rendered over the room using the existing chef-antics atlas. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.ChefPropScenes=api})(typeof globalThis==='undefined'?this:globalThis,function(){
  const scenes={
    yarn:[
      ['inspect','yarn_play',0,.57,.94],['pounce','yarn_pounce',740,.53,.94],
      ['tangle','yarn_tangle',1300,.51,.94],['tangle-more','yarn_more_tangle',1940,.51,.94],
      ['trapped','yarn_fully_tangled',2530,.5,.94],
    ],
    tail:[
      ['notice-tail','tail_try',0,.52,.94],['spin-tail','tail_try_more',650,.52,.94],
      ['reach-tail','tail_almost',1590,.52,.92],['catch-tail','tail_catch',2180,.51,.93],
      ['lick-tail','tail_lick_tip',2770,.51,.93],
    ],
    vase:[
      ['look','vase_watch',0,.35,.92],['push','vase_push',920,.29,.92],
      ['break','vase_shards',1490,.28,.90,true],['smug','vase_smug',2470,.53,.91],
    ],
    chair:[
      ['scratch','chair_scratch',0,.49,.93],['fluff','chair_chaos',1050,.53,.91],
      ['groom','chair_lick',1870,.42,.90],['smug','chair_smug',2680,.52,.91],
      ['leave','chair_walk',3380,.48,.92],
    ]
  };
  const duration={yarn:3970,tail:4000,vase:3650,chair:4290},reducedDuration=1000;
  const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
  function sample(id,elapsed,reduce=false){
    const row=scenes[id];if(!row)return null;
    const time=clamp(elapsed,0,duration[id]);
    const i=reduce?(id==='yarn'||id==='tail'?row.length-1:2):row.findLastIndex(frame=>frame[2]<=time);
    const [phase,key,start,pivot,base,flip=false]=row[i];
    const end=row[i+1]?.[2]??duration[id], p=reduce?1:clamp((time-start)/(end-start),0,1);
    let dx=0,dy=0,rotation=0;
    if(phase==='pounce'){dx=.22*p;dy=-.15*Math.sin(Math.PI*p);rotation=.08*Math.sin(Math.PI*p)}
    if(phase==='tangle'){dx=.22*(1-p)+.025*Math.sin(p*8*Math.PI);rotation=.09*Math.sin(p*4*Math.PI)*(1-p)}
    if(phase==='tangle-more'){dx=.018*Math.sin(p*6*Math.PI);rotation=-.07*Math.sin(p*3*Math.PI)}
    if(phase==='trapped'){dy=-.012*Math.sin(2*Math.PI*p)}
    if(phase==='notice-tail'){rotation=-.07*Math.sin(p*Math.PI)}
    if(phase==='spin-tail'){dx=.18*Math.sin(p*4*Math.PI);dy=-.065*Math.abs(Math.sin(p*4*Math.PI));rotation=.31*Math.sin(p*4*Math.PI)}
    if(phase==='reach-tail'){dx=.16*Math.sin(p*Math.PI);dy=-.085*Math.sin(p*Math.PI);rotation=.22*Math.sin(p*Math.PI)}
    if(phase==='catch-tail'){dy=-.017*Math.sin(p*2*Math.PI)*(1-p);rotation=.06*Math.sin(p*2*Math.PI)*(1-p)}
    if(phase==='lick-tail'){dy=-.012*Math.sin(2*Math.PI*p)}
    if(phase==='push'){dx=.045*p;rotation=.035*Math.sin(Math.PI*p)}
    if(phase==='scratch'){dx=.014*Math.sin(p*8*Math.PI);dy=-.01*Math.sin(p*8*Math.PI)**2}
    if(phase==='fluff'){dx=.018*Math.sin(p*9*Math.PI)*(1-p)}
    if(phase==='leave'){dx=.63*p*p;dy=-.025*Math.sin(p*Math.PI)}
    return {phase,key,p,pivot,base,flip,dx:reduce?0:dx,dy:reduce?0:dy,rotation:reduce?0:rotation,
      alpha:reduce?1:phase==='leave'?1-p*p:(phase==='lick-tail'||phase==='trapped'||phase==='smug'&&id==='vase')?clamp((1-p)*4,0,1):clamp(time/110,0,1),
      burst:reduce?null:phase==='spin-tail'?{kind:'tail-swish',t:p}:phase==='catch-tail'?{kind:'tail-catch',t:p}:phase==='tangle'||phase==='tangle-more'?{kind:'thread',t:p,pass:phase==='tangle-more'?1:0}:phase==='break'?{kind:'porcelain',t:p}:phase==='fluff'?{kind:'fluff',t:p}:phase==='scratch'?{kind:'scratch',t:(p*3)%1}:null};
  }
  function clock(id,reduce){
    let elapsed=0,previous=null;
    const limit=reduce?reducedDuration:duration[id];
    return(now,paused)=>{
      if(paused){previous=null;return {elapsed,done:false}}
      if(previous!==null)elapsed=Math.min(limit,elapsed+clamp(now-previous,0,90));
      previous=now;
      return {elapsed,done:elapsed>=limit};
    };
  }
  function effects(ctx,burst,x,floor,unit){
    if(!burst||burst.t>.995)return;
    const {kind,t}=burst, porcelain=kind==='porcelain', scratching=kind==='scratch';
    ctx.save();ctx.translate(x,floor);ctx.scale(unit,unit);ctx.globalAlpha=(1-t)*.94;
    if(porcelain&&t<.65){
      const size=.07+.46*t;
      ctx.save();ctx.globalAlpha*=.52;ctx.strokeStyle='#d7f0ff';ctx.lineWidth=.016;
      ctx.beginPath();ctx.ellipse(0,-.045,size,size*.24,0,Math.PI,0);ctx.stroke();ctx.restore();
    }
    if(kind==='tail-swish'||kind==='tail-catch'){
      ctx.lineCap='round';
      if(kind==='tail-swish'){
        ctx.globalAlpha=Math.sin(Math.PI*t)*.72;
        for(let i=0;i<2;i++){
          ctx.beginPath();ctx.strokeStyle=i?'#ffd99b':'#ffd18d';ctx.lineWidth=i?.012:.017;
          const angle=t*5-i*.45;
          ctx.ellipse(0,-.14,.36+i*.055,.08+i*.031,-.07,angle+.07,angle+1.85);
          ctx.stroke();
        }
      } else {
        ctx.globalAlpha=Math.sin(Math.PI*Math.min(1,t*1.12))*.92;
        for(let i=0;i<3;i++){
          const side=i===1?-1:1, x=side*(.21+(.12+i*.02)*t), y=-.34-i*.07-t*.10;
          const size=(.32+.68*t)*(.034-i*.006);
          ctx.beginPath();ctx.fillStyle=i?'#ffe9a8':'#fff4cf';
          for(let k=0;k<8;k++){
            const angle=k*Math.PI/4, radius=size*(k%2?.24:1);
            if(!k)ctx.moveTo(x+Math.cos(angle)*radius,y+Math.sin(angle)*radius);
            else ctx.lineTo(x+Math.cos(angle)*radius,y+Math.sin(angle)*radius);
          }
          ctx.closePath();ctx.fill();
        }
      }
      ctx.restore();return;
    }
    if(kind==='thread'){
      ctx.globalAlpha=Math.sin(Math.PI*t)*.95;
      ctx.lineCap='round';
      const side=burst.pass?-1:1;
      for(let i=0;i<2;i++){
        const yy=-.11-i*.09;
        ctx.beginPath();ctx.moveTo(side*(-.29-.14*t),yy+.045);
        ctx.bezierCurveTo(side*(-.2-.15*t),yy-.15-t*.04,side*(.08+t*.16),yy+.14,side*(.14+t*.2),yy-.075);
        ctx.strokeStyle=i?'#ffd3e8':'#e26f9d';ctx.lineWidth=i?.012:.018;ctx.stroke();
      }
      ctx.restore();return;
    }
    const count=scratching?3:porcelain?11:8;
    for(let i=0;i<count;i++){
      const d=(i/(count-1)-.5)*2;
      ctx.save();
      const xx=scratching?(i-1)*.057:(.05+t*(.4+(i%3)*.10))*d;
      const flight=t*(1-t)*4;
      const yy=scratching?-.46-t*.12:-(.22+.1*(i%4))*flight-(porcelain?.11:.43)+.028*(i%3);
      ctx.translate(xx,yy);ctx.rotate(porcelain?d+t*5*(i%2?1:-1):d*.4);
      ctx.fillStyle=porcelain?(i%3?'#d9eeff':'#4a8cc7'):scratching?'#ffd298':'#ffedcd';
      ctx.beginPath();
      if(porcelain){
        const k=.55+(i%4)*.19;ctx.scale(k,k);
        ctx.moveTo(-.036,-.018);ctx.lineTo(.018,-.024);ctx.lineTo(.04,.023);ctx.closePath();
      }else if(scratching){
        ctx.moveTo(-.009,-.092);ctx.quadraticCurveTo(.027,-.012,-.009,.069);ctx.lineTo(.005,.08);ctx.quadraticCurveTo(.048,-.017,.006,-.104);ctx.closePath();
      }else ctx.ellipse(0,0,.026+.007*(i%3),.013+.004*(i%2),d,0,Math.PI*2);
      ctx.fill();ctx.restore();
    }
    ctx.restore();
  }
  return {scenes,duration,sample,clock,effects};
});
