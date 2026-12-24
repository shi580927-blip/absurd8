const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const R = require('../chef-reaction-frames.js');
for (const track of Object.values(R.tracks)) {
  const sheet = R.sheets[track.sheet];
  const bytes = fs.readFileSync(path.join(__dirname, '..', sheet.url));
  assert.equal(bytes.subarray(8,12).toString(), 'WEBP');
  let elapsed = 0;
  for (const frame of track.frames) {
    const [x,y,w,h,ms] = frame;
    assert(x>=0 && y>=0 && w>0 && h>0 && x+w<=sheet.width && y+h<=sheet.height && ms>0);
    assert.equal(R.frameAt(track, elapsed), frame);
    assert.equal(R.frameAt(track, elapsed+ms-1), frame);
    elapsed += ms;
  }
  assert.equal(R.frameAt(track, elapsed+1000), track.frames.at(-1));
  assert.equal(R.frameAt(track, 0, true), track.frames.at(-1));
}
assert.equal(R.moodReaction({hunger:35,mood:90}), 'pleading');
assert.equal(R.moodReaction({hunger:36,mood:44}), 'fussy');
assert.equal(R.moodReaction({hunger:36,mood:45}), null);
assert.equal(R.moodReaction({hunger:70,mood:74}), 'happy');
assert.equal(R.nextMicroAt(()=>0), 15);
assert.equal(R.nextMicroAt(()=>0.99999), 35);
console.log('PASS Chef reaction atlases, timing, reduced motion and thresholds');
// The approved hunting face must be the full portrait, not a crop of the full-body stalking atlas.
const source=fs.readFileSync(path.join(__dirname,'..','game.js'),'utf8');
assert(source.includes("const animated=reaction!=='hunting'&&paintChefPortrait(reaction,thought)"));
assert(source.includes("hunting:'assets/images/reactions/reaction-hunting.webp'"));
assert(fs.existsSync(path.join(__dirname,'..','assets/images/reactions/reaction-hunting.webp')));

const {runInNewContext}=require('node:vm');
const choose=runInNewContext(source.match(/function chooseThoughtSide[^\n]+/)[0]+';chooseThoughtSide');
assert.equal(choose(0),'from-left');assert.equal(choose(.499),'from-left');assert.equal(choose(.5),'from-right');assert.equal(choose(1),'from-right');
