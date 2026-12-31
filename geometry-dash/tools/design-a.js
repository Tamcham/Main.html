// Part 1: straight into the song, a tunnel, silence, drop 1 (song 0:30 - 0:45)
const { T, snap, fl, cl, GD } = require('./builder.js'), { hop, beat, teeth, band } = require('./parts.js');
module.exports.intro = function (b) {
  let k0, P, r;
  // ---------------------------------------------------------------- 1 cube 2x: three clicks, then the song hits
  b.sec('Start', 'cube'); b.multi(['2'], 12);
  r = hop(b, T(15, 1), 60, T(15, 3), { thick: 60, post: 2 }); 
  b.to(T(15, 3)); { const k1 = T(15, 4), p = b.peek(k1, [[T(15, 3), T(15, 3) + 14]]).pop(); b.add(36, p.x, p.y); b.tap(T(15, 3)); b.tap(k1); b.to(T(15, 5) + 14); b.ground(T(15, 1), b.s.k) }
  // ---------------------------------------------------------------- 2 straight fly 2x: the tunnel before the drop (choke 1)
  b.sec('Tunnel', 'ship'); b.mode('ship', T(15, 5) + 18); k0 = b.s.k;
  { const X = k => snap(b.X(k)), xa = X(T(16, 0) - 14), x1 = X(T(16, 3)), x2 = X(T(16, 6)), xe = X(T(17, 0) + 20);
    b.fly([[T(16, 0) - 14, 135], [T(16, 3) - 34, 135], [T(16, 3) + 24, 165], [T(16, 6) - 14, 165], [T(16, 6) + 44, 135], [T(17, 0) + 20, 135], [T(17, 1) - 30, 134]], { rel: 1, sw: .5, min: 2, w: 500 });
    const lo = [[xa, x1, 90], [x1, x2, 120], [x2, xe, 90]], hi = [[xa, x1 - 60, 180], [x1 - 60, x2 + 60, 210], [x2 + 60, xe, 180]];
    for (const [a, c, y] of lo) { b.wall(a, c, y, false); for (let q = a + 15; q < c; q += 30) b.sp(q, y, 'up', 1722) } for (const [a, c, y] of hi) { b.wall(a, c, false, y); for (let q = a + 15; q < c; q += 30) b.sp(q, y, 'down', 1722) }
    b.side(xa, 75, 'l'); b.side(xa, 45, 'l', 39); b.side(xa, 195, 'l'); b.side(xa, 225, 'l', 39); }
  // silence: nothing but the fall into the portal
  b.sec('Silence', 'cube'); b.mode('cube', T(17, 1) - 26); b.to(T(17, 3) - 34);
  // ---------------------------------------------------------------- 3 DROP 1: wave 4x, four sweeps over the whole field, then sixteenths (choke 2)
  const D = q => T(17, 3) + q * 30; // sixteenths after the drop
  b.sec('DROP 1 Wave', 'wave'); b.multi(['4', 'wave'], D(0) - 28, undefined, { tw: [55] }); k0 = b.s.k;
  P = beat(b, Math.max(b.s.k + 3, D(0)), [3, 3, 3, 3, 2.5, 2, 2.5, 2.5, 2, /**/ 1, 1, 1, 1, 1, 1, 2.5], { ph: 15, y0: 45, lim: 20 }); b.wave(P);
  b.corridor(P.slice(0, 10), 67.5, 67.5); b.corridor(P.slice(9), 52.5, 52.5);
  // ---------------------------------------------------------------- 4 mini wave 3x: twice as steep
  b.sec('Drop 1 Mini Wave', 'wave'); b.multi(['3', 'mini'], b.s.k + 2); k0 = b.s.k;
  P = beat(b, b.s.k + 6, [2, 2, 1, 1, 2, 1, 1, 2, 1, 1, 2, 2], { lim: 15, y0: 30 }); b.wave(P); b.corridor(P, 90, 90);
  // ---------------------------------------------------------------- 5 wave 4x between teeth: no walls to follow, only saws and blocks
  b.sec('Drop 1 Teeth', 'wave'); b.multi(['big', '4'], b.s.k + 2, undefined, { tw: [55] }); k0 = b.s.k;
  P = beat(b, b.s.k + 6, [3, 1, 1, 2, 2, 3, 2.5, 1, 1, 2.5, 1.5, 1.5], { ph: 15, y0: 45 }); b.wave(P);
  teeth(b, P, 58, j => [0, 'l', 0, 'm', 'spike', 'block', 'spike', 'l', 0, 'm', 'block', 's', 0][j]); band(b, P[0][0], P[P.length - 1][0]);
  return r;
};
