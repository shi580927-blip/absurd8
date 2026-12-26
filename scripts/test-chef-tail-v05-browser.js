const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const port=process.env.CHEF_TEST_PORT||18765;
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox']});
 try{
  for(const [lang,viewport,reducedMotion] of [['ru',{width:1600,height:900},'no-preference'],['en',{width:568,height:320},'reduce']]){
   const context=await browser.newContext({viewport,reducedMotion});
   const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.goto(`http://127.0.0.1:${port}/index.html?test=1&review=1&level=9&lang=${lang}`);
   const frame=await page.waitForEvent('framenavigated',{predicate:f=>f.url().includes('scene.html'),timeout:6000}).catch(()=>page.frames().find(f=>f.url().includes('scene.html')));
   assert(frame);
   await frame.waitForFunction(()=>typeof chefTailV05Assets!=='undefined'&&chefTailV05Assets&&economyReady&&brandIntroFinished&&!gameIsPaused(),{},{timeout:20000});
   assert.equal(await frame.evaluate(()=>document.documentElement.lang),lang);
   assert.equal(await frame.evaluate(()=>chefTailV05Assets.atlas.naturalWidth),3072);
   assert.equal(await frame.evaluate(()=>chefTailV05Assets.atlas.naturalHeight),2560);
   assert.deepEqual(await frame.evaluate(()=>Object.keys(chefTailV05Assets.cleanCels)),['right0','right1','right2','right3','right4','right5']);
   assert.equal(await frame.evaluate(()=>availableChefAntics().includes('tail')),true);
   await frame.evaluate(()=>{window.dataLayer=[];state.music=false;state.sfx=false;});
   let expected=lang==='ru'?'Хвост повержен. Я великолепен.':'The tail is vanquished. I am magnificent.';
   for(let run=1;run<=2;run++){
    const start=Date.now();
    await frame.locator('[data-antic="tail"]').click();
    await frame.waitForFunction(()=>$('chefAnticCanvas').classList.contains('show')&&$('chefAnticCanvas').dataset.tailFrame);
    assert.equal(await frame.evaluate(()=>$('feed').disabled),true);
    assert.equal(await frame.evaluate(()=>runChefAntic('tail',{manualReview:true})),false,'no overlap');
    {
     assert.equal(await frame.evaluate(()=>$('chefAnticCanvas').dataset.tailFrame),'twitch0');
     await frame.waitForFunction(()=>$('chefAnticCanvas').dataset.tailFrame==='outrage',{},{timeout:5000});
     assert.equal(await frame.evaluate(()=>$('catThought').classList.contains('tail-v05-portrait')),false);
     if(run===1){
       // Simulate pause through the actual game's platform pause gate; portrait is on active-time clock.
       await frame.evaluate(()=>{platformPaused=true});
       const pose=await frame.evaluate(()=>$('chefAnticCanvas').dataset.tailFrame);
       await page.waitForTimeout(500);
       assert.equal(await frame.evaluate(()=>$('chefAnticCanvas').dataset.tailFrame),pose);
       await frame.evaluate(()=>{platformPaused=false});
     }
    }
    await frame.waitForFunction(()=>$('catThought').classList.contains('tail-v05-portrait')&&$('catThought').classList.contains('show'),{},{timeout:15000});
    const portraitAt=Date.now();
    assert.equal(await frame.locator('#catThoughtText').textContent(),expected);
    assert.equal(await frame.evaluate(()=>$('catThought').classList.contains('from-right')),true);
    assert.equal(await frame.evaluate(()=>getComputedStyle($('phrase')).visibility),'hidden');
    assert.equal(await frame.evaluate(()=>$('catThoughtImage').hidden&&!$('catReactionPortrait').hidden&&$('catReactionPortrait').width===260&&$('catReactionPortrait').height===270),true);
    assert.equal(await frame.evaluate(()=>$('chefAnticCanvas').dataset.tailFrame),'catch5');
    assert(portraitAt-start>=10000,`portrait too early: ${portraitAt-start}`);
    await frame.waitForFunction(()=>!chefAnticRunning&&!$('feed').disabled&&!$('chefAnticCanvas').classList.contains('show'),{},{timeout:5000});
    const end=Date.now();
    assert(end-portraitAt>=2050,`portrait too short: ${end-portraitAt}`);
    assert.equal(await frame.evaluate(()=>$('catThought').classList.contains('show')),false,'no duplicate generic thought');
    assert.equal(await frame.evaluate(()=>getComputedStyle($('phrase')).visibility),'visible');
    assert.equal(await frame.evaluate(()=>EventDirector.major),null);
    assert.equal(await frame.evaluate(()=>window.dataLayer.filter(x=>x.event==='chef_antic_completed'&&x.antic==='tail').length),run);
    assert.equal(await frame.evaluate(()=>window.dataLayer.filter(x=>x.event==='chef_antic_started'&&x.antic==='tail').length),run);
    const before=await frame.evaluate(()=>state.total);
    await frame.locator('#feed').click();
    assert(await frame.evaluate(()=>state.total)>before,'feeding resumed');
    console.log(`${lang} ${viewport.width}×${viewport.height} run ${run}: portrait ${portraitAt-start}ms, shown ${end-portraitAt}ms, total ${end-start}ms, restored/feed PASS`);
   }
   if(reducedMotion==='reduce'){
    // Test the production-style entry point on this same page: no manual bypass.
    await frame.evaluate(()=>{EventDirector.nextMajorAllowedAt=0});
    assert.equal(await frame.evaluate(()=>runChefAntic('tail')),true);
    await frame.waitForFunction(()=>$('chefAnticCanvas').dataset.tailFrame==='catch5'&&$('catThought').classList.contains('tail-v05-portrait'));
    await frame.waitForFunction(()=>!chefAnticRunning&&!$('feed').disabled,{},{timeout:5000});
    console.log('automatic reduced motion: final pose immediately, no forced manual animation PASS');
   }
   assert.deepEqual(errors,[]);
   await context.close();
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
