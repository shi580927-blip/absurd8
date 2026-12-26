const assert=require('node:assert/strict'),fs=require('node:fs'),createGame=require('./smoke-localization');
function setup({language='ru',mood=40,food=1500,count=0,active=false,legacyEnd=null,cycle=null}={}){
 const now=Date.now(),seed={saveVersion:10,economyVersion:1,food,total:500,counts:{laser:count},helperUntil:{laser:legacyEnd===null?(active?now+120000:0):now+legacyEnd},...(cycle?{laserCycle:cycle}:{}),offlineReserve:0,lastSeen:now,last:now,care:{hunger:80,mood,rest:80,last:now,nextRequest:now+3600000,request:null,bonusUntil:0,nextSceneWishAt:now+3600000}};
 const h=createGame(language,{test:true,save:seed});
 h.run('finishEconomyLoading()');h.run('brandIntroFinished=true;gameplayActive=true');
 let clock=Date.now();h.context.Date=class extends Date{static now(){return clock}};
 const jump=ms=>{clock+=ms;h.run('syncPausedTimers();render()')},setClock=ms=>{clock=ms;h.run('syncPausedTimers();render()')};
 // Real shop-render function targets the row without rebuilding the list.
 const row=h.get('laserUpgradeRow'),details=h.get('laserUpgradeDetails'),priceLabel=h.get('laserUpgradePrice');
 h.get('upgrades').querySelector=s=>s==='[data-id="laser"]'?row:null;
 row.querySelector=s=>s==='.upgrade-copy small'?details:s==='.price'?priceLabel:null;

 h.context.document.querySelector=selector=>selector.startsWith('.care-card')?h.get(selector):selector==='.game'?h.get('game'):selector.includes('.shop.open')?(h.get('care').classList.contains('open')?h.get('care'):h.get('shop').classList.contains('open')?h.get('shop'):null):null;
 const fromCare=()=>{h.get('care').classList.add('open');h.run('renderCare()');h.get('careLaserBuy').click()};
 const fromShop=()=>{h.get('shop').classList.add('open');const b=h.get('upgrades');b.dataset.id='laser';b.closest=s=>s==='.upgrade'?b:null;b.click()};
 return {...h,fromCare,fromShop,jump,setClock,clock:()=>clock,shopRow:row,shopDetails:details,shopPrice:priceLabel};
}
{
 const h=setup(),before=h.run('state.food'),total=h.run('state.total'),click=h.run('perClick()'),now=Date.now();
 h.get('care').classList.add('open');h.run('renderCare()');assert.equal(h.get('careLaserLabel').textContent,'Купить лазер');assert.equal(h.get('careLaserPrice').textContent,'180 🐟');
 h.fromCare();assert.equal(h.run('state.counts.laser'),1);assert.equal(h.run('state.food'),before-180);assert.equal(h.run('state.total'),total);assert.equal(h.run('perClick()'),click+3);assert(Math.abs(h.run('state.care.mood')-44)<.02);assert(h.run('state.helperUntil.laser')>=now+300000);assert(h.get('laserDecor').classList.contains('visible'));assert(!h.get('care').classList.contains('open'));assert.match(h.get('phrase').textContent,/Настроение \+4%/);
 const timer=h.run('state.helperUntil.laser'),food=h.run('state.food');h.get('careLaserBuy').click();assert.equal(h.run('state.food'),food,'closed hidden shortcut cannot charge');
 h.get('care').classList.add('open');h.run('renderCare()');assert.equal(h.get('careLaserLabel').textContent,'Продлить лазер');assert.equal(h.get('careLaserPrice').textContent,'279 🐟');h.get('care').classList.remove('open');
 h.fromShop();assert.equal(h.run('state.counts.laser'),2);assert.equal(h.run('state.food'),food-279);assert.equal(h.run('state.helperUntil.laser'),timer+300000);assert(Math.abs(h.run('state.care.mood')-48)<.02);assert(!h.get('shop').classList.contains('open'));
 const saved=JSON.parse(h.storage.get('absurd8-test-save'));assert.equal(saved.counts.laser,2);assert.equal(saved.helperUntil.laser,timer+300000);const again=createGame('ru',{save:saved});again.run('finishEconomyLoading()');assert.equal(again.run('state.counts.laser'),2);assert(Math.abs(again.run('state.care.mood')-48)<.02);
}
{
 const h=setup({language:'en',mood:98,food:200});h.fromShop();assert.equal(h.run('state.food'),20);assert.equal(h.run('state.care.mood'),100);assert.match(h.get('phrase').textContent,/Mood \+2%/);h.get('care').classList.add('open');h.run('renderCare()');assert.equal(h.get('careLaserLabel').textContent,'Extend laser');assert.equal(h.get('careLaserBenefit').textContent,'+4% mood · 5 min. · 1/3');
 const before=h.run('state.helperUntil.laser');h.get('careLaserBuy').click();assert.equal(h.run('state.food'),20);assert.equal(h.run('state.counts.laser'),1);assert.equal(h.run('state.helperUntil.laser'),before);assert(h.get('care').classList.contains('open'));assert.match(h.get('careMessage').textContent,/need 259 more fish/);
}
{
 const h=setup({mood:51,food:100});h.fromCare();assert.equal(h.run('state.counts.laser'),0);assert.equal(h.run('state.food'),100);assert(Math.abs(h.run('state.care.mood')-51)<.02);assert(!h.get('laserDecor').classList.contains('visible'));assert(h.get('care').classList.contains('open'));
}
{
 const h=setup({count:1,active:true});const timer=h.run('state.helperUntil.laser');h.fromCare();assert.equal(h.run('state.helperUntil.laser'),timer+300000);assert.equal(h.run('state.counts.laser'),2);h.run('state.helperUntil.laser=Date.now()-1;render()');assert(!h.get('laserDecor').classList.contains('visible'));
}
// Three paid purchases, across both buttons, and no fourth purchase/bonus.
{
 const h=setup({food:100000}),base=h.run('state.food'),initialClick=h.run('perClick()');
 h.fromCare();h.fromShop();h.fromCare();assert.equal(h.run('state.counts.laser'),3);assert.equal(h.run('state.laserCycle.used'),3);
 assert.equal(h.run('state.food'),base-180-279-432);assert.equal(h.run('perClick()'),initialClick+9);assert(Math.abs(h.run('state.care.mood')-52)<.02);
 const timer=h.run('state.helperUntil.laser'),fish=h.run('state.food'),mood=h.run('state.care.mood'),total=h.run('state.total');assert.equal(timer-h.clock(),900000);
 h.fromCare();assert.equal(h.get('careLaserBuy').disabled,true);assert.match(h.get('careLaserBenefit').textContent,/3\/3.*5 мин\./);assert.equal(h.get('careLaserPrice').textContent,'Через 20:00');assert.equal(h.get('careLaserLabel').textContent,'Лимит лазера');
 h.get('care').classList.remove('open');h.fromShop();assert.equal(h.shopRow.disabled,true);assert.match(h.shopDetails.textContent,/3\/3/);assert.match(h.shopPrice.textContent,/20:00/);
 assert.equal(h.run('state.food'),fish);assert.equal(h.run('state.care.mood'),mood);assert.equal(h.run('state.total'),total);assert.equal(h.run('state.helperUntil.laser'),timer);assert.equal(h.run('state.counts.laser'),3);
 // Inspect the persisted cap instead of granting a new cycle on reload.
 const saved=JSON.parse(h.storage.get('absurd8-test-save'));assert.equal(saved.laserCycle.used,3);
 const again=createGame('ru',{save:saved});again.run('finishEconomyLoading()');assert.equal(again.run('laserCycleStatus().blocked'),true);assert.equal(again.run('state.counts.laser'),3);
 // The shop row updates in-place every rendered tick, including expiry/rest.
 h.get('upgrades').innerHTML='keep scroll state';h.jump(1000);assert.equal(h.get('upgrades').innerHTML,'keep scroll state');assert.match(h.shopPrice.textContent,/19:59/);
 h.setClock(timer);assert.equal(h.run('laserCycleStatus().active'),false);assert.equal(h.run('state.laserCycle.used'),3);assert.equal(h.shopRow.disabled,true);assert.match(h.shopPrice.textContent,/5:00/);
 h.get('shop').classList.remove('open');h.get('care').classList.add('open');h.run('render()');assert.equal(h.get('careLaserLabel').textContent,'Лазер отдыхает');assert.equal(h.get('careLaserPrice').textContent,'Через 5:00');
 h.setClock(timer+299999);assert.equal(h.get('careLaserBuy').disabled,true);h.setClock(timer+300000);assert.equal(h.get('careLaserBuy').disabled,false);assert.equal(h.get('careLaserLabel').textContent,'Купить лазер');assert.match(h.get('careLaserBenefit').textContent,/0\/3/);
 h.fromCare();assert.equal(h.run('state.counts.laser'),4);assert.equal(h.run('state.laserCycle.used'),1);assert.equal(h.run('state.helperUntil.laser'),h.clock()+300000);assert.equal(h.run('state.food'),fish-Math.floor(180*Math.pow(1.55,3)));
}
// A brief gap after fewer than three activations is NOT a fresh cycle.
{
 const h=setup({food:100000});h.fromCare();let end=h.run('state.helperUntil.laser');h.setClock(end+1000);h.fromShop();
 assert.equal(h.run('state.laserCycle.used'),2);end=h.run('state.helperUntil.laser');h.setClock(end+300000);h.fromCare();assert.equal(h.run('state.laserCycle.used'),1);assert.equal(h.run('state.counts.laser'),3);
}
// Paid active time pauses like existing helpers. Once inactive, rest runs
// during menus and pauses; a clock rollback never bypasses the high-water mark.
{
 const h=setup({food:100000});h.fromCare();h.fromShop();h.fromCare();let end=h.run('state.helperUntil.laser');
 h.run('windowBlurred=true;syncPausedTimers()');h.jump(60000);assert.equal(h.run('state.helperUntil.laser'),end+60000);
 h.run('windowBlurred=false;syncPausedTimers()');end=h.run('state.helperUntil.laser');h.setClock(end+120000);assert.equal(h.run('laserCycleStatus().wait'),180000);
 h.setClock(end-100000);assert.equal(h.run('laserCycleStatus().wait'),180000);assert.equal(h.run('laserCycleStatus().active'),false);
 h.setClock(end+120000);h.run('windowBlurred=true;syncPausedTimers()');h.jump(180000);assert.equal(h.run('state.helperUntil.laser'),end);assert.equal(h.run('laserCycleStatus().blocked'),false);
 h.run('windowBlurred=false;syncPausedTimers()');h.setClock(end-100000);assert.equal(h.run('laserCycleStatus().active'),false);h.fromCare();assert.equal(h.run('state.laserCycle.used'),1);assert.equal(h.run('state.helperUntil.laser'),end+600000);
}
// V24 migration preserves all fish, levels and long already-paid activation
// time; its outstanding chunks count up to the cap, with no truncation.
{
 const h=setup({food:100000,count:7,legacyEnd:1200000});const end=h.run('state.helperUntil.laser');assert.equal(h.run('state.laserCycle.used'),3);assert.equal(h.run('laserCycleStatus().blocked'),true);h.fromCare();assert.equal(h.run('state.counts.laser'),7);assert.equal(h.run('state.food'),100000);assert.equal(h.run('state.helperUntil.laser'),end);
 h.setClock(end+300000);h.fromShop();assert.equal(h.run('state.counts.laser'),8);assert.equal(h.run('state.laserCycle.used'),1);
}
{
 const h=setup({food:100000,count:4,legacyEnd:-120000});assert.equal(h.run('state.laserCycle.used'),1);const timer=h.run('state.helperUntil.laser');h.setClock(timer+300000);assert.equal(h.run('laserCycleStatus().used'),0);h.fromCare();assert.equal(h.run('state.laserCycle.used'),1);
}
{
 const h=setup({food:100000});h.fromCare();h.fromShop();h.fromCare();
 // Existing review-only clear action removes helperUntil entirely.
 h.run('state.helperUntil={};render()');assert.equal(h.run('laserCycleStatus().blocked'),false);
 h.fromCare();assert.equal(h.run('state.laserCycle.used'),1);assert.equal(h.run('state.helperUntil.laser'),h.clock()+300000);assert.equal(h.run('state.counts.laser'),4);
}
assert.match(fs.readFileSync('scene.html','utf8'),/id="careLaserBuy"/);
assert.match(fs.readFileSync('game.js','utf8'),/laserDecor:\{z:4,hidden:false,left:22.56,top:75,width:2.2\}/);
assert.match(fs.readFileSync('style.css','utf8'),/\.laser-decor\.visible\{[^}]+animation:laserHunt/);
console.log('PASS existing laser, same fish purchase and stacked five minutes through both panels, mood cap, localization, insufficient funds, saved state, three-purchase cap, gaps/rest, pause and rollback, legacy migration, live panel countdowns and expiry.');
