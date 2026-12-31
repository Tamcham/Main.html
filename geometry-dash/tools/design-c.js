// Part 3: drop 2 to the end (song 1:04 - 1:44). Mostly wave, every other part is a short breather between two of them
const { T, snap, fl, cl, GD } = require('./builder.js'), { hop, roll, legs, beat, teeth, spider, band, flipAt } = require('./parts.js');
module.exports.drop2 = function (b) {
  let k0, P, r; const D = q => T(31, 5) + q * 30; // sixteenths after drop 2, a phrase has 64
  // ---------------------------------------------------------------- 11 DROP 2 wave 4x (choke 3)
  b.sec('DROP 2 Wave', 'wave'); b.multi(['4', 'wave'], D(0) - 28); k0 = b.s.k;
  P = beat(b, D(0), [3, 3, 2, 2, 3, 3, /**/ 3, 3, 2, 1, 1, 2, 2, 2, /**/ 2, 1, 1, 1, 1, 1, 1, 2], { ph: 15, y0: 45 }); b.wave(P);
  b.corridor(P.slice(0, 7), 75, 75); teeth(b, P.slice(5, 16), 58, j => [0, 0, 'block', 'l', 0, 0, 'spike', 'm', 'block', 0, 0][j]); band(b, P[6][0], P[14][0]); b.corridor(P.slice(14), 54, 54);
  // ---------------------------------------------------------------- 12 cube 3x: one orb, then a dash through the saws straight into the next wave
  b.sec('Drop 2 Cube', 'cube'); b.multi(['cube', '3'], b.s.k + 2); k0 = b.s.k;
  r = hop(b, D(46), 120, D(52), { orbs: [[D(48), 'yellow']], thick: 90, post: 0 });
  { const kj = D(52), ko = D(54), ke = D(59), p = b.peek(ko, [[kj, kj + 14]]).pop(); b.add(1704, p.x, p.y); b.tap(kj); b.press(ko); b.to(ke); const q = b.at(ko), z = b.at(ke);
    for (let x = snap(q.x) + 75, n = 0; x < z.x - 30; x += 65, n++) b.saw(x, p.y + (n % 2 ? 1 : -1) * [60, 50, 56, 60][n % 4], ['l', 'm', 'm', 'l'][n % 4]); }
  b.ground(D(46) + 10, b.s.k - 4);
  // ---------------------------------------------------------------- 13 mini wave 3x
  b.sec('Drop 2 Mini Wave', 'wave'); b.multi(['mini'], b.s.k + 2, 180, { h: 75, tw: [-60] }); b.multi(['wave'], b.s.k + 1, 150, { nf: 1, tw: [-60] }); if (b.h) b.release(b.s.k + 1); k0 = b.s.k;
  P = beat(b, D(62), [2, /**/ 1, 1, 2, 1, 1, 2, 1, 1, 2, 2, 2, /**/ 1, 1, 1, 1, 2, 1, 1, 1, 1, 2, 2, 2], { lim: 15, y0: 30 }); b.wave(P);
  teeth(b, P.slice(0, 14), j => j % 4 === 3 ? 90 : 86, j => [0, 'l', 0, 'spike', 'm', 'spike', 'l', 0, 'm', 'spike', 'l', 'm', 0][j]); band(b, P[0][0], P[12][0], P); b.corridor(P.slice(12), 90, 90);
  // ---------------------------------------------------------------- 14 ship 4x
  b.sec('Drop 2 Ship', 'ship'); b.multi(['big', 'ship', '4'], b.s.k + 2, undefined, { tw: [60] }); k0 = b.s.k; { const t = q => T(37, 3 + q);
    b.fly([[t(4), 215], [t(6), 110], [t(7), 95], [t(9), 205], [t(10), 200], [t(12), 80], [t(14), 180], [t(15), 190], [t(17), 100], [t(18) - 16, 110]], { rel: 1 });
    b.gate(t(4), 36, 36, { tip: 1, w: 60 }); b.cave(t(5) + 20, t(11), { lo: 36, hi: 36 }); { const p = b.at(t(12)); b.saw(p.x, p.y + 80, 'l'); b.saw(p.x + 10, p.y + 150, 'm') } b.gate(t(14), 34, 34, { tip: 3, w: 30 }); b.gate(t(16), 34, 34, { tip: 2, w: 60 });
    b.edge(k0 + 14, b.s.k - 6, { need: 22 }); }
  // ---------------------------------------------------------------- 15 symmetric dual wave 3x (choke 4): both icons mirror each other around y = 150
  b.sec('Dual Wave', 'wave'); b.multi(['3', 'wave'], b.s.k + 2, undefined, { tw: [-50] }); k0 = b.s.k; P = legs(b, b.s.k + 8, b.s.y > 150 ? [1, 2] : [2, 2]);
  { const y0 = P[0][1], up = Math.round((240 - y0) / 30), Q = [P[0]]; let d = 1; for (const c of [up, 5, 3, 4, 3, 2, 5, 4, 3, 4, 5, 3]) { const [x, y] = Q[Q.length - 1]; Q.push([x + 30 * c, y + d * 30 * c]); d = -d } const X0 = P[0][0] + (150 - y0);
    b.add(286, X0 + 22, 150); b.corridor([[P[0][0], y0], [X0, 150]], 45, 45); b.wave(Q.slice(0, 2), { end: false }); while (!b.s.dual) b.to(b.s.k + 1); b.wave(Q.slice(1), { early: 22 });
    const E = [[X0, 150]]; for (let j = 1; j < Q.length; j++) { const [xa, ya] = Q[j - 1], [xb, yb] = Q[j]; if (j > 1 && (ya - 150) * (yb - 150) < 0) E.push([xa + Math.abs(150 - ya), 150]); E.push([xb, 150 + Math.abs(yb - 150)]) }
    b.corridor(E, false, 75); b.corridor(E.map(p => [p[0], 300 - p[1]]), 75, false); for (let j = 1; j < Q.length - 1; j++) { const h = Math.abs(Q[j][1] - 150); if (h > 80 && j % 2) b.saw(Q[j][0], 150, 'm'); else if (h > 80) { b.blk(Q[j][0], 150); b.sp(Q[j][0], 165, 'up', 39); b.sp(Q[j][0], 135, 'down', 39); b.side(Q[j][0] - 15, 150, 'l', 39); b.side(Q[j][0] + 15, 150, 'r', 39) } else if (j === 9) b.saw(Q[j][0], 150, 's') } }
  // ---------------------------------------------------------------- 16 ball 3x with sixteenth doubles
  b.sec('Drop 2 Ball', 'ball'); b.multi(['single', 'ball'], b.s.k + 14, 135); if (b.h) b.release(b.s.k + 2);
  { const q0 = Math.ceil((b.s.k - D(0)) / 60 + 1.15), t = q => D(2 * (q0 + q)); console.log('ball starts at sixteenth', 2 * q0);
    roll(b, [[t(0), 0], [t(1), 120], [t(2), 30], [t(2.5), 90], [t(3), 30], [t(4), 150], [t(5), 60], [t(6), 180]], t(6) + 34); }
  // ---------------------------------------------------------------- 17 wave 4x with gravity portals on the turns: upside down controls from there on
  b.sec('Flip Wave', 'wave'); b.multi([...(b.s.g < 0 ? ['normal'] : []), '4', 'wave'], b.s.k + 2, undefined, { tw: [-60] }); k0 = b.s.k;
  P = beat(b, D(172), [3, 3, 2, 1, 1, 2, 3, 3, 2, /*flip*/ 2, 3, 3, 1, 1, 3, 2, 2, 3, /*back*/ 2, 2, 1, 1, 3, 3], { ph: 15, y0: 45 });
  b.wave(P.slice(0, 10), { end: false }); flipAt(b, P[9][0], P[9][1], 'flip'); b.wave(P.slice(9, 19), { end: false }); flipAt(b, P[18][0], P[18][1], 'normal'); b.wave(P.slice(18));
  b.corridor(P.slice(0, 11), 67.5, 67.5); teeth(b, P.slice(9, 17), 60, j => [0, 0, 'l', 'block', 0, 'spike', 'm', 0][j]); band(b, P[10][0], P[15][0]); b.corridor(P.slice(15), 60, 60);
  // ---------------------------------------------------------------- 18 spider 3x
  b.sec('Drop 2 Spider', 'spider'); b.multi([...(b.s.g < 0 ? ['normal'] : []), 'spider', '3'], b.s.k + 2);
  { const q0 = Math.ceil((b.s.k - D(0)) / 60 + 1.1), t = q => D(2 * (q0 + q)); console.log('spider starts at sixteenth', 2 * q0);
    spider(b, [[t(0), 150], [t(1), 0], [t(2), 240], [t(2.5), 120], [t(3), 210], [t(4), 60], [t(5), 270], [t(5.5), 0]], t(6.5)); }
  // ---------------------------------------------------------------- 19 last ship 3x: straight fly with three heights (choke 5)
  b.sec('Last Ship', 'ship'); b.multi([...(b.s.g < 0 ? ['normal'] : []), 'ship'], b.s.k + 2); k0 = b.s.k;
  { const A = Math.max(k0 + 70, D(246)), M = D(251), N = D(256), E = D(262); console.log('last ship at', ((k0 - D(0)) / 30).toFixed(1), 'tunnel', ((A - D(0)) / 30).toFixed(1));
    b.fly([[A, 105], [M - 26, 105], [M + 36, 165], [N - 26, 165], [N + 34, 120], [E - 30, 120], [E, 126]], { rel: 1, sw: .6, min: 2, w: 500 });
    const X = k => snap(b.at(k).x), xa = X(A), xm = X(M), xn = X(N), xe = X(E), run = (x0, x1, y, d) => { d > 0 ? b.wall(x0, x1, y, false) : b.wall(x0, x1, false, y); for (let x = x0 + 15; x < x1; x += 30) b.sp(x, y, d > 0 ? 'up' : 'down', 1722) };
    run(xa, xa + 60, 30, 1); run(xa + 60, xm + 90, 60, 1); run(xm + 90, xn - 30, 120, 1); run(xn - 30, xe, 60, 1); run(xa, xa + 60, 210, -1); run(xa + 60, xa + 120, 180, -1); run(xa + 120, xm - 60, 150, -1); run(xm - 60, xn + 60, 210, -1); run(xn + 60, xe, 180, -1); b.edge(k0 + 8, A, { need: 22 }); }
  // ---------------------------------------------------------------- 20 final wave 4x: wide, medium, narrow (choke 6)
  b.sec('Final Wave', 'wave'); b.multi(['4', 'wave'], b.s.k + 2); k0 = b.s.k;
  P = beat(b, Math.max(b.s.k + 8, D(264)), [2, 1, 2, 3, 3, 2, 2, 3, /**/ 1, 1, 2, 2, 1, 1, 3, 1, 1, 3, /**/ 2, 1, 1, 1, 1, 1, 1, 1, 1, 2, /**/ 3, 3, 2, 2], { ph: 15, y0: 45 }); b.wave(P);
  b.corridor(P.slice(0, 9), 75, 75); b.corridor(P.slice(8, 19), 60, 60); b.corridor(P.slice(18, 29), 49.5, 49.5); b.corridor(P.slice(28), 75, 75);
  // ---------------------------------------------------------------- 21 end: cube on the last hit
  b.sec('End', 'cube'); b.multi(['cube', '2'], b.s.k + 2, 45); { const kj = Math.max(b.s.k + 40, T(51, 6)), f = b.peek(kj + 200, [[kj, kj + 14]]), x = snap(b.X(kj) + 88, 15); b.sps(x - 30, 3, 0, 'up'); b.tap(kj); b.to(T(52, 0) - 36) }
  return r;
};
