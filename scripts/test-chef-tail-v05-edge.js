// Canvas edge correction is scoped to the six right-facing drawings.
const assert=require('node:assert/strict');
const Tail=require('../chef-tail-v05.js'),data=require('../assets/images/antics/tail-v05/KS-tail-animation-v05-atlas.json');
const width=15,height=15,pixels=new Uint8ClampedArray(width*height*4);
const alpha=(x,y)=>pixels[(y*width+x)*4+3];
const set=(x,y,a)=>{const i=(y*width+x)*4;pixels.set([87,44,20,a],i)};
set(5,5,220);set(5,6,180);set(7,5,150);set(7,6,120);set(8,5,110);set(9,5,50);set(13,13,220);set(12,13,90);
const rgb=Array.from(pixels);
Tail.cleanRightEdge(pixels,width,height);
assert.equal(alpha(5,5),220);assert.equal(alpha(5,6),180);assert.equal(alpha(7,5),150);
assert.equal(alpha(7,6),Math.round(120*(3-Math.sqrt(5))));
assert.equal(alpha(8,5),0);assert.equal(alpha(9,5),0);
assert.equal(alpha(13,13),220);assert.equal(alpha(12,13),90,'isolated opaque whisker keeps its local antialias');
for(let i=0;i<pixels.length;i++)if(i%4!==3)assert.equal(pixels[i],rgb[i],'RGB never modified by edge algorithm');
const atlas={},calls=[];
global.document={createElement(type){assert.equal(type,'canvas');return {getContext(type){assert.equal(type,'2d');const image={data:new Uint8ClampedArray(512*512*4)};return {drawImage:(...a)=>calls.push(a),getImageData:()=>image,putImageData:(p,x,y)=>{assert.equal(p,image);assert.equal(x,0);assert.equal(y,0)}}}}}};
const result=Tail.prepareRightCels(atlas,data.frames);
const keys=['right0','right1','right2','right3','right4','right5'];
assert.deepEqual(Object.keys(result),keys);assert.equal(calls.length,6);
for(let i=0;i<keys.length;i++){const f=data.frames[keys[i]];assert.deepEqual(calls[i],[atlas,f.x,f.y,f.w,f.h,0,0,f.w,f.h]);assert.equal(result[keys[i]].width,512);assert.equal(result[keys[i]].height,512)}
assert.equal(result.spin0,undefined);assert.equal(result.left0,undefined);assert.equal(result.catch5,undefined);
console.log('PASS Tail V05 right-only Canvas preparation; opaque/whisker seeds and immediate antialias preserved; halo removed, RGB unchanged.');
