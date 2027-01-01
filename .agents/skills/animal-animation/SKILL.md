---
name: animal-animation
description: Use when creating or revising flat procedural animals in 01_assets/props/animal_side.js (body anatomy, legs/gait, face parts, colors, preview entry). Keeps every animal visually consistent and correctly animated.
---

# Animal Animation (01_assets/props/animal_side.js)

Files: `animal_side.js` = side-view animals + flying bird/butterfly (facing left); `animal_front.js` = front-view animals (facing the viewer, two eyes, e.g. `butterflyFront`) — front functions register as `<name>Front`, e.g. `sheepFront`.

Flat, no-outline, procedural animals. Every animal is a pure function of `t` and follows the same
anatomy recipe so the whole set looks like one family.

## Signature

```js
function bear(x, y, s, flip, t)
```

- `x, y` = ground point (feet at y=0 local), `s` = scale, `flip` mirrors, `t` = seconds.
- Default **facing LEFT**: head at `-x`, tail/rear at `+x`.
- Returns an SVG string. No outlines; 2-tone shading via darker fills.
- Registered with `Object.assign.call(Object, Assets.props, {...})` in the closure at the bottom of the file.

## Palette

Reuse the project palette (see AGENTS.md) plus per-animal tones, e.g.:
body `#E8B84B` / patch `#C9862E`, teal elephant `#8FBFC0` / `#7FB0B2` / pink inner `#E8A0A0`,
bear `#9C7350` / `#845D40` / muzzle `#D8B896`, eye/nose dark `#22335C`, cream `#FBF3E4`.
Depth: far legs = `legDark` (darker), near legs = `leg` (base).

## Walk cycle (slow, supple, 4-beat quadruped)

```js
function quadrupedGait(f) {
  return [Math.sin(f), Math.sin(f + Math.PI*1.5), Math.sin(f + Math.PI), Math.sin(f + Math.PI*0.5)];
}
```

- Speed: `f = (t||0) * freq` with **freq 3.2–4.5** (calm, slow). Never faster than ~5.
- Body bob: `bob = Math.sin(f+phase)*1.2` (or `Math.abs(sin)*2` for hop-feel).
- Legs are **supple quadratic tubes**, never straight rectangles:
  `tube(\`M${lx} -legLen Q${kx} ${ky} ${lx2} 0\`, 10, color)` with `kx = lx + sw*6`.
- Four legs at `lx` under the body: 2 front (-x side), 2 hind (+x side).
- Depth layering: draw **far legs [0,2] first (legDark)** behind, then body, then **near legs [1,3] (leg)** in front.
- No hooves / shoes — legs end at the ground line.

## Anatomy z-order (follow exactly)

1. Far legs (2, `legDark`)
2. Tail at rear (+x) — thin stroke with tuft, gentle sway `Math.sin(f*0.6)*16`
3. Neck welded into the body (path overlapping body; used as stripe clip)
4. Body ellipse (rx ~30–40, ry ~19–22)
5. Near legs (2, `leg`)
6. Mane / stripes via `<clipPath id="${uid}...">` — **unique uid per call**: `const uid='z'+(++AID.n)`
7. **Ears / horns — drawn BEFORE the head ellipse** so their bases are covered by the head (attached, no seam). Base points must lie inside the head ellipse.
8. Head ellipse at the top of the neck (`hx, hy` variables so swaying neck moves the whole face together)
9. Muzzle ellipse at front-left of head (light tone), overlapping the head edge
10. Nose: small dark ellipse at muzzle tip; Mouth: short dark smile curve under the nose
11. **Eyes — count follows the face angle:**
    - **Side-profile angle** (animal seen from the side, e.g. bird flying, walk in strict profile): the eyes sit left/right on the face, so only **ONE eye** is visible — draw it near the front of the face, above the muzzle.
    - **3/4 angle** (head turned slightly toward the viewer, as in sheep/bear/elephant/lion/fox/giraffe/zebra): **TWO eyes**, symmetric about head center, above the muzzle.
    - Eyes are `<ellipse>` (never `<circle rx>`), `rx ~1.7–2.4`, `ry = r * blink(f/freq, seed)` with
      `blink = (t,seed) => ((t+(seed||0))%3.7 < 0.11) ? 0.1 : 1`.
    - Never draw two eyes side-by-side on a pure side-profile head, and never one eye on a 3/4 face.
12. Small patches (rx 3–4) on body/neck — keep them small

## Hard-won rules

