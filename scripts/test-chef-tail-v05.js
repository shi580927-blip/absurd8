const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const Tail=require('../chef-tail-v05.js');
const base=path.join(__dirname,'..','assets','images','antics','tail-v05');
const data=JSON.parse(fs.readFileSync(path.join(base,'KS-tail-animation-v05-atlas.json'),'utf8'));
const timeline=Tail.createTimeline(data);
assert.equal(Tail.duration,297000/24);
assert.equal(Tail.portraitStart,10125);
assert.equal(Tail.portraitDuration,54000/24);
assert.deepEqual(timeline.anchor,{x:.5,y:.890625});
assert.equal(data.timeline.reduce((sum,cell)=>sum+cell.ticks,0),297);
assert.equal(Object.keys(data.frames).length,29);
assert.equal(fs.readFileSync(path.join(base,data.image)).subarray(8,12).toString(),'WEBP');
assert.equal(fs.readFileSync(path.join(base,data.portrait.image)).subarray(8,12).toString(),'WEBP');
for(let i=0;i<297;i++){
  const time=i*1000/24,shot=timeline.sample(time);
  assert.equal(shot.tick,i);assert(shot.frame.x>=0&&shot.frame.y>=0&&shot.frame.x+shot.frame.w<=3072&&shot.frame.y+shot.frame.h<=2560);
  assert.equal(shot.key==='outrage',i>=52&&i<70);
  assert.equal(shot.portrait,i>=243);
}
assert.equal(timeline.sample(10124.999).portrait,false);
assert.equal(timeline.sample(10125).portraitProgress,0);
assert.equal(timeline.sample(Tail.duration).portraitProgress,1);
assert.equal(timeline.sample(Tail.duration+1000).key,'catch5','never loops');
for(const reduced of [false,true]){
  const ms=Tail.clock(reduced),limit=reduced?Tail.portraitDuration:Tail.duration;
  assert.equal(ms(0,false).elapsed,0);assert.equal(ms(80,false).elapsed,80);
  assert.equal(ms(50000,true).elapsed,80);assert.equal(ms(60000,false).elapsed,80);
  let result;for(let t=60016;t<=74000;t+=16)result=ms(t,false);
  assert.equal(result.done,true);assert.equal(result.elapsed,limit);
  if(reduced){assert.equal(timeline.sample(0,true).key,'catch5');assert.equal(timeline.sample(0,true).portrait,true);assert.equal(timeline.sample(limit,true).portraitProgress,1)}
}
const html=fs.readFileSync(path.join(__dirname,'..','scene.html'),'utf8');
assert(html.indexOf('chef-tail-v05.js')>0&&html.indexOf('chef-tail-v05.js')<html.indexOf('src="game.js'));
const game=fs.readFileSync(path.join(__dirname,'..','game.js'),'utf8');
assert.match(game,/tail:\{\s+enabled:true,minLevel:7,type:'tail-v05'/);
assert.match(game,/closing:\['Хвост повержен\. Я великолепен\.',\s*'The tail is vanquished\. I am magnificent\.'\]/);
assert.match(game,/if\(antic\.type==='tail-v05'&&!cancelled\)\$\('phrase'\)\.textContent=L\(\.\.\.antic\.closing\)/);
const css=fs.readFileSync(path.join(__dirname,'..','style.css'),'utf8');
assert.match(game,/cat-thought tail-v05-portrait \$\{chooseThoughtSide\(\)\} show/);
assert.match(css,/\.game \.cat-thought\.tail-v05-portrait\{right:2%;left:auto;/);
assert.match(css,/\.game\.chef-tail-v05-portrait-active #phrase\{visibility:hidden\}/);
console.log('PASS Tail V05 297 ticks, 29 sprites, outrage 52–69, portrait 243–296, pause/resume, reduced motion, locale wiring, no loop.');
