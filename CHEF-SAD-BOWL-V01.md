# Chef waits by the empty bowl – authored V01 asset candidate

Ten-second, 24fps timeline, 12 newly drawn isolated poses, no embedded UI text or audio. A stable seated Chef looks toward the empty bowl (front-right), lowers his ears, sighs, then looks up toward the player with a slightly hopeful expression, blinks and perks his ears. Every pose is a separately drawn full-body raster; the only processing was alpha extraction, uniform size and fixed-anchor atlas assembly. No morphs or warps.

Atlas: assets/images/antics/sad-bowl-v01/atlas.webp and matching atlas.json. 2560×1920 RGBA, 4×3 cells, 640px each, 1.24MB. Floor support y=574–576 across all 12 decoded cels; widest bounds x=46–560, y=66–576. Existing empty bowl remains an independently positioned game prop, not part of the animation. Preview uses the existing bowl and desktop room at 960×540; approximately 370px visible cat height.

Source artwork: built-in ImageGen, reference cat-level-01.png and approved previous slipper cels. Original two PNG sheets preserved outside the repository. No existing game asset modified.

Integration intentionally deferred to the main coordinator: add authored id sad-bowl, preload, appropriate absence/idle gate and director-owned cleanup; keep existing bowl visible independently during playback, with no reward or automatic ordinary antic. Use no portrait overlay. Reduced motion should show the final hopeful pose briefly. Test via scripts/test-chef-sad-bowl-assets.js; real browser launch must wait until integrated.

V21 integration: one authored scene when the existing persistent long-absence notice is eligible. Empty bowl is displayed only during the scene; normal bowl and outfit restored afterward. No new fish, care decay, or rewards. Existing cue source documented in AUDIO-LICENSES. Overfeeding now draws the dedicated Grandma with chicken drumsticks behind feeding animation, suppressing the ordinary helper only while this artwork is present. Both changes use the existing EventDirector; review available via “Тест: 12 часов отсутствия” and “Выходка: Переедание”.
