const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const game=fs.readFileSync('game.js','utf8');
function harness({sfx=true,ready=true}={}){
 let now=0,seq=0,paused=false,major='chef-antic',frames=[],ducks=0,players=[],raf=new Map(),timers=new Map();
 const activeSounds=new Set(),els=new Map(),get=id=>{if(!els.has(id))els.set(id,{textContent:'',disabled:true,classList:{remove(){}}});return els.get(id)};
 const c={Math,performance:{now:()=>now},state:{sfx,care:{rest:0,mood:0,total:0},food:50,total:100},gameIsPaused:()=>paused,visualReview:true,window:null,chefTailV05:null,
  chefAnticRunning:true,chefAnticRaf:0,chefAnticFrameTimer:null,activeSounds,$:get,L:(ru,en)=>ru,EventDirector:{end(){major=null}},
  ensureMusic(){},duckMusic(){ducks++},pauseZoomiesAudio(){},
  setTimeout(fn,delay){timers.set(++seq,{fn,at:now+delay});return seq},clearTimeout:id=>timers.delete(id),
  requestAnimationFrame:fn=>{raf.set(++seq,fn);return seq},cancelAnimationFrame:id=>raf.delete(id),
  drawChefAnticFrame(frame,{id,index,progress,blend}){frames.push({frame,index,progress,blend,now});return true},
  hideChefAnticSequence(){raf.clear()},save(){},render(){},scheduleRoomEvent(){},scheduleChefAntic(){},completeCareSceneWish(){return false},trackEvent(){},showCatThought(){}};
 const soundBank={};for(const name of ['cat-purr-15','feed','cat-happy-2']){
  const source={url:name+'.mp3',readyState:ready?4:0,cloneNode(){return {url:source.url,paused:true,currentTime:0,addEventListener(){},pause(){this.paused=true;this.stopped=now},play(){this.paused=false;this.started=now;this.pose=frames.at(-1);players.push(this);return Promise.resolve()}}}};
  soundBank[name]=source;
 }
 c.soundBank=soundBank;c.window=c;vm.createContext(c);vm.runInContext(game.match(/function chooseThoughtSide[^\n]+/)[0],c);const run=s=>vm.runInContext(s,c);
 for(const [a,b] of [['function playSound(','let lastFeedSound'],['function stopEffects(){','function stopAllSounds(){'],['const chefAntics={','function chefAnticMotion('],['const chefSceneCueSheet=','function playChefTailV05('],['function startChefCareCue(','function chefAuthoredReviewStatus(']])run(game.slice(game.indexOf(a),game.indexOf(b)));
 const step=(ms=20)=>{now+=ms;for(const [id,t] of [...timers])if(t.at<=now&&timers.delete(id))t.fn();for(const [id,f] of [...raf])if(raf.delete(id))f(now);assert(activeSounds.size<=1)};
 return {c,run,step,frames,players,activeSounds,soundBank,ducks:()=>ducks,major:()=>major,pause:v=>paused=v,start:id=>run(`playChefAnticFrames('${id}',chefAntics['${id}'])`),finish(){for(let i=0;i<350&&c.chefAnticRunning;i++)step();assert.equal(c.chefAnticRunning,false);assert.equal(activeSounds.size,0);assert.equal(major,null);assert.equal(get('feed').disabled,false)}};
}
for(const id of ['sleep','groom']){
 const h=harness();h.start(id);h.finish();assert.equal(h.ducks(),0,'quiet sounds must not duck music');assert.equal(h.c.state.food,50);assert.equal(h.c.state.total,100);
 if(id==='sleep'){
  assert.equal(h.players.length,1);const p=h.players[0];assert.equal(p.url,'cat-purr-15.mp3');assert.equal(p.volume,.22);assert.equal(p.pose.index,0);assert(p.stopped>p.started+4700);
  assert.equal(h.c.state.care.rest,30);
 }else{
  assert.deepEqual(h.players.map(p=>p.pose.index),[1,3,6]);for(const p of h.players){assert.equal(p.url,'feed.mp3');assert.equal(p.volume,.15);assert.equal(p.pose.frame,'groom_lick_leg');assert.equal(p.pose.blend,1);const end=h.frames.find(f=>f.index===p.pose.index&&f.progress===1);assert.equal(p.stopped,end.now)}
  assert.equal(h.c.state.care.mood,4);
 }
}
for(const id of ['sleep','groom'])for(const cause of ['pause','mute','cancel','missing']){
 const h=harness({ready:cause!=='missing'});h.start(id);for(let n=0;n<80&&!h.players.length;n++)h.step();
 if(cause==='missing'){h.finish();assert.equal(h.players.length,0);continue}
 assert.equal(h.players.length,1);const cue=h.players[0];
 if(cause==='pause'){h.pause(true);h.step();h.pause(false);h.step()}
 if(cause==='mute'){h.c.state.sfx=false;h.run('stopEffects()');h.step();h.c.state.sfx=true;h.step()}
 if(cause==='cancel'){h.run(`finishChefAntic('${id}',true)`);assert.equal(h.c.chefAnticRunning,false);h.step()}
 assert(cue.paused);assert.equal(h.activeSounds.size,0);assert.equal(h.players.length,1,'never replay interrupted lick/purr');
 if(cause!=='cancel')h.finish();
 assert.equal(h.players.length,cause==='cancel'||id==='sleep'?1:3);
}
// SFX disabled at the outset and enabled mid-sleep: no stale purr restart.
{const h=harness({sfx:false});h.start('sleep');for(let i=0;i<25;i++)h.step();h.c.state.sfx=true;h.finish();assert.equal(h.players.length,0)}
console.log('PASS Sleep/groom actual frame player: one quiet purr, three quiet lick-only cues, no duck, exact cut, pause/mute/cancel/missing suppression and care rewards unchanged.');
