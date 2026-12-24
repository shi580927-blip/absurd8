const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const game=fs.readFileSync('game.js','utf8'),Tail=require('../chef-tail-v05.js'),A=require('../chef-authored-scenes.js');
function harness(){
 const names=[],activeSounds=new Set(),soundBank=new Proxy({},{get:(target,key)=>target[key]??{readyState:4}});
 const c={Array,Math,activeSounds,soundBank,state:{sfx:true},gameIsPaused:()=>false,playSound(name,volume){const player={name,volume,paused:false,pause(){this.paused=true},currentTime:1};activeSounds.add(player);names.push(player);return player}};
 vm.createContext(c);vm.runInContext(game.match(/function chooseThoughtSide[^\n]+/)[0],c);const run=code=>vm.runInContext(code,c);run(game.slice(game.indexOf('const chefSceneCueSheet='),game.indexOf('function playChefTailV05(')));
 return {run,c,names,activeSounds,soundBank};
}
for(const id of ['tail','yarn','vase','chair','butterfly','overfeed','slippers','sad-bowl']){
 const h=harness(),manifest=id==='tail'?require('../assets/images/antics/tail-v05/KS-tail-animation-v05-atlas.json'):require(`../assets/images/antics/${id}-v01/atlas.json`);
 h.c.timeline=id==='tail'?Tail.createTimeline(manifest):A.createTimeline(id,manifest);const sheet=Array.from(h.run(`chefSceneCueSheet['${id}']`),e=>Array.from(e));
 for(const [tick,key] of sheet)assert.equal(h.c.timeline.sample(tick*1000/24).key,key,id);
 h.run(`var player=createChefSceneCuePlayer('${id}',timeline,false)`);
 for(let tick=0;tick<(id==='tail'?Tail.totalTicks:h.c.timeline.totalTicks);tick++){h.run(`player(${tick});player(${tick})`);assert(h.activeSounds.size<=1);const expected=sheet.filter(c=>c[0]<=tick).map(c=>c[2]);assert.deepEqual(h.names.map(n=>n.name),expected)}
 h.run('stopChefSceneCue()');assert.equal(h.activeSounds.size,0);assert(h.names.every(n=>n.paused));
 // Muted/missing/stale events get consumed, never replay on enable or delayed decode.
 const k=harness();k.c.timeline=h.c.timeline;k.run(`var player=createChefSceneCuePlayer('${id}',timeline,false)`);
 const first=sheet[0];k.soundBank[first[2]]={readyState:0};k.run(`player(${first[0]})`);k.soundBank[first[2]]={readyState:4};k.run(`player(${first[0]+1})`);assert.equal(k.names.length,0);
 k.c.state.sfx=false;k.run(`player(${sheet[1][0]})`);k.c.state.sfx=true;k.run(`player(${sheet[1][0]+1})`);assert.equal(k.names.length,0);
 if(sheet[2]){k.run(`player(${sheet[2][0]+5})`);assert.equal(k.names.length,0,'stale cue skipped');}
 k.run(`var reduced=createChefSceneCuePlayer('${id}',timeline,true);reduced(999)`);assert.equal(k.names.length,0);
}
console.log('PASS Authored scene SFX: all real manifest cue frames, one-shot, monophonic, mute/missing/late suppression, reduced motion and cleanup.');
