# 01_assets — agent index (read this before opening any JS file)

One line per file: file | draws | main call | states/options | seek-safe.
All props/backgrounds are pure functions of `t` (seconds). Character rigs are STATEFUL (spring physics) — seek-safe only through the rebuild-on-backward-seek adapter (`.agents/skills/hyperframes-video/SKILL.md`). Gradient fills everywhere per AGENTS.md Rule 14. Visual catalog = each `*_preview.html` (its `LIB` array is the machine-readable list).

## characters/rigs — load order matters
`hand.js` → `man_hair.js` → `woman_hair.js` → `reference_adult.js` → `reference_kid.js`
- `rigs/reference_adult.js` | adult front-view rig | `Assets.rigs.reference_adult.make(palette, opts)` → `{S, step(dt), draw()}` | opts `{hair}`; S: `mood` senang/netral/sedih/marah/bingung/kaget/tertawa, `pose {l,r}` wave/point/up/thumb/peace/down, `talkUntil, jumpAt, nodAt, shakeAt, look, loop, blinkAt, bones` | stateful springs — never `step`-direct in video
- `rigs/reference_kid.js` | kid rig (needs adult + hairs loaded) | `Assets.rigs.reference_kid.make(palette, opts)` same shape | opts `{gender, hair}` | stateful springs
- `rigs/hand.js` | shared hand skeleton + pose presets + close-up `drawHand` | internal dep of adult rig | poses | stateful
- `rigs/man_hair.js`, `rigs/woman_hair.js` | hairstyle variants via `features.hair` | internal deps | styles | stateful
- rig draw() returns an SVG fragment — wrap in `<svg width="100%" height="100%" viewBox="0 0 420 670">`

## characters
- `characters/adults.js` | generic adult character + casting/persona metadata | `Assets.characters.adult` (make/def) | gender, palette | via rig
- `characters/kids.js` | generic kid (age 7, `reference_kid`) + persona | `Assets.characters.kid` | gender, hair styles | via rig
- `characters/*_options.js` | appearance schema/presets (preview Custom panel) | data only | — | —
- named characters: `<ageGroup>_<age>_<name>.js` when created | same shape as adults/kids | — | persona inside JS | via rig

## props — all `Assets.props.<fn>(x, y, scale, flip, t)`-style, seek-safe
- `props/nature.js` | palmTree, grass, bush, flower, rock (reusable scene props)
- `props/animal_side.js` | side-view animals facing left: sheep bird bear elephant lion fox giraffe zebra butterfly pig rabbit monkey panda
- `props/animal_front.js` | front views (same names + `Front`): sheepFront … pandaFront, incl. butterflyFront
- `props/birthday.js` | bunting, balloon, gift, cake, bubble
- `props/objects.js` | clock, bottle, nightWindow, moon, heart (kawaii, heartbeat pulse, opts `{freq, beat, glow, face}` — safe many-per-frame)
- `props/*.png` | generated image props (e.g. ml_robot, ml_cat, ml_net) — `<img>` layers with alpha

## backgrounds — full 1280×720 scene SVG, `Assets.backgrounds.<fn>(t)`, seek-safe
- `backgrounds/park.js` | `park(t)`
- `backgrounds/jungle.js` | `jungle(t)`
- `backgrounds/*.png` | generated image scenes (e.g. ml_room 1472×2624, use as cover layers)

## lib
- `lib/engine.js` | clock, timeline, stage renderer, confetti, recorder (MediaRecorder-era previews) | don't duplicate its job in video projects — HyperFrames owns playback/render

## video_kit — shared HyperFrames video runtime
- `video_kit/kit.js` | scene runtime: injects shared CSS, steps stateful rigs (rebuild on seek-back), builds GSAP camera/bubble/pop/caption timeline from CONFIG, hf-seek wiring | `VideoKit.register({...})` | API documented in file header | deterministic
- `video_kit/gsap.min.js` | vendored GSAP (single copy for all video projects) | loaded via `assets/kit` symlink | — | —
- `video_kit/init.js` | scaffold: `node 01_assets/video_kit/init.js <id> [dur]` → `02_projects/<id>_hf/` with symlinks + stubs | — | — | —
