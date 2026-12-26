# V29 — release preparation, ads-only economy (26.12.2026)

Base: V27 `b64499ef283e4df11d0b1b5ad423e004bbccd9d1`. Independent candidate `feature/chef-vk-release-ads-only`; V27 and main unchanged.

- The existing game uses earned fish for food, helpers, laser and wardrobe. There is no real-money checkout, price in money, purchase SDK request or paid product catalog in gameplay; voluntary rewarded ads remain separate. Keep first VK release ads-only.
- Food wish: a level/advertisement unlock only opens access to a dish. Actually purchasing and serving the requested dish with earned fish before the wish expires grants existing 5,000 fish once. Refusal, insufficient fish, another dish, expired wish, unlock and duplicate click cannot grant it. Legacy previously earned fish are not clawed back. Completed wish remains in save history, not in the active card. RU/EN.
- Rewarded callback watchdog: 30s before onOpen, then 180s after open; recover UI and event lock when terminal callback never arrives. Ignore stale/duplicate callbacks; preserve a confirmed reward if close is missing. Existing platform focus/pause gate remains independent. Neutral unavailable-ad wording; no real ad was triggered by tests.
- Periodic «Я вижу дно!» at fullness <=50%, alternating related quips; at <=35% the dinner complaint; no more than one per five minutes and only when stage, toy, other portrait, overlays and return notice allow. No economy change.
- Real VK/OK/MAX adapter and live advertising/cloud QA still required. This is a platform-independent gameplay preparation with the historical Yandex entrypoint intact, **not** a VK submission archive. The existing production releases are not changed.
- Future approved direction: photo album of memorable moments, optional share, random bonus after confirmed share only if platform permits. Leaderboard challenge cards and friend rematch; no automatic sending, no mandatory share. Not implemented in this candidate.

Testing: `node scripts/test-chef-food-wish-and-hungry.js`, `node scripts/test-live-chef-safety.js`; all existing non-browser test scripts and both smoke scripts passed. `python scripts/package-runtime.py --output ../chef-v29-ads-only-runtime.zip` passed exact extracted RU/EN bootstrap, production debug bypass guards, dependencies, audio license registry, 219 files. Actual phone/SDK not verified.
