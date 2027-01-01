# Animation Project — Conventions & Rules

Kids' YouTube animation pipeline: procedural SVG characters + elements, previewed in HTML, recorded to video.

## Stack

- Plain HTML/CSS/JS. No build step, no frameworks. Preview pages open directly from disk.
- Rendering: every frame is a procedural **SVG string** drawn to `<canvas>` via `Engine.stage` (`01_assets/lib/engine.js`).
- One shared clock: every animated function takes `t` in **seconds**.

## Animation style

- 2D **flat design with gradient color**: elements use subtle SVG gradients instead of flat solid fills for their main/large shapes (see Rule 14), plus 2-tone shade/highlight shapes; no outlines; pastel palette sampled from `05_references/characters/`.
- Technique: **procedural sinusoidal animation** — all motion is a pure math function of `t` using `Math.sin`, plus **spring physics** for character follow-through. No keyframes, no CSS animation, no easing libraries.
- Terminology: this is **procedural animation** (code-driven), *not* classical **rubber hose** (1920s jointless noodle-limb style). Tube limbs + springy bounce borrow some rubber-hose feel, but limbs keep a soft bend and motion stays math-smooth.

## Image generation (dev helper)

Static art can be generated as PNG with **Agnes Image 2.5 Flash** instead of hand-coding large procedural SVG — cuts code size and tokens. Good candidates: full backgrounds/scenes, static props, thumbnails, reference sheets. Keep procedural SVG for animated rigs (`01_assets/characters/rigs/`) and anything that must animate as a function of `t` (`props/`, animals, confetti), unless the element is a static image layer.

### API

- Endpoint: `POST https://apihub.agnes-ai.com/v1/images/generations`
- Model: `agnes-image-2.5-flash`
- Auth: `Authorization: Bearer <API_KEY>`
- Key: `sk-b110ZbFWiXi5lq0VfqHUOyGhriehA3N6ipb3lSp3KB7oNsUz` (or set `AGNES_API_KEY` in the environment / `.env` to override).
- Dev/local helper only: never ship the key or call the API from shipped previews, stories, or runtime code.

### How to generate

```bash
npm run gen:image -- --prompt "your prompt" --out 01_assets/backgrounds/foo.png --size 2K --ratio 16:9
```

- `--size` = `1K|2K|3K|4K`; `--ratio` = `1:1|3:4|4:3|16:9|9:16|2:3|3:2|21:9`.
- Generation can take 10 to 60s.
- If `gen:image` script is not present, POST the same model/prompt/size/ratio to the endpoint with curl or a small local Node script.

### Output paths & usage

- Backgrounds / scenes: save PNG in `01_assets/backgrounds/<name>.png` (draft first in `05_references/generated/` if exploring). Generate `16:9` for 1280×720 scenes; pref `2K` or higher for crisp recordings.
- Transparent props: generate the object isolated on a plain solid background, remove the background (alpha), then save PNG in `01_assets/props/`.
- Thumbnails / covers: `03_thumbnails/`.
- Use the PNG directly from preview HTML, background previews, or `02_projects/<id>/project/index.html` (`<img>` / CSS / canvas) with a descriptive `alt` attribute. Focused previews load only the image they need.

### Prompt rules

- Match the project palette + flat-design-with-subtle-gradient look (see Palette below), soft rounded shapes, no outlines.
- 16:9 scene prompts: describe foreground / midground / background layers and empty space for character staging; no text, watermark, logo, signature, or frame border.
- Prop prompts: single centered object, flat solid background colour for easy cutout, consistent light from upper-left.

### Replace + remove old code

When a generated PNG replaces a procedural background:

1. Add the PNG + update `<name>_preview.html` (and its LIB/nav links per Rule 10) to display it.
2. Update every `02_projects/*/project/index.html` / story that loaded the replaced file.
3. Delete the replaced procedural background JS and its old preview LIB entry in the same session. No dead/duplicate code kept.

## Rules (follow for every new character/element/prop)

