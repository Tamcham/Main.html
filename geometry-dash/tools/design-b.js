// Part 2: the quiet break and the build-up to drop 2 (song 0:45 - 1:04)
const { T, snap, fl, cl, GD } = require('./builder.js'), { hop } = require('./parts.js');
module.exports.mid = function (b) {
  let k0, r;
  // ---------------------------------------------------------------- 6 robot 2x: short hops under low ceilings, long ones over walls
  b.sec('Break Robot', 'robot'); b.multi([...(b.s.g < 0 ? ['normal'] : []), 'robot', '2'], Math.max(b.s.k + 2, T(22, 0) - 20), undefined, { tw: [60, -60, -110] }); k0 = b.s.k;
  const rob = (k, hold, H, kn, o) => hop(b, k, H, kn, Object.assign({ hold }, o));
  b.to(T(22, 1)); let x = b.s.x; r = rob(T(22, 1), 20, 0, T(22, 3)); b.sp(snap((x + r.x) / 2, 15), 0); b.fill(fl(x) - 30, 150, fl(x) + 120, 330); b.sps(fl(x) - 15, 5, 150, 'down', 39);
  r = rob(T(22, 3), 62, 90, T(22, 6), { thick: 90, post: 0 }); r = rob(T(22, 6), 22, 90, T(23, 0), { thick: 90, post: 4 }); b.sps(r.x0 - 45, 1, 0, 'up'); b.sps(r.x0 - 75, 1, 0, 'up');
  r = rob(T(23, 0), 66, 180, T(23, 3), { thick: 30, post: 0 }); b.sps(r.x0 - 45, 9, 0, 'up'); b.sps(r.x0 + 15, Math.round((r.x1 - r.x0) / 30), 150, 'down', 39);
  b.fill(r.x0 + 90, 270, r.x1 + 60, 330); b.sps(r.x0 + 105, Math.round((r.x1 - r.x0) / 30) - 1, 270, 'down', 39);
  r = rob(T(23, 3), 12, 90, T(23, 6), { thick: 90, post: 0 });
  b.ground(T(22, 3) + 10, T(23, 6), { need: 40 });
  // ---------------------------------------------------------------- 7 ufo 2x
  b.to(T(23, 6)); b.sec('Break UFO', 'ufo'); b.tap(T(23, 6), 40); b.mode('ufo', T(24, 0) - 14); k0 = b.s.k;
  for (const q of [0, 2, 3, 5, 8, 9, 11, 14, 16]) b.tap(T(24, q), 12); b.to(T(26, 2));
  b.gate(T(24, 1), 26, 28, { tip: 1 }); b.gate(T(24, 4), 24, 24, { w: 60 }); b.gate(T(24, 7), 26, 26, { tip: 3 }); b.gate(T(25, 2), 24, 24, { w: 60, tip: 2 }); b.gate(T(25, 5), 24, 26, { w: 30, tip: 1 }); b.gate(T(26, 0), 26, 26, { w: 30, tip: 2 });
  b.edge(k0 + 20, b.s.k - 4, { need: 24 });
  // ---------------------------------------------------------------- 8 swing 2x
  b.sec('Swing', 'swing'); b.mode('swing', T(26, 3) - 6); k0 = b.s.k;
  for (const q of [4, 6, 7.5, 9, 10, 11, 13, 14, 15.5, 17, 18, 19.5]) b.tap(T(26, q), 10); b.to(T(28, 5) - 10);
  b.gate(T(26, 6), 34, 34, { tip: 1 }); b.gate(T(27, 0), 34, 34, { w: 60 }); b.gate(T(27, 3), 32, 32, { tip: 3 }); b.gate(T(27, 6), 32, 32, { w: 60, tip: 2 }); b.gate(T(28, 1), 32, 32, { w: 30, tip: 1 }); b.gate(T(28, 3), 30, 30, { w: 60 });
  b.edge(k0 + 20, b.s.k - 6, { need: 20 });
  // ---------------------------------------------------------------- 9 mini ship 2x
  b.sec('Mini Ship', 'ship'); b.multi([...(b.s.g < 0 ? ['normal'] : []), 'ship', 'mini'], b.s.k + 2); k0 = b.s.k;
  b.fly([[T(29, 0), 170], [T(29, 1), 100], [T(29, 3), 200], [T(29, 4), 215], [T(29, 6), 110], [T(29, 7), 90], [T(30, 1), 170], [T(30, 2) - 6, 150]], { rel: 1, sw: 1, min: 2 });
  b.cave(k0 + 20, T(30, 1), { lo: 24, hi: 24, step: 60 }); b.edge(k0, T(30, 2) - 8, { need: 16 });
  // ---------------------------------------------------------------- 10 cube 3x into the second drop
  b.sec('Build Cube', 'cube'); b.multi(['big', 'cube', '3'], b.s.k + 2, undefined, { tw: [-55, -110] });
  b.to(T(30, 4)); r = hop(b, T(30, 4), 60, T(30, 6), { thick: 60, post: 6 }); k0 = T(30, 4);
  r = hop(b, T(30, 6), 120, T(31, 1), { orbs: [[T(30, 7), 'yellow']], thick: 30, post: 0 });
  r = hop(b, T(31, 1), 90, T(31, 5) - 28, { orbs: [[T(31, 2), 'pink']], thick: 30, post: -26 }); b.to(T(31, 5) - 30);
  b.ground(T(30, 5), b.s.k - 14);
  return r;
};
