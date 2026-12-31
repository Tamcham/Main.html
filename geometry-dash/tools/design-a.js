// Part 1: intro up to the drop (0:00 - 0:35)
const { T, snap, fl, cl, GD } = require('./builder.js');
// jump (or orb chain) that lands on a platform; orbs: [[tick, kind], ...]
function hop(b, k, H, kNext, o = {}) {
  b.to(k); const g = b.s.g, ins = o.nojump ? [] : [[k, k + (o.hold || 14)]];
  for (const [ko, kind, dy] of o.orbs || []) { const f = b.peek(ko, ins), p = f[f.length - 1]; b.orb.call({ at: () => p, add: b.add.bind(b) }, 0, kind, dy || 0); ins.push([ko, ko + 14]) }
  const f = b.peek(k + 420, ins); let i = 4; const t0 = o.orbs && o.orbs.length ? o.orbs[o.orbs.length - 1][0] : k; while (i < f.length && !(f[i].k > t0 + 6 && f[i].v * f[i].g <= 0 && (f[i].y - 15 * f[i].g - H) * f[i].g <= .01)) i++;
  const L = f[Math.min(i, f.length - 1)], G = L.g; if (L.k > kNext + 1) console.log(`hop lands ${((L.k - kNext) / 240).toFixed(3)} s late, t=${(k / 240).toFixed(2)} H=${H}`); const x0 = o.x0 === undefined ? fl(L.x - 22) : o.x0 * 30, x1 = cl(b.X(kNext) + (o.post === undefined ? 6 : o.post));
  if (H !== 0 && !o.noplat) { const th = o.thick || 30; if (G > 0) b.fill(x0, H - th, x1, H); else b.fill(x0, H, x1, H + th) }
  for (const [a, c] of ins) { b.press(a); b.release(c) } return { x0, x1, k: L.k, x: L.x };
}
module.exports.hop = hop;
module.exports.intro = function (b) {
  const S = b.s;
  // ---------------------------------------------------------------- 1 cube 1x, bars 0-3
  b.sec('Cube 1', 'cube');
  let r = hop(b, T(0, 4), 0, T(0, 6)); b.sps(snap(b.X(T(0, 4)) + 50, 15), 2, 0, 'up');
  r = hop(b, T(0, 6), 60, T(1, 0), { thick: 60 }); b.sps(r.x1 + 15, 5, 0, 'up');
  r = hop(b, T(1, 0), 90, T(1, 4), { orbs: [[T(1, 1), 'pink']], thick: 30, post: 2 }); b.sps(r.x0 + 15, Math.round((r.x1 - r.x0) / 30), 60, 'down', 39);
  b.sp(r.x1 + 15, 0); b.sp(r.x1 + 45, 0); b.sp(r.x1 + 75, 0);
  r = hop(b, T(1, 4), 30, T(1, 6), { thick: 30, post: 10 }); b.fill(r.x0 + 30, 150, r.x1, 180); b.sps(r.x0 + 45, 2, 150, 'down');
  // up into upside down gravity
  b.to(T(1, 6)); { const kf = T(1, 7), f = b.peek(kf, [[T(1, 6), T(1, 6) + 14]]), p = f[f.length - 1]; b.add(11, p.x + 22, snap(p.y, 15)); b.sps(r.x1 + 15, 4, 0, 'up'); b.tap(T(1, 6)); }
  r = hop(b, T(1, 7) + 6, 240, T(2, 2), { nojump: 1, post: 4 });
  r = hop(b, T(2, 2), 210, T(2, 4), { thick: 60, post: 4 }); b.sp(r.x0 - 15, 240, 'down'); b.sp(r.x0 - 45, 240, 'down', 39);
  r = hop(b, T(2, 4), 180, T(2, 6), { thick: 90, post: 4 }); b.sps(r.x0 + 15, 3, 0, 'up', 39);
  r = hop(b, T(2, 6), 60, T(3, 1), { orbs: [[T(2, 7), 'green']], thick: 60, post: 2 }); b.saw(b.at(T(2, 7)).x + 100, 205, 's'); b.lid(T(1, 7), T(2, 7) + 30, 300);
  // stairs of thin slabs, last orb throws the cube into the ship
  r = hop(b, T(3, 1), 90, T(3, 3), { thick: 30, post: 2 }); b.sps(r.x0 + 15, Math.round((r.x1 - r.x0) / 30), 60, 'down', 39); b.sps(r.x0 - 75, 9, 0, 'up');
  b.to(T(3, 3)); { const k1 = T(3, 4), ins = [[T(3, 3), T(3, 3) + 14]]; const p = b.peek(k1, ins).pop(); b.add(36, p.x, p.y); b.tap(T(3, 3)); b.tap(k1); }
  // ---------------------------------------------------------------- 2 ship 1x -> 2x, bars 4-7
  b.sec('Ship 1', 'ship'); b.mode('ship', T(3, 6) - 20); let k0 = b.s.k;
  b.fly([[T(4, 0), 170], [T(4, 2), 105], [T(4, 4), 190], [T(4, 6), 120], [T(5, 0), 215], [T(5, 2), 210], [T(5, 4), 90], [T(5, 6), 95], [T(6, 0) - 8, 160]]);
  b.gate(T(4, 0), 40, 45, { tip: 1 }); b.gate(T(4, 2), 40, 40, { tip: 2, w: 60 }); b.gate(T(4, 4), 40, 40, { tip: 3 }); b.gate(T(4, 6), 35, 40, { tip: 1, w: 60 });
  { const p = b.at(T(5, 1)); b.saw(p.x, p.y - 74, 'l'); b.saw(p.x + 6, p.y - 150, 'm') } b.gate(T(5, 4), 40, 40, { tip: 2, w: 90, noLo: 1 }); { const p = b.at(T(5, 5)); b.saw(p.x + 20, p.y + 72, 'm') }
  b.edge(k0 + 70, T(6, 0) - 20, { need: 30 });
  b.speed('2', T(6, 0) - 8); k0 = b.s.k;
  b.fly([[T(6, 2), 225], [T(6, 4), 150], [T(6, 6), 60], [T(7, 0), 75], [T(7, 2), 170], [T(7, 4), 235], [T(7, 6), 150], [T(8, 0) - 26, 70]], { rel: 1 });
  b.cave(T(6, 1), T(7, 3), { lo: 30, hi: 34, step: 60 }); { const p = b.at(T(7, 4)); b.saw(p.x + 20, p.y - 70, 'm') }
  b.gate(T(7, 6), 34, 34, { tip: 3, w: 30 }); b.edge(T(7, 3), T(8, 0) - 30, { need: 26 });
  // ---------------------------------------------------------------- 3 robot 2x, bars 8-9: short hops under low ceilings, long ones over walls
  b.sec('Robot 1', 'robot'); b.mode('robot', T(8, 0) - 20);
  const rob = (k, hold, H, kn, o) => hop(b, k, H, kn, Object.assign({ hold }, o));
  b.to(T(8, 1)); let x = b.s.x; r = rob(T(8, 1), 20, 0, T(8, 3)); b.sp(snap((x + r.x) / 2, 15), 0); b.fill(fl(x) - 30, 150, fl(x) + 120, 330); b.sps(fl(x) - 15, 5, 150, 'down', 39);
  r = rob(T(8, 3), 62, 90, T(8, 6), { thick: 90, post: 0 }); r = rob(T(8, 6), 22, 90, T(9, 0), { thick: 90, post: 4 }); b.sps(r.x0 - 45, 1, 0, 'up'); b.sps(r.x0 - 75, 1, 0, 'up');
  r = rob(T(9, 0), 66, 180, T(9, 3), { thick: 30, post: 0 }); b.sps(r.x0 - 45, 9, 0, 'up'); b.sps(r.x0 + 15, Math.round((r.x1 - r.x0) / 30), 150, 'down', 39);
  b.fill(r.x0 + 90, 270, r.x1 + 60, 330); b.sps(r.x0 + 105, Math.round((r.x1 - r.x0) / 30) - 1, 270, 'down', 39);
  r = rob(T(9, 3), 12, 90, T(9, 6), { thick: 90, post: 0 });
  b.ground(T(8, 3) + 10, T(9, 6), { need: 40 });
  // ---------------------------------------------------------------- 4 ufo 2x, bars 10-11
  b.to(T(9, 6)); b.sec('UFO 1', 'ufo'); b.tap(T(9, 6), 40); b.mode('ufo', T(10, 0) - 14); k0 = b.s.k;
  for (const q of [0, 2, 3, 5, 8, 9, 11, 14]) b.tap(T(10, q), 12); b.to(T(12, 0) - 34);
  b.gate(T(10, 1), 26, 28, { tip: 1 }); b.gate(T(10, 4), 24, 24, { w: 60 }); b.gate(T(10, 7), 26, 26, { tip: 3 }); b.gate(T(11, 2), 24, 24, { w: 60, tip: 2 }); b.gate(T(11, 5), 24, 26, { w: 30, tip: 1 });
  b.edge(k0 + 20, T(12, 0) - 34, { need: 24 });
  // ---------------------------------------------------------------- 5 ball 2x, bars 12-13
  b.sec('Ball 1', 'ball'); b.mode('ball', T(12, 0) - 34);
  roll(b, [[T(12, 1), 0], [T(12, 3), 210], [T(12, 4), 90], [T(12, 5), 210], [T(12, 7), 30], [T(13, 2), 180], [T(13, 3), 60], [T(13, 5), 210], [T(13, 7), 90]], T(14, 0) - 48);
  // ---------------------------------------------------------------- 6 wave 2x, bars 14-15: long flowing slopes
  b.sec('Wave 1', 'wave'); b.multi(['normal', 'wave'], T(14, 0) - 44); k0 = b.s.k;
  let P = legs(b, T(14, 0) + 2, [4, 4, 5, 3, 3, 6, 4, 2, 4, 6, 2]);
  b.wave(P); b.corridor(P, 60, 60); 
  // ---------------------------------------------------------------- 7 straight fly 1x: the tunnel before the drop (choke 1)
  b.sec('Tunnel', 'ship'); b.multi(['ship', '1'], T(15, 5) + 22); k0 = b.s.k;
  { const X = k => snap(b.X(k)), xa = X(T(16, 0) - 14), x1 = X(T(16, 3)), x2 = X(T(16, 6)), xe = X(T(17, 0) + 20);
    b.fly([[T(16, 0) - 14, 135], [T(16, 3) - 34, 135], [T(16, 3) + 24, 165], [T(16, 6) - 14, 165], [T(16, 6) + 44, 135], [T(17, 0) + 20, 135], [T(17, 1) - 30, 134]], { rel: 1, sw: .5, min: 2, w: 500 });
    const lo = [[xa, x1, 90], [x1, x2, 120], [x2, xe, 90]], hi = [[xa, x1 - 60, 180], [x1 - 60, x2 + 60, 210], [x2 + 60, xe, 180]];
    for (const [a, c, y] of lo) { b.wall(a, c, y, false); for (let q = a + 15; q < c; q += 30) b.sp(q, y, 'up', 1722) } for (const [a, c, y] of hi) { b.wall(a, c, false, y); for (let q = a + 15; q < c; q += 30) b.sp(q, y, 'down', 1722) }
    b.side(xa, 75, 'l'); b.side(xa, 45, 'l', 39); b.side(xa, 195, 'l'); b.side(xa, 225, 'l', 39); }
  // silence: nothing but the fall into the portal
  b.sec('Silence', 'cube'); b.mode('cube', T(17, 1) - 26); b.to(T(17, 3) - 34);
  return r;
};
// ball / spider run: [[click tick, height of the surface it is standing on at that click], ...]; draws the surfaces and arms the empty stretches with spikes
function roll(b, list, kEnd, o = {}) {
  const k0 = b.s.k, F = b.s.fl, C = b.s.ce, seg = [];
  for (let i = 0; i < list.length; i++) {
    const [k, H] = list[i], g = b.s.g, f = b.peek(k + 200, [], 0); let j = 0; while (j < f.length && !((f[j].y - 15 * g - H) * g <= .5)) j++; if (j >= f.length) throw new Error('roll: surface ' + H + ' is on the wrong side, y=' + b.s.y.toFixed(0) + ' g=' + g);
    const L = f[j], x0 = fl(L.x - (o.pre || 20)), x1 = cl(b.X(k) + (o.post === undefined ? 8 : o.post)); if (L.k > k + 2) throw new Error(`roll: lands at ${(L.k / 240).toFixed(3)} after the click ${(k / 240).toFixed(3)} (surface ${H})`);
    if (g > 0 ? H > F : H < C) { const th = o.thick || 30; if (g > 0) b.fill(x0, H - th, x1, H); else b.fill(x0, H, x1, H + th) }
    seg.push({ x0, x1, H, g, k, land: L.k }); b.tap(k, o.d || 12);
  }
  b.to(kEnd); if (o.edge !== false) b.edge(k0 + 6, kEnd - 2, Object.assign({ need: 14, skip: x => seg.some(s => s.H === (s.g > 0 ? F : C) && x > s.x0 - 40 && x < s.x1 + 50) }, o.edge)); return seg;
}
module.exports.roll = roll;

