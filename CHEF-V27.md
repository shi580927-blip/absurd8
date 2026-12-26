# V27 — care wish empty state, hunger on play, award recovery and quiet laser (26.12.2026)

Base V26 `e75639664fb1af1b56d242e8014bdfdce405c842`. After a care wish completes, the care tab now immediately shows «Сейчас желаний заботы нет» with neutral Chef art and no old progress/reward/action; the existing history remains saved for rotation and legitimate satiety recovery. Food and care toggles remain accessible. A new automatic wish switches to the active card.

Historical evidence: a genuine persisted completed overfeed wish with zero rounded gain proves the older displayed 100% value; if the separate satiety tier is still missing, recover tier 1 once even if the V26 migration marker is set and hunger has since decreased. No hunger/food changes, no reward duplication, no guessed award. A genuine full wish may also restore a missing tier; malformed or non-overfeed history does not qualify.

Completed room play (yarn, mouse, fish, slipper, feather) reduces hunger by 2 with the existing care floor 18, once per actual resolution. Existing fish and mood rewards remain; visible loss displayed alongside the reward, partial/abandoned/duplicate play does not cost hunger. Completed butterfly/yarn care wish costs 3 hunger, no cost for petting, overfeeding, cancelled or standalone previews. The existing satiety tier rearm threshold remains 85%.

Care laser is an unobtrusive suggestion: only buy/extend text, +4% mood, five minutes and price when eligible. At 3/3 including mandatory rest, full displayed mood, or active play/ad, hide the entire button quietly, then reappear when eligible. Privileges retains the existing shared cap and countdown. No extra charge or mood on hidden attempts.

Browser QA: independent old completed +0 overfeed save with 92% hunger restores earned tier 1 and empty card; room fish 92→90 hunger, 60→62 mood. Isolated QA save active butterfly: 92→89 hunger, 60→72 mood, no completed wish/reward shown; laser purchases 180, 279, 432, mood 72→84, caret button hidden after third while shop remains disabled with countdown. No test fixture or isolated save-key copy included in hosted build.
