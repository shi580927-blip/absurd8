const fs=require('fs');
const vm=require('vm');
const path=require('node:path');
const ChefEconomy=require('../live-chef-economy');

function createElement(){
  const classes=new Set(),handlers=new Map();
  return {
    style:{setProperty(){},getPropertyValue(){return''},removeProperty(){}},
    classList:{add(...names){names.forEach(name=>classes.add(name))},remove(...names){names.forEach(name=>classes.delete(name))},toggle(name,on){if(on===undefined)on=!classes.has(name);on?classes.add(name):classes.delete(name);return on},contains(name){return classes.has(name)}},
    append(){},appendChild(){},replaceChildren(){this.children=[]},removeAttribute(){},closest(){return null},children:[],dataset:{},hidden:false,paused:true,volume:0,currentTime:0,
    setAttribute(){},getAttribute(){return''},addEventListener(event,fn){handlers.set(event,fn)},removeEventListener(event){handlers.delete(event)},click(){handlers.get('click')?.({target:this})},
    querySelector(){return createElement()},querySelectorAll(){return[]},focus(){},remove(){},
    play(){this.paused=false;return Promise.resolve()},pause(){this.paused=true},cloneNode(){return createElement()},canPlayType(){return'probably'},
    getBoundingClientRect(){return{left:0,top:0,right:720,bottom:900,width:720,height:900}},getContext(){return{setTransform(){},clearRect(){},drawImage(){},save(){},restore(){},beginPath(){},moveTo(){},quadraticCurveTo(){},stroke(){}}}
  };
}

function run(language,options={}){
  const elements=new Map();
  const get=id=>{if(!elements.has(id))elements.set(id,createElement());return elements.get(id)};
  const document={
    documentElement:createElement(),head:createElement(),visibilityState:'visible',title:'',
    getElementById:get,createElement,addEventListener(){},
    querySelector(selector){return options.runtimeRoot&&selector==='.game'?get('game'):createElement()},querySelectorAll(){return[]}
  };
  const storage=new Map();if(options.save)storage.set(options.test===false?'absurd8-save':'absurd8-test-save',JSON.stringify(options.save));
  const context={
    console,ChefEconomy,performance:{now:()=>0},requestAnimationFrame(){return 1},cancelAnimationFrame(){},matchMedia:()=>({matches:false}),ResizeObserver:function(){return{observe(){}}},document,window:{},location:{search:options.query??`?${options.test===false?'':'test=1&'}lang=${language}`,reload(){}},
    localStorage:{getItem:key=>storage.get(key)||null,setItem:(key,value)=>storage.set(key,value),removeItem:key=>storage.delete(key)},
    Audio:function(){return createElement()},Image:function(){return createElement()},MutationObserver:function(){return{observe(){}}},
    URLSearchParams,setTimeout(){return 1},clearTimeout(){},setInterval(){return 1},clearInterval(){},addEventListener(){},
    innerWidth:1280,innerHeight:900,navigator:{clipboard:{writeText:async()=>{}}},prompt(){},Math,Date,JSON
  };
  if(options.authored)context.ChefAuthoredScenes=options.authored;
  context.window=context;context.parent=context;
  vm.createContext(context);
  if(options.runtimeRoot){
    // Packaged smoke: execute exact extracted frontend scripts in scene.html order.
    // Do not seed the source-tree economy module; a missing packaged module must fail.
    delete context.ChefEconomy;
    const root=path.resolve(options.runtimeRoot),html=fs.readFileSync(path.join(root,'scene.html'),'utf8');
    const modules=[...html.matchAll(/<script\b[^>]*\bsrc="([^"]+)"[^>]*>/gi)].map(match=>match[1].split('?')[0]);
    if(!modules.includes('game.js'))throw Error('Missing game.js entry point');
    for(const src of modules){if(!/^[a-zA-Z0-9._-]+\.js$/.test(src))throw Error('Unexpected packaged script '+src);vm.runInContext(fs.readFileSync(path.join(root,src),'utf8'),context,{filename:src})}
  }else vm.runInContext(fs.readFileSync('game.js','utf8'),context,{filename:'game.js'});
  if(document.documentElement.lang!==language)throw new Error(`Expected ${language}, got ${document.documentElement.lang}`);
  const expected=language==='en'?'FEED':'ПОКОРМИТЬ';
  if(get('feedLabel').textContent!==expected)throw new Error(`Expected ${expected}, got ${get('feedLabel').textContent}`);
  if(language==='en'&&/[А-Яа-яЁё]/.test(get('level').textContent))throw new Error(`Level is not translated: ${get('level').textContent}`);
  return {context,storage,get,run:source=>vm.runInContext(source,context)};
}

if(require.main===module){run('ru');run('en');console.log('Localization smoke test passed for ru and en.')}
module.exports=run;
