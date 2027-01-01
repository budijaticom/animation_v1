# HyperFrames video project (`<id>_hf`)

Vertical reels (1080×1920, 15s) built with [HyperFrames](https://hyperframes.heygen.com) — HTML/CSS/GSAP rendered to MP4. For the recipe and scaffold steps read `.agents/skills/hyperframes-video/SKILL.md` (repo) plus the global `hyperframes` skill pack (contract + references). This file keeps only project-specific facts.

## Commands

```bash
npm run dev                              # foreground Studio preview (human)
npx hyperframes check --json             # gate: ok:true, fix all errors
npx hyperframes snapshot --at 2,5.5,8.5  # PNG beats + contact-sheet.jpg (read before replying)
npm run render                           # MP4 → renders/<name>.mp4
```

## Layout

- `index.html` — root composition `main`, mounts the scene; registers paused `window.__timelines["main"]`.
- `compositions/ml.html` — `<template>` with scene `<style>` + markup only. All script logic external.
- `compositions/ml.js` — ALL timings live in the CONFIG block at top (`CAMERA`, `POP`, `BUBBLES`, `CAPTION_AT`, `WOMAN`, `KID`, `CAST`). Edit timings there only. Bottom half: rig adapter (hf-seek) + GSAP timeline built from CONFIG.
- `assets/img/` — derived images (room.jpg 1080×1920, robot/cat alpha cutouts). Sources in `01_assets/backgrounds/`, `01_assets/props/`.
- `assets/rigs` — **symlink** → `../../../01_assets/characters/rigs` (shared rig source, no copies). `check` accepts it; `render` needs `--include-outside-files` (already in `npm run render`). For cloud render / `npm run share`, replace the symlink with real copies. Script load order: `hand.js`, `man_hair.js`, `woman_hair.js`, `reference_adult.js`, `reference_kid.js`.
- `hyperframes.json`, `package.json` — pins `hyperframes@0.10.74`; `meta.json` — id/name.

## Hard rules

- Asset paths never traverse `../` above project root (lint error). Scene-relative URLs resolve from project root (`assets/...`, `compositions/...`).
- Deterministic only: no `Math.random()`, `Date.now()`, or fetches at draw time.
- Rig adapter: stateful springs — incremental `step(1/60)` from 0; on seek-back rebuild via `makeActors()`; wrap `draw()` output in `<svg width="100%" height="100%" viewBox="0 0 420 670">`.
- Camera zoom wrapper clamps centers so the bg always covers frame: `x ∈ [540/z, 1080−540/z]`, `y ∈ [960/z, 1920−960/z]`. `#ml-camera` carries `data-layout-allow-overflow` (zoom crops by design).
- Vertical safe zone: readable content inside x 120–888, y 288–1248. Platform-specific `outside_safe_zone` warnings are reviewed and accepted — don't chase them.
- Use `fromTo` (not `from`) in scene timelines; keep ids unique and prefixed (`ml-`).
