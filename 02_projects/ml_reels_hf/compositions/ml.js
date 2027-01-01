/* ml scene — everything timed lives in CONFIG below; edit timings there only.
   Loaded inside compositions/ml.html after the rig scripts. */
(function () {
  /* ================= CONFIG — single source of all timings ================= */
  var DUR = 15;

  /* camera moves: [at, scale, centerX, centerY, seconds] — centers clamped so the
     1080x1920 bg always covers the viewport: x in [540/z,1080-540/z], y in [960/z,1920-960/z] */
  var CAMERA = [
    [0, 1.06, 500, 980, 3.2],
    [3.4, 1.25, 600, 768, 1.0],
    [6.2, 1.35, 680, 711, 1.0],
    [10.2, 1.12, 598, 860, 1.0],
    [12.4, 1.04, 560, 960, 1.2]
  ];

  /* pop-in DOM elements: [id, showAt, hideAt] */
  var POP = [
    ["ml-card-a", 3.6, 6.4], ["ml-card-b", 3.8, 6.4], ["ml-card-c", 4.0, 6.4],
    ["ml-chip-photos", 4.5, 6.4],
    ["ml-chip-find", 6.9, 10.2], ["ml-chip-adjust", 7.6, 10.2], ["ml-chip-better", 8.3, 10.2],
    ["ml-predict", 10.3, 12.6], ["ml-chip-sure", 10.9, 12.6]
  ];

  /* speech bubbles: [id, showAt, hideAt, slideDir] */
  var BUBBLES = [
    ["ml-bub-1", 1.3, 3.4, -1],
    ["ml-bub-2", 3.7, 6.2, 1],
    ["ml-bub-3", 6.5, 9.9, -1],
    ["ml-bub-4", 10.4, 12.4, 1]
  ];

  var CAPTION_AT = 12.8;

  /* rig acting tables — [time, ...state], state holds until the next row */
  var WOMAN = {
    pose: [[0, "wave", "down"], [3.4, "point", "down"], [6.2, "up", "up"], [9.9, "thumb", "down"], [10.2, "peace", "down"], [12.8, "wave", "down"], [14.3, "up", "up"]],
    mood: [[0, "senang"], [3.4, "netral"], [6.2, "kaget"], [9.9, "senang"], [10.2, "tertawa"], [12.8, "senang"]],
    talk: [[1.3, 3.2], [3.7, 6.0], [6.5, 9.7], [10.4, 12.2], [12.8, 14.6]],
    nodAt: 9.9
  };
  var KID = {
    pose: [[12.4, "down", "down"], [12.8, "wave", "down"], [14.3, "up", "up"]],
    mood: [[12.4, "kaget"], [12.8, "senang"]],
    talk: [[12.8, 14.0]],
    jumpAt: 12.4,
    enterAt: 12.2
  };

  var CAST = {
    woman: {
      rig: "reference_adult",
      palette: { skin: "#F6B29A", hair: "#8E4A5E", shirt: "#F2A2B8", pants: "#22335C", shoe: "#FBF3E4" },
      opts: { hair: "bob" },
      anchor: [330, 1620], scale: 1.9
    },
    kid: {
      rig: "reference_kid",
      palette: { skin: "#FE8572", hair: "#22335C", shirt: "#A9DBD2", pants: "#2E3D66", shoe: "#F2825C" },
      opts: { gender: "male", hair: "short" },
      anchor: [860, 1560], scale: 1.83
    }
  };
  /* ================= end CONFIG ================= */

  /* ---- deterministic rig adapter: stateful springs stepped incrementally; rebuild on seek-back ---- */
  function makeActors() {
    var out = { last: -1, list: [] };
    Object.keys(CAST).forEach(function (key) {
      var c = CAST[key];
      out[key] = window.Assets.rigs[c.rig].make(c.palette, c.opts);
      out.list.push(key);
    });
    return out;
  }
  var made = makeActors();

  function lastAt(table, t, dflt) {
    var v = dflt;
    for (var i = 0; i < table.length; i++) if (t >= table[i][0]) v = table[i].slice(1);
    return v;
  }
  function inRanges(ranges, t) {
    for (var i = 0; i < ranges.length; i++) if (t >= ranges[i][0] && t < ranges[i][1]) return true;
    return false;
  }
  function easeInOut(u) { return u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2; }

  var wEl, kEl, roboEl, netEl, progEl;
  function els() {
    wEl = document.getElementById("ml-woman");
    kEl = document.getElementById("ml-kid");
    roboEl = document.getElementById("ml-robo");
    netEl = document.getElementById("ml-net");
    progEl = document.getElementById("ml-progress-fill");
  }

  function placeRig(el, c) {
    el.style.left = (c.anchor[0] - 210 * c.scale) + "px";
    el.style.top = (c.anchor[1] - 660 * c.scale) + "px";
    el.style.width = 420 * c.scale + "px";
    el.style.height = 670 * c.scale + "px";
  }

  function seek(t) {
    if (!wEl) els();
    if (t < made.last) made = makeActors(); /* seek back: rebuild, re-step */
    var EPS = 1e-6;
    while (made.last + EPS < t) {
      var h = Math.min(1 / 60, t - made.last);
      made.last = Math.min(made.last + h, t);
      made.list.forEach(function (k) { made[k].step(h); });
    }
    made.list.forEach(function (k) {
      var cfg = CAST[k], rig = made[k], act = cfg === CAST.woman ? WOMAN : KID;
      var p = lastAt(act.pose, t, act.pose[0].slice(1));
      rig.S.pose = { l: p[0], r: p[1] };
      rig.S.mood = lastAt(act.mood, t, [act.mood[0][1]])[0];
      rig.S.talkUntil = inRanges(act.talk, t) ? t + 0.2 : 0;
      if (act.jumpAt !== undefined) rig.S.jumpAt = act.jumpAt;
      if (act.nodAt !== undefined) rig.S.nodAt = act.nodAt;
    });

    placeRig(wEl, CAST.woman);
    placeRig(kEl, CAST.kid);
    var kShow = t >= KID.enterAt ? Math.min(1, (t - KID.enterAt) / 0.4) : 0;
    kEl.style.opacity = kShow;
    kEl.style.transform = t >= KID.enterAt && t < KID.enterAt + 0.25 ? "translateY(" + Math.max(0, (KID.enterAt + 0.15 - t)) * 900 + "px)" : "none";
    wEl.innerHTML = '<svg width="100%" height="100%" viewBox="0 0 420 670">' + made.woman.draw() + "</svg>";
    kEl.innerHTML = '<svg width="100%" height="100%" viewBox="0 0 420 670">' + made.kid.draw() + "</svg>";

    /* robot: bob; hops beside the woman, then to the top-left of the network window */
    var m1 = Math.min(1, Math.max(0, (t - 6.3) / 0.6));
    var m2 = Math.min(1, Math.max(0, (t - 10.1) / 0.6));
    var rx = 1000 + (700 - 1000) * easeInOut(m1) + (1000 - 700) * easeInOut(m2);
    var ry = 1380 + (430 - 1380) * easeInOut(m1) + (1380 - 430) * easeInOut(m2);
    var bob = Math.sin(t * 2.2) * 14;
    roboEl.style.width = "276px";
    roboEl.style.height = "276px";
    roboEl.style.left = (rx - 138) + "px";
    roboEl.style.top = (ry - 138 + bob) + "px";
    roboEl.style.opacity = t >= 1.4 ? Math.min(1, (t - 1.4) / 0.5) : 0;

    /* procedural network pulse during the patterns beat */
    var show = (t >= 6.4 && t < 10.2 ? 1 : 0) * Math.min(1, Math.max(0, (t - 6.4) / 0.5));
    netEl.style.opacity = show;
    netEl.style.left = "560px";
    netEl.style.top = "400px";
    if (show > 0) {
      var Hd = [[-95, -64], [-95, 0], [-95, 64]], L = [[0, -96], [0, -32], [0, 32], [0, 96]], O = [[95, -40], [95, 40]];
      var nodes = Hd.concat(L, O), pairs = [], out = "";
      Hd.forEach(function (a) { L.forEach(function (b) { pairs.push([a, b]); }); });
      L.forEach(function (a) { O.forEach(function (b) { pairs.push([a, b]); }); });
      pairs.forEach(function (p, i) {
        var pulse = 0.5 + 0.5 * Math.sin(t * 2.4 + i * 0.8);
        out += '<line x1="' + p[0][0] + '" y1="' + p[0][1] + '" x2="' + p[1][0] + '" y2="' + p[1][1] + '" stroke="#F5B840" stroke-width="' + (2.5 + pulse * 2).toFixed(1) + '" stroke-opacity="' + (0.35 + pulse * 0.45).toFixed(2) + '" stroke-linecap="round"/>';
      });
      nodes.forEach(function (n, i) {
        var pulse = 0.5 + 0.5 * Math.sin(t * 2.4 + i * 0.8);
        out += '<circle cx="' + n[0] + '" cy="' + n[1] + '" r="' + (13 + pulse * 4).toFixed(1) + '" fill="url(#ml-node-g)"/>';
      });
      netEl.innerHTML =
        '<defs><radialGradient id="ml-node-g"><stop offset="0" stop-color="#FFD97A"/><stop offset="1" stop-color="#F5B02F"/></radialGradient></defs>' + out;
    }

    progEl.style.width = (Math.min(t / DUR, 1) * 100).toFixed(2) + "%";
  }

  window.addEventListener("hf-seek", function (e) { seek(e.detail.time); });
  seek(0);

  /* ---- GSAP timeline: DOM beats + camera (rigs are driven by hf-seek) ---- */
  var tl = gsap.timeline({ paused: true });
  var E = "power2.inOut";

  tl.set("#ml-camera", { scale: 1, x: 0, y: 0, transformOrigin: "0 0" }, 0);
  CAMERA.forEach(function (c) {
    tl.to("#ml-camera", { scale: c[1], x: 540 - c[2] * c[1], y: 960 - c[3] * c[1], duration: c[4], ease: E }, c[0]);
  });

  function pop(id, t0, dur) {
    tl.set("#" + id, { opacity: 0 }, 0);
    tl.fromTo("#" + id, { opacity: 0, scale: 0.8 }, { opacity: 1, scale: 1, duration: dur || 0.35, ease: "back.out(1.6)", immediateRender: false, transformOrigin: "50% 50%" }, t0);
  }
  function hide(id, t1) {
    tl.to("#" + id, { opacity: 0, duration: 0.2, ease: "power1.in" }, t1 - 0.22);
  }
  POP.forEach(function (p) { pop(p[0], p[1]); hide(p[0], p[2]); });

  function bubble(id, t0, t1, slide) {
    tl.set("#" + id, { opacity: 0 }, 0);
    tl.fromTo("#" + id, { opacity: 0, x: slide * 40 }, { opacity: 1, x: 0, duration: 0.3, ease: "power2.out", immediateRender: false }, t0);
    tl.to("#" + id, { opacity: 0, duration: 0.2, ease: "power1.in" }, t1 - 0.2);
  }
  BUBBLES.forEach(function (b) { bubble(b[0], b[1], b[2], b[3]); });

  tl.set("#ml-caption", { opacity: 0 }, 0);
  tl.fromTo("#ml-caption", { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.35, ease: "power2.out", immediateRender: false }, CAPTION_AT);

  window.__timelines["ml"] = tl;
  tl.seek(0);
})();
