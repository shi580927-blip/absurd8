const upgrades = [
  {id:'bowl', icon:'🥣', iconAsset:'assets/images/ui/perk-bowl.png', name:'Миска без дна', desc:'+1 рыбов за нажатие', base:25, click:1},
  {id:'grandma', icon:'👵', iconAsset:'assets/images/ui/perk-grandma.png', name:'Бабушка-кормитель', desc:'+1 рыбов в секунду', base:60, cps:1},
  {id:'chef', icon:'👨‍🍳', iconAsset:'assets/images/ui/perk-chef.png', name:'Повар, боящийся кота', desc:'+5 рыбов в секунду', base:260, cps:5},
  {id:'delivery', icon:'🛵', iconAsset:'assets/images/ui/perk-delivery.png', name:'Доставка со скоростью света', desc:'+20 рыбов в секунду', base:1100, cps:20},
  {id:'ministry', icon:'🏛️', iconAsset:'assets/images/ui/perk-ministry.png', name:'Министерство кошачьей еды', desc:'+100 рыбов в секунду', base:6000, cps:100},
  {id:'laser', icon:'🔴', iconAsset:'assets/images/ui/perk-laser.png', name:'Лазерная точка с амбициями', desc:'+3 рыбов за нажатие · +4% настроения', enDesc:'+3 fish per click · +4% mood', base:180, click:3},
  {id:'mouse', icon:'🐭', iconAsset:'assets/images/ui/perk-mouse.png', name:'Мышь на удалённой работе', desc:'+12 рыбов в секунду', base:720, cps:12},
  {id:'box', icon:'📦', iconAsset:'assets/images/ui/perk-box.png', name:'Коробка дороже квартиры', desc:'+250 рыбов в секунду', base:18000, cps:250}
];
const LASER_PLAY_MS=5*60*1000,LASER_REST_MS=5*60*1000,LASER_MAX_PURCHASES=3;
const levels=[
  {at:0,name:'Голодный стратег',scale:.84,img:'assets/images/cat-level-01.png'},
  {at:100,name:'Кот с личной миской',scale:1,filter:'brightness(1.09) saturate(1.03)',img:'assets/images/cat-level-02.png'},
  {at:500,name:'Диванный аристократ',scale:1,img:'assets/images/cat-level-03.png'},
  {at:2500,name:'Ресторанный критик',scale:1,img:'assets/images/cat-level-04.png'},
  {at:12000,name:'Хозяин недвижимости',scale:1,img:'assets/images/cat-level-05.png'},
  {at:60000,name:'Рыбный магнат',scale:1,img:'assets/images/cat-level-06.png'},
  {at:300000,name:'Его Рыбное Величество',scale:1,img:'assets/images/cat-level-07.png'},
  {at:1500000,name:'Лососевый барон',scale:1,img:'assets/images/cat-level-08.png'},
  {at:8000000,name:'Министр полной миски',scale:1,img:'assets/images/cat-level-09.png'},
  {at:40000000,name:'Император квартиры',scale:1,img:'assets/images/cat-level-10.png?v=20260831-2'},
  {at:200000000,name:'Кот, купивший Луну',scale:1,img:'assets/images/cat-level-11.png'},
  {at:1000000000,name:'Хозяин Вселенной',scale:1,img:'assets/images/cat-level-12.png'},
  {at:5000000000,name:'Повелитель заслуженного отдыха',scale:1,img:'assets/images/cat-level-13.png'},
  {at:25000000000,name:'Абсолютно сытый Шеф',scale:1,img:'assets/images/cat-level-14.png'}
];
levels.forEach((level,index)=>level.at=ChefEconomy.config.levelThresholds[index]);
const phrases=['Шеф требует второе первое.','Кот не толстый. Он стратегически запасливый.','Эта рыбка была недостаточно амбициозна.','Шеф одобряет. Молча и свысока.','В миске появилось дно. Кто ответит?','Кот съел бюджет. Буквально.','Теперь можно и перекусить.','Работай усерднее. Кот сам себя не накормит.','Уровень мурчания временно повышен.','Рыбка поступила в распоряжение руководства.'];
const englishPhrases=['Chef demands a second first course.','The cat is not fat. He is strategically stocked.','That fish lacked ambition.','Chef approves. Silently and from above.','The bottom of the bowl is visible. Who is responsible?','The cat ate the budget. Literally.','Now we may have a little snack.','Work harder. The cat will not feed himself.','Purring level temporarily increased.','The fish has been transferred to management.'];
const achievements=[
  {icon:'🐾',name:'Первая лапа власти',desc:'Заработать 10 рыбов',done:()=>state.total>=10},
  {icon:'🥣',name:'У миски появился бюджет',desc:'Купить «Миску без дна»',done:()=>state.counts.bowl>0},
  {icon:'👵',name:'Бабушка одобрила комплекцию',desc:'Нанять бабушку-кормителя',done:()=>state.counts.grandma>0},
  {icon:'👨‍🍳',name:'Повар подал заявление',desc:'Нанять испуганного повара',done:()=>state.counts.chef>0},
  {icon:'🛵',name:'Рыбы особой срочности',desc:'Купить скоростную доставку',done:()=>state.counts.delivery>0},
  {icon:'👔',name:'Кот вышел в руководство',desc:'Достичь 5 уровня',done:()=>currentLevel()>=4},
  {icon:'💼',name:'Пассивная наглость',desc:'Получать 25 рыбов в секунду',done:()=>cps()>=25},
  {icon:'🏛️',name:'Миска государственного значения',desc:'Получить поддержку министерства',done:()=>state.counts.ministry>0},
  {icon:'💰',name:'Рыбовый миллионер',desc:'Заработать 1 000 000 рыбов',done:()=>state.total>=1000000},
  {icon:'🌌',name:'Вселенная оформлена на кота',desc:'Достичь 12 уровня',done:()=>currentLevel()>=11},
  {icon:'😴',name:'Можно и подремать',desc:'Достичь 14-го уровня игры',enDesc:'Reach game level 14',done:()=>currentLevel()>=13},
  {icon:'🧶',iconAsset:'assets/images/ui/reward-yarn-medal-v01.png',toastArt:true,name:'Укротитель клубков',enName:'Yarn Tamer',desc:'Поймать клубок трижды в одном событии',enDesc:'Catch the yarn three times in one event',done:()=>state.roomEventCompleted?.yarn===true}
];
achievements.forEach((achievement,index)=>{achievement.iconAsset??=`assets/images/ui/reward-gift-${index+1}.png`});
const outfits=levels.map((level,index)=>({id:`level-${index+1}`,name:level.name,img:level.img,scale:level.scale,filter:level.filter||'',unlock:index}));
const rooms=[
  'assets/images/rooms/room-stage-1.webp',
  'assets/images/rooms/room-stage-2.webp',
  'assets/images/rooms/room-stage-3.webp',
  'assets/images/rooms/room-stage-4.webp',
  'assets/images/rooms/room-stage-5.webp'
];
const desktopRooms=rooms.map((_,index)=>`assets/images/rooms/desktop/room-stage-${index+1}-desktop-v1.webp`);
const boxStages=[
  {level:1,name:['Коробка эконом-класса','Economy-Class Box'],img:'assets/images/houses/house-stage-1.png?v=20260909-1'},
  {level:3,name:['Однокомнатная премиум-класса','One-Room Purr-mium Home'],img:'assets/images/houses/house-stage-2.png?v=20260909-1'},
  {level:5,name:['Домик с личной когтеточкой','Home with a Private Scratcher'],img:'assets/images/houses/house-stage-3.png?v=20260909-1'},
  {level:7,name:['Вертикальная недвижимость','Vertical Real Estate'],img:'assets/images/houses/house-stage-4.png?v=20260909-1'},
  {level:9,name:['Трон-резиденция Шефа','Chef’s Throne Residence'],img:'assets/images/houses/house-stage-5.png?v=20260909-1'},
  {level:11,name:['Дворец Повелителя отдыха','Palace of the Lord of Rest'],img:'assets/images/houses/house-stage-6.png?v=20260909-1'}
];
const bowlImages=[
  'assets/images/bowl-empty.png',
  'assets/images/bowl-stage-2.png',
  'assets/images/bowl-stage-3.png',
  'assets/images/bowl-stage-4.png',
  'assets/images/bowl-stage-5.png',
  'assets/images/bowl-stage-6.png',
  'assets/images/bowl-stage-7.png',
  'assets/images/bowl-stage-8.png',
  'assets/images/bowl-stage-9.png'
];
const carpetFood=[
  {img:4,name:'Икра для важных переговоров',minutes:3,cost:14,x:3,y:68,w:13,reaction:'judging',serve:['Икра соответствует должности.','The caviar is appropriate for my position.'],refuseReaction:'fussy',refuse:['Без хлеба. И без свидетелей.','No bread. And no witnesses.']},
  {img:16,name:'Стратегический запас консервов',minutes:4,cost:20,x:82,y:69,w:13,reaction:'innocent',serve:['Я ничего не трогал.','I did not touch anything.'],refuseReaction:'fussy',refuse:['Это запас. Его нельзя просто так съесть.','These are reserves. One cannot simply eat them.']},
  {img:12,name:'Консерва особой важности',minutes:4,cost:24,x:15,y:76,w:12,reaction:'stunned',serve:['Одна? Смелое решение.','Only one? A bold decision.'],refuseReaction:'fussy',refuse:['Важность есть. Аппетита нет.','It is important. It is not appetizing.']},
  {img:11,name:'Дорада по высшему разряду',minutes:5,cost:32,x:70,y:77,w:16,reaction:'hunting',serve:['О, а вот любимая рыбка.','Oh, my favorite fish.'],refuseReaction:'fussy',refuse:['Она ещё на меня смотрит. Уберите.','It is still looking at me. Take it away.']},
  {img:6,name:'Парадная курица',minutes:5,cost:38,x:2,y:52,w:14,reaction:'happy',serve:['Люблю курочку. Можно было сразу нести две.','I love chicken. You could have brought two.'],refuseReaction:'fussy',refuse:['Какая жареная курица? Впервые слышу.','What roast chicken? Never heard of it.']},
  {img:10,name:'Большая рыбная тарелка',minutes:6,cost:48,x:85,y:53,w:12,reaction:'hunting',serve:['Рыба хорошая. А вторая где?','The fish is good. Where is the second one?'],refuseReaction:'fussy',refuse:['Большая тарелка не делает рыбу больше.','A large plate does not make the fish larger.']},
  {img:3,name:'Фиолетовая консерва',minutes:4,cost:28,x:24,y:66,w:11,reaction:'stunned',serve:['Фиолетовая. Значит, секретная.','Purple. Therefore classified.'],refuseReaction:'fussy',refuse:['Фу, уберите. Бэ-э.','Ew, take it away. Yuck.']},
  {img:8,name:'Лосось для руководства',minutes:6,cost:60,x:63,y:65,w:14,reaction:'hunting',serve:['Шеф одобряет улов. Оставьте целиком.','Chef approves the catch. Leave it whole.'],refuseReaction:'fussy',refuse:['Руководство ожидало другой лосось.','Management expected a different salmon.']},
  {img:9,name:'Фуршет «Девять жизней»',minutes:7,cost:75,x:40,y:74,w:13,reaction:'shock',serve:['Это всё мне? Можете не отвечать.','Is all this for me? No need to answer.'],refuseReaction:'fussy',refuse:['Девять жизней, а желудок один. Какая несправедливость.','Nine lives, but only one stomach. How unfair.']},
  {img:'buffets/sushi-ship-full',asset:'assets/images/buffets/sushi-ship-full.webp',buffetKey:'sushi-ship',name:'Суши-корабль Его Наглейшества',minimumPrice:3000,minutes:3,cost:140,buffet:true,premium:true,clickMultiplier:2,stageClicks:[14,34],revealLevel:8,adLevel:8,reaction:'shock',serve:['Это всё мне? Можете не отвечать.','Is all this for me? No need to answer.']},
  {asset:'assets/images/premium-dishes/royal-lobster.webp',name:'Королевский омар',minimumPrice:5000,minutes:6,cost:190,premium:true,revealLevel:9,adLevel:9,reaction:'hunting',serve:['Омар прибыл. Корона остаётся у меня.','The lobster has arrived. The crown stays with me.'],refuseReaction:'fussy',refuse:['Королевский — это про меня. Омар может подождать.','Royal refers to me. The lobster can wait.']},
  {asset:'assets/images/premium-dishes/imperial-sturgeon.webp',name:'Императорский осётр',minimumPrice:10000,minutes:7,cost:250,premium:true,revealLevel:10,adLevel:10,reaction:'judging',serve:['Осётр принят в высшее общество.','The sturgeon has been admitted to high society.'],refuseReaction:'fussy',refuse:['Императорский? Предъявите родословную.','Imperial? Show me its pedigree.']},
  {asset:'assets/images/premium-dishes/shrimp-caviar-tower.webp',name:'Башня из креветок с икрой',minimumPrice:20000,minutes:7,cost:330,premium:true,revealLevel:11,adLevel:11,reaction:'shock',serve:['Башня устойчива. Пока я не начал.','The tower is stable. Until I begin.'],refuseReaction:'fussy',refuse:['Слишком высокая. Подвиньте поближе.','Too tall. Move it closer.']},
  {asset:'assets/images/buffets/pearl-shell-full.webp',buffetKey:'pearl-shell',name:'Перламутровая раковина',minimumPrice:30000,minutes:8,cost:430,buffet:true,premium:true,clickMultiplier:2.5,stageClicks:[18,42],revealLevel:11,adLevel:11,reaction:'stunned',serve:['Жемчуг оставьте. Я веду учёт.','Leave the pearls. I keep records.']},
  {asset:'assets/images/premium-dishes/crystal-sashimi-fish.webp',name:'Хрустальная рыба с сашими',minimumPrice:60000,minutes:8,cost:560,premium:true,revealLevel:13,adLevel:13,reaction:'hunting',serve:['Хрусталь не есть. Сашими — дважды.','Do not eat the crystal. Double the sashimi.'],refuseReaction:'fussy',refuse:['Она прозрачная. Это подозрительно.','It is transparent. Suspicious.']},
  {asset:'assets/images/premium-dishes/golden-tier-stand.webp',name:'Золотая этажерка',minimumPrice:45000,minutes:9,cost:720,premium:true,revealLevel:12,adLevel:12,reaction:'stunned',serve:['Три этажа. Наконец разумная порция.','Three tiers. Finally, a sensible portion.'],refuseReaction:'fussy',refuse:['Золото одобряю. Комплектацию — нет.','Gold approved. Assortment rejected.']},
  {asset:'assets/images/premium-dishes/caviar-palace.webp',name:'Икорный дворец',minimumPrice:250000,minutes:10,cost:920,premium:true,revealLevel:13,adLevel:13,reaction:'shock',serve:['Дворец принят. Заселяюсь немедленно.','Palace accepted. Moving in immediately.'],refuseReaction:'fussy',refuse:['Дворец маловат. Я похож на арендатора?','The palace is too small. Do I look like a tenant?']},
  {asset:'assets/images/premium-dishes/truffle-tuna.webp',name:'Тунец с трюфелями',minutes:10,cost:1180,premium:true,revealLevel:7,adLevel:7,reaction:'hunting',serve:['Тунец найден. Трюфели тоже не пропадут.','Tuna found. The truffles will not go to waste either.'],refuseReaction:'fussy',refuse:['Трюфели отвлекают от главного.','The truffles distract from what matters.']},
  {asset:'assets/images/premium-dishes/royal-seafood-feast.webp',name:'Королевский морской фуршет',minimumPrice:90000,minutes:12,cost:1500,premium:true,revealLevel:14,adLevel:14,reaction:'shock',serve:['Закройте двери. Начинается государственный приём.','Close the doors. The state reception is beginning.'],refuseReaction:'fussy',refuse:['Гостей не будет? Тогда придётся справляться самому.','No guests? Then I shall have to manage alone.']}
];
const treatUnlockLevels=[1,1,2,2,3,4,6,8,10,9,10,11,12,12,13,13,14,7,14];
// Uploaded three-stage luxury dishes keep their existing prices and earnings.
carpetFood.filter(treat=>treat.premium&&!treat.buffet).forEach(treat=>{
  const key=treat.asset.split('/').pop().replace('.webp','');
  treat.buffet=true;treat.buffetKey=key;treat.stageClicks=[18,42];
  treat.stageAssets=Object.fromEntries(['full','half','empty'].map(stage=>[stage,`assets/images/premium-dishes/${key}-${key==='truffle-tuna'&&stage==='empty'?'half-empty':stage}-converted.webp`]));
  treat.asset=treat.stageAssets.full;
});
const queryParams=new URLSearchParams(location.search);
const testMode=queryParams.get('test')==='1';
const visualReview=testMode&&queryParams.get('review')==='1';
const layoutEditorMode=queryParams.get('layout')==='1';
const cleanTestMode=testMode&&queryParams.get('clean')==='1';
const forcedTestLevel=testMode&&queryParams.has('level')?Math.max(0,Math.min(levels.length-1,(parseInt(queryParams.get('level'),10)||0)-1)):-1;
const saveKey=testMode?'absurd8-test-save':'absurd8-save';
const storedSave=localStorage.getItem(saveKey);
let hasValidLocalSave=false;
let state={saveVersion:9,food:0,total:0,counts:{},helperUntil:{},treatUntil:{},buffetClicks:{},adTreatUnlocks:[],treatWish:null,nextTreatWish:0,earnedAchievements:null,music:true,sfx:true,last:Date.now(),outfit:null,care:null,adBonusUntil:0};
try{const saved=JSON.parse(storedSave||'null');if(saved&&typeof saved==='object'){state={...state,...saved};hasValidLocalSave=true}}catch(e){}
upgrades.forEach(u=>state.counts[u.id]??=0);
state.helperUntil??={};
state.treatUntil??={};
state.buffetClicks??={};
if(!Array.isArray(state.adTreatUnlocks))state.adTreatUnlocks=[];
if(!Number.isFinite(state.nextTreatWish)||state.nextTreatWish<=0)state.nextTreatWish=Date.now()+(90+Math.random()*60)*1000;
if((state.saveVersion||0)<3&&state.counts.ministry>0)state.helperUntil.ministry=Date.now()+15*60*1000;
if((state.saveVersion||0)<4&&state.counts.mouse>0)state.helperUntil.mouse=Date.now()+5*60*1000;
if((state.saveVersion||0)<5&&state.counts.laser>0)state.helperUntil.laser=Date.now()+5*60*1000;
normalizeLaserCycle();
if((state.saveVersion||0)<6&&state.counts.box>0)state.helperUntil.box=Date.now()+10*60*1000;
if(typeof state.music!=='boolean')state.music=state.sound!==false;
if(typeof state.sfx!=='boolean')state.sfx=state.sound!==false;
state.saveVersion=10;
ChefEconomy.normalize(state,Date.now());
if(forcedTestLevel>=0){state.total=levels[forcedTestLevel].at;state.food=Math.max(state.food,state.total);state.outfit=null}
const freshCare={hunger:82,mood:78,rest:80,last:Date.now(),nextRequest:Date.now(),request:null,bonusUntil:0};
state.care={...freshCare,...(state.care||{})};
let sceneWishView=!!(state.care.sceneWish||state.care.lastSceneWish),activeSceneWishToken=null;
if(state.artVersion!==2){state.outfit=null;state.artVersion=2}
const $=id=>document.getElementById(id);
function alignIncomeToPrimaryCounter(){
  const food=$('food'),income=$('income'),group=income?.closest('.income');
  if(!food||!income||!group)return;
  const current=parseFloat(group.style.getPropertyValue('--income-align-y'))||0;
  const delta=food.getBoundingClientRect().bottom-income.getBoundingClientRect().bottom;
  if(Math.abs(delta)>.25)group.style.setProperty('--income-align-y',`${current+delta}px`);
}
if(cleanTestMode)document.documentElement.classList.add('clean-test');
$('foodDecor').innerHTML=carpetFood.map((item,index)=>(item.buffet||item.premium)?'':`<img id="foodProp${index+1}" data-treat-index="${index}" data-layout-name="Еда ${index+1}" class="food-prop layout-item" src="assets/images/food-${item.img}.png" style="left:${item.x}%;top:${item.y}%;width:${item.w}%" alt="">`).join('');
const SUPPORTED_LANGUAGES=new Set(['ru','en']);
const RUSSIAN_FALLBACK_LANGUAGES=new Set(['ru','be','kk','uk','uz']);
const NUMBER_LOCALES={ru:'ru-RU',en:'en-US'};
let gameLanguage='ru';
const L=(ru,en)=>gameLanguage==='en'?en:ru;
const englishNames={
  'Миска без дна':'Bottomless Bowl','Бабушка-кормитель':'Feeder Grandma','Повар, боящийся кота':'Chef Who Fears the Cat','Доставка со скоростью света':'Lightspeed Delivery','Министерство кошачьей еды':'Ministry of Feline Cuisine','Лазерная точка с амбициями':'Ambitious Laser Dot','Мышь на удалённой работе':'Remote-Working Mouse','Коробка дороже квартиры':'Box Pricier Than an Apartment',
  'Голодный стратег':'Hungry Strategist','Кот с личной миской':'Cat with a Personal Bowl','Диванный аристократ':'Sofa Aristocrat','Ресторанный критик':'Restaurant Critic','Хозяин недвижимости':'Property Owner','Рыбный магнат':'Fish Tycoon','Его Рыбное Величество':'His Fishy Majesty','Лососевый барон':'Salmon Baron','Министр полной миски':'Minister of the Full Bowl','Император квартиры':'Emperor of the Apartment','Кот, купивший Луну':'The Cat Who Bought the Moon','Хозяин Вселенной':'Master of the Universe','Повелитель заслуженного отдыха':'Lord of Well-Earned Rest','Абсолютно сытый Шеф':'Absolutely Satisfied Chef',
  'Икра для важных переговоров':'Caviar for Important Negotiations','Стратегический запас консервов':'Strategic Canned Food Reserve','Консерва особой важности':'Can of Special Importance','Дорада по высшему разряду':'Top-Rank Dorado','Парадная курица':'Ceremonial Chicken','Большая рыбная тарелка':'Grand Fish Platter','Фиолетовая консерва':'Purple Can','Лосось для руководства':'Executive Salmon','Фуршет «Девять жизней»':'Nine Lives Buffet','Суши-корабль Его Наглейшества':'His Audaciousness’s Sushi Ship',
  'Королевский омар':'Royal Lobster','Императорский осётр':'Imperial Sturgeon','Башня из креветок с икрой':'Shrimp and Caviar Tower','Перламутровая раковина':'Pearlescent Shell','Хрустальная рыба с сашими':'Crystal Fish with Sashimi','Золотая этажерка':'Golden Tiered Stand','Икорный дворец':'Caviar Palace','Тунец с трюфелями':'Truffle Tuna','Королевский морской фуршет':'Royal Seafood Feast',
  'Первая лапа власти':'The First Paw of Power','У миски появился бюджет':'The Bowl Got a Budget','Бабушка одобрила комплекцию':'Grandma Approved the Figure','Повар подал заявление':'The Chef Filed His Notice','Рыбы особой срочности':'Priority Fish Delivery','Кот вышел в руководство':'The Cat Joined Management','Пассивная наглость':'Passive Audacity','Миска государственного значения':'Bowl of National Importance','Рыбовый миллионер':'Fish Millionaire','Вселенная оформлена на кота':'The Universe Is in the Cat’s Name','Можно и подремать':'Time for a Nap'
};
const englishDescriptions={
  '+1 рыбов за нажатие':'+1 fish per click','+1 рыбов в секунду':'+1 fish per second','+5 рыбов в секунду':'+5 fish per second','+20 рыбов в секунду':'+20 fish per second','+100 рыбов в секунду':'+100 fish per second','+3 рыбов за нажатие':'+3 fish per click','+12 рыбов в секунду':'+12 fish per second','+250 рыбов в секунду':'+250 fish per second',
  'Заработать 10 рыбов':'Earn 10 fish','Купить «Миску без дна»':'Buy the Bottomless Bowl','Нанять бабушку-кормителя':'Hire Feeder Grandma','Нанять испуганного повара':'Hire the frightened chef','Купить скоростную доставку':'Buy lightspeed delivery','Достичь 5 уровня':'Reach level 5','Получать 25 рыбов в секунду':'Earn 25 fish per second','Получить поддержку министерства':'Secure ministry support','Заработать 1 000 000 рыбов':'Earn 1,000,000 fish','Достичь 12 уровня':'Reach level 12','Довести Шефа до абсолютной сытости':'Bring Chef to absolute satisfaction'
};
const itemName=item=>gameLanguage==='en'?(item.enName||englishNames[item.name]||item.name):item.name;
const itemDesc=item=>gameLanguage==='en'?(item.enDesc||englishDescriptions[item.desc]||item.desc):item.desc;
const staticTranslations={
  pageTitle:['Кот, который слишком хорошо живёт','The Cat Who Lives Too Well'],phrase:['В этой миске подозрительно видно дно.','The bottom of this bowl is suspiciously visible.'],feedLabel:['ПОКОРМИТЬ','FEED'],feedHint:['Можно нажимать на кота или на кнопку','Tap the cat or press the button'],levelLabel:['Уровень наглости','Audacity level'],incomeLabel:['Доход','Income'],incomeUnit:['рыбов/сек','fish/sec'],navFeed:['Еда','Food'],navShop:['Привилегии','Privileges'],navWardrobe:['Шкаф','Wardrobe'],navAwards:['Награды','Awards'],shopTitle:['👑 Привилегии Шефа','👑 Chef’s Privileges'],shopMessage:['Выберите привилегию для Шефа.','Choose a privilege for Chef.'],wardrobeTitle:['👕 Гардероб Шефа','👕 Chef’s Wardrobe'],wardrobeMessage:['Одежда меняет вид, но не уменьшает наглость.','Clothes change his look, not his audacity.'],awardsTitle:['🏆 Награды Шефа','🏆 Chef’s Awards'],awardsMessage:['Шеф не хвастается. Он официально информирует.','Chef does not brag. He issues official updates.'],careTitle:['Как поживает Шеф','How Is Chef Doing?'],careMessage:['Шеф не нуждается в заботе. Он разрешает её проявить.','Chef needs no care. He merely permits it.'],hungerLabel:['Сытость','Fullness'],moodLabel:['Настроение','Mood'],restLabel:['Отдых','Rest'],careRequestTitle:['Шеф обдумывает пожелания','Chef Is Considering His Demands'],careRequestText:['Он сообщит, когда потребуется персонал.','He will notify the staff when needed.'],careAction:['Ожидаем распоряжений','Awaiting orders'],careBonus:['Бонус заботы пока не действует.','Care bonus is not active.'],treatTitle:['🍽️ Еда для Шефа','🍽️ Food for Chef'],treatIntro:['Купленное блюдо появляется в комнате на несколько минут. Сытый Шеф иногда имеет собственное мнение.','A purchased dish appears in the room for several minutes. A full Chef may still have opinions.'],careNote:['Показатели снижаются очень медленно. Шеф не болеет, не убегает и никого не наказывает. Почти.','Stats decrease very slowly. Chef never gets sick, runs away, or punishes anyone. Almost.'],settingsTitle:['⚙️ Настройки','⚙️ Settings'],settingsMessage:['Управление и звуки кабинета Шефа.','Controls and sounds in Chef’s office.'],musicLabel:['Фоновая музыка','Background music'],musicHint:['Музыка играет во время кормления','Music plays while you feed Chef'],effectsLabel:['Звуки игры','Game sounds'],effectsHint:['Кормление, кот, награды и игрушки','Feeding, cat, rewards and toys'],developerLabel:['Разработчик','Developer'],presentsLabel:['представляет','presents'],newLevelLabel:['✨ НОВЫЙ УРОВЕНЬ ✨','✨ NEW LEVEL ✨'],congratsLabel:['Шеф принимает поздравления.','Chef accepts your congratulations.'],achievementReceivedLabel:['НАГРАДА ПОЛУЧЕНА','AWARD UNLOCKED'],rewardConfirmTitle:['Открыть за просмотр рекламы?','Unlock by watching an ad?'],rewardConfirmText:['Посмотрите ролик полностью — награда будет выдана после просмотра.','Watch the full video to receive the reward.'],rewardConfirmCancel:['Не сейчас','Not now'],rewardConfirmWatch:['Смотреть рекламу','Watch ad']
};
function applyStaticTranslations(){
  Object.entries(staticTranslations).forEach(([id,texts])=>{const element=$(id);if(element)element.textContent=texts[gameLanguage==='en'?1:0]});
  document.title=L('Кот, который слишком хорошо живёт','The Cat Who Lives Too Well');
  $('openCare').ariaLabel=L('Как поживает Шеф','How Is Chef Doing?');$('openSettings').ariaLabel=L('Настройки','Settings');$('cat').ariaLabel=L('Покормить кота','Feed the cat');$('roomEvent').ariaLabel=L('Собрать случайный бонус','Collect a random bonus');renderRoomEventProgress();$('rewardedAd').ariaLabel=L('Показать предложение или посмотреть рекламу','Show offer or watch ad');
  document.querySelectorAll('.close').forEach(button=>button.ariaLabel=L('Закрыть','Close'));
  $('catBody').alt=L('Рыжий кот Шеф','Chef, the orange cat');$('bowl').alt=L('Пустая миска','Empty bowl');
  const english=gameLanguage==='en';$('introTitleImage').hidden=english;$('introTitleEnglish').hidden=!english;$('certificateDecor').src=english?'assets/images/certificate-en.png?v=20260906-1':'assets/images/certificate.png?v=20260831-2';if($('introSplash'))$('introSplash').ariaLabel=L('Кот, который слишком хорошо живёт','The Cat Who Lives Too Well');
}
function applyGameLanguage(language){
  const normalized=String(language||'').toLowerCase().split('-')[0];
  gameLanguage=SUPPORTED_LANGUAGES.has(normalized)?normalized:(RUSSIAN_FALLBACK_LANGUAGES.has(normalized)?'ru':'en');
  document.documentElement.lang=gameLanguage;
  if(parent!==window)parent.postMessage({type:'game-language',language:gameLanguage},location.origin);
  applyStaticTranslations();
  if(typeof render==='function'){render(!!document.querySelector('.shop.open'));renderSettings()}
}
const format=n=>Math.floor(n).toLocaleString(NUMBER_LOCALES[gameLanguage]||NUMBER_LOCALES.ru);
const CARE_SCENE_WISHES={
  'fur-rub':{level:1,key:'mood',points:12,image:'mood-yarn.png',title:['Шеф соскучился по нежности','Chef misses affection'],action:['Погладить Шефа','Pet Chef']},
  butterfly:{level:4,key:'mood',points:12,image:'mood-yarn.png',title:['Шеф желает развлечений','Chef wants entertainment'],action:['Поиграть с бабочкой','Play with the butterfly']},
  yarn:{level:5,key:'mood',points:12,image:'mood-yarn.png',title:['Шеф задумал игру с клубком','Chef wants to play with yarn'],action:['Подать клубок','Bring the yarn']},
  overfeed:{level:1,grandma:true,key:'hunger',points:12,image:'satiety-bowl.png',title:['Шеф желает бабушкин пир','Chef wants Grandma’s feast'],action:['Позвать бабушку','Call Grandma']}
};
const CARE_SCENE_INTERVAL=30*60*1000,CARE_PLAY_HUNGER_COST=3;
const careWishDef=id=>Object.hasOwn(CARE_SCENE_WISHES,id)?CARE_SCENE_WISHES[id]:null;
// Care cards show rounded percentages. Promise only the gain visible on that scale.
function careWishVisibleGain(def){
  const before=state.care[def.key];if(!Number.isFinite(before))return 0;
  const display=value=>typeof displayCareValue==='function'?displayCareValue(def.key,value):Math.round(value);
  return Math.max(0,display(Math.min(100,before+def.points))-display(before));
}
function careSceneUnlocked(id,allowPass=false){
  const def=careWishDef(id),wish=state.care.sceneWish,pass=wish?.earlyAccess;
  const matching=wish?.scene===id&&wish?.id&&pass?.id===wish.id&&pass?.scene===id;
  return !!def&&(!def.grandma||state.counts?.grandma>0)&&
    (currentLevel()+1>=def.level||(allowPass&&wish?.scene===id&&(testMode?wish.mockLevelPass===true:!!matching)));
}
function careWishCanOfferEarlyAccess(wish=state.care.sceneWish){
  const def=wish&&careWishDef(wish.scene);
  return !!def&&!!wish.id&&!def.grandma&&!careSceneUnlocked(wish.scene,true);
}
function chooseFreeCareWish(){
  const wish=state.care.sceneWish;
  if(!careWishCanOfferEarlyAccess(wish)||adRequestPending)return false;
  const free=Object.keys(CARE_SCENE_WISHES).filter(scene=>scene!==wish.scene&&careSceneUnlocked(scene));
  // Prefer one that can help; keep the unlocked free scene as an alternative even when care is full.
  const id=free.find(scene=>careWishVisibleGain(careWishDef(scene))>0)||free[0];
  if(!id)return false;
  const now=Date.now();state.care.sceneWish={id:`${now}:${id}:free`,scene:id,createdAt:now};
  save();renderChefWish(true);return true;
}
function requestCareWishEarlyAccess(){
  const wish=state.care.sceneWish;
  if(!economyReady||!careWishCanOfferEarlyAccess(wish)||!chefAuthoredAssets[wish.scene]||adRequestPending||chefAnticRunning)return false;
  const token={id:wish.id,scene:wish.scene};
  if(testMode){wish.mockLevelPass=true;save();renderChefWish(true);return true}
  if(!ysdk?.adv?.showRewardedVideo||Date.now()-lastAdWatch<AD_WATCH_COOLDOWN)return false;
  confirmRewardedAction(L('Поиграть с Шефом раньше?','Play with Chef sooner?'),
    L('Полный просмотр рекламы даст ранний доступ только к этому желанию. Забота начислится после сценки. Можно дождаться нужного уровня или выбрать другое бесплатное желание.',
      'A complete ad grants early access to this wish only. Care is awarded after the scene. You can wait for the required level or choose another free wish.'),
    ()=>{
      if(!careWishCanOfferEarlyAccess()||state.care.sceneWish?.id!==token.id||state.care.sceneWish?.scene!==token.scene||!chefAuthoredAssets[token.scene])return;
      showRewardedAction({event:'care_wish_early_access',sourcePanel:'care',onReward:()=>{
        const current=state.care.sceneWish;
        if(!current||current.id!==token.id||current.scene!==token.scene||!careWishCanOfferEarlyAccess(current))return false;
        current.earlyAccess={id:token.id,scene:token.scene,earnedAt:Date.now()};
        return true;
      },success:L('Ранний доступ открыт. Теперь можно запустить сценку.','Early access is unlocked. You can now start the scene.')});
    });
  return true;
}
function offerCareSceneWish(now=Date.now(),returning=false){
  const c=state.care;
  if(c.sceneWish&&careWishDef(c.sceneWish.scene))return false;
  if(!returning&&!Number.isFinite(c.nextSceneWishAt)){c.nextSceneWishAt=now+2*60000;return false}
  if(Number.isFinite(c.nextSceneWishAt)&&now<c.nextSceneWishAt)return false;
  const eligible=Object.keys(CARE_SCENE_WISHES).filter(id=>careSceneUnlocked(id)&&careWishVisibleGain(careWishDef(id))>0);
  let id=eligible.includes('fur-rub')?'fur-rub':null;
  if((c.hunger<55||!id)&&eligible.includes('overfeed'))id='overfeed';
  else if(id&&!returning){
    const locked=Object.keys(CARE_SCENE_WISHES).filter(x=>!CARE_SCENE_WISHES[x].grandma&&!careSceneUnlocked(x)&&careWishVisibleGain(careWishDef(x))>0);
    if(c.lastSceneWish?.scene==='fur-rub'&&locked.length)id=locked.sort((a,b)=>CARE_SCENE_WISHES[a].level-CARE_SCENE_WISHES[b].level)[0];
    else{const toys=eligible.filter(x=>x!=='overfeed'&&x!==c.lastSceneWish?.scene);if(toys.length)id=toys[Math.floor(Math.random()*toys.length)]}
  }
  // Already-offered wishes are retained above; only new automatic wishes wait if nothing needs care.
  if(!id)return false;
  c.sceneWish={id:`${now}:${id}`,scene:id,createdAt:now};
  sceneWishView=true;
  return true;
}
function startCareSceneWish(){
  const wish=state.care.sceneWish,def=wish&&careWishDef(wish.scene);
  if(!economyReady||!def||!wish.id||!careSceneUnlocked(wish.scene,true)||!chefAuthoredAssets[wish.scene]||chefAnticRunning)return false;
  showPanel(null);if(!runChefAntic(wish.scene,{manualReview:visualReview})){$('phrase').textContent=L('Шеф пока занят. Попробуй чуть позже.','Chef is busy for now. Try again shortly.');return false}
  if(!chefAnticRunning)return false;
  activeSceneWishToken={id:wish.id,scene:wish.scene};return true;
}
function completeCareSceneWish(id,cancelled){
  const token=activeSceneWishToken;activeSceneWishToken=null;
  const c=state.care,wish=c.sceneWish,def=careWishDef(id);
  if(cancelled||!token||!wish||!wish.id||!def||token.id!==wish.id||token.scene!==id||wish.scene!==id)return false;
  const before=c[def.key],gain=careWishVisibleGain(def);c[def.key]=Math.min(100,before+def.points);
  c.lastSceneWish={id:wish.id,scene:id,gain,at:Date.now()};
  c.sceneWish=null;c.nextSceneWishAt=Date.now()+CARE_SCENE_INTERVAL;
  if(def.key==='hunger'){
    if(c[def.key]>before&&typeof recordSatietyFeeding==='function')recordSatietyFeeding(before);
    // A real already-full completed wish can repair an unrecorded first tier;
    // manual scene preview, cancellation and repeated completion have no token.
    else if(c.hunger===100&&typeof repairSatietyFromCompletedWish==='function')repairSatietyFromCompletedWish();
  }
  // Active toy wishes consume a little energy only at the verified completion token.
  if((id==='butterfly'||id==='yarn')&&Number.isFinite(c.hunger)&&c.hunger>18){
    c.hunger=Math.max(18,c.hunger-CARE_PLAY_HUNGER_COST);satietyProgress();
  }
  save();return true;
}
function renderCareSceneWish(opened,markSeen){
  const c=state.care,wish=c.sceneWish,def=wish&&careWishDef(wish.scene),tab=$('wishTab'),mock=$('wishMockAd');
  // History is retained for wish rotation and satiety migration, never displayed as an active wish.
  tab.hidden=false;tab.textContent=sceneWishView?L('Показать желание по еде','Show food wish'):L('Показать желание заботы','Show care wish');
  mock.hidden=true;mock.disabled=true;$('wishFood').disabled=false;
  $('chefWishReward').querySelector('img').hidden=false;
  if(!sceneWishView)return;
  $('chefWishTitle').textContent=L('🐾 Желание заботы','🐾 Care Wish');
  if(!def){
    $('chefWishImage').src='assets/images/ui/care/chef-monocle.png';$('chefWishImage').alt='';
    $('chefWishQuote').textContent=L('«Пока распоряжений по заботе нет.»','“No care orders for now.”');
    $('chefWishName').textContent=L('Сейчас желаний заботы нет.','No care wishes right now.');
    $('chefWishTask').textContent=L('Новое желание появится здесь, когда Шеф его загадает.','Chef’s next wish will appear here.');
    $('chefWishProgress').textContent='';$('chefWishProgress').hidden=true;$('chefWishProgress').classList.remove('completed');
    $('chefWishReward').hidden=true;$('chefWishReward').querySelector('b').textContent='';
    $('wishFood').hidden=true;$('wishFood').disabled=true;$('wishFood').textContent='';
    $('chefWishHint').textContent=L('Шеф сообщит о новом желании.','Chef will let you know when he has a new wish.');
    return;
  }
  const unlocked=careSceneUnlocked(wish.scene,true),ready=!!chefAuthoredAssets[wish.scene],earlyOffer=careWishCanOfferEarlyAccess(wish),adCooldown=Math.max(0,AD_WATCH_COOLDOWN-(Date.now()-lastAdWatch)),canWatch=earlyOffer&&ready&&!adRequestPending&&!chefAnticRunning&&(testMode||!!ysdk?.adv?.showRewardedVideo&&adCooldown===0),cooling=!visualReview&&Date.now()<EventDirector.nextMajorAllowedAt;
  if(opened||markSeen)c.seenSceneWishId=wish.id;
  $('chefWishImage').src='assets/images/ui/care/'+def.image;$('chefWishImage').alt=L(...def.title);
  $('chefWishQuote').textContent=L('«Минутка внимания для Шефа!»','“A minute of attention for Chef!”');
  $('chefWishName').textContent=L(...def.title);
  $('chefWishTask').textContent=earlyOffer?L(`Бесплатно с уровня ${def.level}; ранний доступ по желанию.`,`Free from level ${def.level}; optional early access.`):L('Досмотри сценку до конца.','Watch the scene to the end.');
  $('chefWishProgress').textContent=L('Прогресс: 0/1','Progress: 0/1');$('chefWishProgress').hidden=false;
  $('chefWishProgress').classList.remove('completed');
  $('chefWishReward').hidden=false;$('chefWishReward').querySelector('img').hidden=true;
  const stat=def.key==='mood'?L('настроение','mood'):L('сытость','fullness'),gain=careWishVisibleGain(def);
  const fullCopy=def.key==='mood'?L('Настроение уже 100%','Mood is already 100%'):L('Сытость уже 100%','Fullness is already 100%');
  $('chefWishReward').querySelector('b').textContent=gain>0?L(`Награда: ${stat} до +${gain}`,`Reward: ${stat} up to +${gain}`):fullCopy;
  $('wishFood').hidden=false;$('wishFood').disabled=earlyOffer?adRequestPending:!unlocked||!ready||chefAnticRunning||cooling||adRequestPending;$('wishFood').textContent=earlyOffer?L('Другое бесплатное желание','Another free wish'):L(...def.action);
  mock.hidden=!earlyOffer;mock.disabled=!canWatch;mock.textContent=testMode?L('Тест: имитация рекламы','Test: mock ad'):L('Ранний доступ за рекламу','Watch ad for early access');
  $('chefWishHint').textContent=earlyOffer?(!ready?L('Сценка ещё загружается. Можно выбрать бесплатное желание.','The scene is loading. You can choose a free wish.'):
      !testMode&&!ysdk?.adv?.showRewardedVideo?L('Реклама недоступна на этой площадке. Бесплатный путь остаётся.','Ads are unavailable here. The free route remains.'):
      !testMode&&adCooldown>0?L(`Реклама через ${Math.ceil(adCooldown/1000)} сек. Бесплатный путь остаётся.`,`Ad in ${Math.ceil(adCooldown/1000)} sec. The free route remains.`):
      L('Реклама необязательна. Можно дождаться уровня.','Ads are optional. You can wait for the level.')):
    !unlocked?L('Сначала пригласи бабушку.','Hire Grandma first.'):
    !ready?(chefAuthoredLoadState[wish.scene]==='failed'?L('Не удалось загрузить сценку. Обнови страницу.','The scene could not load. Reload the page.'):L('Сценка загружается…','Scene loading…')):
    cooling?L('Шеф немного отдыхает.','Chef is taking a short break.'):gain===0?L('Сценка для удовольствия. Ни рыбов, ни рекламы.','Just for fun. No fish or ads required.'):L('Ни рыбов, ни рекламы не требуется.','No fish or ads required.');
}
const WISH_REWARD=5000;
function completeFoodWishAfterServing(index,now=Date.now()){
  const wish=state.treatWish;
  if(!wish||wish.index!==index||now>=wish.until)return false;
  const earned=!wish.rewarded&&!wish.completed;
  if(earned){state.food+=WISH_REWARD;state.total+=WISH_REWARD}
  state.lastCompletedTreatWish={...wish,rewarded:true,completed:true,servedAt:now};
  state.treatWish=null;state.nextTreatWish=now+(6+Math.random()*4)*60000;
  return earned;
}
function renderChefWish(markSeen=false){
  const active=state.treatWish&&Date.now()<state.treatWish.until?state.treatWish:null;
  const wish=active;
  const valid=wish&&carpetFood[wish.index];
  const completed=!!(valid&&wish.completed);
  if(valid&&!wish.id)wish.id=wish.until;
  const signature=valid?`${wish.index}:${wish.id}:${completed?'done':'new'}`:'';
  const opened=$('care').classList.contains('open');
  if((markSeen||opened)&&!sceneWishView)state.seenTreatWish=signature;
  $('openCare').classList.toggle('has-request',(!!signature&&state.seenTreatWish!==signature)||(!!state.care.sceneWish&&state.care.seenSceneWishId!==state.care.sceneWish.id));
  $('chefWishTitle').textContent=L('🐾 Желание Шефа','🐾 Chef’s Wish');
  $('wishFood').textContent=L('Показать в разделе «Еда»','Show in Food');
  $('wishFood').hidden=!valid||completed;
  $('chefWishName').textContent=valid?L(`Хочет: ${itemName(carpetFood[wish.index])}`,`Wants: ${itemName(carpetFood[wish.index])}`):L('Сейчас желаний по еде нет.','No food wishes right now.');
  $('chefWishTask').textContent=valid?L(`Задача: купить блюдо «${itemName(carpetFood[wish.index])}».`,`Task: buy “${itemName(carpetFood[wish.index])}”.`):L('Новое желание появится здесь, когда Шеф его загадает.','Chef’s next wish will appear here.');
  $('chefWishProgress').textContent=valid?(completed?L('Выполнено · 1/1','Completed · 1/1'):L('Прогресс: 0/1','Progress: 0/1')):'';$('chefWishProgress').hidden=!valid;
  $('chefWishProgress').classList.toggle('completed',completed);
  $('chefWishQuote').textContent=valid?L(`«Мурр… Хочу “${itemName(carpetFood[wish.index])}”.»`,`“Purr… I want ${itemName(carpetFood[wish.index])}.”`):L('«Пока распоряжений по меню нет.»','“No menu orders for now.”');
  $('chefWishImage').src=valid?treatCardImage(carpetFood[wish.index]):'assets/images/ui/care/wish-purple-can.png';
  $('chefWishImage').alt=valid?itemName(carpetFood[wish.index]):'';
  $('chefWishReward').hidden=!valid;
  $('chefWishReward').querySelector('b').textContent=completed?L(`Награда: +${format(WISH_REWARD)} рыбов получена`,`Reward: +${format(WISH_REWARD)} fish received`):L(`Награда: +${format(WISH_REWARD)} рыбов`,`Reward: +${format(WISH_REWARD)} fish`);
  $('chefWishHint').textContent=valid&&!completed?L('Нажмите кнопку — нужное блюдо будет подсвечено в каталоге.','Tap the button to highlight the dish in the catalog.'):L('Новое желание появится, когда Шеф его загадает.','A new wish will appear when Chef makes one.');
  renderCareSceneWish(opened,markSeen);
}
function compactNumber(n){
  const value=Math.max(0,Math.floor(Number(n)||0));
  const units=[[1e12,'трлн','T'],[1e9,'млрд','B'],[1e6,'млн','M'],[1e3,'тыс','K']];
  const unit=units.find(([base])=>value>=base);
  if(!unit)return String(value);
  const amount=Math.floor(value/unit[0]*10)/10;
  return amount.toLocaleString(gameLanguage==='en'?'en-US':'ru-RU',{minimumFractionDigits:1,maximumFractionDigits:1})+(gameLanguage==='en'?unit[2]:' '+unit[1]);
}
const price=u=>Math.floor(u.base*Math.pow(1.55,state.counts[u.id]));
const boostMultiplier=()=>Math.max(state.care.bonusUntil>Date.now()?2:1,state.adBonusUntil>Date.now()?3:1);
const rawPerClick=()=>1+upgrades.reduce((n,u)=>n+(u.click||0)*state.counts[u.id],0);
const perClick=()=>Math.floor(rawPerClick()*boostMultiplier());
const treatPrice=treat=>Math.max(12,treat.minimumPrice||0,Math.floor(rawPerClick()*treat.cost));
const baseCps=()=>upgrades.reduce((n,u)=>n+(u.cps||0)*state.counts[u.id],0);
const cps=()=>baseCps()*boostMultiplier();
const adRewardAmount=()=>Math.max(100,Math.floor(cps()*180),rawPerClick()*30);
if(!Array.isArray(state.earnedAchievements))state.earnedAchievements=achievements.filter(a=>a.done()).map(a=>a.name);
const CLOUD_SAVE_KEY='absurd8State';
let ysdk=null,yandexPlayer=null,cloudSaveReady=false,cloudSaveTimer=null,cloudSaveInFlight=false;
let gameplayActive=false,loadingReady=false,brandIntroFinished=false,platformPaused=false;
let parentSdkPromise=null;
try{if(parent!==window)parentSdkPromise=parent.yandexSdkPromise||null}catch(error){}
let initialDataReady=(!window.YaGames&&!parentSdkPromise)||testMode,introMinElapsed=false,introFinishStarted=false;
let adPlaying=false,adRequestPending=false;
let economyReady=false,economyLastTick=performance.now();
const NativeAudioContext=window.AudioContext||window.webkitAudioContext;
let sharedAudioContext=null;
const sharedAudioBuffers=new Map();
const sharedAudioLoads=new Map();
function audioContext(){if(!sharedAudioContext&&NativeAudioContext)sharedAudioContext=new NativeAudioContext();return sharedAudioContext}
async function loadWebAudioBuffer(url){
  if(sharedAudioBuffers.has(url))return sharedAudioBuffers.get(url);
  if(sharedAudioLoads.has(url))return sharedAudioLoads.get(url);
  const promise=(async()=>{const context=audioContext();if(!context)throw new Error('Web Audio API is not supported');const response=await fetch(url,{cache:'force-cache'});if(!response.ok)throw new Error(`Audio load failed: ${response.status}`);const bytes=await response.arrayBuffer();const buffer=await context.decodeAudioData(bytes.slice(0));sharedAudioBuffers.set(url,buffer);sharedAudioLoads.delete(url);return buffer})().catch(error=>{sharedAudioLoads.delete(url);throw error});
  sharedAudioLoads.set(url,promise);return promise;
}
class WebAudioTrack{
  constructor(url){this.url=url;this.loop=false;this._volume=1;this._offset=0;this._playing=false;this._source=null;this._gain=null;this._buffer=null;this._startedAt=0;this._pendingPlay=null;this._listeners={ended:new Set(),error:new Set()};this._preload='none'}
  get paused(){return !this._playing} get readyState(){return this._buffer?4:0} get duration(){return this._buffer?.duration||0} get volume(){return this._volume}
  set volume(value){this._volume=Math.max(0,Math.min(1,Number(value)||0));if(this._gain)this._gain.gain.value=this._volume}
  get preload(){return this._preload} set preload(value){this._preload=value;if(value==='auto')this.load().catch(()=>{})}
  get currentTime(){if(this._playing&&this._buffer){const elapsed=Math.max(0,(audioContext()?.currentTime||0)-this._startedAt);return this.loop&&this.duration?elapsed%this.duration:Math.min(elapsed,this.duration||elapsed)}return this._offset}
  set currentTime(value){this._offset=Math.max(0,Number(value)||0)}
  async load(){this._buffer=this._buffer||await loadWebAudioBuffer(this.url);return this}
  cloneNode(){const copy=new WebAudioTrack(this.url);copy._buffer=this._buffer;copy.loop=this.loop;copy.volume=this.volume;return copy}
  addEventListener(type,handler,options={}){if(!this._listeners[type])this._listeners[type]=new Set();this._listeners[type].add({handler,once:!!options.once})}
  _emit(type){const listeners=this._listeners[type];if(!listeners)return;[...listeners].forEach(entry=>{try{entry.handler()}catch(error){}if(entry.once)listeners.delete(entry)})}
  // At most one asynchronous start owns a track. A pause revokes that ownership
  // even before AudioContext.resume() or decoding has completed.
  async play(){
    if(this._playing)return;
    if(this._pendingPlay)return this._pendingPlay.promise;
    const request={};this._pendingPlay=request;
    request.promise=this._start(request);return request.promise;
  }
  async _start(request){
    let source=null,gain=null;
    try{
      const context=audioContext();if(!context)throw new Error('Web Audio API is not supported');
      if(context.state==='suspended')await context.resume();
      if(this._pendingPlay!==request)return;
      this._buffer=this._buffer||await loadWebAudioBuffer(this.url);
      if(this._pendingPlay!==request)return;
      source=context.createBufferSource();gain=context.createGain();
      source.buffer=this._buffer;source.loop=!!this.loop;gain.gain.value=this._volume;
      source.connect(gain);gain.connect(context.destination);
      const offset=this.duration?this._offset%this.duration:0;
      this._source=source;this._gain=gain;this._playing=true;this._startedAt=context.currentTime-offset;
      source.onended=()=>{
        // WebAudio may deliver the ended event after stop() and a newer play().
        if(this._source!==source)return;
        this._source=null;this._gain=null;this._playing=false;this._offset=0;
        this._disconnect(source,gain);this._emit('ended');
      };
      source.start(0,offset);
    }catch(error){
      if(this._source===source){this._source=null;this._gain=null;this._playing=false}
      this._disconnect(source,gain);
      if(this._pendingPlay===request){this._emit('error');throw error}
    }finally{if(this._pendingPlay===request)this._pendingPlay=null}
  }
  _disconnect(source,gain){try{source?.disconnect()}catch(error){}try{gain?.disconnect()}catch(error){}}
  pause(){
    this._pendingPlay=null;
    if(!this._playing)return;
    this._offset=this.currentTime;this._playing=false;
    const source=this._source,gain=this._gain;
    // Clear the identity before stop(), so even a synchronous ended callback is stale.
    this._source=null;this._gain=null;
    try{source?.stop()}catch(error){}
    this._disconnect(source,gain);
  }
}
const soundExt='mp3';
const zoomiesAudioTracks=[1,2].map(()=>{const audio=new WebAudioTrack(`assets/audio/tygydyk-owner.${soundExt}?v=20260924-3`);audio.preload='auto';audio.volume=1;audio.loop=false;return audio});
let zoomiesAudio=zoomiesAudioTracks[0];
let zoomiesAudioStarted=false;
function pauseZoomiesAudio(){zoomiesAudioTracks.forEach(audio=>audio.pause());zoomiesAudioStarted=false}
function syncZoomiesAudio(){
  if(!state.sfx||zoomiesElapsed<0||zoomiesBlocked()){pauseZoomiesAudio();return}
  if(zoomiesAudioStarted||zoomiesAudio.readyState<2)return;
  zoomiesAudioStarted=true;zoomiesAudio.currentTime=(zoomiesElapsed/1000)%(zoomiesAudio.duration||4);
  zoomiesAudio.play().catch(()=>{});
}
const soundNames=['ui-click','feed','buy','error','level','reward','cat-food','cat-happy','cat-happy-2','cat-soft','cat-purr-15','toy-yarn','toy-mouse','toy-slipper','toy-feather','toy-fish','vase-tap','vase-break','chair-scratch','chair-rip'];
const soundBank=Object.fromEntries(soundNames.map(name=>{const audio=new WebAudioTrack(`assets/audio/${name}.${soundExt}?v=20260831-9`);audio.preload='auto';return[name,audio]}));
const backgroundMusic=new WebAudioTrack(`assets/audio/chef-theme.${soundExt}?v=20260910-2`);backgroundMusic.loop=true;backgroundMusic.preload='auto';backgroundMusic.volume=.42;
const activeSounds=new Set();
const MUSIC_VOLUME=.42,MUSIC_DUCK_VOLUME=.08;
let musicRampTimer,duckRestoreTimer,duckUntil=0;
function rampMusic(target,duration=220){clearInterval(musicRampTimer);const start=backgroundMusic.volume,steps=10,delta=(target-start)/steps;let step=0;musicRampTimer=setInterval(()=>{step++;backgroundMusic.volume=Math.max(0,Math.min(1,start+delta*step));if(step>=steps)clearInterval(musicRampTimer)},duration/steps)}
function duckMusic(duration){duckUntil=Math.max(duckUntil,Date.now()+duration);rampMusic(MUSIC_DUCK_VOLUME);clearTimeout(duckRestoreTimer);duckRestoreTimer=setTimeout(()=>{const wait=duckUntil-Date.now();if(wait>20)duckRestoreTimer=setTimeout(()=>rampMusic(MUSIC_VOLUME,500),wait);else rampMusic(MUSIC_VOLUME,500)},duration)}
const needsLandscape=()=>matchMedia('(orientation:portrait) and (max-width:899px)').matches;
let masterOrientationPaused=false,windowBlurred=false;
addEventListener('message',event=>{if(event.source!==parent||event.origin!==location.origin||event.data?.type!=='master-orientation')return;masterOrientationPaused=!!event.data.paused;const scale=Number(event.data.scale);if(Number.isFinite(scale)&&scale>0){document.documentElement.style.setProperty('--ui-unit',`${1/scale}px`);document.documentElement.classList.toggle('small-screen',scale<.75)}syncOrientation()});
function gameIsPaused(){return adPlaying||platformPaused||masterOrientationPaused||windowBlurred||!brandIntroFinished||document.visibilityState==='hidden'||needsLandscape()}
let helperSpeech=null;
const EVENT_DIRECTOR_CONFIG={anticCooldownMinMs:45000,anticCooldownMaxMs:60000,zoomiesCooldownMs:90000};
const EventDirector={
  major:null,until:0,activeEvent:null,lastMajorEvent:null,nextMajorAllowedAt:0,lastZoomiesAt:0,lastAnticAt:0,
  begin(name,duration=0){
    this.cleanup();
    if(this.major&&this.major!==name)return false;
    this.helperSpeech?.cancel();
    this.major=this.activeEvent=name;
    this.until=duration>0?Date.now()+duration:0;
    document.documentElement.dataset.majorEvent=name;
    cancelRoomEvent();
    return true;
  },
  end(name){
    if(name&&this.major!==name)return;
    const completed=this.major,now=Date.now();
    if(completed==='chef-antic'||completed==='zoomies'){
      this.lastMajorEvent=completed;
      if(completed==='zoomies')this.lastZoomiesAt=now;else this.lastAnticAt=now;
      this.nextMajorAllowedAt=now+(completed==='zoomies'?EVENT_DIRECTOR_CONFIG.zoomiesCooldownMs:
        EVENT_DIRECTOR_CONFIG.anticCooldownMinMs+Math.random()*(EVENT_DIRECTOR_CONFIG.anticCooldownMaxMs-EVENT_DIRECTOR_CONFIG.anticCooldownMinMs));
    }
    this.major=this.activeEvent=null;this.until=0;
    delete document.documentElement.dataset.majorEvent;
    resumeRoomEvent();
  },
  cleanup(){
    // Animated scenes own completion. A suspended frame must not release their lock.
    if(this.major&&this.major!=='chef-antic'&&this.major!=='zoomies'&&this.until>0&&Date.now()>=this.until)this.end(this.major);
  },
  busy(except=null){this.cleanup();return !!this.major&&this.major!==except},
  uiBusy(sourcePanel=null){
    const permitted=sourcePanel==='foodShop'||sourcePanel==='care';
    const selector=permitted?`.shop.open:not(#${sourcePanel}),.reward-confirm.show,.level-celebration.show,.game.layout-mode`:
      '.shop.open,.reward-confirm.show,.level-celebration.show,.game.layout-mode';
    return !!document.querySelector(selector);
  },
  canStartMajor(name,{sourcePanel=null,manualReview=false}={}){
    const autonomous=name==='chef-antic'||name==='zoomies';
    const cooling=autonomous&&!(visualReview&&manualReview)&&this.major!==name&&Date.now()<this.nextMajorAllowedAt;
    return !gameIsPaused()&&!adRequestPending&&!cooling&&!this.uiBusy(sourcePanel)&&!this.busy(name);
  },
  canRunIdle(){
    return !gameIsPaused()&&!adRequestPending&&!this.uiBusy()&&!this.busy()&&!document.querySelector('.game.zoomies-running');
  }
};
let chefAnticRunning=false,chefAnticTimer=null,chefAnticFrameTimer=null,chefAnticRaf=0,chefAnticCurrentFrame=null,lastChefAnticId='';
const CHEF_ANTIC_ATLAS_SOURCE={width:2025,height:2922};
const chefAnticAtlasFrames={
  vase_watch:{x:6,y:6,w:457,h:480},vase_push:{x:469,y:6,w:434,h:480},vase_shards:{x:909,y:6,w:477,h:459},vase_smug:{x:1392,y:6,w:397,h:480},
  yarn_play:{x:1795,y:6,w:175,h:480},yarn_pounce:{x:6,y:492,w:185,h:480},yarn_tangle:{x:197,y:492,w:300,h:451},yarn_more_tangle:{x:503,y:492,w:301,h:380},yarn_fully_tangled:{x:810,y:492,w:311,h:452},
  butterfly_notice:{x:1127,y:492,w:307,h:419},butterfly_reach:{x:1440,y:492,w:301,h:417},butterfly_catch:{x:6,y:978,w:300,h:441},butterfly_eat:{x:312,y:978,w:301,h:425},butterfly_savor:{x:619,y:978,w:165,h:480},
  tail_try:{x:790,y:978,w:218,h:480},tail_try_more:{x:1014,y:978,w:191,h:480},tail_almost:{x:1211,y:978,w:272,h:396},tail_catch:{x:1489,y:978,w:301,h:389},tail_lick_tip:{x:1796,y:978,w:223,h:480},
  sleep_back:{x:6,y:1464,w:281,h:480},sleep_doze:{x:293,y:1464,w:272,h:480},sleep_asleep:{x:571,y:1464,w:316,h:480},
  groom_back:{x:893,y:1464,w:470,h:480},groom_lick_leg:{x:1369,y:1464,w:434,h:480},groom_side_glance:{x:6,y:1950,w:470,h:480},
  sing_right_soft:{x:482,y:1950,w:278,h:480},sing_right_louder:{x:766,y:1950,w:272,h:480},sing_right_loudest:{x:1044,y:1950,w:281,h:480},
  chair_scratch:{x:1331,y:1950,w:332,h:449},chair_chaos:{x:1669,y:1950,w:318,h:462},chair_lick:{x:6,y:2436,w:318,h:404},chair_smug:{x:330,y:2436,w:318,h:406},chair_walk:{x:654,y:2436,w:340,h:382},
  sing_left_loud:{x:1000,y:2436,w:481,h:480}
};
const chefAnticAtlas=new Image();
let chefAnticAtlasReady=false,chefAnticAtlasFailed=false;
chefAnticAtlas.onload=()=>{chefAnticAtlasReady=true;chefAnticAtlasFailed=false};
chefAnticAtlas.onerror=()=>{chefAnticAtlasReady=false;chefAnticAtlasFailed=true};
chefAnticAtlas.src='assets/images/antics/chef-antics-atlas.webp?v=20260923-19';
const chefTailV05=window.ChefTailV05||null;
let chefTailV05Assets=null,chefTailV05Failed=false;
if(chefTailV05)chefTailV05.load().then(assets=>{chefTailV05Assets=assets}).catch(()=>{chefTailV05Failed=true});
const chefAuthored=window.ChefAuthoredScenes||null,chefAuthoredAssets=Object.create(null),chefAuthoredLoadState=Object.create(null);
let chefAuthoredWaitingId=null,chefFurPurr=null;
// The production fallback remains available; explicit review waits for the authored artwork.
for(const id of ['yarn','vase','overfeed','fur-rub','chair','butterfly','slippers','sad-bowl']){
  chefAuthoredLoadState[id]=chefAuthored?'loading':'failed';
  if(chefAuthored)chefAuthored.load(id).then(assets=>{chefAuthoredAssets[id]=assets;chefAuthoredLoadState[id]='ready';refreshChefAuthoredReviewStatus(id)}).catch(()=>{chefAuthoredLoadState[id]='failed';refreshChefAuthoredReviewStatus(id)});
}
const helperStageAtlasDefs={
  grandma:{
    src:'assets/images/helpers/grandma-stages.webp?v=20260923-25',width:912,height:608,
    thresholds:[1,3,6,10,15],scales:[1,1.03,.98,1.14,1],xScales:[1,1,1,1,1],
    frames:[
      {key:'grandma_01_hot_dish',x:40,y:19,w:224,h:280},
      {key:'grandma_02_festive_plate',x:348,y:19,w:216,h:280},
      {key:'grandma_03_feast_hq',asset:'assets/images/helpers/grandma-stage-03-hq.webp?v=20260923-29',x:655,y:19,w:210,h:280},
      {key:'grandma_04_feast',x:42,y:323,w:220,h:280},
      {key:'grandma_crowd_hq',asset:'assets/images/helpers/grandma-stage-05-crowd-hq.webp?v=20260923-29',x:316,y:411,w:280,h:192}
    ]
  },
  mouse:{
    src:'assets/images/helpers/mice-stages.webp?v=20260923-23',width:882,height:588,
    thresholds:[1,2,4,7,10],scales:[1.3,1.55,1.95,2.35,2.75],xScales:[1,1,1,1,1],
    frames:[
      {key:'mice_01_hammock_2',x:12,y:23,w:270,h:266},
      {key:'mice_02_hammock_3',x:306,y:30,w:270,h:259},
      {key:'mice_03_gazebo',x:604,y:19,w:261,h:270},
      {key:'mice_04_house',x:13,y:313,w:267,h:270},
      {key:'mice_05_castle',x:307,y:313,w:267,h:270}
    ]
  },
  delivery:{
    src:'assets/images/helpers/delivery-stages.webp?v=20260923-23',width:852,height:852,
    thresholds:[1,2,3,4,6,8,11,15],scales:[.82,.9,.98,1.04,1.1,1.18,1.28,1.4],xScales:[1,1,1,1,1,1,1,1],
    frames:[
      {key:'delivery_01_on_foot',x:16,y:19,w:251,h:260},
      {key:'delivery_02_many_boxes',x:296,y:19,w:260,h:260},
      {key:'delivery_03_cart',x:581,y:19,w:257,h:260},
      {key:'delivery_04_scooter',x:12,y:305,w:260,h:258},
      {key:'delivery_05_tricycle',x:296,y:304,w:260,h:259},
      {key:'delivery_06_van',x:580,y:309,w:260,h:254},
      {key:'delivery_07_truck',x:12,y:587,w:260,h:260},
      {key:'delivery_08_airship_hq',asset:'assets/images/helpers/delivery-stage-08-airship-hq.webp?v=20260923-29',x:296,y:596,w:260,h:251}
    ]
  }
};
const helperStageAtlases={},helperStageFrameCache=new Map();
Object.entries(helperStageAtlasDefs).forEach(([kind,def])=>{
  const image=new Image();
  image.onload=()=>{def.ready=true;render(true)};
  image.onerror=()=>{def.ready=false};
  image.src=def.src;
  helperStageAtlases[kind]=image
});
const helperStageOverrides={grandma:null,mouse:null,delivery:null};
function helperStageIndexFromCount(kind,count){
  const def=helperStageAtlasDefs[kind];
  if(!def||count<=0)return 0;
  let index=0;
  def.thresholds.forEach((threshold,i)=>{if(count>=threshold)index=i});
  return Math.min(index,def.frames.length-1)
}
function helperStageIndex(kind,count){
  if(kind==='grandma'&&chefAnticRunning&&lastChefAnticId==='overfeed')return 2;
  const override=helperStageOverrides[kind];
  if(testMode&&Number.isInteger(override))return Math.max(0,Math.min(helperStageAtlasDefs[kind].frames.length-1,override));
  return helperStageIndexFromCount(kind,count)
}
function helperStageFrameUrl(kind,index){
  const def=helperStageAtlasDefs[kind],atlas=helperStageAtlases[kind],frame=def?.frames[index];
  if(!def||!frame)return null;
  if(frame.asset)return frame.asset;
  if(!atlas||!def.ready)return null;
  const cacheKey=`${kind}:${index}`;
  if(helperStageFrameCache.has(cacheKey))return helperStageFrameCache.get(cacheKey);
  const canvas=document.createElement('canvas');
  canvas.width=frame.w;canvas.height=frame.h;
  const ctx=canvas.getContext('2d');
  ctx.clearRect(0,0,frame.w,frame.h);
  ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
  ctx.drawImage(atlas,frame.x,frame.y,frame.w,frame.h,0,0,frame.w,frame.h);
  const url=canvas.toDataURL('image/png');
  helperStageFrameCache.set(cacheKey,url);
  return url
}
function renderStagedHelper(kind,elementId){
  const def=helperStageAtlasDefs[kind],element=$(elementId);
  if(!def||!element)return;
  const index=helperStageIndex(kind,state.counts[kind]||0),frame=def.frames[index];
  const url=helperStageFrameUrl(kind,index);
  if(url&&element.dataset.helperFrame!==frame.key&&element.dataset.helperPendingFrame!==frame.key){
    const expectedFrame=frame.key;
    element.dataset.helperPendingFrame=expectedFrame;
    element.classList.add('helper-frame-loading');
    const revealFrame=()=>{
      if(element.dataset.helperPendingFrame!==expectedFrame)return;
      element.dataset.helperFrame=expectedFrame;
      delete element.dataset.helperPendingFrame;
      element.classList.remove('helper-frame-loading');
      element.classList.remove('helper-stage-change');
      void element.offsetWidth;
      element.classList.add('helper-stage-change');
      setTimeout(()=>element.classList.remove('helper-stage-change'),620)
    };
    const failFrame=()=>{
      if(element.dataset.helperPendingFrame!==expectedFrame)return;
      delete element.dataset.helperPendingFrame;
      element.classList.remove('helper-frame-loading')
    };
    if(element.getAttribute('src')===url&&element.complete&&element.naturalWidth)revealFrame();
    else{
      element.addEventListener('load',revealFrame,{once:true});
      element.addEventListener('error',failFrame,{once:true});
      element.src=url
    }
  }
  const previousStage=element.dataset.helperStage;
  element.dataset.helperStage=String(index+1);
  element.style.setProperty('--helper-stage-scale',String(def.scales[index]||1));
  element.style.setProperty('--helper-stage-scale-x',String(def.xScales?.[index]||1));
  if(previousStage!==element.dataset.helperStage){
    applyLayout();
    if(selectedLayoutItem===element)updateLayoutControls()
  }
}
function stagedHelperVisible(kind){
  if(kind==='grandma'&&chefAnticRunning&&lastChefAnticId==='overfeed')return true;
  return (testMode&&Number.isInteger(helperStageOverrides[kind]))||(state.helperUntil[kind]||0)>Date.now()
}
function stepHelperStageForTest(kind,delta){
  const def=helperStageAtlasDefs[kind];
  if(!def)return;
  const current=Number.isInteger(helperStageOverrides[kind])?helperStageOverrides[kind]:helperStageIndexFromCount(kind,state.counts[kind]||0);
  const next=(current+delta+def.frames.length)%def.frames.length;
  helperStageOverrides[kind]=next;
  const names={
    grandma:['блюдо','праздничная тарелка','жаркое без стула','пир','совет бабушек'],
    mouse:['две мыши','три мыши','беседка','мышиный дом','мышиный замок'],
    delivery:['пешком','гора коробок','тележка','скутер','трицикл','фургон','грузовик','дирижабль']
  };
  $('phrase').textContent=`Тест: ${names[kind]?.[next]||'стадия'} · ${next+1}/${def.frames.length}.`;
  render(true)
}
// Laser sessions: three paid activations/renewals at most, then five minutes
// without the laser. The prior active deadline is retained; no paid time or
// cumulative upgrade level is removed when migrating an older save.
function normalizeLaserCycle(now=Date.now()){
  const raw=state.laserCycle,until=Number.isFinite(state.helperUntil.laser)?Math.max(0,state.helperUntil.laser):0;
  state.helperUntil.laser=until;
  const clock=Math.max(now,Number.isFinite(raw?.clock)?raw.clock:0);
  let used=Number.isInteger(raw?.used)?Math.max(0,Math.min(LASER_MAX_PURCHASES,raw.used)):0;
  if(until>0&&until+LASER_REST_MS>clock&&state.counts.laser>0){
    // In a V24 save only the remaining paid time is known, not the exact
    // history; conservatively count its outstanding five-minute portions.
    if(!used)used=Math.min(LASER_MAX_PURCHASES,Math.max(1,Math.ceil((until-clock)/LASER_PLAY_MS)));
  }else if(!until||until+LASER_REST_MS<=clock)used=0;
  state.laserCycle={used,clock};
}
function syncLaserCycle(now,wasPaused){
  if(!state.laserCycle)normalizeLaserCycle(now);
  if(!Number.isFinite(state.helperUntil.laser))state.helperUntil.laser=0;
  const cycle=state.laserCycle,previous=cycle.clock,effective=Math.max(now,previous),elapsed=effective-previous;
  // Paid active time follows existing helper pause semantics. A rest period
  // already started is real elapsed time and is not extended by a pause.
  if(wasPaused&&elapsed&&state.helperUntil.laser>previous)state.helperUntil.laser+=elapsed;
  cycle.clock=effective;
  if(state.helperUntil.laser+LASER_REST_MS<=effective)cycle.used=0;
}
function laserCycleStatus(now=Date.now()){
  const cycle=state.laserCycle,clock=Math.max(now,cycle?.clock||0),until=Number.isFinite(state.helperUntil.laser)?Math.max(0,state.helperUntil.laser):0;
  const readyAt=until>0?until+LASER_REST_MS:0,used=readyAt>clock?(cycle?.used||0):0;
  return {clock,until,readyAt,used,active:until>clock,blocked:used>=LASER_MAX_PURCHASES,wait:used>=LASER_MAX_PURCHASES?Math.max(0,readyAt-clock):0};
}
function laserWaitText(ms){const secs=Math.ceil(ms/1000);return `${Math.floor(secs/60)}:${String(secs%60).padStart(2,'0')}`}
let timerCheckpoint=Date.now(),timersWerePaused=false;
function syncPausedTimers(){
  const now=Date.now(),elapsed=Math.max(0,now-timerCheckpoint);
  syncLaserCycle(now,timersWerePaused);
  if(timersWerePaused&&elapsed){
    const shift=(object,key)=>{if(object&&Number.isFinite(object[key])&&object[key]>timerCheckpoint)object[key]+=elapsed};
    for(const map of [state.helperUntil,state.treatUntil])Object.keys(map||{}).forEach(key=>{if(map!==state.helperUntil||key!=='laser')shift(map,key)});
    shift(state,'adBonusUntil');shift(state,'nextTreatWish');shift(state.treatWish,'until');
    shift(state.care,'bonusUntil');shift(state.care,'nextRequest');shift(state.care,'nextSceneWishAt');
    if(state.care)state.care.last+=elapsed;
  }
  timerCheckpoint=now;
  timersWerePaused=brandIntroFinished&&gameIsPaused();
  document.documentElement.classList.toggle('game-paused',timersWerePaused);
}
function ensureMusic(){if(state.music&&!gameIsPaused()&&backgroundMusic.paused)backgroundMusic.play().catch(()=>{})}
let audioPrepared=false,audioUnlocked=false;
function unlockAudio(){
  if(audioUnlocked){ensureMusic();return}
  if(!audioPrepared){Object.values(soundBank).forEach(audio=>audio.load());backgroundMusic.load();audioPrepared=true}
  if(!state.music||gameIsPaused())return;
  audioUnlocked=true;
  backgroundMusic.play().catch(()=>{audioUnlocked=false});
}
document.addEventListener('pointerdown',unlockAudio,{capture:true});
document.addEventListener('keydown',unlockAudio,{capture:true});
function playSound(name,volume=1,duckDuration=null){if(!state.sfx||gameIsPaused())return;ensureMusic();const source=soundBank[name];if(!source)return;if(name.startsWith('cat-')&&name!=='cat-food'&&duckDuration!==0)duckMusic(duckDuration??(name==='cat-purr-15'?15000:2200));const player=source.cloneNode();player.volume=volume;activeSounds.add(player);const done=()=>activeSounds.delete(player);player.addEventListener('ended',done,{once:true});player.addEventListener('error',done,{once:true});player.play().catch(done);return player}
let lastFeedSound=0;
function playFeedSound(){if(Date.now()-lastFeedSound<3200)return;lastFeedSound=Date.now();playSound('feed',.72)}
let lastPurr=0;
function playPurr(force=false){if(!force&&Date.now()-lastPurr<18000)return;lastPurr=Date.now();playSound('cat-purr-15',.82)}
let thoughtTimer,delayedThoughtTimer,previousThoughtMessage='',thoughtBatchTimer,thoughtBatch={count:0,refused:false},hungerThoughtShown=false,lastHungerThoughtAt=0,hungerQuipIndex=0;
const catReactionImages={happy:'assets/images/reactions/reaction-happy.webp',fussy:'assets/images/reactions/reaction-fussy.webp',stunned:'assets/images/reactions/reaction-stunned.webp',shock:'assets/images/reactions/reaction-shock.webp',pleading:'assets/images/reactions/reaction-pleading.webp',hunting:'assets/images/reactions/reaction-hunting.webp',judging:'assets/images/reactions/reaction-judging.webp',innocent:'assets/images/reactions/reaction-innocent.webp',why:'assets/images/reactions/reaction-why.webp'};
const catReactionNames={happy:['Довольный Шеф','Satisfied Chef'],fussy:['Привередливый Шеф','Fussy Chef'],stunned:['Ошеломлённый Шеф','Stunned Chef'],shock:['Удивлённый Шеф','Surprised Chef'],pleading:['Голодный Шеф','Hungry Chef'],hunting:['Охотничий взгляд Шефа','Chef on the hunt'],judging:['Осуждающий Шеф','Judging Chef'],innocent:['Невиновный Шеф','Innocent Chef'],why:['Шеф требует объяснений','Chef demands an explanation']};
catReactionImages.trash='assets/images/reactions/reaction-trash.webp';
catReactionNames.trash=['Шеф чувствует Зло','Chef senses evil'];
const chefPortrait=window.ChefReactionFrames||null,chefPortraitImages={},chefStillPortraitImages={};
let chefPortraitRaf=0,chefNextMicro=chefPortrait?.nextMicroAt()??24,chefMicroClicks=0,chefMicroLast=0;
function getChefPortraitImage(key){
  if(!chefPortraitImages[key]){const art=new Image();art.src=chefPortrait.sheets[key].url;chefPortraitImages[key]=art}
  return chefPortraitImages[key];
}
function paintChefPortrait(kind,thought){
  const track=chefPortrait?.tracks[kind],canvas=$('catReactionPortrait');
  if(!track||!canvas)return false;
  const art=getChefPortraitImage(track.sheet),ctx=canvas.getContext?.('2d');
  if(!ctx||!art.complete||!art.naturalWidth)return false;
  // Authored portraits resize the shared canvas; atlas reactions retain their own framing.
  canvas.width=384;canvas.height=288;canvas.style.removeProperty('filter');
  const sheet=chefPortrait.sheets[track.sheet],fx=art.naturalWidth/sheet.width,fy=art.naturalHeight/sheet.height;
  const reduced=!!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const started=performance.now(),epoch=thought.dataset.portraitEpoch;
  function draw(now){
    if(thought.dataset.portraitEpoch!==epoch||!thought.classList.contains('show')&&now>started)return;
    const [x,y,w,h]=chefPortrait.frameAt(track,now-started,reduced);
    const scale=Math.min((canvas.width-20)/w,(canvas.height-12)/h),dw=w*scale,dh=h*scale;
    ctx.clearRect(0,0,canvas.width,canvas.height);
    ctx.drawImage(art,x*fx,y*fy,w*fx,h*fy,(canvas.width-dw)/2,canvas.height-dh-5,dw,dh);
    if(!reduced&&now-started<3500)chefPortraitRaf=requestAnimationFrame(draw);
  }
  draw(started);
  return true;
}
function chooseThoughtSide(random=Math.random()){return random<.5?'from-left':'from-right'}
function getChefStillPortraitImage(kind){
  if(!chefStillPortraitImages[kind]){
    const art=new Image();art.src=catReactionImages[kind];chefStillPortraitImages[kind]=art;
  }
  return chefStillPortraitImages[kind];
}
function showCatThought(kind,text){
  // The authored scene owns its opening/final face; no delayed idle thought may overwrite it.
  if(chefAnticRunning&&(chefAuthoredAssets[lastChefAnticId]||chefAntics[lastChefAnticId]?.type==='tail-v05'))return;
  helperSpeech?.cancel();
  const thought=$('catThought'),canvas=$('catReactionPortrait');
  const epoch=beginChefPortraitChange(false),side=chooseThoughtSide();
  const reaction=catReactionImages[kind]?kind:'fussy',requestedAt=performance.now();
  // Hunting is the approved expressive face, not the substitute full-body stalk atlas.
  const animated=reaction!=='hunting'&&paintChefPortrait(reaction,thought);
  const reveal=()=>{
    if(thought.dataset.portraitEpoch!==epoch)return;
    canvas?.setAttribute('role','img');canvas?.setAttribute('aria-label',L(...catReactionNames[reaction]));canvas?.setAttribute('aria-hidden','false');
    $('catThoughtText').textContent=text;
    $('catThoughtText').hidden=!text;
    thought.className=`cat-thought ${reaction} ${animated?'growing-portrait ':''}${side}`;
    void thought.offsetWidth;thought.classList.add('show');
  };
  if(animated){canvas.hidden=false;reveal()}
  else{
    const art=getChefStillPortraitImage(reaction);
    const ready=()=>{
      // A slow or obsolete load must never revive the opening face at the end of another scene.
      if(thought.dataset.portraitEpoch!==epoch||performance.now()-requestedAt>750)return;
      if(paintChefStillPortrait(art,{staticReaction:true}))reveal();
    };
    if(art.complete&&art.naturalWidth)ready();
    else art.addEventListener('load',ready,{once:true});
  }
  thoughtTimer=setTimeout(()=>{if(thought.dataset.portraitEpoch===epoch)beginChefPortraitChange(false)},4000);
}
function maybeChefTapReaction(){
  if(!chefPortrait||++chefMicroClicks<chefNextMicro||Date.now()-chefMicroLast<36000||!EventDirector.canRunIdle()||$('catThought').classList.contains('show'))return;
  chefMicroClicks=0;chefNextMicro=chefPortrait.nextMicroAt();
  const kind=chefPortrait.moodReaction(state.care);if(!kind)return;
  chefMicroLast=Date.now();
  const texts={pleading:['Руки есть. Рыба где?','You have hands. Where is the fish?'],fussy:['Вы зарплату отрабатываете?','Are you earning your salary?'],happy:['Я знаю, что я красивый.','I know I look good.']};
  showCatThought(kind,L(...texts[kind]));
  if(kind==='happy')playPurr();
}
function showCatThoughtDelayed(kind,text,delay=2000){clearTimeout(delayedThoughtTimer);delayedThoughtTimer=setTimeout(()=>showCatThought(kind,text),delay)}
function treatText(treat,key){const pair=treat[key];return pair?L(pair[0],pair[1]):''}
function queueCatThought(refused){thoughtBatch.count++;thoughtBatch.refused||=refused;clearTimeout(thoughtBatchTimer);thoughtBatchTimer=setTimeout(()=>{const batch=thoughtBatch;thoughtBatch={count:0,refused:false};if(batch.count>1)showCatThought(batch.refused?'fussy':'happy',batch.refused?L('Шеф ознакомился с меню. Некоторые позиции велел унести.','Chef reviewed the menu. Several items were ordered out.'):L('Шеф ознакомился с меню и одобрил выбор.','Chef reviewed the menu and approved the selection.'));else if(batch.refused)showCatThought('fussy',Math.random()<.22?L('Ой, бабочка… Шеф уже забыл, что заказывал.','Oh, a butterfly… Chef has forgotten what he ordered.'):L('Шеф передумал. Унесите это немедленно.','Chef changed his mind. Remove this at once.'));else showCatThought('happy',L('Котик доволен. Можно продолжать обслуживание.','The kitty is pleased. Service may continue.'))},800)}
function initCatThoughts(){const preload=()=>{Object.keys(catReactionImages).forEach(getChefStillPortraitImage);if(chefPortrait)Object.keys(chefPortrait.sheets).forEach(getChefPortraitImage);};if('requestIdleCallback'in window)requestIdleCallback(preload,{timeout:6000});else setTimeout(preload,4500);new MutationObserver(()=>{const message=$('phrase').textContent;if(message===previousThoughtMessage)return;previousThoughtMessage=message;if(message.startsWith('Шеф демонстративно')||message.startsWith('Chef made a show'))queueCatThought(true);else if(message.startsWith('Шеф принял блюдо')||message.startsWith('Chef accepted'))queueCatThought(false)}).observe($('phrase'),{childList:true,characterData:true,subtree:true})}
function stopEffects(){pauseZoomiesAudio();activeSounds.forEach(audio=>{audio.pause();audio.currentTime=0});activeSounds.clear()}
function stopAllSounds(){backgroundMusic.pause();stopEffects()}
function trackEvent(name,params={}){try{window.dataLayer?.push({event:name,...params});if(window.YM_COUNTER_ID&&typeof window.ym==='function')window.ym(window.YM_COUNTER_ID,'reachGoal',name,params)}catch(error){}}
function startGameplay(){syncPausedTimers();if(gameIsPaused())return;deliverCareReturnNotice();resumeRoomEvent();if(gameplayActive)return;gameplayActive=true;ysdk?.features?.GameplayAPI?.start?.()}
function stopGameplay(){helperSpeech?.cancel();syncPausedTimers();cancelRoomEvent();if(!gameplayActive)return;gameplayActive=false;ysdk?.features?.GameplayAPI?.stop?.()}
function announceGameReady(){if(!brandIntroFinished||loadingReady||!ysdk)return;ysdk.features?.LoadingAPI?.ready?.();loadingReady=true;startGameplay()}
function finishIntroWhenReady(){if(introFinishStarted||!introMinElapsed||!initialDataReady)return;finishEconomyLoading();introFinishStarted=true;const splash=$('introSplash');splash?.classList.add('hide');setTimeout(()=>{splash?.remove();brandIntroFinished=true;announceGameReady();startGameplay();if(!gameIsPaused())showNextAchievement();trackEvent('game_start',{level:currentLevel()+1,test_mode:testMode})},900)}
function handlePlatformPause(){platformPaused=true;stopGameplay();stopAllSounds()}
function handlePlatformResume(){platformPaused=false;startGameplay();ensureMusic();scheduleRoomEvent()}
function normalizeCloudState(){
  upgrades.forEach(u=>state.counts[u.id]??=0);
  state.helperUntil??={};
  normalizeLaserCycle();
  state.treatUntil??={};
  if(!Array.isArray(state.adTreatUnlocks))state.adTreatUnlocks=[];
  if(!Array.isArray(state.earnedAchievements))state.earnedAchievements=achievements.filter(a=>a.done()).map(a=>a.name);
  if(typeof state.music!=='boolean')state.music=true;
  if(typeof state.sfx!=='boolean')state.sfx=true;
  state.care={hunger:82,mood:78,rest:80,last:Date.now(),nextRequest:Date.now(),request:null,bonusUntil:0,...(state.care||{})};
  state.buffetClicks??={};
  ChefEconomy.normalize(state,Date.now());
  state.saveVersion=10;
}
function queueCloudSave(delay=12000){
  if(!economyReady||!cloudSaveReady||!yandexPlayer||testMode||suppressSave||cloudSaveTimer)return;
  cloudSaveTimer=setTimeout(async()=>{
    cloudSaveTimer=null;
    if(cloudSaveInFlight)return queueCloudSave(3000);
    cloudSaveInFlight=true;
    try{await yandexPlayer.setData({[CLOUD_SAVE_KEY]:JSON.parse(JSON.stringify(state))},true)}catch(error){}
    finally{cloudSaveInFlight=false}
  },delay);
}
async function initCloudSave(){
  if(!ysdk||testMode){initialDataReady=true;finishIntroWhenReady();return}
  try{
    yandexPlayer=await ysdk.getPlayer();
    const cloudData=await yandexPlayer.getData([CLOUD_SAVE_KEY]);
    const cloudState=cloudData?.[CLOUD_SAVE_KEY];
    if(!economyReady&&cloudState&&typeof cloudState==='object'&&(!hasValidLocalSave||(cloudState.last||0)>(state.last||0))){
      // Economy defaults come from this snapshot, never from a rejected local save.
      state={...state,...cloudState,laserCycle:cloudState.laserCycle??null,care:cloudState.care??null,offlineReserve:cloudState.offlineReserve??0,lastSeen:cloudState.lastSeen??cloudState.last,economyVersion:cloudState.economyVersion??0,milestones:cloudState.milestones??{},milestonePending:cloudState.milestonePending??[],activePlaySeconds:cloudState.activePlaySeconds??0,levelActiveSeconds:cloudState.levelActiveSeconds??{},levelCompletions:cloudState.levelCompletions??[]};
      normalizeCloudState();sceneWishView=!!(state.care.sceneWish||state.care.lastSceneWish);
      localStorage.setItem(saveKey,JSON.stringify(state));
      renderedLevel=currentLevel();
      updateCare();
      render(true);
      applyLayout();
    }
    cloudSaveReady=true;
    queueCloudSave(1000);
  }catch(error){yandexPlayer=null;cloudSaveReady=false}
  finally{initialDataReady=true;finishIntroWhenReady()}
}
async function initYandexSDK(){try{ysdk=parentSdkPromise?await parentSdkPromise:(window.YaGames?await YaGames.init():null);if(!ysdk){initialDataReady=true;finishIntroWhenReady();return}const sdkLanguage=ysdk.environment.i18n.lang;applyGameLanguage(queryParams.get('lang')||sdkLanguage);ysdk.on?.('game_api_pause',handlePlatformPause);ysdk.on?.('game_api_resume',handlePlatformResume);await initCloudSave();announceGameReady()}catch(error){ysdk=null;initialDataReady=true;finishIntroWhenReady()}}
initYandexSDK();
const careRequests={
  hunger:{icon:'🐟',title:'Шеф требует особый перекус',enTitle:'Chef Demands a Special Snack',text:'Обычное кормление считается работой. А это — забота.',enText:'Regular feeding is work. This is personal care.',action:'Подать особый перекус',enAction:'Serve a special snack'},
  mood:{icon:'🪶',title:'Шеф желает развлечений',enTitle:'Chef Requires Entertainment',text:'Перо уже уведомлено о неизбежном поражении.',enText:'The feather has been notified of its inevitable defeat.',action:'Поиграть с пером',enAction:'Play with the feather'},
  rest:{icon:'💤',title:'Шеф устал руководить',enTitle:'Chef Is Tired of Managing',text:'Нужно обеспечить тишину государственного значения.',enText:'Provide silence of national importance.',action:'Уложить Шефа',enAction:'Put Chef to bed'}
};
// V17 return care is independent of the fish reserve. The selected save is settled once before play.
const CARE_RETURN_MIN_MS=8*3600000,CARE_RETURN_MAX_HOURS=8;
const careRates={hunger:3,mood:2,rest:2.5};
function decayCare(now,maxHours){
  const c=state.care,last=Number.isFinite(c.last)&&c.last>0&&c.last<=now?c.last:now;
  const hours=Math.min(maxHours,(now-last)/3600000);
  for(const [key,rate] of Object.entries(careRates)){
    const value=Number.isFinite(c[key])?Math.min(100,Math.max(18,c[key])):freshCare[key];
    c[key]=Math.max(18,value-hours*rate);
  }
  c.last=now;
  if(c.hunger<=SATIETY_REARM_AT)satietyProgress().armed=true;
}
function settleCareReturn(now=Date.now()){
  const c=state.care,lastSeen=state.lastSeen;
  const longAbsence=Number.isFinite(lastSeen)&&lastSeen>0&&lastSeen<=now-CARE_RETURN_MIN_MS;
  // Do not reapply after a saved settlement (or a failed clock/return).
  const already=Number.isFinite(c.returnSettledAt)&&c.returnSettledAt>lastSeen;
  decayCare(now,CARE_RETURN_MAX_HOURS);
  if(!longAbsence||already)return null;
  const key=Object.keys(careRates).sort((a,b)=>c[a]-c[b])[0];
  c.returnSettledAt=now;
  c.returnNotice={key,at:now};
  offerCareSceneWish(now,true);
  return c.returnNotice;
}
function deliverCareReturnNotice(){
  const notice=state.care.returnNotice;
  if(!economyReady||!brandIntroFinished||gameIsPaused()||!notice||!EventDirector.canRunIdle())return false;
  // A return is displayed once, only after the actual assets are ready and the director grants the scene.
  if(chefAuthoredLoadState['sad-bowl']==='loading'&&Date.now()-notice.at<15000)return false;
  if(chefAuthoredAssets['sad-bowl']){
    if(!runChefAntic('sad-bowl',{manualReview:visualReview}))return false;
    delete state.care.returnNotice;save();
    if(state.care.hunger<=50){hungerThoughtShown=true;lastHungerThoughtAt=Date.now();}
    return true;
  }
  // Missing/corrupt artwork cannot lock the game or erase the old useful notice.
  delete state.care.returnNotice;save();
  const lines={
    hunger:['Давно не виделись. Шеф ждёт кормления и внимания.','Long time no see. Chef is waiting for food and attention.'],
    mood:['Шеф соскучился. Погладь его, если найдётся минутка.','Chef missed you. Give him some affection if you have a minute.'],
    rest:['Шеф устал. Давай немного отдохнём вместе.','Chef is tired. Let’s rest together for a while.']
  };
  if(state.care.hunger<=50){hungerThoughtShown=true;lastHungerThoughtAt=Date.now();}
  showCatThought(notice.key==='hunger'?'pleading':'happy',L(...(lines[notice.key]||lines.mood)));
  return true;
}
function maybeHungryThought(now=Date.now()){
  if(state.care.hunger>55){hungerThoughtShown=false;hungerQuipIndex=0;return false}
  if(state.care.hunger>50||state.care.returnNotice||!EventDirector.canRunIdle()||chefAnticRunning||roomEventActive||$('catThought').classList.contains('show')||$('achievementToast').classList.contains('show'))return false;
  if(lastHungerThoughtAt&&now-lastHungerThoughtAt<5*60000)return false;
  if(lastHungerThoughtAt&&now<lastHungerThoughtAt)return false;
  const lines=state.care.hunger<=35?[['Я вижу дно!','I can see the bottom!'],['Я ослаб настолько, что едва могу требовать ужин.','I am so weak I can barely demand dinner.']]:[['Я вижу дно!','I can see the bottom!'],['Миска подозрительно просвечивает.','My bowl is looking suspiciously empty.']];
  hungerThoughtShown=true;lastHungerThoughtAt=now;
  const line=lines[hungerQuipIndex++%lines.length];showCatThought('pleading',L(...line));return true;
}
function updateCare(){if(!economyReady)return;const now=Date.now();decayCare(now,24);offerCareSceneWish(now);maybeHungryThought(now);if(!state.care.request&&now>=state.care.nextRequest){if(!state.treatWish&&state.care.hunger<35)state.care.request='hunger';else if(!state.treatWish&&state.care.mood<45&&state.care.rest>=35)state.care.request='mood'}}
function updateTreatWish(){const now=Date.now();if(state.treatWish&&now>=state.treatWish.until){state.treatWish=null;state.nextTreatWish=now+(5+Math.random()*3)*60000}if(!state.care.request&&!state.treatWish&&now>=state.nextTreatWish){const locked=carpetFood.map((_,index)=>index).filter(index=>index<9&&!isTreatUnlocked(index));if(locked.length){const index=locked[Math.floor(Math.random()*locked.length)],name=itemName(carpetFood[index]);state.treatWish={index,until:now+2*60000};state.nextTreatWish=now+(6+Math.random()*4)*60000;$('phrase').textContent=L(`Шеф требует «${name}». Уровень ждать он, разумеется, не намерен.`,`Chef demands “${name}”. Waiting for the required level is beneath him.`);save()}}}
function adButton(title,subtitle){return `<span class="action-copy"><b>${title}</b><small>${subtitle}</small></span>`}
function renderAd(){const cooldown=Math.max(0,AD_WATCH_COOLDOWN-(Date.now()-lastAdWatch)),boost=Math.max(0,state.adBonusUntil-Date.now()),button=$('rewardedAd');const clock=ms=>{const s=Math.ceil(ms/1000);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};button.classList.toggle('active',boost>0);button.disabled=adRequestPending;const markup=adButton(boost>0?'×3 · '+clock(boost):'🎬 ×3',adRequestPending?L('Загрузка…','Loading…'):cooldown>0?L('Реклама через ','Next ad in ')+clock(cooldown):L('За рекламу','Watch ad'));if(button.innerHTML!==markup)button.innerHTML=markup;button.ariaLabel=L('Ускорение за рекламу','Boost with an ad')}
function isTreatUnlocked(index){return currentLevel()+1>=treatUnlockLevels[index]||state.adTreatUnlocks.includes(index)}
function isPremiumTreat(index){return !!carpetFood[index]?.premium}
function isTreatVisible(index){const treat=carpetFood[index];return !isPremiumTreat(index)||currentLevel()+1>=(treat.revealLevel||1)}
function canUnlockTreatWithAd(index){const treat=carpetFood[index];return currentLevel()+1>=(treat.adLevel||1)}
function activeLuxuryDish(){const now=Date.now();let active=null;carpetFood.forEach((treat,index)=>{const until=state.treatUntil[index]||0;if(treat.premium&&until>now&&(!active||until>active.until))active={index,treat,until}});return active}
function activeBuffet(){const active=activeLuxuryDish();return active?.treat.buffet?active:null}
function activePremiumDish(){const active=activeLuxuryDish();return active&&!active.treat.buffet?active:null}
function buffetImage(active){if(!active)return null;const clicks=state.buffetClicks[active.index]||0,[halfAt,emptyAt]=active.treat.stageClicks;const stage=clicks>=emptyAt?'empty':clicks>=halfAt?'half':'full';return active.treat.stageAssets?.[stage]||`assets/images/buffets/${active.treat.buffetKey}-${stage}.webp`}
function buffetStageText(index){const treat=carpetFood[index];if(!treat?.buffet)return'';const clicks=state.buffetClicks[index]||0,[halfAt,emptyAt]=treat.stageClicks;return clicks>=emptyAt?L('Съедено','Eaten'):clicks>=halfAt?L('Съедено наполовину','Half eaten'):L('Полная подача','Full serving')}
function treatCardImage(treat){return treat.asset||(treat.buffet?'assets/images/buffets/sushi-ship-full.webp':`assets/images/food-${treat.img}.png`)}
function renderTreatWish(){renderChefWish();renderFoodCatalog()}
function renderFoodCatalog(){
  const list=$('treats');
  if(!list.children.length){
    list.innerHTML=carpetFood.map((treat,index)=>({treat,index})).sort((a,b)=>treatUnlockLevels[a.index]-treatUnlockLevels[b.index]||a.treat.cost-b.treat.cost).map(({treat,index})=>
      `<button type="button" class="treat-card" data-treat="${index}"><img src="${treatCardImage(treat)}" alt="" draggable="false" loading="lazy"><b class="dish-name"></b><strong class="dish-price"></strong><small class="dish-effect"></small><small class="dish-status"></small></button>`).join('');
  }
  list.querySelectorAll('.treat-card').forEach(button=>{
    const index=+button.dataset.treat,treat=carpetFood[index],unlocked=isTreatUnlocked(index),active=(state.treatUntil[index]||0)>Date.now(),adReady=canUnlockTreatWithAd(index),cost=treatPrice(treat),wished=state.treatWish?.index===index;
    const stage=active&&treat.buffet?buffetStageText(index):'';
    const key=JSON.stringify([gameLanguage,unlocked,active,adReady,cost,state.food<cost,wished,stage]);
    if(button.dataset.renderKey===key)return;
    button.dataset.renderKey=key;
    button.className='treat-card'+(treat.premium?' premium':'')+(active?' active':!unlocked?' level-locked':state.food<cost?' locked':'')+(wished?' wished':'');
    button.querySelector('.dish-name').textContent=itemName(treat);
    button.querySelector('.dish-price').textContent=compactNumber(cost)+' 🐟';
    button.querySelector('.dish-effect').textContent=treat.clickMultiplier?L('Тап ×','Tap ×')+treat.clickMultiplier:L('Сытость +10','Hunger +10');
    button.querySelector('.dish-status').textContent=active?(treat.buffet?buffetStageText(index):L('У Шефа','Served')):unlocked?L(treat.minutes+' мин.',treat.minutes+' min.'):adReady?L('Ур. '+treatUnlockLevels[index]+' / 🎬 сейчас','Lv. '+treatUnlockLevels[index]+' / 🎬 now'):L('🔒 Ур. '+treatUnlockLevels[index],'🔒 Lv. '+treatUnlockLevels[index]);
    button.setAttribute('aria-disabled',String(active||(unlocked&&state.food<cost)));
  });
  updateFoodArrows();
}
function updateFoodArrows(){
  const list=$('treats');
  $('foodPrev').disabled=list.scrollLeft<=1;
  $('foodNext').disabled=list.scrollLeft+list.clientWidth>=list.scrollWidth-2;
}
function scrollFood(direction){
  const list=$('treats'),card=list.firstElementChild;
  list.scrollBy({left:direction*((card?.offsetWidth||180)+12),behavior:'smooth'});
}
function focusWishedFood(index){
  const list=$('treats'),card=list.querySelector(`[data-treat="${index}"]`);
  if(!card)return;
  const left=card.offsetLeft-(list.clientWidth-card.offsetWidth)/2;
  list.scrollTo({left:Math.max(0,left),behavior:'smooth'});
  card.classList.remove('wish-focus');
  requestAnimationFrame(()=>{card.classList.add('wish-focus');setTimeout(()=>card.classList.remove('wish-focus'),2600)});
}
function careCopy(key,value){const high=value>=75,medium=value>=45;if(key==='hunger')return high?[L('Отлично!','Excellent!'),L('Шеф сыт и доволен','Chef is full and content')]:medium?[L('Неплохо','Not bad'),L('Шеф не откажется от блюда','Chef would welcome a dish')]:[L('Пора кормить','Time to feed'),L('Шеф требует внимания к миске','Chef demands bowl attention')];if(key==='mood')return high?[L('Прекрасное!','Wonderful!'),L('Шеф в отличном настроении','Chef is in a wonderful mood')]:medium?[L('Спокойное','Calm'),L('Шеф сохраняет достоинство','Chef maintains his dignity')]:[L('Нужно порадовать','Needs cheering up'),L('Шефу не хватает развлечений','Chef needs entertainment')];return high?[L('Отлично!','Excellent!'),L('Шеф полон сил','Chef is full of energy')]:medium?[L('Нормально','Fine'),L('Шеф немного устал','Chef is a little tired')]:[L('Нужно отдохнуть','Needs rest'),L('Шефу пора подремать','Chef needs a nap')];}
function laserControlCopy(u,status=laserCycleStatus()){
  const used=`${status.used}/${LASER_MAX_PURCHASES}`;
  if(status.blocked)return {
    label:status.active?L('Лимит лазера','Laser limit'):L('Лазер отдыхает','Laser resting'),
    benefit:status.active?L(`${used} · Затем отдых 5 мин.`,`${used} · Then 5 min rest`):L(`${used} · Перерыв`,`${used} · Rest break`),
    price:L('Через ','In ')+laserWaitText(status.wait),
    shopPrice:L('Снова через ','Available in ')+laserWaitText(status.wait),blocked:true
  };
  return {
    label:status.active?L('Продлить лазер','Extend laser'):L('Купить лазер','Buy laser'),
    benefit:L(`+4% настроения · 5 мин. · ${used}`,`+4% mood · 5 min. · ${used}`),
    price:`${format(price(u))} 🐟`,
    shopPrice:`${L('Купить','Buy')}: ${format(price(u))} 🐟`,blocked:false
  };
}
function setLaserText(el,text){if(el&&el.textContent!==text)el.textContent=text}
function careLaserEligible(status=laserCycleStatus()){
  return !status.blocked&&Number.isFinite(state.care?.mood)&&displayCareValue('mood')<100&&
    !chefAnticRunning&&!zoomiesRunning&&!roomEventActive&&!adRequestPending&&!adPlaying;
}
function renderCareLaser(){
  const u=upgrades.find(item=>item.id==='laser'),status=laserCycleStatus(),button=$('careLaserBuy');
  const eligible=careLaserEligible(status);button.hidden=!eligible;button.disabled=!eligible;
  if(!eligible){
    // Care makes an unobtrusive suggestion, not a limit or cooldown notice.
    setLaserText($('careLaserLabel'),'');setLaserText($('careLaserPrice'),'');setLaserText($('careLaserBenefit'),'');
    button.removeAttribute('aria-label');button.classList.remove('locked');return;
  }
  const label=status.active?L('Продлить лазер','Extend laser'):L('Купить лазер','Buy laser'),
    benefit=L('+4% настроения · 5 мин.','+4% mood · 5 min.'),cost=`${format(price(u))} 🐟`;
  setLaserText($('careLaserLabel'),label);setLaserText($('careLaserPrice'),cost);setLaserText($('careLaserBenefit'),benefit);
  button.classList.toggle('locked',state.food<price(u));button.setAttribute('aria-label',`${label} · ${benefit} · ${cost}`);
}
function renderShopLaser(){
  const u=upgrades.find(item=>item.id==='laser'),status=laserCycleStatus(),copy=laserControlCopy(u,status),button=$('upgrades').querySelector('[data-id="laser"]');
  if(!button)return;
  button.disabled=copy.blocked;button.classList.toggle('locked',copy.blocked||state.food<price(u));
  setLaserText(button.querySelector('.upgrade-copy small'),copy.blocked?`${itemDesc(u)} · ${copy.benefit}`:`${itemDesc(u)} · ${status.used}/${LASER_MAX_PURCHASES}`);
  setLaserText(button.querySelector('.price'),copy.shopPrice);
}
function renderCare(updateTreats=false){updateCare();renderCareLaser();['hunger','mood','rest'].forEach(key=>{const value=displayCareValue(key),[status,note]=careCopy(key,value),card=document.querySelector(`.care-card[data-care="${key}"]`);$(`${key}Value`).textContent=`${value}%`;$(`${key}Status`).textContent=status;$(`${key}Note`).textContent=note;card.dataset.level=value>=75?'high':value>=45?'medium':'low'});const request=state.care.request?careRequests[state.care.request]:null;renderChefWish();$('careRequestIcon').textContent=request?.icon||'🐾';$('careRequestTitle').textContent=request?(gameLanguage==='en'?request.enTitle:request.title):L('Шеф обдумывает пожелания','Chef Is Considering His Demands');$('careRequestText').textContent=request?(gameLanguage==='en'?request.enText:request.text):L('Он сообщит, когда потребуется персонал.','He will notify the staff when needed.');$('careAction').textContent=request?(gameLanguage==='en'?request.enAction:request.action):L('Ожидаем распоряжений','Awaiting orders');$('careAction').disabled=!request;const remaining=Math.max(0,state.care.bonusUntil-Date.now());$('careBonus').classList.toggle('active',remaining>0);$('careBonus').textContent=remaining>0?L(`Забота одобрена: доход ×2 ещё ${Math.ceil(remaining/60000)} мин.`,`Care approved: income ×2 for ${Math.ceil(remaining/60000)} more min.`):L('Бонус заботы пока не действует.','Care bonus is not active.');$('careSubtitle').textContent=L('Забота делает Шефа счастливее!','Care makes Chef happier!')}
function currentLevel(){let i=0;levels.forEach((l,n)=>{if(state.total>=l.at)i=n});return i}
// Fullness awards are separate from the final story-level achievement. Persist a
// single tier + last joke, so opening the awards or refreshing never grants a tier.
const SATIETY_REARM_AT=85;
const SATIETY_JOKES=Object.freeze([
  ['Миска пуста. Я полон. Подозрительное совпадение.','Bowl empty. Me full. Suspicious coincidence.'],
  ['Сытость — 100%. Достоинство — 200%.','Fullness: 100%. Dignity: 200%.'],
  ['Не перекормлен. Стратегически обеспечен.','Not overfed. Strategically stocked.'],
  ['Животик принят на баланс.','Belly entered on the balance sheet.'],
  ['Это не животик. Это запас авторитета.','That is not a belly. It is a reserve of authority.'],
  ['Для десерта у меня отдельный отдел.','Dessert has a department of its own.'],
  ['Обед закрыт. Следующее заседание у миски.','Lunch adjourned. Next meeting at the bowl.'],
  ['Пищевая безопасность обеспечена. Открываем запасной холодильник.','Food security assured. Open the backup fridge.'],
  ['Бабуля, отбой. Пока.','Stand down, Grandma. For now.'],
  ['Трагедия отменяется: кот накормлен.','Tragedy cancelled: the cat has been fed.']
]);
function satietyProgress(){
  const c=state.care;
  if(!c.satietyAward||typeof c.satietyAward!=='object'||Array.isArray(c.satietyAward))c.satietyAward={level:0,armed:true,lastComment:-1,migrationChecked:false};
  const p=c.satietyAward;
  p.level=Number.isSafeInteger(p.level)&&p.level>0?p.level:0;
  p.lastComment=Number.isInteger(p.lastComment)&&p.lastComment>=0&&p.lastComment<SATIETY_JOKES.length?p.lastComment:-1;
  p.armed=p.level===0||c.hunger<=SATIETY_REARM_AT||p.armed===true;
  return p;
}
function displayCareValue(key,value=state.care[key]){
  const rounded=Math.round(value);
  if(key!=='hunger'||rounded<100||value===100)return rounded;
  const p=satietyProgress();
  // 99.5 can round up, but it does not earn fullness. After a truly full meal,
  // retain the familiar 100% label through the first half-point of natural decay.
  return p.level>0&&!p.armed?100:99;
}
function satietyAwardCard(){
  const p=satietyProgress(),level=p.level,display=Math.max(1,level);
  const line=level>0?(SATIETY_JOKES[p.lastComment]||['Шеф сыт и доволен.','Chef is full and content.']):['Довести сытость Шефа до 100%.','Bring Chef’s fullness to 100%.'];
  return {icon:'🥣',iconAsset:'assets/images/ui/care/satiety-bowl.png',toastArt:true,satietyTier:level,name:`Сытость · уровень ${display}`,enName:`Fullness · level ${display}`,desc:line[0],enDesc:line[1],done:()=>level>0};
}
function earnSatietyTier(){
  const p=satietyProgress(),count=SATIETY_JOKES.length;
  if(!p.armed||p.level>=Number.MAX_SAFE_INTEGER)return false;
  let next=Math.floor(Math.random()*(p.lastComment<0?count:count-1));
  if(p.lastComment>=0&&next>=p.lastComment)next++;
  p.level++;p.lastComment=next;p.armed=false;
  achievementQueue.push(satietyAwardCard());
  trackEvent('achievement_unlocked',{achievement:'satiety',tier:p.level});
  return true;
}
function recordSatietyFeeding(before){
  if(!economyReady||!Number.isFinite(before)||before>=100||state.care.hunger!==100)return false;
  const p=satietyProgress();
  if(before<=SATIETY_REARM_AT)p.armed=true;
  return earnSatietyTier();
}
function repairSatietyFromCompletedWish(now=Date.now()){
  const c=state.care,p=satietyProgress(),wish=c.lastSceneWish;
  if(p.level!==0||!wish||typeof wish!=='object'||Array.isArray(wish)||wish.scene!=='overfeed'||wish.gain!==0||typeof wish.id!=='string'||!wish.id.trim()||wish.id.length>128||!Number.isFinite(wish.at)||wish.at<=0||wish.at>now)return false;
  // V24/V25 saved Math.round(after-before). A completed +0 overfeed proves
  // the then-visible fullness was 100%, even though the stat may since have decayed.
  // V26 can already have marked its snapshot migration checked: level zero plus
  // the real completion record is sufficient evidence, not a second award cycle.
  if(!earnSatietyTier())return false;
  p.recoveredWishId=wish.id;
  return true;
}
function settleSatietyAward(){
  // This is the selected local/cloud snapshot, BEFORE offline care decay.
  // Exact full is evidence regardless of migration marker; only legacy saves
  // also honour a rounded 100%. Neither recovery changes the actual stat.
  const c=state.care,legacy=!c.satietyAward||c.satietyAward.migrationChecked===false,p=satietyProgress();
  if(p.level===0){
    const currentFull=c.hunger===100,legacyFull=legacy&&Number.isFinite(c.hunger)&&c.hunger<=100&&Math.round(c.hunger)===100;
    if(currentFull||legacyFull)earnSatietyTier();
    else repairSatietyFromCompletedWish();
  }
  p.migrationChecked=true;
}
const achievementQueue=[];
let achievementShowing=false,achievementDelayTimer;
function showNextAchievement(){if(achievementShowing||!achievementQueue.length)return;if(achievementQueue[0].satietyTier&&!brandIntroFinished)return;if($('levelCelebration').classList.contains('show')){if(!achievementDelayTimer)achievementDelayTimer=setTimeout(()=>{achievementDelayTimer=null;showNextAchievement()},2850);return}achievementShowing=true;const award=achievementQueue.shift();const toastIcon=$('achievementToastIcon');toastIcon.textContent=award.icon;if(award.toastArt&&award.iconAsset){const graphic=document.createElement('img');graphic.src=award.iconAsset;graphic.alt='';graphic.className='award-toast-art';toastIcon.textContent='';toastIcon.append(graphic)}$('achievementToastTitle').textContent=itemName(award);$('achievementToastText').textContent=itemDesc(award);$('achievementToast').classList.add('show');setTimeout(()=>playSound('reward',.62),350);setTimeout(()=>{$('achievementToast').classList.remove('show');setTimeout(()=>{achievementShowing=false;showNextAchievement()},350)},3600)}
function checkAchievements(){achievements.forEach(award=>{if(award.done()&&!state.earnedAchievements.includes(award.name)){state.earnedAchievements.push(award.name);achievementQueue.push(award);trackEvent('achievement_unlocked',{achievement:award.name})}});if(achievementQueue.length){save();showNextAchievement()}}
let levelCelebrationTimer;
function showLevelCelebration(levelIndex){clearTimeout(levelCelebrationTimer);if(gameIsPaused()||adRequestPending||EventDirector.busy()){levelCelebrationTimer=setTimeout(()=>showLevelCelebration(levelIndex),250);return}stopGameplay();if(!EventDirector.begin('level',3000))return;$('levelCelebrationTitle').textContent=`${levelIndex+1} · ${itemName(levels[levelIndex])}`;$('levelCelebration').classList.remove('show');void $('levelCelebration').offsetWidth;$('levelCelebration').classList.add('show');levelCelebrationTimer=setTimeout(()=>{$('levelCelebration').classList.remove('show');EventDirector.end('level');if(!document.querySelector('.shop.open'))startGameplay()},2700)}
function returnToSceneForLevel(levelIndex){document.querySelectorAll('.shop.open').forEach(panel=>{panel.classList.remove('open');panel.setAttribute('aria-hidden','true')});document.querySelector('.game').classList.remove('menu-open');document.querySelectorAll('.nav-button').forEach(button=>button.classList.toggle('active',button.id==='openFeed'));playSound('level',.9);showLevelCelebration(levelIndex);setTimeout(()=>playPurr(true),2100)}
let renderedLevel=currentLevel();
let renderedBoxStage=-1;
function render(updatePanels=false){
  const gameRoot=document.querySelector('.game');if(gameRoot.classList.contains('menu-open')&&!document.querySelector('.shop.open'))gameRoot.classList.remove('menu-open');
  $('food').textContent=compactNumber(state.food); $('perClick').textContent=L(`+${format(perClick())} рыбов`,`+${format(perClick())} fish`);
  renderAd();
  updateTreatWish();
  $('income').textContent=`+${compactNumber(cps())}${L('/с','/s')}`; requestAnimationFrame(alignIncomeToPrimaryCounter); const li=currentLevel();
  if(li!==renderedLevel){state.outfit=null;const advanced=li>renderedLevel;renderedLevel=li;if(advanced)returnToSceneForLevel(li);trackEvent(`level_${li+1}`);save();updatePanels=true}
  const level=levels[li],next=levels[li+1];
  const roomStage=li===levels.length-1?4:li>=10?3:li>=8?2:li>=4?1:0;
  if(activeRoomStage!==roomStage){activeRoomStage=roomStage;applyLayout()}
  document.querySelector('.game').style.setProperty('--room-bg',`url("${rooms[roomStage]}")`);
  document.querySelector('.game').style.setProperty('--room-bg-desktop',`url("${desktopRooms[roomStage]}")`);
  document.querySelector('.game').classList.toggle('cosmic-final',li===levels.length-1);
  const boxStage=boxStages.findLastIndex(stage=>stage.level<=li+1),box=boxStages[boxStage],boxDecor=$('boxDecor');
  if(box&&boxDecor.getAttribute('src')!==box.img)boxDecor.src=box.img;
  boxDecor.alt=box?(gameLanguage==='en'?box.name[1]:box.name[0]):'';
  if(boxStage!==renderedBoxStage){renderedBoxStage=boxStage;if(box){boxDecor.classList.remove('arriving');void boxDecor.offsetWidth;boxDecor.classList.add('arriving');setTimeout(()=>boxDecor.classList.remove('arriving'),950)}}
  $('level').textContent=`${li+1} · ${itemName(level)}`;
  const chosen=outfits.find(o=>o.id===state.outfit&&li>=o.unlock);
  const catImage=chosen?chosen.img:level.img;
  if($('catBody').getAttribute('src')!==catImage)$('catBody').src=catImage;
  const buffet=activeBuffet(),premiumDish=activePremiumDish();
  const bowlImage=chefAnticRunning&&lastChefAnticId==='sad-bowl'?bowlImages[0]:buffetImage(buffet)||premiumDish?.treat.asset||bowlImages[Math.min(li,bowlImages.length-1)];
  if($('bowl').getAttribute('src')!==bowlImage)$('bowl').src=bowlImage;
  $('bowl').classList.toggle('buffet-active',!!buffet);
  $('bowl').classList.toggle('premium-dish-active',!!premiumDish);
  $('catBody').style.transform=`scale(${chosen?.scale??level.scale})`;
  $('catBody').style.filter=chosen?.filter??level.filter??'';
  $('levelProgress').style.width=next?`${Math.min(100,(state.total-level.at)/(next.at-level.at)*100)}%`:'100%';
  if(updatePanels&&$('shop').classList.contains('open'))$('upgrades').innerHTML=upgrades.map(u=>`<button class="upgrade ${state.food<price(u)?'locked':''}" data-id="${u.id}"><span class="icon"><img src="${u.iconAsset}" alt="" draggable="false"><span class="upgrade-level">${L('Ур.','Lvl')} ${state.counts[u.id]}</span></span><span class="upgrade-copy"><b>${itemName(u)}</b><small>${itemDesc(u)}</small></span><span class="price">${L('Купить','Buy')}: ${format(price(u))} 🐟</span></button>`).join('');
  if($('shop').classList.contains('open'))renderShopLaser();
  $('bowl').classList.toggle('upgraded',state.counts.bowl>0);
  [...$('foodDecor').children].forEach(item=>item.classList.toggle('visible',(state.treatUntil[+item.dataset.treatIndex]||0)>Date.now()));
  renderStagedHelper('grandma','grandmaHelper');
  $('grandmaHelper').classList.toggle('visible',stagedHelperVisible('grandma'));
  const chefStage=state.counts.chef>=10?4:state.counts.chef>=6?3:state.counts.chef>=3?2:1;
  const chefImage=`assets/images/helpers/chef-stage-${chefStage}.png`;
  if($('chefHelper').getAttribute('src')!==chefImage)$('chefHelper').src=chefImage;
  $('chefHelper').classList.toggle('visible',(state.helperUntil.chef||0)>Date.now());
  renderStagedHelper('delivery','deliveryHelper');
  $('deliveryHelper').classList.toggle('visible',stagedHelperVisible('delivery'));
  renderStagedHelper('mouse','mouseDecor');
  $('mouseDecor').classList.toggle('visible',stagedHelperVisible('mouse'));
  $('boxDecor').classList.toggle('visible',(state.helperUntil.box||0)>Date.now());
  $('laserDecor').classList.toggle('visible',laserCycleStatus().active);
  const hasMinistry=(state.helperUntil.ministry||0)>Date.now();
  $('certificateDecor').classList.toggle('visible',hasMinistry);
  $('foodPileDecor').classList.toggle('visible',hasMinistry);
  if(updatePanels&&$('wardrobe').classList.contains('open'))$('outfits').innerHTML=outfits.map(o=>{const unlocked=li>=o.unlock,active=o.id===(chosen?chosen.id:outfits[li].id);return `<button class="outfit-card ${unlocked?'':'locked'} ${active?'selected':''}" data-outfit="${o.id}" ${active||!unlocked?'disabled':''} aria-pressed="${active}"><span class="outfit-avatar"><img src="${o.img}" alt="">${unlocked?'':'<span class="outfit-lock" aria-hidden="true">🔒</span>'}</span><b>${unlocked?itemName(o):L('Секретный образ','Secret outfit')}</b><small>${unlocked?(active?L('✓ НАДЕТО','✓ EQUIPPED'):L('НАДЕТЬ','WEAR')):L(`🔒 Ур. ${o.unlock+1}`,`🔒 Level ${o.unlock+1}`)}</small></button>`}).join('');
  if(updatePanels&&$('awards').classList.contains('open'))$('achievements').innerHTML=[satietyAwardCard(),...achievements].map(a=>`<article class="achievement ${a.done()?'earned':'locked'}"><span class="achievement-icon"><img src="${a.iconAsset}" alt="" draggable="false"></span><div><b>${itemName(a)}</b><small>${itemDesc(a)}</small></div><strong>${a.done()?L('Получено','Earned'):L('Не открыто','Locked')}</strong></article>`).join('');
  if($('care').classList.contains('open'))renderCare(updatePanels);else if($('foodShop').classList.contains('open'))renderFoodCatalog();
  renderTreatWish();
  checkAchievements();
}
let lastClickPhrase=0;
function feed(e){if(!economyReady||zoomiesRunning||chefAnticRunning||gameIsPaused()||document.querySelector('.game').classList.contains('layout-mode'))return;const buffet=activeBuffet(),gain=perClick()*(buffet?.treat.clickMultiplier||1),before=currentLevel();state.food+=gain;state.total+=gain;if(buffet){state.buffetClicks[buffet.index]=(state.buffetClicks[buffet.index]||0)+1;const clicks=state.buffetClicks[buffet.index],isPearl=buffet.treat.buffetKey==='pearl-shell',isShip=buffet.treat.buffetKey==='sushi-ship';if(clicks===1){$('phrase').textContent=isPearl?L('Раковина принята. Жемчуг оставить в бухгалтерии.','Shell accepted. Leave the pearl with accounting.'):!isShip?L('Фуршет принят. Приступаю к дегустации.','Buffet accepted. Let the tasting begin.'):L('Корабль принят. Экипаж свободен.','The ship is accepted. The crew may leave.');showCatThought('happy',isPearl?L('О, подача с драгоценностями.','Oh, a serving with jewels.'):L('О, любимая рыбка.','Oh, my favorite fish.'))}else if(clicks===buffet.treat.stageClicks[1]){state.treatUntil[buffet.index]=Math.min(state.treatUntil[buffet.index]||Infinity,Date.now()+25000);$('phrase').textContent=L('Шеф проявил умеренность. Почти.','Chef has shown restraint. Almost.');showCatThought('happy',isPearl?L('Жемчужина осталась. Остальное — нет.','The pearl remains. The rest does not.'):!isShip?L('Всё съедено. Посуда остаётся вам.','All eaten. You may keep the dishes.'):L('Корабль пропал без вести.','The ship has gone missing.'))}}const after=currentLevel();if(after<=before){playFeedSound();if(after===levels.length-1)playPurr()}const cat=$('cat'),bowl=$('bowl');cat.classList.add('bop');bowl.classList.add('served');setTimeout(()=>{cat.classList.remove('bop');bowl.classList.remove('served')},180);if(after>before){$('phrase').textContent=after===12?L('Шеф официально перешёл к заслуженному отдыху. Государственные дела подождут.','Chef has officially entered well-earned retirement. Affairs of state can wait.'):after===13?L('Достигнута абсолютная сытость. Шеф доволен и продолжает принимать рыбов.','Absolute satisfaction achieved. Chef is pleased and continues accepting fish.'):L(`Новый статус: «${itemName(levels[after])}». Шеф ожидал этого раньше.`,`New status: “${itemName(levels[after])}”. Chef expected it sooner.`);lastClickPhrase=Date.now()}else if(!buffet&&Date.now()-lastClickPhrase>18000&&Math.random()<.06){const pool=gameLanguage==='en'?englishPhrases:phrases;$('phrase').textContent=pool[Math.floor(Math.random()*pool.length)];lastClickPhrase=Date.now()}const f=document.createElement('span');f.className='floater';f.textContent=`+${format(gain)} 🐟`;f.style.left=`${e?.clientX||innerWidth/2}px`;f.style.top=`${e?.clientY||innerHeight/2}px`;$('floaters').append(f);setTimeout(()=>f.remove(),850);render(after>before);if(after===before&&!buffet)maybeChefTapReaction();save()}
$('cat').addEventListener('click',feed);$('feed').addEventListener('click',feed);
$('cat').addEventListener('contextmenu',e=>e.preventDefault());
const panels=['foodShop','shop','wardrobe','awards','care','settings'];
const navButtons=['openFeed','openShop','openWardrobe','openAwards'];
function showPanel(panelId,buttonId){if(panelId&&$(panelId).classList.contains('open'))panelId=null;if(!panelId)buttonId=null;playSound('ui-click',.65);panels.forEach(id=>{$(id).classList.toggle('open',id===panelId);$(id).setAttribute('aria-hidden',id===panelId?'false':'true')});document.querySelector('.game').classList.toggle('menu-open',!!panelId);navButtons.forEach(id=>$(id).classList.toggle('active',id===buttonId));if(panelId){stopGameplay();render(true)}else if(!$('levelCelebration').classList.contains('show'))startGameplay()}
$('openFeed').addEventListener('click',()=>showPanel('foodShop','openFeed'));
$('closeFoodShop').addEventListener('click',()=>showPanel(null));
document.querySelector('.game').addEventListener('click',e=>{if(!document.querySelector('.shop.open')||e.target.closest('.shop,.bottom-nav,.top-actions,.layout-tools,.reward-confirm'))return; e.preventDefault();e.stopPropagation();showPanel(null)},true);
$('openShop').addEventListener('click',()=>showPanel('shop','openShop'));
$('closeShop').addEventListener('click',()=>showPanel(null,'openFeed'));
$('openWardrobe').addEventListener('click',()=>showPanel('wardrobe','openWardrobe'));
$('closeWardrobe').addEventListener('click',()=>showPanel(null,'openFeed'));
$('openAwards').addEventListener('click',()=>showPanel('awards','openAwards'));
$('closeAwards').addEventListener('click',()=>showPanel(null,'openFeed'));
$('openCare').addEventListener('click',()=>{showPanel('care');renderChefWish(true);save()});
$('wishTab').addEventListener('click',()=>{sceneWishView=!sceneWishView;renderChefWish(true);save()});
$('wishMockAd').addEventListener('click',requestCareWishEarlyAccess);
$('wishFood').addEventListener('click',()=>{if(sceneWishView){if(!state.care.sceneWish)return;if(careWishCanOfferEarlyAccess()){chooseFreeCareWish();return}if(!startCareSceneWish())$('chefWishHint').textContent=L('Шеф пока занят. Попробуй чуть позже.','Chef is busy for now. Try again shortly.');return}const index=state.treatWish?.index;showPanel('foodShop','openFeed');if(Number.isInteger(index))requestAnimationFrame(()=>requestAnimationFrame(()=>focusWishedFood(index)))});
$('closeCare').addEventListener('click',()=>showPanel(null,'openFeed'));
function renderSettings(){const music=$('toggleMusic'),effects=$('toggleEffects');music.classList.toggle('enabled',state.music);effects.classList.toggle('enabled',state.sfx);music.querySelector('strong').textContent=state.music?L('ВКЛ','ON'):L('ВЫКЛ','OFF');effects.querySelector('strong').textContent=state.sfx?L('ВКЛ','ON'):L('ВЫКЛ','OFF')}
$('openSettings').addEventListener('click',()=>{showPanel('settings');renderSettings()});
$('closeSettings').addEventListener('click',()=>showPanel(null,'openFeed'));
$('toggleMusic').addEventListener('click',()=>{state.music=!state.music;if(state.music){backgroundMusic.volume=MUSIC_VOLUME;ensureMusic()}else{clearInterval(musicRampTimer);clearTimeout(duckRestoreTimer);backgroundMusic.pause()}renderSettings();save()});
$('toggleEffects').addEventListener('click',()=>{state.sfx=!state.sfx;if(!state.sfx)stopEffects();renderSettings();save()});
let pendingRewardedAction=null;
function closeRewardConfirm(){pendingRewardedAction=null;$('rewardConfirm').classList.remove('show');$('rewardConfirm').setAttribute('aria-hidden','true')}
function confirmRewardedAction(title,text,action){pendingRewardedAction=action;$('rewardConfirmWatch').disabled=false;$('rewardConfirmTitle').textContent=title;$('rewardConfirmText').textContent=text;$('rewardConfirm').classList.add('show');$('rewardConfirm').setAttribute('aria-hidden','false');$('rewardConfirmWatch').focus()}
$('rewardConfirmCancel').addEventListener('click',closeRewardConfirm);
$('rewardConfirmWatch').addEventListener('click',()=>{const action=pendingRewardedAction;closeRewardConfirm();action?.()});
$('rewardConfirm').addEventListener('click',e=>{if(e.target===$('rewardConfirm'))closeRewardConfirm()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('rewardConfirm').classList.contains('show'))closeRewardConfirm()});
// Keep a drag from buying or opening an advertisement on pointer release.
let foodDrag=null,foodSuppressClickUntil=0;
$('treats').addEventListener('click',e=>{if(Date.now()<foodSuppressClickUntil){e.preventDefault();e.stopImmediatePropagation()}},true);
$('treats').addEventListener('pointerdown',e=>{
  if(e.pointerType!=='mouse'||e.button!==0)return;
  foodDrag={id:e.pointerId,x:e.clientX,left:$('treats').scrollLeft,moved:false};
});
$('treats').addEventListener('pointermove',e=>{
  if(!foodDrag||e.pointerId!==foodDrag.id)return;
  const delta=e.clientX-foodDrag.x,list=$('treats');
  if(Math.abs(delta)>6){foodDrag.moved=true;list.setPointerCapture(e.pointerId)}
  if(foodDrag.moved){e.preventDefault();list.scrollLeft=foodDrag.left-delta/(list.getBoundingClientRect().width/list.offsetWidth);foodSuppressClickUntil=Date.now()+400}
});
function finishFoodDrag(){if(foodDrag?.moved)foodSuppressClickUntil=Date.now()+400;foodDrag=null}
$('treats').addEventListener('pointerup',finishFoodDrag);
$('treats').addEventListener('pointercancel',finishFoodDrag);
$('treats').addEventListener('lostpointercapture',finishFoodDrag);
$('treats').addEventListener('wheel',e=>{
  if(e.ctrlKey)return;
  const list=$('treats');if(list.scrollWidth<=list.clientWidth)return;
  e.preventDefault();
  const delta=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY;
  list.scrollLeft+=delta*(e.deltaMode===1?20:e.deltaMode===2?list.clientWidth:1);
},{passive:false});
$('treats').addEventListener('scroll',updateFoodArrows,{passive:true});
$('foodPrev').addEventListener('click',()=>scrollFood(-1));
$('foodNext').addEventListener('click',()=>scrollFood(1));
new ResizeObserver(updateFoodArrows).observe($('treats'));
$('treats').addEventListener('click',e=>{const button=e.target.closest('.treat-card');if(!button)return;const index=+button.dataset.treat;if(isTreatUnlocked(index))return;e.stopImmediatePropagation();const treat=carpetFood[index],name=itemName(treat);if(!canUnlockTreatWithAd(index)){$('phrase').textContent=L(`Секретное блюдо пока не раскрывает условий. Возвращайтесь на уровне ${treat.adLevel}.`,`The secret dish is not revealing its terms yet. Return at level ${treat.adLevel}.`);playSound('error',.4);return}const hiddenName=isPremiumTreat(index)?L('секретное блюдо','secret dish'):name;confirmRewardedAction(L(`Открыть «${hiddenName}» за рекламу?`,`Unlock “${hiddenName}” by watching an ad?`),L('Посмотрите ролик полностью — блюдо откроется навсегда, и его можно будет покупать за рыбов.','Watch the full video to unlock this dish permanently. You can then buy it with fish.'),()=>showRewardedAction({event:'treat_unlock',sourcePanel:'foodShop',onReward:()=>{if(!state.adTreatUnlocks.includes(index))state.adTreatUnlocks.push(index)},success:L(`«${name}» открыто навсегда. Теперь его можно купить за рыбов.`,`“${name}” is permanently unlocked. You can now buy it with fish.`)}))},true);
$('treats').addEventListener('click',e=>{
  const button=e.target.closest('.treat-card');if(!button)return;updateCare();
  const index=+button.dataset.treat,treat=carpetFood[index];if(!treat||!isTreatUnlocked(index))return;const name=itemName(treat),cost=treatPrice(treat),activeUntil=state.treatUntil[index]||0;
  if(activeUntil>Date.now()){$('phrase').textContent=treat.buffet?L(`«${name}» уже подано: ${buffetStageText(index).toLowerCase()}. Продолжайте кормить Шефа.`,`“${name}” is already served: ${buffetStageText(index).toLowerCase()}. Keep feeding Chef.`):L(`«${name}» уже подано. Можно выбрать другое блюдо.`,`“${name}” is already served. You may choose another dish.`);return}
  if(state.food<cost){playSound('error',.45);$('phrase').textContent=L(`Для «${name}» не хватает ${format(cost-state.food)} рыбов.`,`You need ${format(cost-state.food)} more fish for “${name}”.`);return}
  if(!treat.buffet&&state.care.hunger>75&&Math.random()<.18){const refusal=treatText(treat,'refuse')||L('Нет. Просто нет.','No. Just no.');playSound('cat-soft',.6);$('cat').classList.add('refuses');$('bowl').classList.add('refused');$('phrase').textContent=refusal;showCatThoughtDelayed('fussy',refusal);setTimeout(()=>{$('cat').classList.remove('refuses');$('bowl').classList.remove('refused')},850);trackEvent('treat_refused',{treat:treat.name,reaction:'fussy'});return}
  state.food-=cost;const beforeHunger=state.care.hunger;state.care.hunger=Math.min(100,beforeHunger+10);recordSatietyFeeding(beforeHunger);state.care.mood=Math.min(100,state.care.mood+4);
  if(treat.premium)carpetFood.forEach((item,itemIndex)=>{if(item.premium&&itemIndex!==index)state.treatUntil[itemIndex]=0});
  state.treatUntil[index]=Date.now()+treat.minutes*60000;if(treat.buffet)state.buffetClicks[index]=0;
  const wishRewardEarned=completeFoodWishAfterServing(index);
  $('cat').classList.add('feasting');$('bowl').classList.add('served');setTimeout(()=>{$('cat').classList.remove('feasting');$('bowl').classList.remove('served')},650);playFeedSound();
  const serving=treatText(treat,'serve')||L(`«${name}» подано.`,`“${name}” has been served.`);$('phrase').textContent=wishRewardEarned?serving+L(' Желание выполнено: +5 000 рыбов!',' Wish fulfilled: +5,000 fish!'):serving;showCatThoughtDelayed(treat.reaction||'happy',serving);if(treat.buffet)playSound('cat-soft',.62);else setTimeout(()=>playPurr(),450);trackEvent('treat_served',{treat:treat.name,minutes:treat.minutes,reaction:treat.reaction||'happy'});save();render(true)
});
$('careAction').addEventListener('click',()=>{updateCare();const type=state.care.request;if(!type)return;if(type==='hunger'){const cost=Math.max(10,perClick()*8);if(state.food<cost){playSound('error');$('careRequestText').textContent=L(`Для особого перекуса не хватает ${format(cost-state.food)} рыбов.`,`The special snack needs ${format(cost-state.food)} more fish.`);return}state.food-=cost}const beforeCare=state.care[type];state.care[type]=Math.min(100,beforeCare+32);if(type==='hunger')recordSatietyFeeding(beforeCare);state.care.request=null;state.care.bonusUntil=Date.now()+5*60*1000;state.care.nextRequest=Date.now()+(2+Math.random())*3600000;playSound('reward',.75);if(type==='hunger')playPurr();else playSound(type==='mood'?'cat-happy-2':'cat-soft',.72);$('phrase').textContent=type==='hunger'?L('Особый перекус принят. Шеф великодушно не оставил ни крошки.','Special snack accepted. Chef generously left no crumbs.'):type==='mood'?L('Перо побеждено. Настроение руководства улучшилось.','The feather was defeated. Management morale improved.'):L('Тишина объявлена государственной необходимостью.','Silence has been declared a matter of national importance.');if(type==='mood'){showPanel(null);showCatThought('hunting',L('Я просто проверял воздушное пространство.','I was just checking the airspace.'));}save();render(true)});
const AD_WATCH_COOLDOWN=300000;
let lastAdWatch=+(localStorage.getItem('absurd8-last-ad-watch')||0);
function showRewardedAction({event,onReward,success,sourcePanel=null}){
  if(adRequestPending)return;
  if(!EventDirector.canStartMajor('ad',{sourcePanel})){
    const message=L('Шеф сейчас занят. Попробуйте после завершения события.','Chef is busy right now. Try again after the event.');
    $('phrase').textContent=message;$('adStatus').textContent=message;return;
  }
  const remaining=AD_WATCH_COOLDOWN-(Date.now()-lastAdWatch);
  if(remaining>0){
    playSound('error',.45);const message=L(`Следующая реклама будет доступна через ${Math.ceil(remaining/1000)} сек.`,`The next ad will be available in ${Math.ceil(remaining/1000)} sec.`);
    $('phrase').textContent=message;$('adStatus').textContent=message;return;
  }
  if(typeof ysdk?.adv?.showRewardedVideo!=='function'){
    playSound('error');const message=L('Реклама недоступна на этой площадке.','Ads are unavailable on this platform.');
    $('phrase').textContent=message;$('adStatus').textContent=message;return;
  }
  // Reserve before calling SDK, including the wait before onOpen.
  if(!EventDirector.begin('ad'))return;
  adRequestPending=true;
  const restorePanel=(sourcePanel==='foodShop'||sourcePanel==='care')&&$(sourcePanel).classList.contains('open')?sourcePanel:null;
  if(restorePanel){$(restorePanel).classList.remove('open');$(restorePanel).setAttribute('aria-hidden','true');document.querySelector('.game').classList.remove('menu-open')}
  pauseGameForAd();trackEvent(`${event}_clicked`);renderAd();
  let rewarded=false,settled=false,rewardHandled=false,watchdog=null;
  const settle=(failed=false)=>{
    if(settled)return;settled=true;clearTimeout(watchdog);adRequestPending=false;
    if(restorePanel){$(restorePanel).classList.add('open');$(restorePanel).setAttribute('aria-hidden','false');document.querySelector('.game').classList.add('menu-open')}
    resumeGameAfterAd();
    if(failed)playSound('error');else if(rewarded)playSound('reward');
    const message=failed?L('Сейчас реклама недоступна. Попробуйте немного позже.','Ads are unavailable right now. Please try again later.'):
      rewarded?success:L('Просмотр не завершён — награда не выдана.','Video not completed — no reward was granted.');
    $('phrase').textContent=message;$('adStatus').textContent=message;render(true);
  };
  const armWatchdog=(ms)=>{clearTimeout(watchdog);watchdog=setTimeout(()=>settle(!rewarded),ms)};
  armWatchdog(30000);
  try{
    const result=ysdk.adv.showRewardedVideo({callbacks:{
      onOpen:()=>{if(settled)return;armWatchdog(180000);lastAdWatch=Date.now();try{localStorage.setItem('absurd8-last-ad-watch',String(lastAdWatch))}catch(error){};$('adStatus').textContent=L('Просмотр начался. Награда будет выдана после завершения.','Video started. The reward will be granted after completion.')},
      onRewarded:()=>{if(settled||rewardHandled)return;rewardHandled=true;syncPausedTimers();rewarded=onReward()!==false;if(rewarded){trackEvent(`${event}_rewarded`);save()}},
      onClose:()=>settle(),onError:()=>settle(true)
    }});
    result?.catch?.(()=>settle(true));
  }catch(error){settle(true)}
}
function mainRewardedAdClick(){if(adRequestPending)return;const cooldown=AD_WATCH_COOLDOWN-(Date.now()-lastAdWatch);if(cooldown>0){const message=L(`Следующая реклама будет доступна через ${Math.ceil(cooldown/1000)} сек.`,`The next ad will be available in ${Math.ceil(cooldown/1000)} sec.`);$('phrase').textContent=message;$('adStatus').textContent=message;return}const instantReward=adRewardAmount();showRewardedAction({event:'ad',onReward:()=>{state.food+=instantReward;state.total+=instantReward;state.adBonusUntil=Date.now()+5*60*1000},success:L(`Спонсор выделил ${format(instantReward)} рыбов. Доход ×3 на 5 минут.`,`The sponsor allocated ${format(instantReward)} fish. Income ×3 for 5 minutes.`)})}
function openBoostOffer(){if(adRequestPending)return;const cooldown=Math.max(0,AD_WATCH_COOLDOWN-(Date.now()-lastAdWatch));if(cooldown>0){confirmRewardedAction(L('Реклама пока недоступна','Ad not ready'),L('Общий перерыв для ускорения и блюд: осталось '+Math.ceil(cooldown/1000)+' сек.','Shared cooldown for boosts and dishes: '+Math.ceil(cooldown/1000)+' seconds left.'),null);$('rewardConfirmWatch').disabled=true;return}confirmRewardedAction(L('Ускорение на 5 минут','Boost for 5 minutes'),L('За полный просмотр: +'+format(adRewardAmount())+' рыбов сразу и набор рыбов ×3 на 5 минут.','Watch the full ad for +'+format(adRewardAmount())+' fish now and ×3 fish earnings for 5 minutes.'),mainRewardedAdClick)}
$('rewardedAd').addEventListener('click',openBoostOffer);

