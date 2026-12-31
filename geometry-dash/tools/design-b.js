// Part 2: the silence after drop 1 and the climb to drop 2 (song 0:45 - 1:04). It gets faster every few seconds: 1x, 2x, 3x, 4x
const { T, snap, fl, cl, GD } = require('./builder.js'), { hop, roll, beatfly, tick } = require('./parts.js');
module.exports.mid = function (b) {
  let k0, r;
  // ---------------------------------------------------------------- 6 cube 1x: from hook to hook over a pit, once upside down and back
  b.sec('Hooks', 'cube'); b.multi([...(b.s.g < 0 ? ['normal'] : []), 'cube', '1'], b.s.k + 2, undefined, { tw: [60, -60, -120, 120] }); k0 = b.s.k;
  r = hop(b, T(22, 4), 60, T(22, 6), { thick: 60, post: 4 });
  r = hop(b, T(22, 6), { at: T(23, 4) + 20 }, T(23, 5), { orbs: [[T(23, 0) - 14, 'yellow'], [T(23, 1) + 12, 'pink'], [T(23, 2) + 22, 'green']], thick: 30, post: 4 });
  r = hop(b, T(23, 5), { at: T(24, 2) - 20 }, T(24, 2), { orbs: [[T(23, 6) + 24, 'pink'], [T(24, 0), 'green']], thick: 30, post: 2 });
  r = hop(b, T(24, 2), { at: T(24, 5) }, T(24, 6) - 20, { orbs: [[T(24, 3) + 14, 'pink']], thick: 30, post: 2 }); b.to(T(24, 6) - 18);
  b.ground(T(22, 5), b.s.k - 6); b.lid(T(22, 6), T(24, 3), 360);
  // ---------------------------------------------------------------- 7 ball 2x between ribs
  b.sec('Ribs', 'ball'); b.multi(['ball', '2'], b.s.k + 2, undefined, { tw: [60, -60, 120] });
  { const t = q => T(25, q); roll(b, [[t(1), 0], [t(2.5), 150], [t(4), 30], [t(5), 150], [t(6), 60], [t(6.5), 120], [t(7), 60], [t(8.5), 210]], T(26, 1) + 24); }
  // ---------------------------------------------------------------- 8 ufo 2x: every tap is a beat, the gates breathe up and down
  b.sec('Breath', 'ufo'); b.multi([...(b.s.g < 0 ? ['normal'] : []), 'ufo'], b.s.k + 2, undefined, { tw: [60, -60] }); k0 = b.s.k;
  { const S = q => 418 + q, c = beatfly(b, [[S(6), 40], [S(9), 90], [S(13), 190], [S(17), 110], [S(21), 90], [S(25), 215], [S(29), 150], [S(33), 100]], 1, { tap: 7, rep: 5 }).map(q => tick(q)); b.to(tick(S(33)) + 8);
    b.gate(tick(S(10)), 34, 60, { tip: 1 }); b.gate(tick(S(13)) + 10, 38, 36, { tip: 2, w: 60 }); b.gate(tick(S(17)), 36, 38, { tip: 3 }); b.gate(tick(S(20)), 34, 34, { w: 60 }); b.gate(tick(S(25)), 36, 36, { tip: 1, w: 60 }); b.gate(tick(S(29)), 34, 36, { tip: 3 }); b.edge(k0 + 20, b.s.k - 4, { need: 20 }); }
  // ---------------------------------------------------------------- 9 swing 3x: long arcs that get shorter
  b.sec('Pendulum', 'swing'); b.multi(['swing', '3'], b.s.k + 2, undefined, { tw: [60, -60, 120, 170] }); k0 = b.s.k;
  { const S = q => 454 + q; beatfly(b, [[S(1), 60], [S(4), 100], [S(8), 215], [S(12), 90], [S(16), 205], [S(19), 110], [S(22), 180], [S(25), 120]], 1, { tap: 3, rep: 2 });
    b.gate(tick(S(5)), 36, 40, { tip: 2, w: 60 }); b.gate(tick(S(8)), 40, 36, { tip: 1, w: 60 }); b.gate(tick(S(12)), 34, 36, { tip: 3 }); b.gate(tick(S(16)), 36, 34, { tip: 3 }); b.gate(tick(S(19)), 34, 34, { w: 60 }); b.gate(tick(S(22)), 34, 34, { tip: 3 }); b.edge(k0 + 20, b.s.k - 4, { need: 20 }); }
  // ---------------------------------------------------------------- 10 robot 3x: the last breath, then the hold that carries you into the drop
  b.sec('Last Breath', 'robot'); b.multi([...(b.s.g < 0 ? ['normal'] : []), 'robot'], b.s.k + 2, undefined, { tw: [60, -60, 120] });
  r = hop(b, T(30, 2), 60, T(30, 4), { hold: 54, thick: 60 }); r = hop(b, T(30, 4), 120, T(30, 7), { hold: 58, thick: 30 }); r = hop(b, T(30, 7), 90, T(31, 1), { hold: 14, thick: 90 });
  b.press(T(31, 1)); b.ground(T(30, 3), b.s.k - 4); b.to(T(31, 1) + 28);
  return r;
};
