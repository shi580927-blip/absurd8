const assert=require('node:assert/strict'),createGame=require('./smoke-localization'),A=require('../chef-authored-scenes.js');
function setup({test=true,level=9,grandma=1,scene='fur-rub'}={}){
 const now=Date.now(),seed={saveVersion:10,economyVersion:1,food:100,total:100,counts:{grandma},offlineReserve:0,lastSeen:now,last:now,care:{hunger:40,mood:40,rest:80,last:now,nextRequest:now+3600000,request:null,bonusUntil:0,sceneWish:{id:'unique-wish',scene,createdAt:now}}};
 const h=createGame('ru',{test,save:seed,authored:{...A,load:()=>new Promise(()=>{})}});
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
for(const scene of ['fur-rub','butterfly','yarn','overfeed']){
 const h=setup({scene}),key=scene==='overfeed'?'hunger':'mood',before=h.run('state.care.'+key),food=h.run('state.food'),total=h.run('state.total');
 assert(h.run(`careSceneUnlocked('${scene}')`));
 // Existing food wish is still shown when switching tabs.
 h.get('care').classList.add('open');h.run('renderChefWish(true)');assert.equal(h.get('chefWishTitle').textContent,'🐾 Желание заботы');
 h.get('wishTab').click();assert.equal(h.get('chefWishTitle').textContent,'🐾 Желание Шефа');h.get('wishTab').click();
 h.click();assert.equal(h.run('chefAnticRunning'),true);assert.equal(h.run('state.care.'+key),before);h.step(0);assert.equal(h.run('lastChefAnticId'),scene);
 h.finish();assert(Math.abs(h.run('state.care.'+key)-(before+12))<.01);assert.equal(h.run('state.care.sceneWish'),null);assert.equal(h.run('state.care.lastSceneWish.gain'),12);assert.equal(h.run('state.food'),food);assert.equal(h.run('state.total'),total);assert.equal(h.get('feed').disabled,false);
 assert.equal(h.run(`completeCareSceneWish('${scene}',false)`),false);
 h.run('EventDirector.nextMajorAllowedAt=0');assert(h.run(`runChefAntic('${scene}',{manualReview:true})`));h.finish();assert(Math.abs(h.run('state.care.'+key)-(before+12))<.01);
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
 h.context.fakeSdk={adv:{showRewardedVideo({callbacks:c}){callbacks=c;calls++}}};
 h.run('ysdk=fakeSdk;lastAdWatch=0');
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
console.log('PASS V18 care wishes + rewarded early access: actual wish tab/action, four scenes, free level/Grandma gates, test-only mock, once after finish, random/cancel/reload without repeat, fish unchanged.');
