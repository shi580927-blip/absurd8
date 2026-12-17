const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const B=require('../chef-butterfly.js');
const bounds={stalk:[1774,887],antics:[2025,2922]};
for(const [atlas,x,y,w,h] of Object.values(B.frames)){
  const [maxX,maxY]=bounds[atlas];assert(w>0&&h>0&&x>=0&&y>=0&&x+w<=maxX&&y+h<=maxY);
}
for(const [w,h] of [[1320,710],[540,248],[320,160]])for(const ratio of [.10,.48,.90]){
 const geom={w,h,homeX:w*ratio,floor:h*.89};
 const samples=Array.from({length:Math.floor(B.duration/20)+1},(_,i)=>B.sample(i*20,geom));
 assert.deepEqual([...new Set(samples.map(s=>s.phase))],['notice','stalk','pounce','escape','settle']);
 assert.equal(samples[0].cat.x,samples.at(-1).cat.x);
 assert.ok(Math.max(...samples.map(s=>s.cat.x))-Math.min(...samples.map(s=>s.cat.x))>w*.24);
 assert.ok(Math.min(...samples.map(s=>s.cat.y))<geom.floor-h*.12);
 assert.ok(samples.every(s=>s.cat.x>0&&s.cat.x<w&&s.cat.y>0&&s.cat.y<h&&s.wing.x>0&&s.wing.x<w&&s.wing.y>0&&s.wing.y<h&&B.frames[s.cat.pose]));
 assert.deepEqual(B.sample(0,geom,true),B.sample(1000,geom,true),'Reduced motion must stay still.');
 for(let i=1;i<samples.length;i++){
   const a=samples[i-1],b=samples[i];
   assert(Math.abs(a.cat.x-b.cat.x)<w*.026);
   assert(Math.abs(a.wing.x-b.wing.x)<w*.03);
 }
}
const clock=B.clock();
assert.deepEqual(clock(0,false),{elapsed:0,done:false});
assert.equal(clock(67,false).elapsed,67);
assert.equal(clock(30000,true).elapsed,67);
assert.equal(clock(50000,false).elapsed,67);
assert.equal(clock(70000,false).elapsed,157);
let out;
for(let n=70000;n<76000;n+=16)out=clock(n,false);
assert.deepEqual(out,{elapsed:B.duration,done:true});
const reduced=B.clock(true);
for(let n=0;n<1500;n+=16)out=reduced(n,false);
assert.deepEqual(out,{elapsed:B.reducedDuration,done:true});
const scene=fs.readFileSync(path.join(__dirname,'../scene.html'),'utf8');
assert(scene.indexOf('chef-butterfly.js')>0&&scene.indexOf('chef-butterfly.js')<scene.indexOf('src="game.js'));
console.log('PASS butterfly phases, room bounds, pause/resume, reduced motion, and script wiring');
