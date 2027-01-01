---
name: character-animation
description: Use when creating or revising a character (from a reference SVG, e.g. adult or kid) in 01_assets/characters/ — metadata, reference-SVG rig, shared hand rig, dynamic eyebrows, live preview with skeleton, and smooth procedural animation.
---

# Character Creation & Animation

Characters are metadata + persona files that delegate drawing to a rig. The current cast uses the reference-SVG rig (`rigs/reference_adult.js`, with shared hands from `rigs/hand.js`) and the kid rig built from the same artwork (`rigs/reference_kid.js`). Load `05_references/characters/<reference>.svg` artwork closely; never force the art into generic proportions.

Read `01_assets/characters/adults.js`, `kids.js`, their `*_options.js`, `rigs/reference_adult.js`, `rigs/reference_adult_side.js`, `rigs/reference_kid.js`, `rigs/hand.js`, and `rigs/man_hair.js` first.

### Kid rig = adult artwork, kid proportions (current path)

`rigs/reference_kid.js` does **not** redraw anatomy—it reuses the adult reference parts with two transforms, so face/hair/hands/clothing detail match the adult 1:1 (never hand-draw a "cartoon kid"; the toddler-drawing look was rejected):

- Body/limbs at `K=0.24` (adult `.33`), head scaled `HEAD_R=1.5` around the neck pivot → ~3.3 heads tall, big-head kid.
- Head art = adult `P.head*` moods; hair = adult `man_hair`/`woman_hair` libraries (same VARIANTS); hands = `hand.js` at `HS=0.58` ref scale; torso/pelvis/shoes = adult `P` parts recolored.
- Load order is mandatory: `hand.js` + `man_hair.js` + `woman_hair.js` + `reference_adult.js` **before** `reference_kid.js` (kid reads `Assets.rigs.reference_adult.ART/GEOM/face`).
- `reference_adult.js` exports `ART` (P parts), `GEOM` (joints), `face` (`browTargets`, `browArt`) for reuse.
- `Assets.rigs.reference_adult.ART` part bboxes (ref coords): head `x346–586, y126–497`, torso `x308–630, y437–915`, pelvis `x319–621, y763–1030`, shoes `y1636–1824`, ~147×186 each.

---

## 1. Reference-SVG character (current path)

### Inspect the SVG
- Parse with Python `xml.etree.ElementTree`; list named groups (`avatar`, `emotions`, `arms`, `hands`, poses).
- Render individual groups to PNG (`qlmanage -t -s 600 -o /tmp/refimg file.svg`) and view them to identify parts.
- Compute bounding boxes of parts with a small path parser; group by `style="fill:#..."` to identify skin/hair/shirt/pants/shoes.

### Character file + preview
1. Create `<ageGroup>_<age2>_<name>.js` (e.g. `adults.js`) with metadata: `rig`, `name`, `age`, `ageGroup`, `gender`, `ethnicity`, `style[]`, `heightCm`, `weightKg`, `palette`, `features`.
2. `make(opts)` resolves view + merges overrides (keep identity/persona in this file only):
```js
views:{front:'reference_adult',side:'reference_adult_side'}, key:'adults',
make(opts={}){
  const rig=(this.views&&opts.view&&this.views[opts.view])||this.rig;
  return Assets.rigs[rig].make({...this.palette,...opts.palette},{...this.features,...opts.features},opts);
}
```
3. **Gender + hairstyle options** (`features.gender` + `features.hair`) live in `rigs/man_hair.js` (`Assets.rigs.man_hair = {VARIANTS, NAMES}`, 16 male styles) and `rigs/woman_hair.js` (`Assets.rigs.woman_hair`, 13 female styles: straight, wavy, bob, bangs, sideswept, curly, pixie, ponytail, twintails, bun, spacebuns, braids, afropuff; same `{VARIANTS, NAMES}` shape, no z:'back'). The rig picks the library by `feat.gender==='female'`; male default hair `'curly'` = baked head shape, female default `'straight'` (kid defaults: `'short'` / `'bob'`). The live stage shows **Gender** (man/woman) + **Hair** selects; changing gender resets hair to that gender's default and refills the list. Both hair scripts must load before the rig in previews/projects. Body/face art is currently shared (gender switches hair only). Kid `kids_options.js` narrows the lists to kid-appropriate styles via `optionsBy` + `follows`. 4. **Custom options live in `<char>_options.js`** (`Assets.characterOptions.<key>`): `{character, palette:[{key,label,swatches[]}], presets:[{name,palette}], features:[{key,label,options|optionsBy+follows,defaults}]}`. `preview.js` renders the Custom panel generically (preset buttons + swatches) **and** feature selects driven by the `features` schema, passing `{palette, features}` overrides to `make(opts)`; never hardcode character colors in preview.js. Load `<char>_options.js` before the character + preview in the character preview page.
5. **Palette overrides:** `reference_adult.make(palette, features)` remaps `skin, hair, shirt, pants, shoe`; gradients, blush/shading, hand rig skin palette and pant gradient follow automatically. Keep the default art colors as fallback.
6. **Persona lives in the character JS** (`persona:{role, summary, traits[], likes[], dislikes[], voice, catchphrase, dos[], donts[]}`) as the single source of truth; `preview.js` renders it in the live-stage side panel and sheet header. Never keep a separate roster doc.
7. **Same session:** add `<file>_preview.html` via `CharacterPreview.init({defs:[Assets.characters.<name>]})` (e.g. `adults_preview.html`) and add nav links on every sibling `*_preview.html` (characters, rigs, backgrounds, hand rig).
8. Verify with `node --check` + mood/pose/loop render harness + open the focused preview page.

