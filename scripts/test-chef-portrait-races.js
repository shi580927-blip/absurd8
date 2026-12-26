// Exercise the actual popup functions with intentionally slow image loads and old pixels.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync(require('node:path').join(__dirname,'..','game.js'),'utf8');
function harness(){
  let now=0,seq=0,pixel=null,draws=[],requests=[],timers=new Map(),rafs=new Map();
  class ImageMock{
    constructor(){this.complete=false;this.naturalWidth=0;this.naturalHeight=0;this.listeners=[];requests.push(this)}
    addEventListener(event,fn){if(event==='load')this.listeners.push(fn)}
    resolve(w=1254,h=1254){this.naturalWidth=w;this.naturalHeight=h;this.complete=true;for(const f of this.listeners.splice(0))f()}
  }
  const elements=new Map(),get=id=>{
    if(!elements.has(id)){
      let cls=new Set();const style=new Map();
      const el={dataset:{},hidden:false,src:'previous.webp',textContent:'',width:384,height:288,style:{setProperty:(k,v)=>style.set(k,v),removeProperty:k=>style.delete(k)},
        setAttribute(){},classList:{add:(...args)=>args.forEach(a=>cls.add(a)),remove:(...args)=>args.forEach(a=>cls.delete(a)),contains:k=>cls.has(k)},
        getContext:()=>({clearRect(){pixel=null},drawImage(art,...rest){pixel=art.src;draws.push({art,rest})}})};
      Object.defineProperty(el,'className',{get:()=>[...cls].join(' '),set:v=>{cls=new Set(v.split(/\s+/))}});
      elements.set(id,el)
    }
    return elements.get(id)
  };
  const assets={openingPortrait:{src:'opening.webp',naturalWidth:512,naturalHeight:512},portrait:{src:'final.webp',naturalWidth:512,naturalHeight:512},timeline:{openingPortrait:{text:['Открытие','Opening']},portrait:{text:['Финал','Final']}}};
  const sheet={url:'sheet.webp',width:760,height:760},c={console,Math,Image:ImageMock,window:null,performance:{now:()=>now},document:{querySelector:()=>get('game')},$ :get,L:(ru,en)=>ru,helperSpeech:null,chefAnticRunning:false,lastChefAnticId:'slippers',chefAuthoredAssets:{slippers:assets},chefAntics:{tail:{type:'tail-v05',closing:['Хвост','Tail']}},chefTailV05Assets:{portrait:{src:'tail.webp',naturalWidth:260,naturalHeight:270}},
    clearTimeout:id=>timers.delete(id),setTimeout:(fn,delay)=>{timers.set(++seq,{fn,at:now+delay});return seq},
    requestAnimationFrame:fn=>{rafs.set(++seq,fn);return seq},cancelAnimationFrame:id=>rafs.delete(id),matchMedia:()=>({matches:false}),
    ChefReactionFrames:{sheets:{one:sheet},tracks:{happy:{sheet:'one'}},nextMicroAt:()=>15,frameAt:()=>[0,0,760,760]}};
  c.window=c;vm.createContext(c);const run=code=>vm.runInContext(code,c);
  run(source.slice(source.indexOf('let thoughtTimer,'),source.indexOf('function maybeChefTapReaction(')));
  run(source.slice(source.indexOf('function showChefTailV05Portrait(){'),source.indexOf('// Authored 24fps cue sheet:')));
  run(source.slice(source.indexOf('function showChefAuthoredPortrait('),source.indexOf('function stopChefFurPurr(')));
  return {c,get,run,requests,draws,timers,rafs,assets,pixel:()=>pixel,advance:ms=>{now+=ms;for(const[id,t] of [...timers])if(t.at<=now&&timers.delete(id))t.fn()},shown:()=>get('catThought').classList.contains('show')};
}
// First cold hunting face: previous img was still assigned. It stays hidden until the new decoded pixels exist.
{
  const h=harness();h.get('catThought').classList.add('show');
  h.run("showCatThought('hunting','Охота')");assert(!h.shown());assert(h.get('catThoughtImage').hidden);assert(h.get('catReactionPortrait').hidden);
  assert.equal(h.requests.length,1);h.requests[0].resolve();assert(h.shown());assert.equal(h.pixel(),h.requests[0].src);
  assert.equal(h.get('catThoughtText').textContent,'Охота');h.advance(4000);assert(!h.shown());assert.equal(h.pixel(),null);
}
// A load from a previous idle request is not allowed to paint after the scene has taken the overlay.
{
  const h=harness();h.run("showCatThought('hunting','устаревшая охота')");
  h.run("chefAnticRunning=true;showChefAuthoredPortrait(chefAuthoredAssets.slippers,{opening:true})");
  assert(h.shown());assert.equal(h.pixel(),'opening.webp');assert(h.get('catThoughtImage').hidden);
  h.run('hideChefAuthoredPortrait()');assert(!h.shown());assert.equal(h.pixel(),null);
  h.run('showChefAuthoredPortrait(chefAuthoredAssets.slippers)');assert.equal(h.pixel(),'final.webp');assert(h.shown());
  h.requests[0].resolve();assert.equal(h.pixel(),'final.webp');assert.equal(h.get('catThoughtText').textContent,'Финал');
  h.run("showCatThought('hunting','не должен перекрывать')");assert.equal(h.pixel(),'final.webp');assert.equal(h.get('catThoughtText').textContent,'Финал');
  h.run('hideChefAuthoredPortrait();chefAnticRunning=false;showChefTailV05Portrait()');assert.equal(h.pixel(),'tail.webp');assert.equal(h.get('catThoughtText').textContent,'Хвост');
  assert.equal(h.get('catReactionPortrait').width,260);assert(h.get('catThoughtImage').hidden);
  h.run('hideChefTailV05Portrait()');assert(!h.shown());assert.equal(h.pixel(),null);
}
// Two overlapping cold requests, second resolves first. A late first request is discarded.
{
  const h=harness();h.run("showCatThought('hunting','first');showCatThought('trash','second')");
  h.requests[1].resolve();assert.equal(h.pixel(),h.requests[1].src);h.requests[0].resolve();assert.equal(h.pixel(),h.requests[1].src);
  assert.equal(h.get('catThoughtText').textContent,'second');h.advance(4000);assert(!h.shown());
}
// A very late face won't flash at the tail of old scene; cache means next request can use it immediately.
{
  const h=harness();h.run("showCatThought('hunting','late')");h.advance(1200);h.requests[0].resolve();
  assert(!h.shown());assert.equal(h.pixel(),null);h.run("showCatThought('hunting','now')");assert(h.shown());assert.equal(h.get('catThoughtText').textContent,'now');
}
// Atlas animation resets authored canvas size. A cancelled old RAF cannot paint over a new authored face.
{
  const h=harness();h.run("showChefAuthoredPortrait(chefAuthoredAssets.slippers);hideChefAuthoredPortrait();getChefPortraitImage('one')");
  h.requests[0].resolve(760,760);h.run("showCatThought('happy','hello')");
  assert.equal(h.get('catReactionPortrait').width,384);assert.equal(h.get('catReactionPortrait').height,288);assert.equal(h.pixel(),'sheet.webp');
  const stale=[...h.rafs.values()][0];h.run("showChefAuthoredPortrait(chefAuthoredAssets.slippers)");
  stale(100);assert.equal(h.pixel(),'final.webp');assert.equal(h.get('catThoughtText').textContent,'Финал');
}
console.log('PASS cold static face: hide until decoded, stale overlap, very late load discard, authored opening→final→tail pixels, old RAF cancelled, atlas dimensions restored.');
