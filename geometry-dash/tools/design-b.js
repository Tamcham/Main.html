// Part 2: drop 1, break and second build-up (0:35 - 1:04)
const { T, snap, fl, cl, GD } = require('./builder.js'), { hop, roll, legs } = require('./design-a.js');
// teeth for obstacle waves: at every turn of the centre line something sharp sits inside the bend, c = vertical distance to the line
function teeth(b, P, c, style) {
  const F = b.s.fl, C = b.s.ce; for (let j = 1; j < P.length - 1; j++) {
    const [x, y] = P[j], peak = P[j - 1][1] < y, s = style(j), d = typeof c === 'function' ? c(j) : c; if (!s) continue; const sg = peak ? -1 : 1, tip = y + sg * d;
    if (s === 'l' || s === 'm' || s === 's') { const r = { l: 32.3, m: 21.6, s: 11.8 }[s]; b.saw(x, tip + sg * r * 1.35, s) }
    else if (s === 'spike') { const t = peak ? fl(tip) : cl(tip), xx = fl(x) + 15; b.sp(xx, t + sg * 30, peak ? 'up' : 'down'); if (peak) b.wall(fl(x), fl(x) + 30, t - 30, false); else b.wall(fl(x), fl(x) + 30, false, t + 30) }
    else if (s === 'block') { const t = peak ? fl(tip) : cl(tip); if (peak) b.wall(snap(x) - 30, snap(x) + 30, t, false); else b.wall(snap(x) - 30, snap(x) + 30, false, t) }
  }
}
module.exports.teeth = teeth;
module.exports.mid = function (b) {
  let k0, P, r;
  // ---------------------------------------------------------------- 8 DROP 1 wave 3x
  b.sec('DROP 1 Wave', 'wave'); b.multi(['3', 'wave'], T(17, 3) - 28); k0 = b.s.k;
  P = legs(b, Math.max(b.s.k + 3, T(17, 3) + 8), [7, 4, 4, 5, 4, 2, 3, 4, 2, 3, 5, 4, 2, 3, 2, 2, 3, 2, 2], { ph: 15, y0: 15 }); b.wave(P);
  b.corridor(P.slice(0, 8), 75, 75); // big slopes on the hits
  teeth(b, P.slice(6, 13), 48, j => [0, 0, 'l', 'spike', 'spike', 'l', 0][j]); { const a = P[7][0], z = P[12][0]; for (let x = a + 15; x < z; x += 30) { b.sp(x, 0, 'up', 39); b.sp(x, 300, 'down', 39) } }
  b.corridor(P.slice(12), 45, 45); // choke 2: narrow channel with sixteenth turns
  // ---------------------------------------------------------------- 9 ship 3x with gravity flips
  b.sec('Drop 1 Ship', 'ship'); b.mode('ship', b.s.k + 2); k0 = b.s.k;
  b.fly([[T(19, 5), 185], [T(19, 7), 105], [T(20, 0), 128]], { rel: 1, sw: .8 }); b.mode('flip', T(20, 0) + 2);
  b.fly([[T(20, 2), 195], [T(20, 4), 112], [T(20, 5) + 30, 160], [T(20, 6) - 6, 158]], { rel: 1, sw: .8 }); b.mode('normal', T(20, 6), 165);
  b.fly([[T(21, 0) - 20, 80]], { rel: 1 });
  b.cave(T(19, 5) + 34, T(20, 0) - 14, { lo: n => n < 2 ? 56 : 28, hi: n => n < 2 ? 60 : 30 }); b.cave(T(20, 1), T(20, 5) + 20, { lo: 24, hi: 24 }); b.edge(k0 + 10, b.s.k - 10, { need: 20 });
  // ---------------------------------------------------------------- 10 ball 3x
  b.sec('Drop 1 Ball', 'ball'); b.mode('ball', T(21, 0) - 18);
  roll(b, [[T(21, 1), 0], [T(21, 2), 120], [T(21, 3), 30], [T(21, 5), 210], [T(21, 6), 90], [T(21, 7), 210]], T(22, 0) - 24);
  // ---------------------------------------------------------------- 11 break: spider 2x
  b.sec('Break Spider', 'spider'); b.multi(['spider', '2'], T(22, 0) - 20, 120);
  spider(b, [[T(22, 2), 150], [T(22, 3), 0], [T(22, 4), 210], [T(22, 5), 60], [T(22, 6), 180], [T(23, 0), 60], [T(23, 1), 240], [T(23, 2), 90], [T(23, 4), 210], [T(23, 5), 0]], T(23, 7) - 20);
  // ---------------------------------------------------------------- 12 break: cube 2x
  b.sec('Break Cube', 'cube'); b.mode('cube', T(23, 7) - 16);
  r = hop(b, T(24, 1), 60, T(24, 3), { thick: 60, post: 2 });
  r = hop(b, T(24, 3), 120, T(24, 6), { orbs: [[T(24, 4), 'yellow']], thick: 30, post: 0 });
  r = hop(b, T(24, 6), 60, T(25, 0), { thick: 30, post: 4 });
  b.to(T(25, 0)); r = hop(b, T(25, 0), 150, T(25, 4), { orbs: [[T(25, 1), 'pink'], [T(25, 2), 'yellow']], thick: 30, post: 0 });
  r = hop(b, T(25, 4), 90, T(25, 6), { thick: 30, post: 4 });
  r = hop(b, T(25, 6), 90, T(26, 2), { orbs: [[T(25, 7), 'red']], thick: 90, post: 4 });
  b.to(T(26, 2)); b.tap(T(26, 2));
  b.ground(T(24, 2), b.s.k - 4);
  // ---------------------------------------------------------------- 13 swing 2x
  b.sec('Swing', 'swing'); b.mode('swing', T(26, 3) - 6); k0 = b.s.k;
  for (const q of [4, 6, 7.5, 9, 10, 11, 13, 14, 15.5, 17, 18, 19.5]) b.tap(T(26, q), 10); b.to(T(28, 5) - 10);
  b.gate(T(26, 6), 34, 34, { tip: 1 }); b.gate(T(27, 0), 34, 34, { w: 60 }); b.gate(T(27, 3), 32, 32, { tip: 3 }); b.gate(T(27, 6), 32, 32, { w: 60, tip: 2 }); b.gate(T(28, 1), 32, 32, { w: 30, tip: 1 }); b.gate(T(28, 3), 30, 30, { w: 60 });
  b.edge(k0 + 20, b.s.k - 6, { need: 20 });
  // ---------------------------------------------------------------- 14 mini ship 2x
  b.sec('Mini Ship', 'ship'); b.multi([...(b.s.g < 0 ? ['normal'] : []), 'ship', 'mini'], b.s.k + 2); k0 = b.s.k;
  b.fly([[T(29, 0), 170], [T(29, 1), 100], [T(29, 3), 200], [T(29, 4), 215], [T(29, 6), 110], [T(29, 7), 90], [T(30, 1), 170], [T(30, 2) - 6, 150]], { rel: 1, sw: 1, min: 2 });
  b.cave(k0 + 20, T(30, 1), { lo: 24, hi: 24, step: 60 }); b.edge(k0, T(30, 2) - 8, { need: 16 });
  // ---------------------------------------------------------------- 15 cube 3x into the second drop
  b.sec('Build Cube', 'cube'); b.multi(['big', 'cube', '3'], b.s.k + 2);
  b.to(T(30, 4)); r = hop(b, T(30, 4), 60, T(30, 6), { thick: 60, post: 6 }); k0 = T(30, 4);
  r = hop(b, T(30, 6), 120, T(31, 1), { orbs: [[T(30, 7), 'yellow']], thick: 30, post: 0 });
  r = hop(b, T(31, 1), 90, T(31, 5) - 28, { orbs: [[T(31, 2), 'pink']], thick: 30, post: -26 }); b.to(T(31, 5) - 30);
  b.ground(T(30, 5), b.s.k - 14);
  return r;
};

