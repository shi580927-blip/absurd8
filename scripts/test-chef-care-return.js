const assert=require('node:assert/strict'),createGame=require('./smoke-localization');
const hour=3600000,now=Date.now();
function seed(hours=12,care={hunger:82,mood:78,rest:80}){
 const last=now-hours*hour;
 return {saveVersion:10,economyVersion:1,food:100,total:100,counts:{},offlineReserve:0,lastSeen:last,last,care:{...care,last,nextRequest:now+hour,request:null,bonusUntil:0}};
}
function open(h){h.context.document.querySelector=selector=>selector==='.game'?h.get('game'):null;h.run("brandIntroFinished=true;gameplayActive=true;chefAuthoredLoadState['sad-bowl']='failed'");h.context.showCatThought=(kind,text)=>{h.notice={kind,text};h.notices=(h.notices||0)+1};}
(async()=>{
 for(const lang of ['ru','en']){
  const h=createGame(lang,{save:seed(72)});
  assert.equal(h.run('state.care.hunger'),82,'no local mutation before accepted save');
  h.run('finishEconomyLoading()');const c=h.run('state.care');
  assert.equal(c.hunger,58);assert.equal(c.mood,62);assert.equal(c.rest,60);assert.equal(c.returnNotice.key,'hunger');
  assert.equal(h.run('state.food'),100);assert.equal(h.run('state.total'),100);assert.equal(c.bonusUntil,0);
  assert.equal(h.run('deliverCareReturnNotice()'),false,'intro blocks return thought');
  open(h);h.run("EventDirector.begin('chef-antic')");assert.equal(h.run('deliverCareReturnNotice()'),false);h.run("EventDirector.end('chef-antic')");
  assert.equal(h.run('deliverCareReturnNotice()'),true);assert.equal(h.notice.kind,'pleading');assert.equal(h.notices,1);assert.equal(h.run('deliverCareReturnNotice()'),false);
  assert.equal(h.run('state.care.hunger'),58,'notice does not grant care');
  const persisted=JSON.parse(h.storage.get('absurd8-test-save'));assert.equal(persisted.care.returnNotice,undefined);
  const reopened=createGame(lang,{save:persisted});reopened.run('finishEconomyLoading()');open(reopened);assert.equal(reopened.run('deliverCareReturnNotice()'),false);assert(reopened.run('state.care.hunger')<=58);assert(reopened.run('state.care.hunger')>57.99);assert.equal(reopened.run('state.food'),100);
 }
 const updated=createGame('ru',{save:seed(12)});updated.run('finishEconomyLoading()');open(updated);updated.run("chefAuthoredLoadState['sad-bowl']='loading'");assert.equal(updated.run('deliverCareReturnNotice()'),false);assert(updated.run('state.care.returnNotice'));
 updated.run("chefAuthoredLoadState['sad-bowl']='ready';chefAuthoredAssets['sad-bowl']={timeline:{duration:10000}}");let launches=0;updated.context.runChefAntic=(id)=>{assert.equal(id,'sad-bowl');launches++;return launches>1};
 assert.equal(updated.run('deliverCareReturnNotice()'),false);assert(updated.run('state.care.returnNotice'));assert.equal(updated.run('deliverCareReturnNotice()'),true);assert.equal(updated.run('deliverCareReturnNotice()'),false);assert.equal(launches,2);assert.equal(updated.run('state.food'),100);assert.equal(updated.notices,undefined);
 const short=createGame('ru',{save:seed(2)});short.run('finishEconomyLoading()');assert(short.run('state.care.hunger')<=76&&short.run('state.care.hunger')>75.99);assert.equal(short.run('state.care.returnNotice'),undefined);
 const floor=createGame('ru',{save:seed(72,{hunger:20,mood:20,rest:20})});floor.run('finishEconomyLoading()');assert.equal(floor.run('state.care.hunger'),18);assert.equal(floor.run('state.care.mood'),18);assert.equal(floor.run('state.care.rest'),18);
 const future=createGame('ru',{save:seed(-2)});future.run('finishEconomyLoading()');assert.equal(future.run('state.care.returnNotice'),undefined);assert.equal(future.run('state.care.hunger'),82);
 const cloud=createGame('en',{test:false,save:seed(72)});
 cloud.context.fakePlayer={getData:async()=>({absurd8State:seed(2,{hunger:70,mood:66,rest:65})}),setData:async()=>{}};
 cloud.run('gamePlatform={canCloudSave:()=>true,loadState:async key=>(await fakePlayer.getData([key]))[key],saveState:async()=>true}');await cloud.run('initCloudSave()');assert.equal(cloud.run('state.care.hunger'),70);cloud.run('finishEconomyLoading()');assert(cloud.run('state.care.hunger')<=64&&cloud.run('state.care.hunger')>63.99);assert.equal(cloud.run('state.care.returnNotice'),undefined);
 const late=createGame('ru',{test:false,save:seed(12)});late.run('finishEconomyLoading()');const before=late.run('state.care.hunger');
 late.context.fakePlayer={getData:async()=>({absurd8State:seed(-1)}),setData:async()=>{}};late.run('gamePlatform={canCloudSave:()=>true,loadState:async key=>(await fakePlayer.getData([key]))[key],saveState:async()=>true}');await late.run('initCloudSave()');assert.equal(late.run('state.care.hunger'),before);
 console.log('PASS V17 care return: actual selected local/cloud startup, 8-hour cap, floor, no rewards, one persistent intro/scene-gated notice, reload/clock/late cloud protection.');
})().catch(err=>{console.error(err);process.exitCode=1});
