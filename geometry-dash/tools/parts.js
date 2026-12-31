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
// ---- how hard the song hits on every sixteenth (slot 0 = 0.629 s), measured from the song file: kick, bass, snare and hats, each 0-9
const RAW = require('./accents.json'), ACC = [...RAW.K].map((k, i) => +k + .45 * RAW.B[i] + .8 * RAW.S[i] + .35 * RAW.H[i]), slot = k => (k / 240 + START - .629) / .125, tick = q => Math.round((q * .125 + .629 - START) * 240);
const loud = q => ACC[q] > 8.4, strong = q => ACC[q] > 8.4 && ACC[q] >= (ACC[q - 1] || 0) && ACC[q] >= (ACC[q + 1] || 0), stat = [];
const met = (i, q) => i === q || Math.abs(i - q) === 1 && loud(q); // a hit that rings into the next sixteenth counts for both
// wave line that turns on the beats of the song. t0 = tick of the first turn, zones = [[tick of the last turn, allowed leg lengths in sixteenths, extra score for every turn], ...].
// t0 = null: the player is already flying, the first turn is searched too.
// o.end: 1 / -1 = the last leg goes up / down. A search over all lines on the 30 grid keeps the one that hits the most accents, misses no strong one, stays on time and does not repeat itself
const near = (P, k) => { const j = P.q.findIndex(q => q >= Math.round(slot(k))); return j < 0 ? P.length - 1 : j }; // index of the first turn at or after tick k
function song(b, t0, zones, o = {}) {
  const st = b.s.mini ? 60 : 30, lim = o.lim || 25, c = GD.SPEED[b.s.sp] / 8 / 30, R = b.s.mini ? 3 : 5, ends = zones.map(z => Math.round(slot(z[0]))), Q = ends[ends.length - 1], ph = o.ph || 0, q1 = Math.ceil(slot(b.s.k) + .4), done = []; let beam = [];
  const first = (q, x, xw, y, d, s) => beam.push({ n: [], q, x: (x - xw) / 30, y, d, s, u: [], l: [y], a: { q, x, y, d, off: (x - xw) / 30 } });
  if (t0 !== null) { const xw = b.X(t0) + (o.y0 - b.s.fl - R) / st * 30; first(Math.round(slot(t0)), snap(xw), xw, o.y0, 1, 0) }
  else { const f = b.peek(b.s.k + 160), d = f[f.length - 1].y > f[0].y ? -1 : 1; // d: the way the line goes after the first turn
    for (let x = cl(b.s.x + 6); x < b.s.x + 5 * c * 30; x += 30) { const p = f.find(v => v.x >= x); if (!p || p.y < b.s.fl + 12 || p.y > b.s.ce - 12) break; const q = Math.round(slot(p.k)), xw = b.X(tick(q)); for (const i of [-1, 0, 1]) { const y = Math.round((p.y - ph) / 30 + i) * 30 + ph; if (y < b.s.fl + lim || y > b.s.ce - lim || (o.ok && !o.ok(y, d))) continue; let s = (loud(q) ? 1 : -.3) - ((x - xw) / 30) ** 2 * 1.2 - Math.abs(y - p.y) / 90; for (let i = q1; i < q; i++) if (strong(i) && !met(i, q)) s -= 1.8; first(q, x, xw, y, d, s) } }
    if (!beam.length) throw new Error('song: no first turn inside the field, y=' + b.s.y.toFixed(0) + ' d=' + d) }
  while (beam.length) {
    const nx = []; for (const p of beam) { let z = 0; while (p.q >= ends[z]) z++; for (const u of p.n.length ? zones[z][1] : o.first || zones[z][1]) { const q = p.q + u; if (q > ends[z]) continue; const w = (q - p.a.q) * c;
      for (const m of new Set([Math.max(1, Math.floor(u * c)), Math.max(1, Math.ceil(u * c))])) { const x = p.x + m, y = p.y + p.d * st * m; if (y < b.s.fl + lim || y > b.s.ce - lim) continue; const e = x - w; if (Math.abs(e) > (o.err || .62)) continue;
        let s = p.s + (loud(q) ? 1 + ACC[q] / 40 : (ACC[q] - 8.4) / 6) + (zones[z][2] || 0) - e * e * 1.2; for (let i = p.q + 1; i < q; i++) if (strong(i) && !met(i, p.q) && !met(i, q)) s -= 1.8; const v = p.u.concat(u), l = p.l.concat(y); if (q === Q && (o.end && o.end !== p.d || (p.d < 0 ? y - b.s.fl : b.s.ce - y) < (o.room === undefined ? b.s.mini ? 85 : 100 : o.room))) continue; if (l.length > 2 && y === l[l.length - 3]) s -= .45; if (v.length > 7) { const t = v.slice(-4).join(), h = v.slice(0, -4).join(); if (h.includes(t)) s -= 1.1 } if (v.length > 2 && v[v.length - 1] === v[v.length - 2] && v[v.length - 2] === v[v.length - 3]) s -= .8 + (v[v.length - 4] === v[v.length - 1] ? 1 : 0); const r = { n: p.n.concat([[q, m]]), q, x, y, d: -p.d, s, u: v, l, a: p.a }; (q === Q ? done : nx).push(r) } } }
    beam = nx.sort((a, b) => b.s / (b.q - b.a.q) - a.s / (a.q - a.a.q)); const seen = {}; beam = beam.filter(p => { const k = p.q + '|' + p.y + '|' + p.d + '|' + p.x.toFixed(1); return (seen[k] = (seen[k] || 0) + 1) <= 12 }).slice(0, 2500) }
  if (!done.length) throw new Error('song: no line from slot ' + q1 + ' to ' + Q); const best = done.sort((a, b) => b.s - a.s)[0], { q: q0, x: x0, y: y0, off } = best.a, P = [[x0, y0]]; let d = best.a.d, x = x0, y = y0, err = 0; for (const [q, m] of best.n) { x += 30 * m; y += d * st * m; d = -d; P.push([x, y]); err = Math.max(err, Math.abs((x - x0) / 30 + off - (q - q0) * c) / c * 125) }
  const on = new Set([q0, ...best.n.map(v => v[0])]); let hit = 0, all = 0; for (let i = q0; i <= Q; i++) if (strong(i)) { all++; if ([i - 1, i, i + 1].some(q => on.has(q) && met(i, q))) hit++ } stat.push([hit, all]); console.log(`${b.secs[b.secs.length - 1].name}: ${hit} of ${all} strong beats, at most ${err.toFixed(0)} ms off, legs ${best.n.map(v => v[0]).map((q, i, a) => q - (i ? a[i - 1] : q0)).join(' ')}`); P.q = [q0, ...best.n.map(v => v[0])]; return P;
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
module.exports = { hop, roll, legs, song, near, slot, tick, strong, stat, teeth, spider, band, flipAt };
