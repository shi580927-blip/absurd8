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
}
const scene=fs.readFileSync(path.join(root,'scene.html'),'utf8'),index=fs.readFileSync(path.join(root,'index.html'),'utf8');
assert.match(scene,/<[^>]*\bid="testPanel"[^>]*\bhidden\b/);assert.match(scene,/<[^>]*\bid="layoutToggle"[^>]*\bhidden\b/);assert.match(scene,/<[^>]*\bid="wishMockAd"[^>]*\bhidden\b/);
assert.match(index,/\['test','review','layout','clean','level'\]\.forEach\(key=>params\.delete\(key\)\)/);
console.log('PASS extracted RU/EN scene bootstrap, all runtime modules, direct debug-query denial, normal save and level, hidden debug controls.');