// spider run: [[click tick, height of the surface it jumps to], ...]
function spider(b, list, kEnd, o = {}) {
  const F = b.s.fl, C = b.s.ce, k0 = b.s.k, used = []; for (let i = 0; i < list.length; i++) {
    const [k, H] = list[i], kn = i + 1 < list.length ? list[i + 1][0] : kEnd; b.to(k); const g = b.s.g; if (!b.s.gr) throw new Error('spider not on a surface at click ' + i);
    const x0 = i && k - list[i - 1][0] < 40 ? snap(b.s.x - 15) : fl(b.s.x - 26), x1 = cl(b.X(kn) + (i + 2 < list.length && list[i + 2][0] - kn < 40 ? -8 : o.post === undefined ? 8 : o.post)); if (g > 0 ? H < C : H > F) { if (g > 0) b.fill(x0, H, x1, H + 30); else b.fill(x0, H - 30, x1, H) } used.push({ x0, x1, H }); b.tap(k, 10); if (Math.abs(b.s.y - (g > 0 ? H - 15 : H + 15)) > 1) throw new Error(`spider click ${i} lands at ${b.s.y} instead of ${H}`);
  }
  b.to(kEnd); b.edge(k0 + 4, kEnd, { need: 14, skip: x => used.some(s => (s.H === F || s.H === C) && x > s.x0 - 40 && x < s.x1 + 50) }); return used;
}
module.exports.spider = spider;
