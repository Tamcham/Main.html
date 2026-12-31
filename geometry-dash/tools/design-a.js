// Part 1: no intro. Half a second of silence, then drop 1 (song 0:34.9 - 0:44.6), wave from start to end
const { T, snap, fl, cl, GD } = require('./builder.js'), { song, near, teeth, band } = require('./parts.js');
module.exports.intro = function (b) {
  let k0, P, j; const D = q => T(17, 3) + q * 30; // sixteenths after the drop
  // ---------------------------------------------------------------- 1 DROP 1: wave 4x, sweeps over the whole field, then narrow (choke 1)
  b.sec('DROP 1 Wave', 'wave'); b.multi(['4', 'wave'], 40, 45); k0 = b.s.k;
  P = song(b, D(0), [[D(16), [2, 3]], [D(31), [1, 2], .8]], { y0: 45, lim: 40 }); b.wave(P);
  j = near(P, D(16)); b.corridor(P.slice(0, j + 1), 67.5, 67.5); b.corridor(P.slice(j), 54, 54);
  // ---------------------------------------------------------------- 2 mini wave 3x: twice as steep
  b.sec('Drop 1 Mini Wave', 'wave'); b.multi(['3', 'mini'], b.s.k + 2, undefined, { tw: [-55, -110] }); k0 = b.s.k;
  P = song(b, null, [[D(53), [1, 2], .3]], { lim: 15 }); b.wave(P); b.corridor(P, 90, 90);
  // ---------------------------------------------------------------- 3 wave 4x between teeth: no walls to follow, only saws and blocks
  b.sec('Drop 1 Teeth', 'wave'); b.multi(['big', '4'], b.s.k + 2, undefined, { tw: [55, -55, -110] }); k0 = b.s.k;
  P = song(b, null, [[D(74), [1, 2, 3]]], { ph: 15, lim: 40, end: -1 }); b.wave(P);
  teeth(b, P, 58, j => [0, 'l', 0, 'm', 'spike', 'block', 'spike', 'l', 0, 'm', 'block', 's', 0][j]); band(b, P[0][0], P[P.length - 1][0]);
};
