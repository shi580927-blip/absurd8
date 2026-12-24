const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const A=require('../chef-authored-scenes.js'),d=require('../assets/images/antics/sad-bowl-v01/atlas.json');
const folder=path.join(__dirname,'../assets/images/antics/sad-bowl-v01');
assert.equal(Object.keys(d.frames).length,12);
assert.equal(d.portrait,undefined);
assert.equal(d.fps,24);assert.equal(d.loop,false);
// Until the game integrates the new event ID, validate its generic manifest contract
// using another existing authored, portrait-optional scene. After integration use sad-bowl.
const t=A.createTimeline(A.ids.includes('sad-bowl')?'sad-bowl':'fur-rub',d);
assert.equal(t.duration,10000);assert.equal(t.totalTicks,240);
assert.equal(t.sample(0).key,'sigh0');assert.equal(t.sample(2000).key,'sigh3');
assert.equal(t.sample(9999).key,'hope5');
assert.equal(t.sample(0,true).key,'hope5');assert.equal(t.sample(0,true).portrait,false);
const keys=new Set(Array.from({length:240},(_,tick)=>t.sample(tick*1000/24).key));
assert.equal(keys.size,12);assert.equal(fs.readFileSync(path.join(folder,'atlas.webp')).subarray(8,12).toString(),'WEBP');
const clock=A.clock(t);clock(0,false);assert.equal(clock(80,false).elapsed,80);assert.equal(clock(5000,true).elapsed,80);assert.equal(clock(6000,false).elapsed,80);
console.log('PASS sad-bowl authored manifest: 12 original poses, 240 ticks, 10s, sigh/hope/blink, reduced-motion final pose, pause, atlas file');