$('outfits').addEventListener('click',e=>{const card=e.target.closest('.outfit-card');if(!card)return;const outfit=outfits.find(o=>o.id===card.dataset.outfit);if(currentLevel()<outfit.unlock){$('phrase').textContent=L('Шеф ещё не заслужил этот наряд. Хотя он с этим не согласен.','Chef has not earned this outfit yet. He strongly disagrees.');return}state.outfit=outfit.id;$('phrase').textContent=L(`Шеф выбрал: «${itemName(outfit)}». Публика может аплодировать.`,`Chef chose “${itemName(outfit)}”. The audience may applaud.`);save();render(true)});
function purchaseUpgrade(u,b,sourcePanel='shop'){
  if(!u)return false;
  let laserStatus=null;
  if(u.id==='laser'){
    syncPausedTimers();laserStatus=laserCycleStatus();
    if(sourcePanel==='care'&&(!careLaserEligible(laserStatus)||b?.hidden)){renderCareLaser();return false;}
    if(laserStatus.blocked){
      playSound('error');const when=laserWaitText(laserStatus.wait);
      const message=L(`Лазер: 3 из 3. Следующая покупка через ${when}.`,`Laser: 3 of 3. Next purchase in ${when}.`);
      $('phrase').textContent=message;$('shopMessage').textContent=message;$('shopMessage').className='panel-message warning';
      if(sourcePanel==='care')$('careMessage').textContent=message;
      renderCareLaser();renderShopLaser();return false;
    }
  }
  const p=price(u);
  if(state.food>=p){
    state.food-=p;state.counts[u.id]++;playSound('buy',.7);
    if(['grandma','chef','delivery','mouse'].includes(u.id))state.helperUntil[u.id]=Math.max(Date.now(),state.helperUntil[u.id]||0)+5*60*1000;
    if(u.id==='box')state.helperUntil.box=Math.max(Date.now(),state.helperUntil.box||0)+10*60*1000;
    if(u.id==='ministry')state.helperUntil.ministry=Math.max(Date.now(),state.helperUntil.ministry||0)+15*60*1000;
    let message=u.id==='ministry'?L(`Министерский запас и сертификат выданы на ${Math.ceil((state.helperUntil.ministry-Date.now())/60000)} мин.`,`Ministry reserves and certificate issued for ${Math.ceil((state.helperUntil.ministry-Date.now())/60000)} min.`):L(`Куплено: «${itemName(u)}» · уровень ${state.counts[u.id]}.`,`Purchased: “${itemName(u)}” · level ${state.counts[u.id]}.`);
    if(u.id==='laser'){
      state.laserCycle.used=laserStatus.used+1;
      state.helperUntil.laser=Math.max(laserStatus.clock,laserStatus.until)+LASER_PLAY_MS;
      updateCare();
      const before=state.care.mood;state.care.mood=Math.min(100,before+4);
      const gain=Math.round(state.care.mood)-Math.round(before);
      const moodText=gain>0?L(`Настроение +${gain}%.`,`Mood +${gain}%.`):L('Настроение уже отличное.','Mood is already excellent.');
      message=L(`Лазер в деле! ${moodText}`,`Laser is ready! ${moodText}`);
    }
    $('phrase').textContent=message;$('shopMessage').textContent=message;$('shopMessage').className='panel-message success';
    trackEvent('upgrade_bought',{upgrade:u.id,level:state.counts[u.id]});save();render(true);
    if(['grandma','chef','delivery','laser'].includes(u.id)){showPanel(null)}
    return true;
  }
  playSound('error');const message=L(`Не хватает ${format(p-state.food)} рыбов.`,`You need ${format(p-state.food)} more fish.`);
  $('phrase').textContent=message;$('shopMessage').textContent=message;$('shopMessage').className='panel-message warning';
  if(sourcePanel==='care')$('careMessage').textContent=message;
  renderAd();b?.classList.add('nope');setTimeout(()=>b?.classList.remove('nope'),300);return false;
}
$('upgrades').addEventListener('click',e=>{const b=e.target.closest('.upgrade');if(!b)return;purchaseUpgrade(upgrades.find(x=>x.id===b.dataset.id),b)});
$('careLaserBuy').addEventListener('click',()=>{if(!$('care').classList.contains('open')||$('careLaserBuy').hidden)return;purchaseUpgrade(upgrades.find(x=>x.id==='laser'),$('careLaserBuy'),'care')});
// Small room toys share the old random-bonus reward, independently of major scenes.
const ROOM_EVENT_LIFETIME=9000,ROOM_EVENT_TAP_GAP=240,ROOM_EVENT_MOUSE_STEP=1400;
const ROOM_EVENT_MOOD_BONUS=2,ROOM_EVENT_MOOD_TOYS=new Set(['yarn','mouse','slipper','fish']);
const ROOM_EVENT_HUNGER_COST=2,ROOM_EVENT_HUNGER_FLOOR=18,ROOM_EVENT_ACTIVE_TOYS=new Set(['yarn','mouse','slipper','feather','fish']);
function awardRoomEventMood(id){
  // The current Tamagotchi care state is integrated into the main room.
  // Return the visible gain on its rounded percentage scale, not a fictional +2 at the cap.
  const care=state.care;if(!ROOM_EVENT_MOOD_TOYS.has(id)||!Number.isFinite(care?.mood))return 0;
  const before=care.mood;care.mood=Math.min(100,before+ROOM_EVENT_MOOD_BONUS);
  return Math.max(0,Math.round(care.mood)-Math.round(before));
}
function spendRoomEventSatiety(id){
  // Active play uses a little food energy, but never punishes an incomplete
  // toy, generates extra rewards, or raises an already low legacy stat.
  const care=state.care;
  if(!ROOM_EVENT_ACTIVE_TOYS.has(id)||!Number.isFinite(care?.hunger)||care.hunger<=ROOM_EVENT_HUNGER_FLOOR)return 0;
  const before=care.hunger,visibleBefore=displayCareValue('hunger',before);care.hunger=Math.max(ROOM_EVENT_HUNGER_FLOOR,before-ROOM_EVENT_HUNGER_COST);
  // A real drop below the fullness reset threshold re-arms the existing
  // achievement; the next real feeding, not this play, may earn its tier.
  if(care.hunger<=SATIETY_REARM_AT)satietyProgress().armed=true;
  return Math.max(0,visibleBefore-displayCareValue('hunger'));
}
const ROOM_MOUSE_POSITIONS=[[20,50],[76,42],[61,64]];
const roomEvents=[
  {id:'yarn',weight:3,taps:3,img:'assets/images/events/yarn.png',sound:'toy-yarn',phrase:'Клубок обезврежен. Он слишком много знал.',enPhrase:'The yarn has been neutralized. It knew too much.'},
  {id:'mouse',weight:3,taps:1,img:'assets/images/events/mouse.png',sound:'toy-mouse',phrase:'Мышь внесла добровольный взнос и скрылась.',enPhrase:'The mouse made a voluntary contribution and vanished.'},
  {id:'slipper',weight:1,taps:1,img:'assets/images/events/slipper.png',sound:'toy-slipper',phrase:'Пойду искать тапки. Меня посетило вдохновение',enPhrase:'I am off to find your slippers. Inspiration has struck.'},
  {id:'feather',weight:3,taps:1,img:'assets/images/events/feather-v2.png',sound:'toy-feather',phrase:'Перо поймано. Шеф утверждает, что это была охота.',enPhrase:'Feather captured. Chef insists it was a hunt.'},
  {id:'fish',weight:3,taps:1,img:'assets/images/events/fish.png',sound:'toy-fish',phrase:'Рыбка сама пришла устраиваться на работу.',enPhrase:'The fish reported for duty on its own.'}
];
let roomEventTimer=null,roomEventActive=null,roomEventGeneration=0,roomEventLastMouseIndex=-1;
function pickRoomEvent(random=Math.random()){
  let value=random*roomEvents.reduce((sum,event)=>sum+event.weight,0);
  return roomEvents.find(event=>(value-=event.weight)<0)||roomEvents[roomEvents.length-1]
}
function roomEventPosition(active,x,y){
  // In the closed review, never spawn a clickable toy beneath the expanded debug panel.
  const reviewPanel=visualReview?$('testPanel'):null;
  if(reviewPanel&&!reviewPanel.hidden&&!reviewPanel.classList.contains('compact'))x=Math.max(32,x);
  active.x=x;active.y=y;
  const toy=$('roomEvent');toy.style.setProperty('--event-x',`${x}%`);toy.style.setProperty('--event-y',`${y}%`);
}
function renderRoomEventProgress(active=roomEventActive){
  if(!active)return;
  const toy=$('roomEvent'),progress=toy.querySelector('.room-event-progress'),prompt=toy.querySelector('.room-event-prompt');
  const name={yarn:L('Клубок','Yarn'),mouse:L('Мышь','Mouse'),slipper:L('Тапок','Slipper'),feather:L('Перо','Feather'),fish:L('Рыбка','Fish')}[active.event.id];
  toy.setAttribute('aria-label',active.event.taps>1?`${name} · ${active.taps}/${active.event.taps}`:L(`Поймать: ${name}`,`Catch: ${name}`));
  if(progress)progress.textContent=`${active.taps}/${active.event.taps}`;
  if(prompt)prompt.textContent=active.event.taps>1?L('Поймай трижды','Catch 3 times'):L('Поймай!','Catch!');
  toy.dataset.progress=String(active.taps);
}
function cancelRoomEvent(){
  // Invalidate queued callbacks as well as clear all actual timers (old timeout must
  // never remove, move or reward a later toy).
  roomEventGeneration++;clearTimeout(roomEventTimer);roomEventTimer=null;
  const active=roomEventActive;roomEventActive=null;
  if(active){clearTimeout(active.expiry);clearTimeout(active.move);cancelAnimationFrame(active.guard)}
  const toy=$('roomEvent');toy.classList.remove('show','room-event-yarn','room-event-mouse','room-event-feather');
  toy.replaceChildren();toy.removeAttribute('data-event');toy.removeAttribute('data-progress');
  toy.style.removeProperty('--event-roll');toy.tabIndex=-1;toy.setAttribute('aria-hidden','true');
}
function resumeRoomEvent(){if(!gameIsPaused()&&roomEventTimer===null&&!roomEventActive)scheduleRoomEvent()}
function expireRoomEvent(active){if(roomEventActive!==active)return;cancelRoomEvent();resumeRoomEvent()}
function guardRoomEvent(active){
  if(roomEventActive!==active)return;
  if(Date.now()>=active.expiresAt||!EventDirector.canRunIdle()){expireRoomEvent(active);return}
  active.guard=requestAnimationFrame(()=>guardRoomEvent(active));
}
function moveRoomMouse(active){
  if(roomEventActive!==active)return;
  if(Date.now()>=active.expiresAt||!EventDirector.canRunIdle()){expireRoomEvent(active);return}
  active.mouseIndex=(active.mouseIndex+1)%ROOM_MOUSE_POSITIONS.length;roomEventLastMouseIndex=active.mouseIndex;
  roomEventPosition(active,...ROOM_MOUSE_POSITIONS[active.mouseIndex]);
  active.move=setTimeout(()=>moveRoomMouse(active),ROOM_EVENT_MOUSE_STEP);
}
function startRoomEvent(event){
  // Also guard direct/test entry points; no reward opportunity inside modal or major event.
  if(!event||!EventDirector.canRunIdle())return false;
  cancelRoomEvent();
  const active={event,taps:0,readyAt:0,expiresAt:Date.now()+ROOM_EVENT_LIFETIME,expiry:null,move:null,guard:0};roomEventActive=active;
  const toy=$('roomEvent');toy.dataset.event=event.id;toy.tabIndex=0;toy.removeAttribute('aria-hidden');
  const art=document.createElement('img');art.src=event.img;art.alt='';art.draggable=false;toy.append(art);
  const prompt=document.createElement('span');prompt.className='room-event-prompt';prompt.setAttribute('aria-hidden','true');toy.append(prompt);
  if(event.taps>1){const badge=document.createElement('span');badge.className='room-event-progress';badge.setAttribute('aria-hidden','true');toy.append(badge)}
  if(event.id==='mouse'){
    const alternatives=ROOM_MOUSE_POSITIONS.map((_,i)=>i).filter(i=>i!==roomEventLastMouseIndex);
    active.mouseIndex=alternatives[Math.floor(Math.random()*alternatives.length)];roomEventLastMouseIndex=active.mouseIndex;
    roomEventPosition(active,...ROOM_MOUSE_POSITIONS[active.mouseIndex]);
    active.move=setTimeout(()=>moveRoomMouse(active),ROOM_EVENT_MOUSE_STEP);
  }else if(event.id==='feather')roomEventPosition(active,20+Math.random()*60,35+Math.random()*27);
  else roomEventPosition(active,12+Math.random()*72,30+Math.random()*38);
  if(['yarn','mouse','feather'].includes(event.id))toy.classList.add(`room-event-${event.id}`);
  // Establish initial coordinates while hidden; subsequent taps/hops animate instead
  // of sliding in from a previous toy's stale position.
  void toy.offsetWidth;renderRoomEventProgress(active);toy.classList.add('show');
  active.expiry=setTimeout(()=>expireRoomEvent(active),ROOM_EVENT_LIFETIME);
  active.guard=requestAnimationFrame(()=>guardRoomEvent(active));return true;
}
function scheduleRoomEvent(first=false){
  cancelRoomEvent();const generation=roomEventGeneration;
  roomEventTimer=setTimeout(()=>{
    if(generation!==roomEventGeneration)return;
    roomEventTimer=null;
    if(!startRoomEvent(pickRoomEvent())&&!gameIsPaused())scheduleRoomEvent();
  },first?5000:18000+Math.random()*18000);
}
$('roomEvent').addEventListener('click',()=>{
  const active=roomEventActive,toy=$('roomEvent');if(!active||!toy.classList.contains('show'))return;
  const now=Date.now();if(now>=active.expiresAt||!EventDirector.canRunIdle()){expireRoomEvent(active);return}if(now<active.readyAt)return;
  active.taps++;const event=active.event;
  if(active.taps<event.taps){
    active.readyAt=now+ROOM_EVENT_TAP_GAP;renderRoomEventProgress(active);
    const dx=active.x>50?-9:9,dy=active.taps===1?4:-6;
    roomEventPosition(active,Math.max(12,Math.min(84,active.x+dx)),Math.max(30,Math.min(68,active.y+dy)));
    active.roll=(active.roll||0)+120*(dx<0?-1:1);toy.style.setProperty('--event-roll',`${active.roll}deg`);playSound(event.sound,.55);return;
  }
  // Claim exactly once, before effects/rendering (including keyboard/double-clicks).
  const phrase=gameLanguage==='en'?event.enPhrase:event.phrase;
  const bounds=toy.getBoundingClientRect();cancelRoomEvent();
  const reward=Math.max(10,perClick()*12);state.food+=reward;state.total+=reward;
  const moodGain=awardRoomEventMood(event.id);
  const hungerSpent=spendRoomEventSatiety(event.id);
  const float=document.createElement('span');float.className='floater room-event-reward';float.textContent=`+${format(reward)} 🐟`;
  if(moodGain){const mood=document.createElement('span');mood.className='room-event-mood';mood.textContent=L(`Настроение +${moodGain}`,`Mood +${moodGain}`);float.append(mood)}
  if(hungerSpent){const satiety=document.createElement('span');satiety.className='room-event-mood room-event-hunger';satiety.textContent=L(`Сытость −${hungerSpent}`,`Fullness −${hungerSpent}`);float.append(satiety)}
  float.style.left=`${bounds.left+bounds.width/2}px`;float.style.top=`${bounds.top+bounds.height/2}px`;
  $('floaters').append(float);setTimeout(()=>float.remove(),1500);
  if(event.id==='yarn'){
    // Sparse opt-in save field: old saves naturally have no completed yarn fact.
    if(!state.roomEventCompleted||typeof state.roomEventCompleted!=='object'||Array.isArray(state.roomEventCompleted))state.roomEventCompleted={};
    if(state.roomEventCompleted.yarn!==true)state.roomEventCompleted.yarn=true;
  }
  $('phrase').textContent=phrase;
  // The room slipper remains the only fish reward. A successful claim can start
  // the authored antic, subject to the existing major-event cooldown. The old
  // localized thought remains available if the scene is not yet ready/cooling.
  if(event.id==='slipper'&&typeof runChefAntic==='function'&&runChefAntic('slippers')){
    save();render();return;
  }
  playSound(event.sound,.9);if(Math.random()<.45)playSound(Math.random()<.5?'cat-happy-2':'cat-soft',.68);
  if(!gameIsPaused()&&EventDirector.canRunIdle())showCatThought('hunting',phrase);
  save();render();scheduleRoomEvent();
});
$('roomEvent').addEventListener('contextmenu',e=>e.preventDefault());
function pauseGameForAd(){EventDirector.begin('ad');adPlaying=true;stopGameplay();stopAllSounds()}
function resumeGameAfterAd(){if(!adPlaying)return;adPlaying=false;EventDirector.end('ad');if(!document.querySelector('.shop.open'))startGameplay();ensureMusic();scheduleRoomEvent()}
const chefAntics={
  'sad-bowl':{
    enabled:true,minLevel:1,eventOnly:true,type:'authored-scene',
    phrase:['Шеф соскучился…','Chef has missed you…'],
    closing:['О! Вы вернулись. Я тут немного скучал.','Oh! You’re back. I missed you a little.']
  },
  slippers:{
    enabled:true,minLevel:1,eventOnly:true,type:'authored-scene',
    phrase:['Пойду искать тапки. Меня посетило вдохновение','I am off to find your slippers. Inspiration has struck.'],
    closing:['Подписал ваши тапки','I signed your slippers']
  },
  'fur-rub':{
    enabled:true,minLevel:1,type:'authored-scene',
    phrase:['Шеф проявляет нежность.','Chef is showing affection.'],
    closing:['Насажаю тебе шерсти на штаны. Это бесплатно.','I will put fur all over your trousers. Free of charge.']
  },
  sleep:{
    enabled:true,minLevel:2,frames:[
      ['sleep_asleep',1200,null,{flipX:false}],
      ['sleep_asleep',1200,null,{flipX:true}],
      ['sleep_asleep',1200,null,{flipX:false}],
      ['sleep_asleep',1200,null,{flipX:true}]
    ],
    phrase:['Шеф временно недоступен. Он занят.','Chef is temporarily unavailable. He is busy.'],
    thought:['Очень важная встреча с подушкой.','A very important meeting with a pillow.'],reaction:'fussy'
  },
  groom:{
    enabled:true,minLevel:3,frames:[
      ['groom_back',500],
      ['groom_lick_leg',700],
      ['groom_side_glance',550],
      ['groom_lick_leg',750,null,{flipX:true}],
      ['groom_side_glance',500,null,{flipX:true}],
      ['groom_back',450],
      ['groom_lick_leg',800],
      ['groom_side_glance',650]
    ],
    phrase:['Личная гигиена важнее ваших дел.','Personal grooming is more important than your business.'],
    thought:['Не мешайте. Процедура серьёзная.','Do not interrupt. This is a serious procedure.'],reaction:'judging'
  },
  butterfly:{
    enabled:true,minLevel:4,type:'butterfly',duration:window.ChefButterfly?.duration||4300,
    phrase:['Тихо. У Шефа чрезвычайно важное дело.','Quiet. Chef is on very important business.'],
    closing:['Записано: успешно отпустил бабочку.','Official record: successfully released a butterfly.'],
    thought:['Я её отпустил. Так и было задумано.','I let it go. That was the plan.'],reaction:'innocent'
  },
  yarn:{
    enabled:true,minLevel:5,type:'prop-scene',duration:window.ChefPropScenes?.duration.yarn||3970,
    phrase:['Я всё контролирую.','I have everything under control.'],
    closing:['Играл. Проиграл.','I played. I lost.'],
    thought:['Контроль выглядит примерно так.','Apparently this is what control looks like.'],reaction:'why'
  },
  vase:{
    enabled:true,minLevel:6,type:'prop-scene',duration:window.ChefPropScenes?.duration.vase||3650,
    phrase:['Шеф проверяет устойчивость вазы.','Chef is testing the vase for stability.'],
    closing:['Она сама.','It fell by itself.'],
    thought:['Свидетелей нет. Значит, ваза сама.','No witnesses. Therefore, the vase did it itself.'],reaction:'innocent'
  },
  tail:{
    enabled:true,minLevel:7,type:'tail-v05',duration:chefTailV05?.duration||297000/24,
    phrase:['Шеф заметил хвост.','Chef has spotted a tail.'],
    closing:['Хвост повержен. Я великолепен.','The tail is vanquished. I am magnificent.']
  },
  sing:{
    enabled:true,minLevel:8,frames:[['sing_right_soft',550],['sing_right_louder',550],['sing_right_loudest',650,'cat-happy-2'],['sing_right_louder',450],['sing_left_loud',700,'cat-happy-2'],['sing_right_loudest',650,'cat-happy-2'],['sing_left_loud',750,'cat-happy-2']],
    phrase:['У Шефа концерт. Билеты уже проданы.','Chef is performing. Tickets are already sold out.'],
    thought:['Просьбы сделать потише не принимаются.','Requests to turn it down are not accepted.'],reaction:'happy'
  },
  overfeed:{
    enabled:true,minLevel:1,type:'authored-scene',
    phrase:['Бабушка: «Котик похудел, котика никто не кормит»','Grandma: “Kitty has lost weight. Nobody feeds the poor thing.”'],closing:['Место для еды закончилось','No room left for food']
  },
  chair:{
    enabled:true,minLevel:9,type:'prop-scene',duration:window.ChefPropScenes?.duration.chair||4290,
    phrase:['Шеф нашёл, что поправить в интерьере.','Chef found something to improve in the room.'],
    closing:['Так было задумано дизайнером.','The designer intended it this way.'],
    thought:['Кресло стало авторским.','The chair is now a designer piece.'],reaction:'innocent'
  }
};
// Scale only animations, not the idle cat or portraits; original sizes for sleep/sing/zoomies.
const CHEF_ANTIC_DRAW_SCALE=.85,CHEF_FUR_DRAW_SCALE=1.10,CHEF_OVERFEED_DRAW_SCALE=.78;
const chefAnticVisual={
  sleep:{scale:.90,sceneWidth:.62,widthScale:1.08},
  groom:{scale:.84,sceneWidth:.60,widthScale:1.05},
  butterfly:{scale:.82,sceneWidth:.60,widthScale:1.08},
  yarn:{scale:.82,sceneWidth:.62,widthScale:1.12},
  vase:{scale:.80,sceneWidth:.70,widthScale:1.34},
  tail:{scale:.82,sceneWidth:.60,widthScale:1.08},
  sing:{scale:.84,sceneWidth:.60,widthScale:1.08},
  chair:{scale:.80,sceneWidth:.70,widthScale:1.34}
};
function chefAnticDuration(antic){return antic.duration||antic.frames?.reduce((sum,frame)=>sum+(frame[1]||0),0)||4000}
function clearChefAnticCanvas(){
  const canvas=$('chefAnticCanvas');
  cancelAnimationFrame(chefAnticRaf);chefAnticRaf=0;
  if(!canvas)return;
  const ctx=canvas.getContext('2d');
  ctx.clearRect(0,0,canvas.width,canvas.height);
  chefAnticCurrentFrame=null;
}
function chefAnticMotion(id,index,progress){
  const p=Math.max(0,Math.min(1,progress)),wave=Math.sin(p*Math.PI*2),pulse=Math.sin(p*Math.PI);
  let dx=0,dy=0,scale=1,rotation=0;
  if(id==='sleep'){scale=1+.012*pulse;dy=2*pulse}
  if(id==='groom'){rotation=(index===1?1.5:.5)*wave;dy=index===1?-2.5*pulse:0}
  if(id==='butterfly'){dx=(index===1?5:index===2?2:0)*pulse;dy=(index===1?-4:index===2?-2:0)*pulse;rotation=1.2*wave}
  if(id==='yarn'){dy=-3*pulse;rotation=(index<3?2.2:1)*wave;scale=1+.01*pulse}
  if(id==='vase'){
    if(index===1){dx=5*p;rotation=-1.4*p}
    if(index===2){dx=Math.sin(p*Math.PI*10)*(1-p)*4;rotation=Math.sin(p*Math.PI*8)*(1-p)*1.4}
    if(index===3){scale=1+.012*pulse}
  }
  if(id==='tail'){rotation=2.2*wave;dy=-2*pulse}
  if(id==='sing'){scale=1+.024*pulse;dy=-4*pulse;rotation=(index%2?1.4:-1.4)*wave}
  if(id==='chair'){
    if(index<=1){dx=Math.sin(p*Math.PI*12)*(1-p)*3;rotation=Math.sin(p*Math.PI*10)*(1-p)*1.2}
    else{scale=1+.008*pulse}
  }
  return{dx,dy,scale,rotation:rotation*Math.PI/180}
}
function paintChefAnticFrame(ctx,canvas,frameKey,id,index,progress,alpha=1,opts={}){
  const frame=chefAnticAtlasFrames[frameKey];
  if(!frame)return false;
  const rect=canvas.getBoundingClientRect(),sceneRect=rect,catRect=$('cat').getBoundingClientRect();
  const dpr=Math.min(3,window.devicePixelRatio||1);
  const scaleX=chefAnticAtlas.naturalWidth/CHEF_ANTIC_ATLAS_SOURCE.width;
  const scaleY=chefAnticAtlas.naturalHeight/CHEF_ANTIC_ATLAS_SOURCE.height;
  const sx=frame.x*scaleX,sy=frame.y*scaleY,sw=frame.w*scaleX,sh=frame.h*scaleY;
  const visual=chefAnticVisual[id]||{scale:.82,sceneWidth:.62,widthScale:1.1};
  const catW=Math.max(1,catRect.width*dpr),catH=Math.max(1,catRect.height*dpr);
  const maxH=catH*visual.scale;
  const maxW=Math.min(canvas.width*visual.sceneWidth,catW*visual.widthScale);
  const fit=Math.min(maxW/sw,maxH/sh)*(['sleep','sing'].includes(id)?1:CHEF_ANTIC_DRAW_SCALE);
  const dw=sw*fit,dh=sh*fit;
  const anchorX=(catRect.left+catRect.width/2-sceneRect.left)*dpr;
  const anchorBottom=(catRect.bottom-sceneRect.top)*dpr;
  const motion=chefAnticMotion(id,index,progress);
  const dx=anchorX-dw/2+motion.dx*dpr,dy=anchorBottom-dh+motion.dy*dpr;
  ctx.save();
  ctx.globalAlpha=alpha;
  ctx.translate(dx+dw/2,dy+dh/2);
  ctx.rotate(motion.rotation);
  const flipX=opts?.flipX?-1:1;
  ctx.scale(motion.scale*flipX,motion.scale);
  ctx.drawImage(chefAnticAtlas,sx,sy,sw,sh,-dw/2,-dh/2,dw,dh);
  ctx.restore();
  return true
}
function drawChefAnticFrame(frameKey,{id='',index=0,progress=1,previousFrameKey=null,previousOpts={},opts={},blend=1}={}){
  const frame=chefAnticAtlasFrames[frameKey],canvas=$('chefAnticCanvas');
  if(!frame||!canvas||!chefAnticAtlasReady)return false;
  const rect=canvas.getBoundingClientRect(),dpr=Math.min(3,window.devicePixelRatio||1);
  const cw=Math.max(1,Math.round(rect.width*dpr)),ch=Math.max(1,Math.round(rect.height*dpr));
  if(canvas.width!==cw||canvas.height!==ch){canvas.width=cw;canvas.height=ch}
  const ctx=canvas.getContext('2d');
  ctx.clearRect(0,0,cw,ch);
  ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
  const mix=Math.max(0,Math.min(1,blend));
  if(previousFrameKey&&mix<1)paintChefAnticFrame(ctx,canvas,previousFrameKey,id,Math.max(0,index-1),1,1-mix,previousOpts);
  paintChefAnticFrame(ctx,canvas,frameKey,id,index,progress,mix,opts);
  chefAnticCurrentFrame=frameKey;
  return true
}
function showChefAnticSequence(){
  const canvas=$('chefAnticCanvas');
  document.querySelector('.game')?.classList.add('chef-antic-sequence');
  canvas?.classList.add('show');
  canvas?.setAttribute('aria-hidden','false');
}
function hideChefAnticSequence(){
  const canvas=$('chefAnticCanvas');
  cancelAnimationFrame(chefAnticRaf);chefAnticRaf=0;
  document.querySelector('.game')?.classList.remove('chef-antic-sequence','chef-slippers-away','chef-sad-bowl-active','chef-overfeed-active');
  canvas?.classList.remove('show');
  canvas?.setAttribute('aria-hidden','true');
  document.querySelector('.game')?.classList.remove('chef-butterfly','chef-prop-scene','chef-tail-v05','chef-authored-scene');
  hideChefTailV05Portrait();
  hideChefAuthoredPortrait();
  if(canvas){delete canvas.dataset.butterflyPhase;delete canvas.dataset.propPhase;delete canvas.dataset.tailFrame;delete canvas.dataset.authoredScene;delete canvas.dataset.authoredFrame;delete canvas.dataset.slippersPhase;}
  clearChefAnticCanvas();
}
function chefButterflyReady(){
  const image=chefPortrait&&getChefPortraitImage('stalk');
  return !!(window.ChefButterfly&&chefAnticAtlasReady&&image?.complete&&image.naturalWidth);
}
function playChefButterfly(){
  const scene=window.ChefButterfly, canvas=$('chefAnticCanvas'), ctx=canvas?.getContext('2d');
  if(!scene||!canvas||!ctx){finishChefAntic('butterfly',true);return}
  const reduced=!!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const clock=scene.clock(reduced);
  document.querySelector('.game').classList.add('chef-butterfly');
  const tick=now=>{
    if(!chefAnticRunning)return;
    const paused=gameIsPaused(), time=clock(now,paused);
    if(paused){chefAnticRaf=requestAnimationFrame(tick);return}
    const rect=canvas.getBoundingClientRect(), cat=$('cat').getBoundingClientRect(), dpr=Math.min(2,window.devicePixelRatio||1);
    const w=rect.width,h=rect.height;
    if(w<2||h<2){chefAnticRaf=requestAnimationFrame(tick);return}
    const cw=Math.round(w*dpr),ch=Math.round(h*dpr);
    if(canvas.width!==cw||canvas.height!==ch){canvas.width=cw;canvas.height=ch}
    ctx.setTransform(dpr,0,0,dpr,0,0);
    ctx.clearRect(0,0,w,h);
    const geom={w,h,homeX:cat.left+cat.width/2-rect.left,floor:cat.bottom-rect.top};
    const shot=scene.sample(time.elapsed,geom,reduced);
    canvas.dataset.butterflyPhase=shot.phase;
    const [key,x,y,sw,sh]=scene.frames[shot.cat.pose];
    const stalking=key==='stalk', atlas=stalking?getChefPortraitImage('stalk'):chefAnticAtlas;
    const src=stalking?chefPortrait.sheets.stalk:CHEF_ANTIC_ATLAS_SOURCE;
    const fx=atlas.naturalWidth/src.width,fy=atlas.naturalHeight/src.height;
    const fit=Math.min(w*.36/sw, h*.49/sh, Math.max(h*.31,cat.height*.88)/sh);
    const size=(stalking?Math.min(fit,Math.max(w*.175,cat.width*.94)/sw):fit)*CHEF_ANTIC_DRAW_SCALE;
    const dw=sw*size,dh=sh*size;
    ctx.save();
    ctx.fillStyle='#25112950';ctx.globalAlpha=shot.cat.alpha;
    ctx.beginPath();ctx.ellipse(shot.cat.x,Math.min(h*.95,geom.floor),dw*.37,Math.max(3,dh*.045),0,0,Math.PI*2);ctx.fill();
    ctx.translate(shot.cat.x,shot.cat.y);ctx.scale(shot.cat.dir,1);
    ctx.drawImage(atlas,x*fx,y*fy,sw*fx,sh*fy,-dw/2,-dh,dw,dh);ctx.restore();
    scene.paintWing(ctx,shot.wing,Math.max(12,Math.min(w*.034,h*.067,38))*CHEF_ANTIC_DRAW_SCALE,shot.spark);
    if(time.done){finishChefAntic('butterfly');return}
    chefAnticRaf=requestAnimationFrame(tick);
  };
  chefAnticRaf=requestAnimationFrame(tick);
}
function chefPropSceneReady(){return !!(window.ChefPropScenes&&chefAnticAtlasReady)}
const chefPropSpriteCache=new Map();
function chefPropSprite(key,frame){
  if(chefPropSpriteCache.has(key))return chefPropSpriteCache.get(key);
  const buffer=document.createElement('canvas'),fx=chefAnticAtlas.naturalWidth/CHEF_ANTIC_ATLAS_SOURCE.width,fy=chefAnticAtlas.naturalHeight/CHEF_ANTIC_ATLAS_SOURCE.height;
  buffer.width=Math.round(frame.w*fx);buffer.height=Math.round(frame.h*fy);
  const ctx=buffer.getContext('2d');if(!ctx)return null;
  const w=buffer.width,h=buffer.height;
  ctx.drawImage(chefAnticAtlas,frame.x*fx,frame.y*fy,frame.w*fx,frame.h*fy,0,0,w,h);
  // Several older packed poses meet the atlas edge. Blend those edges into the room.
  const sides=ctx.createLinearGradient(0,0,w,0);
  for(const [offset,color] of [[0,'transparent'],[.075,'#000'],[.925,'#000'],[1,'transparent']])sides.addColorStop(offset,color);
  ctx.globalCompositeOperation='destination-in';ctx.fillStyle=sides;ctx.fillRect(0,0,w,h);
  chefPropSpriteCache.set(key,buffer);
  return buffer;
}
function playChefPropScene(id){
  const scene=window.ChefPropScenes,canvas=$('chefAnticCanvas'),ctx=canvas?.getContext('2d');
  if(!scene||!canvas||!ctx){finishChefAntic(id,true);return}
  const reduced=!!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const clock=scene.clock(id,reduced);
  document.querySelector('.game').classList.add('chef-prop-scene');
  let phase='';
  const tick=now=>{
    if(!chefAnticRunning)return;
    const paused=gameIsPaused(),time=clock(now,paused);
    if(paused){chefAnticRaf=requestAnimationFrame(tick);return}
    const rect=canvas.getBoundingClientRect(),cat=$('cat').getBoundingClientRect(),dpr=Math.min(2,window.devicePixelRatio||1);
    const w=rect.width,h=rect.height;
    if(w<2||h<2){chefAnticRaf=requestAnimationFrame(tick);return}
    const cw=Math.round(w*dpr),ch=Math.round(h*dpr);
    if(canvas.width!==cw||canvas.height!==ch){canvas.width=cw;canvas.height=ch}
    ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
    const shot=scene.sample(id,time.elapsed,reduced),frame=chefAnticAtlasFrames[shot.key];
    if(!frame){finishChefAntic(id,true);return}
    canvas.dataset.propPhase=shot.phase;
    if(phase!==shot.phase){
      phase=shot.phase;
      if(!reduced&&phase==='catch-tail')playSound('cat-soft',.52);
      if(!reduced&&id==='yarn'&&phase==='pounce')playSound('toy-yarn',.60);
      if(!reduced&&phase==='break')playSound('error',.34);
      if(!reduced&&phase==='scratch')playSound('toy-yarn',.38);
    }
    const scale=(id==='tail'?Math.min(w*.64/310,h*.96/480,Math.max(h*.85,cat.height*1.23)/480):id==='yarn'?Math.min(w*.55/355,h*.77/480,Math.max(h*.65,cat.height*1.04)/480):Math.min(w*.49/481,h*.77/480,Math.max(h*.58,cat.height*.94)/480))*CHEF_ANTIC_DRAW_SCALE;
    const dw=frame.w*scale, dh=frame.h*scale,unit=480*scale;
    const x=Math.min(w*.67,Math.max(w*.36,cat.left+cat.width/2-rect.left));
    const floor=Math.min(h*.89,Math.max(h*.58,cat.bottom-rect.top));
    const sprite=chefPropSprite(shot.key,frame);
    if(!sprite){finishChefAntic(id,true);return}
    ctx.save();ctx.globalAlpha=shot.alpha;
    ctx.translate(x+shot.dx*unit,floor+shot.dy*unit);ctx.rotate(shot.rotation);
    ctx.scale(shot.flip?-1:1,1);
    ctx.drawImage(sprite,-(shot.flip?1-shot.pivot:shot.pivot)*dw,-shot.base*dh,dw,dh);
    ctx.restore();
    scene.effects(ctx,shot.burst,x+(id==='vase'?.51:.02)*unit,floor,unit);
    if(time.done){finishChefAntic(id);return}
    chefAnticRaf=requestAnimationFrame(tick);
  };
  chefAnticRaf=requestAnimationFrame(tick);
}
// Tail V05 owns its portrait through the same active clock; no generic thought timeout or second popup.
function showChefTailV05Portrait(){
  beginChefPortraitChange(true);
  const thought=$('catThought');
  // Tail is preloaded just like the authored scenes. Paint before showing: do not swap a shared img.src.
  paintChefStillPortrait(chefTailV05Assets.portrait,{staticReaction:true});
  const text=L(...chefAntics.tail.closing);
  $('catThoughtText').textContent=text;$('catThoughtText').hidden=false;
  $('phrase').textContent=text;
  thought.className=`cat-thought tail-v05-portrait ${chooseThoughtSide()} show`;
  document.querySelector('.game')?.classList.add('chef-tail-v05-portrait-active');
}
// All portrait owners invalidate the previous request, its pixels and pending callbacks before taking the overlay.
function beginChefPortraitChange(clearQueued=true){
  clearTimeout(thoughtTimer);
  if(clearQueued){
    clearTimeout(delayedThoughtTimer);clearTimeout(thoughtBatchTimer);thoughtBatch={count:0,refused:false};
  }
  if(chefPortraitRaf)cancelAnimationFrame(chefPortraitRaf);
  chefPortraitRaf=0;
  const thought=$('catThought'),img=$('catThoughtImage'),canvas=$('catReactionPortrait');
  const epoch=String((Number(thought.dataset.portraitEpoch)||0)+1);
  thought.dataset.portraitEpoch=epoch;thought.classList.remove('show');
  img.hidden=true;
  if(canvas){canvas.hidden=true;canvas.setAttribute?.('aria-hidden','true');canvas.getContext?.('2d')?.clearRect(0,0,canvas.width,canvas.height)}
  return epoch;
}
function paintChefStillPortrait(portrait,{staticReaction=false,cropPadding=false}={}){
  const canvas=$('catReactionPortrait'),ctx=canvas?.getContext('2d');
  if(!ctx||!portrait?.naturalWidth||!portrait?.naturalHeight)return false;
  canvas.width=portrait.naturalWidth;
  canvas.height=cropPadding&&portrait.naturalWidth===330&&portrait.naturalHeight===640?330:portrait.naturalHeight;
  if(staticReaction)canvas.style.setProperty('filter','none');else canvas.style.removeProperty('filter');
  ctx.clearRect(0,0,canvas.width,canvas.height);ctx.drawImage(portrait,0,0);
  canvas.hidden=false;return true;
}
function hideChefTailV05Portrait(){
  document.querySelector('.game')?.classList.remove('chef-tail-v05-portrait-active');
  const thought=$('catThought');
  if(!thought?.classList.contains('tail-v05-portrait'))return;
  beginChefPortraitChange(true);thought.classList.remove('tail-v05-portrait');
  thought.style.removeProperty('--tail-v05-opacity');thought.style.removeProperty('--tail-v05-scale');
}
// Authored 24fps cue sheet: each cue is tied to its approved art frame, never a wall-clock timeout.
const chefSceneCueSheet={
  tail:[[42,'spin0','toy-slipper',.36],[106,'spin0L','toy-slipper',.36],[166,'spin1','toy-slipper',.38],[197,'catch3','feed',.32],[217,'catch5','cat-happy',.55]],
  yarn:[[54,'reach2','toy-yarn',.54],[99,'struggle0','toy-yarn',.50],[148,'whirl1','toy-slipper',.35],[212,'whirl1','toy-slipper',.38],[230,'struggle5','cat-soft',.57]],
  vase:[[49,'tap1','vase-tap',.68],[109,'push','vase-tap',.69],[138,'break1','vase-break',.82],[181,'innocent','cat-soft',.48]],
  chair:[[14,'scratch0_0','chair-scratch',.64],[49,'scratch1_4','chair-scratch',.62],[82,'scratch2_3','chair-scratch',.68],[106,'puff0','chair-rip',.82],[184,'groom4','cat-soft',.46]],
  butterfly:[[36,'flight18','toy-feather',.33],[108,'catch','cat-soft',.48],[161,'nibble','feed',.35],[203,'smug','cat-happy',.53]],
  slippers:[[6,'open0','cat-soft',.48],[224,'settle3','cat-happy',.50]],
  'sad-bowl':[[51,'sigh3','cat-soft',.34],[199,'hope5','cat-happy',.32]],
  overfeed:[[30,'happy2','feed',.43],[72,'happy4','feed',.44],[119,'urgent1','feed',.46],[171,'frantic2','feed',.50],[194,'frantic5','cat-soft',.43]]
};
let chefSceneCuePlayer=null;
function stopChefSceneCue(){
  if(!chefSceneCuePlayer)return;
  chefSceneCuePlayer.pause();chefSceneCuePlayer.currentTime=0;activeSounds.delete(chefSceneCuePlayer);chefSceneCuePlayer=null;
}
function createChefSceneCuePlayer(id,timeline,reduced){
  const cues=reduced?[]:(chefSceneCueSheet[id]||[]).filter(([tick,frame])=>timeline.sample(tick*1000/24,false).key===frame);
  let index=0;
  return tick=>{
    if(!state.sfx)stopChefSceneCue();
    let cue=null;
    while(index<cues.length&&cues[index][0]<=tick)cue=cues[index++];
    if(!cue||tick-cue[0]>4||!state.sfx||gameIsPaused())return;
    const [,frame,name,volume]=cue;
    // Do not play late audio while decoding; a missed effect is safer than an out-of-sync one.
    if(!(soundBank[name]?.readyState>=2))return;
    stopChefSceneCue();chefSceneCuePlayer=playSound(name,volume,800)||null;
  };
}
function playChefTailV05({manualReview=false}={}){
  const assets=chefTailV05Assets,canvas=$('chefAnticCanvas'),ctx=canvas?.getContext('2d');
  if(!assets||!canvas||!ctx){finishChefAntic('tail',true);return}
  // Explicit preview is a visual inspection of the full animation, even with reduced-motion OS preference.
  // Ordinary automatic events still respect the preference (including during an open review session).
  const reduced=!(visualReview&&manualReview)&&!!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const clock=chefTailV05.clock(reduced),cue=createChefSceneCuePlayer('tail',assets.timeline,reduced);
  document.querySelector('.game').classList.add('chef-tail-v05');
  let portraitShown=false;
  const tick=now=>{
    if(!chefAnticRunning)return;
    const paused=gameIsPaused(),time=clock(now,paused);
    if(paused){stopChefSceneCue();chefAnticRaf=requestAnimationFrame(tick);return}
    const rect=canvas.getBoundingClientRect(),cat=$('cat').getBoundingClientRect(),dpr=Math.min(2,window.devicePixelRatio||1);
    const w=rect.width,h=rect.height;
    if(w<2||h<2){stopChefSceneCue();chefAnticRaf=requestAnimationFrame(tick);return}
    const cw=Math.round(w*dpr),ch=Math.round(h*dpr);
    if(canvas.width!==cw||canvas.height!==ch){canvas.width=cw;canvas.height=ch}
    ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
    ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
    const shot=assets.timeline.sample(time.elapsed,reduced),frame=shot.frame;
    const scale=Math.min(w*.64/frame.w,h*.96/frame.h,Math.max(h*.85,cat.height*1.23)/frame.h)*CHEF_ANTIC_DRAW_SCALE;
    const dw=frame.w*scale,dh=frame.h*scale;
    const x=Math.min(w*.67,Math.max(w*.36,cat.left+cat.width/2-rect.left));
    const floor=Math.min(h*.89,Math.max(h*.58,cat.bottom-rect.top));
    const corrected=assets.cleanCels?.[shot.key];
    ctx.drawImage(corrected||assets.atlas,corrected?0:frame.x,corrected?0:frame.y,frame.w,frame.h,x-assets.timeline.anchor.x*dw,floor-assets.timeline.anchor.y*dh,dw,dh);
    canvas.dataset.tailFrame=shot.key;cue(shot.tick);
    if(shot.portrait){
      if(!portraitShown){showChefTailV05Portrait();portraitShown=true}
      // Scale only the portrait UI, not the approved cels, and pause it with the scene.
      const p=shot.portraitProgress,thought=$('catThought');
      // Brief 100ms fades leave the final caption fully opaque for just over two seconds.
      const fade=100/chefTailV05.portraitDuration;
      const opacity=reduced?1:Math.min(1,p/fade,(1-p)/fade);
      const zoom=reduced?1:.86+.14*Math.min(1,p/.16);
      thought.style.setProperty('--tail-v05-opacity',String(opacity));
      thought.style.setProperty('--tail-v05-scale',String(zoom));
    }
    if(time.done){finishChefAntic('tail');return}
    chefAnticRaf=requestAnimationFrame(tick);
  };
  chefAnticRaf=requestAnimationFrame(tick);
}
// Authored props own their overlay and active-time clock. No generic completion portrait.
function showChefAuthoredPortrait(assets,{opening=false}={}){
  beginChefPortraitChange(true);
  const thought=$('catThought');
  // The loader has already verified the portrait. Never show a stale img as a fallback.
  paintChefStillPortrait(opening?assets.openingPortrait:assets.portrait,{cropPadding:true});
  const text=L(...(opening?assets.timeline.openingPortrait.text:assets.timeline.portrait.text));
  $('catThoughtText').textContent=text;$('catThoughtText').hidden=false;$('phrase').textContent=text;
  thought.className=`cat-thought chef-authored-portrait ${chooseThoughtSide()} show`+(opening?' chef-slippers-opening-portrait':'');
  document.querySelector('.game')?.classList.add('chef-authored-portrait-active');
}
function hideChefAuthoredPortrait(){
  document.querySelector('.game')?.classList.remove('chef-authored-portrait-active');
  const thought=$('catThought');if(!thought?.classList.contains('chef-authored-portrait'))return;
  beginChefPortraitChange(true);thought.classList.remove('chef-authored-portrait','chef-slippers-opening-portrait');thought.style.removeProperty('--chef-authored-opacity');thought.style.removeProperty('--chef-authored-scale');
}
function stopChefFurPurr(){
  if(!chefFurPurr)return;
  chefFurPurr.pause();chefFurPurr.currentTime=0;activeSounds.delete(chefFurPurr);chefFurPurr=null;
}
function chefFurTravel(w,dw,elapsed,duration){
  const smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)};
  const mix=(a,b,t)=>a+(b-a)*smooth(t);
  const amplitude=Math.max(0,Math.min(w*.15,(w-dw)*.45));
  const dx=elapsed<4300?mix(0,-1,elapsed/4300):
    elapsed<5400?mix(-1,-.9,(elapsed-4300)/1100):
    elapsed<8700?mix(-.9,1,(elapsed-5400)/3300):
    mix(1,0,(elapsed-8700)/Math.max(500,duration-8700));
  return w*.5+amplitude*dx;
}
function drawChefFurStrands(ctx,w,h,elapsed,duration){
  const first=duration*.19,spread=duration*.50;
  if(elapsed<first)return;
  const hairs=[[.27,.68,-.06],[.32,.76,.08],[.38,.59,-.09],[.61,.71,.07],[.67,.82,-.05],[.72,.60,.08],[.49,.79,.06]];
  const unit=Math.min(w,h),count=Math.min(hairs.length,1+Math.floor((elapsed-first)/spread*hairs.length));
  ctx.save();ctx.lineCap='round';
  for(let i=0;i<count;i++){
    const [x,y,bend]=hairs[i],p=x*w,q=y*h,dx=bend*unit,dy=(i%2?.035:-.045)*unit;
    ctx.beginPath();ctx.moveTo(p,q);ctx.quadraticCurveTo(p+dx*.6,q+dy*1.4,p+dx,q+dy);
    ctx.strokeStyle=i%3?'#a24e27':'#e8974d';ctx.lineWidth=Math.max(1.2,unit*.0031);
    ctx.globalAlpha=.72*Math.min(1,(elapsed-first-i*spread/hairs.length)/160);ctx.stroke();
  }
  ctx.restore();
}
function playChefAuthoredScene(id,assets,{manualReview=false}={}){
  const canvas=$('chefAnticCanvas'),ctx=canvas?.getContext('2d');
  if(!assets||!canvas||!ctx){finishChefAntic(id,true,assets);return}
  const reduced=!(visualReview&&manualReview)&&!!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const clock=chefAuthored.clock(assets.timeline,reduced),fur=id==='fur-rub',slippers=id==='slippers',sad=id==='sad-bowl',cue=createChefSceneCuePlayer(id,assets.timeline,reduced);
  if(fur){stopChefFurPurr();chefFurPurr=playSound('cat-purr-15',.72,assets.timeline.duration)||null;}
  document.querySelector('.game').classList.add('chef-authored-scene');canvas.dataset.authoredScene=id;
  if(sad){document.querySelector('.game').classList.add('chef-sad-bowl-active');$('bowl').src=bowlImages[0];}
  if(id==='overfeed'){document.querySelector('.game').classList.add('chef-overfeed-active');render(true);}
  let portraitShown=false,openingShown=false;
  const tick=now=>{
    if(!chefAnticRunning)return;
    const rect=canvas.getBoundingClientRect(),cat=$('cat').getBoundingClientRect(),w=rect.width,h=rect.height;
    const paused=gameIsPaused()||w<2||h<2,time=clock(now,paused);
    if(paused){if(fur)stopChefFurPurr();stopChefSceneCue();chefAnticRaf=requestAnimationFrame(tick);return}
    const dpr=Math.min(2,window.devicePixelRatio||1),cw=Math.round(w*dpr),ch=Math.round(h*dpr);
    if(canvas.width!==cw||canvas.height!==ch){canvas.width=cw;canvas.height=ch}
    ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
    const shot=assets.timeline.sample(time.elapsed,reduced),frame=shot.frame;
    const scale=fur?Math.min(w*.91/frame.w,h*1.03/frame.h)*CHEF_FUR_DRAW_SCALE:Math.min(w*.70/frame.w,h*.96/frame.h,Math.max(h*.85,cat.height*1.23)/frame.h)*(id==='overfeed'?CHEF_OVERFEED_DRAW_SCALE:CHEF_ANTIC_DRAW_SCALE)*(slippers?.90:sad?.88:1),dw=frame.w*scale,dh=frame.h*scale;
    // In the review build keep the large cat in the visible area beside the open test menu.
    const testPanel=fur&&visualReview?$('testPanel'):null;
    const menuLeft=testPanel&&!testPanel.hidden&&!testPanel.classList.contains('compact')?Math.max(0,Math.min(w*.26,testPanel.getBoundingClientRect().right-rect.left+6||0)):0;
    const x=fur?menuLeft+chefFurTravel(w-menuLeft,dw,time.elapsed,assets.timeline.duration):Math.min(w*.67,Math.max(w*.36,cat.left+cat.width/2-rect.left)),floor=fur?h*.98:Math.min(h*.89,Math.max(h*.58,cat.bottom-rect.top));
    if(slippers){
      const motion=chefAuthored.slippersTravel(shot.tick,w,dw,x,reduced);
      document.querySelector('.game').classList.toggle('chef-slippers-away',!motion.opening);
      canvas.dataset.slippersPhase=motion.phase;
      if(motion.visible){
        ctx.save();ctx.translate(motion.x,floor);if(motion.flip)ctx.scale(-1,1);
        ctx.drawImage(assets.atlas,frame.x,frame.y,frame.w,frame.h,-assets.timeline.anchor.x*dw,-assets.timeline.anchor.y*dh,dw,dh);ctx.restore();
      }
    }else ctx.drawImage(assets.atlas,frame.x,frame.y,frame.w,frame.h,x-assets.timeline.anchor.x*dw,floor-assets.timeline.anchor.y*dh,dw,dh);
    canvas.dataset.authoredFrame=shot.key;cue(shot.tick);
    if(fur)drawChefFurStrands(ctx,w,h,time.elapsed,assets.timeline.duration);
    if(shot.openingPortrait&&assets.openingPortrait){
      if(!openingShown){showChefAuthoredPortrait(assets,{opening:true});openingShown=true;}
      const p=shot.openingProgress,thought=$('catThought'),fade=100/assets.timeline.openingPortrait.durationMs;
      thought.style.setProperty('--chef-authored-opacity',String(Math.min(1,p/fade,(1-p)/fade)));
      thought.style.setProperty('--chef-authored-scale',String(.82+.18*Math.min(1,p/.12)));
    }else if(openingShown){hideChefAuthoredPortrait();openingShown=false;}
    if(shot.portrait){
      if(!portraitShown){showChefAuthoredPortrait(assets);portraitShown=true}
      const p=shot.portraitProgress,thought=$('catThought'),fade=100/assets.timeline.portrait.durationMs;
      thought.style.setProperty('--chef-authored-opacity',String(reduced?1:Math.min(1,p/fade,(1-p)/fade)));
      thought.style.setProperty('--chef-authored-scale',String(reduced?1:.86+.14*Math.min(1,p/.16)));
    }
    if(time.done){finishChefAntic(id,false,assets);return}
    chefAnticRaf=requestAnimationFrame(tick);
  };
  chefAnticRaf=requestAnimationFrame(tick);
}
// The quiet care sounds share the scene's single-player cleanup. They do not duck the music.
function startChefCareCue(name,volume){
  if(!state.sfx||gameIsPaused()||!(soundBank[name]?.readyState>=2))return;
  const source=soundBank[name];
  if(source.url&&[...activeSounds].some(player=>player.url===source.url))return;
  stopChefSceneCue();chefSceneCuePlayer=playSound(name,volume,0)||null;
}
function playChefAnticFrames(id,antic,index=0){
  if(!chefAnticRunning||index>=antic.frames.length)return;
  cancelAnimationFrame(chefAnticRaf);chefAnticRaf=0;
  clearTimeout(chefAnticFrameTimer);
  const [frameKey,duration,sound,opts={}]=antic.frames[index];
  const previousFrame=index>0?antic.frames[index-1]:null;
  const previousFrameKey=previousFrame?previousFrame[0]:null;
  const previousOpts=previousFrame?.[3]||{};
  if(sound)playSound(sound,.7);
  const started=performance.now(),sleep=id==='sleep',groom=id==='groom',lick=groom&&frameKey==='groom_lick_leg';
  let careCueAttempted=false;
  const tick=now=>{
    if(!chefAnticRunning)return;
    const progress=Math.min(1,(now-started)/Math.max(1,duration));
    const blend=previousFrameKey?Math.min(1,progress/.24):1;
    if(!drawChefAnticFrame(frameKey,{id,index,progress,previousFrameKey,previousOpts,opts,blend})){finishChefAntic(id);return}
    if(sleep||groom){
      if(gameIsPaused()||!state.sfx)stopChefSceneCue();
      if(!careCueAttempted&&sleep&&index===0){
        careCueAttempted=true;
        if(progress<.24)startChefCareCue('cat-purr-15',.22);
      }else if(!careCueAttempted&&lick&&blend>=1){
        careCueAttempted=true;
        if(progress<=.50)startChefCareCue('feed',.15);
      }
      // Never let chewing bleed into the inter-frame gap or a look-away pose.
      if(groom&&(!lick||progress>=1))stopChefSceneCue();
    }
    if(progress<1)chefAnticRaf=requestAnimationFrame(tick);
    else chefAnticFrameTimer=setTimeout(()=>index+1<antic.frames.length?playChefAnticFrames(id,antic,index+1):finishChefAntic(id),45);
  };
  chefAnticRaf=requestAnimationFrame(tick)
}
function finishChefAntic(id,cancelled=false,authored=null){
  const antic=chefAntics[id];
  if(!chefAnticRunning||!antic)return;
  clearTimeout(chefAnticFrameTimer);
  chefAnticRunning=false;
  stopChefSceneCue();
  if(id==='fur-rub')stopChefFurPurr();
  $('cat').classList.remove('chef-antic-rub');
  hideChefAnticSequence();
  $('feed').disabled=false;
  EventDirector.end('chef-antic');
  if(id==='sleep'){state.care.rest=Math.min(100,state.care.rest+30);state.care.mood=Math.min(100,state.care.mood+2)}
  if(id==='groom')state.care.mood=Math.min(100,state.care.mood+4);
  if(id==='sleep'||id==='groom'){save();render(true)}
  $('phrase').textContent=L('Шеф закончил. Можно снова обслуживать.','Chef is finished. Service may resume.');
  if(id==='butterfly'&&!cancelled&&!authored){
    $('phrase').textContent=L('Записано: успешно отпустил бабочку.','Official record: successfully released a butterfly.');
    showCatThought(antic.reaction,L(...antic.thought));
  }
  if(antic.type==='prop-scene'&&!cancelled&&!authored){
    $('phrase').textContent=L(...antic.closing);
    showCatThought(antic.reaction,L(...antic.thought));
  }
  if(antic.type==='tail-v05'&&!cancelled)$('phrase').textContent=L(...antic.closing);
  if(authored&&!cancelled)$('phrase').textContent=L(...(authored.timeline.portrait?.text||antic.closing));
  if(id==='sad-bowl'||id==='overfeed')render(true);
  if(completeCareSceneWish(id,cancelled))renderChefWish();
  if(visualReview&&$('reviewSceneStatus'))$('reviewSceneStatus').textContent=L('Можно выбрать следующую сценку','Choose the next scene');
  trackEvent(cancelled?'chef_antic_cancelled':'chef_antic_completed',{antic:id});
  scheduleRoomEvent();
  scheduleChefAntic();
}
function chefAuthoredReviewStatus(id,manualReview){
  if(!(visualReview&&manualReview)||!['yarn','vase','overfeed','fur-rub','chair','butterfly','slippers','sad-bowl'].includes(id)||chefAuthoredAssets[id])return '';
  return chefAuthoredLoadState[id]==='loading'?L('Новая анимация загружается… Нажми ещё раз после загрузки.','The new animation is loading… Try again once it is ready.'):
    L('Не удалось загрузить новую анимацию. Обнови страницу и попробуй снова.','The new animation could not load. Reload the page and try again.');
}
function refreshChefAuthoredReviewStatus(id){
  if(chefAuthoredWaitingId!==id||chefAnticRunning)return;
  const message=chefAuthoredAssets[id]?L('Новая анимация готова. Нажми ещё раз.','The new animation is ready. Click again.'):chefAuthoredReviewStatus(id,true);
  $('phrase').textContent=message;if($('reviewSceneStatus'))$('reviewSceneStatus').textContent=message;
  chefAuthoredWaitingId=null;
}
function runChefAntic(id='fur-rub',{manualReview=false}={}){
  const antic=chefAntics[id];
  if(!antic||chefAnticRunning||antic.reviewOnly&&!(visualReview&&manualReview))return false;
  const authored=chefAuthoredAssets[id]||null;
  const reviewWait=chefAuthoredReviewStatus(id,manualReview);
  if(reviewWait){
    chefAuthoredWaitingId=chefAuthoredLoadState[id]==='loading'?id:null;
    $('phrase').textContent=reviewWait;return false;
  }
  if(id==='overfeed'&&!(visualReview&&manualReview)&&!(state.counts?.grandma>0))return false;
  if(antic.type==='authored-scene'&&!authored)return false;
  if(!EventDirector.canStartMajor('chef-antic',{manualReview}))return false;
  if(antic.type==='butterfly'&&!authored&&!chefButterflyReady()){
    if(testMode)$('phrase').textContent=L('Спрайты погони ещё загружаются.','Chase sprites are still loading.');
    return false;
  }
  if((antic.frames||antic.type==='prop-scene'&&!authored)&&!chefAnticAtlasReady){
    $('phrase').textContent=chefAnticAtlasFailed?L('Ассеты выходок не загрузились.','Antic assets failed to load.'):L('Выходка ещё загружается…','The antic is still loading…');
    return false
  }
  if(antic.type==='prop-scene'&&!authored&&!chefPropSceneReady())return false;
  if(antic.reviewOnly&&!authored){$('phrase').textContent=L('Сценка пока недоступна.','The scene is not ready yet.');return false}
  if(antic.type==='tail-v05'&&!chefTailV05Assets){
    $('phrase').textContent=chefTailV05Failed?L('Ассеты выходки не загрузились.','Antic assets failed to load.'):L('Выходка ещё загружается…','The antic is still loading…');
    return false;
  }
  const duration=authored?authored.timeline.duration:chefAnticDuration(antic);
  if(!EventDirector.begin('chef-antic',duration+1200))return false;
  chefAuthoredWaitingId=null;
  chefAnticRunning=true;lastChefAnticId=id;
  cancelRoomEvent();
  $('feed').disabled=true;
  const phrase=L(...antic.phrase),thought=authored||antic.type==='tail-v05'?'':L(...antic.thought);
  $('phrase').textContent=phrase;
  beginChefPortraitChange(true);
  if(!(authored||antic.type==='butterfly'||antic.type==='prop-scene'||antic.type==='tail-v05'))showCatThought(antic.reaction,thought);
  trackEvent('chef_antic_started',{antic:id});
  if(authored){
    showChefAnticSequence();playChefAuthoredScene(id,authored,{manualReview});
  }else if(antic.type==='butterfly'){
    showChefAnticSequence();playChefButterfly();
  }else if(antic.type==='prop-scene'){
    showChefAnticSequence();playChefPropScene(id);
  }else if(antic.type==='tail-v05'){
    showChefAnticSequence();playChefTailV05({manualReview});
  }else if(antic.type==='css'){
    $('cat').classList.add('chef-antic-rub');
    playSound('cat-soft',.72);
    clearTimeout(chefAnticFrameTimer);
    chefAnticFrameTimer=setTimeout(()=>finishChefAntic(id),duration);
  }else{
    showChefAnticSequence();
    playChefAnticFrames(id,antic,0);
  }
  return true
}
function availableChefAntics(){
  const level=currentLevel()+1;
  return Object.keys(chefAntics).filter(id=>{
    const antic=chefAntics[id];
    return antic.enabled!==false&&!antic.reviewOnly&&!antic.eventOnly&&level>=(antic.minLevel||1)&&(id!=='overfeed'||state.counts?.grandma>0)&&(antic.type!=='authored-scene'||!!chefAuthoredAssets[id])&&(!antic.frames||chefAnticAtlasReady)&&(antic.type!=='butterfly'||!!chefAuthoredAssets[id]||chefButterflyReady())&&(antic.type!=='prop-scene'||!!chefAuthoredAssets[id]||chefPropSceneReady())&&(antic.type!=='tail-v05'||!!chefTailV05Assets)
  })
}
function pickChefAntic(){
  const available=availableChefAntics();
  if(!available.length)return'fur-rub';
  if(state.care.rest<35&&available.includes('sleep'))return 'sleep';
  const alternatives=available.filter(id=>id!==lastChefAnticId);
  const pool=alternatives.length?alternatives:available;
  return pool[Math.floor(Math.random()*pool.length)]
}
function scheduleChefAntic(first=false,retry=false){
  clearTimeout(chefAnticTimer);
  const delay=retry?30000+Math.random()*30000:first?5*60*1000:(7+Math.random()*3)*60*1000;
  chefAnticTimer=setTimeout(()=>{
    const id=pickChefAntic();
    if(!runChefAntic(id)&&id!=='fur-rub')runChefAntic('fur-rub');
    if(!chefAnticRunning)scheduleChefAntic(false,true)
  },delay)
}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden'){trackEvent('game_hidden',{level:currentLevel()+1,total:Math.floor(state.total)});stopGameplay();stopAllSounds()}else{startGameplay();ensureMusic()}});
const interactionGuardStyle=document.createElement('style');
interactionGuardStyle.textContent='html,body,.game,.game *{-webkit-user-select:none!important;user-select:none!important;-webkit-touch-callout:none!important}img{-webkit-user-drag:none!important}';
document.head.append(interactionGuardStyle);
['contextmenu','selectstart','dragstart'].forEach(type=>document.addEventListener(type,e=>e.preventDefault(),{capture:true}));
addEventListener('blur',()=>{windowBlurred=true;stopGameplay();stopAllSounds()});
addEventListener('focus',()=>{windowBlurred=false;startGameplay();ensureMusic()});
const layoutItems=[...document.querySelectorAll('.layout-item')];
const layoutStage=document.querySelector('.helper-stage');
function layoutProfile(){return'landscape'}
let activeRoomStage=0;
const layoutKey=()=>`absurd8-layout-v9-landscape-room-${activeRoomStage+1}`;
const defaultLayouts={
  landscape:{certificateDecor:{z:-5,hidden:false,left:23.18,top:0,width:9.99},grandmaHelper:{z:0,hidden:false,left:21.87,top:33.12,width:10.09},mouseDecor:{z:0,hidden:false,left:1.44,top:0,width:4.91},boxDecor:{z:-5,hidden:false,left:56.04,top:35.62,width:13.65},chefHelper:{z:0,hidden:false,left:79.69,top:25.8,width:22.31},deliveryHelper:{z:2,hidden:false,left:0,top:50.57,width:18.19},laserDecor:{z:4,hidden:false,left:22.56,top:75,width:2.2},cat:{z:0,hidden:false,dx:-1.05,dy:10.57,scale:.8},bowl:{z:0,hidden:false,dx:-.38,dy:2.14,scale:1.4},foodProp1:{z:0,hidden:false,left:23.48,top:87.11,width:5},foodProp2:{z:0,hidden:false,left:21.74,top:70.8,width:5},foodProp3:{z:5,hidden:false,left:70.38,top:85.72,width:6},foodProp4:{z:-1,hidden:false,left:76.76,top:82.89,width:14},foodProp5:{z:0,hidden:false,left:25.96,top:66.71,width:15.99},foodProp6:{z:0,hidden:false,left:65.38,top:67.26,width:13.99},foodProp7:{z:1,hidden:false,left:17.44,top:65.75,width:7},foodProp8:{z:1,hidden:false,left:28.7,top:85.39,width:9.99},foodProp9:{z:19,hidden:false,left:56.19,top:80.52,width:11},foodPileDecor:{z:-5,hidden:false,left:28.14,top:39.1,width:14.97},roomEvent:{z:0,hidden:false,dx:-14.43,dy:-25.29,scale:1},phrase:{z:-1,hidden:false,dx:0,dy:0,scale:1}}
};
let selectedLayoutItem=null;
const roomLayoutOverrides={
  0:{grandmaHelper:{z:0,hidden:false,left:11.6,top:34.95,width:10.09},boxDecor:{z:-5,hidden:false,left:62.5,top:60.58,width:13.65}},
  1:{grandmaHelper:{z:0,hidden:false,left:24.65,top:28.19,width:10.09},boxDecor:{z:-5,hidden:false,left:56.04,top:35.62,width:13.65}},
  2:{grandmaHelper:{z:0,hidden:false,left:15.89,top:28.62,width:10.09},boxDecor:{z:-5,hidden:false,left:56.04,top:35.62,width:13.65}},
  3:{grandmaHelper:{z:0,hidden:false,left:21.87,top:33.12,width:10.09},boxDecor:{z:-5,hidden:false,left:56.04,top:35.62,width:13.65}}
};
function masterLayout(){const profile=layoutProfile();return {...defaultLayouts[profile],...(roomLayoutOverrides[activeRoomStage]||{})}}
function layoutOverridesEnabled(){return layoutEditorMode||document.querySelector('.game')?.classList.contains('layout-mode')}
const stagedLayoutItemIds=new Set(['grandmaHelper','mouseDecor','deliveryHelper']);
const helperLayoutRoomDefaults={
  0:{
    grandmaHelper:{z:0,hidden:false,left:7.73,top:30.18,width:16.11},
    mouseDecor:{z:0,hidden:false,left:56.96,top:42.64,width:3.03},
    deliveryHelper:{z:2,hidden:false,left:1.29,top:77.93,width:15.46}
  },
  1:{
    grandmaHelper:{z:1,hidden:false,left:23.32,top:31.23,width:12.11},
    mouseDecor:{z:0,hidden:false,left:70.88,top:64.56,width:3.03},
    deliveryHelper:{z:4,hidden:false,left:0,top:48.2,width:21.46}
  },
  2:{
    grandmaHelper:{z:0,hidden:false,left:13.4,top:30.33,width:14.11},
    mouseDecor:{z:-2,hidden:false,left:53.87,top:33.63,width:3.03},
    deliveryHelper:{z:2,hidden:false,left:4.64,top:69.07,width:11.47}
  },
  3:{
    grandmaHelper:{z:0,hidden:false,left:20.04,top:32.88,width:14.11},
    mouseDecor:{z:-5,hidden:false,left:40.91,top:41.29,width:3.03},
    deliveryHelper:{z:2,hidden:false,left:1.42,top:77.63,width:13.47}
  },
  4:{
    grandmaHelper:{z:0,hidden:false,left:11.6,top:34.08,width:16.11},
    mouseDecor:{z:-3,hidden:false,left:54.25,top:20.12,width:7.02},
    deliveryHelper:{z:2,hidden:false,left:4.45,top:68.92,width:9.47}
  }
};
const helperLayoutKey=()=>`absurd8-helper-layout-v18-landscape-room-${activeRoomStage+1}`;
function helperLayoutDefaults(){return helperLayoutRoomDefaults[activeRoomStage]||helperLayoutRoomDefaults[0]}
function helperLayoutOverridesEnabled(){return testMode||layoutOverridesEnabled()}
function readHelperLayout(){const defaults=helperLayoutDefaults();if(!helperLayoutOverridesEnabled())return {...defaults};try{return {...defaults,...JSON.parse(localStorage.getItem(helperLayoutKey())||'{}')}}catch(e){return {...defaults}}}
const helperStageRoomLayouts={
  0:{
    grandmaHelper:{
      5:{z:0,hidden:false,left:9.92,top:29.73,width:34.09}
    }
  },
  1:{
    grandmaHelper:{
      5:{z:0,hidden:false,left:13.47,top:26.73,width:34.09}
    }
  },
  2:{
    grandmaHelper:{
      5:{z:-4,hidden:false,left:15.34,top:29.58,width:32.09}
    }
  },
  3:{
    grandmaHelper:{
      5:{z:0,hidden:false,left:14.37,top:30.48,width:32.09}
    }
  }
};
const helperStageLayoutKey=()=>`absurd8-helper-stage-layout-v19-landscape-room-${activeRoomStage+1}`;
function readHelperStageLayouts(){
  const defaults=helperStageRoomLayouts[activeRoomStage]||{};
  if(!helperLayoutOverridesEnabled())return Object.fromEntries(Object.entries(defaults).map(([id,stages])=>[id,{...stages}]));
  try{
    const saved=JSON.parse(localStorage.getItem(helperStageLayoutKey())||'{}');
    const merged={};
    for(const [itemId,stages] of Object.entries(defaults))merged[itemId]={...stages,...(saved[itemId]||{})};
    for(const [itemId,stages] of Object.entries(saved))if(!merged[itemId])merged[itemId]={...stages};
    return merged
  }catch(e){return structuredClone(defaults)}
}
function helperStageLayoutPosition(item){
  const stage=Number(item?.dataset?.helperStage||0);
  return readHelperStageLayouts()?.[item?.id]?.[stage]||null
}
function hasSeparateHelperStageLayout(item){
  const stage=Number(item?.dataset?.helperStage||0);
  if(item?.id==='grandmaHelper'&&stage===5)return true;
  return !!helperStageRoomLayouts[activeRoomStage]?.[item?.id]?.[stage]
}
function layoutItemKey(item){return item?.id}
function layoutItemPosition(saved,item){if(stagedLayoutItemIds.has(item?.id))return helperStageLayoutPosition(item)||readHelperLayout()[item.id];return saved[item?.id]}
function readLayout(){const master=masterLayout();if(!layoutOverridesEnabled())return {...master,...readHelperLayout()};try{const custom=JSON.parse(localStorage.getItem(layoutKey())||'{}');Object.keys(custom).forEach(key=>{if(stagedLayoutItemIds.has(key)||/__stage_\d+$/.test(key))delete custom[key]});return {...master,...custom,...readHelperLayout()}}catch(e){return {...master,...readHelperLayout()}}}
function itemStage(item){return item.dataset.layoutMode==='offset'?document.querySelector('.game'):(item.closest('.food-decor,.helper-stage')||layoutStage)}
function applyLayout(){const saved=readLayout();layoutItems.forEach(item=>{const pos=layoutItemPosition(saved,item);if(!pos)return;item.style.zIndex=pos.z??'';item.style.visibility=pos.hidden?'hidden':'';if(item.dataset.layoutMode==='offset'){item.style.setProperty('--layout-x',`${pos.dx||0}vw`);item.style.setProperty('--layout-y',`${pos.dy||0}dvh`);item.style.setProperty('--layout-scale',pos.scale||1);return}const isFood=item.classList.contains('food-prop'),safeLeft=isFood?Math.max(0,Math.min(100-(pos.width||10),pos.left)):pos.left,safeTop=isFood?Math.max(5,Math.min(90,pos.top)):pos.top;item.style.left=`${safeLeft}%`;item.style.top=`${safeTop}%`;item.style.right='auto';item.style.bottom='auto';item.style.width=`${pos.width}%`;item.style.height=item.id==='laserDecor'?`${pos.width}%`:'auto'})}
function saveLayoutItem(item){const roomSaved=readLayout(),key=layoutItemKey(item),previous=layoutItemPosition(roomSaved,item)||{},common={z:+item.style.zIndex||previous.z||0,hidden:previous.hidden||false};let next;if(item.dataset.layoutMode==='offset'){next={...common,dx:+(parseFloat(item.style.getPropertyValue('--layout-x'))||0).toFixed(2),dy:+(parseFloat(item.style.getPropertyValue('--layout-y'))||0).toFixed(2),scale:+(parseFloat(item.style.getPropertyValue('--layout-scale'))||1).toFixed(2)}}else{const stage=itemStage(item),stageRect=stage.getBoundingClientRect(),left=item.offsetLeft,top=item.offsetTop,width=item.offsetWidth;next={...common,left:+(left/stageRect.width*100).toFixed(2),top:+(top/stageRect.height*100).toFixed(2),width:+(width/stageRect.width*100).toFixed(2)}}if(stagedLayoutItemIds.has(item.id)){if(hasSeparateHelperStageLayout(item)){const all=readHelperStageLayouts(),stageNumber=Number(item.dataset.helperStage||0);all[item.id]={...(all[item.id]||{}),[stageNumber]:next};localStorage.setItem(helperStageLayoutKey(),JSON.stringify(all));return}const helpers=readHelperLayout();helpers[key]=next;localStorage.setItem(helperLayoutKey(),JSON.stringify(helpers));return}const custom=JSON.parse(localStorage.getItem(layoutKey())||'{}');custom[key]=next;localStorage.setItem(layoutKey(),JSON.stringify(custom))}
function layoutPositionText(item){if(!item)return'Выберите предмет';const pos=layoutItemPosition(readLayout(),item)||{};return item.dataset.layoutMode==='offset'?`${item.dataset.layoutName}: X ${(+pos.dx||0).toFixed(2)}% · Y ${(+pos.dy||0).toFixed(2)}% · размер ${(+pos.scale||1).toFixed(2)}`:`${item.dataset.layoutName}: X ${(+pos.left||0).toFixed(2)}% · Y ${(+pos.top||0).toFixed(2)}% · ширина ${(+pos.width||0).toFixed(2)}%`}
function updateLayoutControls(){if(!selectedLayoutItem){$('layoutStatus').textContent='Выберите предмет';$('layoutLayer').textContent='Слой: —';return}const pos=layoutItemPosition(readLayout(),selectedLayoutItem)||{},z=+selectedLayoutItem.style.zIndex||pos.z||0;$('layoutStatus').textContent=layoutPositionText(selectedLayoutItem);$('layoutLayer').textContent=`Слой: ${z}`;$('toggleLayoutVisibility').textContent=pos.hidden?'Показать':'Скрыть';$('layoutSelect').value=selectedLayoutItem.id}
function selectLayoutItem(item){selectedLayoutItem=item;layoutItems.forEach(x=>{x.classList.toggle('selected-layout',x===item);x.classList.toggle('layout-editing',x===item)});updateLayoutControls()}
function setLayoutMode(on){document.querySelector('.game').classList.toggle('layout-mode',on);$('layoutTools').setAttribute('aria-hidden',on?'false':'true');if(on&&!selectedLayoutItem)selectLayoutItem(layoutItems[0]);if(!on)selectLayoutItem(null)}
$('layoutSelect').innerHTML=layoutItems.map(item=>`<option value="${item.id}">${item.dataset.layoutName}</option>`).join('');
$('layoutSelect').addEventListener('change',e=>selectLayoutItem($(e.target.value)));
$('layoutToggle').addEventListener('click',()=>{playSound('ui-click');setLayoutMode(!document.querySelector('.game').classList.contains('layout-mode'))});
$('closeLayout').addEventListener('click',()=>setLayoutMode(false));
layoutItems.forEach(item=>item.addEventListener('pointerdown',e=>{if(!document.querySelector('.game').classList.contains('layout-mode'))return;e.preventDefault();e.stopPropagation();selectLayoutItem(item);item.setPointerCapture(e.pointerId);const stageRect=itemStage(item).getBoundingClientRect(),startX=e.clientX,startY=e.clientY,startLeft=item.offsetLeft,startTop=item.offsetTop,startDx=parseFloat(item.style.getPropertyValue('--layout-x'))||0,startDy=parseFloat(item.style.getPropertyValue('--layout-y'))||0;const move=ev=>{if(item.dataset.layoutMode==='offset'){const dx=startDx+(ev.clientX-startX)/innerWidth*100,dy=startDy+(ev.clientY-startY)/innerHeight*100;item.style.setProperty('--layout-x',`${dx}vw`);item.style.setProperty('--layout-y',`${dy}dvh`);$('layoutStatus').textContent=`${item.dataset.layoutName}: X ${dx.toFixed(2)}% · Y ${dy.toFixed(2)}%`;return}const left=Math.max(0,Math.min(stageRect.width-item.offsetWidth,startLeft+(ev.clientX-startX))),top=Math.max(0,Math.min(stageRect.height-item.offsetHeight,startTop+(ev.clientY-startY)));item.style.left=`${left/stageRect.width*100}%`;item.style.top=`${top/stageRect.height*100}%`;item.style.right='auto';item.style.bottom='auto';$('layoutStatus').textContent=`${item.dataset.layoutName}: X ${(left/stageRect.width*100).toFixed(2)}% · Y ${(top/stageRect.height*100).toFixed(2)}%`};const done=()=>{item.removeEventListener('pointermove',move);saveLayoutItem(item);updateLayoutControls()};item.addEventListener('pointermove',move);item.addEventListener('pointerup',done,{once:true});item.addEventListener('pointercancel',done,{once:true})}));
function resizeSelected(delta){if(!selectedLayoutItem)return;if(selectedLayoutItem.dataset.layoutMode==='offset'){const current=parseFloat(selectedLayoutItem.style.getPropertyValue('--layout-scale'))||1,next=Math.max(.5,Math.min(1.4,current+delta/20));selectedLayoutItem.style.setProperty('--layout-scale',next);saveLayoutItem(selectedLayoutItem);$('layoutStatus').textContent=`${selectedLayoutItem.dataset.layoutName}: размер ${Math.round(next*100)}%`;return}const stageWidth=layoutStage.getBoundingClientRect().width,current=selectedLayoutItem.offsetWidth/stageWidth*100,next=Math.max(3,Math.min(55,current+delta));selectedLayoutItem.style.width=`${next}%`;selectedLayoutItem.style.height=selectedLayoutItem.id==='laserDecor'?`${next}%`:'auto';saveLayoutItem(selectedLayoutItem);$('layoutStatus').textContent=`${selectedLayoutItem.dataset.layoutName}: размер ${Math.round(next)}%`}
$('sizeDown').addEventListener('click',()=>resizeSelected(-2));$('sizeUp').addEventListener('click',()=>resizeSelected(2));
$('nextLayout').addEventListener('click',()=>{const next=layoutItems[(Math.max(-1,layoutItems.indexOf(selectedLayoutItem))+1)%layoutItems.length];selectLayoutItem(next)});
$('previousLayout').addEventListener('click',()=>{const index=Math.max(0,layoutItems.indexOf(selectedLayoutItem)),previous=layoutItems[(index-1+layoutItems.length)%layoutItems.length];selectLayoutItem(previous)});
$('layerDown').addEventListener('click',()=>changeSelectedLayer(-1));$('layerUp').addEventListener('click',()=>changeSelectedLayer(1));
function changeSelectedLayer(delta){if(!selectedLayoutItem)return;const current=layoutItemPosition(readLayout(),selectedLayoutItem)||{};selectedLayoutItem.style.zIndex=String(Math.max(-5,Math.min(100,(+selectedLayoutItem.style.zIndex||current.z||0)+delta)));saveLayoutItem(selectedLayoutItem);updateLayoutControls()}
$('toggleLayoutVisibility').addEventListener('click',()=>{if(!selectedLayoutItem)return;saveLayoutItem(selectedLayoutItem);const key=layoutItemKey(selectedLayoutItem),current=layoutItemPosition(readLayout(),selectedLayoutItem)||{},next={...current,hidden:!current.hidden};if(stagedLayoutItemIds.has(selectedLayoutItem.id)){if(hasSeparateHelperStageLayout(selectedLayoutItem)){const all=readHelperStageLayouts(),stageNumber=Number(selectedLayoutItem.dataset.helperStage||0);all[selectedLayoutItem.id]={...(all[selectedLayoutItem.id]||{}),[stageNumber]:next};localStorage.setItem(helperStageLayoutKey(),JSON.stringify(all))}else{const helpers=readHelperLayout();helpers[key]=next;localStorage.setItem(helperLayoutKey(),JSON.stringify(helpers))}}else{const custom=JSON.parse(localStorage.getItem(layoutKey())||'{}');custom[key]=next;localStorage.setItem(layoutKey(),JSON.stringify(custom))}selectedLayoutItem.style.visibility=next.hidden?'hidden':'';updateLayoutControls()});
$('centerLayout').addEventListener('click',()=>{if(!selectedLayoutItem)return;if(selectedLayoutItem.dataset.layoutMode==='offset'){selectedLayoutItem.style.setProperty('--layout-x','0vw');selectedLayoutItem.style.setProperty('--layout-y','0dvh')}else{const stage=layoutStage.getBoundingClientRect(),width=selectedLayoutItem.offsetWidth,height=selectedLayoutItem.offsetHeight;selectedLayoutItem.style.left=`${Math.max(0,(stage.width-width)/2)/stage.width*100}%`;selectedLayoutItem.style.top=`${Math.max(0,(stage.height-height)/2)/stage.height*100}%`;selectedLayoutItem.style.right='auto';selectedLayoutItem.style.bottom='auto'}saveLayoutItem(selectedLayoutItem);$('layoutStatus').textContent=`${selectedLayoutItem.dataset.layoutName}: перемещено в центр`});
$('copyLayout').addEventListener('click',async()=>{const roomPositions=readLayout();stagedLayoutItemIds.forEach(id=>delete roomPositions[id]);const value=JSON.stringify({device:layoutProfile(),room:activeRoomStage+1,helpers:readHelperLayout(),helperStages:readHelperStageLayouts(),positions:roomPositions},null,2);try{await navigator.clipboard.writeText(value);$('layoutStatus').textContent='координаты и размеры скопированы'}catch(e){prompt('Скопируйте координаты:',value)}});
$('resetLayout').addEventListener('click',()=>{localStorage.removeItem(layoutKey());localStorage.removeItem(helperLayoutKey());localStorage.removeItem(helperStageLayoutKey());layoutItems.forEach(item=>{['left','top','right','bottom','width','height','z-index','visibility'].forEach(prop=>item.style.removeProperty(prop));['--layout-x','--layout-y','--layout-scale'].forEach(prop=>item.style.removeProperty(prop))});applyLayout();selectLayoutItem(layoutItems[0]);$('layoutStatus').textContent='возвращена стандартная расстановка'});
function testDishReaction(refuse){showPanel(null,'openFeed');const cat=$('cat'),bowl=$('bowl'),message=refuse?'Шеф демонстративно отвернулся. Блюдо осталось на месте, рыбов не списано.':'Шеф принял блюдо. Ковёр официально получил статус ресторана.';cat.classList.add(refuse?'refuses':'feasting');bowl.classList.add(refuse?'refused':'served');playSound(refuse?'cat-soft':'cat-happy',.7);previousThoughtMessage=message;$('phrase').textContent=message;showCatThought(refuse?'fussy':'happy',refuse?(Math.random()<.22?'Ой, бабочка… Шеф уже забыл, что заказывал.':'Шеф передумал. Унесите это немедленно.'):'Котик доволен. Можно продолжать обслуживание.');setTimeout(()=>{cat.classList.remove('refuses','feasting');bowl.classList.remove('refused','served')},900)}
function testBuffetStage(key,stage){const index=carpetFood.findIndex(treat=>treat.buffetKey===key),treat=carpetFood[index];if(!treat)return;carpetFood.forEach((item,itemIndex)=>{if(item.buffet&&itemIndex!==index)state.treatUntil[itemIndex]=0});state.treatUntil[index]=Date.now()+treat.minutes*60000;const [halfAt,emptyAt]=treat.stageClicks;state.buffetClicks[index]=stage==='empty'?emptyAt:stage==='half'?halfAt:0;$('phrase').textContent=L(`${itemName(treat)}: ${stage==='empty'?'пустой этап':stage==='half'?'половина':'полная подача'}.`,`${itemName(treat)}: ${stage} stage.`);render(true)}
function initTestMode(){if(!testMode)return;const panel=$('testPanel'),select=$('testLevel');panel.hidden=false;const stages=document.createElement('div');stages.className='test-actions';stages.innerHTML=carpetFood.filter(t=>t.stageAssets).map(t=>['full','half','empty'].map(stage=>`<button data-buffet="${t.buffetKey}" data-stage="${stage}">${itemName(t)}: ${stage==='full'?L('полное','full'):stage==='half'?L('половина','half'):L('пустое','empty')}</button>`).join('')).join('');panel.append(stages);const anticActions=document.createElement('div');anticActions.className='test-actions';const anticLabels={'fur-rub':'Шерсть','sleep':'Сон','groom':'Вылизывание','butterfly':'Бабочка','yarn':'Клубок','vase':'Ваза','tail':'Хвост','slippers':'Тапки','sing':'Пение','chair':'Кресло',...(visualReview?{overfeed:'Переедание'}:{})};anticActions.innerHTML=Object.entries(anticLabels).filter(([id])=>chefAntics[id]?.enabled!==false&&(!chefAntics[id]?.reviewOnly||visualReview)).map(([id,label])=>`<button data-antic="${id}">Выходка: ${label}</button>`).join('');if(visualReview){const reviewStatus=document.createElement('p');reviewStatus.id='reviewSceneStatus';reviewStatus.setAttribute('role','status');reviewStatus.textContent=L('Сценки для просмотра','Scenes to preview');panel.firstElementChild.after(reviewStatus,anticActions)}else panel.append(anticActions);const helperActions=document.createElement('div');helperActions.className='test-actions';helperActions.innerHTML='<button data-helper-step="grandma" data-delta="-1">← Бабушки</button><button data-helper-step="grandma" data-delta="1">Бабушки →</button><button data-helper-step="mouse" data-delta="-1">← Мыши</button><button data-helper-step="mouse" data-delta="1">Мыши →</button><button data-helper-step="delivery" data-delta="-1">← Доставка</button><button data-helper-step="delivery" data-delta="1">Доставка →</button>';panel.append(helperActions);const fishActions=document.createElement('div');fishActions.className='test-actions';fishActions.innerHTML='<button data-test-fish="10000">+10 000 рыбов</button><button data-test-fish="100000">+100 000 рыбов</button>';panel.append(fishActions);select.innerHTML=levels.map((level,index)=>`<option value="${index}">${index+1} · ${level.name}</option>`).join('');select.value=String(currentLevel());$('testClose').addEventListener('click',()=>panel.classList.toggle('compact'));panel.addEventListener('click',e=>{const buffetButton=e.target.closest('[data-buffet]');if(buffetButton){testBuffetStage(buffetButton.dataset.buffet,buffetButton.dataset.stage);save();return}const anticButton=e.target.closest('[data-antic]');if(anticButton){const started=runChefAntic(anticButton.dataset.antic,{manualReview:visualReview}),status=$('reviewSceneStatus');if(status)status.textContent=started?L('Сценка запущена','Scene started'):chefAnticRunning?L('Дождись конца текущей сценки','Wait for the current scene to finish'):(chefAuthoredReviewStatus(anticButton.dataset.antic,visualReview)||L('Сценка пока недоступна: проверь загрузку и закрой меню','Scene not ready: check loading and close menus'));return}const helperStep=e.target.closest('[data-helper-step]');if(helperStep){stepHelperStageForTest(helperStep.dataset.helperStep,Number(helperStep.dataset.delta)||1);return}const fishButton=e.target.closest('[data-test-fish]');if(fishButton){const amount=Number(fishButton.dataset.testFish)||0;state.food+=amount;state.total+=amount;$('phrase').textContent=`Тест: +${format(amount)} рыбов.`;render(true);save();return}const action=e.target.closest('[data-test]')?.dataset.test;if(!action)return;const selected=+select.value,now=Date.now();if(action==='set-level'){state.total=levels[selected].at;state.food=Math.max(state.food,levels[selected].at);renderedLevel=selected;render(true)}if(action==='next-level'){const next=Math.min(levels.length-1,currentLevel()+1);state.total=levels[next].at;state.food=Math.max(state.food,levels[next].at);render(true);select.value=String(next)}if(action==='fish'){const amount=1000;state.food+=amount;state.total+=amount;$('phrase').textContent='Тест: +1 000 рыбов.';render(true)}if(action==='reward'){const award=achievements.find(item=>!state.earnedAchievements.includes(item.name))||achievements.at(-1);achievementQueue.push(award);showNextAchievement()}if(action==='items'){upgrades.forEach(item=>{state.counts[item.id]=Math.max(1,state.counts[item.id]);state.helperUntil[item.id]=now+15*60000});render(true)}if(action==='end-items'){state.helperUntil={};render(true)}if(action==='dishes'){state.adTreatUnlocks=carpetFood.map((_,index)=>index);state.food=Math.max(state.food,carpetFood.reduce((sum,item)=>sum+treatPrice(item),0));$('phrase').textContent=L('Все блюда открыты для последовательной проверки.','All dishes are unlocked for sequential testing.');render(true)}if(action==='end-dishes'){state.treatUntil={};render(true)}if(action==='accept')testDishReaction(false);if(action==='refuse')testDishReaction(true);if(action==='ad-success'){const reward=adRewardAmount();state.food+=reward;state.total+=reward;state.adBonusUntil=now+5*60000;playSound('reward');$('phrase').textContent=`Тест рекламы: начислено ${format(reward)} рыбов, доход ×3 на 5 минут.`;render(true)}if(action==='ad-cancel'){$('phrase').textContent='Тест рекламы: ролик закрыт, награда не начислена.';playSound('error',.45)}if(action==='reset'){localStorage.removeItem(saveKey);location.reload()}save()})}
$('testPanel').addEventListener('click',e=>{if(!testMode)return;const reaction=e.target.closest('[data-reaction]')?.dataset.reaction;if(reaction)showCatThought(reaction,'')});
let suppressSave=false;
$('testReset').addEventListener('click',e=>{if(!testMode)return;e.stopPropagation();suppressSave=true;localStorage.removeItem(saveKey);location.reload()});
let zoomiesRunning=false,zoomiesElapsed=0,zoomiesPath=[],zoomiesLastFrame=0;
const nextZoomiesInterval=()=> (30+Math.random()*15)*60*1000;
let ZOOMIES_INTERVAL=nextZoomiesInterval();
const ZOOMIES_DURATION=6400;
const zoomiesFrames=[1,2,3].map(n=>{const img=new Image();img.src=`assets/images/reactions/tigidik_${n}.webp`;return img});
function zoomiesBlocked({manualReview=false}={}){return !EventDirector.canStartMajor('zoomies',{manualReview})}
function zoomiesPose(progress,path){
  const angle=progress*Math.PI*2*path.turns,direction=path.direction;
  if(path.kind==='walls')return {x:50+40*Math.sin(angle),y:50+35*Math.cos(angle),rotation:-angle*180/Math.PI,scale:.85,flip:1};
  if(path.kind==='eight')return {x:50+38*Math.sin(angle),y:50+30*Math.sin(angle*2),rotation:Math.sin(angle*2)*30,scale:.9,flip:Math.cos(angle)>=0?1:-1};
  return {x:50+direction*Math.sin(angle)*34*(1-.35*progress),y:68-40*progress+12*(1-.3*progress)*Math.cos(angle),rotation:direction*Math.sin(angle)*18,scale:1-.25*progress,flip:direction*Math.cos(angle)>=0?1:-1};
}
function startZoomies(kind,{manualReview=false}={}){
  if(zoomiesRunning||zoomiesBlocked({manualReview})||!zoomiesFrames.every(img=>img.complete&&img.naturalWidth))return false;
  if(!EventDirector.begin('zoomies'))return false;
  zoomiesRunning=true;zoomiesElapsed=-1600;state.zoomiesActiveMs=0;ZOOMIES_INTERVAL=nextZoomiesInterval();
  zoomiesPath={kind:['spiral','walls','eight'].includes(kind)?kind:['spiral','walls','eight'][Math.floor(Math.random()*3)],direction:Math.random()<.5?-1:1,turns:3};
  pauseZoomiesAudio();zoomiesAudio=zoomiesAudioTracks[zoomiesPath.kind==='walls'?1:0];zoomiesAudio.currentTime=0;duckMusic(ZOOMIES_DURATION+1800);rampMusic(.015,120);syncZoomiesAudio();
  $('zoomiesCat').hidden=true;$('feed').disabled=true;
  clearTimeout(delayedThoughtTimer);clearTimeout(thoughtBatchTimer);
  $('phrase').textContent=L('Я чувствую Зло…','I sense evil…');
  showCatThought('trash',$('phrase').textContent);
  save();return true;
}
function finishZoomies(){
  pauseZoomiesAudio();zoomiesAudioTracks.forEach(audio=>audio.currentTime=0);
  EventDirector.end('zoomies');
  zoomiesRunning=false;$('zoomiesCat').hidden=true;$('feed').disabled=false;
  document.querySelector('.game').classList.remove('zoomies-running');
  $('phrase').textContent=L('Бесы укрощены','Demons tamed. Resume feeding.');
  showCatThought('happy',L('Бесы укрощены','Demons tamed.'));save();
}
function tickZoomies(timestamp){
  const dt=zoomiesLastFrame?Math.min(250,Math.max(0,timestamp-zoomiesLastFrame)):0;zoomiesLastFrame=timestamp;
  if(!zoomiesBlocked()){
    if(zoomiesRunning){
      syncZoomiesAudio();
      zoomiesElapsed+=dt;
      const now=Date.now();Object.keys(state.treatUntil).forEach(key=>{if(state.treatUntil[key]>now-dt)state.treatUntil[key]+=dt});
      if(zoomiesElapsed>=ZOOMIES_DURATION)finishZoomies();
      else if(zoomiesElapsed>=0){
        const cat=$('zoomiesCat'),pose=zoomiesPose(zoomiesElapsed/ZOOMIES_DURATION,zoomiesPath);
        if(cat.hidden){
          beginChefPortraitChange(true);
          document.querySelector('.game').classList.add('zoomies-running');cat.hidden=false;
          $('phrase').textContent=L('Тыгыдык! Миска подождёт.','Zoomies! Dinner can wait.');
        }
        const frame=zoomiesFrames[Math.floor(zoomiesElapsed/100)%3].src;if(cat.src!==frame)cat.src=frame;
        cat.style.left=`${pose.x}%`;cat.style.top=`${pose.y}%`;
        cat.style.transform=`translate(-50%,-50%) rotate(${pose.rotation}deg) scale(${pose.scale}) scaleX(${pose.flip})`;
      }
    }else{
      state.zoomiesActiveMs=Math.min(ZOOMIES_INTERVAL,(Number.isFinite(state.zoomiesActiveMs)?Math.max(0,state.zoomiesActiveMs):0)+dt);
      if(state.zoomiesActiveMs>=ZOOMIES_INTERVAL)startZoomies();
    }
  }
  if(zoomiesBlocked())pauseZoomiesAudio();
  requestAnimationFrame(tickZoomies);
}
$('testZoomies').addEventListener('click',()=>{if(testMode&&!startZoomies($('testZoomiesRoute').value,{manualReview:visualReview}))$('phrase').textContent=L('Закройте меню и редактор; дождитесь завершения тыгыдыка и загрузки кадров.','Close menus and the editor; wait for zoomies to finish and frames to load.')});
requestAnimationFrame(tickZoomies);
function updateMobileControls(){
  const side=['left','right'].includes(state.feedSide)?state.feedSide:'right';
  state.feedSide=side;
  document.querySelector('.game').dataset.feedSide=side;
  $('mobileControlsTitle').textContent=L('Кнопки кормления','Feeding buttons');
  document.querySelectorAll('button[data-feed-side]').forEach(button=>{
    button.textContent=({left:L('Левая рука','Left hand'),right:L('Правая рука','Right hand')})[button.dataset.feedSide];
    button.setAttribute('aria-pressed',String(button.dataset.feedSide===side));
  });
  document.querySelectorAll('.mobile-feed').forEach(button=>{
    button.setAttribute('aria-label',L('Покормить кота','Feed the cat'));
    button.querySelector('small').textContent=`+${compactNumber(perClick()*(activeBuffet()?.treat.clickMultiplier||1))}`;
    button.disabled=$('feed').disabled;
  });
}
document.querySelectorAll('.mobile-feed').forEach(button=>button.addEventListener('click',feed));
document.querySelectorAll('button[data-feed-side]').forEach(button=>button.addEventListener('click',()=>{state.feedSide=button.dataset.feedSide;updateMobileControls();save()}));
$('openSettings').addEventListener('click',updateMobileControls);
new MutationObserver(updateMobileControls).observe($('perClick'),{childList:true,characterData:true,subtree:true});
new MutationObserver(updateMobileControls).observe($('feed'),{attributes:true,attributeFilter:['disabled']});
updateMobileControls();
function save(){if(suppressSave||!economyReady)return;syncPausedTimers();state.lastSeen=state.last=Date.now();localStorage.setItem(saveKey,JSON.stringify(state));queueCloudSave()}
function finishEconomyLoading(){
  if(economyReady)return;
  ChefEconomy.normalize(state,Date.now());
  const now=Date.now();settleSatietyAward();settleCareReturn(now);
  if(!Number.isFinite(state.care.nextSceneWishAt))state.care.nextSceneWishAt=now+2*60000;
  const award=ChefEconomy.settleOffline(state,now,baseCps());
  economyReady=true;economyLastTick=performance.now();
  // Persist the debit and earnings together before exposing gameplay.
  save();
  if(award.gain>0){$('phrase').textContent=L(`Пока вас не было, Шеф получил ${format(award.gain)} рыбов из резерва.`,`While you were away, Chef received ${format(award.gain)} fish from the reserve.`);trackEvent('offline_income',award)}
  renderedLevel=currentLevel();render(true);
}
let nextMilestoneToastAt=0;
function updateEconomyProgress(){
  if(!economyReady)return;
  const reached=ChefEconomy.checkpoints(state);
  reached.forEach(entry=>trackEvent(entry.percent===100?'level_completed':'level_milestone',{...entry,activeSeconds:state.levelActiveSeconds[String(entry.level)]||0,baseCps:baseCps(),clickValue:perClick()}));
  if(reached.length)save();
  if(!state.milestonePending.length||Date.now()<nextMilestoneToastAt||gameIsPaused()||adRequestPending||EventDirector.busy()||EventDirector.uiBusy()||achievementShowing||achievementQueue.length)return;
  const entry=state.milestonePending.shift();nextMilestoneToastAt=Date.now()+12000;
  const quotes={25:['Четверть дела сделана. Шеф заметил.','A quarter done. Chef noticed.'],50:['Половина пути. Миска уже гордится вами.','Halfway there. The bowl is proud of you.'],75:['Осталась четверть. Шеф присматривает новый статус.','One quarter left. Chef is considering a new title.'],100:['Шеф принимает новый статус. Персоналу — благодарность.','Chef accepts the new title. Thanks to the staff.']};
  achievementQueue.push({icon:'🐾',name:`Уровень ${entry.level}: ${entry.percent}%`,enName:`Level ${entry.level}: ${entry.percent}%`,desc:quotes[entry.percent][0],enDesc:quotes[entry.percent][1]});
  showNextAchievement();save();
}
function tickEconomy(){
  const now=performance.now(),seconds=Math.min(1,Math.max(0,(now-economyLastTick)/1000));economyLastTick=now;
  if(!economyReady||!gameplayActive||gameIsPaused()||adRequestPending||EventDirector.uiBusy())return;
  ChefEconomy.accrue(state,seconds);
}
function initEconomyTestMode(){
  if(!testMode)return;
  const section=document.createElement('div');section.className='test-actions';
  section.innerHTML='<label>Offline reserve (seconds) <input id="testOfflineReserve" type="number" min="0" max="3600" value="3600"></label><button data-economy="reserve">Set reserve</button><button data-economy="offline">Simulate 2h offline</button><button data-economy="care-return">Тест: 12 часов отсутствия</button><button data-economy="scene-wish">Тест: следующее желание</button><button data-economy="milestone">Next milestone</button><button data-economy="metrics">Show balance data</button><pre id="testEconomyMetrics"></pre>';
  $('testPanel').append(section);
  section.addEventListener('click',event=>{
    const action=event.target.closest('[data-economy]')?.dataset.economy;if(!action)return;
    if(action==='reserve'){state.offlineReserve=Math.max(0,Math.min(3600,Number($('testOfflineReserve').value)||0))}
    if(action==='offline'){state.lastSeen=Date.now()-2*3600000;const result=ChefEconomy.settleOffline(state,Date.now(),baseCps());$('phrase').textContent=L(`Тест: ${format(result.gain)} рыбов; резерв ${Math.round(state.offlineReserve)} сек.`,`Test: ${format(result.gain)} fish; reserve ${Math.round(state.offlineReserve)}s.`)}
    if(action==='care-return'){
      const now=Date.now();state.lastSeen=now-12*3600000;state.care.last=state.lastSeen;delete state.care.returnSettledAt;
      settleCareReturn(now);state.lastSeen=state.last=now;save();if(!deliverCareReturnNotice())$('phrase').textContent=L('Тест: возвращение после 12 часов, сценка ожидает.','Test: return after 12 hours; scene queued.');
    }
    if(action==='scene-wish'){
      const ids=Object.keys(CARE_SCENE_WISHES),index=ids.indexOf(state.care.sceneWish?.scene),id=ids[(index+1)%ids.length];
      state.care.sceneWish={id:`test:${Date.now()}:${id}`,scene:id,createdAt:Date.now()};sceneWishView=true;save();showPanel('care');
    }
    if(action==='milestone'){const index=currentLevel(),start=levels[index].at,end=levels[index+1]?.at;if(end){const progress=(state.total-start)/(end-start),fraction=ChefEconomy.config.milestones.find(x=>x>progress+1e-9);if(fraction){state.total=start+(end-start)*fraction}}}
    $('testEconomyMetrics').textContent=JSON.stringify({level:currentLevel()+1,fish:state.food,total:state.total,baseCps:baseCps(),activeCps:cps(),offlineReserveSeconds:Math.round(state.offlineReserve),activeSeconds:Math.round(state.activePlaySeconds),levelActiveSeconds:state.levelActiveSeconds,completions:state.levelCompletions},null,2);
    render(true);updateEconomyProgress();save();
  });
}