### Build / revise a reference rig (`rigs/<ref>_adult.js`)
- Keep the artwork in its reference coordinates and map into the standard 420×670 rig box at the end:
  `const K=0.33, TX=210-cx*K, TY=670-groundY*K;` output wrapped in `<g transform="translate(TX TY) scale(K)">`.
- Extract exact path strings from the SVG, embed as `P.parts` strings. Split layers: shadow, pelvis, torso, head, emotion heads, shoes, legs/arms generated procedurally.
- **Layer order:** shoes/socks → pants legs → body group (`pelvis` → `torso` → `head` → `arms` → skeleton overlay), so the shirt overlaps the pants top and arms wave in front.
- **Legs:** IK tubes from moving hips to ground-planted ankles (`stroke-linecap="butt"`), flat rounded cuff band as accent; exact shoe glyphs translate with foot lift, stay flat.
- **Pants gradient:** pelvis + both leg tubes share one `userSpaceOnUse` waist→ankle gradient (`url(#uid_pants)`) starting at the waist color; cuffs keep their own per-shape gradient as the accent.
- **Arms:** spring hand targets `hx/hy`, 2-bone IK (`L1=214`, `L2=216`, elbow outward), quadratic sleeve tube with a round shoulder cap, butt end, and a squared cuff band overlapping the hand root. Wave = hand-target oscillation + wrist flick applied after springs (never lagged), not rigid shoulder rotation.
- **Head/face:** reference emotion heads swapped by mood; blink eyelid overlays + lash curves; talk mouth overlay on the neutral head; look via small head offset; nod/shake springs. **Mouth placement:** reference mouths sit close under the nose — `shiftMouths()` lowers every mouth shape (`MOUTH_DY`) and `TALK_Y` follows the same offset; re-check in zoomed face crops when editing.
- **Dynamic eyebrows (mandatory):** the reference art bakes the *same worried brow pair* (inner ends raised) into `head/head_netral/head_kaget/head_tertawa/head_marah` — neutral reads anxious and anger/surprise never move the brows. `stripBrows()` removes those baked paths at load; `browTargets(mood, talking)` + `browArt(dyL,tiltL,dyR,tiltR)` draw springy stroke brows per mood (adult coords: base y≈288, centers x≈425/507, width 21, stroke 7.4): neutral relaxed, senang lifted ~4, kaget raised ~18, marah inner-down tilt ±20°, sedih inner-up tilt ∓19°, bingung one brow raised, tertawa lifted ~8. Brows spring `(200,18)` with a small idle breathe; talking adds −2.5 lift. Never re-introduce baked mood brows in new head art.
- **Springs:** hands `(150,21)`, wrist `(110,15)`, crouch `(260,24)`, lean `(90,13)`, tilt `(80,12)`, head `(320,20)`, look `(200,26)`. Apply `air`/jump offset **rigidly after springs** (never twice) and sub-step `dt > 1/60`.
- **Attachments:** head transform is LOCAL to the body group; sleeves overlap the shoulder inside torso; cuff overlaps hand root; pants cuff overlaps sock/shoe top.
- **Skeleton overlay:** `A.S.bones=true` draws joint guides in the rig's own coordinate space (pink root/spine `#e5484d`, blue bones/joints `#2f6fed`) using the same IK/joint math as the drawing (spine, shoulders, elbows, hands, hips, knees, ankles, head). All rigs must support it for the preview toggle.
- Actor API: `S` state (`mood`, `pose{l,r}`, `loop`, `talkUntil`, `jumpAt`, `nodAt`, `shakeAt`, `bones`), `t`, `f`, `step(dt)`, `draw(f)`, `pos`.

