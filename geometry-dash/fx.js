// Deco state at a tick: colour channels, groups, camera and screen effects as pure functions of the tick (and the player's height),
// so every start position looks the same. The numbers are the ones written into the Geometry Dash triggers.
(function (root, make) { if (typeof module !== 'undefined' && module.exports) module.exports = make(); else root.FX = make(); })(typeof self !== 'undefined' ? self : this, function () {
'use strict';
const pw = (t, r) => Math.pow(t, r), B1 = t => t < 1 / 2.75 ? 7.5625 * t * t : t < 2 / 2.75 ? 7.5625 * (t -= 1.5 / 2.75) * t + .75 : t < 2.5 / 2.75 ? 7.5625 * (t -= 2.25 / 2.75) * t + .9375 : 7.5625 * (t -= 2.625 / 2.75) * t + .984375;
const EASE = { // Geometry Dash easing numbers
  0: t => t, 1: t => t < .5 ? pw(2 * t, 2) / 2 : 1 - pw(2 - 2 * t, 2) / 2, 2: t => pw(t, 2), 3: t => 1 - pw(1 - t, 2),
  6: t => t <= 0 ? 0 : t >= 1 ? 1 : pw(2, -10 * t) * Math.sin((t - .075) * 2 * Math.PI / .3) + 1, 9: B1,
  10: t => t <= 0 ? 0 : t >= 1 ? 1 : t < .5 ? pw(2, 20 * t - 10) / 2 : 1 - pw(2, 10 - 20 * t) / 2, 11: t => t <= 0 ? 0 : pw(2, 10 * (t - 1)), 12: t => t >= 1 ? 1 : 1 - pw(2, -10 * t),
  13: t => .5 - Math.cos(Math.PI * t) / 2, 14: t => 1 - Math.cos(t * Math.PI / 2), 15: t => Math.sin(t * Math.PI / 2),
  17: t => t * t * (2.70158 * t - 1.70158), 18: t => 1 + (t - 1) * (t - 1) * (2.70158 * (t - 1) + 1.70158) };
const M = 0, R = 1, S = 2, A = 3, LX = 4, LY = 5; // group events: move, rotate (degrees, clockwise), scale by, alpha, lock to player x, lock to player y
// D = deco.json, px = x of the player at every tick (the same for everyone, speed portals cannot be missed)
class State {
  constructor(D, px) { this.D = D; this.px = px; this.memo = D.gr.map(() => ({ k: -1, x: 0, y: 0, c: 1, s: 0, z: 1, a: 1 })); this.col = new Float32Array(D.ch.length * 4); this.y = 150 }
  prog(k, k0, d, e) { return k >= k0 + d ? 1 : k <= k0 ? 0 : EASE[e](Math.min(1, (k - k0) / d)) }
  group(i, k) {
    const m = this.memo[i]; if (m.k === k) return m; const [, , a0, ev] = this.D.gr[i]; let x = 0, y = 0, r = 0, z = 1, a = a0;
    for (const e of ev) { if (e[1] > k) break; const t = e[0]; if (t === LX) { x += e[3] * (this.px[Math.min(k, e[1] + e[2])] - this.px[e[1]]); continue } if (t === LY) { if (k <= e[1] + e[2]) y += e[3] * (this.y - 150); continue } const p = this.prog(k, e[1], e[2], e[5]); if (t === M) { x += e[3] * p; y += e[4] * p } else if (t === R) r += e[3] * p; else if (t === S) z *= 1 + (e[3] - 1) * p; else a += (e[3] - a) * p }
    r *= -Math.PI / 180; m.k = k; m.x = x; m.y = y; m.c = Math.cos(r) * z; m.s = Math.sin(r) * z; m.z = z; m.a = a; return m;
  }
  colors(k) { // colour triggers first, pulses on top
    const o = this.col, C = this.D.ch; for (let i = 0; i < C.length; i++) {
      const c = C[i]; let r = c[0], g = c[1], b = c[2], a = c[3]; for (const e of c[5]) { if (e[0] > k) break; const p = e[1] ? Math.min(1, (k - e[0]) / e[1]) : 1; r += (e[2] - r) * p; g += (e[3] - g) * p; b += (e[4] - b) * p; a += (e[5] - a) * p }
      const P = c[6]; if (P.length && !this.calm) { let l = 0, h = P.length; while (l < h) { const m = l + h >> 1; P[m][0] <= k ? l = m + 1 : h = m } for (let q = Math.max(0, l - 2); q < l; q++) { const e = P[q], t = k - e[0]; if (t > e[1] + e[2] + e[3]) continue; const w = t < e[1] ? t / e[1] : t <= e[1] + e[2] ? 1 : 1 - (t - e[1] - e[2]) / e[3]; r += (e[4] - r) * w; g += (e[5] - g) * w; b += (e[6] - b) * w } }
      o[i * 4] = r / 255; o[i * 4 + 1] = g / 255; o[i * 4 + 2] = b / 255; o[i * 4 + 3] = a;
    } if (this.calm) o[3] = 0; return o; // channel 0 is the white flash
  }
  value(list, k, v) { for (const e of list) { if (e[0] > k) break; v += (e[2] - v) * this.prog(k, e[0], e[1], e[3]) } return v }
  cam(k) { const c = this.D.cam, o = { z: this.value(c.zoom, k, 1), r: this.value(c.rot, k, 0), x: this.value(c.x, k, 0), y: this.value(c.y, k, 0), sx: 0, sy: 0 }; for (const e of c.shake) if (k >= e[0] && k < e[0] + e[1]) { const q = Math.floor(k / 4); o.sx += e[2] * (((Math.sin(q * 127.1) * 43758.5) % 1)); o.sy += e[2] * (((Math.sin(q * 311.7) * 24634.6) % 1)) } return o }
  post(k) { const o = {}; for (const n in this.D.post) o[n] = this.value(this.D.post[n], k, 0); o.shock = null; for (const e of this.D.shock) if (k >= e[0] && k < e[0] + e[1]) o.shock = [(k - e[0]) / 240, e[2], 1 - (k - e[0]) / e[1]]; return o }
}
return { State, EASE, M, R, S, A, LX, LY };
});
