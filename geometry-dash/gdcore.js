// GD 2.2 gameplay core. 240 physics ticks per second, velocities in units per 1/54 s like the game.
// The same object list that goes into the .gmd is what this engine collides against.
(function (root, make) { if (typeof module !== 'undefined' && module.exports) module.exports = make(); else root.GD = make(); })(typeof self !== 'undefined' ? self : this, function () {
'use strict';
const TPS = 240, DT = 54 / TPS, G0 = .9582;
const SPEED = { '0.5': 251.16, '1': 311.58, '2': 387.42, '3': 468, '4': 576 };
const GJ = { '0.5': [.940199, 10.620032], '1': [.958199, 11.180032], '2': [.957199, 11.420032], '3': [.961199, 11.230032], '4': [.961199, 11.230032] };
const FLY = { ship: 300, ufo: 300, wave: 300, swing: 300, ball: 240, spider: 270 };
const FREE = { cube: 1, robot: 1 };
// ---------------------------------------------------------------- object table (GD ids)
const T = {
  1: { t: 'solid', w: 30, h: 30 }, 1338: { t: 'slope', w: 30, h: 30 }, 1339: { t: 'slope', w: 60, h: 30 },
  8: { t: 'haz', w: 6, h: 12 }, 39: { t: 'haz', w: 6, h: 5.6 }, 1722: { t: 'haz', w: 9, h: 4 }, 1726: { t: 'haz', w: 6, h: 4.4 },
  1705: { t: 'saw', r: 32.3 }, 1734: { t: 'saw', r: 32 }, 1706: { t: 'saw', r: 21.6 }, 1707: { t: 'saw', r: 11.8 },
  36: { t: 'orb', k: 'yellow' }, 141: { t: 'orb', k: 'pink' }, 1333: { t: 'orb', k: 'red' }, 1022: { t: 'orb', k: 'green' }, 1704: { t: 'orb', k: 'dash' }, 1751: { t: 'orb', k: 'gdash' },
  35: { t: 'pad', k: 'yellow', w: 25, h: 4 }, 140: { t: 'pad', k: 'pink', w: 25, h: 5 }, 1332: { t: 'pad', k: 'red', w: 29, h: 6.8 }, 67: { t: 'pad', k: 'blue', w: 25, h: 6 },
  12: { t: 'mode', k: 'cube' }, 13: { t: 'mode', k: 'ship' }, 47: { t: 'mode', k: 'ball' }, 111: { t: 'mode', k: 'ufo' }, 660: { t: 'mode', k: 'wave' },
  745: { t: 'mode', k: 'robot' }, 1331: { t: 'mode', k: 'spider' }, 1933: { t: 'mode', k: 'swing' },
  10: { t: 'grav', k: 1 }, 11: { t: 'grav', k: -1 }, 101: { t: 'size', k: 1 }, 99: { t: 'size', k: 0 }, 286: { t: 'dual', k: 1 }, 287: { t: 'dual', k: 0 },
  200: { t: 'speed', k: '0.5', w: 35, h: 44 }, 201: { t: 'speed', k: '1', w: 33, h: 56 }, 202: { t: 'speed', k: '2', w: 51, h: 56 }, 203: { t: 'speed', k: '3', w: 65, h: 56 }, 1334: { t: 'speed', k: '4', w: 69, h: 56 },
};
for (const i in T) { const o = T[i]; if (o.t === 'mode' || o.t === 'dual') { o.w = 34; o.h = 86 } if (o.t === 'grav') { o.w = 25; o.h = 75 } if (o.t === 'size') { o.w = 31; o.h = 90 } if (o.t === 'orb') { o.w = o.h = 36 } }
const CELL = 60;
class World {
  constructor(objs) { this.c = []; this.n = 0; if (objs) for (const o of objs) this.add(o) }
  add(o) {
    const d = T[o.i]; if (!d) return;
    const r = ((o.r || 0) % 360 + 360) % 360, sc = o.s || 1, a = -r * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
    const w = (d.w || 0) * sc, h = (d.h || 0) * sc, p = { t: d.t, k: d.k, x: o.x, y: o.y, id: ++this.n, o };
    if (d.t === 'saw') { p.r = d.r * sc; p.w = p.h = p.r }
    else {
      p.w = (Math.abs(w * c) + Math.abs(h * s)) / 2; p.h = (Math.abs(w * s) + Math.abs(h * c)) / 2;
      if (d.t === 'slope') { // solid corner of the default object is the lower right one; flips first, then rotation
        let px = o.fx ? -1 : 1, py = o.fy ? 1 : -1; const X = px * w * c - py * h * s, Y = px * w * s + py * h * c; p.sx = Math.sign(X); p.sy = Math.sign(Y);
      }
    }
    for (let q = Math.floor((p.x - p.w) / CELL); q <= Math.floor((p.x + p.w) / CELL); q++) if (q >= 0) (this.c[q] || (this.c[q] = [])).push(p);
  }
}
const init = (o) => Object.assign({ k: 0, x: 0, y: 15, v: 0, g: 1, mode: 'cube', mini: 0, sp: '1', gr: 1, buf: 0, dash: 0, rob: 9, fl: 0, ce: 1e5, u1: 0, u2: 0, u3: 0, pd: 0, dual: null, dead: 0, ev: 0, why: '' }, o || {});
const clone = s => { const c = Object.assign({}, s); if (s.dual) c.dual = Object.assign({}, s.dual); return c };
const half = s => s.mode === 'wave' ? (s.mini ? 3 : 5) : (s.mini ? 9 : 15);
function bounds(m, py) { if (FREE[m]) return [0, 1e5]; const h = FLY[m], f = Math.max(0, Math.floor((py - h / 2) / 30) * 30); return [f, f + h] }
function setMode(s, m, py) { if (m !== 'cube') s.v *= .5; s.mode = m; s.gr = 0; s.dash = 0; s.rob = 9; const b = bounds(m, py); s.fl = b[0]; s.ce = b[1] }
function surfaces(W, s, R) { // nearest surfaces above / below for the spider
  let lo = s.fl, hi = s.ce;
  for (let q = Math.floor((s.x - R) / CELL); q <= Math.floor((s.x + R) / CELL); q++) for (const p of W.c[q] || []) if (p.t === 'solid' && Math.abs(p.x - s.x) < p.w + R) {
    if (p.y > s.y) hi = Math.min(hi, p.y - p.h); else lo = Math.max(lo, p.y + p.h);
  }
  return [lo, hi];
}
const usedOrb = (s, id) => s.u1 === id || s.u2 === id || s.u3 === id, use = (s, id) => { s.u3 = s.u2; s.u2 = s.u1; s.u1 = id };
function die(s, why) { s.dead = 1; s.why = why; return false }
function tick(W, s, hold, edge, main) {
  const [G, J] = GJ[s.sp], m = s.mode, mi = s.mini, g = s.g; let R = half(s); s.ev = 0;
  if (edge) s.buf = 1; if (!hold) { s.buf = 0; s.dash = 0; s.rob = 9 }
  const up = s.v * g; let v = up;
  if (s.dash) v = 0;
  else if (m === 'cube') { if (s.gr && hold) { v = J * (mi ? .8 : 1); s.gr = 0; s.buf = 0; s.ev = 1 } v = Math.max(-15, v - G * DT) }
  else if (m === 'robot') {
    if (s.gr && s.buf) { v = J * .5 * (mi ? .8 : 1); s.gr = 0; s.buf = 0; s.rob = 0; s.ev = 1 }
    if (s.rob < 1.5) s.rob += DT / 10; else { s.rob = 9; v = Math.max(-15, v - G * .9 * DT) }
  }
  else if (m === 'ship') { const fall = up < 2 * G0, z = mi ? .85 : 1; v -= G0 * DT * (hold ? -1 : fall ? .8 : 1.2) * (hold && fall ? .5 : .4) / z; v = Math.min(8 / z, Math.max(-6.4 / z, v)) }
  else if (m === 'ufo') { const z = mi ? .85 : 1; if (edge && s.buf) { v = Math.max(v, mi ? 8 : 7); s.buf = 0; s.ev = 1 } else v -= G0 * DT * (up < 0 ? .8 : 1.2) * .5 / z; v = Math.min(8 / z, Math.max(-6.4 / z, v)) }
  else if (m === 'swing') {
    if (edge && s.buf) { s.g = -g; s.v *= .8; s.buf = 0; s.ev = 1; v = s.v * s.g }
    v -= G0 * DT * (mi ? .6 : .4); const z = mi ? .85 : 1; v = Math.min(8 / z, Math.max(-6.4 / z, v));
  }
  else if (m === 'ball') { if (s.gr && s.buf) { s.g = -g; s.gr = 0; s.buf = 0; v = -J * .3; s.ev = 1 } v = Math.max(-15, v - G * .6 * DT) }
  else if (m === 'spider') {
    if (s.gr && s.buf) { s.buf = 0; const [lo, hi] = surfaces(W, s, R); s.from = s.y; s.y = g > 0 ? hi - R : lo + R; s.g = -g; v = 0; s.gr = 1; s.ev = 2 } else v = Math.max(-15, v - G * .6 * DT);
  }
  else if (m === 'wave') v = (hold ? 1 : -1) * SPEED[s.sp] / 54 * (mi ? 2 : 1);
  s.v = v * s.g; s.y += s.v * DT; if (main) s.x += SPEED[s.sp] / TPS;
  const x = s.x;
  if (m === 'wave') { const lo = s.fl + 5.5, hi = s.ce - 5.5; if (s.y < lo) s.y = lo; if (s.y > hi) s.y = hi }
  const q0 = Math.floor((x - R) / CELL), q1 = Math.floor((x + R) / CELL);
  // ---- portals, pads, orbs
  for (let q = q0; q <= q1; q++) for (const p of W.c[q] || []) {
    const t = p.t; if (t === 'solid' || t === 'haz' || t === 'saw' || t === 'slope') continue;
    if (Math.abs(p.x - x) >= p.w + R || Math.abs(p.y - s.y) >= p.h + R) continue;
    if (t === 'mode') { if (main && s.mode !== p.k) { setMode(s, p.k, p.y); s.ev = 5; if (s.dual) { setMode(s.dual, p.k, p.y) } } }
    else if (t === 'speed') { if (main) { if (s.sp !== p.k) s.ev = 6; s.sp = p.k } }
    else if (t === 'grav') { if (main && s.g !== p.k) { s.g = p.k; s.v *= .5; s.gr = 0; s.ev = 7; if (s.dual && s.dual.g === p.k) { s.dual.g = -p.k; s.dual.v *= .5 } } } // two players of the same mode always keep opposite gravity
    else if (t === 'size') { if (main && s.mini !== p.k) { s.mini = p.k; if (s.dual) s.dual.mini = p.k; s.ev = 8 } }
    else if (t === 'dual') { if (main) { if (p.k && !s.dual) { s.dual = Object.assign({}, s, { dual: null, g: -s.g, v: -s.v }); s.ev = 9 } else if (!p.k && s.dual) { s.dual = null; s.ev = 9 } } }
    else if (s.mode !== 'wave') {
      if (t === 'pad') { if (s.pd !== p.id) { s.pd = p.id; s.gr = 0; s.rob = 9; s.ev = 3; const f = FREE[s.mode] ? 1 : .6; if (p.k === 'blue') { s.g = -s.g; s.v = -s.g * 12.8 * f } else s.v = s.g * ({ yellow: 16, pink: 10.4, red: 20 })[p.k] * f * (mi ? .8 : 1) } }
      else if (t === 'orb' && s.buf && !usedOrb(s, p.id)) {
        use(s, p.id); s.buf = 0; s.gr = 0; s.rob = 9; s.ev = 4; const f = (s.mode === 'ball' || s.mode === 'spider' ? .7 : s.mode === 'ship' ? .8 : s.mode === 'robot' ? .9 : 1) * (mi ? .8 : 1);
        if (p.k === 'yellow') s.v = s.g * J * f; else if (p.k === 'pink') s.v = s.g * J * .72 * f; else if (p.k === 'red') s.v = s.g * J * 1.38 * f;
        else if (p.k === 'green') { s.g = -s.g; s.v = s.g * J * f } else { if (p.k === 'gdash') s.g = -s.g; s.v = 0; s.dash = 1 }
      }
    }
  }
  R = half(s); const md = s.mode, wv = md === 'wave', e = wv ? (s.mini ? 1.5 : 2.5) : (s.mini ? 2.7 : 4.5), both = !FREE[md];
  // ---- solids
  s.gr = 0;
  if (!wv) { // ground and ceiling of the play field
    if (s.y - R <= s.fl) { s.y = s.fl + R; if (s.v < 0) s.v = 0; if (s.g > 0) s.gr = 1 }
    if (s.y + R >= s.ce) { s.y = s.ce - R; if (s.v > 0) s.v = 0; if (s.g < 0) s.gr = 1 }
  }
  for (let q = q0; q <= q1; q++) for (const p of W.c[q] || []) {
    if (p.t === 'solid') {
      const dx = Math.abs(p.x - x), dy = Math.abs(p.y - s.y);
      if (!wv) {
        if (dx >= p.w + R || dy > p.h + R) continue;
        const top = p.y + p.h, bot = p.y - p.h, tol = mi ? 7 : 10;
        if (s.v <= .01 && s.y - R >= top - tol && (s.g > 0 || both)) { s.y = top + R; s.v = 0; if (s.g > 0) s.gr = 1; continue }
        if (s.v >= -.01 && s.y + R <= bot + tol && (s.g < 0 || both)) { s.y = bot - R; s.v = 0; if (s.g < 0) s.gr = 1; continue }
      }
      if (dx < p.w + e && dy < p.h + e) return die(s, 'block');
    } else if (p.t === 'slope') {
      const px = (x - p.x) * p.sx + e, py = (s.y - p.y) * p.sy + e; // furthest corner of the small box towards the solid corner
      if (px > -p.w && py > -p.h && px - 2 * e < p.w && py - 2 * e < p.h && Math.min(px, p.w) / p.w + Math.min(py, p.h) / p.h > 0) return die(s, 'slope');
    }
  }
  // ---- hazards
  for (let q = q0; q <= q1; q++) for (const p of W.c[q] || []) {
    if (p.t === 'haz') { if (Math.abs(p.x - x) < p.w + R && Math.abs(p.y - s.y) < p.h + R) return die(s, 'spike') }
    else if (p.t === 'saw') { const dx = Math.max(0, Math.abs(p.x - x) - R), dy = Math.max(0, Math.abs(p.y - s.y) - R); if (dx * dx + dy * dy < p.r * p.r) return die(s, 'saw') }
  }
  if (FREE[md] && s.y > 3000) return die(s, 'out');
  return true;
}
function step(W, s, hold, edge) {
  s.k++; const had = s.dual;
  if (!tick(W, s, hold, edge, true)) return false;
  if (had && s.dual) { const d = s.dual; d.x = s.x; d.sp = s.sp; d.k = s.k; if (!tick(W, d, hold, edge, false)) { s.dead = 1; s.why = 'dual ' + d.why; return false } }
  return true;
}
// toggles: ascending ticks, input flips at each one
function replay(W, s, toggles, toTick, cb) { let q = 0, h = 0; while (q < toggles.length && toggles[q] <= s.k) { h ^= 1; q++ } while (s.k < toTick) { let e = 0; while (q < toggles.length && toggles[q] <= s.k) { h ^= 1; e = h; q++ } if (!step(W, s, h, e)) return false; if (cb && cb(s, h) === false) break } return true }
return { TPS, DT, SPEED, GJ, T, FLY, World, init, clone, step, replay, half, bounds, setMode, surfaces, CELL };
});
