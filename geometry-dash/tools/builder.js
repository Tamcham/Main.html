// Level builder: plays the inputs through the core while the level is being written and places objects around the real path.
const GD = require('../gdcore.js'), { World, init, clone, step, SPEED } = GD, OB = GD.T;
// the level enters the song here (seconds); T = tick of a bar / eighth counted in the song
const START = 34, T = (bar, q = 0) => Math.round((.692 + 2 * bar + .25 * q - START) * 240), snap = (v, g = 30) => Math.round(v / g) * g, fl = (v, g = 30) => Math.floor(v / g) * g, cl = (v, g = 30) => Math.ceil(v / g) * g;
const ID = { cube: 12, ship: 13, ball: 47, ufo: 111, wave: 660, robot: 745, spider: 1331, swing: 1933, normal: 10, flip: 11, mini: 101, big: 99, dual: 286, single: 287, '0.5': 200, '1': 201, '2': 202, '3': 203, '4': 1334 };
class B {
  constructor() { this.o = []; this.W = new World(); this.s = init(); this.h = 0; this.e = 0; this.tg = []; this.p = []; this.secs = []; this.bl = new Set(); this.dead = 0; this.fr = [] }
  // ---------------- time
  to(k) { while (this.s.k < k && !this.s.dead) { step(this.W, this.s, this.h, this.e); this.e = 0; const s = this.s; this.p[s.k] = { k: s.k, x: s.x, y: s.y, h: this.h, g: s.g, m: s.mode, mi: s.mini, gr: s.gr, v: s.v, y2: s.dual ? s.dual.y : null }; if (s.dead) { this.dead = s.k; throw new Error(`died t=${(s.k / 240).toFixed(3)} x=${s.x.toFixed(0)} y=${s.y.toFixed(0)} ${s.mode} ${s.why} [${this.secs.length ? this.secs[this.secs.length - 1].name : ''}]`) } } return this }
  flip(k) { this.to(k); this.h ^= 1; this.e = this.h; this.tg.push(this.s.k); return this }
  press(k) { return this.h ? this : this.flip(k) } release(k) { return this.h ? this.flip(k) : this }
  tap(k, d = 14) { this.press(k); this.release(k + d); return this }
  sec(name, tag) { this.secs.push({ name, tag, k0: this.s.k, x0: this.s.x, i0: this.o.length }); return this }
  X(k) { return this.s.x + (k - this.s.k) * SPEED[this.s.sp] / 240 }
  at(k) { return this.p[Math.min(k, this.s.k)] }
  // look ahead without committing; ins = [[press, release], ...]
  peek(k, ins = [], hold = this.h) { const s = clone(this.s), r = [], tg = []; for (const [a, b] of ins) tg.push(a, b); let h = hold, q = 0; while (s.k < k) { let e = 0; while (q < tg.length && tg[q] <= s.k) { h ^= 1; e = h; q++ } const ok = step(this.W, s, h, e); r.push({ k: s.k, x: s.x, y: s.y, v: s.v, g: s.g, gr: s.gr, dead: s.dead }); if (!ok) break } r.s = s; return r }
  // ---------------- objects
  add(i, x, y, o) { const e = Object.assign({ i, x: +x.toFixed(2), y: +y.toFixed(2) }, o); this.o.push(e); this.W.add(e); return e }
  blk(x, y) { const k = (+x.toFixed(2)) + ',' + (+y.toFixed(2)); if (this.bl.has(k)) return; this.bl.add(k); this.add(1, x, y) }
  fill(x0, y0, x1, y1) { for (let x = x0; x < x1 - 1; x += 30) for (let y = y0; y < y1 - 1; y += 30) this.blk(x + 15, y + 15); return this }
  wall(x0, x1, lo, hi) { const F = this.s.fl, C = Math.min(this.s.ce, 330); for (let x = x0; x < x1 - 1; x += 30) { if (lo !== false) for (let y = lo - 30; y > F - 29; y -= 30) this.blk(x + 15, y + 15); if (hi !== false) for (let y = hi; y < C - 1; y += 30) this.blk(x + 15, y + 15) } return this }
  // spikes: y is the surface they stand on, d = up | down
  sp(x, y, d = 'up', kind = 8) { const h = { 8: 15, 39: 6, 1722: 4, 1726: 2.2 }[kind], u = d === 'up'; return this.add(kind, x, y + (u ? h : -h), u ? undefined : { fy: 1 }) }
  sps(x, n, y, d, kind, gap = 30) { for (let q = 0; q < n; q++) this.sp(x + q * gap, y, d, kind); return this }
  side(x, y, dir, kind = 8) { const h = { 8: 15, 39: 6 }[kind]; return this.add(kind, x + (dir === 'l' ? -h : h), y, { r: dir === 'l' ? -90 : 90 }) } // spike on a wall, pointing left / right
  saw(x, y, size = 'm') { return this.add({ l: 1705, m: 1706, s: 1707 }[size], x, y) }
  orb(k, kind, dy = 0, dx = 0) { const p = this.at(k) || this.peek(k).pop(); return this.add({ yellow: 36, pink: 141, red: 1333, green: 1022, dash: 1704, gdash: 1751 }[kind], p.x + dx, p.y + dy) }
  pad(x, y, kind, up = 1) { const i = { yellow: 35, pink: 140, red: 1332, blue: 67 }[kind], h = { 35: 2, 140: 2.5, 1332: 3.4, 67: 3 }[i]; return this.add(i, x, y + (up ? h : -h), up ? undefined : { fy: 1 }) }
  // spikes hanging in the open sky over upside down cube parts: a missed orb ends there and not half a minute later
  lid(k0, k1, y) { const a = snap(this.at(k0).x) + 15, z = this.at(k1).x; for (let x = a; x < z; x += 30) if (!this.o.some(q => Math.abs(q.x - x) < 29 && q.y > y - 100 && q.y < y + 60)) this.sp(x, y, 'down'); return this }
  // portal whose contact starts at tick k. It sits on the grid so that a frame of blocks can close the way around it (frames())
  portal(kind, k, y, o = {}) {
    const i = ID[kind], d = OB[i], sp = d.t === 'speed', sc = o.s || (sp ? 1.25 : 1), R = GD.half(this.s), f = this.peek(k), py = f.length ? f[f.length - 1].y : this.s.y, ph = this.s.mode === 'wave' ? 15 : 0;
    const top = { ball: 145, spider: 160 }[kind] || (d.t === 'mode' && !GD.FLY[kind] ? 1e4 : d.t === 'mode' ? 175 : 1e4); let yy = y === undefined || y === null ? snap(py - ph) + ph : y; while (yy > (o.max || top)) yy -= 30; if (!ph && yy < 45) yy = Math.max(yy, 30);
    const e = this.add(i, this.X(k) + d.w * sc / 2 + R + (o.dx || 0), yy, sc !== 1 ? { s: sc } : undefined); this.fr.push({ e, h: (o.h || (ph || sp ? 45 : 60)) * (sp ? 1 : Math.max(1, sc)), free: !!GD.FLY[this.s.mode] ? 0 : 1, off: o.nf, F: this.s.fl, C: this.s.ce }); return e;
  }
  // several portals right behind each other on one height, so one frame covers them all
  // o.tw: the same portals once more, shifted up or down, where players can come in too high or too low
  // mode portals set floor and ceiling by their own height, so for them one big portal in the middle does the job
  multi(kinds, k, y, o) { let yy = y; if (yy === undefined || yy === null) { const f = this.peek(Math.max(k, this.s.k + 2)), py = f.length ? f[f.length - 1].y : this.s.y, ph = this.s.mode === 'wave' ? 15 : 0; yy = Math.max(snap(py - ph) + ph, 30) } for (const n of kinds) { const kk = Math.max(k, this.s.k + 2), tw = o && o.tw || [], big = tw.length && GD.FLY[n]; if (big) { const lo = Math.max(43, yy + Math.min(0, ...tw)), hi = Math.min(290, yy + Math.max(0, ...tw)), top = { ball: 145, spider: 160 }[n] || 175, c = Math.min(top, Math.round((lo + hi) / 2)), s = Math.ceil((Math.max(hi - c, c - lo) + 43) / 4.3) / 10; this.portal(n, kk, c, Object.assign({ h: 60 }, o, { s: Math.max(1, s) })); this.chk(n, kk); continue } const e = this.portal(n, kk, yy, Object.assign({ h: 60 }, o)); for (const d of tw) if (e.y + d > this.s.fl + 20 && e.y + d < this.s.ce - 20) this.add(e.i, e.x, e.y + d, e.s && e.s !== 1 ? { s: e.s } : undefined); this.chk(n, kk) } return this }
  chk(kind, k) { this.to(k + 4); const s = this.s, ok = kind === 'mini' ? s.mini : kind === 'big' ? !s.mini : kind === 'dual' ? s.dual : kind === 'single' ? !s.dual : kind === 'normal' ? s.g > 0 : kind === 'flip' ? s.g < 0 : SPEED[kind] ? s.sp === kind : s.mode === kind; if (!ok) throw new Error('portal missed: ' + kind + ' at y=' + s.y.toFixed(0)) }
  speedAt(sp, k, dy) { return this.portal(sp, k, dy === undefined ? undefined : dy) }
  frames() { // walls above and below every portal, as far as the own path allows it
    const out = []; for (let j = 0; j < this.fr.length; j++) {
      const f = this.fr[j], { e } = f; if (f.off || this.fr.some((q, i) => i !== j && !q.off && Math.abs(q.e.x - e.x) < 50 && Math.abs(q.e.y - e.y) < 20 && (i > j))) continue;
      const x = snap(e.x - OB[e.i].w * (e.s || 1) / 2 - 24), lo = e.y - f.h, hi = e.y + f.h, C = f.free ? Math.max(hi + 150, 330) : f.C, F = f.F; let mn = 1e9, mx = -1e9; for (const p of this.p) if (p && p.x > x - 17 && p.x < x + 47) { mn = Math.min(mn, p.y); mx = Math.max(mx, p.y) }
      const near = this.p.filter(p => p && Math.abs(p.x - x - 15) < 46), hit = yy => near.some(p => { const R = p.m === 'wave' ? 5 : p.mi ? 9 : 15; return Math.abs(p.x - x - 15) < 17 + R && Math.min(Math.abs(p.y - yy), p.y2 == null ? 1e9 : Math.abs(p.y2 - yy)) < 19 + R }); if (hit(lo - 15) || hit(hi + 15)) out.push(`${e.i}@${e.x.toFixed(0)} path ${mn.toFixed(0)}-${mx.toFixed(0)} frame ${lo}-${hi}`);
      // little edge spikes make room for the frame
      for (let q = this.o.length - 1; q >= 0; q--) { const g = this.o[q]; if (g.i === 39 && Math.abs(g.x - x - 15) < 16 && (Math.abs(g.y - F - 6) < 2 || Math.abs(g.y - C + 6) < 2)) this.o.splice(q, 1) }
      const busy = (yy) => hit(yy) || this.o.some(q => (OB[q.i].t === 'solid' || OB[q.i].t === 'slope') && Math.abs(q.x - x - 15) < 29 && Math.abs(q.y - yy) < 29 && !(q.x === x + 15 && q.y === yy)) || this.o.some(q => OB[q.i].t !== 'solid' && Math.abs(q.x - x - 15) < 28 && Math.abs(q.y - yy) < 28); for (let y = lo - 30; y > F - 29; y -= 30) if (!busy(y + 15)) this.blk(x + 15, y + 15); for (let y = hi; y < C - 1; y += 30) if (!busy(y + 15)) this.blk(x + 15, y + 15);
    } return out;
  }
  // same as portal / speedAt, but runs through it and insists that it was hit
  mode(kind, k, y, o) { if (k < this.s.k) throw new Error('portal in the past: ' + kind + ' ' + (k - this.s.k)); this.portal(kind, k, y, o); this.to(k + 4); const s = this.s, ok = ID[kind] === undefined ? 0 : kind === 'mini' ? s.mini : kind === 'big' ? !s.mini : kind === 'dual' ? s.dual : kind === 'single' ? !s.dual : kind === 'normal' ? s.g > 0 : kind === 'flip' ? s.g < 0 : s.mode === kind; if (!ok) throw new Error('portal missed: ' + kind + ' at y=' + s.y.toFixed(0)); return this }
  speed(sp, k, dy) { this.speedAt(sp, k, dy); this.to(k + 4); if (this.s.sp !== sp) throw new Error('speed missed ' + sp); return this }
  // ---------------- beam search for ship-like modes: follow [tick, y] way points with few, natural inputs. o.wait: ticks without any input, time to react
  fly(pts, o = {}) {
    const k0 = this.s.k, P = [[k0, this.s.y], ...pts], Q = o.q || 6, end = P[P.length - 1][0], want = k => { let i = 0; while (i < P.length - 2 && P[i + 1][0] <= k) i++; const [a, ya] = P[i], [b, yb] = P[i + 1], u = Math.max(0, Math.min(1, (k - a) / (b - a))); return ya + (yb - ya) * (o.lin ? u : u * u * (3 - 2 * u)) };
    const sw = o.sw === undefined ? 1.6 : o.sw, minq = o.min || 3; let beam = [{ s: clone(this.s), h: this.h, n: 9, c: 0, t: null }];
    for (let k = k0; k < end; k += Q) {
      const nx = [];
      for (const b of beam) for (const h of [0, 1]) {
        if (h !== b.h && (b.n < minq || k < k0 + (o.wait || 0))) continue; const s = clone(b.s); let ok = true, c = b.c + (h !== b.h ? sw : 0), e = h && !b.h ? 1 : 0;
        for (let j = 0; j < Q && ok && s.k < end; j++) { ok = step(this.W, s, h, e); e = 0 } if (!ok) continue; const d = s.y - want(s.k); c += d * d / 220; nx.push({ s, h, n: h === b.h ? b.n + 1 : 1, c, t: h !== b.h ? { k, p: b.t } : b.t });
      }
      if (!nx.length) throw new Error('fly: no way at x=' + this.X(k).toFixed(0) + ' t=' + (k / 240).toFixed(2)); nx.sort((a, b) => a.c - b.c); const seen = new Set(); beam = [];
      for (const b of nx) { const key = Math.round(b.s.y) + '|' + Math.round(b.s.v * 4) + b.h; if (seen.has(key)) continue; seen.add(key); beam.push(b); if (beam.length >= (o.w || 220)) break }
    }
    if (o.rel) beam = beam.filter(b => !b.h && b.n >= 2); const tg = []; for (let t = beam[0].t; t; t = t.p) tg.unshift(t.k); for (const k of tg) this.flip(k); return this.to(end);
  }
  // ---------------- wave: poly = grid vertices [[x, y], ...], every leg at +-45 deg (mini: slope 2)
  wave(poly, o = {}) {
    const m = this.s.mini ? 2 : 1; for (let j = 0; j < poly.length - 1; j++) { const [x, y] = poly[j], up = poly[j + 1][1] > y ? 1 : -1; const hit = () => up > 0 ? this.s.y <= y + m * (this.s.x - x) + .8 : this.s.y >= y - m * (this.s.x - x) - .8; const want = up * this.s.g > 0 ? 1 : 0; if (this.h !== want) { let n = 0; while (!hit() && n++ < 900) this.to(this.s.k + 1); this.flip(this.s.k) } }
    if (o.end !== false) { const L = poly[poly.length - 1]; while (this.s.x < L[0] - (o.early || 0)) this.to(this.s.k + 1) } return this;
  }
  slope(x, y, kind, steep) { // x,y = left lower corner of the cell; kind: fu, fd (floor up/down), cu, cd (ceiling up/down)
    if (!steep) return this.add(1338, x + 15, y + 15, { fu: undefined, fd: { fx: 1 }, cd: { fy: 1 }, cu: { fx: 1, fy: 1 } }[kind]);
    return this.add(1339, x + 15, y + 30, { fd: { r: 90 }, fu: { r: 90, fy: 1 }, cd: { r: 90, fx: 1, fy: 1 }, cu: { r: 90, fx: 1 } }[kind]);
  }
  // slope corridor around a centre line. lo / hi: vertical distance centre -> floor / ceiling (number or f(leg)); false leaves a side open
  corridor(poly, lo, hi, o = {}) {
    const F = this.s.fl, C = this.s.ce, m = this.s.mini ? 2 : 1, st = 30 * m, g = v => typeof v === 'function' ? v : () => v; lo = g(lo); hi = g(hi);
    for (let j = 0; j < poly.length - 1; j++) {
      const [x0, y0] = poly[j], [x1, y1] = poly[j + 1], up = y1 > y0; // legs may have any length: the last piece slides back along the same diagonal
      for (let i = 0, n = Math.ceil((x1 - x0) / 30 - .01); i < n; i++) {
        const x = Math.max(x0, Math.min(x0 + 30 * i, x1 - 30)), a = y0 + (up ? 1 : -1) * m * (x - x0), mn = Math.min(a, a + (up ? st : -st)), L = lo(j, x), H = hi(j, x), D = o.depth || 3;
        if (L !== false) { const y = mn - L; if (y + st > F + 1) { this.slope(x, y, up ? 'fu' : 'fd', m === 2); for (let z = y - 30, n = 0; z > F - 29 && n < D; z -= 30, n++) this.blk(x + 15, z + 15) } }
        if (H !== false) { const y = mn + H; if (y < C - 1) { this.slope(x, y, up ? 'cu' : 'cd', m === 2); for (let z = y + st, n = 0; z < C - 1 && n < D; z += 30, n++) this.blk(x + 15, z + 15) } }
      }
    } return this;
  }
  // blocky cave around the path that was already flown between two ticks
  cave(k0, k1, o) {
    const F = this.s.fl, C = this.s.ce === 1e5 ? 330 : this.s.ce, w = o.step || 60, X0 = snap(this.at(k0).x), X1 = snap(this.at(k1).x), out = [], g = v => typeof v === 'function' ? v : () => v, lo = g(o.lo), hi = g(o.hi);
    for (let x = X0, n = 0; x < X1 - 1; x += w, n++) {
      let mn = 1e9, mx = -1e9; for (let k = k0 - 40; k <= k1 + 40; k++) { const p = this.p[k]; if (p && p.x > x - 14 && p.x < x + w + 14) { mn = Math.min(mn, p.y, p.y2 == null ? 1e9 : p.y2); mx = Math.max(mx, p.y, p.y2 == null ? -1e9 : p.y2) } } if (mn > 1e8) continue;
      const R = this.at(k0).mi ? 9 : 15, a = lo(n, x) === false ? F : Math.max(F, fl(mn - R - lo(n, x), o.grid || 30)), b = hi(n, x) === false ? C : Math.min(C, cl(mx + R + hi(n, x), o.grid || 30)); out.push({ x, w, a, b });
    }
    for (const c of out) { for (let x = c.x; x < c.x + w - 1; x += 30) { for (let y = c.a - 30, n = 0; y > F - 29 && n < (o.depth || 12); y -= 30, n++) this.blk(x + 15, y + 15); for (let y = c.b, n = 0; y < C - 1 && n < (o.depth || 12); y += 30, n++) this.blk(x + 15, y + 15) } }
    // tiny spikes on the ledges so nobody can ride them
    if (o.arm !== false) { let n = o.arm || 0; for (const c of out) for (let x = c.x + 15; x < c.x + w; x += 30, n++) { let mn = 1e9, mx = -1e9; for (let k = k0 - 40; k <= k1 + 40; k++) { const p = this.p[k]; if (p && Math.abs(p.x - x) < 26) { mn = Math.min(mn, p.y); mx = Math.max(mx, p.y) } } const R = this.at(k0).mi ? 9 : 15, l = mn - R - c.a, h = c.b - mx - R; if (n % 3 === 1 && c.a > F && l > 17) this.sp(x, c.a, 'up', l > 33 ? 39 : 1722); if (n % 3 === 2 && c.b < C && h > 17) this.sp(x, c.b, 'down', h > 33 ? 39 : 1722) } }
    return out;
  }
  // single gate: wall with an opening around the path at tick k
  gate(k, lo, hi, o = {}) {
    const F = this.s.fl, C = this.s.ce === 1e5 ? 330 : this.s.ce, w = o.w || 30, x = snap(this.at(k).x - w / 2); let mn = 1e9, mx = -1e9; for (let j = k - 60; j <= k + 60; j++) { const p = this.p[j]; if (p && p.x > x - 12 && p.x < x + w + 12) { mn = Math.min(mn, p.y); mx = Math.max(mx, p.y) } }
    const R = this.at(k).mi ? 9 : 15, a = fl(mn - R - lo, o.grid || 30), b = cl(mx + R + hi, o.grid || 30), t = o.tip || 0; // tips: spikes instead of the last block
    if (!o.noLo) { const top = a - (t & 1 ? 0 : 0); for (let xx = x; xx < x + w - 1; xx += 30) { for (let y = top - 30, n = 0; y > F - 29 && n < (o.depth || 12); y -= 30, n++) if (t & 1 && n === 0) this.sp(xx + 15, y, 'up'); else this.blk(xx + 15, y + 15) } }
    if (!o.noHi) for (let xx = x; xx < x + w - 1; xx += 30) for (let y = b, n = 0; y < C - 1 && n < (o.depth || 12); y += 30, n++) if (t & 2 && n === 0) this.sp(xx + 15, y + 30, 'down'); else this.blk(xx + 15, y + 15);
    return { x, a, b };
  }
  // small spikes along floor / ceiling of the play field, only where the path keeps its distance
  edge(k0, k1, o = {}) {
    const F = o.F === undefined ? this.s.fl : o.F, C = o.C || this.s.ce, x0 = cl(this.at(k0).x), x1 = fl(this.at(k1).x), kind = o.kind || 39, need = o.need || 26, hz = this.o.filter(q => q.x > x0 - 40 && q.x < x1 + 40 && (OB[q.i].t === 'haz' || OB[q.i].t === 'solid' || OB[q.i].t === 'saw' || OB[q.i].t === 'slope')), free = (x, y) => !hz.some(q => Math.abs(q.x - x) < (OB[q.i].r || 15) + 9 && Math.abs(q.y - y) < (OB[q.i].r || 0) + 22);
    for (let x = x0 + 15; x < x1; x += 30) { let mn = 1e9, mx = -1e9; for (let k = k0 - 30; k <= k1 + 30; k++) { const p = this.p[k]; if (p && Math.abs(p.x - x) < 32) { mn = Math.min(mn, p.y, p.y2 == null ? 1e9 : p.y2); mx = Math.max(mx, p.y, p.y2 == null ? -1e9 : p.y2) } }
      if (o.lo !== false && mn - 15 - F > need && free(x, F) && !(o.skip && o.skip(x))) this.sp(x, F, 'up', kind); if (o.hi !== false && C - mx - 15 > need && free(x, C) && !(o.skip && o.skip(x))) this.sp(x, C, 'down', kind) } return this;
  }
  // cube / robot parts: spikes on the ground wherever the path runs above it
  ground(k0, k1, o) { return this.edge(k0, k1, Object.assign({ F: 0, hi: false, kind: 8, need: 34 }, o)) }
}
module.exports = { B, T, START, ID, snap, fl, cl, GD };
