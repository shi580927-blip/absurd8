const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const P=require('../chef-prop-scenes.js');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const game=read('game.js'),html=read('scene.html');
assert(html.indexOf('chef-prop-scenes.js')>0&&html.indexOf('chef-prop-scenes.js')< html.indexOf('src="game.js'));
for(const [id,expected,minLevel] of [
 ['vase',['look','push','break','smug'],6],['chair',['scratch','fluff','groom','smug','leave'],9]
]){
 assert.match(game,new RegExp(id+':{[\\s\\n]+enabled:true,minLevel:'+minLevel+',type:'));
 const timeline=[];
 for(let t=0;t<=P.duration[id];t+=10){
   const f=P.sample(id,t);
   assert(game.includes(f.key+':{x:'));
   assert(f.p>=0&&f.p<=1&&f.alpha>=0&&f.alpha<=1&&f.pivot>=0&&f.pivot<=1);
   if(timeline.at(-1)!==f.phase)timeline.push(f.phase);
 }
 assert.deepEqual(timeline,expected);
 assert.equal(P.sample(id,0).alpha,0); assert.equal(P.sample(id,P.duration[id]).alpha,0);
 const preset=P.sample(id,0,true);
 assert.deepEqual(preset,P.sample(id,1000,true));assert.equal(preset.burst,null);
 assert.equal(preset.dx,0);assert.equal(preset.alpha,1);
 for(const reduced of [false,true]){
   const ms=P.clock(id,reduced);
   ms(0,false);assert.equal(ms(80,false).elapsed,80);
   assert.equal(ms(61000,true).elapsed,80);
   assert.equal(ms(62000,false).elapsed,80);
   let result;
   for(let time=62016;time<=68000;time+=16)result=ms(time,false);
   assert.equal(result.done,true);
   assert.equal(result.elapsed,reduced?1000:P.duration[id]);
 }
}
assert.equal(P.sample('unknown',0),null);
console.log('PASS vase/chair phase order, sprite references, reduced motion and pause/resume');
