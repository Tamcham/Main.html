// What the camera sees: the same camera for the page and for the pictures, and the player icon made of the deco shapes.
(function () {
'use strict';
const W0 = 320, hexa = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
const mem = () => ({ y: null });
function camera(s, m, ar) { // player left of the middle, fixed height in the flying modes, soft follow for cube and robot. y = lower edge
  const free = s.mode === 'cube' || s.mode === 'robot', w = W0 * ar; let ty; if (free) { ty = m.y === null ? -70 : m.y; if (s.y > ty + 215) ty = s.y - 215; if (s.y < ty + 105) ty = Math.max(-70, s.y - 105) } else ty = (s.fl + s.ce) / 2 - 160; m.y = m.y === null ? ty : m.y + (ty - m.y) * (free ? .16 : .09) / (m.sub || 1); m.x = s.x - Math.min(w * .37, w / 2 - 40); m.w = w; return m;
}
const BONE = hexa('#f6ecdc'), RED = hexa('#e8122a'), DARK = hexa('#0a0203');
function icon(s, rot, a, b, trans) { // list of [shape, x, y, half w, half h, angle, colour, alpha, additive]
  const m = s.mode, z = s.mini ? .6 : 1, sym = m === 'cube' || m === 'ball' || m === 'wave' || m === 'swing', gy = sym ? 1 : s.g, R = sym ? rot : rot * s.g, C = Math.cos(R), S = Math.sin(R), out = [], al = trans || 1;
  const put = (sh, x, y, w, h, r, c) => { let X = (x * C - y * S) * z, Y = (x * S + y * C) * z * gy, an = R + r; if (gy < 0) { an = -an; if (sh === 1) { an += Math.PI / 2; [w, h] = [h, w] } } out.push([sh, s.x + X, s.y + Y, w * z, h * z, an, c, al, 0]) };
  const box = (x, y, w, h, c, r = 0) => put(0, x, y, w / 2, h / 2, r, c), disc = (x, y, r, c, q) => put(2, x, y, r, q || r, 0, c), tri = (P, c) => { let [Q, A, B] = P, u = [A[0] - Q[0], A[1] - Q[1]], v = [B[0] - Q[0], B[1] - Q[1]]; if (u[0] * v[1] - u[1] * v[0] > 0) { [A, B] = [B, A]; [u, v] = [v, u] } put(1, (A[0] + B[0]) / 2, (A[1] + B[1]) / 2, Math.hypot(...u) / 2, Math.hypot(...v) / 2, Math.atan2(u[1], u[0]) - Math.PI, c) };
  const head = (k, dx, dy) => { const e = (x, y) => [dx + x * k, dy + y * k]; box(dx, dy, 30 * k, 30 * k, DARK); box(dx, dy, 26 * k, 26 * k, a); for (const q of [-1, 1]) { tri([e(q * 10, 6), e(q * 10, -3), e(q * 2, -3)].map((v, i, A) => A[[1, 0, 2][i]]), DARK); box(...e(q * 5, 0), 5 * k, 4 * k, b) } box(...e(0, -8), 18 * k, 5 * k, DARK); for (let i = -2; i <= 2; i++) box(...e(i * 3.6, -8), 2.2 * k, 5 * k, a) };
  if (m === 'cube') head(1, 0, 0);
  else if (m === 'wave') { tri([[-9, 0], [-9, 11], [15, 0]], DARK); tri([[-9, 0], [-9, -11], [15, 0]], DARK); tri([[-7, 0], [-7, 7.6], [11, 0]], a); tri([[-7, 0], [-7, -7.6], [11, 0]], a); disc(-2, 0, 2.8, b) }
  else if (m === 'ship') { head(.55, 0, 7); tri([[-4, 2], [-4, -13], [22, 2]], DARK); box(-12, -5, 18, 15, DARK); tri([[-4, 0], [-4, -10.5], [18, 0]], a); box(-11, -5, 15, 11, a); box(-19, -4, 6, 7, b); box(-3, -4, 12, 3, b) }
  else if (m === 'ufo') { head(.5, 0, 6); disc(0, -5, 22, DARK, 9); disc(0, -5, 19.5, a, 6.6); disc(0, -9, 10, b, 4) }
  else if (m === 'ball') { disc(0, 0, 16, DARK); disc(0, 0, 14, a); disc(0, 0, 9.5, DARK); disc(0, 0, 7.6, b); for (let i = 0; i < 4; i++) box(0, 0, 28, 2.4, DARK, i * Math.PI / 4); disc(0, 0, 3, a) }
  else if (m === 'robot') { head(.66, 0, 6); for (const x of [-7, 5]) { box(x, -9, 7, 13, DARK); box(x, -9, 4.6, 11, b); box(x + 2, -14, 9, 3, a) } }
  else if (m === 'spider') { head(.6, 0, 3); for (const q of [-1, 1]) { box(q * 11, 1, 10, 3, b, q * .5); box(q * 15.5, -6, 3, 15, a, q * .16); box(q * 7, -9, 3, 12, b, -q * .3) } }
  else { head(.52, 0, 0); for (const y of [-1, 1]) { box(-1, y * 11, 24, 6, DARK); box(-1, y * 11, 21, 3.4, a); tri([[-13, y * 8], [-13, y * 15], [-19, y * 8]], b) } }
  return out;
}
function trail(T, s, mini) { // wave line solid with a glow, everything else a soft streak
  const out = [], seg = (x1, y1, x2, y2, w, c, a, add) => { const l = Math.hypot(x2 - x1, y2 - y1); if (l > .05) out.push([0, (x1 + x2) / 2, (y1 + y2) / 2, l / 2 + w * .35, w / 2, Math.atan2(y2 - y1, x2 - x1), c, a, add]) };
  for (const id of [1, 3]) { const P = []; for (let i = 0; i < T.length; i++) { const p = T[i]; if (p[id] === null || p[id] === undefined) { P.length = 0; continue } const n = P.length, w = p[2]; if (n && P[n - 1][2] !== w) P.length = 0; const m = P.length; if (m > 1 && w && Math.abs(Math.atan2(p[id] - P[m - 1][1], p[0] - P[m - 1][0]) - Math.atan2(P[m - 1][1] - P[m - 2][1], P[m - 1][0] - P[m - 2][0])) < .01) P[m - 1] = [p[0], p[id], w]; else P.push([p[0], p[id], w]) } if (!P.length) continue; const y = id === 1 ? s.y : s.dual ? s.dual.y : null; if (y !== null && y !== undefined) P.push([s.x, y, P[0][2]]); const c = id === 1 ? BONE : RED, w = mini ? 3 : 4.6; for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i]; if (P[0][2]) { seg(a[0], a[1], b[0], b[1], w * 2.6, RED, .5, 1); } else { const u = i / P.length; if (u > .6) seg(a[0], a[1], b[0], b[1], 9 * (u - .6), BONE, .35 * u, 1) } } if (P[0][2]) for (const [v, q] of [[w + 2.6, DARK], [w, c]]) for (let i = 1; i < P.length; i++) seg(P[i - 1][0], P[i - 1][1], P[i][0], P[i][1], v, q, 1, 0) }
  return out;
}
// draws one picture. o = { trail, rot, calm, ghost, dead, parts, shake }
function scene(g, k, s, m, ar, o) {
  const S = g.S, cam = S.cam(k), post = o.calm ? null : S.post(k); if (o.calm) { cam.z = 1; cam.r = 0; cam.sx = cam.sy = 0 } if (o.shake) { cam.sx += o.shake[0]; cam.sy += o.shake[1] } const cx = m.x + m.w / 2 + cam.x, cy = m.y + 160 + cam.y; const prims = o.trail ? trail(o.trail, s, s.mini) : []; if (!o.dead) { prims.push([4, s.x, s.y, 46, 46, 0, RED, .45, 1]); if (s.dual) prims.push(...icon(Object.assign({}, s, s.dual), -(o.rot || 0), RED, BONE, o.ghost)); prims.push(...icon(s, o.rot || 0, BONE, RED, o.ghost)) } if (o.parts) prims.push(...o.parts);
  const c = Math.cos(cam.r * Math.PI / 180) * cam.z, q = Math.sin(cam.r * Math.PI / 180) * cam.z, dx = s.x - cx, dy = s.y - cy, v = { x: cx, y: cy, w: m.w, cam, post, prims, pc: [.5 + (dx * c - dy * q) / m.w, .5 + (dx * q + dy * c) / 320] }; g.draw(k, s.y, v); return v;
}
window.VIEW = { mem, camera, icon, trail, scene, BONE, RED };
})();
