const assert=require('node:assert/strict'),createGame=require('./smoke-localization');
function setup(lang='ru'){
 const stamp=Date.now(),h=createGame(lang,{save:{saveVersion:10,economyVersion:1,food:10000,total:100,counts:{},earnedAchievements:['Первая лапа власти'],offlineReserve:0,lastSeen:stamp,last:stamp,care:{hunger:65,mood:78,rest:80,last:stamp,nextRequest:stamp+3600000,nextSceneWishAt:stamp+3600000,request:null,bonusUntil:0}}});
 let now=stamp;h.context.Date={now:()=>now};h.context.Math=Object.create(Math);h.context.Math.random=()=>.5;
 h.context.document.querySelector=s=>s==='.game'?h.get('game'):null;
 h.run('brandIntroFinished=true;gameplayActive=true;finishEconomyLoading()');
 h.get('chefWishReward').querySelector=s=>h.get('wishReward:'+s);
 return {...h,advance:n=>now+=n,buy:i=>{h.get('treats').closest=s=>s==='.treat-card'?{dataset:{treat:String(i)}}:null;h.get('treats').click()},wish:i=>h.run('state.treatWish={index:'+i+',until:Date.now()+120000};sceneWishView=false;renderChefWish()')};
}
for(const lang of ['ru','en']){
 const h=setup(lang);h.wish(4);let food=h.run('state.food'),total=h.run('state.total');assert.equal(h.run('isTreatUnlocked(4)'),false);
 // A locked click and mere unlock do not award any fish.
 h.buy(4);assert.equal(h.run('state.food'),food);h.run('state.adTreatUnlocks.push(4);updateTreatWish();renderChefWish()');
 assert.equal(h.run('state.food'),food);assert.equal(h.run('state.total'),total);assert.equal(h.run('state.treatWish.index'),4);
 assert.match(h.get('chefWishProgress').textContent,/0\/1/);
 const price=h.run('treatPrice(carpetFood[4])');h.buy(4);
 assert.equal(h.run('state.food'),food-price+5000);assert.equal(h.run('state.total'),total+5000);assert.equal(h.run('state.treatWish'),null);assert.equal(h.run('state.lastCompletedTreatWish.index'),4);
 assert.equal(h.get('chefWishReward').hidden,true);assert.match(h.get('chefWishName').textContent,lang==='ru'?/Сейчас желаний по еде нет/:/No food wishes right now/);
 const saved=JSON.parse(h.storage.get('absurd8-test-save'));assert(saved.lastCompletedTreatWish.rewarded);h.buy(4);assert.equal(h.run('state.total'),total+5000);
 const fresh=createGame(lang,{save:saved});fresh.run('finishEconomyLoading();updateTreatWish()');assert.equal(fresh.run('state.total'),total+5000);
}
{
 const h=setup();h.wish(4);const food=h.run('state.food');h.advance(120001);h.run('updateTreatWish()');assert.equal(h.run('state.treatWish'),null);assert.equal(h.run('state.food'),food);
}
{
 const h=setup();h.wish(0);h.run('state.food=0');h.buy(0);assert.equal(h.run('state.treatWish.index'),0);assert.equal(h.run('state.total'),100);assert.equal(h.run('state.food'),0);
 h.run('state.food=10000;state.care.hunger=99');h.context.Math.random=()=>0;h.buy(0);assert.equal(h.run('state.treatWish.index'),0);assert.equal(h.run('state.total'),100);assert.equal(h.run('state.food'),10000);
}
{
 const h=setup(),lines=[];h.context.showCatThought=(kind,text)=>lines.push([kind,text]);h.run("state.care.hunger=49;state.care.returnNotice=null;$('achievementToast').classList.remove('show')");
 assert.equal(h.run('maybeHungryThought()'),true);assert.match(lines[0][1],/Я вижу дно/);
 h.advance(299999);assert.equal(h.run('maybeHungryThought()'),false);
 h.advance(1);h.run("EventDirector.begin('chef-antic')");assert.equal(h.run('maybeHungryThought()'),false);h.run("EventDirector.end('chef-antic')");
 h.run('state.care.hunger=30');assert.equal(h.run('maybeHungryThought()'),true);assert.match(lines[1][1],/ужин/);
 h.advance(300000);h.run("$('catThought').classList.add('show')");assert.equal(h.run('maybeHungryThought()'),false);h.run("$('catThought').classList.remove('show');state.care.hunger=80");assert.equal(h.run('maybeHungryThought()'),false);assert.equal(lines.length,2);
}
console.log('PASS food wish earns 5000 only for successful serving; unlock, expiry, refusal, insufficient funds, duplicate/reload safe. Periodic hunger portrait, idle guard and 5-minute cap.');
