// Actual game.js room-event entry point, click handler, director and pause/resume
// functions. Deterministic clock/DOM/audio stubs; no real soundtrack is played.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const code=fs.readFileSync(require('node:path').join(__dirname,'..','game.js'),'utf8');
function harness({language='ru',random=.05}={}){
 let now=1000000,serial=0,hidden=false,menu=false,saves=0,renders=0;
 const timers=new Map(),frames=new Map(),nodes=new Map(),sounds=[],thoughts=[],handlers=new Map();
 const makeEl=()=>{const cls=new Set(),styles=new Map(),attributes=new Map();return{dataset:{},children:[],textContent:'',className:'',tabIndex:0,classList:{add:(...n)=>n.forEach(x=>cls.add(x)),remove:(...n)=>n.forEach(x=>cls.delete(x)),contains:x=>cls.has(x)},style:{setProperty:(k,v)=>styles.set(k,v),removeProperty:k=>styles.delete(k),getPropertyValue:k=>styles.get(k)},setAttribute:(k,v)=>attributes.set(k,String(v)),getAttribute:k=>attributes.get(k),removeAttribute(k){attributes.delete(k);if(k.startsWith('data-'))delete this.dataset[k.slice(5)]},append(...children){this.children.push(...children)},replaceChildren(){this.children=[]},querySelector(k){return this.children.find(x=>k==='.'+x.className)||null},addEventListener(){},offsetWidth:86,getBoundingClientRect:()=>({left:100,top:100,width:86,height:86}),remove(){}}};
 const el=id=>{if(!nodes.has(id)){const e=makeEl();e.addEventListener=(type,fn)=>handlers.set(id+type,fn);nodes.set(id,e)}return nodes.get(id)};
 const math=Object.create(Math);math.random=()=>random;
 const c={Math:math,Date:{now:()=>now},document:{documentElement:el('html'),createElement:makeEl,querySelector:s=>s==='.game'?el('game'):menu?el('shop'):null},$:el,L:(ru,en)=>c.gameLanguage==='en'?en:ru,gameLanguage:language,
   format:n=>String(n),state:{food:50,total:100},visualReview:false,adRequestPending:false,adPlaying:false,platformPaused:false,gameplayActive:true,gamePlatform:null,helperSpeech:null,deliverCareReturnNotice(){},
   setTimeout:(fn,delay)=>{const id=++serial;timers.set(id,{fn,at:now+delay});return id},clearTimeout:id=>timers.delete(id),requestAnimationFrame:fn=>{const id=++serial;frames.set(id,fn);return id},cancelAnimationFrame:id=>frames.delete(id),
   gameIsPaused:()=>hidden||c.platformPaused||c.adPlaying,syncPausedTimers(){},stopAllSounds(){},ensureMusic(){},perClick:()=>4,playSound:(...a)=>sounds.push(a),showCatThought:(...a)=>thoughts.push(a),save:()=>saves++,render:()=>renders++};
 vm.createContext(c);const run=source=>vm.runInContext(source,c);
 run(code.slice(code.indexOf('const EVENT_DIRECTOR_CONFIG='),code.indexOf('\nlet chefAnticRunning')));
 run(code.slice(code.indexOf('function startGameplay(){'),code.indexOf('function announceGameReady(){')));
 run(code.slice(code.indexOf('function handlePlatformPause(){'),code.indexOf('function normalizeCloudState(){')));
 // Use the real V26 satiety rearm helper along with the actual event handler.
 run(code.slice(code.indexOf('const SATIETY_REARM_AT='),code.indexOf('function satietyAwardCard(')));
 const startRoomBlock=code.indexOf('const ROOM_EVENT_LIFETIME=');
 run(code.slice(startRoomBlock,code.indexOf('\n',code.indexOf('function resumeGameAfterAd(){',startRoomBlock))));
 // The production click target, not a pure model method.
 const click=()=>handlers.get('roomEventclick')();
 const advance=ms=>{const end=now+ms;while(true){const next=[...timers.entries()].sort((a,b)=>a[1].at-b[1].at)[0];if(!next||next[1].at>end)break;now=next[1].at;timers.delete(next[0]);next[1].fn();}now=end};
 const step=()=>{const q=[...frames];frames.clear();for(const [,fn] of q)fn(now)};
 return {c,run,click,advance,step,el,timers,frames,sounds,thoughts,saveCount:()=>saves,renderCount:()=>renders,show:()=>el('roomEvent').classList.contains('show'),progress:()=>el('roomEvent').querySelector('.room-event-progress')?.textContent,active:()=>run('roomEventActive'),start:id=>run(`startRoomEvent(roomEvents.find(e=>e.id===${JSON.stringify(id)}))`),menu:v=>menu=v,hide:v=>hidden=v,position:()=>[el('roomEvent').style.getPropertyValue('--event-x'),el('roomEvent').style.getPropertyValue('--event-y')]};
}
{
 const h=harness();assert.equal(h.run('pickRoomEvent(0).id'),'yarn');assert.equal(h.run('pickRoomEvent(.30).id'),'mouse');assert.equal(h.run('pickRoomEvent(.49).id'),'slipper');assert.equal(h.run('pickRoomEvent(.60).id'),'feather');assert.equal(h.run('pickRoomEvent(.95).id'),'fish');
 assert.equal(h.run("roomEvents.find(e=>e.id==='slipper').weight<roomEvents.find(e=>e.id==='yarn').weight"),true);
 h.run('scheduleRoomEvent(true)');h.advance(4999);assert.equal(h.show(),false);h.advance(1);assert.equal(h.active().event.id,'yarn');assert.equal(h.progress(),'0/3');assert.equal(h.el('roomEvent').querySelector('.room-event-prompt').textContent,'Поймай трижды');assert.equal(h.el('roomEvent').getAttribute('aria-label'),'Клубок · 0/3');
 const pos=h.position(),old=h.active(),oldExpire=h.timers.get(old.expiry).fn,oldGuard=h.frames.get(old.guard);
 h.click();assert.equal(h.progress(),'1/3');assert.notDeepEqual(h.position(),pos);assert.equal(h.c.state.food,50);assert.equal(h.c.state.roomEventCompleted,undefined);assert.equal(h.saveCount(),0);
 h.click();assert.equal(h.progress(),'1/3','rapid duplicate tap not counted while rolling');h.advance(240);h.click();assert.equal(h.progress(),'2/3');assert.equal(h.c.state.food,50);assert.equal(h.c.state.roomEventCompleted,undefined);
 h.advance(240);h.click();assert.equal(h.show(),false);assert.equal(h.c.state.food,98);assert.equal(h.c.state.total,148);assert.equal(h.c.state.roomEventCompleted.yarn,true);assert.equal(h.saveCount(),1);assert.equal(h.renderCount(),1);assert.equal(h.thoughts.length,1);h.click();assert.equal(h.c.state.food,98,'one old reward only');assert.equal(h.timers.size,2);assert.equal(h.el('floaters').children[0].textContent,'+48 🐟');assert.equal(h.frames.size,0);
 assert.equal(h.start('mouse'),true);oldExpire();oldGuard();assert.equal(h.active().event.id,'mouse','stale expiry/RAF cannot remove later toy');assert.equal(h.show(),true);
}
{
 const h=harness();h.start('yarn');h.click();h.advance(9000);assert.equal(h.show(),false);assert.equal(h.c.state.food,50);assert.equal(h.c.state.roomEventCompleted,undefined);assert.equal(h.frames.size,0);assert.equal(h.timers.size,1);
}
{
 const h=harness();h.start('yarn');h.click();h.run("EventDirector.begin('level')");assert.equal(h.show(),false);assert.equal(h.timers.size,0);assert.equal(h.frames.size,0);h.click();assert.equal(h.c.state.food,50);assert.equal(h.c.state.roomEventCompleted,undefined);assert.equal(h.start('mouse'),false);h.run("EventDirector.end('level')");assert.equal(h.timers.size,1);
 h.start('mouse');h.run('handlePlatformPause()');assert.equal(h.show(),false);assert.equal(h.timers.size,0);assert.equal(h.frames.size,0);h.advance(20000);assert.equal(h.c.state.food,50);h.run('handlePlatformResume()');assert.equal(h.timers.size,1);
 h.start('yarn');h.click();h.run('pauseGameForAd()');assert.equal(h.show(),false);assert.equal(h.timers.size,0);assert.equal(h.frames.size,0);h.run('resumeGameAfterAd()');assert.equal(h.timers.size,1);assert.equal(h.c.state.food,50);
 h.start('feather');h.menu(true);h.step();assert.equal(h.show(),false);assert.equal(h.c.state.food,50);h.menu(false);
 h.start('fish');h.hide(true);h.run('stopGameplay()');assert.equal(h.show(),false);assert.equal(h.timers.size,0);h.hide(false);h.run('startGameplay()');assert.equal(h.timers.size,1);
}
{
 const h=harness({language:'en'});h.start('mouse');const p0=h.position();h.advance(1400);const p1=h.position();h.advance(1400);const p2=h.position();assert.notDeepEqual(p0,p1);assert.notDeepEqual(p1,p2);assert.notDeepEqual(p0,p2);h.click();assert.equal(h.c.state.food,98);assert.equal(h.el('phrase').textContent,'The mouse made a voluntary contribution and vanished.');assert.equal(h.c.state.roomEventCompleted,undefined);assert.equal(h.timers.size,2);
 for(const [id,phrase] of [['slipper','I am off to find your slippers. Inspiration has struck.'],['feather','Feather captured. Chef insists it was a hunt.'],['fish','The fish reported for duty on its own.']]){const before=h.c.state.food;h.start(id);assert.equal(h.progress(),undefined);if(id==='feather')assert.equal(h.el('roomEvent').classList.contains('room-event-feather'),true);h.click();assert.equal(h.c.state.food,before+48);assert.equal(h.el('phrase').textContent,phrase);assert.equal(h.show(),false);h.click();assert.equal(h.c.state.food,before+48)}
}
{
 const h=harness();h.c.state.roomEventCompleted='bad legacy value';for(let i=0;i<2;i++){h.start('yarn');h.click();h.advance(240);h.click();h.advance(240);h.click()};assert.equal(h.c.state.roomEventCompleted.yarn,true);assert.equal(h.c.state.food,50+2*48);assert.equal(h.saveCount(),2);
}
// One claimed slipper grants the original reward before starting the scene.
{
 const h=harness();let starts=0;h.c.runChefAntic=id=>{assert.equal(id,'slippers');starts++;return true};
 h.start('slipper');h.click();assert.equal(h.c.state.food,98);assert.equal(h.c.state.total,148);assert.equal(starts,1);assert.equal(h.saveCount(),1);assert.equal(h.thoughts.length,0);assert.equal(h.timers.size,1,'only the reward float timer remains; scene owns next room schedule');
 h.click();assert.equal(h.c.state.food,98);assert.equal(starts,1);
}
{
 const h=harness();h.c.runChefAntic=()=>false;h.start('slipper');h.click();assert.equal(h.c.state.food,98);assert.equal(h.thoughts.length,1);assert.equal(h.timers.size,2,'fallback restores usual schedule and reward float');
}
// V24: exact mood delta at the same completed claim, no extra mood from partial/cancelled events.
{
 const h=harness();h.c.state.care={mood:40,hunger:61,rest:75};
 h.start('yarn');h.click();assert.equal(h.c.state.care.mood,40);assert.equal(h.c.state.care.hunger,61);h.click();h.advance(240);h.click();assert.equal(h.c.state.care.mood,40);assert.equal(h.c.state.care.hunger,61);
 h.advance(240);h.click();assert.equal(h.c.state.care.mood,42);assert.equal(h.c.state.care.hunger,59);assert.equal(h.c.state.food,98);assert.equal(h.saveCount(),1);
 assert.equal(h.el('floaters').children[0].children[0].textContent,'Настроение +2');assert.equal(h.el('floaters').children[0].children[1].textContent,'Сытость −2');h.click();assert.equal(h.c.state.care.mood,42);assert.equal(h.c.state.care.hunger,59);
 for(const id of ['mouse','fish','slipper']){let old=h.c.state.care.mood,before=h.c.state.food,satiety=h.c.state.care.hunger;h.start(id);h.click();assert.equal(h.c.state.care.mood,old+2);assert.equal(h.c.state.food,before+48);assert.equal(h.c.state.care.hunger,satiety-2);h.click();assert.equal(h.c.state.care.mood,old+2);assert.equal(h.c.state.care.hunger,satiety-2)}
 h.start('feather');h.click();assert.equal(h.c.state.care.mood,48);assert.equal(h.c.state.food,50+5*48);assert.equal(h.el('floaters').children.at(-1).children.length,1);assert.equal(h.el('floaters').children.at(-1).children[0].textContent,'Сытость −2');
 assert.equal(h.c.state.care.hunger,51);assert.equal(h.c.state.care.rest,75);
}
{
 const h=harness({language:'en'});h.c.state.care={mood:99};h.start('fish');h.click();assert.equal(h.c.state.care.mood,100);assert.equal(h.el('floaters').children.at(-1).children[0].textContent,'Mood +1');
 h.start('mouse');h.click();assert.equal(h.c.state.care.mood,100);assert.equal(h.el('floaters').children.at(-1).children.length,0);
 h.c.state.care.mood=98.4;h.start('fish');h.click();assert.equal(h.c.state.care.mood,100);assert.equal(h.el('floaters').children.at(-1).children[0].textContent,'Mood +2');
}
{
 const h=harness();h.c.state.care={mood:50,hunger:60};h.start('yarn');h.click();h.advance(9000);assert.equal(h.c.state.care.mood,50);assert.equal(h.c.state.care.hunger,60);
 h.start('yarn');h.click();h.run('pauseGameForAd()');h.click();h.run('resumeGameAfterAd()');assert.equal(h.c.state.care.mood,50);
 h.start('fish');h.run("EventDirector.begin('level')");h.click();h.run("EventDirector.end('level')");assert.equal(h.c.state.care.mood,50);
 h.start('mouse');h.menu(true);h.step();h.click();h.menu(false);assert.equal(h.c.state.care.mood,50);assert.equal(h.c.state.care.hunger,60);assert.equal(h.c.state.food,50);
 let starts=0;h.c.runChefAntic=()=>{starts++;return true};h.start('slipper');h.click();assert.equal(h.c.state.care.mood,52);assert.equal(h.c.state.care.hunger,58);h.click();assert.equal(h.c.state.care.mood,52);assert.equal(h.c.state.care.hunger,58);assert.equal(starts,1);assert.equal(h.c.state.food,98);
}
// Displayed fullness can be 99 at raw 99.6 until an actual first full meal.
{const h=harness();h.c.state.care={mood:50,hunger:99.6};h.start('fish');h.click();assert.equal(h.c.state.care.hunger,97.6);assert.equal(h.el('floaters').children.at(-1).children[1].textContent,'Сытость −1')}
// Actual visible cost near floor, legacy invalid stats, and V26 rearm without
// a free new satiety achievement or any change to the original fish reward.
{
 const h=harness({language:'en'});h.c.state.care={mood:100,hunger:18.8,rest:75};h.start('mouse');h.click();
 assert.equal(h.c.state.care.hunger,18);assert.equal(h.el('floaters').children.at(-1).children[0].textContent,'Fullness −1');
 h.start('fish');h.click();assert.equal(h.c.state.care.hunger,18);assert.equal(h.el('floaters').children.at(-1).children.length,0);
 h.c.state.care.hunger=17;h.start('feather');h.click();assert.equal(h.c.state.care.hunger,17);
 h.c.state.care.hunger=NaN;h.start('mouse');h.click();assert(Number.isNaN(h.c.state.care.hunger));assert.equal(h.c.state.care.rest,75);
}
{
 const h=harness();h.c.state.care={mood:50,hunger:87,rest:50,satietyAward:{level:1,armed:false,lastComment:0,migrationChecked:true}};
 h.start('feather');h.click();assert.equal(h.c.state.care.hunger,85);assert.equal(h.c.state.care.satietyAward.armed,true);assert.equal(h.c.state.care.satietyAward.level,1);
 assert.equal(h.c.state.care.mood,50);assert.equal(h.c.state.food,98);assert.equal(h.c.state.total,148);assert.equal(h.saveCount(),1);
 h.c.state.care.hunger=100;h.c.state.care.satietyAward.armed=false;h.start('mouse');h.click();assert.equal(h.c.state.care.hunger,98);assert.equal(h.c.state.care.satietyAward.armed,false);
}
const css=fs.readFileSync(require('node:path').join(__dirname,'..','style.css'),'utf8');assert(css.includes('roomFeatherDrift'));assert(css.includes('room-event-progress'));assert(css.includes('prefers-reduced-motion:reduce'));
console.log('PASS actual room events: initial cadence, weighted selection, 3-tap yarn and single reward/fact, mouse moves through three positions, one-tap fish/slipper/feather, EN copy, timeout and stale callback isolation, menu/major/pause/ad cancellation and resume; V24 completed-event mood, cap, RU/EN floater, no duplicate or cancelled gains; V27 active toy satiety cost once, no incomplete cost, floor, visible RU/EN loss and fullness achievement rearm.');
