---
name: hyperframes-video
description: Use when creating or revising a vertical reels video (02_projects/<id>_hf/) with HyperFrames — brief, storyboard approval, scaffold via video_kit init.js, CONFIG-driven scenes with shared kit runtime, repo rigs via hf-seek adapter, check + snapshots + draft render, final render once. Optimizes for low token use, few re-renders, low resource use.
---

# HyperFrames Video (02_projects/<id>_hf/)

Stack: HyperFrames (HTML/CSS/GSAP → MP4) + repo rigs + image-gen assets. Framework contract: global `hyperframes` skill pack (`format.md`, `types/vertical.md`, `types/character.md`) — read once per session before authoring. Asset lookup: `01_assets/INDEX.md` FIRST; open a JS file only if the index doesn't answer. Shared runtime: `01_assets/video_kit/` (kit.js + gsap.min.js + scaffold script) — symlinked into each project; per-video code = CONFIG + art callback + markup only.

## Workflow

1. **Brief.** Topic, audience, language, length, size, audio, assets. Ask everything missing in ONE message.
2. **Storyboard.** Write `STORYBOARD.md` (in the project): `scene | start-end (s) | on-screen text | visuals and asset | motion | transition`. Get approval BEFORE coding. Scenes 3–8s, one idea each; hook → steps → summary; ≤3 words/second of text; narration (if any) timed first.
3. **Scaffold:**
   ```bash
   node 01_assets/video_kit/init.js <id> [dur]   # → 02_projects/<id>_hf/
   ```
   Creates symlinks (`assets/kit` → video_kit, `assets/rigs`, `assets/props`), `index.html` host, `compositions/<id>.html` + `.js` stubs, package.json (render pre-pinned with `--include-outside-files`), lean AGENTS.md. Never copy-paste a whole existing project; never duplicate GSAP/CSS/adapter code. Per-video images go in `assets/img/` (e.g. gen:image output resized to 1080×1920).
4. **Template scene.** Build scene 1, check + snapshot it, reuse its structure for the rest. One scene per `compositions/<id>.html`.
5. **Check loop per scene:** `npx hyperframes check --json` (gate `ok:true`, fix all errors) → `npx hyperframes snapshot --at <beat times>` → read `contact-sheet.jpg`. Fix everything one snapshot round found, then re-snapshot.
6. **Draft render** of a moving scene under review: `npx hyperframes render -q draft --start 3 --end 6 -o /tmp/draft.mp4` (also `--composition compositions/x.html`).
7. **Final render** once, only after the person approves frames: `npm run render` → `renders/<name>.mp4`. Don't copy the MP4 around. One render at a time (8GB machine, software capture). Never render mid-iteration.

Reply format when done: files changed, check result, open questions (e.g. missing audio).

## Authoring (video_kit contract)

Markup conventions (checked by kit.js at runtime):
- `index.html` — host div: `id` MUST equal `data-composition-id` (else renders stall 45s), registers paused `window.__timelines["main"]`.
- `compositions/<id>.html` — markup only, no CSS, no inline logic: `#<id>-camera` (with `data-layout-allow-overflow`), optional `#<id>-bg` img, `#<id>-art`, actor hosts `#<id>-<actorKey>` (class `<id>-rig`), bubbles `#<id>-bub-<n>` (class `<id>-bubble left|right`), optional `#<id>-caption` (`.big`/`.sub`), `#<id>-progress` + `-fill`. Scripts: rig files (hand → man_hair → woman_hair → reference_adult → reference_kid), any props files used, `assets/kit/kit.js`, `compositions/<id>.js`.
- `compositions/<id>.js` — CONFIG only: `VideoKit.register({ id, dur, theme, camera, bubbles, pops, captionAt, actors, pulse, art })`.
  - `camera` rows `[at, scale, cx, cy, secs]`; centers clamped `x ∈ [540/z,1080−540/z]`, `y ∈ [960/z,1920−960/z]`.
  - `bubbles` rows `[n, showAt, hideAt, slideDir]`; `pops` `[elId, showAt, hideAt]`; `captionAt`.
  - `actors`: per key `{ rig, palette, opts, anchor:[x,y], scale, pose, mood, talk, jumpAt?, nodAt?, enterAt?, enterAxis?, enterShift? }` — pose/mood names in `01_assets/INDEX.md`.
  - `pulse` `{ at, windows:[[from,to,freq]] }` → continuous beat phase `api.pulse` (freq changes never snap).
  - `art(t, api)` — returns the procedural SVG layer (hearts, sparkles, particles), pure f(t).
- kit.js handles: shared CSS injection (bubbles/caption/vignette/progress/rig hosts), rig spring stepping (incremental `step(1/60)`, rebuild on seek-back), rig placement (`left = ax − 210·s`, `top = ay − 660·s`), `hf-seek` wiring, GSAP camera/bubble/pop/caption timeline, progress bar. Never re-implement these per video; kit fixes go in `01_assets/video_kit/kit.js` once, benefit all videos.

Motion by scene purpose: title = fade+rise + character enters; step = elements appear in spoken order; compare = sides enter one after another; flow = arrows draw; data = bars/numbers grow (label invented values as illustrative); summary = all steps + closing gesture. Entrances 0.3–0.6s ease-out; one focus at a time; hold long enough to read.

Hard rules (lint enforces most):

- Deterministic only: no `Math.random`, `Date.now`, `setTimeout`, `requestAnimationFrame`, fetch at draw time. Frame = pure f(t).
- GSAP (only inside kit.js or per-video callbacks): `fromTo` + `immediateRender:false` — never `from`. Unique prefixed ids. Selectors fixed strings, no `${...}`.
- Elements hidden until their beat: CSS `opacity:0` base + `tl.set(...,0)` (kit caption/bubbles already do this).
- Asset URLs resolve from project root; never `../` above it. Shared assets = symlinks (kit/rigs/props); render needs `--include-outside-files` (already in `npm run render`); cloud render/share = replace symlinks with real copies.
- Vertical safe zone (readable content): x 120–888, y 288–1248; type ≥28px; first second already shows something.
- Layout opt-outs: narrowest only (`data-layout-ignore` decorative, `data-layout-allow-overflow` camera).
- Contrast: text ≥3:1 against its background (cream on rose fails; use ink bg).
- Audio: projects silent unless asked; for music/VO load global `media-use` skill first.

## Efficiency rules

- Batch: one `check --json`, one `snapshot --at t1,t2,t3`, one contact sheet read. No per-element round trips.
- QC frames in `/tmp`, deleted after. Never scatter files in the project; don't duplicate render outputs.
- Read files with grep + targeted offsets, never wholesale — rigs (127KB) are used through the adapter, not read. In a source file: header/exported API first, search for a name before reading on. Never read minified files, `node_modules`, renders, base64/SVG data.
- Edit only the lines that change; don't reprint whole files in chat.
- Keep project `AGENTS.md` lean (4 lines; init.js writes it). `CLAUDE.md` = one-line pointer. Asset knowledge goes in `01_assets/INDEX.md`, not in prompts.
- Update `01_assets/INDEX.md` when adding a file or function (one line). Kit/runtime changes benefit every future video — prefer them over per-video hacks.
- Check new reusable props into `01_assets/props/` (Rule 13), not inside a scene.
