// Replays the recorded clicks of a real, human-played GD layout through the core (data file not part of the repo).
const GD = require('../gdcore.js'), fs = require('fs'), file = process.argv[2]; if (!file) { console.log('usage: node validate-physics.js <data.json>'); process.exit(1) }
const D = JSON.parse(fs.readFileSync(file)), objs = [];
for (const s of D.before.replace(/;$/, '').split(';').slice(1)) { const t = s.split(','), m = {}; for (let i = 0; i < t.length; i += 2) m[t[i]] = t[i + 1]; const o = { i: +m[1], x: +m[2], y: +m[3], r: +(m[6] || 0), fx: m[4] === '1', fy: m[5] === '1', s: +(m[128] || 1) }; if (GD.T[o.i]) objs.push(o) }
module.exports = { D, objs };
if (require.main === module) {
  // the click times of the recording are tied to its own speed table, so speeds come from there instead of from the portal contact
  const SPD = [[0, '0.5'], [3525, '1'], [5415, '2'], [6225, '0.5'], [7035, '3'], [11385, '1'], [11985, '3'], [15915, '1']];
  const W = new GD.World(objs.filter(o => GD.T[o.i].t !== 'slope' && GD.T[o.i].t !== 'speed'));
  // the outlines are line art there: use the traced solids as thin columns of blocks
  const col = (x, lo, hi) => { const p = { t: 'solid', x, y: (lo + hi) / 2, w: .5, h: (hi - lo) / 2, id: ++W.n }; (W.c[Math.floor(x / GD.CELL)] || (W.c[Math.floor(x / GD.CELL)] = [])).push(p) };
  for (const [k, pts] of D.polys) { const xs = pts.map(q => q[0]); for (let X = Math.ceil(Math.min(...xs)) + .5; X < Math.max(...xs); X++) { const ys = []; for (let j = 0; j < pts.length - 1; j++) { const a = pts[j], b = pts[j + 1]; if ((X >= a[0]) !== (X >= b[0]) && a[0] !== b[0]) ys.push(a[1] + (b[1] - a[1]) * (X - a[0]) / (b[0] - a[0])) } if (ys.length) col(X, k === 'bottom' ? -500 : Math.min(...ys), k === 'top' ? 1500 : Math.max(...ys)) } }
  const s = GD.init({ sp: '0.5' }), modes = {}; const ok = GD.replay(W, s, D.clicks, 1e6, q => { modes[q.mode] = Math.round(q.x); for (const a of SPD) if (q.x >= a[0] - 12) q.sp = a[1]; return q.x < 16317 });
  console.log(ok ? 'survived to' : 'died at', s.x.toFixed(0), s.y.toFixed(1), s.mode, s.why, 'clicks used', D.clicks.filter(c => c <= s.k).length, '/', D.clicks.length, modes);
}
