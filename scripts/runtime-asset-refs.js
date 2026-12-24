// Resolve the dynamic asset families from the same game declarations and functions
// used at runtime. The packaging script also scans literal asset references.
// This script runs with a stub DOM/WebAudio; it never fetches or plays any audio.
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');process.chdir(root);
const smoke=require('./smoke-localization.js');const h=smoke('ru');
const dynamic=h.run(`[
  ...achievements.map(a=>a.iconAsset),
  ...desktopRooms,
  ...carpetFood.map(t=>treatCardImage(t)),
  ...carpetFood.filter(t=>!t.buffet&&!t.premium).map(t=>\`assets/images/food-\${t.img}.png\`),
  ...carpetFood.flatMap((t,index)=>t.buffet?[0,...t.stageClicks].map(clicks=>{
    const old=state.buffetClicks[index];state.buffetClicks[index]=clicks;
    try{return buffetImage({treat:t,index})}finally{state.buffetClicks[index]=old}
  }):[]),
  ...Object.values(CARE_SCENE_WISHES).map(def=>'assets/images/ui/care/'+def.image),
  ...Object.values(soundBank).map(audio=>audio.url),
  ...zoomiesAudioTracks.map(audio=>audio.url),backgroundMusic.url,
  ...zoomiesFrames.map(image=>image.src),
  ...[1,2,3,4].map(n=>\`assets/images/helpers/chef-stage-\${n}.png\`)
]`);
const authored=require('../chef-authored-scenes.js');
for(const id of authored.ids){const base=`assets/images/antics/${id}-v01/`,manifest=base+'atlas.json',data=JSON.parse(fs.readFileSync(manifest,'utf8'));authored.createTimeline(id,data);dynamic.push(manifest,base+(data.image||'atlas.webp'));if(data.portrait)dynamic.push(base+(data.portrait.image||'portrait.webp'));if(data.openingPortrait)dynamic.push(base+data.openingPortrait.image)}
const tail=require('../chef-tail-v05.js'),tailBase='assets/images/antics/tail-v05/',tailManifest=tailBase+'KS-tail-animation-v05-atlas.json',tailData=JSON.parse(fs.readFileSync(tailManifest,'utf8'));tail.createTimeline(tailData);dynamic.push(tailManifest,tailBase+tailData.image,tailBase+tailData.portrait.image);
const clean=value=>String(value).split('?')[0];
// Legacy unconverted premium artworks appear only as keys in carpetFood. The live
// initialization replaces those URLs with stageAssets.full. Do not ship the raw
// originals solely because their string literals are present in game.js.
const premiumRuntime=h.run(`carpetFood.filter(t=>t.premium).map(t=>t.asset)`);
const refs=[...new Set(dynamic.map(clean))].sort();
const premiumKeyOnly=fs.readdirSync('assets/images/premium-dishes').filter(name=>name.endsWith('.webp')&&!name.endsWith('-converted.webp')).map(name=>'assets/images/premium-dishes/'+name).filter(name=>!premiumRuntime.includes(name));
console.log(JSON.stringify({dynamic:refs,premiumKeyOnly}));
