# Chef authored scenes V01 — producer review candidate

Separate test branch feature/chef-props-c3; main unchanged.

- Yarn (12.083 s): anticipation, two paw motions, roll and pounce, red yarn binds paws, surprise, brief Tail V05 abstract whirlwind **only** here, then struggle/resignation, final portrait "Играл. Проиграл." after pause.
- Vase (10.958 s): independent table, porcelain and shards; inspect, raise paw, touch, 4 wobble phases, settle, decisive push, 10 fall samples under gravity, chips, downcast look, innocent expression; final "Она сама." No whirlwind. Corrected initial QA clipping by using narrower prop travel and moving table closer to paw.
- Overfeed (11.375 s): hand/pastry, bite/chewing, increasing cheek size, second pastry, sausage, drumstick, comically stuffed final pause. Test menu only; no automatic game action, no economy effect. No whirlwind. Caption candidate "Я же просто попробовал." ("I was just tasting it.") awaits producer review.

Animation assets: each path assets/images/antics/<id>-v01/ has atlas.webp, atlas.json and portrait.webp. 640×640 fixed anchor (0.5, 0.9), 24 fps active-time, one shot. 16 / 25 / 12 cels. New images separated by scene and packed using Canvas; transparent edge cleanup suppresses distant alpha bleed without replacing opaque drawing. No original atlas or old game action overwritten: optional preload with fallback to previous yarn/vase player; overfeed absent from automated selection. Existing portrait assets reused; approved Tail V05 unaffected.

Source material: original five-pose yarn and feeding sheets and four-pose vase sheet supplied by the owner; original PNGs unchanged. The six new intermediate source sheets are saved separately in the owner's private asset library: KS-yarn-reach-cels-v01, KS-yarn-struggle-cels-v01, KS-vase-cat-cels-v01, KS-vase-props-cels-v01, KS-overfeed-pastry-cels-v01, KS-overfeed-final-cels-v01. Private references are recorded separately in the project register.

Validation: parse actual manifests, timeline geometry, no opaque pixels touching atlas cell boundaries, 12 regression suites; Chrome verified the new yarn, vase and review-only overfeed scenes sequentially, delayed reaction captions, replay control and feeding unlock; producer acceptance remains pending.
