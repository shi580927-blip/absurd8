const assert=require('node:assert/strict'),fs=require('node:fs'),createGame=require('./smoke-localization');
function setup({language='ru',mood=40,food=1500,count=0,active=false}={}){
 const now=Date.now(),seed={saveVersion:10,economyVersion:1,food,total:500,counts:{laser:count},helperUntil:{laser:active?now+120000:0},offlineReserve:0,lastSeen:now,last:now,care:{hunger:80,mood,rest:80,last:now,nextRequest:now+3600000,request:null,bonusUntil:0,nextSceneWishAt:now+3600000}};
 const h=createGame(language,{test:true,save:seed});
 h.run('finishEconomyLoading()');h.run('brandIntroFinished=true;gameplayActive=true');
 h.context.document.querySelector=selector=>selector.startsWith('.care-card')?h.get(selector):selector==='.game'?h.get('game'):selector.includes('.shop.open')?(h.get('care').classList.contains('open')?h.get('care'):h.get('shop').classList.contains('open')?h.get('shop'):null):null;
 const fromCare=()=>{h.get('care').classList.add('open');h.run('renderCare()');h.get('careLaserBuy').click()};
 const fromShop=()=>{h.get('shop').classList.add('open');const b=h.get('upgrades');b.dataset.id='laser';b.closest=s=>s==='.upgrade'?b:null;b.click()};
 return {...h,fromCare,fromShop};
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
 const h=setup({language:'en',mood:98,food:200});h.fromShop();assert.equal(h.run('state.food'),20);assert.equal(h.run('state.care.mood'),100);assert.match(h.get('phrase').textContent,/Mood \+2%/);h.get('care').classList.add('open');h.run('renderCare()');assert.equal(h.get('careLaserLabel').textContent,'Extend laser');assert.equal(h.get('careLaserBenefit').textContent,'+4% mood · 5 min.');
 const before=h.run('state.helperUntil.laser');h.get('careLaserBuy').click();assert.equal(h.run('state.food'),20);assert.equal(h.run('state.counts.laser'),1);assert.equal(h.run('state.helperUntil.laser'),before);assert(h.get('care').classList.contains('open'));assert.match(h.get('careMessage').textContent,/need 259 more fish/);
}
{
 const h=setup({mood:51,food:100});h.fromCare();assert.equal(h.run('state.counts.laser'),0);assert.equal(h.run('state.food'),100);assert(Math.abs(h.run('state.care.mood')-51)<.02);assert(!h.get('laserDecor').classList.contains('visible'));assert(h.get('care').classList.contains('open'));
}
{
 const h=setup({count:1,active:true});const timer=h.run('state.helperUntil.laser');h.fromCare();assert.equal(h.run('state.helperUntil.laser'),timer+300000);assert.equal(h.run('state.counts.laser'),2);h.run('state.helperUntil.laser=Date.now()-1;render()');assert(!h.get('laserDecor').classList.contains('visible'));
}
assert.match(fs.readFileSync('scene.html','utf8'),/id="careLaserBuy"/);
assert.match(fs.readFileSync('game.js','utf8'),/laserDecor:\{z:4,hidden:false,left:22.56,top:75,width:2.2\}/);
assert.match(fs.readFileSync('style.css','utf8'),/\.laser-decor\.visible\{[^}]+animation:laserHunt/);
console.log('PASS existing laser, same fish purchase and stacked five minutes through both panels, mood cap, localization, insufficient funds, saved state and timer visibility.');
