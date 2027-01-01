/* video_kit — shared HyperFrames scene runtime (loaded per project via assets/kit symlink).
   A video registers a CONFIG; the kit injects shared CSS, steps stateful rigs deterministically,
   drives procedural art via hf-seek, and builds the GSAP timeline from declarative tables.
   Per-video files stay tiny: index.html (host), compositions/<id>.html (markup), compositions/<id>.js (CONFIG + art).
   Markup contract: #<id>-root (scene root), #<id>-camera, #<id>-bg (img), #<id>-art, one host per actor key
   (#<id>-<actorKey>), bubbles #<id>-bub-<n>, #<id>-caption (optional), #<id>-progress-fill. */
window.VideoKit = (function () {
  'use strict';

  function css(id, theme) {
    return (
      '#<id>-root{position:absolute;inset:0;overflow:hidden;font-family:"Nunito",sans-serif;background:' + theme.bg + ';}' +
      '#<id>-camera{position:absolute;inset:0;transform-origin:0 0;will-change:transform;}' +
      '#<id>-bg{position:absolute;left:0;top:0;width:1080px;height:1920px;object-fit:cover;}' +
      '#<id>-art{position:absolute;left:0;top:0;width:1080px;height:1920px;z-index:40;pointer-events:none;}' +
      '#<id>-art svg{display:block;}' +
      '.<id>-rig{position:absolute;z-index:30;}' +
      '.<id>-rig svg{display:block;}' +
      '.<id>-bubble{position:absolute;top:380px;max-width:800px;background:var(--vk-cream);color:var(--vk-ink);border-radius:60px;font-size:44px;font-weight:900;padding:28px 48px;line-height:1.2;box-shadow:0 10px 30px rgba(34,51,92,.2);z-index:60;}' +
      '.<id>-bubble::after{content:"";position:absolute;bottom:-26px;width:0;height:0;border-left:22px solid transparent;border-right:22px solid transparent;border-top:28px solid var(--vk-cream);}' +
      '.<id>-bubble.left{left:120px;}.<id>-bubble.left::after{left:130px;}' +
      '.<id>-bubble.right{right:120px;}.<id>-bubble.right::after{right:130px;}' +
      '#<id>-caption{position:absolute;left:120px;top:1000px;width:840px;background:var(--vk-ink);border-radius:48px;text-align:center;padding:34px 20px 30px 20px;z-index:60;opacity:0;}' +
      '#<id>-caption .big{color:var(--vk-cream);font-size:56px;font-weight:900;letter-spacing:.01em;}' +
      '#<id>-caption .sub{color:' + theme.accent + ';font-size:34px;font-weight:800;margin-top:10px;}' +
      '#<id>-vig{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 42%,rgba(0,0,0,0) 58%,rgba(11,22,38,.3) 100%);pointer-events:none;z-index:55;}' +
      '#<id>-progress{position:absolute;left:120px;right:120px;top:1840px;height:12px;border-radius:6px;background:rgba(255,255,255,.35);z-index:60;}' +
      '#<id>-progress-fill{position:absolute;left:0;top:0;bottom:0;width:0%;border-radius:6px;background:' + theme.accent + ';}'
    ).split('<id>').join(id);
  }

  function lastAt(table, t, dflt) {
    var v = dflt;
    for (var i = 0; i < table.length; i++) if (t >= table[i][0]) v = table[i].slice(1);
    return v;
  }
  function inRanges(ranges, t) {
    for (var i = 0; i < ranges.length; i++) if (t >= ranges[i][0] && t < ranges[i][1]) return true;
    return false;
  }
  function windowAt(windows, t) {
    for (var i = 0; i < windows.length; i++) if (t >= windows[i][0] && t < windows[i][1]) return windows[i];
    return null;
  }

  /* register(cfg): cfg = {
       id, dur, theme{bg,accent},
       camera:[[at,scale,cx,cy,secs]],                 centers clamped: x∈[540/z,1080−540/z], y∈[960/z,1920−960/z]
       bubbles:[[n,t0,t1,dir]],                        markup supplies the text, kit times it
       pops:[[elId,t0,t1]],                            optional pop-in/hide elements
       captionAt:number|null,
       actors:{ key:{ rig, palette, opts, anchor:[x,y], scale, pose, mood, talk,
                      jumpAt?, nodAt?, enterAt?, enterAxis?('x'|'y'), enterShift? } },
       pulse:{ at, windows:[[from,to,freq]] }|null,     continuous beat phase → api.pulse
       art: function(t, api){ return svgString }|null   api: {pulse, beatWin(t), id, dur}
     } */
  function register(cfg) {
    var theme = cfg.theme || {};
    theme.bg = theme.bg || '#bfe3d6';
    theme.accent = theme.accent || '#f2a2b8';
    var styleEl = document.createElement('style');
    styleEl.textContent =
      ':root{--vk-ink:#22335c;--vk-cream:#fbf3e4;}' + css(cfg.id, theme);
    document.head.appendChild(styleEl);

    /* stateful rig adapter: springs step incrementally from 0; rebuild on seek-back */
    var made = null;
    function makeActors() {
      var out = { last: -1, pulse: 0, keys: Object.keys(cfg.actors) };
      out.keys.forEach(function (k) {
        var c = cfg.actors[k];
        out[k] = window.Assets.rigs[c.rig].make(c.palette, c.opts);
      });
      return out;
    }
    made = makeActors();

    var els = null;
    function grabEls() {
      els = { art: document.getElementById(cfg.id + '-art'), prog: document.getElementById(cfg.id + '-progress-fill') };
      made.keys.forEach(function (k) { els[k] = document.getElementById(cfg.id + '-' + k); });
    }

    function placeRig(el, c) {
      el.style.left = (c.anchor[0] - 210 * c.scale) + 'px';
      el.style.top = (c.anchor[1] - 660 * c.scale) + 'px';
      el.style.width = 420 * c.scale + 'px';
      el.style.height = 670 * c.scale + 'px';
    }

    function seek(t) {
      if (!els) grabEls();
      if (t < made.last) made = makeActors();
      var EPS = 1e-6;
      while (made.last + EPS < t) {
        var h = Math.min(1 / 60, t - made.last);
        made.last = Math.min(made.last + h, t);
        if (cfg.pulse) {
          var w = windowAt(cfg.pulse.windows, made.last);
          if (w) made.pulse += w[2] * Math.PI * h;
        }
        made.keys.forEach(function (k) { made[k].step(h); });
      }
      made.keys.forEach(function (k) {
        var c = cfg.actors[k], rig = made[k];
        var p = lastAt(c.pose, t, c.pose[0].slice(1));
        rig.S.pose = { l: p[0], r: p[1] };
        rig.S.mood = lastAt(c.mood, t, [c.mood[0][1]])[0];
        rig.S.talkUntil = inRanges(c.talk, t) ? t + 0.2 : 0;
        if (c.jumpAt !== undefined) rig.S.jumpAt = c.jumpAt;
        if (c.nodAt !== undefined) rig.S.nodAt = c.nodAt;
        placeRig(els[k], c);
        if (c.enterAt !== undefined) {
          var vis = t >= c.enterAt ? Math.min(1, (t - c.enterAt) / 0.4) : 0;
          els[k].style.opacity = vis;
          var axis = c.enterAxis === 'y' ? 'Y' : 'X';
          els[k].style.transform = t >= c.enterAt && t < c.enterAt + 0.45
            ? 'translate' + axis + '(' + Math.max(0, (c.enterAt + 0.3 - t)) * (c.enterShift || 900) + 'px)'
            : 'none';
        }
        els[k].innerHTML = '<svg width="100%" height="100%" viewBox="0 0 420 670">' + rig.draw() + '</svg>';
      });

      var artOut = '';
      if (cfg.art) {
        artOut = cfg.art(t, {
          pulse: made.pulse,
          beatWin: function (tt) { return cfg.pulse ? windowAt(cfg.pulse.windows, tt) : null; },
          id: cfg.id, dur: cfg.dur
        });
      }
      els.art.innerHTML = '<svg width="1080" height="1920" viewBox="0 0 1080 1920">' + artOut + '</svg>';
      els.prog.style.width = (Math.min(t / cfg.dur, 1) * 100).toFixed(2) + '%';
    }

    window.addEventListener('hf-seek', function (e) { seek(e.detail.time); });
    seek(0);

    /* GSAP timeline from declarative tables */
    var tl = gsap.timeline({ paused: true });
    var E = 'power2.inOut';
    tl.set('#' + cfg.id + '-camera', { scale: 1, x: 0, y: 0, transformOrigin: '0 0' }, 0);
    (cfg.camera || []).forEach(function (c) {
      tl.to('#' + cfg.id + '-camera', { scale: c[1], x: 540 - c[2] * c[1], y: 960 - c[3] * c[1], duration: c[4], ease: E }, c[0]);
    });

    function pop(id, t0, t1) {
      tl.set('#' + id, { opacity: 0 }, 0);
      tl.fromTo('#' + id, { opacity: 0, scale: 0.8 }, { opacity: 1, scale: 1, duration: 0.35, ease: 'back.out(1.6)', immediateRender: false, transformOrigin: '50% 50%' }, t0);
      tl.to('#' + id, { opacity: 0, duration: 0.2, ease: 'power1.in' }, t1 - 0.22);
    }
    (cfg.pops || []).forEach(function (p) { pop(p[0], p[1], p[2]); });

    (cfg.bubbles || []).forEach(function (b) {
      var id = '#' + cfg.id + '-bub-' + b[0];
      tl.set(id, { opacity: 0 }, 0);
      tl.fromTo(id, { opacity: 0, x: b[3] * 40 }, { opacity: 1, x: 0, duration: 0.3, ease: 'power2.out', immediateRender: false }, b[1]);
      tl.to(id, { opacity: 0, duration: 0.2, ease: 'power1.in' }, b[2] - 0.2);
    });

    if (cfg.captionAt !== null && cfg.captionAt !== undefined) {
      tl.set('#' + cfg.id + '-caption', { opacity: 0 }, 0);
      tl.fromTo('#' + cfg.id + '-caption', { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.35, ease: 'power2.out', immediateRender: false }, cfg.captionAt);
    }

    window.__timelines = window.__timelines || {};
    window.__timelines[cfg.id] = tl;
    tl.seek(0);
  }

  return { register: register };
})();
