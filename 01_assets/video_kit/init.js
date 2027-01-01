#!/usr/bin/env node
/* video_kit scaffold: node 01_assets/video_kit/init.js <id> [dur]
   Creates 02_projects/<id>_hf/ with symlinks to shared assets and 3 tiny per-video files.
   The agent then writes STORYBOARD.md, compositions/<id>.html (markup) and compositions/<id>.js (CONFIG+art). */
'use strict';
const fs = require('fs');
const path = require('path');

const id = process.argv[2];
if (!id) { console.error('usage: node init.js <id> [dur]'); process.exit(1); }
const dur = process.argv[3] || '15';
const repo = path.resolve(__dirname, '..', '..');
const proj = path.join(repo, '02_projects', id + '_hf');
if (fs.existsSync(proj)) { console.error('exists: ' + proj); process.exit(1); }

const rel = (p) => path.relative(proj, p);
const link = (dir, target) => { fs.symlinkSync(path.relative(path.dirname(path.join(proj, dir)), target), path.join(proj, dir), 'dir'); };

fs.mkdirSync(path.join(proj, 'compositions'), { recursive: true });
fs.mkdirSync(path.join(proj, 'assets/img'), { recursive: true });
link('assets/kit', path.join(repo, '01_assets/video_kit'));
link('assets/rigs', path.join(repo, '01_assets/characters/rigs'));
link('assets/props', path.join(repo, '01_assets/props'));

fs.writeFileSync(path.join(proj, 'index.html'), `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=1080, height=1920" />
    <script src="assets/kit/gsap.min.js"></script>
    <style>
      :root { --ink: #22335c; --cream: #fbf3e4; --accent: #f2a2b8; }
      * { margin: 0; padding: 0; box-sizing: border-box; }
      html, body { margin: 0; width: 1080px; height: 1920px; overflow: hidden; background: var(--accent); font-family: "Nunito", sans-serif; }
      #root { width: 100%; height: 100%; }
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="${dur}" data-width="1080" data-height="1920">
      <div
        id="${id}"
        data-composition-id="${id}"
        data-composition-src="compositions/${id}.html"
        data-start="0"
        data-duration="${dur}"
        data-track-index="0"
        data-track-kind="graphics"
        data-width="1080"
        data-height="1920"
      ></div>
    </div>
    <script>window.__timelines = window.__timelines || {}; window.__timelines["main"] = gsap.timeline({ paused: true });</script>
  </body>
</html>
`);

fs.writeFileSync(path.join(proj, 'compositions', id + '.html'), `<template>
  <!-- ${id} scene: markup only (CSS is injected by kit.js). Timing lives in compositions/${id}.js CONFIG. -->
  <div id="${id}-root" data-composition-id="${id}" data-width="1080" data-height="1920">
    <div id="${id}-camera" data-layout-allow-overflow>
      <!-- bg: drop a 1080x1920 image into assets/img/ then uncomment:
      <img id="${id}-bg" src="assets/img/room.jpg" alt="" />
      -->
      <div id="${id}-art" data-layout-ignore></div>
      <!-- actor hosts: one per key in CONFIG.actors, class="${id}-rig" -->
    </div>
    <div id="${id}-vig" data-layout-ignore></div>
    <!-- bubbles: class="${id}-bubble left|right" -->
    <!-- optional: #${id}-caption with .big/.sub -->
    <div id="${id}-progress" data-layout-ignore><div id="${id}-progress-fill"></div></div>
  </div>

  <script src="assets/rigs/hand.js"></script>
  <script src="assets/rigs/man_hair.js"></script>
  <script src="assets/rigs/woman_hair.js"></script>
  <script src="assets/rigs/reference_adult.js"></script>
  <script src="assets/rigs/reference_kid.js"></script>
  <script src="assets/kit/kit.js"></script>
  <script src="compositions/${id}.js"></script>
</template>
`);

fs.writeFileSync(path.join(proj, 'compositions', id + '.js'), `/* ${id} scene — all timings in CONFIG; art callback draws the procedural layer. */
(function () {
  VideoKit.register({
    id: "${id}",
    dur: ${dur},
    theme: { bg: "#bfe3d6", accent: "#f2a2b8" },

    camera: [],            /* [at, scale, cx, cy, secs] — clamp cx,cy so the bg always covers */
    bubbles: [],           /* [n, showAt, hideAt, slideDir] — markup: #${id}-bub-<n> */
    captionAt: null,       /* markup: #${id}-caption .big/.sub */
    pops: [],              /* [elId, showAt, hideAt] */

    actors: { /* rig load order fixed in markup; see 01_assets/INDEX.md for pose/mood names */
      // woman: { rig: "reference_adult", palette: {...}, opts: { hair: "bob" },
      //   anchor: [330, 1620], scale: 1.9, pose: [[0,"wave","down"]], mood: [[0,"senang"]],
      //   talk: [[1.3, 3.2]] },
    },

    pulse: null,           /* { at, windows: [[from,to,freq]] } → continuous beat phase for art */
    art: function (t, api) { return ""; }
  });
})();
`);

fs.writeFileSync(path.join(proj, 'meta.json'), JSON.stringify({ id: id + '_hf', name: id + '_hf', createdAt: new Date().toISOString() }, null, 2) + '\n');
fs.writeFileSync(path.join(proj, 'package.json'), JSON.stringify({
  name: id + '_hf', private: true, type: 'module',
  scripts: {
    dev: 'npx --yes hyperframes@0.10.74 preview',
    check: 'npx --yes hyperframes@0.10.74 check',
    render: 'npx --yes hyperframes@0.10.74 render --include-outside-files',
    share: 'npx --yes hyperframes@0.10.74 share'
  }
}, null, 2) + '\n');
fs.writeFileSync(path.join(proj, 'hyperframes.json'), JSON.stringify({
  $schema: 'https://hyperframes.heygen.com/schema/hyperframes.json',
  registry: 'https://raw.githubusercontent.com/heygen-com/hyperframes/main/registry',
  paths: { blocks: 'compositions', components: 'compositions/components', assets: 'assets' },
  media: { autoProxy: true },
  authoringSkill: 'hyperframes'
}, null, 2) + '\n');
fs.writeFileSync(path.join(proj, 'AGENTS.md'), `# ${id}_hf — HyperFrames video project

Read \`.agents/skills/hyperframes-video/SKILL.md\` (repo) before editing. Asset lookup: \`01_assets/INDEX.md\`.
Shared code lives in \`01_assets/video_kit/\` (symlinked at \`assets/kit\`); this project holds only CONFIG, markup and per-video images.
`);
fs.writeFileSync(path.join(proj, 'CLAUDE.md'), 'See `AGENTS.md` in this folder.\n');

console.log('scaffolded ' + proj);
console.log('next: STORYBOARD.md -> compositions/' + id + '.html markup -> compositions/' + id + '.js CONFIG+art -> npm run check');
