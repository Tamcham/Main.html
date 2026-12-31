// Draws the object list. Used by the simulator page and by the screenshot tool.
(function (root, make) { if (typeof module !== 'undefined' && module.exports) module.exports = make(require('./gdcore.js')); else root.GFX = make(root.GD); })(typeof self !== 'undefined' ? self : this, function (GD) {
'use strict';
const T = GD.T, TAU = Math.PI * 2;
const PORT = { cube: '#4dff6a', ship: '#ff5fd2', ball: '#ff5a3c', ufo: '#ffc93c', wave: '#38d6ff', robot: '#e8edf5', spider: '#a56bff', swing: '#ffe95c' };
const ORB = { yellow: '#ffe23c', pink: '#ff6be0', red: '#ff4632', green: '#4dff6a', dash: '#4dff6a', gdash: '#ff6be0', blue: '#4bc3ff' };
const SPD = { '0.5': ['#ffb03c', 1, -1], '1': ['#4bb8ff', 1, 1], '2': ['#5dff6e', 2, 1], '3': ['#ff6be0', 3, 1], '4': ['#ff4b4b', 4, 1] };
function prep(objs) { // buckets + open edges of the solids, so walls read as one shape
  const occ = new Map(), key = (x, y) => Math.round(x * 2) + '_' + Math.round(y * 2);
  for (const o of objs) if (o.i === 1) occ.set(key(o.x, o.y), 1); else if (o.i === 1338) occ.set(key(o.x, o.y), o); else if (o.i === 1339) { const w = tpts(o, T[o.i]); const st = { st: 1, sx: Math.sign(w[4] - o.x), sy: Math.sign(w[5] - o.y) }; occ.set(key(o.x, o.y - 15), Object.assign({ hi: 0 }, st)); occ.set(key(o.x, o.y + 15), Object.assign({ hi: 1 }, st)) }
  const cells = [];
  const full = (x, y, side) => { const q = occ.get(key(x, y)); if (!q) return false; if (q === 1) return true; if (q.st) return side === 'l' ? q.sx < 0 : side === 'r' ? q.sx > 0 : side === 'b' ? q.sy < 0 || q.hi === 1 : q.sy > 0 || q.hi === 0; const sx = q.fx ? -1 : 1, sy = q.fy ? 1 : -1; return side === 'l' ? sx < 0 : side === 'r' ? sx > 0 : side === 'b' ? sy < 0 : sy > 0 };
  for (const o of objs) {
    const d = T[o.i]; const e = { o, d };
    if (o.i === 1) e.ed = [!full(o.x - 30, o.y, 'r'), !full(o.x + 30, o.y, 'l'), !full(o.x, o.y - 30, 't'), !full(o.x, o.y + 30, 'b')];
    const q = Math.floor(o.x / 300); (cells[q] || (cells[q] = [])).push(e);
  }
  return cells;
}
function draw(c, cells, x0, x1, pal, t, opt) {
  opt = opt || {}; const hb = opt.hitbox, list = [];
  for (let q = Math.floor(x0 / 300) - 1; q <= Math.floor(x1 / 300) + 1; q++) for (const e of cells[q] || []) if (e.o.x > x0 - 60 && e.o.x < x1 + 60) list.push(e);
  if (opt.only) { c.lineWidth = .8; for (const { o, d } of list) box(c, o, d); return }
  // fills first
  c.fillStyle = pal.fill; c.beginPath();
  for (const { o, d } of list) if (d && d.t === 'solid') c.rect(o.x - 15.2, o.y - 15.2, 30.4, 30.4); else if (d && d.t === 'slope') tri(c, o, d);
  c.fill();
  c.strokeStyle = pal.line; c.lineWidth = 2; c.lineCap = 'round'; c.beginPath();
  for (const { o, d, ed } of list) {
    if (d.t === 'solid') { const a = o.x - 15, b = o.x + 15, l = o.y - 15, h = o.y + 15; if (ed[0]) { c.moveTo(a, l); c.lineTo(a, h) } if (ed[1]) { c.moveTo(b, l); c.lineTo(b, h) } if (ed[2]) { c.moveTo(a, l); c.lineTo(b, l) } if (ed[3]) { c.moveTo(a, h); c.lineTo(b, h) } }
    else if (d.t === 'slope') { const p = tpts(o, d); c.moveTo(p[0], p[1]); c.lineTo(p[2], p[3]) }
  }
  c.stroke();
  for (const { o, d } of list) {
    if (d.t === 'haz') spike(c, o, pal); else if (d.t === 'saw') saw(c, o, d, pal, t);
    else if (d.t === 'orb') orb(c, o, d, t); else if (d.t === 'pad') pad(c, o, d);
    else if (d.t === 'speed') speed(c, o, d); else if (d.t === 'mode' || d.t === 'grav' || d.t === 'size' || d.t === 'dual') portal(c, o, d);
  }
  if (hb) { c.lineWidth = .8; for (const { o, d } of list) box(c, o, d) }
}
function tpts(o, d) { // hypotenuse ends + solid corner
  const sc = o.s || 1, a = -(o.r || 0) * Math.PI / 180, C = Math.cos(a), S = Math.sin(a), f = (x, y) => { x *= sc * d.w / 2 * (o.fx ? -1 : 1); y *= sc * d.h / 2 * (o.fy ? -1 : 1); return [o.x + x * C - y * S, o.y + x * S + y * C] };
  return [...f(-1, -1), ...f(1, 1), ...f(1, -1)];
}
function tri(c, o, d) { const p = tpts(o, d); c.moveTo(p[0], p[1]); c.lineTo(p[2], p[3]); c.lineTo(p[4], p[5]); c.closePath() }
function spike(c, o, pal) {
  c.save(); c.translate(o.x, o.y); c.rotate(-(o.r || 0) * Math.PI / 180); if (o.fy) c.scale(1, -1);
  const h = o.i === 8 ? [15, -15, 15] : o.i === 39 ? [14, -6, 7] : o.i === 1722 ? [14, -4, 6] : [9, -2.2, 5];
  c.beginPath(); c.moveTo(-h[0], h[1]); c.lineTo(0, h[2]); c.lineTo(h[0], h[1]); c.closePath(); c.fillStyle = pal.spike; c.fill(); c.strokeStyle = pal.sline; c.lineWidth = 2; c.lineJoin = 'round'; c.stroke(); c.restore();
}
function saw(c, o, d, pal, t) {
  const r = d.r * (o.s || 1) * 1.12, n = r > 30 ? 14 : r > 18 ? 11 : 8; c.save(); c.translate(o.x, o.y); c.rotate(-t * 3.2 * ((o.x / 30 | 0) % 2 ? 1 : -1)); c.beginPath();
  for (let q = 0; q < n; q++) { const a = q / n * TAU, b = (q + .55) / n * TAU; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); c.lineTo(Math.cos(b) * r * .82, Math.sin(b) * r * .82) }
  c.closePath(); c.fillStyle = pal.spike; c.fill(); c.strokeStyle = pal.sline; c.lineWidth = 2; c.stroke(); c.beginPath(); c.arc(0, 0, r * .3, 0, TAU); c.stroke(); c.restore();
}
function orb(c, o, d, t) {
  const col = ORB[d.k], p = 1 + .07 * Math.sin(t * 7 + o.x); c.save(); c.translate(o.x, o.y); c.strokeStyle = col; c.globalAlpha = .5; c.lineWidth = 2; c.beginPath(); c.arc(0, 0, 17 * p, 0, TAU); c.stroke(); c.globalAlpha = 1;
  c.fillStyle = col; c.beginPath(); c.arc(0, 0, 10.5, 0, TAU); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 2.4; c.stroke();
  if (d.k === 'dash' || d.k === 'gdash') { c.fillStyle = '#fff'; c.beginPath(); c.moveTo(-4, -5); c.lineTo(6, 0); c.lineTo(-4, 5); c.closePath(); c.fill() }
  if (d.k === 'green') { c.strokeStyle = '#0a3312'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, -5); c.lineTo(0, 5); c.moveTo(-3, 2); c.lineTo(0, 5); c.lineTo(3, 2); c.stroke() } c.restore();
}
function pad(c, o, d) { c.save(); c.translate(o.x, o.y); if (o.fy) c.scale(1, -1); c.fillStyle = ORB[d.k]; c.strokeStyle = '#fff'; c.lineWidth = 1.5; c.beginPath(); c.ellipse(0, -2, 14, 6, 0, 0, Math.PI); c.closePath(); c.fill(); c.stroke(); c.restore() }
function portal(c, o, d) {
  const col = d.t === 'mode' ? PORT[d.k] : d.t === 'grav' ? (d.k > 0 ? '#4bb8ff' : '#ffe23c') : d.t === 'size' ? (d.k ? '#ff6be0' : '#5dff6e') : (d.k ? '#ffb03c' : '#4bb8ff');
  const h = d.h / 2, w = d.w / 2; c.save(); c.translate(o.x, o.y); c.rotate(-(o.r || 0) * Math.PI / 180);
  c.globalAlpha = .22; c.fillStyle = col; c.beginPath(); c.ellipse(2, 0, w * .72, h * .95, 0, 0, TAU); c.fill(); c.globalAlpha = 1; c.strokeStyle = col; c.lineWidth = 5; c.beginPath(); c.ellipse(2, 0, w * .72, h * .95, 0, 0, TAU); c.stroke(); c.strokeStyle = '#fff'; c.lineWidth = 1.5; c.beginPath(); c.ellipse(2, 0, w * .72, h * .95, 0, -1.2, 1.2); c.stroke(); c.restore();
}
function speed(c, o, d) { const [col, n] = SPD[d.k]; c.save(); c.translate(o.x, o.y); c.lineJoin = 'round'; if (d.k === '0.5') c.scale(-1, 1); for (let q = 0; q < n; q++) { const x = (q - (n - 1) / 2) * 13; c.beginPath(); c.moveTo(x - 9, -22); c.lineTo(x + 3, -22); c.lineTo(x + 13, 0); c.lineTo(x + 3, 22); c.lineTo(x - 9, 22); c.lineTo(x + 1, 0); c.closePath(); c.fillStyle = col; c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 1.4; c.stroke() } c.restore() }
function box(c, o, d) {
  if (d.t === 'solid') { c.strokeStyle = '#3c7bff'; c.strokeRect(o.x - 15, o.y - 15, 30, 30) } else if (d.t === 'slope') { c.strokeStyle = '#3c7bff'; c.beginPath(); tri(c, o, d); c.stroke() }
  else if (d.t === 'saw') { c.strokeStyle = '#ff2020'; c.beginPath(); c.arc(o.x, o.y, d.r * (o.s || 1), 0, TAU); c.stroke() }
  else { const v = Math.abs(Math.sin((o.r || 0) * Math.PI / 180)) > .7, w = v ? d.h : d.w, h = v ? d.w : d.h; c.strokeStyle = d.t === 'haz' ? '#ff2020' : '#36ff4a'; c.strokeRect(o.x - w / 2, o.y - h / 2, w, h) }
}
// ---------------------------------------------------------------- player icons
function player(c, s, rot, a, b) {
  const m = s.mode, z = s.mini ? .6 : 1; c.save(); c.translate(s.x, s.y); c.scale(z, z * (m === 'cube' || m === 'ball' || m === 'wave' || m === 'swing' ? 1 : s.g)); c.rotate(m === 'cube' || m === 'ball' || m === 'wave' || m === 'swing' ? rot : rot * s.g);
  c.lineJoin = 'round'; c.lineWidth = 2.2; c.strokeStyle = '#05060a';
  const cube = (k, dy) => { c.save(); c.translate(0, dy); c.scale(k, k); c.fillStyle = a; c.beginPath(); c.rect(-15, -15, 30, 30); c.fill(); c.stroke(); c.fillStyle = b; c.fillRect(-9, 1, 6, 8); c.fillRect(3, 1, 6, 8); c.fillRect(-9, -9, 18, 5); c.strokeRect(-9, 1, 6, 8); c.strokeRect(3, 1, 6, 8); c.strokeRect(-9, -9, 18, 5); c.restore() };
  if (m === 'cube') cube(1, 0);
  else if (m === 'ship') { cube(.55, 7); c.fillStyle = a; c.beginPath(); c.moveTo(-20, 5); c.lineTo(-13, -11); c.lineTo(10, -11); c.lineTo(21, -2); c.lineTo(12, 1); c.lineTo(-10, 1); c.closePath(); c.fill(); c.stroke(); c.fillStyle = b; c.fillRect(-22, -8, 7, 7); c.strokeRect(-22, -8, 7, 7) }
  else if (m === 'ufo') { cube(.5, 6); c.fillStyle = a; c.beginPath(); c.ellipse(0, -4, 21, 8, 0, 0, TAU); c.fill(); c.stroke(); c.fillStyle = b; c.beginPath(); c.ellipse(0, -9, 9, 4, 0, 0, TAU); c.fill(); c.stroke() }
  else if (m === 'ball') { c.fillStyle = a; c.beginPath(); c.arc(0, 0, 15, 0, TAU); c.fill(); c.stroke(); c.fillStyle = b; c.beginPath(); c.arc(0, 0, 8, 0, TAU); c.fill(); c.stroke(); c.beginPath(); c.moveTo(-15, 0); c.lineTo(15, 0); c.moveTo(0, -15); c.lineTo(0, 15); c.stroke() }
  else if (m === 'wave') { c.fillStyle = a; c.beginPath(); c.moveTo(12, 0); c.lineTo(-10, 9); c.lineTo(-5, 0); c.lineTo(-10, -9); c.closePath(); c.fill(); c.stroke() }
  else if (m === 'robot') { cube(.62, 6); c.fillStyle = b; for (const x of [-8, 4]) { c.fillRect(x, -15, 6, 12); c.strokeRect(x, -15, 6, 12) } }
  else if (m === 'spider') { cube(.6, 3); c.strokeStyle = b; c.lineWidth = 3; c.beginPath(); for (const x of [-1, 1]) { c.moveTo(x * 6, -3); c.lineTo(x * 15, 2); c.lineTo(x * 17, -14); c.moveTo(x * 4, -5); c.lineTo(x * 8, -14) } c.stroke() }
  else if (m === 'swing') { cube(.5, 0); c.fillStyle = a; for (const y of [-1, 1]) { c.beginPath(); c.moveTo(-14, y * 8); c.lineTo(12, y * 8); c.lineTo(4, y * 15); c.lineTo(-12, y * 15); c.closePath(); c.fill(); c.stroke() } }
  c.restore();
}
return { prep, draw, player, PORT, ORB };
});
