/* Occasional, non-blocking room-helper dialogue. No economic or save-state effects. */
(function(root,factory){
  const api=factory();
  if(typeof module==='object'&&module.exports)module.exports=api;
  if(root)root.ChefHelperSpeech=api;
})(typeof window==='object'?window:null,function(){
  'use strict';
  const lines={
    grandma:[
      ['Котик похудел, котика никто не кормит','The kitty has lost weight; nobody feeds the kitty.'],
      ['Котика никто не кормит!','Nobody feeds the kitty!'],
      ['Ты мой пирожок','You sweet little dumpling!'],
      ['Порадуй бабушку','Make Grandma happy.'],
      ['Откорм — дело государственной важности','Fattening him up is a matter of national importance.'],
      ['Шеф растёт. Значит, питание хорошее.','Chef is growing. The food must be good.'],
      ['Такой маленький кусочек? Это на один зуб.','Such a tiny piece? That is barely one bite.'],
      ['Ему нужно кушать. Он власть держит.','He needs to eat. He is in charge, you know.']
    ],
    chef:[
      ['Когда ж ты уже наешься, ненасытное чудовище?','When will you be full, you insatiable monster?'],
      ['Уберите мохнатое чудовище','Get that furry monster out of here.'],
      ['Уберите кота!','Get the cat out of here!'],
      ['Я повар, а не жертвоприношение.','I am a cook, not a sacrificial offering.'],
      ['Блюдо готово. Я пошёл прятаться.','Dinner is ready. I am going to hide.'],
      ['Можно передать через бабушку?','Can Grandma deliver it instead?'],
      ['Я больше не боюсь кота… Нет, показалось.','I am no longer afraid of the cat… No, I imagined it.'],
      ['У него аппетит. А у меня завещание.','He has an appetite. I have a last will.'],
      ['Прошу перевести меня в рыбный цех. Подальше.','Please transfer me to the fish department. Far away.']
    ]
  };
  const names={grandma:['Бабушка','Grandma'],chef:['Повар','Cook']};
  const defaults={duration:3000,initialMin:35000,initialMax:55000,repeatMin:75000,repeatMax:135000,retry:12000};
  function createScheduler({eligible,available,show,hide,temporarilyBlocked=()=>false,move=()=>true,now=Date.now,random=Math.random,timing={}}){
    const t={...defaults,...timing};
    let due=null,active=null,lastSpeaker=null;
    const previous={};
    const pickDelay=(min,max)=>min+Math.floor(Math.min(.999999999,Math.max(0,random()))*(max-min+1));
    const pick=arr=>arr[Math.min(arr.length-1,Math.floor(Math.max(0,random())*arr.length))];
    function end(){
      if(active){hide();active=null}
    }
    function cancel(){end();due=null}
    function tick(time=now()){
      const speakers=eligible()?available().filter(k=>Object.hasOwn(lines,k)):[];
      if(!speakers.length){cancel();return false}
      // Room toys and cat portraits are frequent but brief; yield to them without
      // restarting the full idle delay every time, which would starve dialogue.
      if(temporarilyBlocked()){if(active){end();due=time+pickDelay(t.repeatMin,t.repeatMax)}else if(due===null){due=time+pickDelay(t.initialMin,t.initialMax)}else if(time>=due){due=time+t.retry}return false}
      if(active){
        if(!speakers.includes(active.kind)||time>=active.until||move(active.kind)===false){
          end();due=time+pickDelay(t.repeatMin,t.repeatMax);
        }
        return false;
      }
      if(due===null){due=time+pickDelay(t.initialMin,t.initialMax);return false}
      if(time<due)return false;
      const candidates=speakers.length>1?speakers.filter(k=>k!==lastSpeaker):speakers;
      const kind=pick(candidates),pool=lines[kind],ids=pool.map((_,i)=>i).filter(i=>i!==previous[kind]),index=pick(ids);
      if(show(kind,pool[index],names[kind])===false){due=time+t.retry;return false}
      active={kind,until:time+t.duration};
      previous[kind]=index;lastSpeaker=kind;due=null;return true;
    }
    function preview(kind,time=now()){
      if(!eligible()||temporarilyBlocked()||active||!available().includes(kind)||!Object.hasOwn(lines,kind))return false;
      const pool=lines[kind],ids=pool.map((_,i)=>i).filter(i=>i!==previous[kind]),index=pick(ids);
      if(show(kind,pool[index],names[kind])===false)return false;
      active={kind,until:time+t.duration};previous[kind]=index;lastSpeaker=kind;due=null;return true;
    }
    return {tick,cancel,preview,get active(){return active?.kind||null},get due(){return due}};
  }
  function mount({game,getHelper,eligible,language,temporarilyBlocked}){
    if(!game)return null;
    const bubble=document.createElement('aside');
    bubble.className='helper-dialogue';
    bubble.id='chefHelperDialogue';
    bubble.hidden=true;bubble.setAttribute('role','status');bubble.setAttribute('aria-live','polite');
    const title=document.createElement('b'),body=document.createElement('span');
    bubble.append(title,body);game.append(bubble);
    function visible(kind){
      const helper=getHelper(kind);
      if(!helper?.classList.contains('visible')||!helper.complete||!helper.naturalWidth)return false;
      const style=getComputedStyle(helper),rect=helper.getBoundingClientRect(),area=game.getBoundingClientRect();
      return style.visibility==='visible'&&style.display!=='none'&&parseFloat(style.opacity)>.45&&rect.width>0&&rect.height>0&&rect.left<area.right&&rect.right>area.left&&rect.top<area.bottom&&rect.bottom>area.top;
    }
    function position(kind){
      if(!visible(kind))return false;
      const rect=getHelper(kind).getBoundingClientRect(),area=game.getBoundingClientRect();
      const bounds=bubble.getBoundingClientRect(),pad=Math.min(18,area.width*.025);
      const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
      const anchorX=clamp(rect.left+rect.width/2-area.left,pad,area.width-pad);
      const anchorY=clamp(rect.top-area.top+rect.height*.12,pad,area.height-pad);
      // Prefer above the head. If the top controls would hide the bubble,
      // move it just inward of that helper's shoulder.
      const topbar=game.querySelector('.topbar')?.getBoundingClientRect();
      const topLimit=Math.max(pad,(topbar?.bottom??area.top)-area.top+pad);
      let x=anchorX-bounds.width/2,y=anchorY-bounds.height-14,arrow='down';
      if(y<topLimit){
        const helperOnLeft=anchorX<area.width/2;
        x=helperOnLeft?rect.right-area.left+10:rect.left-area.left-bounds.width-10;
        y=anchorY-bounds.height*.3;arrow=helperOnLeft?'left':'right';
      }
      x=clamp(x,pad,area.width-bounds.width-pad);
      y=clamp(y,topLimit,area.height-bounds.height-pad);
      bubble.style.left=x+'px';bubble.style.top=y+'px';
      bubble.style.setProperty('--helper-arrow-x',clamp(anchorX-x,20,bounds.width-20)+'px');
      bubble.style.setProperty('--helper-arrow-y',clamp(anchorY-y,15,bounds.height-15)+'px');
      bubble.dataset.arrow=arrow;
      return true;
    }
    function show(kind,phrase,name){
      if(!visible(kind))return false;
      const lang=language()==='en'?1:0;
      title.textContent=name[lang];body.textContent=phrase[lang];
      bubble.dataset.speaker=kind;bubble.hidden=false;
      if(!position(kind)){bubble.hidden=true;return false}
      return true;
    }
    const controller=createScheduler({
      eligible,temporarilyBlocked,available:()=>Object.keys(lines).filter(visible),show,
      hide:()=>{bubble.hidden=true;delete bubble.dataset.speaker},move:position
    });
    const timer=setInterval(()=>controller.tick(),200);
    return Object.assign(controller,{destroy(){clearInterval(timer);controller.cancel();bubble.remove()}});
  }
  return {createScheduler,mount,lines,names,defaults};
});
