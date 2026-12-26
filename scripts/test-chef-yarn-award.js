const assert=require('node:assert/strict'),fs=require('node:fs'),createGame=require('./smoke-localization');
const h=createGame('ru');h.run('finishEconomyLoading();brandIntroFinished=true;gameplayActive=true');
h.context.document.querySelector=selector=>selector==='.game'?h.get('game'):null;
let now=Date.now();h.context.Date={now:()=>now};
// Isolate the special medal from previously awarded milestones.
h.run("state.earnedAchievements=achievements.filter(a=>a.name!=='Укротитель клубков').map(a=>a.name);state.roomEventCompleted=undefined;state.care.mood=40");
const icon=h.get('achievementToastIcon');let appended;icon.append=node=>appended=node;
assert.equal(h.run("achievements.at(-1).done()"),false);assert(fs.existsSync('assets/images/ui/reward-yarn-medal-v01.png'));
assert.equal(h.run("startRoomEvent(roomEvents.find(e=>e.id==='yarn'))"),true);
const before=h.run('state.food');h.get('roomEvent').click();now+=250;h.get('roomEvent').click();assert.equal(h.run("state.earnedAchievements.includes('Укротитель клубков')"),false);assert.equal(h.run('state.food'),before);assert.equal(h.run('state.care.mood'),40);
now+=250;h.get('roomEvent').click();assert.equal(h.run("state.earnedAchievements.filter(a=>a==='Укротитель клубков').length"),1);assert.equal(h.run('state.roomEventCompleted.yarn'),true);assert.equal(h.get('achievementToastTitle').textContent,'Укротитель клубков');assert.equal(appended?.src,'assets/images/ui/reward-yarn-medal-v01.png');assert(h.run('state.food')>before);assert.equal(h.run('state.care.mood'),42);
const after=h.run('state.food');h.get('roomEvent').click();assert.equal(h.run('state.food'),after);h.run('checkAchievements()');assert.equal(h.run("state.earnedAchievements.filter(a=>a==='Укротитель клубков').length"),1);
const saved=JSON.parse(h.storage.get('absurd8-test-save'));assert(saved.roomEventCompleted.yarn);assert(saved.earnedAchievements.includes('Укротитель клубков'));assert.equal(saved.care.mood,42);
const reload=createGame('ru',{save:saved});reload.run('finishEconomyLoading()');assert(Math.abs(reload.run('state.care.mood')-42)<.01);reload.get('roomEvent').click();assert(Math.abs(reload.run('state.care.mood')-42)<.01,'reloading and clicking an absent toy cannot duplicate reward');
console.log('PASS Yarn Tamer medal actual game: locked until third tap, previous fish reward, graphic toast once, persisted');
