// Exercise actual game dispatch, lock, fallback, portrait lifecycle and review isolation.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const A=require('../chef-authored-scenes.js');
const game=fs.readFileSync(require('node:path').join(__dirname,'..','game.js'),'utf8');
const jokes={slippers:['Подписал ваши тапки','I signed your slippers'],butterfly:['Записано: успешно отпустил бабочку.','Official record: successfully released a butterfly.'],chair:['Так было задумано дизайнером.','The designer intended it this way.'],'fur-rub':['Насажаю тебе шерсти на штаны. Это бесплатно.','I will put fur all over your trousers. Free of charge.'],yarn:['Играл. Проиграл.','I played. I lost.'],vase:['Она сама.','It fell by itself.'],overfeed:['Шеф доволен.','Chef is satisfied.']};
function harness({lang='ru',reduce=false,review=true,legacy=true,level=9}={}){
 let now=0,id=0,raf=new Map(),paused=false,events=[],generic=0,shows=0,legacyCalls=[],major=null,lastDraw=null,lastPortraitDraw=null,duration=0,strokes=0,sounds=[],activeSounds=new Set();
 const els=new Map();const get=key=>{if(els.has(key))return els.get(key);let classSet=new Set(),props=new Map();const el={dataset:{},disabled:false,hidden:false,textContent:'',src:'',style:{setProperty:(k,v)=>props.set(k,v),removeProperty:k=>props.delete(k),getPropertyValue:k=>props.get(k)},classList:{add:(...a)=>a.forEach(k=>classSet.add(k)),remove:(...a)=>a.forEach(k=>classSet.delete(k)),contains:k=>classSet.has(k),toggle(k,v){if(v)classSet.add(k);else classSet.delete(k)}},setAttribute(){},getBoundingClientRect:()=>key==='cat'?{width:360,height:350,left:400,top:200,bottom:550}:{width:1600,height:700,left:0,top:0,bottom:700},getContext:()=>({setTransform(){},clearRect(){},save(){},restore(){},translate(){},scale(){},beginPath(){},moveTo(){},quadraticCurveTo(){},stroke(){strokes++},drawImage(...a){if(key==='catReactionPortrait')lastPortraitDraw=a;else lastDraw=a}})};Object.defineProperty(el,'className',{get:()=>[...classSet].join(' '),set:v=>{classSet=new Set(v.split(/\s+/));if(classSet.has('chef-authored-portrait'))shows++}});els.set(key,el);return el};
 const c={console,Math,window:null,Date:{now:()=>now},document:{querySelector:()=>get('game')},$ :get,matchMedia:()=>({matches:reduce}),devicePixelRatio:1,gameIsPaused:()=>paused,visualReview:review,EventDirector:{canStartMajor:()=>!major&&!paused,begin(m,d){if(major)return false;major=m;duration=d;return true},end(m){assert.equal(major,m);major=null}},L:(ru,en)=>lang==='en'?en:ru,
   clearTimeout(){},setTimeout(){return 1},requestAnimationFrame:f=>{raf.set(++id,f);return id},cancelAnimationFrame:id=>raf.delete(id),thoughtTimer:null,delayedThoughtTimer:null,thoughtBatchTimer:null,thoughtBatch:{count:0,refused:false},chefPortraitRaf:0,chefAnticRunning:false,lastChefAnticId:'',chefAnticFrameTimer:null,chefAnticRaf:0,chefAnticCurrentFrame:null,chefAnticAtlasReady:legacy,chefAnticAtlasFailed:false,chefTailV05:null,chefTailV05Assets:null,chefTailV05Failed:false,chefAuthored:A,chefAuthoredAssets:{},chefAuthoredLoadState:{yarn:'loading',vase:'loading',overfeed:'loading','fur-rub':'loading',chair:'loading',butterfly:'loading',slippers:'loading','sad-bowl':'loading'},bowlImages:['assets/images/bowl-empty.png'],chefAuthoredWaitingId:null,chefFurPurr:null,activeSounds,soundBank:new Proxy({},{get:()=>({readyState:4})}),roomEventTimer:null,cancelRoomEvent(){},state:{counts:{grandma:0},sfx:true,food:50,total:100,care:{rest:0,mood:0,total:0}},currentLevel:()=>level-1,save(){},render(){},scheduleRoomEvent(){},scheduleChefAntic(){},completeCareSceneWish(){return false},showCatThought(){generic++},trackEvent:(event,payload)=>events.push({event,...payload}),playSound(name,volume){if(!c.state.sfx)return;const player={name,volume,paused:false,currentTime:1,pause(){this.paused=true}};activeSounds.add(player);sounds.push(player);return player},chefPropSceneReady:()=>legacy,chefButterflyReady:()=>legacy,playChefPropScene:id=>legacyCalls.push(id),playChefButterfly:()=>legacyCalls.push('butterfly')};
 c.window=c;vm.createContext(c);vm.runInContext(game.match(/function chooseThoughtSide[^\n]+/)[0],c);
 for(const [a,b] of [['const chefAntics={','function chefAnticMotion('],['function showChefAnticSequence(){','function chefButterflyReady(){'],['function showChefTailV05Portrait(){','function playChefAnticFrames('],['function finishChefAntic(','function pickChefAntic(){']])vm.runInContext(game.slice(game.indexOf(a),game.indexOf(b)),c);
 const run=s=>vm.runInContext(s,c),step=(ms=1000/24)=>{now+=ms;const queue=[...raf.entries()];raf.clear();for(const [,cb]of queue)cb(now);return now};
 return {c,get,run,step,pause:v=>paused=v,events,major:()=>major,shows:()=>shows,generic:()=>generic,lastDraw:()=>lastDraw,lastPortraitDraw:()=>lastPortraitDraw,legacyCalls,strokes:()=>strokes,sounds,activeSounds,duration:()=>duration,ready:(id,portrait=id!=='sad-bowl')=>{const cell=640;c.chefAuthoredAssets[id]={timeline:A.createTimeline(id,{size:{w:cell*2,h:cell},frameSize:{w:cell,h:cell},fps:24,anchor:{x:.5,y:.90},frames:{first:{x:0,y:0,w:cell,h:cell},last:{x:cell,y:0,w:cell,h:cell}},timeline:[{frame:'first',ticks:192},{frame:'last',ticks:72}],...(portrait?{portrait:{startFrame:204,text:jokes[id]}}:{})}),atlas:{naturalWidth:1280,naturalHeight:640},portrait:portrait?{src:'portrait.webp'}:null}}};
}
for(const id of ['yarn','vase','chair','butterfly'])for(const lang of ['ru','en'])for(const reduce of [false,true]){
 const h=harness({lang,reduce,legacy:false});h.ready(id);assert.equal(h.run(`availableChefAntics().includes('${id}')`),true,'authored prop works even before legacy atlas');
 for(let run=1;run<=2;run++){
  assert.equal(h.run(`runChefAntic('${id}',{manualReview:true})`),true);assert.equal(h.major(),'chef-antic');assert.equal(h.get('feed').disabled,true);assert.equal(h.duration(),12200);assert.equal(h.run(`runChefAntic('${id}',{manualReview:true})`),false);
  h.step(0);assert.equal(h.get('chefAnticCanvas').dataset.authoredFrame,'first');assert.equal(h.lastDraw()[0],h.c.chefAuthoredAssets[id].atlas);
  const draw=h.lastDraw(),full=Math.min(1600*.70,700*.96,Math.max(700*.85,350*1.23));assert(Math.abs(draw[7]-full*.85)<1e-6);assert(Math.abs(draw[6]+.9*draw[8]-550)<1e-6,'authored floor anchor unchanged');
  for(let i=1;i<204;i++){h.step();if(i===50){h.pause(true);h.step(20000);h.pause(false);h.step(0)}assert.equal(h.shows(),run-1,'no early portrait');}
  h.step();if(h.shows()<run)h.step();assert.equal(h.shows(),run);assert.equal(h.get('catThoughtText').textContent,jokes[id][lang==='en'?1:0]);assert.equal(h.get('game').classList.contains('chef-authored-portrait-active'),true);
  for(let i=0;i<70&&h.c.chefAnticRunning;i++)h.step();assert.equal(h.c.chefAnticRunning,false);assert.equal(h.get('feed').disabled,false);assert.equal(h.major(),null);assert.equal(h.get('catThought').classList.contains('show'),false);assert.equal(h.get('game').classList.contains('chef-authored-portrait-active'),false);assert.equal(h.generic(),0);assert.equal(h.events.filter(e=>e.event==='chef_antic_completed').length,run);assert.equal(h.c.state.food,50);assert.equal(h.c.state.total,100);
 }
}
// Automatic reduced motion, fallback while assets absent (and after failed load), and no-portrait mode.
for(const id of ['yarn','vase','chair','butterfly']){
 const h=harness({reduce:true});assert.equal(h.run(`runChefAntic('${id}')`),true);assert.deepEqual(h.legacyCalls,[id]);h.ready(id);h.run(`finishChefAntic('${id}')`);assert.equal(h.generic(),1);assert.equal(h.run(`runChefAntic('${id}')`),true);h.step(0);assert.equal(h.get('chefAnticCanvas').dataset.authoredFrame,'last');assert.equal(h.shows(),1);for(let i=0;i<61;i++)h.step();assert.equal(h.c.chefAnticRunning,false);
 const p=harness({reduce:true,legacy:false});p.ready(id,false);assert.equal(p.run(`runChefAntic('${id}')`),true);p.step(0);assert.equal(p.get('chefAnticCanvas').dataset.authoredFrame,'last');assert.equal(p.shows(),0);for(let i=0;i<49;i++)p.step();assert.equal(p.c.chefAnticRunning,false);assert.equal(p.generic(),0);assert.equal(p.get('phrase').textContent,jokes[id][0]);
}
for(const review of [false,true]){const h=harness({review,reduce:true});h.ready('overfeed');assert.equal(h.run("availableChefAntics().includes('overfeed')"),false);assert.equal(h.run("runChefAntic('overfeed')"),false);assert.equal(h.run("runChefAntic('overfeed',{manualReview:true})"),review);if(review){h.step(0);assert.equal(h.get('chefAnticCanvas').dataset.authoredFrame,'first');for(let i=0;i<265;i++)h.step();assert.equal(h.c.chefAnticRunning,false);assert.equal(h.c.state.food,50);assert.equal(h.c.state.total,100);assert.equal(h.get('feed').disabled,false)}}
// Grandma exists only inside this antic, even without a permanent hired helper in test review.
{
 const h=harness();h.ready('overfeed');
 assert(h.run("runChefAntic('overfeed',{manualReview:true})"));h.step(0);assert(h.get('game').classList.contains('chef-overfeed-active'));
 h.run("finishChefAntic('overfeed',true,chefAuthoredAssets.overfeed)");assert(!h.get('game').classList.contains('chef-overfeed-active'));assert.equal(h.c.state.food,50);
}
{
 const h=harness();h.ready('sad-bowl',false);assert(!h.run("availableChefAntics().includes('sad-bowl')"));assert(h.run("runChefAntic('sad-bowl',{manualReview:true})"));h.step(0);assert(h.get('game').classList.contains('chef-sad-bowl-active'));assert.equal(h.get('bowl').src,'assets/images/bowl-empty.png'); const draw=h.lastDraw(),full=Math.min(1600*.70,700*.96,Math.max(700*.85,350*1.23));assert(Math.abs(draw[7]-full*.85*.88)<1e-6,'sad return alone is 12% smaller');assert(Math.abs(draw[6]+.9*draw[8]-550)<1e-6,'floor anchor preserved');
 h.run("finishChefAntic('sad-bowl',false,chefAuthoredAssets['sad-bowl'])");assert(!h.get('game').classList.contains('chef-sad-bowl-active'));assert.equal(h.get('feed').disabled,false);assert.equal(h.c.state.food,50);
}
// A cold explicit review must never show a legacy clip, even while reduced motion is enabled.
for(const id of A.ids)for(const lang of ['ru','en']){
 const h=harness({lang,reduce:true});const attempt=()=>h.run(`runChefAntic('${id}',{manualReview:true})`);
 assert.equal(attempt(),false);assert.equal(h.major(),null);assert.equal(h.get('feed').disabled,false);assert.deepEqual(h.legacyCalls,[]);assert.equal(h.events.length,0);assert.match(h.get('phrase').textContent,lang==='ru'?/загружается/:/loading/);assert.equal(h.c.chefAuthoredWaitingId,id);
 h.c.chefAuthoredLoadState[id]='failed';h.run(`refreshChefAuthoredReviewStatus('${id}')`);assert.match(h.get('reviewSceneStatus').textContent,lang==='ru'?/Обнови страницу/:/Reload the page/);
 assert.equal(attempt(),false);assert.equal(h.major(),null);assert.equal(h.get('feed').disabled,false);assert.deepEqual(h.legacyCalls,[]);assert.equal(h.events.length,0);assert.match(h.get('phrase').textContent,lang==='ru'?/Обнови страницу/:/Reload the page/);
 h.c.chefAuthoredLoadState[id]='loading';assert.equal(attempt(),false);h.ready(id);h.c.chefAuthoredLoadState[id]='ready';h.run(`refreshChefAuthoredReviewStatus('${id}')`);assert.match(h.get('reviewSceneStatus').textContent,lang==='ru'?/готова/:/ready/);assert.equal(h.major(),null);assert.equal(h.get('feed').disabled,false);
 assert.equal(attempt(),true);h.step(0);assert.equal(h.get('chefAnticCanvas').dataset.authoredFrame,'first');assert.deepEqual(h.legacyCalls,[]);assert.equal(h.duration(),12200);assert.equal(h.shows(),0);for(let i=0;i<265;i++)h.step();assert.equal(h.c.chefAnticRunning,false);assert.equal(h.get('feed').disabled,false);assert.equal(attempt(),true);
}
// The loading notice must also track settlement if the intro or another major gate is still active.
for(const id of A.ids)for(const lang of ['ru','en'])for(const settles of ['ready','failed']){
 const h=harness({lang,reduce:true});const attempt=()=>h.run(`runChefAntic('${id}',{manualReview:true})`);
 h.pause(true);assert.equal(h.c.EventDirector.canStartMajor(),false);
 assert.equal(attempt(),false);assert.equal(h.c.chefAuthoredWaitingId,id);assert.match(h.get('phrase').textContent,lang==='ru'?/загружается/:/loading/);
 assert.equal(h.major(),null);assert.equal(h.get('feed').disabled,false);assert.deepEqual(h.legacyCalls,[]);assert.equal(h.events.length,0);
 h.c.chefAuthoredLoadState[id]=settles;if(settles==='ready')h.ready(id);h.run(`refreshChefAuthoredReviewStatus('${id}')`);
 assert.match(h.get('reviewSceneStatus').textContent,settles==='ready'?(lang==='ru'?/готова/:/ready/):(lang==='ru'?/Обнови страницу/:/Reload the page/));
 assert.equal(h.c.chefAuthoredWaitingId,null);assert.equal(h.major(),null);assert.equal(attempt(),false);
 if(settles==='ready'){h.pause(false);assert.equal(attempt(),true);h.step(0);assert.equal(h.get('chefAnticCanvas').dataset.authoredFrame,'first')}
}
for(const id of ['yarn','vase','chair','butterfly'])for(const review of [false,true])for(const load of ['loading','failed']){const h=harness({review});h.c.chefAuthoredLoadState[id]=load;assert.equal(h.run(`runChefAntic('${id}')`),true);assert.deepEqual(h.legacyCalls,[id]);assert.equal(h.major(),'chef-antic')}
// Fur-rub review-only: foreground, progressive hairs, single existing purr, cleanup and silence if disabled/paused.
for(const review of [false,true])for(const sfx of [false,true]){
 const h=harness({review,reduce:true});h.c.state.sfx=sfx;h.ready('fur-rub');
 assert.equal(h.run("availableChefAntics().includes('fur-rub')"),true);
 if(!review){assert.equal(h.run("runChefAntic('fur-rub')"),true);h.step(0);assert.equal(h.get('chefAnticCanvas').dataset.authoredFrame,'last');for(let i=0;i<65;i++)h.step();assert.equal(h.c.chefAnticRunning,false);assert.equal(h.activeSounds.size,0);assert.equal(h.sounds.length,sfx?1:0);continue}
 assert.equal(h.run("runChefAntic('fur-rub',{manualReview:true})"),true);
 h.step(0);assert.equal(h.get('chefAnticCanvas').dataset.authoredFrame,'first');
 assert.equal(h.strokes(),0);assert.equal(h.sounds.length,sfx?1:0);if(sfx)assert.equal(h.sounds[0].name,'cat-purr-15');
 for(let i=0;i<80;i++)h.step();assert(h.strokes()>0);
 h.pause(true);h.step(1000);if(sfx){assert.equal(h.sounds[0].paused,true);assert.equal(h.activeSounds.size,0)}h.pause(false);h.step(0);
 for(let i=0;i<190;i++)h.step();assert.equal(h.c.chefAnticRunning,false);assert.equal(h.get('feed').disabled,false);assert.equal(h.activeSounds.size,0);
 assert.equal(h.get('chefAnticCanvas').dataset.authoredFrame,undefined);assert.equal(h.get('chefAnticCanvas').classList.contains('show'),false);
 assert.equal(h.sounds.length,sfx?1:0);assert.equal(h.c.state.food,50);assert.equal(h.c.state.total,100);
 assert.equal(h.run("runChefAntic('fur-rub',{manualReview:true})"),true);h.step(0);h.run("finishChefAntic('fur-rub',true,chefAuthoredAssets['fur-rub'])");assert.equal(h.activeSounds.size,0);
}
// Authored-only auto scheduling and grandma ownership are distinct from manual review.
for(const review of [false,true])for(const id of ['fur-rub','overfeed'])for(const grandma of [0,1])for(const status of ['loading','failed','ready']){
 const h=harness({review,level:1,reduce:true,legacy:false});h.c.state.counts.grandma=grandma;h.c.chefAuthoredLoadState[id]=status;if(status==='ready')h.ready(id);
 const eligible=status==='ready'&&(id==='fur-rub'||grandma>0);
 assert.equal(h.run(`availableChefAntics().includes('${id}')`),eligible);assert.equal(h.run(`runChefAntic('${id}')`),eligible);
 assert.equal(h.get('feed').disabled,eligible);assert.equal(h.major(),eligible?'chef-antic':null);assert.deepEqual(h.legacyCalls,[]);
 if(eligible){h.step(0);assert.equal(h.get('chefAnticCanvas').dataset.authoredFrame,'last');for(let i=0;i<65;i++)h.step();assert.equal(h.c.chefAnticRunning,false);assert.equal(h.get('feed').disabled,false)}
 assert.equal(h.c.state.food,50);assert.equal(h.c.state.total,100);assert.equal(h.c.state.counts.grandma,grandma);
}
// Grandma opening and final cat joke must match the real localized manifest and the last phrase.
for(const lang of ['ru','en']){
 const h=harness({lang,review:true});const actual=require('../assets/images/antics/overfeed-v01/atlas.json');
 h.c.chefAuthoredAssets.overfeed={timeline:A.createTimeline('overfeed',actual),atlas:{naturalWidth:actual.size.w,naturalHeight:actual.size.h},portrait:{src:'portrait.webp'}};
 assert.equal(h.run("runChefAntic('overfeed',{manualReview:true})"),true);assert.equal(h.get('phrase').textContent,lang==='ru'?'Бабушка: «Котик похудел, котика никто не кормит»':'Grandma: “Kitty has lost weight. Nobody feeds the poor thing.”');
 h.step(0);for(let n=0;n<actual.timeline.reduce((sum,c)=>sum+c.ticks,0)+2;n++)h.step();
 assert.equal(h.get('catThoughtText').textContent,actual.portrait.text[lang]);assert.equal(h.get('phrase').textContent,actual.portrait.text[lang]);assert.equal(h.get('feed').disabled,false);
}
for(const id of ['fur-rub','overfeed']){
 const h=harness({review:true});h.ready(id);assert.equal(h.run(`runChefAntic('${id}',{manualReview:true})`),true);h.step(0);
 const d=h.lastDraw(),full=id==='fur-rub'?Math.min(1600*.91,700*1.03):Math.min(1600*.70,700*.96,Math.max(700*.85,350*1.23));
 assert(Math.abs(d[7]-full*(id==='fur-rub'?1.10:.78))<1e-6,'per-scene size');
 assert(Math.abs(d[6]+.9*d[8]-(id==='fur-rub'?700*.98:550))<1e-6,'foreground or unchanged floor');
}
// Real authored manifests use their own frame markers, not generic guessed timing.
for(const id of ['yarn','vase','chair','butterfly','overfeed']){
 const h=harness({review:true,reduce:true}),actual=require(`../assets/images/antics/${id}-v01/atlas.json`);
 h.c.chefAuthoredAssets[id]={timeline:A.createTimeline(id,actual),atlas:{naturalWidth:actual.size.w,naturalHeight:actual.size.h},portrait:{src:'portrait.webp'}};
 const sheet=h.run(`chefSceneCueSheet['${id}']`),expected=Array.from(sheet,entry=>entry[2]);
 assert.equal(h.run(`runChefAntic('${id}',{manualReview:true})`),true);
 h.step(0);for(let n=1;n<=h.c.chefAuthoredAssets[id].timeline.totalTicks+2;n++){
  h.step();assert(h.activeSounds.size<=1);
  if(n===sheet[0][0]+2){assert.equal(h.sounds[0].name,expected[0]);h.pause(true);h.step(2000);assert.equal(h.activeSounds.size,0);h.pause(false);h.step(0)}
 }
 assert.deepEqual(h.sounds.map(s=>s.name),expected,id);assert(h.sounds.every(s=>s.paused));assert.equal(h.activeSounds.size,0);assert.equal(h.get('feed').disabled,false);
 // Replay with SFX off and automatic reduced-motion skips all authored cues.
 h.c.state.sfx=false;assert.equal(h.run(`runChefAntic('${id}',{manualReview:true})`),true);h.step(0);for(let n=0;n<h.c.chefAuthoredAssets[id].timeline.totalTicks+2;n++)h.step();assert.deepEqual(h.sounds.map(s=>s.name),expected);
 h.c.state.sfx=true;h.c.state.counts.grandma=1;assert.equal(h.run(`runChefAntic('${id}')`),true);h.step(0);for(let n=0;n<86;n++)h.step();assert.deepEqual(h.sounds.map(s=>s.name),expected);
}
// Sleep and singing keep their pre-V13 sizes; grooming intentionally retains the V13 size.
{
 const h=harness();let drawn;
 Object.assign(h.c,{chefAnticAtlasFrames:{sample:{x:0,y:0,w:320,h:400}},chefAnticAtlas:{naturalWidth:320,naturalHeight:400},CHEF_ANTIC_ATLAS_SOURCE:{width:320,height:400},testPaint:{save(){},restore(){},translate(){},rotate(){},scale(){},drawImage(...a){drawn=a}}});
 h.get('chefAnticCanvas').width=1600;const begin=game.indexOf('function chefAnticMotion('),end=game.indexOf('function drawChefAnticFrame(');
 vm.runInContext(game.slice(begin,end),h.c);
 for(const id of ['sleep','sing','groom']){
  h.run(`paintChefAnticFrame(testPaint,$('chefAnticCanvas'),'sample','${id}',0,0)`);
  const original=350*(id==='sleep'?.90:.84);
  assert(Math.abs(drawn[8]-original*(id==='groom'?.85:1))<1e-6,'restored original size: '+id);
 }
}
// Tall earlier portrait exports contain transparent lower padding; caption must immediately follow the face.
{
 const h=harness();for(const id of ['vase','yarn']){
  h.ready(id);Object.assign(h.c.chefAuthoredAssets[id].portrait,{naturalWidth:330,naturalHeight:640});
  h.run(`showChefAuthoredPortrait(chefAuthoredAssets['${id}'])`);
  assert.equal(h.get('catReactionPortrait').width,330);assert.equal(h.get('catReactionPortrait').height,330);
  assert.equal(h.get('catThoughtText').textContent,jokes[id][0]);assert.equal(h.get('catReactionPortrait').hidden,false);
 }
}
// Actual authored Slippers: opening, offscreen pause, return, one portrait, zero extra reward.
for(const lang of ['ru','en'])for(const reduce of [false,true]){
 const h=harness({lang,review:true,reduce,legacy:false}),actual=require('../assets/images/antics/slippers-v01/atlas.json');
 h.c.chefAuthoredAssets.slippers={timeline:A.createTimeline('slippers',actual),atlas:{naturalWidth:actual.size.w,naturalHeight:actual.size.h},portrait:{src:'portrait.webp',naturalWidth:512,naturalHeight:512},openingPortrait:{src:'opening.webp',naturalWidth:512,naturalHeight:512}};
 assert.equal(h.run("availableChefAntics().includes('slippers')"),false,'room event only, not extra autonomous antic');
 assert.equal(h.run("runChefAntic('slippers',{manualReview:true})"),true);
 assert.equal(h.get('phrase').textContent,lang==='ru'?'Пойду искать тапки. Меня посетило вдохновение':'I am off to find your slippers. Inspiration has struck.');
 h.step(0);assert.equal(h.get('chefAnticCanvas').dataset.slippersPhase,'opening');
 assert(h.get('catThought').classList.contains('chef-slippers-opening-portrait'));assert(h.get('catThoughtImage').hidden);assert.equal(h.lastPortraitDraw()[0],h.c.chefAuthoredAssets.slippers.openingPortrait);
 assert.equal(h.get('catThoughtText').textContent,actual.openingPortrait.text[lang]);
 const draw=h.lastDraw(),full=Math.min(1600*.70,700*.96,Math.max(700*.85,350*1.23));
 assert(Math.abs(draw[7]-full*.85*.90)<1e-6,'only room cat is 10% smaller');
 h.pause(true);h.step(3000);assert(h.get('catThought').classList.contains('chef-slippers-opening-portrait'));h.pause(false);h.step(0);
 let seen=new Set(),awayDraw=null;
 for(let n=1;n<actual.timeline.reduce((sum,c)=>sum+c.ticks,0)+2&&h.c.chefAnticRunning;n++){
   h.step();const phase=h.get('chefAnticCanvas').dataset.slippersPhase;
   if(phase)seen.add(phase);
   if(phase==='away'){if(awayDraw===null)awayDraw=h.lastDraw();else assert.equal(h.lastDraw(),awayDraw,'empty room never draws a cat');if(n===130){h.pause(true);h.step(5000);assert.equal(h.get('chefAnticCanvas').dataset.slippersPhase,'away');h.pause(false);h.step(0);}}
   if(phase&&phase!=='opening'&&phase!=='satisfied')assert.equal(h.get('catThought').classList.contains('show'),false);
   if(phase==='satisfied'){assert.equal(h.get('catThought').classList.contains('chef-slippers-opening-portrait'),false);if(h.get('catThought').classList.contains('show'))assert.equal(h.lastPortraitDraw()[0],h.c.chefAuthoredAssets.slippers.portrait);}
 }
 for(const phase of ['opening','depart','away','return','settle','satisfied'])assert(seen.has(phase),phase);
 assert.equal(h.shows(),2);assert.equal(h.get('catThoughtText').textContent,jokes.slippers[lang==='en'?1:0]);
 assert.equal(h.get('feed').disabled,false);assert.equal(h.major(),null);assert.equal(h.get('game').classList.contains('chef-slippers-away'),false);
 assert.equal(h.c.state.food,50);assert.equal(h.c.state.total,100);assert.equal(h.generic(),0);assert.deepEqual(h.sounds.map(s=>s.name),['cat-soft','cat-happy']);assert.equal(h.activeSounds.size,0);
 assert.equal(h.run("runChefAntic('slippers',{manualReview:true})"),true);h.step(0);assert(h.get('catThought').classList.contains('chef-slippers-opening-portrait'));h.run("finishChefAntic('slippers',true,chefAuthoredAssets.slippers)");assert.equal(h.get('catThought').classList.contains('show'),false);assert.equal(h.get('game').classList.contains('chef-authored-portrait-active'),false);
 if(reduce){assert.equal(h.run("runChefAntic('slippers')"),true);h.step(0);assert.equal(h.get('chefAnticCanvas').dataset.slippersPhase,'satisfied');for(let n=0;n<75&&h.c.chefAnticRunning;n++)h.step();assert.equal(h.c.chefAnticRunning,false);}
}
const travel=harness();
const x=t=>travel.run(`chefFurTravel(1600,720,${t},11000)`);
assert.equal(x(0),800);assert(x(4300)<x(2100));assert(x(5400)>x(4300));assert(x(8700)>800);assert.equal(x(11000),800);
for(let t=0;t<=11000;t+=10){assert(x(t)>=360&&x(t)<=1240)}
const lv3=harness({level:3});lv3.ready('butterfly');assert.equal(lv3.run("availableChefAntics().includes('butterfly')"),false);
const lv4=harness({level:4,legacy:false});lv4.ready('butterfly');assert.equal(lv4.run("availableChefAntics().includes('butterfly')"),true);
assert.equal(lv4.run("runChefAntic('butterfly',{manualReview:true})"),true);assert.equal(lv4.get('phrase').textContent,'Тихо. У Шефа чрезвычайно важное дело.');
const lv8=harness({level:8});lv8.ready('chair');
assert.equal(lv8.run("availableChefAntics().includes('chair')"),false);
const lv9=harness({level:9});lv9.ready('chair');
assert.equal(lv9.run("availableChefAntics().includes('chair')"),true);
const lower=harness({level:4});lower.ready('yarn');lower.ready('vase');assert.equal(lower.run("availableChefAntics().includes('yarn')"),false);assert.equal(lower.run("availableChefAntics().includes('vase')"),false);
const html=fs.readFileSync(require('node:path').join(__dirname,'..','scene.html'),'utf8');assert(html.indexOf('chef-authored-scenes.js')<html.indexOf('src="game.js'));
assert.match(game,/visualReview\?\{overfeed:'Переедание'\}:\{\}/);assert.match(game,/runChefAntic\(anticButton\.dataset\.antic,\{manualReview:visualReview\}\)/);
console.log('PASS Authored actual controller: automatic legacy fallback, cold review gate/loading/failure/retry, full review w/reduced OS, automatic reduced, single delayed portrait, replay/feed, unchanged economy, level plus Grandma ownership gates, authored-only readiness and review override.');
// Run the actual bootstrap with controlled loader promises, not merely manually injected statuses.
(async()=>{
 const boot=game.slice(game.indexOf('const chefAuthored=window.'),game.indexOf('const helperStageAtlasDefs='));
 for(const review of [false,true]){
  const requests={},notifications=[],c={visualReview:review,window:{ChefAuthoredScenes:{load:id=>new Promise((resolve,reject)=>{requests[id]={resolve,reject}})}},refreshChefAuthoredReviewStatus:id=>notifications.push(id)};vm.createContext(c);const run=s=>vm.runInContext(s,c);run(boot);
  assert.deepEqual(Object.keys(requests),['yarn','vase','overfeed','fur-rub','chair','butterfly','slippers','sad-bowl']);assert.equal(run('chefAuthoredLoadState.yarn'),'loading');assert.equal(run('chefAuthoredLoadState.vase'),'loading');
  requests.yarn.resolve({timeline:{duration:11000}});requests.vase.reject(Error('synthetic unavailable'));requests.chair.resolve({timeline:{duration:12000}});await Promise.resolve();await Promise.resolve();await Promise.resolve();
  assert.equal(run('chefAuthoredLoadState.yarn'),'ready');assert.equal(run('chefAuthoredAssets.yarn.timeline.duration'),11000);assert.equal(run('chefAuthoredLoadState.vase'),'failed');assert.equal(run('chefAuthoredAssets.vase'),undefined);assert.equal(run('chefAuthoredLoadState.chair'),'ready');assert.equal(run('chefAuthoredAssets.chair.timeline.duration'),12000);assert.deepEqual(notifications.slice().sort(),['chair','vase','yarn']);
 }
 const missing={visualReview:true,window:{},refreshChefAuthoredReviewStatus(){}};vm.createContext(missing);vm.runInContext(boot,missing);assert.equal(vm.runInContext('chefAuthoredLoadState.overfeed',missing),'failed');
 console.log('PASS Authored preload actual bootstrap: loading → ready/failed, ordinary and review preload, missing module failed.');
})().catch(err=>{console.error(err);process.exitCode=1});