### Shared hand module (`01_assets/characters/rigs/hand.js`)
- Skeleton hand: 4 three-segment finger chains + 3-segment thumb, palm path, FK joints, pose presets (`open`, `relax`, `closed`, `wave`, `thumb`, `peace`, `point`, `ok` with thumb IK, `bottle`, `grip`, `pinch`, `punch`, etc.), smooth pose interpolation (`clonePose`/`mixPose` including `rot` + bottle), `frameArt`, `drawHand`, `makeActor` (`wave`/`wiggle`/`breathe`/`wrist`/`none`).
- Wrist: `WRIST=[200,345]` finger-chain root, `WRIST_MID={x:200,y:372}` bend pivot; forearm stub merges into palm. `opts.wrist`/`S.wrist`/`anim:'wrist'` bend around the wrist; wave splits whole-hand sway + small wrist bend so it stays attached. `opts.bones` overlays the hand skeleton.
- Palettes: keys `tip, mid, deep, shade`; character rigs derive these from character `skin` (currently tip = skin lightened only 10% so hands stay close to face color, not washed out).
- Load `rigs/hand.js` before `rigs/reference_adult.js` in previews/projects. Preview: `hand_preview.html` (animated stage + pose cards + skeleton toggle).

---

## 1b. Side-view rig (`rigs/reference_adult_side.js`, v2)

- Art source: `#side_stand` group in `14475313_2021flat_27.svg` (facing left; bbox x≈1694–1827, y≈974–1807). Map to the standard box with `K=0.62, TX=210-1760.4*K, TY=670-1824*K`.
- **Art parts are built once per actor** (`paint()` maps `style="fill:#hex"` → per-color gradient urls registered in a `grads` map; no per-frame string rewriting). Back limbs reuse the same paths with darker palette tones (`pantsB/shirtB/skinB`).
- **Key points:** shoulder `(1781,1152)`, elbow `(1806,1256)`, wrist `(1802,1364)`, baked bone rest directions `UPPER0=-13.5, FORE0=2.1`; hips `(1758/1774,1372)`, `LEG=165.5`, ankle base y=1700 (near x1764 / far x1788), shoe pivot `(1774,1718)` with sole contacts `TOE(-55,87)/HEEL(32,87)`; head pivot `(1750,1148)`, pelvis pivot `(1760,1350)`.
- **Arm mapping (anatomical, both rigs):** `pose.l` = the character's LEFT arm, `pose.r` = the RIGHT arm — consistent across views. Front rig: left arm = screen-right (mirrored draw at x614), right arm = screen-left (x318). Side rig: a left-facing character shows their LEFT side, so the near (visible) arm = `pose.l` and the far arm behind the torso = `pose.r` — strict, no fallback.
- **Arms use WORLD directions (0=down, 90=forward, 180=up)** in a `POSES` map; `armSvg` converts to per-joint rotations (`ts=u-UPPER0`, elbow `te=f-FORE0-ts`). With hand.js loaded, **every pose renders the front-view hand** (`TOGETHER` fingers-together at rest, `closed` loose fists while running, gesture presets for up/wave/thumbsUp/peace/ok/point), morphing smoothly via `mixPose`; the hand is drawn at the wrist with `rotate(f+180+h+w+poseRot) scale(-.27,.27)` (mirrored: back of the hand toward the camera on the near arm) and the forearm sleeve covers the wrist. Without hand.js the baked drawn hand is used. Far arm gets a small offset so both hands read.
- **Legs:** 2-bone IK (`ik()`, knee always bends forward −x) + a tapered pants silhouette path around the chain with a hip disc; the cuff sits `HEM=27` up the shin so the sock shows below it; planted-foot gait function `gait(u,duty,stride,height)` returns x/lift/sole-pitch with velocity-matched swing; the ankle is raised by the rotated sole contacts so tilted feet never sink through the floor; `stance` blends shared-track walking vs apart standing.
- **Loops** (`jalan/run/joget`) cross-fade via spring weights and one phase accumulator (cadence changes never jump). Jump: crouch → airborne arc with knee tuck → landing squash, applied rigidly to the body group (head/neck attached).
- **Face:** per-mood procedural mouths drawn as strokes/lids — smile teeth senang, hinged `open2()` laugh tertawa, o-shape kaget, stroke mouths sedih/marah/bingung/netral — plus per-mood brow strokes, lowered lids (marah/sedih), laugh-eye arcs (tertawa), blink lash, and stepped lip-sync for talking (`seq` of mouth openings at 9fps). A **procedural neck** stretches between the head transform (`onHead()`) and the fixed collar with a trim stroke; neck shadow/lid/mouth fills use gradients registered at make-time (draw-time `grad()` calls land after `DEFS` is baked — pre-register them).
- **Skeleton:** `A.S.bones` draws white-dot joint chains (pelvis→chest→neck→head, both arms, both legs) from `f.joints` (world space); far limbs at 50% opacity.
- Preview: `reference_adult_side_preview.html` (focused rig page) and the View select on `adults_preview.html` via `def.views`.

