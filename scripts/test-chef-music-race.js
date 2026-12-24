// Exercise the exact WebAudioTrack and Settings listener from game.js, with controllable
// AudioContext resume/decode/end events. No audio files or real playback are involved.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const game=fs.readFileSync(process.env.CHEF_GAME_PATH||require('node:path').join(__dirname,'..','game.js'),'utf8');
function deferred(){let resolve,reject;const promise=new Promise((a,b)=>{resolve=a;reject=b});return{promise,resolve,reject}}
const flush=()=>new Promise(resolve=>setImmediate(resolve));
function harness({suspended=false,bufferReady=false}={}){
 const running=new Set(),sources=[],gains=[],resume=deferred(),decode=deferred();let resumes=0,loads=0,musicClick,saves=0,settingsRenders=0;
 const context={state:suspended?'suspended':'running',currentTime:0,destination:{},resume(){resumes++;return resume.promise.then(()=>{this.state='running'})},
   createBufferSource(){let s={loop:false,buffer:null,start(when,offset){assert(!running.has(s));s.offset=offset;running.add(s);sources.push(s)},stop(){running.delete(s)},connect(){},disconnect(){s.disconnected=true},fireEnded(){running.delete(s);s.onended?.()}};return s},
   createGain(){const g={gain:{value:0},connect(){},disconnect(){g.disconnected=true}};gains.push(g);return g}};
 const c={console,audioContext:()=>context,loadWebAudioBuffer:()=>{loads++;return decode.promise},$:(id)=>{assert.equal(id,'toggleMusic');return{addEventListener:(type,handler)=>{assert.equal(type,'click');musicClick=handler}}},state:{music:true},gameIsPaused:()=>false,MUSIC_VOLUME:.42,musicRampTimer:null,duckRestoreTimer:null,clearInterval(){},clearTimeout(){},renderSettings(){settingsRenders++},save(){saves++}};
 vm.createContext(c);const run=code=>vm.runInContext(code,c);
 run(game.slice(game.indexOf('class WebAudioTrack{'),game.indexOf("const soundExt='mp3';"))+';globalThis.backgroundMusic=new WebAudioTrack("test-music");backgroundMusic.loop=true;');
 const ensure=game.match(/^function ensureMusic\(\).*$/m),toggle=game.match(/^\$\('toggleMusic'\)\.addEventListener\('click'.*$/m);assert(ensure&&toggle);run(ensure[0]+'\n'+toggle[0]);
 const track=c.backgroundMusic,buffer={duration:30};if(bufferReady)track._buffer=buffer;
 return {context,track,running,sources,gains,click:()=>musicClick(),isOn:()=>c.state.music,ensure:()=>run('ensureMusic()'),resume,decode,buffer,countResume:()=>resumes,countLoad:()=>loads,saves:()=>saves,settingsRenders:()=>settingsRenders};
}
(async()=>{
 // Unlock/ensureMusic can both request playback while suspended. Only one start survives.
 {
  const h=harness({suspended:true});const a=h.track.play(),b=h.track.play();h.ensure();
  assert.equal(h.countResume(),1,'one context resume for all concurrent play calls');h.resume.resolve();await flush();assert.equal(h.countLoad(),1,'one pending decode per track');
  h.decode.resolve(h.buffer);await Promise.all([a,b]);assert.equal(h.sources.length,1);assert.equal(h.running.size,1);assert.equal(h.track.paused,false);
  h.click();assert.equal(h.isOn(),false);assert.equal(h.running.size,0);assert.equal(h.track.paused,true);assert.equal(h.saves(),1);assert.equal(h.settingsRenders(),1);
 }
 // Switch OFF while resume or decode is pending. The completed operation must not start a source.
 for(const suspended of [true,false]){
  const h=harness({suspended});const a=h.track.play();h.ensure();h.click();assert.equal(h.isOn(),false);h.resume.resolve();h.decode.resolve(h.buffer);await a;await flush();
  assert.equal(h.sources.length,0,`cancel pending ${suspended?'resume':'decode'} on Settings OFF`);assert.equal(h.track.paused,true);
 }
 // Rapid off/on while decode pending. A superseded request cannot create or clear a newer source.
 {
  const h=harness();const stale=h.track.play();h.click();h.click();h.ensure();h.ensure();h.decode.resolve(h.buffer);await stale;await flush();
  assert.equal(h.isOn(),true);assert.equal(h.sources.length,1);assert.equal(h.running.size,1);assert.equal(h.track.paused,false);
  h.click();assert.equal(h.running.size,0);
 }
 // Normal stop/resume must keep the seek offset and disconnect both old nodes;
 // a delayed old onended must neither end the new track nor lose its gain.
 {
  const h=harness({bufferReady:true});let ended=0;h.track.addEventListener('ended',()=>ended++);await h.track.play();const first=h.sources[0],gain=h.gains[0];h.context.currentTime=12.25;
  h.click();assert.equal(h.track.currentTime,12.25);assert.equal(first.disconnected,true);assert.equal(gain.disconnected,true);
  h.click();await flush();const next=h.sources[1];assert.equal(next.offset,12.25);first.fireEnded();assert.equal(h.track._source,next);assert.equal(h.track.paused,false);assert.equal(ended,0);
  h.track.volume=.19;assert.equal(h.gains[1].gain.value,.19,'stale ended does not drop the new gain');h.click();assert.equal(h.running.size,0);assert.equal(h.track.paused,true);
  // User's next Settings ON still works and normal natural completion clears exactly once.
  h.click();await flush();h.sources[2].fireEnded();assert.equal(h.track.paused,true);assert.equal(ended,1);assert.equal(h.track.currentTime,0);
 }
 // A canceled failure must not emit a spurious error, but an active decode failure still does.
 {
  const h=harness();let errors=0;h.track.addEventListener('error',()=>errors++);const pending=h.track.play();h.track.pause();h.decode.reject(new Error('canceled'));await pending;assert.equal(errors,0);
  const a=harness();a.track.addEventListener('error',()=>errors++);const active=a.track.play();a.decode.reject(new Error('decode'));await assert.rejects(active,/decode/);assert.equal(errors,1);
 }
 console.log('PASS WebAudioTrack + actual Settings listener: duplicate play, pending resume/decode OFF, rapid OFF/ON, stale ended, offset/gain/stop/resume, and cancellation errors.');
})().catch(error=>{console.error(error);process.exitCode=1});
