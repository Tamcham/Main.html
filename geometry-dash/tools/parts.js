// Building blocks shared by the three design files
const { T, START, snap, fl, cl, GD, ID } = require('./builder.js');
// jump (or orb chain) that lands on a platform; H = its height or { at: tick } for whatever height the arc has then; orbs: [[tick, kind], ...]
function hop(b, k, H, kNext, o = {}) {
  b.to(k); const g = b.s.g, ins = o.nojump ? [] : [[k, k + (o.hold || 14)]];
  for (const [ko, kind, dy] of o.orbs || []) { const f = b.peek(ko, ins), p = f[f.length - 1]; b.orb.call({ at: () => p, add: b.add.bind(b) }, 0, kind, dy || 0); ins.push([ko, ko + 14]) }
  const f = b.peek(k + 420, ins); if (typeof H === 'object') { const q = f.find(p => p.k >= H.at); H = snap(q.y - 15 * q.g + (H.dy || 0)) } let i = 4; const t0 = o.orbs && o.orbs.length ? o.orbs[o.orbs.length - 1][0] : k; while (i < f.length && !(f[i].k > t0 + 6 && f[i].v * f[i].g <= 0 && (f[i].y - 15 * f[i].g - H) * f[i].g <= .01)) i++;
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
  if (P.slice(1).some(p => p[1] < b.s.fl + (o.lim || 25) || p[1] > b.s.ce - (o.lim || 25))) throw new Error('legs leave the field: ' + P.map(q => q.join('/')).join(' ')); if (process.env.V) console.log('legs', P.map(q => q.join('/') + '@' + (((b.s.k + (q[0] - b.s.x) / GD.SPEED[b.s.sp] * 240) / 240 + START - .692) / .25 % 8).toFixed(1)).join(' ')); return P;
}
// ---- how hard the song hits on every sixteenth (slot 0 = 0.692 s), measured from the song file: kick, bass, snare and hats, each 0-9
const RAW = require('./accents.json'), ACC = [...RAW.K].map((k, i) => +k + .45 * RAW.B[i] + .8 * RAW.S[i] + .35 * RAW.H[i]), slot = k => (k / 240 + START - .692) / .125, tick = q => Math.round((q * .125 + .692 - START) * 240);
const loud = q => ACC[q] > 8.4, strong = q => ACC[q] > 8.4 && ACC[q] >= (ACC[q - 1] || 0) && ACC[q] >= (ACC[q + 1] || 0), stat = [];
const met = (i, q) => i === q || Math.abs(i - q) === 1 && loud(q); // a hit that rings into the next sixteenth counts for both
const near = (P, k) => { const j = P.q.findIndex(q => q >= Math.round(slot(k))); return j < 0 ? P.length - 1 : j }; // index of the first turn at or after tick k
// how good a click on slot q feels: hits of the song first, then the quarters and eighths people count along with
const feel = q => loud(q) ? 1.1 + ACC[q] / 40 : (ACC[q] - 8.4) / 9 + [.45, -.45, .2, -.45][((q - 506) % 4 + 4) % 4];
// wave line that turns exactly on the beats of the song (no rounding to the block grid). t0 = tick of the first click from the floor,
// null = the player is already flying and the first turn is searched too. zones = [[tick of the last turn, allowed leg lengths in
// sixteenths, extra score for every turn], ...]. o.end: 1 / -1 = the last leg goes up / down, o.room: height it leaves for the next part.
// A search over all lines keeps the one that hits the most accents, misses no strong one and does not repeat itself
// the last turn may move by a sixteenth where the height of the start does not allow the wanted end
function song(b, t0, zones, o = {}) { let e; for (const d of [0, 1, -1, 2, -2]) try { return line(b, t0, zones.map((z, i) => i === zones.length - 1 ? [z[0] + d * 30, ...z.slice(1)] : z), o) } catch (x) { e = e || x } throw e }
function line(b, t0, zones, o) {
  const m = b.s.mini ? 2 : 1, lim = o.lim || 40, w = GD.SPEED[b.s.sp] / 8 * m, F = b.s.fl, C = b.s.ce, ends = zones.map(z => Math.round(slot(z[0]))), Q = ends[ends.length - 1], q1 = Math.ceil(slot(b.s.k) + (o.lead || .4)), done = []; let beam = [];
  const first = (q, y, d, s) => beam.push({ q, y, d, s, u: [], l: [y], a: q, ya: y, da: d });
  // o.off: the first click comes this part of a sixteenth earlier, which moves all heights
  if (t0 !== null) { const q = Math.round(slot(t0)), d = b.s.y < (F + C) / 2 ? 1 : -1; first(q, b.peek(tick(q)).pop().y + d * (o.off || 0) * w, d, 0) }
  else { const f = b.peek(b.s.k + 170), d = f[f.length - 1].y > f[0].y ? -1 : 1; let pen = 0; for (let q = q1; q < q1 + 6; q++) { const p = f.find(v => v.k === tick(q)); if (!p || p.y < F + (o.flim || lim) || p.y > C - (o.flim || lim)) break; if (!o.ok || o.ok(p.y, d)) first(q, p.y, d, feel(q) - pen); if (strong(q)) pen += 1.8 } if (!beam.length) throw new Error('song: no first turn inside the field, y=' + b.s.y.toFixed(0) + ' d=' + d) }
  while (beam.length) {
    const nx = []; for (const p of beam) { let z = 0; while (p.q >= ends[z]) z++; for (const u of p.u.length ? zones[z][1] : o.first || zones[z][1]) {
      const q = p.q + u; if (q > Q) continue; const y = p.y + p.d * u * w; if (y < F + lim || y > C - lim) continue; if (q === Q && (o.end && o.end !== p.d || (p.d < 0 ? y - F : C - y) < (o.room === undefined ? 95 : o.room))) continue;
      let s = p.s + feel(q) + (zones[z][2] || 0); for (let i = p.q + 1; i < q; i++) if (strong(i) && !met(i, p.q) && !met(i, q)) s -= 1.8; const v = p.u.concat(u), l = p.l.concat(y), n = v.length;
      if (l.length > 2 && Math.abs(y - l[l.length - 3]) < 5) s -= .3; for (const c of [3, 4, 5]) if (n > c * 2 - 1 && v.slice(0, -c).join().includes(v.slice(-c).join())) s -= (o.rep || 1) * .35 * (c - 1); if (n > 2 && v[n - 1] === v[n - 2] && v[n - 2] === v[n - 3]) s -= (o.rep || 1) * (v[n - 4] === v[n - 1] ? 1.6 : .5);
      (q === Q ? done : nx).push({ q, y, d: -p.d, s, u: v, l, a: p.a, ya: p.ya, da: p.da }) } }
    beam = nx.sort((a, b) => b.s / (b.q - b.a) - a.s / (a.q - a.a)); const seen = {}; beam = beam.filter(p => { const k = p.q + '|' + p.y.toFixed(0) + '|' + p.d; return (seen[k] = (seen[k] || 0) + 1) <= 12 }).slice(0, 2500) }
  if (!done.length) throw new Error('song: no line from slot ' + q1 + ' to ' + Q); const B = done.sort((a, b) => b.s - a.s)[0], qs = [B.a]; for (const u of B.u) qs.push(qs[qs.length - 1] + u);
  const P = qs.map((q, i) => [b.X(tick(q)), B.l[i]]), on = new Set(qs); P.q = qs.slice(); if (t0 !== null && o.off) { P.q[0] -= o.off; P[0] = [b.X(tick(P.q[0])), P[0][1] - B.da * o.off * w] } let hit = 0, all = 0; for (let i = B.a; i <= Q; i++) if (strong(i)) { all++; if ([i - 1, i, i + 1].some(q => on.has(q) && met(i, q))) hit++ } stat.push([hit, all]); console.log(`${b.secs[b.secs.length - 1].name}: ${hit} of ${all} strong beats, legs ${B.u.join(' ')}`); return P;
}
// part of a line, keeps the times of the turns
const cut = (P, i, j) => { const R = P.slice(i, j); R.q = P.q.slice(i, j); return R };
// ufo / swing: taps only on beats. pts = way points [[slot, height], ...], step = distance of the possible clicks in sixteenths.
// Every way through is tried, the one that stays closest to the way points and taps on the loudest beats wins
function beatfly(b, pts, step, o = {}) {
  const q0 = pts[0][0], q1 = pts[pts.length - 1][0], want = q => { let i = 0; while (i < pts.length - 2 && pts[i + 1][0] <= q) i++; const [a, ya] = pts[i], [c, yc] = pts[i + 1], u = Math.max(0, Math.min(1, (q - a) / (c - a))); return ya + (yc - ya) * u * u * (3 - 2 * u) };
  b.to(tick(q0) - 1); let beam = [{ s: GD.clone(b.s), c: 0, t: [] }]; for (let q = q0; q < q1; q += step) { const nx = [], kE = tick(Math.min(q1, q + step)) - (q + step >= q1 ? 0 : 1); for (const p of beam) for (const tap of [0, 1]) {
    const s = GD.clone(p.s), k = tick(q); let c = p.c + (tap ? (o.tap || 0) - feel(q) * (o.like || 4) : 0), ok = true; if (tap && p.t.length > 2 && p.t[p.t.length - 1] - p.t[p.t.length - 2] === q - p.t[p.t.length - 1] && p.t[p.t.length - 2] - p.t[p.t.length - 3] === q - p.t[p.t.length - 1]) c += o.rep || 0;
    while (s.k < kE && ok) { const h = tap && s.k >= k && s.k < k + 10 ? 1 : 0; ok = GD.step(b.W, s, h, h && s.k === k ? 1 : 0); if (s.k % 6 === 0) { const d = s.y - want(slot(s.k)); c += d * d / 220 + (s.y < s.fl + 26 || s.y > s.ce - 26 ? 6 : 0) } } if (ok) nx.push({ s, c, t: tap ? p.t.concat(q) : p.t }) }
    nx.sort((x, y) => x.c - y.c); const seen = new Set(); beam = nx.filter(p => { const k = Math.round(p.s.y / 2) + '|' + Math.round(p.s.v * 4) + '|' + p.s.g; if (seen.has(k)) return false; seen.add(k); return true }).slice(0, 1500) }
  const B = beam.sort((x, y) => x.c - y.c)[0]; if (!B) throw new Error('beatfly: no way'); for (const q of B.t) b.tap(tick(q), 10); b.to(tick(q1)); console.log(`${b.secs[b.secs.length - 1].name}: taps ${B.t.map((q, i) => i ? q - B.t[i - 1] : q).join(' ')}`); return B.t;
}
// flies the line: every turn is a click exactly on its tick
function ride(b, P, o = {}) { for (let j = 0; j < P.length - 1; j++) { const up = P[j + 1][1] > P[j][1], want = up === b.s.g > 0 ? 1 : 0; b.to(tick(P.q[j])); if (b.h !== want) b.flip(tick(P.q[j])) } if (o.end !== false) { const e = tick(P.q[P.length - 1]); b.to(e - (o.early || 0)) } }
// teeth for obstacle waves: at every turn of the centre line something sharp sits inside the bend, c = vertical distance to the line
function teeth(b, P, c, style) {
  const F = b.s.fl, C = b.s.ce; for (let j = 1; j < P.length - 1; j++) {
    const [x, y] = P[j], peak = P[j - 1][1] < y, s = style(j), d = typeof c === 'function' ? c(j) : c; if (!s) continue; const sg = peak ? -1 : 1, tip = y + sg * d;
    if (s === 'l' || s === 'm' || s === 's') { const r = { l: 32.3, m: 21.6, s: 11.8 }[s]; b.saw(x, tip + sg * r * 1.35, s) }
    else if (s === 'spike') { const t = peak ? fl(tip) : cl(tip), xx = fl(x) + 15; b.sp(xx, t + sg * 30, peak ? 'up' : 'down'); if (peak) b.wall(fl(x), fl(x) + 30, t - 30, false); else b.wall(fl(x), fl(x) + 30, false, t + 30) }
    else if (s === 'block') { const t = peak ? fl(tip) : cl(tip); if (peak) b.wall(snap(x) - 30, snap(x) + 30, t, false); else b.wall(snap(x) - 30, snap(x) + 30, false, t) }
  }
}
// diamond of slopes with its tip c below a peak (or above a valley) of the line, n = half size in cells. Its sides run parallel to the wave
function dia(b, x, y, up, c, n) {
  const F = b.s.fl, C = b.s.ce, cy = up ? y - c - 30 * n : y + c + 30 * n; for (let i = 0; i < n; i++) {
    const h = 30 * (n - 1 - i); // height of the slope cell above / below the middle
    if (cy + h > F - 1 && cy + h < C - 1) { b.slope(x + 30 * i, cy + h, 'fd'); b.slope(x - 30 * (i + 1), cy + h, 'fu') }
    if (cy - h - 30 > F - 29 && cy - h - 30 < C - 1) { b.slope(x + 30 * i, cy - h - 30, 'cu'); b.slope(x - 30 * (i + 1), cy - h - 30, 'cd') }
    for (let j = 0; j < n - 1 - i; j++) for (const sx of [x + 30 * i, x - 30 * (i + 1)]) for (const yy of [cy + 30 * j, cy - 30 * (j + 1)]) if (yy > F - 29 && yy < C - 1) b.blk(sx + 15, yy + 15);
  }
}
// giant fang: two steep slopes per level, standing on the floor (peak) or hanging from the ceiling (valley)
function fang(b, x, y, up, c, n) {
  const F = b.s.fl, C = b.s.ce, t = up ? y - c : y + c; for (let i = 0; i < n; i++) {
    const yy = up ? t - 60 * (i + 1) : t + 60 * i; if (up ? yy + 60 < F + 1 : yy > C - 1) break; b.slope(x + 30 * i, yy, up ? 'fd' : 'cu', 1); b.slope(x - 30 * (i + 1), yy, up ? 'fu' : 'cd', 1);
    for (let j = 0; j < i; j++) for (const sx of [x + 30 * j, x - 30 * (j + 1)]) { b.blk(sx + 15, yy + 15); b.blk(sx + 15, yy + 45) }
  }
  for (let sx = x - 30 * n; sx < x + 30 * n - 1; sx += 30) if (up) for (let yy = t - 60 * n - 30; yy > F - 29; yy -= 30) b.blk(sx + 15, yy + 15); else for (let yy = t + 60 * n; yy < C - 1; yy += 30) b.blk(sx + 15, yy + 15);
}
// set pieces for a stretch of wave: style(j) = ['dia', c, n] | ['fang', c, n] | ['saw', c, size] | 0 for the turn j
function props(b, P, style) { for (let j = 1; j < P.length - 1; j++) { const [x, y] = P[j], up = P[j - 1][1] < y, s = style(j, up); if (!s) continue; if (s[0] === 'dia') dia(b, x, y, up, s[1], Math.max(1, Math.floor(Math.min(s[2], Math.abs(P[j][0] - P[j - 1][0]) / 30, Math.abs(P[j + 1][0] - x) / 30)))); else if (s[0] === 'fang') fang(b, x, y, up, s[1], s[2]); else b.saw(x, y + (up ? -1 : 1) * (s[1] + { l: 32.3, m: 21.6, s: 11.8 }[s[2]] * 1.2), s[2]) } }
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
module.exports = { dia, fang, props, hop, roll, legs, song, ride, cut, beatfly, near, slot, tick, strong, stat, teeth, spider, band, flipAt };
