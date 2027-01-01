# love_reels_hf — HyperFrames video project

Read `.agents/skills/hyperframes-video/SKILL.md` (repo) before editing. Asset lookup: `01_assets/INDEX.md`.
Shared runtime lives in `01_assets/video_kit/` (symlinked at `assets/kit`); this project holds only CONFIG (`compositions/love.js`), markup (`compositions/love.html`) and `assets/img/room.jpg`.
Rigs/props load via `assets/rigs` + `assets/props` symlinks (order in love.html matters). Render pre-pinned: `npm run render` (= `render --include-outside-files`); cloud render/share = replace symlinks with real copies.