---

## 2. Rig keypoints (reference_adult, reference coords, K=.33)

| Keypoint | Value |
|---|---|
| Ground / shadow | ground y=1824, shadow y=1824–1874 |
| Ankles L/R | `(384,1645)` / `(553,1645)` |
| Hips L/R | `(402,985)` / `(535,985)` |
| Pelvis / waist | pelvis path y 763–1030, waist ~y 900 |
| Torso / shirt | bbox x308–630, y437–915 |
| Shoulders L/R (arm roots) | `(318,500)` / `(614,500)` (mirrored around x=466 via `932-x`) |
| Arms | IK `L1=214`, `L2=216`, elbow outward |
| Wrists / hands | rest `(354/578,915)`, up `(191/741,145)`, wave `(166/766,255)`, hips `(296/636,790)` |
| Neck / head pivot | neck base y≈445–486; tilt pivot `(466,445)` |
| Face anchors | eyes `(427,305)/(506,305)`, nose ~`(466,335)`, talk mouth `TALK_Y` (352 + `MOUTH_DY)`; brows: stroke arcs base y≈288.2, centers x≈425.2/506.8, half-width 10.5, stroke 7.4 |

Rules for the skeleton:
- **Draw order:** shadow → shoes → legs+pants cuffs → body group (`pelvis` → `torso` → `head` → `arms` → upper skeleton) → lower skeleton.
- **Gradients (Rule 14):** every filled shape uses a unique-id gradient (`applyGradients` in `reference_adult.js` collects fills and emits per-instance defs; thick tube strokes like sleeves/pants also use gradient strokes). Only strokes, text, eye dots, and skeleton debug lines may be solid.
- **Mouth separation:** all head-art mouths (base head, neutral, surprised, laugh teeth/tongue, sad, angry, confused) shift down via `shiftMouths()`; keep talking mouth aligned with the same offset.
- New rig → `<rig>_preview.html` + nav links + document its `KEY` points in the rig header; verify zoomed preview has no gaps at ankles/hips/shoulders/neck during walk/jump/wave.

## 3. Live preview (`01_assets/characters/preview.js`)
- Each character/rig page gets an interactive stage: mood buttons (`netral, senang, kaget, sedih, marah, tertawa, bingung`), left/right hand pose selects (`down/relax/up/wave/hips/thumb/peace/ok/point`), loop (`idle/walk/run/dance`), **View** select (front/side when `def.views` has both and both rig scripts are loaded), Jump/**Walk**/**Run** one-shot gait bursts (auto-return to the previous loop)/Nod/Shake triggers + sustained **Talk** toggle, **Skeleton** toggle, **Auto play**, speed slider, Reset.
- If the character has `Assets.characterOptions[key]`, a **Custom** panel shows palette presets + swatches; clicking rebuilds the actor with `{palette}` overrides while preserving mood/pose/loop/skeleton. A view/custom change must keep the active settings.
- Below the stage: static pose sheet (expressions/hands/body). Keep the sheet working when changing rig APIs or preview options.
- Skeleton toggle requires the rig to honor `S.bones` in `draw()`.

## Validation checklist

- [ ] `node --check` rig + character files
- [ ] all mood × pose × loop × talk/jump/blink render valid SVG (no `NaN`/`undefined`, balanced tags, all `url(#id)` refs defined)
- [ ] eyebrows move per mood (kaget raised, marah inner-down, sedih inner-up, bingung asym) and neutral reads relaxed, not worried; no baked brow paths left in head art
- [ ] rest pose matches the reference artwork (compare rendered crop)
- [ ] zoomed frames: no gap at neck/shoulders/wrists/hips/ankles; mouth clear of nose; cuffs overlap hand/sock
- [ ] gradients: no unintended solid fills; unique ids per instance; palette overrides recolor hair/shirt/pants/shoes/hands
- [ ] skeleton toggle draws joints aligned on all poses/loops
- [ ] front + side views both load and switch cleanly; custom presets/swatches recolor skin/hair/shirt/pants/shoes (including side rig + hands)
- [ ] preview page + nav links + JS persona rendered in the preview updated
- [ ] any video project that loads changed assets checked too
- [ ] new preview pages load only the asset file(s) they need (+ folder `preview.js`), following the documented load order for rig dependencies

## Rules that apply

- **Rule 20/21:** visual quality & user approval outrank metrics; incremental edits, preview after each change, revert ugly results.
- **Rule 17:** anatomy attachments — parts must overlap/weld and stay in the same transform group; verify zoomed frames.
- **Rule 14/Palette:** flat + subtle gradients, project pastel palette.
- **Rule 10:** JS ↔ preview sync mandatory; every character has a focused preview + nav link.