function syncOrientation(){if(needsLandscape()||masterOrientationPaused){stopGameplay();stopAllSounds()}else{startGameplay();ensureMusic()}}
setInterval(()=>{syncPausedTimers();tickEconomy();if(!economyReady||gameIsPaused())return;if(state.care.returnNotice)deliverCareReturnNotice();const gain=cps()/10;state.food+=gain;state.total+=gain;render()},100);setInterval(()=>{if(gameIsPaused())return;updateCare();save();if($('care').classList.contains('open'))renderCare();else renderChefWish()},60000);setInterval(save,5000);addEventListener('beforeunload',save);applyGameLanguage(queryParams.get('lang')||'ru');updateCare();render(false);applyLayout();addEventListener('resize',()=>{applyLayout();syncOrientation();requestAnimationFrame(alignIncomeToPrimaryCounter);if(chefAnticRunning&&chefAnticCurrentFrame)requestAnimationFrame(()=>drawChefAnticFrame(chefAnticCurrentFrame))});addEventListener('orientationchange',syncOrientation);addEventListener('load',applyLayout,{once:true});initTestMode();initEconomyTestMode();setInterval(updateEconomyProgress,1000);if(testMode||layoutEditorMode){$('layoutToggle').hidden=false;$('layoutToggle').setAttribute('aria-hidden','false')}if(layoutEditorMode)setLayoutMode(true);initCatThoughts();scheduleRoomEvent(true);scheduleChefAntic(true);setTimeout(()=>trackEvent('session_30_sec'),30000);setTimeout(()=>trackEvent('session_1_min'),60000);setTimeout(()=>trackEvent('session_3_min'),180000);setTimeout(()=>trackEvent('session_5_min'),300000);setTimeout(()=>{introMinElapsed=true;finishIntroWhenReady()},1800);setTimeout(()=>{initialDataReady=true;finishIntroWhenReady()},8000);

