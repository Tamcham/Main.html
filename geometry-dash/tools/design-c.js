// Part 3: drop 2 to the last hit (song 1:04 - 1:41). Mostly wave, every other part is a short breather between two of them
const { T, snap, fl, cl, GD } = require('./builder.js'), { hop, roll, song, ride, cut, near, tick, props, spider, band, flipAt } = require('./parts.js');
module.exports.drop2 = function (b) {
  let k0, P, r, j, i; const D = q => T(31, 5) + q * 30; // sixteenths after drop 2, a phrase has 64
  // ---------------------------------------------------------------- 11 DROP 2 wave 4x: you hold on to the ceiling and let go on the drop (choke 3)
  b.sec('DROP 2 Wave', 'wave'); b.multi(['wave', '4'], b.s.k + 2, undefined, { tw: [60, -60], nf: 1 });
  P = song(b, D(0), [[D(14), [1, 2, 3], -.3], [D(32), [1, 2, 3], .1], [D(44), [1, 2], .4]], { end: -1 }); ride(b, P); j = near(P, D(14)); i = near(P, D(31));
  b.corridor(P.slice(0, j + 1), 75, 75); props(b, P.slice(j - 1, i + 2), j => [0, 0, ['fang', 56, 3], ['fang', 56, 2], ['dia', 58, 2], ['fang', 56, 3], ['saw', 58, 'l']][j % 5 + 2] || 0); band(b, P[j][0], P[i][0]); b.corridor(P.slice(i), 56, 56);
  // ---------------------------------------------------------------- 12 cube 3x: one orb, then a dash through the saws
  b.sec('Drop 2 Cube', 'cube'); b.multi(['cube', '3'], b.s.k + 2, undefined, { tw: [-55, -105, 60] });
  r = hop(b, D(47), 120, D(52), { orbs: [[D(49), 'yellow']], thick: 90, post: 0 });
  { const kj = D(52), ko = D(54), ke = D(60), p = b.peek(ko, [[kj, kj + 14]]).pop(); b.add(1704, p.x, p.y); b.tap(kj); b.press(ko); b.to(ke); const q = b.at(ko), z = b.at(ke);
    for (let x = snap(q.x) + 75, n = 0; x < z.x - 30; x += 65, n++) b.saw(x, p.y + (n % 2 ? 1 : -1) * [60, 50, 56, 60][n % 4], ['l', 'm', 'm', 'l'][n % 4]); }
  b.ground(D(47) + 10, b.s.k - 4);
  // ---------------------------------------------------------------- 13 mini wave 3x: still holding, so it glides up to the ceiling. Half a second to look, then let go
  b.sec('Drop 2 Mini Wave', 'wave'); b.multi(['wave', 'mini'], b.s.k + 2, undefined, { nf: 1, tw: [60, -60, -120, -180] });
  P = song(b, D(66), [[D(80), [1, 2]], [D(92), [1, 2], .2]], { lim: 20, off: .25, end: -1, room: 140 }); ride(b, P); j = near(P, D(79));
  props(b, P.slice(0, j + 2), j => [['saw', 92, 'l'], ['fang', 96, 2], ['saw', 90, 'm'], ['fang', 92, 1], ['fang', 96, 2]][j % 5]); band(b, P[1][0], P[j][0], P); b.corridor(P.slice(j), 92, 92);
  // ---------------------------------------------------------------- 14 ship 4x
  b.sec('Drop 2 Ship', 'ship'); b.multi(['big', 'ship', '4'], b.s.k + 2, undefined, { tw: [60, 120, -60, -110] }); k0 = b.s.k; { const t = q => D(92 + 2 * q);
    b.fly([[t(2.5), 40], [t(4.5), 200], [t(6), 110], [t(7), 95], [t(9), 205], [t(10), 200], [t(12), 80], [t(14), 180], [t(15), 190], [t(16.4), 150], [t(18) + 10, 238]], { wait: 72 });
    b.gate(t(4) + 20, 36, 36, { tip: 1, w: 60 }); b.cave(t(5) + 20, t(11), { lo: 36, hi: 36 }); { const p = b.at(t(12)); b.saw(p.x, p.y + 80, 'l'); b.saw(p.x + 10, p.y + 150, 'm') } b.gate(t(14), 34, 34, { tip: 3, w: 30 }); b.gate(t(16), 34, 34, { tip: 3, w: 60 });
    b.edge(k0 + 14, b.s.k - 6, { need: 22 }); }
  // ---------------------------------------------------------------- 15 symmetric dual wave 3x (choke 4): both icons mirror each other around y = 150
  b.sec('Dual Wave', 'wave'); if (b.h) b.release(b.s.k); b.multi(['3', 'wave'], b.s.k + 2, undefined, { tw: [60, -60, -120, -180] });
  { P = song(b, null, [[D(138), [1, 2, 3], -.2], [D(148), [1, 2, 3], .2], [D(160), [1, 2, 3], -.2]], { first: [3], flim: 14, lim: 34, rep: 2.4, ok: (y, d) => d > 0 ? y <= 90 : y >= 210 }); const y0 = P[0][1], X0 = P[0][0] + Math.abs(150 - y0);
    b.add(286, X0 + 22, 150); b.corridor([[P[0][0], y0], [X0, 150]], 45, 45); ride(b, cut(P, 0, 2), { end: false }); while (!b.s.dual) b.to(b.s.k + 1); ride(b, cut(P, 1), { early: 8 });
    const E = [[X0, 150]]; for (let j = 1; j < P.length; j++) { const [xa, ya] = P[j - 1], [xb, yb] = P[j]; const flat = y => Math.abs(y - 150) < 18; if (j > 1 && (ya - 150) * (yb - 150) < 0 && !flat(ya) && !flat(yb)) E.push([xa + Math.abs(150 - ya), 150]); E.push([xb, flat(yb) ? 150 : 150 + Math.abs(yb - 150)]) }
    b.corridor(E, false, 78); b.corridor(E.map(p => [p[0], 300 - p[1]]), 78, false); let n = 0;
    for (let j = 1; j < P.length - 1; j++) { const h = Math.abs(P[j][1] - 150), x = P[j][0], outer = (P[j][1] - 150) * (P[j][1] - P[j - 1][1]) > 0; if (h < 60 || !outer) continue; n++; if (n < 2) continue; if (h > 100 && n % 2) b.saw(x, 150, 'm'); else if (h > 80) { b.blk(x, 150); b.sp(x, 165, 'up', 39); b.sp(x, 135, 'down', 39); } else b.saw(x, 150, 's') } }
  // ---------------------------------------------------------------- 16 ball 3x with sixteenth doubles
  b.sec('Drop 2 Ball', 'ball'); b.multi(['single', 'ball'], b.s.k + 14, undefined, { tw: [60, -60, -120, -165], nf: 1 }); if (b.h) b.release(b.s.k + 2);
  { const q0 = Math.ceil((b.s.k - D(0)) / 60 + 2.1), t = q => D(2 * (q0 + q)); console.log('ball starts at sixteenth', 2 * q0);
    roll(b, [[t(0), 0], [t(1), 120], [t(2), 30], [t(2.5), 90], [t(3), 30], [t(4), 150], [t(5), 60]], t(5) + 44); }
  // ---------------------------------------------------------------- 17 wave 4x with gravity portals on the turns: upside down controls from there on
  b.sec('Flip Wave', 'wave'); b.multi(['4', 'wave'], b.s.k + 2, undefined, { tw: [-60, 60, -120], nf: 1 });
  { const q0 = 2 * Math.ceil((b.s.k - D(0)) / 60 + 1.5); P = song(b, D(q0), [[D(192), [1, 2, 3], -.2], [D(215), [1, 2, 3], .1]], { end: -1, rep: 1.5 });
    // gravity changes on turns that are followed by a long leg: time to notice it
    const long = k => { const a = near(P, k); let m = a; for (let v = a - 2; v <= a + 3; v++) if (v > 1 && v < P.length - 2) { const L = v => P.q[v + 1] - P.q[v] - Math.abs(v - a) * .1; if (L(v) > L(m)) m = v } return m }, f = [D(186), D(197), D(208)].map(long); let a = 0; f.forEach((v, n) => { ride(b, cut(P, a, v + 1)); flipAt(b, P[v][0], P[v][1], n % 2 ? 'flip' : 'normal'); a = v }); ride(b, cut(P, a));
    b.corridor(P.slice(0, f[0] + 2), 70, 70); props(b, P.slice(f[0], f[1] + 1), j => j < 2 ? 0 : [['dia', 60, 2], ['fang', 58, 2], ['saw', 58, 'l'], ['dia', 60, 1]][j % 4]); band(b, P[f[0] + 1][0], P[f[1]][0]); b.corridor(P.slice(f[1], f[2] + 2), 64, 64); props(b, P.slice(f[2] + 1), j => [['fang', 58, 3], ['saw', 56, 'm']][j % 2]); band(b, P[f[2] + 1][0], P[P.length - 1][0]); }
  // ---------------------------------------------------------------- 18 spider 3x
  b.sec('Drop 2 Spider', 'spider'); b.multi([...(b.s.g < 0 ? ['normal'] : []), 'spider', '3'], b.s.k + 2, undefined, { tw: [60, -60, 130] });
  { const q0 = Math.ceil((b.s.k - D(0)) / 60 + 1.1), t = q => D(2 * (q0 + q)); console.log('spider starts at sixteenth', 2 * q0);
    spider(b, [[t(0), 150], [t(1), 0], [t(2), 240], [t(2.5), 120], [t(3), 210], [t(4), 60], [t(5), 270], [t(5.5), 0]], t(6.5)); }
  // ---------------------------------------------------------------- 19 last ship 3x: straight fly with three heights (choke 5)
  b.sec('Last Ship', 'ship'); b.multi([...(b.s.g < 0 ? ['normal'] : []), 'ship'], b.s.k + 2, undefined, { tw: [60, 120, 180, 240] }); k0 = b.s.k;
  { const A = Math.max(k0 + 72, D(241)), M = D(245), N = D(249), E = D(254); console.log('last ship at', ((k0 - D(0)) / 30).toFixed(1), 'tunnel', ((A - D(0)) / 30).toFixed(1));
    b.fly([[A, 105], [M - 26, 105], [M + 36, 165], [N - 26, 165], [N + 34, 120], [E - 30, 120], [E, 126]], { rel: 1, sw: .6, min: 2, w: 500, wait: 80 });
    const X = k => snap(b.at(k).x), xa = X(A), xm = X(M), xn = X(N), xe = X(E), run = (x0, x1, y, d) => { d > 0 ? b.wall(x0, x1, y, false) : b.wall(x0, x1, false, y); for (let x = x0 + 15; x < x1; x += 30) b.sp(x, y, d > 0 ? 'up' : 'down', 1722) };
    run(xa, xa + 60, 30, 1); run(xa + 60, xm + 90, 60, 1); run(xm + 90, xn - 30, 120, 1); run(xn - 30, xe, 60, 1); run(xa, xa + 60, 210, -1); run(xa + 60, xa + 120, 180, -1); run(xa + 120, xm - 60, 150, -1); run(xm - 60, xn + 60, 210, -1); run(xn + 60, xe, 180, -1); b.edge(k0 + 8, A, { need: 22 }); }
  // ---------------------------------------------------------------- 20 final wave 4x: wide, medium, narrow (choke 6)
  b.sec('Final Wave', 'wave'); b.multi(['4', 'wave'], b.s.k + 2, undefined, { tw: [60, -60] });
  P = song(b, D(260), [[D(270), [1, 2, 3], -.4], [D(280), [1, 2, 3], -.1], [D(290), [1, 2], .4], [D(296), [1, 2, 3], -.5]], { end: -1, rep: 1.6 }); ride(b, P); const f = [D(269), D(279), D(290)].map(k => near(P, k));
  b.corridor(P.slice(0, f[0] + 1), 75, 75); b.corridor(P.slice(f[0], f[1] + 1), 62, 62); b.corridor(P.slice(f[1], f[2] + 1), 51, 51); b.corridor(P.slice(f[2]), 75, 75);
  // ---------------------------------------------------------------- 21 end: the last hit of the song, before it fades out
  b.sec('End', 'cube'); b.multi(['cube', '2'], b.s.k + 2, 45, { tw: [60, 120] }); { const kj = Math.max(b.s.k + 40, D(301)), x = snap(b.X(kj) + 88, 15); b.sps(x - 30, 3, 0, 'up'); b.tap(kj); b.to(kj + 100) }
  return r;
};
