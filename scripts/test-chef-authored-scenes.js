const assert=require('node:assert/strict');
const A=require('../chef-authored-scenes.js');
const jokes={'sad-bowl':{ru:'Шеф соскучился.',en:'Chef missed you.'},slippers:{ru:'Подписал ваши тапки',en:'I signed your slippers'},butterfly:{ru:'Записано: успешно отпустил бабочку.',en:'Official record: successfully released a butterfly.'},chair:{ru:'Так было задумано дизайнером.',en:'The designer intended it this way.'},'fur-rub':{ru:'Насажаю тебе шерсти на штаны. Это бесплатно.',en:'I will put fur all over your trousers. Free of charge.'},yarn:{ru:'Играл. Проиграл.',en:'I played. I lost.'},vase:{ru:'Она сама.',en:'It fell by itself.'},overfeed:{ru:'Шеф доволен.',en:'Chef is satisfied.'}};
function manifest(id='yarn',cell=512,portrait=true){return {name:id+'-v01',image:'atlas.webp',size:{w:cell*3,h:cell},frameSize:{w:cell,h:cell},fps:24,anchor:{x:.5,y:.90},loop:false,frames:{first:{x:0,y:0,w:cell,h:cell},second:{x:cell,y:0,w:cell,h:cell},last:{x:cell*2,y:0,w:cell,h:cell}},timeline:[{frame:'first',ticks:96},{frame:'second',ticks:96},{frame:'last',ticks:72}],...(portrait?{portrait:{image:'portrait.webp',startFrame:204,text:jokes[id]}}:{})}}
for(const id of A.ids)for(const cell of [512,640])for(const p of [true,false]){
 const timeline=A.createTimeline(id,manifest(id,cell,p));assert.equal(timeline.duration,11000);assert.equal(timeline.totalTicks,264);assert.equal(timeline.reducedDuration,p?2500:2000);
 for(let tick=0;tick<264;tick++){
  const shot=timeline.sample(tick*1000/24);assert.equal(shot.tick,tick);assert.equal(shot.key,tick<96?'first':tick<192?'second':'last');assert.equal(shot.portrait,p&&tick>=204);
 }
 assert.equal(timeline.sample(8499.999).portrait,false);assert.equal(timeline.sample(8500).portrait,p);
 assert.equal(timeline.sample(999999).key,'last');assert.equal(timeline.sample(0,true).key,'last');assert.equal(timeline.sample(0,true).portrait,p);
 if(p){assert.equal(timeline.sample(8500).portraitProgress,0);assert.equal(timeline.sample(11000).portraitProgress,1);assert.deepEqual(timeline.portrait.text,[jokes[id].ru,jokes[id].en]);}
 for(const reduced of [false,true]){const clock=A.clock(timeline,reduced),limit=reduced?timeline.reducedDuration:timeline.duration;clock(0,false);assert.equal(clock(80,false).elapsed,80);assert.equal(clock(5000,true).elapsed,80);assert.equal(clock(6000,false).elapsed,80);let result;for(let t=6010;t<20000;t+=10)result=clock(t,false);assert.equal(result.done,true);assert.equal(result.elapsed,limit);}
}
const motion=tick=>A.slippersTravel(tick,960,436,480,false);
assert.equal(motion(0).x,480);assert.equal(motion(59).phase,'opening');
assert(motion(61).x>motion(60).x);assert(motion(112).x>960+200);
assert.equal(motion(113).visible,false);assert.equal(motion(151).visible,false);
assert.equal(motion(152).phase,'return');assert(motion(153).x<motion(152).x);
assert.equal(motion(201).flip,false,'separately drawn returning walk, not mirrored departure');
assert.equal(motion(202).x,480);assert.equal(motion(220).phase,'satisfied');
assert.equal(A.slippersTravel(0,960,436,480,true).phase,'satisfied');
const invalid=[m=>m.fps=30,m=>m.anchor.y=NaN,m=>m.frameSize.w=300,m=>m.size.w=100000,m=>m.frames.first.x=-1,m=>m.frames.first.x=3,m=>m.frames.first.x=512,m=>m.timeline[0].frame='toString',m=>m.timeline[0].ticks=0,m=>m.timeline[0].ticks=30,m=>m.loop=true,m=>m.portrait.startFrame=179,m=>m.portrait.startFrame=242,m=>m.portrait.text={ru:'Only Russian'},m=>m.portrait.text={ru:'Другой текст',en:'Another text'},m=>m.image='https://invalid.example/atlas.webp'];
for(const change of invalid){const m=manifest();change(m);assert.throws(()=>A.createTimeline('yarn',m));}
assert.throws(()=>A.createTimeline('tail',manifest()));
const wrongChair=manifest('chair');wrongChair.portrait.text={ru:'Шеф доволен.',en:'Chef is satisfied.'};assert.throws(()=>A.createTimeline('chair',wrongChair),/preserve existing joke/);
(async()=>{
 for(const p of [true,false]){const calls=[];const m=manifest('vase',640,p);const assets=await A.load('vase',{fetcher:async url=>{calls.push(url);return{ok:true,json:async()=>m}},imageLoader:async url=>{calls.push(url);return url.includes('portrait')?{naturalWidth:480,naturalHeight:500,src:url}:{naturalWidth:1920,naturalHeight:640,src:url}}});assert.equal(assets.timeline.duration,11000);assert.equal(!!assets.portrait,p);assert.deepEqual(calls,['assets/images/antics/vase-v01/atlas.json?v=authored-v09','assets/images/antics/vase-v01/atlas.webp?v=authored-v09',...(p?['assets/images/antics/vase-v01/portrait.webp?v=authored-v09']:[])]);}
 const slippers=require('../assets/images/antics/slippers-v01/atlas.json'),calls=[];
 const a=await A.load('slippers',{fetcher:async()=>({ok:true,json:async()=>slippers}),imageLoader:async url=>{calls.push(url);return {naturalWidth:url.includes('atlas.webp')?3200:512,naturalHeight:url.includes('atlas.webp')?3200:512,src:url}}});
 assert.equal(a.timeline.duration,12000);assert.equal(a.timeline.sample(0).openingPortrait,true);
 assert.equal(a.timeline.sample(2499).openingPortrait,true);assert.equal(a.timeline.sample(2500).openingPortrait,false);
 assert.equal(a.timeline.sample(0,true).openingPortrait,false);assert.equal(a.timeline.sample(0,true).portrait,true);
 assert.equal(a.timeline.sample(220*1000/24).portrait,true);assert.equal(a.timeline.openingPortrait.text[0],slippers.openingPortrait.text.ru);
 assert(calls.some(url=>url.includes('opening.webp')));
 for(const patch of [{image:'wrong.webp'},{endFrame:61},{text:{ru:'bad',en:'bad'}}]){
   assert.throws(()=>A.createTimeline('slippers',{...slippers,openingPortrait:{...slippers.openingPortrait,...patch}}),/Slippers opening portrait invalid/);
 }
 // Cold overfeed cannot be marked ready while the exact existing stage-3 helper
 // is still fetching or decoding. Other scenes use no extra helper image.
 const overfeed=manifest('overfeed',640),helperUrl='assets/images/helpers/grandma-stage-03-hq.webp?v=20260923-29';
 const game=require('node:fs').readFileSync(require('node:path').join(__dirname,'..','game.js'),'utf8');
 assert(game.includes(`asset:'${helperUrl}'`),'preload matches the actual staged helper src');
 let resolveHelper,decodeHelper,decodeStarted=false,overfeedReady=false;
 const helper={src:helperUrl,naturalWidth:1110,naturalHeight:1392,decode(){decodeStarted=true;return new Promise(resolve=>{decodeHelper=resolve})}};
 const loader=url=>url===helperUrl?new Promise(resolve=>{resolveHelper=resolve}):Promise.resolve(url.includes('portrait')?{naturalWidth:480,naturalHeight:500,src:url}:{naturalWidth:1920,naturalHeight:640,src:url});
 const loading=A.load('overfeed',{fetcher:async()=>({ok:true,json:async()=>overfeed}),imageLoader:loader}).then(assets=>{overfeedReady=true;return assets});
 await new Promise(resolve=>setImmediate(resolve));assert.equal(typeof resolveHelper,'function');assert.equal(overfeedReady,false);
 resolveHelper(helper);await new Promise(resolve=>setImmediate(resolve));assert.equal(decodeStarted,true);assert.equal(overfeedReady,false);
 decodeHelper();const loaded=await loading;assert.equal(loaded.grandma,helper);assert.equal(overfeedReady,true);
 await assert.rejects(A.load('overfeed',{fetcher:async()=>({ok:true,json:async()=>overfeed}),imageLoader:async url=>url===helperUrl?{naturalWidth:0,naturalHeight:0}:url.includes('portrait')?{naturalWidth:480,naturalHeight:500}:{naturalWidth:1920,naturalHeight:640}}),/Overfeed grandma image unavailable/);
 await assert.rejects(A.load('overfeed',{fetcher:async()=>({ok:true,json:async()=>overfeed}),imageLoader:async url=>url===helperUrl?{...helper,decode:()=>Promise.reject(Error('helper decode failed'))}:url.includes('portrait')?{naturalWidth:480,naturalHeight:500}:{naturalWidth:1920,naturalHeight:640}}),/helper decode failed/);
 await assert.rejects(A.load('yarn',{fetcher:async()=>({ok:false})}));await assert.rejects(A.load('yarn',{fetcher:async()=>({ok:true,json:async()=>manifest()}),imageLoader:async()=>({naturalWidth:1,naturalHeight:1})}));
 console.log('PASS Authored scene manifests: both geometries, full/reduced timeline, RU/EN exact jokes, local assets, validation and preload readiness.');
})().catch(err=>{console.error(err);process.exitCode=1});