1. **Pure functions of t.** Rendering must be deterministic: no `Math.random` at draw time — use seeded patterns (see `dots()` in animal_side.js).
2. **Frequencies are radians/second.** For a seamlessly looping scene, every frequency must be an integer multiple of `2π/loopLength`. Prefer keeping ambient clocks continuous (never wrap them) and only wrap `t` for pop/entrance effects.
3. **Characters (rigs):** use `spring()` for follow-through (hair, head lag, backpack). Rigid motions that must never lag (jump air offset) are applied *after* the spring, not through it.
4. **Props/elements:** direct `sin()` motion with small ambient amplitudes (2–6px). Everything animates gently all the time — no prop is a static drawing.
5. **Walk cycles:** diagonal leg pairs — phases `0, π, π, 0` (front-left + back-right, then front-right + back-left). Leg frequency ≈ 8 rad/s; body bob at 2× the leg frequency, using `Math.abs(sin)` so the bounce only goes up.
6. **Entrance/pop effects** belong to the story timeline (`Engine.popIn` in story.js), never baked into the element itself. Elements should render fully visible by default.
6b. **Eye visibility vs face angle:** if the face is seen from the side (profile angle), the left-right eye pair shows as **one** eye; only a 3/4 face shows two eyes. Same principle for any paired feature (ears, wings) — draw only what the camera can see.
7. **Never bake scene positions inside props.** Props take `(x, y, scale, flip, t)`-style params; optional params may default to a scene position (e.g. `y=700`) for story convenience.
8. **New element = new registry entry.** After adding a function to a props file, add one LIB entry in the matching `preview.html` so it appears in the filterable catalog.
9. **Determinism matters for recording:** the recorded video captures whatever the preview shows — if it stutters in preview, it stutters in the video.
10. **JS ↔ preview sync (mandatory).** Every animated JS file has its own focused preview page directly in the same folder (there is no all-in-one preview page). In the same session:
    - new animated JS file → create `<file>_preview.html` next to it loading only `../lib/engine.js` + that file + the folder shared renderer `preview.js` (+ LIB/defs array), and add a nav link on the sibling `*_preview.html` pages;
    - props function added/renamed → add/update its LIB entry in `<file>_preview.html` (`PreviewPage.init({lib})`);
    - new character → `<character>_preview.html` with `CharacterPreview.init({defs:[Assets.characters.<character>]})` (e.g. `adults_preview.html`); new rig → `<rig>_preview.html`;
    - character casting metadata AND `persona` live in the character JS (single source of truth); `preview.js` renders the persona panel — never create a separate roster/persona markdown doc;
    - background function added → add one LIB entry in `01_assets/backgrounds/<file>_preview.html` (`BackgroundPreview.init({lib})`); new background file → its own `<file>_preview.html` + `backgrounds/preview.js`;
    - changed signature → update the LIB entry draw call;
    - video projects (`02_projects/*/project/index.html`) that load the changed file must be checked too.
    Previews must render 100% of what exists in `01_assets` — a missing card/sheet means the sync is incomplete. Verify by opening the focused page and counting the entries.
11. **No sharp corners (no solid angles).** All shapes must be soft/rounded — ears, noses, snouts, tails, patches, tusks. For triangular shapes (ears, snouts, small noses) round every corner with `stroke-linejoin="round"` plus a same-color stroke (2–4px), or rebuild as a curved path. A pointy solid angle is a defect.
12. **Detail via curved paths, not primitives.** Defaulting to circles/ellipses/rounded rects makes detailed elements look generic and toy-like. When an element needs realism or character (bushes, rocks, grass, foliage, flowers, clouds, trees, props), draw a deliberate silhouette with curved SVG `<path>`s instead of stacking primitives:
    - **Foliage/bush:** scalloped/lumpy silhouette path + lower shade path + individual leaf paths + optional sprig; never a pile of circles.
    - **Rock:** irregular polygon with rounded corners via a `roundedPath(pts, r)` helper (`Q` at every vertex — see `nature.js`), plus shade facet, light facet, moss patch and crack lines.
    - **Grass:** tapered curved blade paths (base→bent tip with a small rounded tip `Q`), varied heights/colors/layers — not thick round-cap strokes only.
    - **Flower/leaf:** petal and leaf paths (`C`/`Q` curves with a subtle vein), curved stem.
    - **General:** vary proportions/asymmetry, add 2-tone shade shapes and 2–4px accent details (leaves, cracks, moss, veins). Keep every corner softened per Rule 11. Use true circles/ellipses only where the real shape is round (eyes, berries, flower centers, coconuts) or for tiny accents. Character rigs stay clean and soft; environment/nature props get path-based detail. Reuse helpers (`roundedPath`, `blade`) instead of duplicating path math.
