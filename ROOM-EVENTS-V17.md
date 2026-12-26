# V17: room mini-events (review candidate)

- Same existing room button, five toy images/sounds and usual spawn cadence (first 5 s; later 18–36 s); lifetime 9 s. No new screen or currency.
- Yarn rolls a small distance after each of its first two taps, shows `0/3 → 1/3 → 2/3`, and grants the old reward only on tap 3. A 240 ms movement gate prevents accidental rapid double taps counting as three hits.
- Mouse moves through three room positions, then one tap catches it. The next mouse starts in a different position. Feather drifts with its actual moving hitbox; reduced-motion mode leaves it still. Slipper and fish remain single-tap with their previous jokes; slipper is rare (1/13 weight).
- Reward on completion remains `max(10, perClick() * 12)` fish and total, not per intermediate tap. A completed yarn records `state.roomEventCompleted.yarn === true` once. An old save has no flag and safely reads as false; no achievement has been created here.
- Pause, ads, major events, menus and expiry cancel without paying unfinished toys. Schedule-generation and active-object identities reject old callbacks, and all movement/expiry/guard callbacks are cleared on cancellation. Resume starts a fresh normal delay, not a stale partially completed event.
- Deterministic entry-point test: `node scripts/test-chef-room-events.js`. Tests use simulated click/clock/DOM/audio and the actual game.js handlers, EventDirector and pause callbacks. No audio files are played. Physical-phone and visual browser acceptance are separate.

## V20 review refinement — 25 Dec 2026
Restored the original approved `reaction-hunting.webp` portrait rather than the stalking-atlas crop. Tracked toys show a short action prompt (catch once or three times) and a large gold +fish floater after the single actual award; no added fish, balance, spawn timing, or unlock changes. Slippers retain the full authored scene when the director allows it. Added fish to the closed review controls. Existing awarded-yarn flag remains intact. Master-plan §15 proposes rarer, level-dependent events; cadence is a separate producer decision, not altered here.

## V24 — Tamagotchi mood (26 Dec 2026)

- Successfully catching a mouse, fish, slipper, or completing all three yarn taps adds 2 mood points (maximum 100). The existing fish reward and event schedule are unchanged. Feather remains a fish-only bonus.
- The slipper claim is the completed room event: the reward is issued there once, whether the separate antic starts or falls back to the existing thought. Playing the antic directly, advertising, an expired or interrupted toy, and unfinished yarn taps do not grant this mood bonus.
- The same gold reward floater shows a smaller RU/EN mood line only for a visible increase on the care percentage scale. A normal save persists the updated care state. The private review uses its existing isolated test save.
- This branch has one always-present care system, not a separate Tamagotchi mode toggle. No new mode, currency, or unlock is introduced.
