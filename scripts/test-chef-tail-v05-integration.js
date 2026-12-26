// Exercise the actual game's scene controller/lock through a tiny deterministic Canvas/DOM harness.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const Tail=require('../chef-tail-v05.js'),data=require('../assets/images/antics/tail-v05/KS-tail-animation-v05-atlas.json');
const game=fs.readFileSync(require('node:path').join(__dirname,'..','game.js'),'utf8');
function harness(lang='ru',reduced=false,review=true){
 let now=0,id=0,raf=new Map(),paused=false,events=[],genericThoughts=0,portraitShows=0,draws=0,lastDraw=null,lastPortraitDraw=null,major=null;
 const els=new Map();const get=key=>{if(els.has(key))return els.get(key);let classSet=new Set(),props=new Map();const el={dataset:{},disabled:false,hidden:false,textContent:'',src:'',style:{setProperty:(k,v)=>props.set(k,v),removeProperty:k=>props.delete(k),getPropertyValue:k=>props.get(k)},classList:{add:(...a)=>a.forEach(k=>classSet.add(k)),remove:(...a)=>a.forEach(k=>classSet.delete(k)),contains:k=>classSet.has(k)},setAttribute(){},getBoundingClientRect:()=>key==='cat'?{width:360,height:350,left:400,top:200,bottom:550}:{width:1600,height:700,left:0,top:0,bottom:700},getContext:()=>({setTransform(){},clearRect(){},drawImage(...a){if(key==='catReactionPortrait')lastPortraitDraw=a;else{draws++;lastDraw=a}}})};Object.defineProperty(el,'className',{get:()=>[...classSet].join(' '),set:v=>{classSet=new Set(v.split(/\s+/));if(classSet.has('tail-v05-portrait'))portraitShows++}});els.set(key,el);return el};
 const c={console,Math,window:null,Date:{now:()=>now},document:{querySelector:()=>get('game')},$ :get,matchMedia:()=>({matches:reduced}),devicePixelRatio:1,gameIsPaused:()=>paused,visualReview:review,EventDirector:{canStartMajor:()=>!major&&!paused,begin(m){if(major)return false;major=m;return true},end(m){assert.equal(major,m);major=null}},L:(ru,en)=>lang==='en'?en:ru,
   clearTimeout(){},setTimeout(){return 1},requestAnimationFrame:f=>{raf.set(++id,f);return id},cancelAnimationFrame:id=>raf.delete(id),thoughtTimer:null,delayedThoughtTimer:null,thoughtBatchTimer:null,thoughtBatch:{count:0,refused:false},chefPortraitRaf:0,chefAnticRunning:false,lastChefAnticId:'',chefAnticFrameTimer:null,chefAnticRaf:0,chefAnticCurrentFrame:null,chefAnticAtlasReady:true,chefAnticAtlasFailed:false,chefTailV05:Tail,chefTailV05Assets:null,chefTailV05Failed:false,chefAuthoredAssets:{},chefAuthoredLoadState:{},chefAuthoredWaitingId:null,roomEventTimer:null,cancelRoomEvent(){},state:{care:{rest:0,mood:0,total:0}},currentLevel:()=>8,save(){},render(){},scheduleRoomEvent(){},scheduleChefAntic(){},completeCareSceneWish(){return false},showCatThought(){genericThoughts++},trackEvent:(event,payload)=>events.push({event,...payload}),playSound(){},chefPropSceneReady:()=>true,chefButterflyReady:()=>true};
 c.window=c;vm.createContext(c);vm.runInContext(game.match(/function chooseThoughtSide[^\n]+/)[0],c);
 for(const [a,b] of [['const chefAntics={','function chefAnticMotion('],['function showChefAnticSequence(){','function chefButterflyReady(){'],['function showChefTailV05Portrait(){','function playChefAnticFrames('],['function finishChefAntic(','function pickChefAntic(){']])vm.runInContext(game.slice(game.indexOf(a),game.indexOf(b)),c);
 const run=s=>vm.runInContext(s,c),step=(ms=1000/24)=>{now+=ms;const queue=[...raf.entries()];raf.clear();for(const [,cb]of queue)cb(now);return now};
 return {c,get,run,step,pause:v=>paused=v,events,major:()=>major,portraitShows:()=>portraitShows,generic:()=>genericThoughts,draws:()=>draws,lastDraw:()=>lastDraw,lastPortraitDraw:()=>lastPortraitDraw,ready:()=>{c.chefTailV05Assets={timeline:Tail.createTimeline(data),atlas:{naturalWidth:3072,naturalHeight:2560},portrait:{src:'tail.webp',naturalWidth:260,naturalHeight:270},cleanCels:Object.fromEntries(Array.from({length:6},(_,i)=>['right'+i,{key:'right'+i}]))}}};
}
for(const lang of ['ru','en'])for(const reduced of [false,true]){
 const h=harness(lang,reduced),expected=lang==='ru'?'Хвост повержен. Я великолепен.':'The tail is vanquished. I am magnificent.';
 assert.equal(h.run("runChefAntic('tail',{manualReview:true})"),false,'not ready must not take lock');assert.equal(h.major(),null);
 h.ready();assert.equal(h.run("availableChefAntics().includes('tail')"),true);
 for(let run=1;run<=2;run++){
  assert.equal(h.run("runChefAntic('tail',{manualReview:true})"),true);
  assert.equal(h.get('feed').disabled,true);assert.equal(h.major(),'chef-antic');
  assert.equal(h.run("runChefAntic('tail',{manualReview:true})"),false);
  h.step(0);
  assert.equal(h.get('chefAnticCanvas').dataset.tailFrame,'twitch0','explicit review always starts at first pose');
  const draw=h.lastDraw(),full=Math.min(1600*.64,700*.96,Math.max(700*.85,350*1.23));assert(Math.abs(draw[7]-full*.85)<1e-6);assert(Math.abs(draw[6]+data.anchor.y*draw[8]-550)<1e-6,'tail floor anchor unchanged');
  // Check all authored intermediate cels and all three spin stretches, not just the final frame.
  const spinPasses=[];let inSpin=false;
  for(let i=1;i<Tail.portraitTick;i++){
   h.step(); const expectedFrame=Tail.createTimeline(data).sample(i*1000/24).key,actual=h.get('chefAnticCanvas').dataset.tailFrame;
   assert.equal(actual,expectedFrame,`manual review tick ${i}`);
   const corrected=h.c.chefTailV05Assets.cleanCels[actual],source=h.lastDraw();
   assert.equal(source[0],corrected||h.c.chefTailV05Assets.atlas);
   assert.equal(source[1],corrected?0:data.frames[actual].x);assert.equal(source[2],corrected?0:data.frames[actual].y);
   if(actual.startsWith('spin')&&!inSpin)spinPasses.push(i);inSpin=actual.startsWith('spin');
   if(i===52){assert.equal(actual,'outrage');assert.equal(h.portraitShows(),run-1);h.pause(true);h.step(20000);assert.equal(h.get('chefAnticCanvas').dataset.tailFrame,'outrage');h.pause(false);h.step(0);}
   assert.equal(h.portraitShows(),run-1,`no early portrait at ${i}`);
  }
  assert.equal(spinPasses.length,3);
  h.step();
  // Tick boundary floating arithmetic may differ by an ulp; tolerate one draw interval at this crossing.
  if(h.portraitShows()<run)h.step();
  assert.equal(h.portraitShows(),run);assert(h.get('catThought').classList.contains('from-left')||h.get('catThought').classList.contains('from-right'));assert.equal(h.get('game').classList.contains('chef-tail-v05-portrait-active'),true);assert.equal(h.get('catThoughtText').textContent,expected);assert.equal(h.get('chefAnticCanvas').dataset.tailFrame,'catch5');assert(h.get('catThoughtImage').hidden);assert.equal(h.lastPortraitDraw()[0],h.c.chefTailV05Assets.portrait);
  // Caption starts only at the delayed authored threshold, and the 100ms fade gives over 2s full opacity.
  for(let i=0;i<3;i++)h.step();assert.equal(Number(h.get('catThought').style.getPropertyValue('--tail-v05-opacity')),1);
  for(let i=0;i<47;i++)h.step();assert.equal(Number(h.get('catThought').style.getPropertyValue('--tail-v05-opacity')),1);
  for(let i=0;i<10&&h.c.chefAnticRunning;i++)h.step();
  assert.equal(h.c.chefAnticRunning,false);assert.equal(h.get('feed').disabled,false);assert.equal(h.major(),null);assert.equal(h.get('catThought').classList.contains('show'),false);assert.equal(h.get('game').classList.contains('chef-tail-v05-portrait-active'),false);
  assert.equal(h.get('chefAnticCanvas').classList.contains('show'),false);assert.equal(h.get('phrase').textContent,expected);assert.equal(h.generic(),0);
  assert.equal(h.events.filter(x=>x.event==='chef_antic_started').length,run);assert.equal(h.events.filter(x=>x.event==='chef_antic_completed').length,run);assert(h.draws()>0);
 }
}
// Automatic reduced-motion must remain static, including inside the review page.
for(const review of [false,true])for(const manual of [false,...(!review?[true]:[])]){
 const h=harness('ru',true,review);h.ready();assert.equal(h.run(`runChefAntic('tail',{manualReview:${manual}})`),true);h.step(0);
 assert.equal(h.get('chefAnticCanvas').dataset.tailFrame,'catch5');assert.equal(h.portraitShows(),1);
 for(let i=0;i<55;i++)h.step();assert.equal(h.c.chefAnticRunning,false);assert.equal(h.get('feed').disabled,false);
}
{const h=harness();h.get('catThought').className='cat-thought happy from-left show';h.get('game').classList.add('chef-tail-v05-portrait-active');h.run('hideChefTailV05Portrait()');assert.equal(h.get('catThought').className,'cat-thought happy from-left show');assert.equal(h.get('game').classList.contains('chef-tail-v05-portrait-active'),false)}
console.log('PASS Tail V05 actual scene controller: readiness/no lock, run/overlap, outrage+pause, single popup, completion, feed unlocked, immediate replay, RU/EN and reduced motion.');