13. **Reusable elements first.** Before drawing a visible element (butterfly, bird, palm tree, flower, rock, cloud, leaf, etc.), check whether it already exists in `Assets.props` (and `Assets.backgrounds`). If it can be placed/moved/recolored independently or appears in more than one scene, it belongs as a reusable prop in the matching `01_assets/props/<theme>.js` with a preview LIB entry (Rules 8 & 10) — never hard-code a second copy inside a story (`story.js`). Backgrounds keep only depth-locked scene ambience inline (sky/gradients, sun, distant treeline, ground, horizon grass/flowers); movable scene elements (butterflies, palms, bushes, foreground props) are called from props. A background that depends on a prop file must load it in its focused preview (`<script src="../props/<file>.js">` before the background file) and in every video project that loads the background; background previews then load only their required files, not the whole `props/` folder.
14. **Gradient color for ALL fills — never solid color.** Every filled shape (characters, hands, hair, clothes, props, animals, nature items, background/scene objects, details) must use an SVG gradient fill (`<linearGradient>` / `<radialGradient>`), not a flat solid `fill="#..."`. Build subtle 2–3 stop gradients (light source top/upper-left → base shade) per palette color/material; 2-tone shade/highlight shapes may still layer on top. **Gradients must stay subtle and close to the existing palette/flat look** — never change an approved design color scheme, just replace each flat fill with a gentle gradient of the same color. Rules:
    - Put `<defs>` with the gradients inside the returned SVG string of the element (or the scene), and give every gradient a **unique `id`** so multiple instances/elements in one frame never collide (prefix with element name or use a counter like `Assets.__uid`, e.g. `butterflyWing${uid}`).
    - No solid fills anywhere: every colored shape uses `fill="url(#id)"`. Solid colors only for `stroke` lines/veins/outlines, text, and tiny eye/pupil dots — never for filled shapes. Reuse one gradient per palette color within an element (e.g. `uid+skin`, `uid+shirt`, `uid+hair`, `uid+hand`) instead of duplicating ids.
    - Reusable props that may be drawn multiple times in a scene must generate a fresh unique gradient id per call (counter), not a fixed shared id.
    - Characters: keep 2-tone shading on top of gradients; gradients stay subtle (pastel palette, ~10–20% light/shade shift) so the flat style stays clean.
    - Applies to all new and revised elements; when touching an existing element, upgrade its solid main fills to gradients in the same edit.

15. **Detail density — guard against too-simple elements (not a quota).** Do not ship an obviously minimal 1–3 shape element when it looks flat/toy-like in preview, but path counts are guidance, **not targets** — never add strokes or shapes just to raise a number. Rule 19 (clean, cute, readable) and what looks good in preview always outrank this rule. Add detail only when it improves silhouette, readability or charm; remove it if the result gets busier or uglier.
16. **Dual angles for animals.** Every animal must exist in both angles in the same session: side in `01_assets/props/animal_side.js` (`<name>`) and front in `01_assets/props/animal_front.js` (`<name>Front`), with matching palette/features/animation feel and one preview LIB entry each (`animal_side_preview.html`, `animal_front_preview.html`). When editing one angle, create/update the other angle in the same edit (flying: `bird`/`birdFront`, `butterfly`/`butterflyFront`).