// wave centre line on the 30 grid. n = leg lengths in grid cells, ph = phase of the line (0 for gaps of 60 / 120, 15 for 90 / 150)
function legs(b, k0, n, o = {}) {
  const m = b.s.mini ? 2 : 1, x0 = cl(b.X(k0)), f = b.peek(k0 + 60), p = f.find(q => q.x >= x0), down = f[f.length - 1].y <= f[0].y, ph = o.ph || 0; // the player joins the first leg from the way it is moving right now
  const y0 = o.y0 !== undefined ? o.y0 : down ? fl(p.y - ph) + ph : cl(p.y - ph) + ph, P = [[x0, y0]]; let d = down ? 1 : -1; for (const c of n) { const [x, y] = P[P.length - 1]; P.push([x + 30 * c, y + d * 30 * c * m]); d = -d }
  if (P.slice(1).some(p => p[1] < b.s.fl + (o.lim || 25) || p[1] > b.s.ce - (o.lim || 25))) throw new Error('legs leave the field: ' + P.map(q => q.join('/')).join(' ')); if (process.env.V) console.log('legs', P.map(q => q.join('/') + '@' + (((b.s.k + (q[0] - b.s.x) / GD.SPEED[b.s.sp] * 240) / 240 - .629) / .25 % 8).toFixed(1)).join(' ')); return P;
}
module.exports.legs = legs;
