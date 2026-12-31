// Part 3: drop 2 to the last hit (song 1:04 - 1:41). Mostly wave, every other part is a short breather between two of them
const { T, snap, fl, cl, GD } = require('./builder.js'), { hop, roll, song, near, teeth, spider, band, flipAt } = require('./parts.js');
module.exports.drop2 = function (b) {
  let k0, P, r, j, i; const D = q => T(31, 5) + q * 30; // sixteenths after drop 2, a phrase has 64
  // ---------------------------------------------------------------- 11 DROP 2 wave 4x (choke 3)
  b.sec('DROP 2 Wave', 'wave'); b.multi(['4', 'wave'], D(0) - 28); k0 = b.s.k;
  P = song(b, D(0), [[D(16), [2, 3]], [D(32), [1, 2, 3]], [D(44), [1, 2], .8]], { y0: 45, lim: 40, end: -1 }); b.wave(P); j = near(P, D(16)); i = near(P, D(31));
  b.corridor(P.slice(0, j + 1), 72, 72); teeth(b, P.slice(j - 1, i + 2), 58, j => [0, 0, 'block', 'l', 0, 'm', 'spike', 0, 'block', 'm', 0, 'spike'][j]); band(b, P[j][0], P[i][0]); b.corridor(P.slice(i), 54, 54);
  // ---------------------------------------------------------------- 12 cube 3x: one orb, then a dash through the saws straight into the next wave
  b.sec('Drop 2 Cube', 'cube'); b.multi(['cube', '3'], b.s.k + 2, undefined, { tw: [-55, -105] }); k0 = b.s.k;
  r = hop(b, D(46), 120, D(52), { orbs: [[D(48), 'yellow']], thick: 90, post: 0 });
  { const kj = D(52), ko = D(54), ke = D(59), p = b.peek(ko, [[kj, kj + 14]]).pop(); b.add(1704, p.x, p.y); b.tap(kj); b.press(ko); b.to(ke); const q = b.at(ko), z = b.at(ke);
    for (let x = snap(q.x) + 75, n = 0; x < z.x - 30; x += 65, n++) b.saw(x, p.y + (n % 2 ? 1 : -1) * [60, 50, 56, 60][n % 4], ['l', 'm', 'm', 'l'][n % 4]); }
  b.ground(D(46) + 10, b.s.k - 4);
  // ---------------------------------------------------------------- 13 mini wave 3x
  b.sec('Drop 2 Mini Wave', 'wave'); b.multi(['mini'], b.s.k + 2, 180, { h: 75, tw: [-60] }); b.multi(['wave'], b.s.k + 1, 150, { nf: 1, tw: [-60] }); if (b.h) b.release(b.s.k + 1); k0 = b.s.k;
  P = song(b, null, [[D(78), [1, 2]], [D(90), [1, 2], .2]], { lim: 15, end: 1, err: .8 }); b.wave(P); j = near(P, D(76));
  teeth(b, P.slice(0, j + 2), j => j % 4 === 3 ? 94 : 90, j => [0, 'l', 0, 'spike', 'm', 'spike', 'l', 0, 'm', 'spike', 'l', 'm', 0][j]); band(b, P[0][0], P[j][0], P); b.corridor(P.slice(j), 90, 90);
  // ---------------------------------------------------------------- 14 ship 4x
  b.sec('Drop 2 Ship', 'ship'); b.multi(['big', 'ship', '4'], b.s.k + 2, undefined, { tw: [60, 120, -60, -110] }); k0 = b.s.k; { const t = q => T(37, 3 + q);
    b.fly([[t(4), 215], [t(6), 110], [t(7), 95], [t(9), 205], [t(10), 200], [t(12), 80], [t(14), 180], [t(15), 190], [t(17), 100], [t(18) - 16, 110]], { rel: 1 });
    b.gate(t(4), 36, 36, { tip: 1, w: 60 }); b.cave(t(5) + 20, t(11), { lo: 36, hi: 36 }); { const p = b.at(t(12)); b.saw(p.x, p.y + 80, 'l'); b.saw(p.x + 10, p.y + 150, 'm') } b.gate(t(14), 34, 34, { tip: 3, w: 30 }); b.gate(t(16), 34, 34, { tip: 2, w: 60 });
    b.edge(k0 + 14, b.s.k - 6, { need: 22 }); }
  // ---------------------------------------------------------------- 15 symmetric dual wave 3x (choke 4): both icons mirror each other around y = 150
  b.sec('Dual Wave', 'wave'); b.multi(['3', 'wave'], b.s.k + 2, undefined, { tw: [-50] }); k0 = b.s.k;
  { P = song(b, null, [[D(158), [1, 2, 3]]], { ph: 0, lim: 40, first: [2, 3], ok: (y, d) => d > 0 ? y <= 90 : y >= 210 }); const y0 = P[0][1], X0 = P[0][0] + Math.abs(150 - y0);
    b.add(286, X0 + 22, 150); b.corridor([[P[0][0], y0], [X0, 150]], 45, 45); b.wave(P.slice(0, 2), { end: false }); while (!b.s.dual) b.to(b.s.k + 1); b.wave(P.slice(1), { early: 22 });
    const E = [[X0, 150]]; for (let j = 1; j < P.length; j++) { const [xa, ya] = P[j - 1], [xb, yb] = P[j]; if (j > 1 && (ya - 150) * (yb - 150) < 0) E.push([xa + Math.abs(150 - ya), 150]); E.push([xb, 150 + Math.abs(yb - 150)]) }
    b.corridor(E, false, 78); b.corridor(E.map(p => [p[0], 300 - p[1]]), 78, false); let n = 0;
    for (let j = 1; j < P.length - 1; j++) { const h = Math.abs(P[j][1] - 150), x = P[j][0], outer = (P[j][1] - 150) * (P[j][1] - P[j - 1][1]) > 0; if (h < 60 || !outer) continue; n++; if (n < 2) continue; if (h > 80 && n % 2) b.saw(x, 150, n % 4 === 3 ? 'm' : 's'); else if (h > 80) { b.blk(x, 150); b.sp(x, 165, 'up', 39); b.sp(x, 135, 'down', 39); } else b.saw(x, 150, 's') } }
  // ---------------------------------------------------------------- 16 ball 3x with sixteenth doubles
  b.sec('Drop 2 Ball', 'ball'); b.multi(['single', 'ball'], b.s.k + 14, 135); if (b.h) b.release(b.s.k + 2);
  { const q0 = Math.ceil((b.s.k - D(0)) / 60 + 1.15), t = q => D(2 * (q0 + q)); console.log('ball starts at sixteenth', 2 * q0);
    roll(b, [[t(0), 0], [t(1), 120], [t(2), 30], [t(2.5), 90], [t(3), 30], [t(4), 150], [t(5), 60], [t(6), 180]], t(6) + 34); }
  // ---------------------------------------------------------------- 17 wave 4x with gravity portals on the turns: upside down controls from there on
  b.sec('Flip Wave', 'wave'); b.multi([...(b.s.g < 0 ? ['normal'] : []), '4', 'wave'], b.s.k + 2, undefined, { tw: [-60] }); k0 = b.s.k;
  P = song(b, null, [[D(190), [1, 2, 3]], [D(216), [1, 2, 3], .2]], { ph: 15, lim: 40, end: -1 }); j = near(P, D(188)); i = near(P, D(204));
  b.wave(P.slice(0, j + 1), { end: false }); flipAt(b, P[j][0], P[j][1], 'flip'); b.wave(P.slice(j, i + 1), { end: false }); flipAt(b, P[i][0], P[i][1], 'normal'); b.wave(P.slice(i));
  b.corridor(P.slice(0, j + 2), 67.5, 67.5); teeth(b, P.slice(j, i - 1), 60, j => [0, 0, 'l', 'block', 0, 'spike', 'm', 0][j]); band(b, P[j + 1][0], P[i - 2][0]); b.corridor(P.slice(i - 2), 60, 60);
  // ---------------------------------------------------------------- 18 spider 3x
  b.sec('Drop 2 Spider', 'spider'); b.multi([...(b.s.g < 0 ? ['normal'] : []), 'spider', '3'], b.s.k + 2, undefined, { tw: [60] });
  { const q0 = Math.ceil((b.s.k - D(0)) / 60 + 1.1), t = q => D(2 * (q0 + q)); console.log('spider starts at sixteenth', 2 * q0);
    spider(b, [[t(0), 150], [t(1), 0], [t(2), 240], [t(2.5), 120], [t(3), 210], [t(4), 60], [t(5), 270], [t(5.5), 0]], t(6.5)); }
  // ---------------------------------------------------------------- 19 last ship 3x: straight fly with three heights (choke 5)
  b.sec('Last Ship', 'ship'); b.multi([...(b.s.g < 0 ? ['normal'] : []), 'ship'], b.s.k + 2); k0 = b.s.k;
  { const A = Math.max(k0 + 60, D(240)), M = D(245), N = D(249), E = D(254); console.log('last ship at', ((k0 - D(0)) / 30).toFixed(1), 'tunnel', ((A - D(0)) / 30).toFixed(1));
    b.fly([[A, 105], [M - 26, 105], [M + 36, 165], [N - 26, 165], [N + 34, 120], [E - 30, 120], [E, 126]], { rel: 1, sw: .6, min: 2, w: 500 });
    const X = k => snap(b.at(k).x), xa = X(A), xm = X(M), xn = X(N), xe = X(E), run = (x0, x1, y, d) => { d > 0 ? b.wall(x0, x1, y, false) : b.wall(x0, x1, false, y); for (let x = x0 + 15; x < x1; x += 30) b.sp(x, y, d > 0 ? 'up' : 'down', 1722) };
    run(xa, xa + 60, 30, 1); run(xa + 60, xm + 90, 60, 1); run(xm + 90, xn - 30, 120, 1); run(xn - 30, xe, 60, 1); run(xa, xa + 60, 210, -1); run(xa + 60, xa + 120, 180, -1); run(xa + 120, xm - 60, 150, -1); run(xm - 60, xn + 60, 210, -1); run(xn + 60, xe, 180, -1); b.edge(k0 + 8, A, { need: 22 }); }
  // ---------------------------------------------------------------- 20 final wave 4x: wide, medium, narrow (choke 6)
  b.sec('Final Wave', 'wave'); b.multi(['4', 'wave'], b.s.k + 2); k0 = b.s.k;
  P = song(b, null, [[D(270), [2, 3]], [D(280), [1, 2, 3]], [D(290), [1, 2], .8], [D(296), [2, 3]]], { ph: 15, lim: 40, end: -1 }); b.wave(P); const f = [D(269), D(279), D(290)].map(k => near(P, k));
  b.corridor(P.slice(0, f[0] + 1), 75, 75); b.corridor(P.slice(f[0], f[1] + 1), 60, 60); b.corridor(P.slice(f[1], f[2] + 1), 49.5, 49.5); b.corridor(P.slice(f[2]), 75, 75);
  // ---------------------------------------------------------------- 21 end: the last hit of the song, before it fades out
  b.sec('End', 'cube'); b.multi(['cube', '2'], b.s.k + 2, 45, { tw: [60, 120] }); { const kj = Math.max(b.s.k + 40, D(301)), x = snap(b.X(kj) + 88, 15); b.sps(x - 30, 3, 0, 'up'); b.tap(kj); b.to(kj + 100) }
  return r;
};
