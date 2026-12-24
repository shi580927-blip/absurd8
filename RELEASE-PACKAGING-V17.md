# V17 runtime package and submission gates

Order for future platform work: **VK → Yandex Games → Poki**. The private
review build and prior accepted V16 remain separate. This change only prepares
and checks the portable runtime dependency closure and current **Yandex SDK**
entrypoint. It does **not** implement a VK/Poki SDK or publish/upload a draft.

## Reproducible local archive

Run from the repository with Python 3 (standard library) and Node 22+:

```sh
python3 scripts/package-runtime.py --output ~/Downloads/kot-shef-v17-yandex.zip
python3 scripts/package-runtime.py --verify ~/Downloads/kot-shef-v17-yandex.zip
```

A previous output is never overwritten; choose a fresh revisioned name. ZIP
entries are sorted, have fixed timestamps and modes, and are reproducible.
GitHub's Yandex packaging workflow calls the same script. If Actions downloads
an outer artifact ZIP, unpack it to obtain the inner `kot-shef-yandex.zip`;
this inner file has `index.html` at its root and is the candidate for a future
Yandex draft. The workflow only creates an artifact, not a submission.

- Root JS/CSS are resolved from the actual `index.html` / `scene.html` bootstrap;
  all new animation/economy/helper modules and `helper-dialogue.css` are included.
- Static asset references plus dynamic food stages, room stages, UI awards, audio,
  helper art, animation manifests/atlases and portraits resolve to actual files.
  Unreferenced archival sprites / conversion originals and OGG alternates stay
  out. In particular **`assets/audio/zoomies.mp3` / `.ogg` are forbidden** until
  provenance is established; the licensed owner's `tygydyk-owner.mp3` remains.
  New runtime audio requires explicit addition to the license register and the
  package allowlist. No source artwork, test scripts, submission-assets, markdown
  documentation, old archives, external SDK stub or debug-state files enter ZIP.
- The package applies exact build-only guards: `testMode=false`,
  `layoutEditorMode=false`, no review/forced test level/clean debug access through
  `index.html` or direct `scene.html?test=1&review=1&layout=1&level=9`. Even a direct
  attempt to open the layout editor is denied. The source test/review build is
  unchanged. `/sdk.js` remains platform-provided, not copied from a review server.
- ZIP verification checks exact expected members and bytes, root entrypoint,
  prohibited media/debug/source paths/audio, unpacked size <100 MiB, CRC,
  extracted local HTML/bootstrap references, all extracted JS parse and actual
  extracted script order, RU/EN startup with normal save key, normal first level
  and debug guards. Tests use mock DOM/audio; no protected soundtrack reproduced.

## Store media: currently incomplete — do not submit unchanged

`submission-assets/` as of V17 contains two 800×470 opaque RGB cover concepts
(RU and EN), full bleed with visually square corners, and two historical RU
1920×1080 desktop JPGs. The JPGs show a narrow (approximately 53–55% screen-width)
old portrait game with wide empty side bars and clipped side-ad button; one
also shows the old care UI and visible scrollbar. They are **not appropriate
for current V17 landscape submission**. The packaging worktree itself has no icon, but the coordinator recovered the
previously approved `icon-512.png` (512×512 RGB, opaque, visually square corners)
from the 01.09 archive in the separate integration copy. Do not duplicate or
regenerate it here. Current landscape screenshots in RU/EN for the declared
platforms and a verified current V17 gameplay video remain missing from the
reviewed package. Existing developer-console media has not been verified. No
platform account has been changed.

Build/package gate excludes all store media. The separate platform **media
submission gate remains blocking until manually verified**:

- Prepare the VK icon, cover and actual game captures to the format shown by its
  developer console; do not assume the Yandex sizes apply to VK or Poki.
- For Yandex's declared RU/EN landscape/mobile/desktop listing, capture at least
  two clean actual-current screenshots per language and platform as described in
  `YANDEX-SUBMISSION.md`; no 9:16 portrait/cropped older shots from the stale
  `VERSION-CHECKLIST.md`. Show genuine gameplay ≥70%, no OS/browser UI, debug
  toolbar, title bars, outside links, clipped controls, letterboxing/added frames.
- Icon and cover must be dedicated promo art, opaque/full bleed and square at all
  four canvas corners — **no pre-rounded corners or baked masks**. Inspect both
  actual alpha and visual corners on contrasting backgrounds. The recent Berries
  refusal reinforces this same Yandex requirement (§8.3.3):
  https://yandex.ru/dev/games/doc/ru/concepts/requirements .
- Independently review actual platform draft, especially real SDK rewarded
  success/cancel/error, five-minute shared cooldown, paused sound/scene/resume,
  persistence and clean RU/EN gameplay on desktop and a physical mobile device.
  The existing Yandex test harness proves local logic, not live ad receipts.
- The V17 care-wish ad simulation is intentionally test-only. Normal gameplay
  retains real Yandex SDK rewarded fish/dish unlock mechanics. Do not enable a
  new VK/Poki ad option until the corresponding platform integration and review.
