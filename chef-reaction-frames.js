/* Sprite coordinates in the artist's original atlases, independent of export sizes. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.ChefReactionFrames=api})(typeof globalThis==='undefined'?this:globalThis,function(){
  const sheets={
    wish:{width:1448,height:1086,url:'assets/images/reactions/atlas/wish.webp'},
    stalk:{width:1774,height:887,url:'assets/images/reactions/atlas/stalk.webp'}
  };
  const tracks={
    pleading:{sheet:'wish',frames:[[405,136,317,251,420],[751,117,322,268,920],[1111,97,323,272,2160]]},
    fussy:{sheet:'wish',frames:[[44,125,313,259,850],[91,565,349,252,2390]]},
    hunting:{sheet:'stalk',frames:[[210,216,231,195,400],[605,268,228,198,500],[1000,316,241,165,640],[1510,345,216,139,1120]]}
  };
  const nextMicroAt=(random=Math.random)=>15+Math.min(20,Math.floor(random()*21));
  function moodReaction(care){
    if(care.hunger<=35)return 'pleading';
    if(care.mood<45)return 'fussy';
    return care.mood>=74?'happy':null;
  }
  function frameAt(track,ms,reduced=false){
    if(reduced)return track.frames.at(-1);
    for(const frame of track.frames){if(ms<frame[4])return frame;ms-=frame[4]}
    return track.frames.at(-1);
  }
  return {sheets,tracks,frameAt,nextMicroAt,moodReaction};
});