17. **Anatomy attachments — no floating parts.** Every body part must visibly connect to its parent part; nothing may float or leave a gap. Requirements:
    - Ears, horns and eyes sit on/inside the head (ear base tucked behind or overlapping the head silhouette); wings root at the thorax/shoulder; antennae start from the head.
    - Legs connect into the torso/body (top of leg overlaps the body by a few px, drawn behind or in front per depth); arms/shoulders overlap the torso; tails root inside the body shape (base hidden behind the body).
    - Neck, trunk and snout are welded into the body/head with their base inside the parent silhouette.
    - When a part animates (ear wiggle, head tilt, leg gait, wing flap, tail sway), it rotates/translates around its joint inside the **same transform group** as its children, so attached parts never separate on any frame. Rigid pieces keep a fixed overlap; never rely on touching edges alone.
    - Check both angles in preview at zoom: no gaps at any animation phase, no part sliding off its attachment.

18. **Anatomy counts — analyze before drawing.** Before adding body parts, check the species anatomy and count every limb: quadrupeds (sheep, bear on all fours, elephant, lion, fox, giraffe, zebra) = **4 legs** (two front + two hind, hind peeking wider/behind in front view); birds = **2 legs + 2 wings** (toes/claws belong to one foot — never draw each toe as a separate leg); insects = **6 legs**; butterflies = 4 wings + 2 antennae (tiny legs may be omitted if done consistently in both angles); humans/kids = 2 arms + 2 legs; front view = 2 ears + 2 eyes, side view = 1 eye per side. Never add extra limbs or mistake toe strokes for legs; hidden limbs may be occluded, but the visible count must read correctly and left/right must be symmetric. Verify the count in preview before finishing.
19. **Clean, minimalist detail — no clutter; cute and readable.** Do not over-decorate with too much hair, fur, feathers, strands, or noisy repeated strokes — it makes characters look messy/ugly. Keep the flat style clean and cute: soft rounded silhouette + gradient/shade + **one** highlight shape + **2–4 intentional accents per animal/region** (a couple of fur/feather/leaf marks, one vein line, a few spots). Prefer subtraction: delete any stroke that does not add readable shape, expression, or a recognizable feature; never stack parallel fur/feather lines, repeated mane strands, whisker clusters, or layered cheek tufts on the face. Cute proportions help: big head, big simple eyes (optionally one tiny catchlight), small soft nose/mouth, optional blush dots. Balance Rule 15 (enough detail) with Rule 19: detailed but never busy — when in doubt, simplify.

20. **Visual quality & user approval outrank review scores.** Rules, scores and review advice are guidance, not commands. Never chase metrics (path counts, gradient counts, detail density) at the cost of cuteness, readability or an approved design. When a rule conflicts with how good the preview looks, keep the better-looking version and note the tradeoff. The user's aesthetic feedback is the final source of truth.
21. **Incremental edits — no blind rewrites.** When improving an existing asset (character, animal, prop, background): open its preview first and treat it as the baseline; make small targeted edits (one function/element at a time); reload the preview after each change and compare at normal preview size; if it looks worse, less recognizable or "ugly", revert that edit immediately. Do **not** mass-rewrite proven assets from a score/recommendation list in one pass. Big restyles require explicit user request; otherwise preserve proven silhouettes, palettes and animation feel.

## Structure

