const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const port=process.env.CHEF_TEST_PORT||18765;
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox']});
 try{
  for(const [lang,viewport] of [['ru',{width:1600,height:900}],['en',{width:568,height:320}]]){
   const context=await browser.newContext({viewport});
   const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.goto(`http://127.0.0.1:${port}/index.html?test=1&review=1&level=9&lang=${lang}`);
   const frame=await page.waitForEvent('framenavigated',{predicate:f=>f.url().includes('scene.html'),timeout:6000}).catch(()=>page.frames().find(f=>f.url().includes('scene.html')));
   assert(frame);
   await frame.waitForFunction(()=>typeof helperSpeech!=='undefined'&&helperSpeech&&economyReady&&brandIntroFinished&&!gameIsPaused(),{},{timeout:20000});
   assert.equal(await frame.evaluate(()=>document.documentElement.lang),lang);
   await frame.evaluate(()=>{state.music=false;state.sfx=false;clearTimeout(roomEventTimer);$('roomEvent').classList.remove('show');clearTimeout(chefAnticTimer);helperSpeech.cancel();state.helperUntil.grandma=0;state.helperUntil.chef=0;render(true);});
   await frame.evaluate(()=>{helperSpeech.tick(0);helperSpeech.tick(9999999999999)});
   assert.equal(await frame.locator('#chefHelperDialogue').count(),1);
   assert.equal(await frame.locator('#chefHelperDialogue').isVisible(),false);
   for(const kind of ['grandma','chef']){
    const other=kind==='grandma'?'chef':'grandma',helperId=kind==='grandma'?'grandmaHelper':'chefHelper';
    await frame.evaluate(({kind,other})=>{state.helperUntil[kind]=Date.now()+60000;state.counts[kind]=1;state.helperUntil[other]=0;render(true);helperSpeech.cancel()},{kind,other});
    await frame.waitForFunction(id=>$ (id).classList.contains('visible')&&$(id).complete&&$(id).naturalWidth&&parseFloat(getComputedStyle($(id)).opacity)>.6,helperId);
    await frame.evaluate(()=>{helperSpeech.tick();helperSpeech.tick(helperSpeech.due)});
    await frame.waitForFunction(()=>!$('chefHelperDialogue').hidden&&getComputedStyle($('chefHelperDialogue')).display!=='none');
    const info=await frame.evaluate(()=>{const e=$('chefHelperDialogue'),r=e.getBoundingClientRect(),g=document.querySelector('.game').getBoundingClientRect();return {speaker:e.dataset.speaker,title:e.querySelector('b').textContent,body:e.querySelector('span').textContent,inside:r.left>=g.left&&r.right<=g.right&&r.top>=g.top&&r.bottom<=g.bottom,background:getComputedStyle(e).backgroundColor,events:getComputedStyle(e).pointerEvents} });
    assert.equal(info.speaker,kind);assert.equal(info.title,({ru:{grandma:'Бабушка',chef:'Повар'},en:{grandma:'Grandma',chef:'Cook'}})[lang][kind]);assert(info.body.length>10);assert(info.inside);assert.equal(info.background,kind==='grandma'?'rgb(255, 242, 207)':'rgb(231, 242, 247)');assert.equal(info.events,'none');
    if(kind==='grandma'){
      await frame.evaluate(()=>showPanel('settings'));
      assert.equal(await frame.locator('#chefHelperDialogue').isVisible(),false);
      await frame.evaluate(()=>showPanel(null));
    }else{
      await frame.evaluate(()=>{handlePlatformPause();});
      assert.equal(await frame.locator('#chefHelperDialogue').isVisible(),false);
      await frame.evaluate(()=>{handlePlatformResume();clearTimeout(roomEventTimer);$('roomEvent').classList.remove('show')});
    }
    await frame.evaluate(()=>{helperSpeech.tick();helperSpeech.tick(helperSpeech.due)});
    assert.equal(await frame.locator('#chefHelperDialogue').isVisible(),true);
    await frame.evaluate(()=>EventDirector.begin('level',1000));
    assert.equal(await frame.locator('#chefHelperDialogue').isVisible(),false);
    await frame.evaluate(()=>EventDirector.end('level'));
    await frame.evaluate(()=>{helperSpeech.tick();helperSpeech.tick(helperSpeech.due);showCatThought('happy','test')});
    assert.equal(await frame.locator('#chefHelperDialogue').isVisible(),false);
    await frame.evaluate(()=>{$('catThought').classList.remove('show');clearTimeout(thoughtTimer);helperSpeech.cancel()});
    // Hide the rendered character even with an active helper count.
    await frame.evaluate(id=>{$(id).style.visibility='hidden';helperSpeech.tick();helperSpeech.tick(9999999999999)},helperId);
    assert.equal(await frame.locator('#chefHelperDialogue').isVisible(),false);
    await frame.evaluate(id=>{$(id).style.visibility='';helperSpeech.cancel()},helperId);
    console.log(`${lang} ${viewport.width}x${viewport.height}: ${kind} bubble localized/contained, no overlapping UI/major/pause/cat thought: PASS`);
   }
   assert.deepEqual(errors,[]);await context.close();
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
