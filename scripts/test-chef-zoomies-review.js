const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const code=fs.readFileSync('game.js','utf8');
function harness({review=true,test=true,ready=true}={}){
 let now=1000000,paused=false,menu=false,frames=0;
 const nodes=new Map(),callbacks=new Map(),el=id=>{
   if(!nodes.has(id)){const c=new Set();nodes.set(id,{dataset:{},style:{},hidden:true,disabled:false,textContent:'',value:'eight',classList:{add:x=>c.add(x),remove:x=>c.delete(x),contains:x=>c.has(x)},addEventListener:(event,fn)=>callbacks.set(id+event,fn)})}
   return nodes.get(id)
 };
 const c={Math,Date:{now:()=>now},document:{documentElement:el('html'),querySelector:s=>s==='.game'?el('game'):menu?el('shop'):null},$:el,
   gameIsPaused:()=>paused,visualReview:review,testMode:test,adRequestPending:false,state:{zoomiesActiveMs:0,treatUntil:{},food:50,total:100},
   Image:class{constructor(){this.complete=ready;this.naturalWidth=ready?256:0}},zoomiesAudioTracks:[{},{}],zoomiesAudio:null,
   cancelRoomEvent(){},resumeRoomEvent(){},pauseZoomiesAudio(){},syncZoomiesAudio(){},duckMusic(){},rampMusic(){},clearTimeout(){},delayedThoughtTimer:0,thoughtBatchTimer:0,thoughtTimer:0,thoughtBatch:{count:0,refused:false},chefPortraitRaf:0,showCatThought(){},save(){},L:(ru,en)=>ru,requestAnimationFrame:()=>1};
 vm.createContext(c);const run=s=>vm.runInContext(s,c);
 run(code.slice(code.indexOf('const EVENT_DIRECTOR_CONFIG='),code.indexOf('\nlet chefAnticRunning')));
 run(code.match(/const CHEF_ANTIC_DRAW_SCALE=[^;]+;/)[0]);
 run(code.slice(code.indexOf('function beginChefPortraitChange('),code.indexOf('function paintChefStillPortrait(')));
 run(code.slice(code.indexOf('let zoomiesRunning='),code.indexOf('\nfunction updateMobileControls(')));
 return {c,el,run,click:()=>callbacks.get('testZoomiesclick')(),pause:v=>paused=v,menu:v=>menu=v,advance:n=>{now+=n;run(`tickZoomies(${now})`)},complete(){for(let i=0;i<34;i++)this.advance(250)}};
}
for(const previous of ['chef-antic','zoomies']){
 const h=harness();h.run(`EventDirector.begin('${previous}');EventDirector.end('${previous}')`);
 assert.equal(h.run("EventDirector.canStartMajor('zoomies')"),false);
 assert.equal(h.run("startZoomies('eight')"),false,'normal gameplay cannot skip cooldown even on a review page');
 h.click();assert.equal(h.run('zoomiesRunning'),true);assert.equal(h.el('feed').disabled,true);assert.equal(h.run('EventDirector.major'),'zoomies');
 assert.equal(h.run('zoomiesPath.kind'),'eight');assert.equal(h.run("startZoomies('walls',{manualReview:true})"),false,'no concurrent duplicate');
 h.advance(250);h.advance(250);h.advance(250);h.advance(250);h.advance(250);h.advance(250);h.advance(250);h.advance(250);
 assert.match(h.el('zoomiesCat').style.transform,/scale\(0\.9\)/,'original eight-route actor scale');
 const beforePause=h.run('zoomiesElapsed');h.pause(true);h.advance(1000);assert.equal(h.run('zoomiesElapsed'),beforePause);h.pause(false);h.complete();
 assert.equal(h.run('zoomiesRunning'),false);assert.equal(h.el('feed').disabled,false);assert.equal(h.run('EventDirector.major'),null);assert.equal(h.run("EventDirector.canStartMajor('chef-antic')"),false);assert.equal(h.run("EventDirector.canStartMajor('chef-antic',{manualReview:true})"),true);
 h.click();assert.equal(h.run('zoomiesRunning'),true,'immediately replay review');h.complete();assert.equal(h.run('zoomiesRunning'),false);assert.equal(h.c.state.food,50);assert.equal(h.c.state.total,100);
}
for(const blocked of ['scene','menu','pause','ad','assets','not-test','normal-cooldown']){
 const h=harness({review:blocked!=='normal-cooldown',test:blocked!=='not-test',ready:blocked!=='assets'});
 if(blocked==='scene')h.run("EventDirector.begin('chef-antic')");
 if(blocked==='menu')h.menu(true);
 if(blocked==='pause')h.pause(true);
 if(blocked==='ad')h.c.adRequestPending=true;
 if(blocked==='normal-cooldown')h.run("EventDirector.begin('zoomies');EventDirector.end('zoomies')");
 h.click();assert.equal(h.run('zoomiesRunning'),false,blocked);assert.equal(h.el('feed').disabled,false,blocked);
 assert.equal(h.run('EventDirector.major'),blocked==='scene'?'chef-antic':null);
}
console.log('PASS Zoomies real test-button handler: explicit review bypass only, actual scene lock, pause/menu/ad/frame guards, finish and immediate replay; normal cooldown unchanged.');
