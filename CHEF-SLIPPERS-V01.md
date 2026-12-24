# Slippers V01 – V18 review candidate

12-second authored antic: 24 unique drawn cels and one intentionally empty cel. Original ImageGen reference was the user's orange Chef sprite sheet; original PNG sheets and separate portrait are preserved outside this release tree. Art is premultiplied only by normal compositing, not warped or mirrored.

* 0–2.50s: offended pose, opening sentence.
* 2.50–4.71s: authored right-facing walk, continuous horizontal travel beyond the room.
* 4.71–6.33s: completely empty room.
* 6.33–8.42s: separately drawn left-facing return walk.
* 8.42–9.17s: settles, pleased.
* 9.17–12.00s: final satisfied pose and portrait with punchline.

The existing rare slipper room event collects its original fish reward once, then requests this antic through EventDirector. It retains the previous localized reaction when a major event prevents playback or the art is unavailable. The review button plays the scene without granting rewards. Pause, reduced motion and standard cleanup use the authored scene scheduler; no new audio, mechanics or platform dependencies. RU/EN ending is presented once.

Tests: node scripts/test-chef-authored-scenes.js, node scripts/test-chef-authored-integration.js, node scripts/test-chef-room-events.js verify timing, empty room, movement, pause, localization, one fish grant, review non-grant and restoration. The Playwright entry-point test scripts/test-chef-slippers-browser.js requires an available browser and a local web server (CHEF_TEST_PORT, default 18765). No publication or deployment in this branch.

## V19 review adjustment

The existing approved `reaction-judging.webp` is reused byte-for-byte as the opening portrait asset. The initial text and expressive popup use the first 60 ticks (2.50s) of the unchanged timeline; they are removed before departure. The closing portrait is unchanged. The room cat alone is 90% of V18's draw dimensions, with the same floor anchor. Existing owner recordings accompany the opening/closing portraits; no new audio is introduced. Reduced motion still shows the stationary final portrait without cues.
