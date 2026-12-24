// Actual index.html → scene iframe → Settings clicks. WebAudio and audio fetches
// are simulated so the test is deterministic and plays no audio.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox']});
 try{
  const context=await browser.newContext({viewport:{width:1600,height:900}});
  await context.addInitScript(()=>{
   const pendingResumes=[],pendingDecodes=[],playing=[],sources=[];let resumeOpen=false,decodeOpen=false;
   const nativeFetch=window.fetch.bind(window);
   window.fetch=(url,options)=>String(url).includes('assets/audio/')?Promise.resolve(new Response(new Uint8Array([String(url).includes('chef-theme.')?1:0]))):nativeFetch(url,options);
   class FakeContext{
    constructor(){this.state='suspended';this.destination={}}
    get currentTime(){return performance.now()/1000}
    resume(){if(resumeOpen){this.state='running';return Promise.resolve()};return new Promise(resolve=>pendingResumes.push(()=>{this.state='running';resolve()}))}
    decodeAudioData(bytes){const buffer={music:new Uint8Array(bytes)[0]===1,duration:60};return !buffer.music||decodeOpen?Promise.resolve(buffer):new Promise(resolve=>pendingDecodes.push(()=>resolve(buffer)))}
    createBufferSource(){let s={connect(){},disconnect(){},start(){sources.push(s);playing.push(s)},stop(){const i=playing.indexOf(s);if(i>=0)playing.splice(i,1)}};return s}
    createGain(){return {gain:{value:0},connect(){},disconnect(){}}}
   }
   window.AudioContext=window.webkitAudioContext=FakeContext;
   window.__musicFake={release(){resumeOpen=decodeOpen=true;pendingResumes.splice(0).forEach(f=>f());pendingDecodes.splice(0).forEach(f=>f())},active:()=>playing.filter(x=>x.buffer.music).length,starts:()=>sources.filter(x=>x.buffer.music).length,lateEnded(i){const music=sources.filter(x=>x.buffer.music);music[i].onended?.()}};
  });
  const page=await context.newPage(),errors=[];page.on('pageerror',error=>errors.push(error.message));
  await page.route('**/sdk.js',route=>route.fulfill({status:200,contentType:'application/javascript',body:''}));
  await page.goto(`http://127.0.0.1:${process.env.CHEF_TEST_PORT||18776}/index.html?test=1&level=9&lang=ru`);
  const frame=await page.waitForEvent('framenavigated',{predicate:f=>f.url().includes('scene.html'),timeout:6000}).catch(()=>page.frames().find(f=>f.url().includes('scene.html')));
  assert(frame);await frame.waitForFunction(()=>economyReady&&brandIntroFinished&&!gameIsPaused(),{},{timeout:20000});
  const open=frame.locator('#openSettings'),toggle=frame.locator('#toggleMusic');
  await open.click();assert.equal(await toggle.locator('strong').textContent(),'ВКЛ');
  await toggle.click();assert.equal(await toggle.locator('strong').textContent(),'ВЫКЛ');
  await frame.evaluate(()=>window.__musicFake.release());await page.waitForTimeout(100);
  assert.equal(await frame.evaluate(()=>__musicFake.starts()),0,'OFF during pending resume and decoding prevents the delayed start');
  await toggle.click();await frame.waitForFunction(()=>__musicFake.active()===1);
  assert.equal(await toggle.locator('strong').textContent(),'ВКЛ');assert.equal(await frame.evaluate(()=>__musicFake.starts()),1);
  await toggle.click();assert.equal(await frame.evaluate(()=>__musicFake.active()),0);
  await toggle.click();await frame.waitForFunction(()=>__musicFake.active()===1);
  assert.equal(await frame.evaluate(()=>__musicFake.starts()),2);
  await frame.evaluate(()=>__musicFake.lateEnded(0));assert.equal(await frame.evaluate(()=>backgroundMusic.paused),false);
  await toggle.click();assert.equal(await frame.evaluate(()=>__musicFake.active()),0,'OFF still stops the new source after a stale ended callback');
  assert.equal(await toggle.locator('strong').textContent(),'ВЫКЛ');assert.equal(await frame.evaluate(()=>JSON.parse(localStorage.getItem('absurd8-test-save')).music),false);
  assert.deepEqual(errors,[]);
  console.log('PASS actual index.html/scene Settings: pending OFF, ON, rapid OFF/ON, stale ended, final OFF, saved preference, no page errors.');
  await context.close();
 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
