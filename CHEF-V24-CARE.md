# V24 — care, laser and portrait reliability (2026-12-26)

Base: V23 (`13e9c61f175fd6f3e4a921d9138a5937733d9495`). Existing animation art, duration, room staging and fish economy remain in place. No new audio or visual assets.

- Reuse the existing laser privilege in the care panel (initial 180 fish, same upgrade price growth, +3 fish per click, five minutes of visible dot added per purchase). A successful paid purchase raises mood by four percentage points, capped at 100; no reward for insufficient funds. The existing dot is moved up from the clipped edge to the floor, with a brighter glow.
- Completed fish, mouse, slipper and three-tap yarn room events add two mood points up to 100. Fish awards remain exactly as before. Incomplete/duplicate/abandoned events, ads and preview-only scene plays grant no event mood. Feather remains unchanged. The reward flyout shows the actual mood increase, omitted at cap.
- The existing stage-three Grandma helper art is loaded and decoded before the overfeeding scene is ready. Temporary visibility and the ordinary five-minute pet-helper hire timer are untouched.
- Generic and authored reaction faces clear the previous pixels, callbacks and timers when taking over a shared portrait canvas. Generic delayed loads must match the current portrait generation and cannot show late. Authored opening and final faces are painted from the ready source; the existing timings and random left/right positions are preserved.
- Cache keys updated for changed game.js, style.css and authored controller. Keep V23 source and deployment history; this is a private review candidate, not platform release.
