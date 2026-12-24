const assert=require('node:assert/strict');
const {createScheduler,lines,names,defaults}=require('../chef-helper-speech.js');
let enabled=true,speakers=['grandma','chef'],shown=[],hidden=0,move=true;
const scheduler=createScheduler({eligible:()=>enabled,available:()=>speakers,
  show:(kind,line,name)=>shown.push([kind,line,name]),hide:()=>hidden++,
  move:()=>move,random:()=>0,timing:{initialMin:10,initialMax:10,repeatMin:20,repeatMax:20,duration:3}});
assert.equal(Object.values(lines).flat().length,17);
assert.deepEqual(names,{grandma:['Бабушка','Grandma'],chef:['Повар','Cook']});
assert.equal(defaults.duration,3000);assert(defaults.repeatMin>=60000);
scheduler.tick(0);assert.equal(scheduler.due,10);
scheduler.tick(9);assert.equal(shown.length,0);
assert.equal(scheduler.tick(10),true);
assert.equal(scheduler.active,'grandma');assert.deepEqual(shown[0],['grandma',lines.grandma[0],names.grandma]);
scheduler.tick(11);assert.equal(shown.length,1);
scheduler.tick(13);assert.equal(hidden,1);assert.equal(scheduler.active,null);assert.equal(scheduler.due,33);
assert.equal(scheduler.tick(32),false);assert.equal(scheduler.tick(33),true);
assert.equal(scheduler.active,'chef');assert.equal(shown.length,2);
enabled=false;scheduler.tick(34);assert.equal(scheduler.active,null);assert.equal(hidden,2);assert.equal(scheduler.due,null);
enabled=true;scheduler.tick(100);assert.equal(scheduler.due,110);
assert.equal(scheduler.tick(110),true);assert.equal(scheduler.active,'grandma');assert.equal(shown[2][1],lines.grandma[1],'avoid immediate repeating line');
speakers=['chef'];scheduler.tick(111);assert.equal(scheduler.active,null);assert.equal(hidden,3);
scheduler.tick(131);assert.equal(scheduler.active,'chef');
move=false;scheduler.tick(132);assert.equal(scheduler.active,null);assert.equal(hidden,4);
scheduler.cancel();scheduler.cancel();assert.equal(hidden,4);
speakers=[];scheduler.tick(1000);assert.equal(scheduler.due,null);
assert.equal(scheduler.active,null);assert.equal(shown.length,4);
console.log('helper dialogue scheduler: only eligible helpers, 3 second visibility, no overlap, alternating speakers/lines, cancel on pause/hide/move, no backlog: PASS');

// Frequent minor events postpone, rather than starve, the idle speech clock.
let blocked=false,shownDuringMinor=0;
const minor=createScheduler({eligible:()=>true,available:()=>['grandma'],temporarilyBlocked:()=>blocked,show:()=>{shownDuringMinor++;return true},hide(){},random:()=>0,timing:{initialMin:35,initialMax:35,repeatMin:75,repeatMax:75,duration:3,retry:12}});
minor.tick(0);blocked=true;minor.tick(20);assert.equal(minor.due,35);minor.tick(35);assert.equal(minor.due,47);blocked=false;minor.tick(47);assert.equal(shownDuringMinor,1);
console.log('helper dialogue minor events do not starve scheduled lines: PASS');
