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
   await frame.waitForFunction(()=>chefAuthoredAssets.slippers&&economyReady&&brandIntroFinished&&!gameIsPaused(),{},{timeout:20000});
   await frame.evaluate(()=>{state.music=false;state.sfx=false;cancelRoomEvent();clearTimeout(chefAnticTimer);});
   const startPhrase=lang==='ru'?'Пойду искать тапки. Меня посетило вдохновение':'I am off to find your slippers. Inspiration has struck.';
   const endPhrase=lang==='ru'?'Подписал ваши тапки':'I signed your slippers';
   const before=await frame.evaluate(()=>state.total);
   await frame.locator('[data-antic="slippers"]').click();
   await frame.waitForFunction(()=>$('chefAnticCanvas').dataset.slippersPhase==='opening');
   assert.equal(await frame.locator('#catThoughtText').textContent(),startPhrase);
   assert.equal(await frame.evaluate(()=>$('catThought').classList.contains('chef-slippers-opening-portrait')),true);
   assert.equal(await frame.evaluate(()=>$('feed').disabled),true);
   assert.equal(await frame.evaluate(()=>runChefAntic('slippers',{manualReview:true})),false);
   await frame.waitForFunction(()=>$('chefAnticCanvas').dataset.slippersPhase==='away',{},{timeout:9000});
   assert.equal(await frame.evaluate(()=>{const c=$('chefAnticCanvas');return c.getContext('2d').getImageData(0,0,c.width,c.height).data.every((v,i)=>i%4!==3||v===0)}),true,'transparent empty room');
   assert.equal(await frame.evaluate(()=>getComputedStyle($('phrase')).visibility),'hidden');
   assert.equal(await frame.evaluate(()=>$('catThought').classList.contains('show')),false);
   await frame.evaluate(()=>{platformPaused=true});await page.waitForTimeout(500);
   assert.equal(await frame.evaluate(()=>$('chefAnticCanvas').dataset.slippersPhase),'away');
   await frame.evaluate(()=>{platformPaused=false});
   await frame.waitForFunction(()=>$('chefAnticCanvas').dataset.slippersPhase==='return',{},{timeout:5000});
   assert.equal(await frame.evaluate(()=>$('catThought').classList.contains('chef-authored-portrait')),false);
   await frame.waitForFunction(()=>$('catThought').classList.contains('chef-authored-portrait')&&$('catThought').classList.contains('show'),{},{timeout:6000});
   assert.equal(await frame.locator('#catThoughtText').textContent(),endPhrase);
   assert.equal(await frame.evaluate(()=>$('catThought').classList.contains('chef-slippers-opening-portrait')),false);
   await frame.waitForFunction(()=>!chefAnticRunning&&!$('feed').disabled,{},{timeout:5000});
   assert.equal(await frame.evaluate(()=>document.querySelector('.game').classList.contains('chef-slippers-away')),false);
   assert.equal(await frame.evaluate(()=>state.total),before,'manual preview does not grant fish');
   assert.equal(await frame.evaluate(()=>EventDirector.major),null);
   // Exact existing rare room event: claim once, director starts scene rather than extra reward.
   await frame.evaluate(()=>{EventDirector.nextMajorAllowedAt=0;cancelRoomEvent();startRoomEvent(roomEvents.find(e=>e.id==='slipper'))});
   const rewardStart=await frame.evaluate(()=>({total:state.total,reward:Math.max(10,perClick()*12)}));
   await frame.locator('#roomEvent').click();
   await frame.waitForFunction(()=>chefAnticRunning&&$('chefAnticCanvas').dataset.authoredScene==='slippers');
   assert.equal(await frame.evaluate(()=>state.total),rewardStart.total+rewardStart.reward);
   await frame.evaluate(()=>$('roomEvent').click());
   await frame.waitForFunction(()=>!chefAnticRunning,{},{timeout:15000});
   assert.equal(await frame.evaluate(()=>state.total),rewardStart.total+rewardStart.reward);
   assert.equal(await frame.evaluate(()=>EventDirector.major),null);
   const finish=await frame.evaluate(()=>state.total);await frame.locator('#feed').click();assert(await frame.evaluate(()=>state.total)>finish);
   assert.deepEqual(errors,[]);
   console.log(`${lang} ${viewport.width}×${viewport.height}: actual root iframe review, exit/empty/pause/return/portrait, one event reward, feed restored PASS`);
   await context.close();
  }
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