- `01_assets/INDEX.md` — one-line-per-file agent index of assets; read it before opening any asset JS, update it when adding files/functions.
- `01_assets/lib/engine.js` — clock, timeline, stage renderer, confetti, recorder (do not duplicate).
- `01_assets/characters/rigs/` — proportion systems (`reference_adult.js` reference-art adult front view, `reference_adult_side.js` side-view adult from `#side_stand`, `reference_kid.js` kid built from `reference_adult` artwork: body scale `.24`, head scale 1.5× around neck pivot, ~3.3 heads tall, adult hair libs, `hand.js` shared hand skeleton rig with pose presets / close-up `drawHand`, `man_hair.js` / `woman_hair.js` reusable hairstyle variants via `features.hair`, picked by `features.gender`). Load order: `reference_kid.js` needs `hand.js` + `man_hair.js` + `woman_hair.js` + `reference_adult.js` loaded before it; `reference_adult.js` needs `hand.js` before it; previews/projects using these rigs must load dependencies first.
- `01_assets/characters/adults.js` — generic adult character (name/key `adults`; gender man/woman planned as an option). `01_assets/characters/kids.js` — generic kid character (name/key `kids`, age 7, `reference_kid` rig, `features.gender` + `features.hair` styles). Named characters: `<ageGroup>_<age 2 digits>_<name>.js`. Casting metadata, `views` (front/side rig map), `persona` (role, summary, traits, likes/dislikes, voice, catchphrase, dos/donts) and `make(opts)` live in the JS file; the character preview renders the persona panel from it (no separate roster doc).
- `01_assets/characters/<char>_options.js` (e.g. `adults_options.js`, `kids_options.js`) — custom appearance schema (palette swatches per key + presets; optional `features` selects, incl. `optionsBy` + `follows` for parent-driven lists like kid hair by gender); `preview.js` renders the Custom panel and feature selects generically and passes `{palette, features}` overrides to `make(opts)`.
- `01_assets/props/` — one file per theme (birthday, animal_side, animal_front, objects, nature). Functions registered via `Object.assign(Assets.props, {...})` so load order never matters. Reusable scene props (palmTree, grass, bush, flower, rock) live in `nature.js`; side-view animals + flying `bird`/`butterfly` live in `animal_side.js`; front-view animals (incl. `butterflyFront`) live in `animal_front.js`; backgrounds call props for movable elements and keep only depth-locked ambience inline so previews stay light. Generated transparent PNG props also live here (`<name>.png`).
- `01_assets/backgrounds/` — full 1280×720 scene backgrounds (e.g. `park.js`, `jungle.js`). Functions registered via `Object.assign(Assets.backgrounds, {...})`; signature `fn(t)` returns a complete scene SVG string. If a background calls props, load the prop script in its preview and video projects. Generated PNG backgrounds also live here (`<name>.png`, used directly as image layers — see Image generation above).
- `.agents/skills/animal-animation/SKILL.md` — full anatomy/animation recipe for animals (legs, gait, face z-order, colors, preview checklist). Load it before adding or revising an animal.
- `.agents/skills/character-animation/SKILL.md` — character creation recipe (reference-SVG extraction rig path, shared hand rig, palette overrides, springs/IK, live preview + skeleton, validation). Load it before adding or revising a character.
- Focused previews (light on CPU — each loads only the asset file(s) it needs + the folder shared renderer `preview.js`; no all-in-one page):
  - props: `01_assets/props/{birthday,animal_side,animal_front,objects,nature}_preview.html` via `props/preview.js` (`PreviewPage.init({lib})`)
  - backgrounds: `01_assets/backgrounds/<file>_preview.html` via `backgrounds/preview.js` (`BackgroundPreview.init({lib})`)
  - characters: `01_assets/characters/<char>_preview.html` via `characters/preview.js` (`CharacterPreview.init({defs})`) — live rig stage (mood/poses/loop/actions/view/skeleton + Custom palette presets) + persona panel + pose sheet
  - rigs: `01_assets/characters/reference_adult_preview.html`, `reference_adult_side_preview.html`, `reference_kid_preview.html` (none — kid uses `kids_preview.html`), `hand_preview.html`, `man_hair_preview.html`, `woman_hair_preview.html`
- `02_projects/<id>/project/story.js` — the only video-specific code: a list of timeline cues. Everything else is imported from 01_assets. (Legacy MediaRecorder pattern; superseded by HyperFrames.)
- `02_projects/<id>_hf/` — HyperFrames vertical reels video (1080×1920 HTML/GSAP → MP4). Recipe: `.agents/skills/hyperframes-video/SKILL.md`. Scaffold: `node 01_assets/video_kit/init.js <id> [dur]` — shared runtime (kit.js, gsap.min.js, rigs, props) symlinked from `01_assets/`; per video only CONFIG + art + markup. Framework contract: global `hyperframes` skill pack.
- `05_references/<topic>/` — collected inspiration images, named in English.

## Palette (flat reference style)

Skin tones `#F2A48C / #F6B29A / #C9825F`, mustard `#F5B840`, mint `#A9DBD2`, sky `#8FB7D4`, rose `#F2A2B8`, navy `#22335C`, plum `#8E4A5E`, cream `#FBF3E4`, teal bg `#2E7E96`, outline navy (props only) `#1E2A4A`.
