// Building blocks shared by the three design files
const { T, START, snap, fl, cl, GD, ID } = require('./builder.js');
// jump (or orb chain) that lands on a platform; orbs: [[tick, kind], ...]
function hop(b, k, H, kNext, o = {}) {
  b.to(k); const g = b.s.g, ins = o.nojump ? [] : [[k, k + (o.hold || 14)]];
  for (const [ko, kind, dy] of o.orbs || []) { const f = b.peek(ko, ins), p = f[f.length - 1]; b.orb.call({ at: () => p, add: b.add.bind(b) }, 0, kind, dy || 0); ins.push([ko, ko + 14]) }
  const f = b.peek(k + 420, ins); let i = 4; const t0 = o.orbs && o.orbs.length ? o.orbs[o.orbs.length - 1][0] : k; while (i < f.length && !(f[i].k > t0 + 6 && f[i].v * f[i].g <= 0 && (f[i].y - 15 * f[i].g - H) * f[i].g <= .01)) i++;
  const L = f[Math.min(i, f.length - 1)], G = L.g; if (L.k > kNext + 1) console.log(`hop lands ${((L.k - kNext) / 240).toFixed(3)} s late, t=${(k / 240).toFixed(2)} H=${H}`); const x0 = o.x0 === undefined ? fl(L.x - 22) : o.x0 * 30, x1 = cl(b.X(kNext) + (o.post === undefined ? 6 : o.post));
  if (H !== 0 && !o.noplat) { const th = o.thick || 30; if (G > 0) b.fill(x0, H - th, x1, H); else b.fill(x0, H, x1, H + th) }
  for (const [a, c] of ins) { b.press(a); b.release(c) } return { x0, x1, k: L.k, x: L.x };
}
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
// wave centre line on the 30 grid. n = leg lengths in grid cells, ph = phase of the line (0 for gaps of 60 / 120, 15 for 90 / 150)
function legs(b, k0, n, o = {}) {
  const m = b.s.mini ? 2 : 1, x0 = cl(b.X(k0)), f = b.peek(k0 + 60), p = f.find(q => q.x >= x0), down = f[f.length - 1].y <= f[0].y, ph = o.ph || 0; // the player joins the first leg from the way it is moving right now
  const y0 = o.y0 !== undefined ? o.y0 : down ? fl(p.y - ph) + ph : cl(p.y - ph) + ph, P = [[x0, y0]]; let d = down ? 1 : -1; for (const c of n) { const [x, y] = P[P.length - 1]; P.push([x + 30 * c, y + d * 30 * c * m]); d = -d }
  if (P.slice(1).some(p => p[1] < b.s.fl + (o.lim || 25) || p[1] > b.s.ce - (o.lim || 25))) throw new Error('legs leave the field: ' + P.map(q => q.join('/')).join(' ')); if (process.env.V) console.log('legs', P.map(q => q.join('/') + '@' + (((b.s.k + (q[0] - b.s.x) / GD.SPEED[b.s.sp] * 240) / 240 + START - .629) / .25 % 8).toFixed(1)).join(' ')); return P;
}
// the same line written as music: dur = leg lengths in sixteenths, the first turn sits at tick t0. Cells are picked so that neither
// the timing nor the height drifts away from the exact line
function beat(b, t0, dur, o) {
  const o1 = o || {}, st = b.s.mini ? 60 : 30, lim = o1.lim || 25, fits = y => o1.y0 === undefined || (o1.y0 + st * y >= b.s.fl + lim && o1.y0 + st * y <= b.s.ce - lim), c = GD.SPEED[b.s.sp] / 8 / 30, off = (cl(b.X(t0)) - b.X(t0)) / 30; let beam = [{ n: [], x: off, y: 0, c: 0 }], X = 0, Y = 0, d = 1;
  for (const u of dur) { const w = u * c; X += w; Y += d * w; const nx = []; for (const q of beam) for (const m of new Set([Math.max(1, Math.floor(w)), Math.max(1, Math.ceil(w))])) { const x = q.x + m, y = q.y + d * m; if (fits(y)) nx.push({ n: q.n.concat(m), x, y, c: q.c + (x - X) ** 2 + .5 * (y - Y) ** 2 }) } if (!nx.length) throw new Error('beat: no line inside the field at leg ' + beam[0].n.length); beam = nx.sort((a, b) => a.c - b.c).slice(0, 80); d = -d }
  return legs(b, t0, beam[0].n, o);
}
// teeth for obstacle waves: at every turn of the centre line something sharp sits inside the bend, c = vertical distance to the line
function teeth(b, P, c, style) {
  const F = b.s.fl, C = b.s.ce; for (let j = 1; j < P.length - 1; j++) {
    const [x, y] = P[j], peak = P[j - 1][1] < y, s = style(j), d = typeof c === 'function' ? c(j) : c; if (!s) continue; const sg = peak ? -1 : 1, tip = y + sg * d;
    if (s === 'l' || s === 'm' || s === 's') { const r = { l: 32.3, m: 21.6, s: 11.8 }[s]; b.saw(x, tip + sg * r * 1.35, s) }
    else if (s === 'spike') { const t = peak ? fl(tip) : cl(tip), xx = fl(x) + 15; b.sp(xx, t + sg * 30, peak ? 'up' : 'down'); if (peak) b.wall(fl(x), fl(x) + 30, t - 30, false); else b.wall(fl(x), fl(x) + 30, false, t + 30) }
    else if (s === 'block') { const t = peak ? fl(tip) : cl(tip); if (peak) b.wall(snap(x) - 30, snap(x) + 30, t, false); else b.wall(snap(x) - 30, snap(x) + 30, false, t) }
  }
}
// spider run: [[click tick, height of the surface it jumps to], ...]
function spider(b, list, kEnd, o = {}) {
  const F = b.s.fl, C = b.s.ce, k0 = b.s.k, used = []; for (let i = 0; i < list.length; i++) {
    const [k, H] = list[i], kn = i + 1 < list.length ? list[i + 1][0] : kEnd; b.to(k); const g = b.s.g; if (!b.s.gr) throw new Error('spider not on a surface at click ' + i);
    const x0 = i && k - list[i - 1][0] < 40 ? snap(b.s.x - 15) : fl(b.s.x - 26), x1 = cl(b.X(kn) + (i + 2 < list.length && list[i + 2][0] - kn < 40 ? -8 : o.post === undefined ? 8 : o.post)); if (g > 0 ? H < C : H > F) { if (g > 0) b.fill(x0, H, x1, H + 30); else b.fill(x0, H - 30, x1, H) } used.push({ x0, x1, H }); b.tap(k, 10); if (Math.abs(b.s.y - (g > 0 ? H - 15 : H + 15)) > 1) throw new Error(`spider click ${i} lands at ${b.s.y} instead of ${H}`);
  }
  b.to(kEnd); b.edge(k0 + 4, kEnd, { need: 14, skip: x => used.some(s => (s.H === F || s.H === C) && x > s.x0 - 40 && x < s.x1 + 50) }); return used;
}
// little spikes along floor and ceiling
// P: turns of the wave; right behind a turn close to the edge the spikes leave a gap
const band = (b, x0, x1, P = []) => { for (let x = x0 + 15; x < x1; x += 30) for (const [y, d] of [[b.s.fl, 'up'], [b.s.ce, 'down']]) if (!P.some(p => Math.abs(p[0] - x) < 35 && Math.abs(p[1] - y) < 40)) b.sp(x, y, d, 39) };
// gravity portal right on a turn of the wave: the turn happens by itself, from there on the controls are upside down
function flipAt(b, x, y, kind) { const i = ID[kind], g = b.s.g; for (const d of [-30, 30]) b.add(i, x + GD.T[i].w / 2 + GD.half(b.s), y + d); while (b.s.g === g) b.to(b.s.k + 1) }
module.exports = { hop, roll, legs, beat, teeth, spider, band, flipAt };
