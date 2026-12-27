const assert=require('node:assert/strict'),createGame=require('./smoke-localization'),A=require('../chef-authored-scenes.js');
function setup({test=true,level=9,grandma=1,scene='fur-rub',language='ru'}={}){
 const now=Date.now(),seed={saveVersion:10,economyVersion:1,food:100,total:100,counts:{grandma},offlineReserve:0,lastSeen:now,last:now,care:{hunger:40,mood:40,rest:80,last:now,nextRequest:now+3600000,request:null,bonusUntil:0,sceneWish:{id:'unique-wish',scene,createdAt:now}}};
 const h=createGame(language,{test,save:seed,authored:{...A,load:()=>new Promise(()=>{})}});
 h.get('chefWishReward').querySelector=selector=>h.get('careWishReward:'+selector);
 h.run('finishEconomyLoading()');h.run(`state.total=levels[${level-1}].at;brandIntroFinished=true;gameplayActive=true`);
 h.context.document.querySelector=selector=>selector.startsWith('.care-card')?h.get(selector):selector==='.game'?h.get('game'):
 selector.includes('.reward-confirm.show')&&h.get('rewardConfirm').classList.contains('show')?h.get('rewardConfirm'):
 selector.includes('.shop.open')&&!selector.includes(':not(#care)')&&h.get('care').classList.contains('open')?h.get('care'):null;
 let stamp=0,seq=0,raf=new Map();h.context.performance.now=()=>stamp;h.context.requestAnimationFrame=f=>{raf.set(++seq,f);return seq};h.context.cancelAnimationFrame=id=>raf.delete(id);h.context.showCatThought=()=>{};
 h.context.CareAssets=Object.fromEntries(A.ids.map(id=>{const m=require(`../assets/images/antics/${id}-v01/atlas.json`);return[id,{timeline:A.createTimeline(id,m),atlas:{naturalWidth:m.size.w,naturalHeight:m.size.h},portrait:{src:'portrait.webp'}}]}));
 h.run('Object.assign(chefAuthoredAssets,CareAssets);sceneWishView=true;EventDirector.nextMajorAllowedAt=0');
 const step=(ms=1000/24)=>{stamp+=ms;for(const [id,f] of [...raf])if(raf.delete(id))f(stamp)};
 const finish=()=>{for(let i=0;i<320&&h.run('chefAnticRunning');i++)step();assert.equal(h.run('chefAnticRunning'),false)};
 const click=()=>{h.get('care').classList.add('open');h.run('renderChefWish(true)');h.get('wishFood').click()};
 return {...h,step,finish,click};
}
function assertEmptyCare(h,language='ru'){
 assert.equal(h.get('chefWishTitle').textContent,language==='ru'?'🐾 Желание заботы':'🐾 Care Wish');
 assert.equal(h.get('chefWishName').textContent,language==='ru'?'Сейчас желаний заботы нет.':'No care wishes right now.');
 assert.equal(h.get('chefWishProgress').textContent,'');assert.equal(h.get('chefWishProgress').hidden,true);assert.equal(h.get('chefWishProgress').classList.contains('completed'),false);
 assert.equal(h.get('chefWishReward').hidden,true);assert.equal(h.get('careWishReward:b').textContent,'');assert.equal(h.get('wishFood').hidden,true);assert.equal(h.get('wishFood').disabled,true);
 assert.equal(h.get('wishMockAd').hidden,true);assert.equal(h.get('wishTab').hidden,false);assert.equal(h.get('chefWishImage').src,'assets/images/ui/care/chef-monocle.png');
}
for(const scene of ['fur-rub','butterfly','yarn','overfeed']){
 const h=setup({scene}),key=scene==='overfeed'?'hunger':'mood',before=h.run('state.care.'+key),beforeHunger=h.run('state.care.hunger'),food=h.run('state.food'),total=h.run('state.total');
 assert(h.run(`careSceneUnlocked('${scene}')`));
 // Existing food wish is still shown when switching tabs.
 h.get('care').classList.add('open');h.run('renderChefWish(true)');assert.equal(h.get('chefWishTitle').textContent,'🐾 Желание заботы');
 h.get('wishTab').click();assert.equal(h.get('chefWishTitle').textContent,'🐾 Желание Шефа');h.get('wishTab').click();
 h.click();assert.equal(h.run('chefAnticRunning'),true);assert.equal(h.run('state.care.'+key),before);h.step(0);assert.equal(h.run('lastChefAnticId'),scene);
 h.finish();assert(Math.abs(h.run('state.care.'+key)-(before+12))<.01);assert.equal(h.run('state.care.sceneWish'),null);assert.equal(h.run('state.care.lastSceneWish.gain'),12);assert.equal(h.run('state.food'),food);assert.equal(h.run('state.total'),total);assert.equal(h.get('feed').disabled,false);
 assertEmptyCare(h);const expectedHunger=scene==='overfeed'?beforeHunger+12:['butterfly','yarn'].includes(scene)?beforeHunger-3:beforeHunger;
 assert(Math.abs(h.run('state.care.hunger')-expectedHunger)<.01);assert.equal(h.run(`completeCareSceneWish('${scene}',false)`),false);
 h.run('EventDirector.nextMajorAllowedAt=0');assert(h.run(`runChefAntic('${scene}',{manualReview:true})`));h.finish();assert(Math.abs(h.run('state.care.'+key)-(before+12))<.01);assert(Math.abs(h.run('state.care.hunger')-expectedHunger)<.01,'direct preview cannot drain or reward care');
 const saved=JSON.parse(h.storage.get('absurd8-test-save'));assert.equal(saved.care.sceneWish,null);const again=createGame('ru',{save:saved});again.run('finishEconomyLoading()');assert.equal(again.run('state.care.sceneWish'),null);
}
{
 const h=setup({scene:'fur-rub'}),before=h.run('state.care.mood');
 // Random/manual review is not the wish action, thus no reward.
 h.run("runChefAntic('fur-rub',{manualReview:true})");h.finish();assert.equal(h.run('state.care.mood'),before);assert.equal(h.run('state.care.sceneWish.id'),'unique-wish');
 h.run('EventDirector.nextMajorAllowedAt=0');h.click();assert.equal(h.run('chefAnticRunning'),true);h.run("finishChefAntic('fur-rub',true,chefAuthoredAssets['fur-rub'])");assert.equal(h.run('state.care.mood'),before);assert.equal(h.run('state.care.sceneWish.id'),'unique-wish');
}
{
 const h=setup({scene:'yarn',level:1});h.run('renderChefWish()');assert.equal(h.get('wishFood').disabled,false);assert.equal(h.get('wishMockAd').hidden,false);assert.equal(h.run('startCareSceneWish()'),false);
 h.get('wishMockAd').click();assert.equal(h.run('state.care.sceneWish.mockLevelPass'),true);assert.equal(h.run("careSceneUnlocked('yarn',true)"),true);h.click();h.finish();assert.equal(h.run('state.care.lastSceneWish.scene'),'yarn');
 const ordinary=setup({test:false,scene:'yarn',level:1});ordinary.run('renderChefWish()');assert.equal(ordinary.get('wishMockAd').hidden,false);assert.equal(ordinary.get('wishMockAd').disabled,true);ordinary.get('wishMockAd').click();assert.equal(ordinary.run('state.care.sceneWish.mockLevelPass'),undefined);assert.equal(ordinary.run('startCareSceneWish()'),false);
}
{
 const h=setup({scene:'overfeed',grandma:0});h.run('renderChefWish()');assert.equal(h.get('wishFood').disabled,true);assert.equal(h.get('wishMockAd').hidden,true);assert.equal(h.run('startCareSceneWish()'),false);
 h.run('state.counts.grandma=1');h.click();assert.equal(h.run('chefAnticRunning'),true);h.finish();assert.equal(h.run('state.care.lastSceneWish.scene'),'overfeed');
}
// Reload an in-flight explicitly requested wish: the ephemeral token is not persisted.
{
 const h=setup({scene:'fur-rub'}),before=h.run('state.care.mood');h.click();assert.equal(h.run('chefAnticRunning'),true);h.run('save()');
 const saved=JSON.parse(h.storage.get('absurd8-test-save')),fresh=createGame('ru',{save:saved});fresh.run('finishEconomyLoading()');assert.equal(fresh.run('state.care.sceneWish.id'),'unique-wish');assert.equal(fresh.run("completeCareSceneWish('fur-rub',false)"),false);assert(Math.abs(fresh.run('state.care.mood')-before)<.01);
}
// New players can get an accessible wish after two minutes without needing low care or ads.
{
 const h=setup({level:1,grandma:0});h.run('state.care.sceneWish=null;state.care.mood=90;state.care.hunger=90;state.care.nextSceneWishAt=Date.now()+1000');
 assert.equal(h.run('offerCareSceneWish(Date.now())'),false);assert.equal(h.run('offerCareSceneWish(Date.now()+2000)'),true);assert.equal(h.run('state.care.sceneWish.scene'),'fur-rub');
}
// The production offer is real, while all SDK invocations in this test are deterministic stubs.
function early(scene='yarn'){
 const h=setup({test:false,scene,level:1,grandma:0});let callbacks,calls=0;
 h.context.fakeSdk={canRewarded:()=>true,showRewarded(c){callbacks=c;calls++}};
 h.run('gamePlatform=fakeSdk;lastAdWatch=0');
 h.get('care').classList.add('open');h.run('renderChefWish(true)');
 const offer=()=>h.get('wishMockAd').click(),confirm=()=>h.get('rewardConfirmWatch').click();
 return {...h,offer,confirm,callbacks:()=>callbacks,calls:()=>calls};
}
{
 const h=early();assert.equal(h.get('wishMockAd').disabled,false);h.offer();assert.equal(h.calls(),0);assert(h.get('rewardConfirm').classList.contains('show'));
 h.get('rewardConfirmCancel').click();assert.equal(h.calls(),0);assert.equal(h.run('state.care.sceneWish.earlyAccess'),undefined);
 h.offer();h.confirm();assert.equal(h.calls(),1);assert.equal(h.run('EventDirector.major'),'ad');assert.equal(h.get('care').classList.contains('open'),false);
 h.callbacks().onOpen();h.callbacks().onClose();h.callbacks().onRewarded();assert.equal(h.run('state.care.sceneWish.earlyAccess'),undefined);assert.equal(h.get('care').classList.contains('open'),true);assert.equal(h.run('EventDirector.major'),null);
 h.run('renderChefWish()');assert.equal(h.get('wishMockAd').disabled,true,'shared real-ad cooldown');
}
for(const outcome of ['error','cancel','reward','reward_then_error','stale']){
 const h=early(),mood=h.run('state.care.mood'),fish=h.run('state.food'),total=h.run('state.total');h.offer();h.confirm();const cb=h.callbacks();assert(cb);cb.onOpen();
 if(outcome==='cancel'){cb.onClose();cb.onRewarded()}
 if(outcome==='error'){cb.onError();cb.onRewarded()}
 if(outcome==='stale'){h.run("state.care.sceneWish={id:'replacement',scene:'yarn'}");cb.onRewarded();cb.onClose()}
 if(outcome==='reward'||outcome==='reward_then_error'){
  cb.onRewarded();const persisted=JSON.parse(h.storage.get('absurd8-save'));assert.equal(persisted.care.sceneWish.earlyAccess.id,'unique-wish','reward written on valid SDK callback, not on close');
  assert.equal(h.run('chefAnticRunning'),false);assert(Math.abs(h.run('state.care.mood')-mood)<.01);
  const once=h.run('state.care.sceneWish.earlyAccess.earnedAt');cb.onRewarded();assert.equal(h.run('state.care.sceneWish.earlyAccess.earnedAt'),once);
  outcome==='reward'?cb.onClose():cb.onError();cb.onRewarded();cb.onClose();
  assert.equal(h.run("careSceneUnlocked('yarn',true)"),true);assert.equal(h.run("careSceneUnlocked('butterfly',true)"),false);
  assert.equal(h.get('care').classList.contains('open'),true);h.run('renderChefWish()');assert.equal(h.get('wishMockAd').hidden,true);
  const reload=createGame('ru',{test:false,save:JSON.parse(h.storage.get('absurd8-save'))});reload.run('finishEconomyLoading()');assert.equal(reload.run("careSceneUnlocked('yarn',true)"),true);assert(Math.abs(reload.run('state.care.mood')-mood)<.01);
  h.click();assert.equal(h.run('chefAnticRunning'),true);assert(Math.abs(h.run('state.care.mood')-mood)<.01);h.finish();assert(Math.abs(h.run('state.care.mood')-mood-12)<.01);
  assert.equal(h.run('state.care.sceneWish'),null);assert.equal(h.run("careSceneUnlocked('yarn',true)"),false);assert.equal(h.run("completeCareSceneWish('yarn',false)"),false);
 }else{
  assert.equal(h.run('state.care.sceneWish.earlyAccess'),undefined);assert(Math.abs(h.run('state.care.mood')-mood)<.01);assert.equal(h.run("careSceneUnlocked('yarn',true)"),false);
 }
 assert.equal(h.run('state.food'),fish);assert.equal(h.run('state.total'),total);assert.equal(h.run('EventDirector.major'),null);
}
{
 const h=early('butterfly');h.offer();h.confirm();h.callbacks().onOpen();
 const reload=createGame('ru',{test:false,save:JSON.parse(h.storage.get('absurd8-save'))});reload.run('finishEconomyLoading()');assert.equal(reload.run("careSceneUnlocked('butterfly',true)"),false);
 h.callbacks().onClose();
}
{
 const h=early();h.get('wishFood').click();assert.equal(h.calls(),0);assert.equal(h.run('state.care.sceneWish.scene'),'fur-rub');h.click();h.finish();assert.equal(h.run('state.care.lastSceneWish.scene'),'fur-rub');
 // Normal generation includes locked toys after a free wish, with level route and opt-out intact.
 h.run("state.care.nextSceneWishAt=0;state.care.sceneWish=null;state.care.lastSceneWish={scene:'fur-rub'}");
 assert.equal(h.run('offerCareSceneWish(Date.now())'),true);assert.equal(h.run('state.care.sceneWish.scene'),'butterfly');assert.equal(h.run("careSceneUnlocked('butterfly',true)"),false);
 h.run('state.total=levels[3].at');assert.equal(h.run("careSceneUnlocked('butterfly',true)"),true);
}
{
 const h=early();h.run("delete chefAuthoredAssets.yarn;renderChefWish()");assert.equal(h.get('wishMockAd').disabled,true);h.offer();assert.equal(h.calls(),0);assert.equal(h.get('rewardConfirm').classList.contains('show'),false);
 const g=early('overfeed');assert.equal(g.get('wishMockAd').hidden,true);g.offer();assert.equal(g.calls(),0);
}
// Full care stats: existing wish stays playable, then clears the card like an empty food wish.
for(const [scene,key,language,activeCopy] of [
 ['overfeed','hunger','ru','Сытость уже 100%'],
 ['yarn','mood','ru','Настроение уже 100%'],
 ['overfeed','hunger','en','Fullness is already 100%'],
 ['fur-rub','mood','en','Mood is already 100%']]){
 const h=setup({scene,language});h.run(`state.care.${key}=100`);const beforeFood=h.run('state.food'),beforeTotal=h.run('state.total');
 h.run('renderChefWish(true)');assert.equal(h.get('careWishReward:b').textContent,activeCopy);assert.equal(h.get('wishFood').disabled,false);
 assert.equal(h.get('chefWishHint').textContent,language==='ru'?'Сценка для удовольствия. Ни рыбов, ни рекламы.':'Just for fun. No fish or ads required.');
 h.click();assert.equal(h.run('chefAnticRunning'),true);h.finish();
 assert.equal(h.run('state.care.'+key),100);assert.equal(h.run('state.care.lastSceneWish.gain'),0);assert.equal(h.run('state.care.sceneWish'),null);
 assertEmptyCare(h,language);assert.equal(h.run('state.food'),beforeFood);assert.equal(h.run('state.total'),beforeTotal);
 assert.equal(h.run(`completeCareSceneWish('${scene}',false)`),false);
 // History remains persisted, never repainted as a stale completed wish, including after reload.
 h.run(`state.care.${key}=92;renderChefWish(true)`);assertEmptyCare(h,language);
 const saved=JSON.parse(h.storage.get('absurd8-test-save'));assert.equal(saved.care.lastSceneWish.gain,0);
 const again=createGame(language,{save:saved});again.get('chefWishReward').querySelector=sel=>again.get('careWishReward:'+sel);again.run('finishEconomyLoading();renderChefWish(true)');assertEmptyCare(again,language);assert.equal(again.run('state.care.lastSceneWish.scene'),scene);
 again.get('wishTab').click();assert.equal(again.get('chefWishTitle').textContent,language==='ru'?'🐾 Желание Шефа':'🐾 Chef’s Wish');again.get('wishTab').click();assertEmptyCare(again,language);
}
{
 // A fractional or nearly full meter promises only the visible increase, preserving its true capped state.
 const h=setup({scene:'fur-rub'});h.run('state.care.mood=98.6;renderChefWish(true)');assert.equal(h.get('careWishReward:b').textContent,'Награда: настроение до +1');h.click();h.finish();assert.equal(h.run('state.care.mood'),100);assert.equal(h.run('state.care.lastSceneWish.gain'),1);assertEmptyCare(h);
 const full=setup({scene:'fur-rub'});full.run('state.care.mood=99.6;renderChefWish(true)');assert.equal(full.get('careWishReward:b').textContent,'Настроение уже 100%');full.click();full.finish();assert.equal(full.run('state.care.mood'),100);assert.equal(full.run('state.care.lastSceneWish.gain'),0);
}
{
 // The new satiety tier displays unearned 99.6% as 99: a real meal can earn visible +1.
 const h=setup({scene:'overfeed'});
 if(h.run("typeof displayCareValue")!=='function')h.context.displayCareValue=(key,value)=>key==='hunger'&&value>=99.5&&value<100?99:Math.round(value);
 h.run('state.care.hunger=99.6;state.care.satietyAward={level:0,armed:true,lastComment:-1};renderChefWish(true)');
 assert.equal(h.get('careWishReward:b').textContent,'Награда: сытость до +1');h.click();h.finish();assert.equal(h.run('state.care.hunger'),100);assert.equal(h.run('state.care.lastSceneWish.gain'),1);assertEmptyCare(h);assert.equal(h.run('state.care.satietyAward.level'),1);
}
{
 // Keep pending wishes unchanged; no new wish at a visually full stat if no useful alternative.
 const h=setup();h.run('state.care.hunger=100;state.care.mood=100;state.care.nextSceneWishAt=0');assert.equal(h.run('offerCareSceneWish()'),false);assert.equal(h.run('state.care.sceneWish.id'),'unique-wish');
 h.run('state.care.sceneWish=null');assert.equal(h.run('offerCareSceneWish()'),false);assert.equal(h.run('state.care.sceneWish'),null);
 h.run('state.care.hunger=90');assert.equal(h.run('offerCareSceneWish()'),true);assert.equal(h.run('state.care.sceneWish.scene'),'overfeed');
 h.run('state.care.sceneWish=null;state.care.hunger=100;state.care.mood=80');assert.equal(h.run('offerCareSceneWish()'),true);assert.notEqual(h.run('state.care.sceneWish.scene'),'overfeed');
 h.run('state.care.sceneWish=null;state.care.hunger=90;state.care.mood=100;state.counts.grandma=0');assert.equal(h.run('offerCareSceneWish()'),false);
 h.run('state.care.mood=99.6');assert.equal(h.run('offerCareSceneWish()'),false);
}
{
 // Already-active locked mood wish still retains a free option at full stats; prefer a useful available alternative.
 const h=setup({scene:'yarn',level:1,grandma:1});h.run('state.care.mood=100;state.care.hunger=80');assert(h.run('chooseFreeCareWish()'));assert.equal(h.run('state.care.sceneWish.scene'),'overfeed');
 const f=setup({scene:'yarn',level:1,grandma:0});f.run('state.care.mood=100;state.care.hunger=100');assert(f.run('chooseFreeCareWish()'));assert.equal(f.run('state.care.sceneWish.scene'),'fur-rub');
}
{
 // Satiety-tier integration hook sees only real hunger increases, not a full wish replay.
 const h=setup({scene:'overfeed'});let seen=[];h.context.recordSatietyFeeding=before=>seen.push([before,h.run('state.care.hunger')]);h.run('state.care.hunger=95');h.click();h.finish();assert.deepEqual(seen,[[95,100]]);
 const full=setup({scene:'overfeed'});full.context.recordSatietyFeeding=()=>{throw Error('no real feeding')};full.run('state.care.hunger=100');full.click();full.finish();
}
{
 // A user with no care history can always navigate from an active food wish to empty care and back.
 const h=setup({level:1});h.run('state.care.sceneWish=null;state.care.lastSceneWish=null;state.treatWish={index:8,until:Date.now()+60000};sceneWishView=false;renderChefWish(true)');
 assert.equal(h.get('wishTab').hidden,false);assert.equal(h.get('chefWishTitle').textContent,'🐾 Желание Шефа');assert.equal(h.get('chefWishReward').hidden,false);
 h.get('wishTab').click();assertEmptyCare(h);h.get('wishFood').click();assert.equal(h.get('foodShop').classList.contains('open'),false,'hidden care action cannot navigate to food');
 h.get('wishTab').click();assert.equal(h.get('chefWishTitle').textContent,'🐾 Желание Шефа');assert.equal(h.get('chefWishProgress').hidden,false);assert.equal(h.get('wishFood').disabled,false);assert.equal(h.get('chefWishReward').hidden,false);
 h.run('state.care.nextSceneWishAt=0;state.care.mood=60;state.care.hunger=100;offerCareSceneWish();renderChefWish(true)');assert.equal(h.run('sceneWishView'),true);assert.equal(h.get('chefWishName').textContent,'Шеф соскучился по нежности');assert.equal(h.get('chefWishProgress').hidden,false);assert.equal(h.get('chefWishReward').hidden,false);assert.equal(h.get('wishFood').hidden,false);
}
{
 // A genuine completed active play wish expends satiety, but unfinished scenes and review never do.
 const h=setup({scene:'yarn'});h.run('state.care.hunger=19;state.care.mood=40');h.click();assert.equal(h.run('state.care.hunger'),19);
 h.run("finishChefAntic('yarn',true,chefAuthoredAssets.yarn)");assert.equal(h.run('state.care.hunger'),19);assert.equal(h.run('state.care.mood'),40);
 h.run('EventDirector.nextMajorAllowedAt=0');h.click();h.finish();assert.equal(h.run('state.care.hunger'),18);assert.equal(h.run('state.care.mood'),52);assertEmptyCare(h);
 assert.equal(h.run("completeCareSceneWish('yarn',false)"),false);assert.equal(h.run('state.care.hunger'),18);
 const saved=JSON.parse(h.storage.get('absurd8-test-save'));assert.equal(saved.care.hunger,18);assert.equal(saved.care.lastSceneWish.scene,'yarn');
 const near=setup({scene:'butterfly'});near.run('state.care.hunger=87;state.care.satietyAward={level:1,armed:false,lastComment:0,migrationChecked:true}');near.click();near.finish();assert.equal(near.run('state.care.hunger'),84);assert.equal(near.run('state.care.satietyAward.armed'),true);
}
console.log('PASS V18 care wishes + rewarded early access: actual wish tab/action, four scenes, free level/Grandma gates, test-only mock, once after finish, random/cancel/reload without repeat, fish unchanged; V27 empty care UI and active-play hunger drain, retained history, no stale reward/progress, toggle and next wish, RU/EN.');
