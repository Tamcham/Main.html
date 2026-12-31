// Part 1: a second of darkness, then drop 1 (song 0:34 - 0:44.9)
const { T, snap, fl, cl, GD } = require('./builder.js'), { hop, song, ride, near, props, spider, band } = require('./parts.js');
module.exports.intro = function (b) {
  let P, j; const D = q => T(17, 3) + q * 30; // sixteenths after the drop
  // ---------------------------------------------------------------- 1 the wave slides along the floor in slow motion, the first click is the drop
  b.sec('Intro', 'cube'); b.multi(['wave'], 110, 45, { nf: 1 }); b.multi(['4'], D(0) - 14, 45, { nf: 1, tw: [70, 140, 210] });
  // ---------------------------------------------------------------- 2 DROP 1: wave 4x, big sweeps through a throat, then around diamonds (choke 1)
  b.sec('DROP 1 Wave', 'wave');
  P = song(b, D(0), [[D(16), [1, 2, 3], -.25], [D(31), [1, 2, 3], .2]], { end: -1, room: 145 }); ride(b, P); j = near(P, D(16));
  b.corridor(P.slice(0, j + 1), i => i < 2 ? 82.5 : 67.5, i => i < 2 ? 82.5 : 67.5); props(b, P.slice(j), i => i % 4 === 3 ? ['saw', 60, 'l'] : ['dia', 60, [2, 3, 1][i % 3]]); band(b, P[j][0], P[P.length - 1][0]);
  // ---------------------------------------------------------------- 3 ship 4x: over one fang, under the next
  b.sec('Drop 1 Ship', 'ship'); b.multi(['ship'], b.s.k + 2, undefined, { tw: [60, -60, 120, -120] }); { const k0 = b.s.k;
    b.fly([[D(34), 60], [D(38), 205], [D(39), 210], [D(42), 95], [D(44), 80], [D(46) + 10, 45]], { rel: 1, wait: 76 });
    b.gate(D(38), 34, 36, { tip: 1, w: 60 }); b.gate(D(43), 36, 34, { tip: 2, w: 60 }); b.edge(k0 + 16, D(45), { need: 20 }); }
  // ---------------------------------------------------------------- 4 mini wave 3x: half a second of safe floor after the portal, then twice as steep
  b.sec('Drop 1 Mini Wave', 'wave'); b.multi(['3', 'wave', 'mini'], b.s.k + 2, 45, { tw: [60, 120, 180, 240] });
  P = song(b, D(51), [[D(66), [1, 2], .1]], { lim: 20, end: -1, room: 80, off: .25 }); ride(b, P); b.corridor(P.slice(1), 90, 90);
  // ---------------------------------------------------------------- 5 spider 4x: every teleport is a kick
  b.sec('Drop 1 Spider', 'spider'); b.multi(['big', 'spider', '4'], b.s.k + 2, undefined, { tw: [60, -60, 120] });
  spider(b, [[D(69), 210], [D(71), 30], [D(74), 240], [D(75), 90]], D(77));
};
