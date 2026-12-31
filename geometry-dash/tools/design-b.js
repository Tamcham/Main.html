// Part 2: the silence after drop 1 and the climb to drop 2 (song 0:45 - 1:04). It gets faster every few seconds: 1x, 2x, 3x, 4x
const { T, snap, fl, cl, GD } = require('./builder.js'), { hop, roll } = require('./parts.js');
module.exports.mid = function (b) {
  let k0, r, p;
  // ---------------------------------------------------------------- 6 cube 1x: from hook to hook over a pit, once upside down and back
  b.sec('Hooks', 'cube'); b.multi([...(b.s.g < 0 ? ['normal'] : []), 'cube', '1'], b.s.k + 2, undefined, { tw: [60, -60, -120, 120] }); k0 = b.s.k;
  r = hop(b, T(22, 4), 60, T(22, 6), { thick: 60, post: 4 });
  r = hop(b, T(22, 6), { at: T(23, 4) + 20 }, T(23, 5), { orbs: [[T(23, 0) - 14, 'yellow'], [T(23, 1) + 12, 'pink'], [T(23, 2) + 22, 'green']], thick: 30, post: 4 });
  r = hop(b, T(23, 5), { at: T(24, 2) - 20 }, T(24, 2), { orbs: [[T(23, 6) + 24, 'pink'], [T(24, 0), 'green']], thick: 30, post: 2 });
  r = hop(b, T(24, 2), { at: T(24, 5) }, T(24, 6) - 20, { orbs: [[T(24, 3) + 14, 'pink']], thick: 30, post: 2 }); b.to(T(24, 6) - 18);
  b.ground(T(22, 5), b.s.k - 6); b.lid(T(22, 6), T(24, 3), 360);
  // ---------------------------------------------------------------- 7 ball 2x between ribs
  b.sec('Ribs', 'ball'); b.multi(['ball', '2'], b.s.k + 2, undefined, { tw: [60, -60, 120] });
  { const t = q => T(25, q); roll(b, [[t(0), 0], [t(1), 150], [t(2), 60], [t(4), 210], [t(5), 90], [t(5.5), 180], [t(6), 120], [t(7), 240]], T(26, 0) + 20); }
  // ---------------------------------------------------------------- 8 ufo 2x: every click is a snare
  b.sec('Breath', 'ufo'); b.multi([...(b.s.g < 0 ? ['normal'] : []), 'ufo'], b.s.k + 2, undefined, { tw: [60, -60] }); k0 = b.s.k;
  return r;
};