// Helpers speak only while their rendered character is genuinely visible and gameplay is idle.
helperSpeech=window.ChefHelperSpeech?.mount({
  game:document.querySelector('.game'),getHelper:kind=>$(kind==='grandma'?'grandmaHelper':'chefHelper'),language:()=>gameLanguage,
  eligible:()=>economyReady&&gameplayActive&&EventDirector.canRunIdle(),
  temporarilyBlocked:()=>$('catThought').classList.contains('show')||$('roomEvent').classList.contains('show')
})||null;
EventDirector.helperSpeech=helperSpeech;

// Closed review-only entry points: no public debug controls or new economy paths.
if(testMode&&visualReview){
  const controls=document.createElement('div');controls.className='test-actions';
  controls.innerHTML='<button data-room-review="yarn">Событие: Клубок</button><button data-room-review="mouse">Событие: Мышь</button><button data-room-review="feather">Событие: Перо</button><button data-room-review="slipper">Событие: Тапок</button><button data-room-review="fish">Событие: Рыбка</button><button data-helper-review="grandma">Реплика: Бабушка</button><button data-helper-review="chef">Реплика: Повар</button>';
  $('testPanel').append(controls);
  controls.addEventListener('click',event=>{
    const room=event.target.closest('[data-room-review]'),helper=event.target.closest('[data-helper-review]');
    const status=$('reviewSceneStatus');if(room){const started=startRoomEvent(roomEvents.find(item=>item.id===room.dataset.roomReview));if(status)status.textContent=started?L('Поймай предмет в комнате','Catch the object in the room'):L('Закрой меню или дождись конца сценки','Close the menu or wait for the scene');}
    else if(helper){const started=helperSpeech?.preview(helper.dataset.helperReview);if(status)status.textContent=started?L('Реплика помощника','Helper dialogue'):L('Помощник должен быть видим; закрой меню и дождись конца сценки','Helper must be visible; close menus and wait for the scene');}
  });
}
