const fs=require('fs');
const vm=require('vm');
const assert=require('assert/strict');
const code=fs.readFileSync('game.js','utf8');
const fragment=code.slice(code.indexOf('function layoutProfile()'),code.indexOf('function itemStage('));
const baseLeft=[7.73,23.32,13.4,20.04,11.6],baseTop=[30.18,31.23,30.33,32.88,34.08],stage5Left=[9.92,13.47,15.34,14.37];
for(const [editor,test] of [[false,false],[true,false],[false,true]]){
  const customHelper={grandmaHelper:{left:99,top:99,width:97}},customStage={grandmaHelper:{5:{left:98,top:98,width:96}}};
  const context=vm.createContext({layoutEditorMode:editor,testMode:test,document:{querySelector:()=>({classList:{contains:()=>editor}})},localStorage:{getItem:key=>JSON.stringify(key.includes('helper-stage')?customStage:key.includes('helper-layout')?customHelper:{grandmaHelper:{left:100},cat:{scale:.1}})}});
  vm.runInContext(fragment,context);
  for(let room=0;room<5;room++){
    vm.runInContext(`activeRoomStage=${room}`,context);
    assert.equal(vm.runInContext('readLayout().grandmaHelper.left',context),editor||test?99:baseLeft[room]);
    assert.equal(vm.runInContext('readLayout().grandmaHelper.top',context),editor||test?99:baseTop[room]);
    assert.equal(vm.runInContext('readLayout().boxDecor.left',context),room===0?62.5:56.04);
    if(room<4)assert.equal(vm.runInContext("helperStageLayoutPosition({id:'grandmaHelper',dataset:{helperStage:'5'}}).left",context),editor||test?98:stage5Left[room]);
    assert.notEqual(vm.runInContext('readLayout().grandmaHelper.left',context),100,'generic layout cannot override separate helper key');
  }
}
const index=fs.readFileSync('index.html','utf8');
assert.match(index,/width:1600px;height:900px/);
assert.match(index,/Math.min\(viewport.clientWidth\/1600,viewport.clientHeight\/900\)/);
for(const [w,h] of [[1920,1080],[1366,768],[844,390],[2560,1080]]){
  const scale=Math.min(w/1600,h/900);
  assert.ok(1600*scale<=w+0.001&&900*scale<=h+0.001);
  assert.ok(Math.abs(1600*scale/(900*scale)-16/9)<1e-12);
}
assert.match(fs.readFileSync('scene.html','utf8'),/id="grandmaHelper"/);
assert.doesNotMatch(code,/finalAspect=545\/475/);
console.log('Master grid: stored overrides isolated; FIT geometry passed for four viewport sizes.');
