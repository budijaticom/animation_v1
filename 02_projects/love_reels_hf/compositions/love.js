/* love scene — all timings in CONFIG; art callback draws the procedural layer (heart, sparkles, minis). */
(function () {
  var HEART = {
    at: 0.9, anchor: [540, 870], scale: 1.9,
    /* [from, to, freq (beats/s), beat size, glow, swell] — freq doubles as the kit pulse driver */
    windows: [
      [0.9, 3.4, 1.2, 0.07, 0, 1],
      [3.4, 6.4, 3.0, 0.05, 0, 1],
      [6.4, 10.2, 1.4, 0.09, 1, 1],
      [10.2, 12.6, 3.2, 0.10, 1, 1.15],
      [12.6, 15, 1.6, 0.07, 0, 1]
    ]
  };

  /* sparkles during the dopamine beat: [dx, dy, popAt, twinkleHz] — right/clear side of the heart */
  var SPARKLES = [
    [205, -150, 3.8, 5],
    [230, 85, 4.1, 4.2],
    [95, -235, 4.4, 4.8]
  ];

  /* floating mini hearts in the finale: [x, baseY, riseSpeed, swayAmp, swayHz, scale, phase] */
  var MINIS_AT = 12.4;
  var MINIS = [
    [190, 1560, 105, 26, 1.6, 0.16, 0.0],
    [350, 1620, 88, 30, 1.9, 0.20, 1.1],
    [540, 1500, 120, 22, 1.5, 0.14, 2.2],
    [720, 1640, 95, 32, 2.1, 0.19, 0.6],
    [880, 1580, 110, 26, 1.7, 0.16, 1.7]
  ];

  function sparkleStar(r) {
    return 'M 0 ' + (-r) + ' Q ' + (r * 0.18) + ' ' + (-r * 0.18) + ' ' + r + ' 0 Q ' + (r * 0.18) + ' ' + (r * 0.18) + ' 0 ' + r + ' Q ' + (-r * 0.18) + ' ' + (r * 0.18) + ' ' + (-r) + ' 0 Q ' + (-r * 0.18) + ' ' + (-r * 0.18) + ' 0 ' + (-r) + ' Z';
  }

  function art(t, api) {
    var out = '', win = api.beatWin(t), hx = HEART.anchor[0], hy = HEART.anchor[1];
    if (win && t >= HEART.at) {
      var pop = Math.min(1, (t - HEART.at) / 0.4);
      var popS = 0.6 + 0.4 * pop + 0.12 * Math.sin(Math.min(1, pop) * Math.PI);
      var s = HEART.scale * popS * (pop * (win[5] - 1) + 1);
      out += Assets.props.heart(hx, hy, s, t, {
        freq: win[2], beat: win[3] + 0.012 * Math.sin(t * 0.9), glow: !!win[4], face: true,
        phase: api.pulse / (win[2] * Math.PI)
      });
      SPARKLES.forEach(function (sp, i) {
        if (t >= sp[2] && t < win[1]) {
          var g = Math.min(1, (t - sp[2]) / 0.3);
          var tw = 0.55 + 0.45 * Math.sin(t * sp[3] + i * 2.1);
          out += '<g transform="translate(' + (hx + sp[0]) + ' ' + (hy + sp[1]) + ') scale(' + (g * (0.85 + 0.15 * tw)).toFixed(3) + ') rotate(' + (i * 15 - 10).toFixed(0) + ')">';
          out += '<path d="' + sparkleStar(26) + '" fill="#FFD97A" stroke="#F5B02F" stroke-width="4" stroke-linejoin="round" opacity="' + (tw * g).toFixed(2) + '"/></g>';
        }
      });
    }
    if (t >= MINIS_AT) {
      var mIn = Math.min(1, (t - MINIS_AT) / 0.4);
      MINIS.forEach(function (m) {
        var y = m[1] - (t - MINIS_AT) * m[2];
        var x = m[0] + Math.sin(t * m[4] + m[6]) * m[3];
        out += '<g opacity="' + mIn.toFixed(2) + '">' + Assets.props.heart(x, y, m[5], t, { face: false, phase: api.pulse / (1.6 * Math.PI), freq: 1.6, beat: 0.09 }) + '</g>';
      });
    }
    return out;
  }

  VideoKit.register({
    id: 'love',
    dur: 15,
    theme: { bg: '#bfe3d6', accent: '#f2a2b8' },

    camera: [
      [0, 1.06, 520, 980, 3.2],
      [3.4, 1.3, 540, 880, 1.0],
      [6.4, 1.42, 540, 860, 1.0],
      [10.2, 1.12, 560, 900, 1.0],
      [12.4, 1.04, 540, 960, 1.2]
    ],
    bubbles: [
      [1, 1.3, 3.4, -1],
      [2, 3.7, 6.2, -1],
      [3, 6.5, 9.9, 1],
      [4, 10.4, 12.4, -1]
    ],
    captionAt: 12.8,

    actors: {
      woman: {
        rig: 'reference_adult',
        palette: { skin: '#F6B29A', hair: '#8E4A5E', shirt: '#F2A2B8', pants: '#22335C', shoe: '#FBF3E4' },
        opts: { hair: 'bob' },
        anchor: [330, 1620], scale: 1.9,
        pose: [[0, 'wave', 'down'], [3.4, 'point', 'down'], [6.4, 'up', 'up'], [10.2, 'up', 'up'], [12.8, 'wave', 'down']],
        mood: [[0, 'senang'], [6.4, 'kaget'], [10.2, 'senang'], [12.4, 'tertawa']],
        talk: [[1.3, 3.2], [3.7, 6.0], [6.5, 9.7], [10.4, 12.2]]
      },
      kid: {
        rig: 'reference_kid',
        palette: { skin: '#FE8572', hair: '#22335C', shirt: '#A9DBD2', pants: '#2E3D66', shoe: '#F2825C' },
        opts: { gender: 'male', hair: 'short' },
        anchor: [830, 1560], scale: 1.83,
        pose: [[10.2, 'up', 'up'], [12.8, 'wave', 'down']],
        mood: [[10.2, 'senang'], [12.4, 'tertawa']],
        talk: [[12.8, 14.4]],
        enterAt: 10.2, enterAxis: 'x'
      }
    },

    pulse: { at: HEART.at, windows: HEART.windows },
    art: art
  });
})();
