// Called against the extracted ZIP, not the source tree. No browser, audio or
// platform credentials. Simulate the real scene.html script order with stub DOM.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(process.argv[2]||'.');
const smoke=require('./smoke-localization.js');
for(const lang of ['ru','en']){
 const h=smoke(lang,{test:false,runtimeRoot:root,query:`?test=1&review=1&layout=1&clean=1&level=9&lang=${lang}`});
 for(const name of ['ChefEconomy','ChefReactionFrames','ChefButterfly','ChefPropScenes','ChefTailV05','ChefAuthoredScenes','ChefHelperSpeech'])assert(h.context[name],`missing ${name} bootstrap module`);
 assert.equal(h.run('testMode'),false);assert.equal(h.run('visualReview'),false);assert.equal(h.run('layoutEditorMode'),false);assert.equal(h.run('cleanTestMode'),false);assert.equal(h.run('forcedTestLevel'),-1);
 assert.equal(h.run('saveKey'),'absurd8-save');assert.equal(h.run('currentLevel()'),0,'direct scene.html debug query cannot force higher level');
 h.run('setLayoutMode(true)');assert.equal(h.get('game').classList.contains('layout-mode'),false,'direct call cannot open layout editor in release')
 assert.equal(h.run('layoutOverridesEnabled()'),false);
 assert.equal(h.run('gamePlatform'),null,'no injected or live provider');
 assert.equal(h.run('initialDataReady'),true);
 assert.equal(h.get('rewardedAd').hidden,true,'unavailable ads concealed');
 assert.equal(h.get('rewardedAd').disabled,true);
 assert.equal(h.run('canUnlockTreatWithAd(2)'),false);
 const oldTotal=h.run('state.total');h.run('openBoostOffer()');assert.equal(h.get('rewardConfirm').classList.contains('show'),false);
 assert.equal(h.run('state.total'),oldTotal);
}
const scene=fs.readFileSync(path.join(root,'scene.html'),'utf8'),index=fs.readFileSync(path.join(root,'index.html'),'utf8');
assert.match(scene,/<[^>]*\bid="testPanel"[^>]*\bhidden\b/);assert.match(scene,/<[^>]*\bid="layoutToggle"[^>]*\bhidden\b/);assert.match(scene,/<[^>]*\bid="wishMockAd"[^>]*\bhidden\b/);
assert.match(index,/\['test','review','layout','clean','level'\]\.forEach\(key=>params\.delete\(key\)\)/);
assert.doesNotMatch(index,/https?:\/\/|\/sdk\.js|YaGames/);
console.log('PASS extracted RU/EN scene bootstrap, runtime modules, debug denial, normal local save/level, provider-null and unavailable ads, no external SDK.');
