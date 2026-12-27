const assert=require('node:assert/strict'),fs=require('node:fs'),createGame=require('./smoke-localization');
const hour=3600000,stamp=Date.now();
const prior=['Первая лапа власти','Можно и подремать'];
function seed(hunger=82,extra={}){return {saveVersion:10,economyVersion:1,food:1000,total:100,counts:{},earnedAchievements:prior.slice(),offlineReserve:0,lastSeen:stamp,last:stamp,care:{hunger,mood:78,rest:80,last:stamp,nextRequest:stamp+hour,request:null,bonusUntil:0,...extra}};}
function setup(lang='ru',save=seed(),test=true){
  const h=createGame(lang,{test,save});let now=Date.now();
  h.context.Date={now:()=>now};h.context.Math=Object.create(Math);h.context.Math.random=()=>.5;
  h.context.document.querySelector=selector=>selector==='.game'?h.get('game'):selector.startsWith('.care-card')?h.get(selector):null;
  let icon;h.get('achievementToastIcon').append=node=>icon=node;
  const finish=()=>h.run('brandIntroFinished=true;gameplayActive=true;finishEconomyLoading()');
  const getProgress=()=>JSON.parse(JSON.stringify(h.run('state.care.satietyAward')));
  const food=()=>h.run('state.food'),total=()=>h.run('state.total');
  const buy=()=>{h.get('treats').closest=selector=>selector==='.treat-card'?{dataset:{treat:'0'}}:null;h.run('state.treatUntil[0]=0');h.get('treats').click()};
  const display=()=>{h.get('care').classList.add('open');h.run('renderCare()');h.get('care').classList.remove('open');return h.get('hungerValue').textContent;};
  const awards=()=>{h.get('awards').classList.add('open');h.run('render(true)');h.get('awards').classList.remove('open');return h.get('achievements').innerHTML;};
  const advance=ms=>{now+=ms;};
  const saveKey=test?'absurd8-test-save':'absurd8-save';
  const persisted=()=>JSON.parse(h.storage.get(saveKey));
  return {...h,finish,getProgress,food,total,buy,display,awards,advance,persisted,icon:()=>icon};
}
for(const lang of ['ru','en']){
  const h=setup(lang,seed(91));h.finish();assert.deepEqual(h.getProgress(),{level:0,armed:true,lastComment:-1,migrationChecked:true});
  assert.match(h.awards(),lang==='ru'?/Сытость · уровень 1.*Не открыто/:/Fullness · level 1.*Locked/);
  const beforeFood=h.food(),beforeTotal=h.total(),cost=h.run('treatPrice(carpetFood[0])');
  h.buy();assert.equal(h.run('state.care.hunger'),100);assert.equal(h.getProgress().level,1);assert.equal(h.getProgress().armed,false);assert.equal(h.food(),beforeFood-cost);assert.equal(h.total(),beforeTotal);
  const first=h.getProgress().lastComment;assert(first>=0&&first<10);
  assert.equal(h.display(),'100%');assert.equal(h.get('achievementToastTitle').textContent,lang==='ru'?'Сытость · уровень 1':'Fullness · level 1');
  assert.equal(h.get('achievementToastText').textContent,h.run(`SATIETY_JOKES[${first}][${lang==='en'?1:0}]`));assert.equal(h.icon()?.src,'assets/images/ui/care/satiety-bowl.png');
  const card=h.awards();assert.match(card,lang==='ru'?/Сытость · уровень 1.*Получено/:/Fullness · level 1.*Earned/);assert(card.includes(h.get('achievementToastText').textContent));
  assert.equal((card.match(lang==='ru'?/Сытость · уровень/g:/Fullness · level/g)||[]).length,1);
  assert.deepEqual(JSON.parse(JSON.stringify(h.run('state.earnedAchievements'))),prior);
  assert.equal(h.run("achievements.find(a=>a.name==='Можно и подремать').done()"),false);assert.equal(h.run("achievements.find(a=>a.name==='Можно и подремать').desc"),'Достичь 14-го уровня игры');
  h.advance(30000);h.run('updateCare()');assert(h.run('state.care.hunger')<100);assert.equal(h.display(),'100%');h.buy();assert.equal(h.getProgress().level,1,'tiny decay plus a new dish cannot farm tiers');
  for(let i=0;i<5;i++){h.awards();h.run('checkAchievements()');}assert.equal(h.getProgress().level,1);
  const saved=h.persisted();assert.equal(saved.care.satietyAward.lastComment,first);assert.equal(saved.care.satietyAward.armed,false);
  const r=setup(lang,saved);r.finish();assert.equal(r.getProgress().level,1);assert.equal(r.getProgress().lastComment,first);
  r.run('state.care.hunger=100;state.care.last=Date.now()-5*3600000;updateCare();save()');assert.equal(r.run('state.care.hunger'),85);assert.equal(r.getProgress().armed,true);
  const again=setup(lang,r.persisted());again.finish();assert.equal(again.getProgress().armed,true);
  // Use the real special-snack action for the next cap, not a direct state write to 100.
  again.run("state.care.request='hunger';state.care.last=Date.now()");const fish=again.food(),total=again.total(),snack=again.run('Math.max(10,perClick()*8)');again.get('careAction').click();
  assert.equal(again.run('state.care.hunger'),100);assert.equal(again.getProgress().level,2);assert.notEqual(again.getProgress().lastComment,first,'even identical RNG cannot repeat the previous joke');
  assert.equal(again.food(),fish-snack);assert.equal(again.total(),total);assert.equal(again.display(),'100%');
  assert.match(again.awards(),lang==='ru'?/Сытость · уровень 2.*Получено/:/Fullness · level 2.*Earned/);
}
// 100%-looking values are not actually a completed fullness cycle.
{
  const h=setup('ru',seed(99.6,{satietyAward:{level:0,armed:true,lastComment:-1,migrationChecked:true}}));h.finish();assert.equal(h.getProgress().level,0);assert.equal(h.display(),'99%');assert.equal(h.run("displayCareValue('hunger',99.8)"),99);assert.equal(h.run("displayCareValue('hunger',100)"),100);h.buy();assert.equal(h.getProgress().level,1);assert.equal(h.display(),'100%');
}
// Legacy saves advertised a rounded 100%; grant tier one once without raising the raw stat.
{
  const old=seed(99.8),h=setup('en',old);h.finish();assert.equal(h.getProgress().level,1);assert.equal(h.getProgress().migrationChecked,true);
  assert(h.run('state.care.hunger')<100);assert(h.run('state.care.hunger')>99.5);assert.equal(h.display(),'100%');
  const r=setup('ru',h.persisted());r.finish();assert.equal(r.getProgress().level,1);assert.equal(r.getProgress().lastComment,h.getProgress().lastComment);
}
// Legacy exact full snapshot earns one migration tier before bounded offline decay.
{
  const old=seed(100);old.lastSeen=old.last=old.care.last=stamp-12*hour;
  const h=setup('ru',old);h.finish();assert.equal(h.run('state.care.hunger'),76);assert.equal(h.getProgress().level,1);assert.equal(h.getProgress().armed,true);assert.equal(h.food(),old.food);assert.equal(h.total(),old.total);
  const saved=h.persisted();const r=setup('en',saved);r.finish();assert.equal(r.getProgress().level,1);assert.equal(r.getProgress().lastComment,saved.care.satietyAward.lastComment);
  assert.match(r.awards(),/Fullness · level 1.*Earned/);
}
// A V24/V25 completed overfeed +0 is historical evidence of visible fullness 100.
// This also repairs V26 saves whose one-time snapshot migration already ran after decay.
{
  const wish={id:`${stamp-hour}:overfeed`,scene:'overfeed',gain:0,at:stamp-hour};
  for(const progress of [undefined,{level:0,armed:true,lastComment:-1,migrationChecked:true}]){
    const old=seed(92,{lastSceneWish:wish,...(progress?{satietyAward:progress}:{})}),h=setup('ru',old);h.finish();
    const p=h.getProgress();assert.equal(p.level,1);assert.equal(p.recoveredWishId,wish.id);assert.equal(p.migrationChecked,true);assert.equal(p.armed,false);
    assert(h.run('state.care.hunger')<=92&&h.run('state.care.hunger')>91.99);assert.equal(h.food(),old.food);assert.equal(h.total(),old.total);
    assert.match(h.awards(),/Сытость · уровень 1.*Получено/);assert.deepEqual(h.persisted().care.lastSceneWish,wish);
    const r=setup('en',h.persisted());r.finish();assert.deepEqual(r.getProgress(),p);assert.equal(r.run('repairSatietyFromCompletedWish()'),false);
    assert.match(r.awards(),/Fullness · level 1.*Earned/);
  }
  // If fullness has fallen below the rearm threshold, the historical first tier
  // still restores once and a later true full meal can earn the next normal tier.
  const low=setup('ru',seed(76,{lastSceneWish:wish,satietyAward:{level:0,armed:true,lastComment:-1,migrationChecked:true}}));low.finish();assert.equal(low.getProgress().level,1);assert.equal(low.getProgress().armed,true);assert.equal(low.run('repairSatietyFromCompletedWish()'),false);
  const existing={level:2,armed:false,lastComment:3,migrationChecked:true};
  const already=setup('ru',seed(92,{lastSceneWish:wish,satietyAward:existing}));already.finish();assert.deepEqual(already.getProgress(),existing);
  for(const bad of [{...wish,id:''},{...wish,id:'  '},{...wish,id:123},{...wish,id:undefined},{...wish,at:undefined},{...wish,at:0},{...wish,at:'123'},{...wish,at:stamp+hour},{...wish,gain:'0'},{...wish,gain:1},{...wish,gain:undefined},{...wish,scene:'yarn'},null]){
    const h=setup('ru',seed(92,{lastSceneWish:bad,satietyAward:{level:0,armed:true,lastComment:-1,migrationChecked:true}}));h.finish();assert.equal(h.getProgress().level,0,JSON.stringify(bad));assert.equal(h.getProgress().recoveredWishId,undefined);
  }
  // Exact 100 itself is evidence, even if a V26 migration marker is already set.
  const actual=setup('ru',seed(100,{satietyAward:{level:0,armed:true,lastComment:-1,migrationChecked:true}}));actual.finish();assert.equal(actual.getProgress().level,1);assert.equal(actual.getProgress().recoveredWishId,undefined);
}
// Already-full genuine completion (no increase) can restore only a missing first tier.
{
  const h=setup('ru',seed(82));h.finish();h.run("state.care.hunger=100;state.care.sceneWish={id:'full-wish',scene:'overfeed',createdAt:Date.now()};activeSceneWishToken=null");
  assert.equal(h.run("completeCareSceneWish('overfeed',false)"),false);assert.equal(h.getProgress().level,0);
  h.run("activeSceneWishToken={id:'full-wish',scene:'overfeed'}");assert.equal(h.run("completeCareSceneWish('overfeed',true)"),false);assert.equal(h.getProgress().level,0);
  h.run("activeSceneWishToken={id:'full-wish',scene:'overfeed'}");assert.equal(h.run("completeCareSceneWish('overfeed',false)"),true);assert.equal(h.getProgress().level,1);assert.equal(h.getProgress().recoveredWishId,'full-wish');
  assert.equal(h.run('state.care.hunger'),100);assert.equal(h.run('state.care.lastSceneWish.gain'),0);assert.equal(h.food(),1000);assert.equal(h.total(),100);
  assert.equal(h.run("completeCareSceneWish('overfeed',false)"),false);assert.equal(h.getProgress().level,1);assert.equal(h.persisted().care.satietyAward.level,1);
}
// Finishing a manual overfeed/review without a real wish token never grants a tier.
{
  const h=setup('ru',seed(90));h.finish();h.run("state.care.sceneWish={id:'wish',scene:'overfeed',createdAt:Date.now()};activeSceneWishToken=null");
  assert.equal(h.run("completeCareSceneWish('overfeed',false)"),false);assert.equal(h.getProgress().level,0);
  h.run("activeSceneWishToken={id:'wish',scene:'overfeed'}");assert.equal(h.run("completeCareSceneWish('overfeed',true)"),false);assert.equal(h.getProgress().level,0);
  // The separate wish-result patch calls recordSatietyFeeding before persisting a real completion.
  // If that hook is present, exercise the actual completion path too (integration regression).
  const game=fs.readFileSync('game.js','utf8'),body=game.slice(game.indexOf('function completeCareSceneWish('),game.indexOf('function renderCareSceneWish('));
  if(body.includes('recordSatietyFeeding(before)')){
    h.run("activeSceneWishToken={id:'wish',scene:'overfeed'}");assert.equal(h.run("completeCareSceneWish('overfeed',false)"),true);assert.equal(h.getProgress().level,1);assert.equal(h.run('state.care.hunger'),100);
    assert.equal(h.run("completeCareSceneWish('overfeed',false)"),false);assert.equal(h.getProgress().level,1);assert.equal(h.persisted().care.satietyAward.level,1);
  }
}
(async()=>{
  // The latest selected cloud state wins; don't award from the rejected local full snapshot.
  const local=seed(100);local.last=stamp-10000;
  const h=setup('en',local,false),fresh=seed(65);fresh.last=stamp;
  h.context.fakePlayer={getData:async()=>({absurd8State:fresh}),setData:async()=>{}};
  h.run('gamePlatform={canCloudSave:()=>true,loadState:async key=>(await fakePlayer.getData([key]))[key],saveState:async()=>true}');await h.run('initCloudSave()');h.finish();assert.equal(h.getProgress().level,0);assert(h.run('state.care.hunger')<66);
  assert.equal(h.run('SATIETY_JOKES.length'),10);assert.equal(h.run('new Set(SATIETY_JOKES.map(x=>x[0])).size'),10);assert.equal(h.run('new Set(SATIETY_JOKES.map(x=>x[1])).size'),10);
  console.log('PASS satiety tier: actual treat/snack, genuine cap and safe rounding, saved rearm, legacy migration and selected cloud, historical completed +0 overfeed recovery, no repeats/extra fish, RU/EN award card/toast, manual/cancel protection.');
})().catch(err=>{console.error(err);process.exitCode=1});
