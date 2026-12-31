// Part 3: drop 2 to the end (1:04 - 1:45)
const { T, snap, fl, cl, GD } = require('./builder.js'), { hop, roll, legs } = require('./design-a.js'), { teeth, spider } = require('./design-b.js');
const band = (b, x0, x1, kind = 39) => { for (let x = x0 + 15; x < x1; x += 30) { b.sp(x, b.s.fl, 'up', kind); b.sp(x, b.s.ce, 'down', kind) } };
module.exports.drop2 = function (b) {
  let k0, P, r;
  // ---------------------------------------------------------------- 16 DROP 2 wave 3x
  b.sec('DROP 2 Wave', 'wave'); b.mode('wave', T(31, 5) - 28); k0 = b.s.k;
  P = legs(b, T(31, 5) - 6, [6, 5, 4, 3, 5, 3, 2, 6, /**/ 4, 3, 5, 5, 3, 2, /**/ 2, 2, 2, 3, 2, 2, 3, 2, 2, 2, 2, 3], { ph: 0 }); b.wave(P);
  b.corridor(P.slice(0, 9), 60, 60);
  teeth(b, P.slice(7, 16), j => j === 4 ? 66 : 48, j => [0, 0, 'spike', 'm', 'block', 'l', 'spike', 'm', 0][j]); band(b, P[8][0], P[14][0]);
  b.corridor(P.slice(14), 52.5, 52.5);
  // ---------------------------------------------------------------- 17 cube 3x: gravity orbs and a dash through the saws
  b.sec('Drop 2 Cube', 'cube'); b.mode('cube', b.s.k + 2); k0 = b.s.k;
  r = hop(b, T(34, 3), 150, T(34, 6), { orbs: [[T(34, 4), 'green']], thick: 180, post: 0 });
  r = hop(b, T(34, 6), 120, T(35, 0), { thick: 210, post: 0 });
  r = hop(b, T(35, 0), 30, T(35, 3), { orbs: [[T(35, 1), 'green']], thick: 30, post: 0 });
  { const kj = T(35, 3), ko = T(35, 4), ke = T(35, 6) + 6, p = b.peek(ko, [[kj, kj + 14]]).pop(); b.add(1704, p.x, p.y); b.tap(kj); b.press(ko); b.to(ke); const q = b.at(ko), z = b.at(ke);
    for (let x = snap(q.x) + 75, n = 0; x < z.x + 20; x += 65, n++) b.saw(x, p.y + (n % 2 ? 1 : -1) * [60, 50, 56, 60][n % 4], ['l', 'm', 'm', 'l'][n % 4]); b.release(ke); }
  r = hop(b, T(35, 6) + 8, 60, T(35, 7) + 4, { nojump: 1, thick: 60, post: 0 });
  r = hop(b, T(35, 7) + 4, 90, T(36, 2), { orbs: [[T(36, 0), 'yellow']], thick: 90, post: 0 });
  b.to(T(36, 2)); b.tap(T(36, 2)); b.lid(T(34, 4) + 20, T(35, 2) + 40, 270); b.ground(T(34, 3) + 10, b.s.k - 4);
  // ---------------------------------------------------------------- 18 ship 4x
  b.sec('Drop 2 Ship', 'ship'); b.multi(['ship', '4'], T(36, 3) - 14); k0 = b.s.k;
  b.fly([[T(36, 5), 215], [T(36, 7), 110], [T(37, 0), 95], [T(37, 2), 205], [T(37, 3), 200], [T(37, 5), 80], [T(37, 7), 180], [T(38, 0), 190], [T(38, 2), 100], [T(38, 3) - 8, 110]], { rel: 1 });
  b.gate(T(36, 5), 36, 36, { tip: 1, w: 60 }); b.cave(T(36, 6) + 20, T(37, 4), { lo: 36, hi: 36 }); { const p = b.at(T(37, 5)); b.saw(p.x, p.y + 80, 'l'); b.saw(p.x + 10, p.y + 150, 'm') } b.gate(T(37, 7), 34, 34, { tip: 3, w: 30 }); b.gate(T(38, 1), 34, 34, { tip: 2, w: 60 });
  b.edge(k0 + 14, b.s.k - 6, { need: 22 });
  // ---------------------------------------------------------------- 19 ufo 3x with one gravity flip
  b.sec('Drop 2 UFO', 'ufo'); b.multi(['ufo', '3'], b.s.k + 2); k0 = b.s.k;
  for (const q of [4, 5, 7, 8]) b.tap(T(38, q), 10); b.mode('flip', T(39, 1)); for (const q of [2, 3, 5, 6.5, 7.5]) b.tap(T(39, q), 10); b.mode('normal', T(40, 0) + 14); b.tap(T(40, 1), 10); b.tap(T(40, 2), 10); b.to(T(40, 3) - 40);
  b.gate(T(38, 4) + 30, 14, 14, { grid: 15, w: 30 }); b.gate(T(38, 6), 14, 14, { grid: 15, w: 60 }); b.gate(T(38, 7) + 34, 14, 14, { grid: 15, w: 30, tip: 1 }); b.gate(T(39, 2) + 30, 14, 14, { grid: 15, tip: 2, w: 30 }); { const p = b.at(T(39, 4) - 6); b.saw(p.x, p.y - 62, 'l'); b.saw(p.x + 6, p.y + 64, 'l') } b.gate(T(39, 6), 14, 14, { grid: 15, w: 60 });
  b.edge(k0 + 14, b.s.k - 6, { need: 18 });
  // ---------------------------------------------------------------- 20 symmetric dual wave 3x (choke 4): both icons mirror each other around y = 150
  b.sec('Dual Wave', 'wave'); b.mode('wave', T(40, 3) - 30); k0 = b.s.k; P = legs(b, T(40, 3) - 8, b.s.y > 150 ? [1, 2] : [2, 2]);
  { const y0 = P[0][1], up = Math.round((240 - y0) / 30), Q = [P[0]]; let d = 1; for (const c of [up, 5, 3, 4, 3, 2, 5, 4, 3, 4, 5, 3]) { const [x, y] = Q[Q.length - 1]; Q.push([x + 30 * c, y + d * 30 * c]); d = -d } const X0 = P[0][0] + (150 - y0);
    b.add(286, X0 + 22, 150); b.corridor([[P[0][0], y0], [X0, 150]], 45, 45); b.wave(Q.slice(0, 2), { end: false }); while (!b.s.dual) b.to(b.s.k + 1); b.wave(Q.slice(1), { early: 22 });
    const E = [[X0, 150]]; for (let j = 1; j < Q.length; j++) { const [xa, ya] = Q[j - 1], [xb, yb] = Q[j]; if (j > 1 && (ya - 150) * (yb - 150) < 0) E.push([xa + Math.abs(150 - ya), 150]); E.push([xb, 150 + Math.abs(yb - 150)]) }
    b.corridor(E, false, 75); b.corridor(E.map(p => [p[0], 300 - p[1]]), 75, false); for (let j = 1; j < Q.length - 1; j++) { const h = Math.abs(Q[j][1] - 150); if (h > 80 && j % 2) b.saw(Q[j][0], 150, j > 1 && j % 4 === 1 ? 'l' : 'm'); else if (h > 80) { b.blk(Q[j][0], 150); b.sp(Q[j][0], 165, 'up'); b.sp(Q[j][0], 135, 'down'); b.side(Q[j][0] - 15, 150, 'l'); b.side(Q[j][0] + 15, 150, 'r') } else if (h > 50 && j > 2) b.saw(Q[j][0], 150, 's') } }
    // ---------------------------------------------------------------- 21 ball 3x with sixteenth doubles
  b.sec('Drop 2 Ball', 'ball'); b.multi(['single', 'ball'], b.s.k + 14, 135); if (b.h) b.release(b.s.k + 2);
  { const q0 = Math.ceil(((b.s.k / 240 - .629) / .25 - 42 * 8 + 1.15)), t = q => T(42, q0 + q); console.log('ball starts at q', q0);
    roll(b, [[t(0), 0], [t(1), 120], [t(2), 30], [t(2.5), 90], [t(3), 30], [t(4), 150], [t(5), 60], [t(6), 180], [t(6.5), 120], [t(7), 180], [t(8.5), 30], [t(10), 180], [t(11), 60], [t(12), 180]], t(12) + 34); }
  // ---------------------------------------------------------------- 22 spider 3x
  b.sec('Drop 2 Spider', 'spider'); b.multi([...(b.s.g < 0 ? ['normal'] : []), 'spider'], b.s.k + 2);
  { const q0 = Math.ceil((b.s.k / 240 - .629) / .25 - 44 * 8 + 1.25), t = q => T(44, q0 + q); console.log('spider starts at q', q0);
    spider(b, [[t(0), 150], [t(1), 0], [t(2), 240], [t(2.5), 120], [t(3), 210], [t(4), 60], [t(5.5), 270], [t(6), 150], [t(7), 240], [t(7.5), 90], [t(8), 180], [t(9), 0]], t(10) - 20); }
  // ---------------------------------------------------------------- 23 mini wave 3x
  b.sec('Mini Wave', 'wave'); b.multi([...(b.s.g < 0 ? ['normal'] : []), 'mini', 'wave'], b.s.k + 2); k0 = b.s.k;
  P = legs(b, b.s.k + 12, [4, 3, 2, 3, 4, 2, 2, 4, 3, 2, 2, 3, 2, 2, 3, 2], { y0: 30, lim: 15 }); b.wave(P); b.corridor(P, 90, 90);
  // ---------------------------------------------------------------- 24 robot 3x: four hops, four different holds
  b.sec('Drop 2 Robot', 'robot'); b.to(b.s.k + 26); b.multi(['big', 'robot'], b.s.k + 2); { const q0 = Math.ceil((b.s.k / 240 - .629) / .25 - 47 * 8 + 1), t = q => T(47, q0 + q), rob = (k, hold, H, kn, o) => hop(b, k, H, kn, Object.assign({ hold }, o)); console.log('robot starts at q', q0); k0 = b.s.k;
    r = rob(t(0), 24, 90, t(3), { orbs: [[t(1), 'yellow']], thick: 90, post: 0 });
    r = rob(t(3), 40, 120, t(5), { thick: 30, post: 0 }); b.sps(r.x0 + 15, Math.round((r.x1 - r.x0) / 30), 90, 'down', 39);
    b.to(t(5)); { const p = b.peek(t(6), [[t(5), t(5) + 12]]).pop(); b.add(141, p.x, p.y); b.tap(t(5), 12); b.tap(t(6), 12) } b.ground(t(0) + 10, b.s.k);
    // -------------------------------------------------------------- 25 last ship 3x: flips, then a straight run
    b.sec('Last Ship', 'ship'); b.mode('ship', t(7) + 6); k0 = b.s.k; const u = q => t(8 + q);
    b.fly([[u(1), 112], [u(2), 165], [u(2) + 10, 172]], { rel: 1, sw: .8 }); b.mode('flip', u(2) + 12); b.fly([[u(3) + 40, 112], [u(5), 165], [u(5) + 10, 168]], { rel: 1, sw: .8 }); b.mode('normal', u(5) + 12);
    const E = T(50, 0) - 10, A = u(7) + 10, M = T(49, 1), N = T(49, 5); b.fly([[A, 105], [M - 26, 105], [M + 36, 165], [N - 26, 165], [N + 34, 120], [E - 40, 120], [E, 128]], { rel: 1, sw: .6, min: 2, w: 500 });
    b.cave(u(0) + 24, u(2) - 10, { lo: 40, hi: 40 }); b.cave(u(3) - 10, u(5), { lo: 38, hi: 38 }); { const X = k => snap(b.at(k).x), xa = X(A), xm = X(M), xn = X(N), xe = X(E), run = (x0, x1, y, d) => { d > 0 ? b.wall(x0, x1, y, false) : b.wall(x0, x1, false, y); for (let x = x0 + 15; x < x1; x += 30) b.sp(x, y, d > 0 ? 'up' : 'down', 1722) };
      run(xa, xa + 60, 30, 1); run(xa + 60, xm + 60, 60, 1); run(xm + 60, xn - 30, 120, 1); run(xn - 30, xe, 60, 1); run(xa, xa + 60, 210, -1); run(xa + 60, xa + 120, 180, -1); run(xa + 120, xm - 30, 150, -1); run(xm - 30, xn + 60, 210, -1); run(xn + 60, xe, 180, -1); b.saw(X(N + 60), 165, 's'); b.saw(X(E) - 30, 75, 's') } b.edge(k0 + 8, A, { need: 22 }); }
  // ---------------------------------------------------------------- 26 final wave 4x (choke 5)
  b.sec('Final Wave', 'wave'); b.multi(['4', 'wave'], b.s.k + 2); k0 = b.s.k;
  P = legs(b, b.s.k + 12, [6, 4, 2, 3, 6, 5, 3, 2, 4, 6, 4, 2, 2, 2, 2, 4], { y0: 45, lim: 15 }); b.wave(P); b.corridor(P.slice(0, 10), 75, 75); b.corridor(P.slice(9), 52.5, 52.5);
  // ---------------------------------------------------------------- 27 end: cube on the last hit
  b.sec('End', 'cube'); b.multi(['cube', '2'], b.s.k + 2, 45); { const kj = T(51, 6), f = b.peek(kj + 200, [[kj, kj + 14]]), x = snap(b.X(kj) + 88, 15); b.sps(x - 30, 3, 0, 'up'); b.tap(kj); b.to(T(52, 0) - 36) }
  return r;
};
