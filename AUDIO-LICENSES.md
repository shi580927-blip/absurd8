# Audio licenses

## Sound effects

- Source: Kenney, Interface Sounds
- Page: https://kenney.nl/assets/interface-sounds
- License: Creative Commons CC0 1.0
- License text: https://creativecommons.org/publicdomain/zero/1.0/
- Files used and adapted: UI click, feeding, purchase, error, level-up and reward sounds.
- Commercial use, redistribution with the game and modification are permitted; attribution is not required.

## Background music

- Track: "I'm Misbehaving"
- Author: Alex McCulloch (Pro Sensory)
- Page: https://opengameart.org/content/im-misbehaving
- License: Creative Commons CC0 1.0
- License text: https://creativecommons.org/publicdomain/zero/1.0/
- Attribution is appreciated by the author but is not required by the CC0 license.
- Commercial use, redistribution with the game and modification are permitted.

The audio was converted to OGG and MP3 for browser compatibility and normalized for use in the game.

## Cat sounds

- Source: original recordings of the cat Baun, supplied by the game owner.
- Files adapted: short reactions and the 15-second purr.
- The recordings were cleaned, leveled and converted to MP3 and OGG for use in the game.

## Feeding sound

- Track: Two Cats Eating Soft Food
- Contributor: freesound_community
- Pixabay page: https://pixabay.com/ru/sound-effects/природа-two-cats-eating-soft-food-34158/
- License: Pixabay Content License
- License summary: https://pixabay.com/service/license-summary/
- Original recording: bmechtley, Freesound sound 159746, Creative Commons 0.
- The first short fragment was leveled and converted to MP3 and OGG for use during feeding. It is not mixed with other recordings.

## Toy interaction sounds

The yarn, mouse, slipper, feather, fish and crystal level-transition sounds were synthesized specifically for this game and may be distributed with it.

## Zoomies / Tygy-dyk

- Source: original home recording supplied by the game owner, Rich zoomies recording.
- Production file: `assets/audio/tygydyk-owner.mp3`.
- The recording itself is kept without creative filtering or synthetic replacement.
- The final game file is already normalized; it plays at normal WebAudio gain while the background music is strongly ducked during the event.
- The clip is played once per zoomies event and is not looped.
- Rights: original recording supplied by the game owner for use in the game and promotional materials. No third-party attribution is required.

## Authored antics foley (V15)
These four effects use existing non-musical recordings (no generated replacements); the public MP3 previews/files were trimmed, level-matched and converted to mono MP3. All source recordings are CC0 1.0; credits are retained for transparency.

- `vase-tap.mp3`: Muldoonsamuel55, [GLASS BELL TAPPING SOUND](https://commons.wikimedia.org/wiki/File:GLASS_BELL_TAPPING_SOUND.wav), CC0 1.0. Segment 0.06–0.59 s.
- `vase-break.mp3`: zerolagtime, [Breaking a Vase (remix)](https://freesound.org/people/zerolagtime/sounds/214336/), CC0 1.0. Public preview segment 0–1.40 s.
- `chair-scratch.mp3`: Samantha_Dolman, [Cat Scratching A Post](https://freesound.org/people/Samantha_Dolman/sounds/490730/), CC0 1.0. Public preview segment 13.63–14.75 s.
- `chair-rip.mp3`: reg7783, [cloth_ripping.wav](https://freesound.org/people/reg7783/sounds/133440/), CC0 1.0. Public preview segment 3.64–5.12 s.

License: https://creativecommons.org/publicdomain/zero/1.0/

## License audit and release packaging — 2026-12-24 (V15)

- All four V15 foley source recordings were downloaded from the listed public source pages/previews on 2026-12-24 and the CC0 1.0 notices were verified on those source pages on the same date; no attribution is legally required by CC0. Keep the creator/source links and edit notes in this file for the release documentation.
- The current game's sound registry in game.js contains 20 short effects; in addition it loads tygydyk-owner.mp3 and the existing chef-theme.mp3. These are the playable files (MP3 runtime); the OGG equivalents are retained source/compatibility variants, not currently loaded. The old assets/audio/zoomies.mp3 and zoomies.ogg are NOT referenced by the V15 runtime and must not enter the release package unless provenance is established; retain the originals in version history. Do not equate unused archival bytes with permission to redistribute.
- Current code and this license register contain no active ZapSplat reference. The older Yandex Games checklist's ZapSplat item remains a historical release gate: inspect the final allowlisted archive; do not assume any previous ZapSplat entitlement. No new ZapSplat, NC, attribution-unknown or other unclear assets may enter a commercial build.
- For all legacy recordings and UI/music files, the historical source/license declarations above are retained. Earlier download dates and exact original-file hashes are not reconstructed; document any missing provenance before a public release. The original feeding source's CC0 is independently confirmed: https://freesound.org/people/bmechtley/sounds/159746/ (bmechtley); feed.mp3 is the recorded feeding sound described in the Feeding sound section, not the generic Kenney pack entry.
- For each future asset, record original filename, creator, source URL, exact license/version, date downloaded and verified, any required in-game credit, edits and shipped filename; retain license evidence and use local assets via Web Audio, not external runtime requests. If a license requires attribution, include it in game credits as well as documentation. No release without the final archive/audio lifecycle test required by the Yandex and VK checklists.

## V16: sleep and grooming — 2026-12-24

- Sleep reuses the owner's existing cat-purr-15.mp3 at quiet gain; no new recording or music is introduced.
- Grooming uses the existing feed.mp3 licensed cat-eating recording listed above, played softly only on licking cels and stopped before the pose changes. No new sample or source is introduced; all existing license terms continue to apply.

## V19: Slippers portraits

- The opening offended portrait uses the existing owner's Baun recording `cat-soft.mp3` (gain 0.48); the final satisfied portrait uses `cat-happy.mp3` (gain 0.50). Reuses the source and ownership declared in Cat sounds above. No new audio or music asset, synthesis, third-party fetch, or license is introduced.
- Each effect is tied to its approved visible frame; existing scene cue lifecycle suppresses duplicates, stops on pause/cancel and respects SFX mute. The legacy room reward effect is skipped when the authored scene starts, avoiding an overlapping random reaction.

## V21 return scene
Two quiet synchronized cues reuse the restorable owner-supplied Baun meows: `cat-soft.mp3` gain .34 at tick 51 and `cat-happy.mp3` gain .32 at tick 199. No new audio source or music. Existing mute/pause/scene cleanup applies.