- **No sharp corners / solid angles.** Ears, snouts, noses, tusks and patches must all be soft/rounded.
  Prefer ellipses and curves; when a triangle is needed (ears, snouts), round every corner with
  `stroke-linejoin="round"` + a same-color `stroke` (2–4px) — e.g. `<path d="..." fill="${body}" stroke="${body}" stroke-width="4" stroke-linejoin="round"/>`.
  A pointy solid angle is a defect.
- **Layer order for face parts:** nose and mouth are drawn AFTER the muzzle/face (on top); the trunk/nose
  is drawn after the head (in front of the face) with a distinct color; ears/horns are drawn BEFORE the head
  so their bases tuck behind it.
- Facing LEFT everywhere (giraffe/zebra/neck must lean left; muzzle on the left edge of the head).
- Neck bottom must sit **inside** the body ellipse (welded). Head center = neck top.
- All face parts use the same `hx, hy` (including sway `+nw*1.2`) so nothing detaches when the neck sways.
- Preview: add the LIB entry to the focused page `01_assets/props/animal_side_preview.html` — `cat:'animals'`, `x=0` (centered), `ground:true`,
  `dy` chosen so feet land on the ground shadow (approx 46–100 by animal height, `scale` fits card 210px).
  Front-view animals go in `animal_front.js` + `animal_front_preview.html` (names `<name>Front`).
- No `Math.random`; deterministic speckles via `dots()`.
- After any edit: `node --check 01_assets/props/animal_side.js`, reload preview (`?v=N` cache-bust),
  filter category **animals**, verify all 9 side-view animal cards render with working blink/gait (including `butterfly`), plus the `butterflyFront` card in `animal_front_preview.html`.

## Attachment rule (anatomy)

Every part must be attached: ear/horn/eye bases sit inside or overlap the head; neck/trunk/snout welded into the parent silhouette; legs overlap into the torso (draw base behind/inside body); wings root at the shoulder/thorax; tail base tucked inside the body. Animated parts rotate around the joint in the same `<g>` as their children so nothing detaches at any frame. Check zoomed preview: no gaps or floating parts. (AGENTS.md Rule 17.)

## Limb counts & clean detail

- Quadrupeds: 4 legs (2 front + 2 hind; hind legs visible wider/behind in front view). Birds: 2 legs + 2 wings — toes are not extra legs. Insects: 6 legs; butterflies: 4 wings + 2 antennae. Verify the count in preview.
- Keep detail clean/minimalist and cute: big simple eyes with optional tiny catchlight, small nose/mouth, optional blush; one shade shape + one highlight shape + 2–4 accent marks per animal/region. Never stack fur/feather lines, mane strands, whisker clusters or layered cheek tufts. Delete any stroke that does not add shape/expression (AGENTS.md R18–R19).
- Fills must use subtle SVG gradients (never flat solid `fill="#..."`) for every filled shape — one unique-id gradient per palette color (AGENTS.md R14).

## Preserve what works (avoid ugly rewrites)

- Before changing an animal, open its focused preview and note the current cute/working look as baseline.
- Change one thing at a time; reload preview after each edit; compare at normal card size. Revert any change that looks uglier, less recognizable, or noisy.
- Do not mass-rewrite an existing animal from a review/score list in one pass. Scores are guidance; visual cuteness/readability wins (AGENTS.md R20–R21).
- Never add strokes, gradients or fur/feather detail just to raise a metric. Keep approved silhouettes, palettes and motion feel unless the user asks for a restyle.

## Dual angle requirement

Every animal needs BOTH views: side in `animal_side.js` (`<name>`) and front in `animal_front.js` (`<name>Front`), matching palette, markings and idle animation. Register a LIB entry on both focused previews. Flying animals: `bird`/`birdFront`, `butterfly`/`butterflyFront`.

## Checklist for a new animal

- [ ] faces left, tail at rear, neck welded into body
- [ ] 4 legs: far (dark) behind, near (base) in front, slow 4-beat gait, no shoes
- [ ] ears/horns drawn before head with bases inside head ellipse
- [ ] 2 blinking eyes above muzzle on head; muzzle + nose + smile attached front-left
- [ ] patches small; stripes clipped with unique `uid`
- [ ] registered in `Assets.props` return + preview LIB entry (Rule 10)
- [ ] front-view counterpart in `animal_front.js` + `animal_front_preview.html` LIB entry (Rule 16)
- [ ] enough curved detail paths (Rule 15) but clean/minimalist, no clutter (Rule 19)
- [ ] correct limb count for the species (Rule 18: quadrupeds 4 legs, birds 2 legs + 2 wings)
