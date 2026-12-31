// The playable simulator: fixed 240 Hz physics from gdcore.js, inputs are applied at the tick in which they really happened.
{
const $ = id => document.getElementById(id), stage = $('stage'), cv = $('game'), c = cv.getContext('2d'), KEY = 'gristle-4', calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const MODE = { cube: 'Cube', ship: 'Ship', ball: 'Ball', ufo: 'UFO', wave: 'Wave', robot: 'Robot', spider: 'Spider', swing: 'Swing' }, CHOKE = ['DROP 1 Wave', 'DROP 2 Wave', 'Dual Wave', 'Flip Wave', 'Final Wave'];
const PAL = { intro: ['#2b0f14', '#140709'], drop: ['#8d0b17', '#3a050a'], calm: ['#2a2628', '#121011'], build: ['#54101a', '#22070b'], bone: ['#a01522', '#250306'] };
const palOf = n => /DROP|Drop|Flip/.test(n) ? 'drop' : /Hooks|Ribs|^Breath|Pendulum/.test(n) ? 'calm' : /Last Breath/.test(n) ? 'build' : /Dual|Final|Last|Mini Wave|End/.test(n) ? 'bone' : 'intro';
const DECO = ['voll', 'ruhig', 'aus'], cg = $('gl'), view = VIEW.mem(); let R = null, scale = 1, slow = 0, dk = 0, L, W, cells, snaps = [], path = [], save = { att: 0, best: 0, pbest: 0, prac: 0, d: {}, part: {}, shift: 0, vol: .8, on: true, deco: calm ? 1 : 0 };
try { for (const old of ['gristle-1', 'gristle-2', 'gristle-3']) { const o = JSON.parse(localStorage.getItem(old) || '{}'); for (const k of ['shift', 'vol', 'on', 'deco']) if (o[k] !== undefined) save[k] = o[k] } save = Object.assign(save, JSON.parse(localStorage.getItem(KEY) || '{}')) } catch (e) {} // settings outlive a new layout, records do not
const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)) } catch (e) {} };
// ---------------------------------------------------------------- game state
let G = null, sec = 0, speed = 1, opt = { hit: false, line: false, noclip: false }, down = 0, last = 0, ev = [], bg = [43, 15, 20, 20, 7, 9];
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), secAt = k => { let i = 0; while (i + 1 < L.secs.length && L.secs[i + 1].k0 <= k) i++; return i };
const pct = k => snaps[Math.min(L.end, k)][0].x / snaps[L.end][0].x * 100, kOf = p => { let k = 0; while (k < L.end && pct(k) < p) k++; return k }; // percent = distance, like in the game
function boot(level, deco) {
  L = level; W = new GD.World(L.objs); cells = GFX.prep(L.objs); const s = GD.init(); let q = 0, h = 0; snaps[0] = [GD.clone(s), 0];
  while (s.k < L.end) { let e = 0; while (q < L.toggles.length && L.toggles[q] <= s.k) { h ^= 1; e = h; q++ } GD.step(W, s, h, e); if (s.k % 2 === 0) path.push([s.x, s.y, h, s.mode, s.dual ? s.dual.y : null]); snaps[s.k] = [GD.clone(s), h] }
  L.secs.forEach((z, i) => { let k = z.k0; if (i) while (k < L.end && (snaps[k][0].mode !== z.tag || snaps[k][1])) k++; z.start = k }); // right behind the portal, never in the middle of a hold
  for (const id of ['play', 'prac', 'bot']) $(id).disabled = false; parts(); stats(); map(); menu('Gristle', '1:08, Medium bis Hard Demon');
  try { const px = snaps.map(s => s[0].x); for (let i = 0; i < 500; i++) px.push(px[px.length - 1] + 1.298); if (deco) R = new GLR(cg, deco, px) } catch (e) { R = null; console.warn(e) } if (!R) { save.deco = 2; $('deco').disabled = true; $('msg').textContent = 'Dein Browser kann die Deko nicht zeichnen (WebGL2 fehlt), du siehst das Layout.' } decoSet(save.deco);
  const idle = window.requestIdleCallback || (f => setTimeout(f, 300)); SONG.saved().then(f => { if (f) SONG.file(f, false).then(named).catch(() => {}); idle(() => SONG.prep()) });
}
const decoSet = v => { save.deco = v; $('deco').textContent = 'Deko: ' + DECO[v]; $('deco').setAttribute('aria-pressed', v === 0); cg.style.visibility = v === 2 ? 'hidden' : 'visible'; if (R) { R.low = v === 1 ? 1 : 0; R.S.calm = v === 1 } store() };
function begin(kind, from) {
  SONG.unlock(); G = { kind, sec, cps: [], att: 0, vm: null, clicks: 0, dead: 0, hits: 0, trail: [], parts: [], rot: 0, cam: null }; $('menu').hidden = true; $('tl').hidden = false; $('cp').hidden = kind !== 'practice'; stage.scrollIntoView({ block: 'nearest' }); spawn(from);
}
function spawn(from) {
  const g = G; let s, h = 0; const cp = g.kind === 'practice' && g.cps[g.cps.length - 1];
  if (from) { s = GD.clone(from.s); g.k0 = s.k } else if (cp) { s = GD.clone(cp.s); g.cam = cp.cam; g.vm = cp.vm && Object.assign({}, cp.vm) } else { const k = L.secs[g.sec].start; s = GD.clone(snaps[k][0]); g.k0 = k; g.cam = null; g.vm = null }
  g.s = s; g.h = g.kind === 'bot' ? snaps[s.k][1] : down ? 1 : 0; g.dead = 0; g.done = 0; g.hits = 0; g.trail = []; g.parts = []; g.pend = null; g.lastCp = s.k; g.rot = 0; g.att++; ev = [];
  if (g.kind === 'play') { if (g.sec === 0) save.att++; else { const p = save.part[L.secs[g.sec].name] || (save.part[L.secs[g.sec].name] = { n: 0, ok: 0 }); p.n++ } store() } else if (g.kind === 'practice') { save.prac++; store() }
  const wait = s.k > 0 ? 650 : 250; g.t0 = performance.now() + wait; g.kBase = s.k; g.snd = 0; g.fair = 1; SONG.stop(); last = performance.now();
}
function sound() { if (G.kind !== 'x') SONG.play(G.s.k / 240 + L.off, speed) }
function rebase(now) { G.t0 = now; G.kBase = G.s.k }
function advance(now) {
  const g = G; if (speed < 1 || opt.noclip) g.fair = 0; if (now < g.t0) return; if (!g.snd) { g.snd = 1; sound() } if (now - last > 250) { rebase(now); sound() }
  const per = 1000 / 240 / speed, target = g.kBase + Math.floor((now - g.t0) / per);
  while (g.s.k < target && !g.dead && !g.done) {
    const s = g.s; let e = 0;
    if (g.kind === 'bot') { const n = snaps[Math.min(L.end, s.k + 1)][1]; e = n && !g.h ? 1 : 0; g.h = n }
    else if (ev.length && ev[0][0] <= g.t0 + (s.k + 1 - g.kBase) * per) { const v = ev.shift(); if (v[1] && !g.h) { e = 1; g.clicks++ } g.h = v[1] }
    const pre = opt.noclip ? GD.clone(s) : null, was = s.mode;
    if (!GD.step(W, s, g.h, e)) { if (opt.noclip && s.why !== 'out') { const why = s.why, x = s.x; Object.assign(s, pre, { k: pre.k + 1, x, dead: 0 }); if (s.y + s.v * GD.DT > s.fl + 12 && s.y + s.v * GD.DT < Math.min(s.ce, 3000) - 12) s.y += s.v * GD.DT; if (!g.nc || s.k - g.nc > 40) g.hits++; g.nc = s.k } else { die(now); break } }
    if (s.ev) fx(s, was); spin(s, g);
    if (s.k % 3 === 0) { g.trail.push([s.x, s.y, s.mode === 'wave' ? 1 : 0, s.dual ? s.dual.y : null, s.ev === 2 ? 1 : 0]); if (g.trail.length > 150) g.trail.shift() }
    if (g.kind === 'practice') { if (s.k - g.lastCp > 400 && !g.pend) g.pend = { s: GD.clone(s), cam: g.cam && Object.assign({}, g.cam), vm: g.vm && Object.assign({}, g.vm) }; if (g.pend && s.k - g.pend.s.k > 170) { g.cps.push(g.pend); g.lastCp = g.pend.s.k; g.pend = null } }
    if (s.k >= L.end) win();
  }
}
function spin(s, g) { // icon rotation, only for the eye
  const dt = 1 / 240, vx = GD.SPEED[s.sp] / 54, m = s.mode; if (m === 'cube' || m === 'robot') { if (s.gr || s.dash) { const q = Math.PI / 2, t = Math.round(g.rot / q) * q; g.rot += (t - g.rot) * .12 } else g.rot -= s.g * 7.1 * dt } else if (m === 'ball') g.rot -= s.g * (vx * 54 / 15) * dt * .7; else if (m === 'spider') g.rot = 0; else { const a = Math.atan2(s.v, vx) * (m === 'ufo' ? .25 : m === 'swing' ? .5 : 1); g.rot = m === 'wave' ? a : g.rot + (a - g.rot) * .12 }
}
function fx(s) { const g = G, n = s.ev === 5 ? 14 : s.ev === 4 ? 10 : s.ev === 2 ? 8 : 0; for (let i = 0; i < n; i++) g.parts.push({ x: s.x, y: s.y, a: Math.random() * 6.28, v: 60 + Math.random() * 130, t: 0, l: .4, r: 3 }) }
function die(now) {
  const g = G, s = g.s; g.dead = now; SONG.stop(); for (let i = 0; i < 26; i++) g.parts.push({ x: s.x, y: s.dual && /dual/.test(s.why) ? s.dual.y : s.y, a: Math.random() * 6.28, v: 60 + Math.random() * 260, t: 0, l: .6, r: 2 + Math.random() * 4 });
  if (g.kind === 'play' && g.fair) { const p = Math.floor(pct(s.k)), n = L.secs[secAt(s.k)].name; save.d[n] = (save.d[n] || 0) + 1; if (g.sec === 0 && p > save.best) { save.best = p; g.nb = p } else g.nb = 0; store(); stats(); map() }
}
function win() {
  const g = G; g.done = performance.now(); SONG.stop(); if (g.kind === 'play' && g.fair) { if (g.sec === 0) { save.best = 100 } else (save.part[L.secs[g.sec].name] = save.part[L.secs[g.sec].name] || { n: 1, ok: 0 }).ok++; store() } stats(); map();
  const t = g.kind === 'bot' ? 'Bot ist durch' : g.kind === 'practice' ? 'Practice geschafft' : g.sec ? 'Bis zum Ende geschafft' : 'Geschafft!'; const run = g; setTimeout(() => { if (G === run && run.done) { G = null; menu(t, opt.noclip ? run.hits + ' Fehler mit Noclip' : `${run.att} Versuche, ${run.clicks} Klicks`) } }, 900);
}
function menu(t, s) { $('mt').textContent = t; $('ms').textContent = s; $('menu').hidden = false; $('tl').hidden = true; $('cp').hidden = true; $('play').textContent = G && G.pause ? 'Weiter' : sec ? 'Ab ' + L.secs[sec].name : 'Spielen' }
function pause() { if (!G || G.pause || G.done) return; G.pause = 1; SONG.stop(); menu('Pause', L.secs[secAt(G.s.k)].name + ', ' + Math.floor(G.s.k / L.end * 100) + ' %') }
function resume() { const g = G; g.pause = 0; $('menu').hidden = true; $('tl').hidden = false; $('cp').hidden = g.kind !== 'practice'; SONG.unlock(); ev = []; g.h = g.kind === 'bot' ? g.h : down ? 1 : 0; g.t0 = performance.now() + 500; g.kBase = g.s.k; g.snd = 0; last = performance.now() }
// ---------------------------------------------------------------- drawing
let VW = 0, VH = 0, DPR = 1; function size() { const r = stage.getBoundingClientRect(); DPR = Math.min(2, devicePixelRatio || 1); if (r.width * DPR > 1920) DPR = 1920 / r.width; VW = cv.width = Math.max(1, Math.round(r.width * DPR)); VH = cv.height = Math.max(1, Math.round(r.height * DPR)) }
function camera(s, g) { // like the game: player sits left of the middle, fixed height in flying modes, soft follow for cube and robot
  const free = s.mode === 'cube' || s.mode === 'robot', w = 320 * VW / VH; let m = g.cam || (g.cam = { y: null }); let ty; if (free) { ty = m.y === null ? -70 : m.y; if (s.y > ty + 215) ty = s.y - 215; if (s.y < ty + 105) ty = Math.max(-70, s.y - 105) } else ty = (s.fl + s.ce) / 2 - 160; m.y = m.y === null ? ty : m.y + (ty - m.y) * (free ? .16 : .09); return { x: s.x - Math.min(w * .37, w / 2 - 40), y: m.y, w }
}
// decorated picture: the scene comes from the WebGL canvas, lines and boxes for practice go on the canvas above it
function deco(now) {
  const g = G, demo = !g, dt = Math.min(100, now - (deco.l || now)); deco.l = now; if (demo) { if (!calm && document.hasFocus()) dk += dt * .24; const a = sec ? L.secs[sec].start : 0; if (dk < a || dk > Math.min(L.end - 60, a + 2400) && sec || dk >= L.end - 60) dk = a + 1 } const k = demo ? Math.floor(dk) : g.s.k, s = demo ? snaps[k][0] : g.s, m = demo ? view : g.vm || (g.vm = VIEW.mem()), rate = Math.max(1, Math.round(dt / 16.7)); if (demo && Math.abs(k - (deco.k || 0)) > 60) m.y = null; for (let i = 0; i < rate; i++) VIEW.camera(s, m, VW / VH); deco.k = k;
  let sh = null; if (g && g.dead && save.deco === 0) { const u = Math.max(0, 1 - (now - g.dead) / 260); sh = [Math.sin(now * .09) * 6 * u, Math.cos(now * .11) * 6 * u] } const parts = []; if (g) { const d = Math.min(.05, dt / 1000); for (const p of g.parts) { p.t += d; const q = p.v * p.t, u = 1 - p.t / p.l; if (u > 0) parts.push([1, p.x + Math.cos(p.a) * q, p.y + Math.sin(p.a) * q, p.r * u * 1.4, p.r * u * 1.4, p.a * 3 + p.t * 9, p.r > 4 ? VIEW.RED : VIEW.BONE, 1, 0]) } g.parts = g.parts.filter(p => p.t < p.l) } if (g && g.dead) { const u = (now - g.dead) / 400; if (u < 1) parts.push([4, s.x, s.y, 30 + 150 * u, 30 + 150 * u, 0, VIEW.RED, 1 - u, 1], [3, s.x, s.y, 10 + 90 * u, 10 + 90 * u, 0, VIEW.BONE, 1 - u, 0]) }
  const w = Math.round(VW * scale), h = Math.round(VH * scale); R.size(w, h); const v = VIEW.scene(R, k, s, m, VW / VH, { trail: g ? g.trail : [], rot: demo ? s.mode === 'wave' ? Math.atan2(s.v, GD.SPEED[s.sp] / 54) : 0 : g.rot, calm: save.deco === 1, dead: g && g.dead, ghost: g && opt.noclip && g.nc && s.k - g.nc < 24 ? .4 : 1, parts, shake: sh });
  if (!demo && !document.hidden) { slow = slow * .95 + dt * .05; if (slow > 24 && scale > .5) { scale = Math.max(.5, scale - .1); slow = 16 } } // weak devices get a smaller picture instead of a slow one
  c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, VW, VH); if (opt.line || opt.hit || g && g.kind === 'practice') { const z = VH / 320 * v.cam.z, r = v.cam.r * Math.PI / 180, C = Math.cos(r) * z, S = Math.sin(r) * z, X = v.x, Y = v.y, ox = VW / 2 + v.cam.sx * z, oy = VH / 2 - v.cam.sy * z; c.setTransform(C, -S, -S, -C, ox - C * X + S * Y, oy + S * X + C * Y); const x0 = m.x - 60, x1 = m.x + m.w + 60; if (opt.line) line(x0, x1); if (g && g.kind === 'practice') cpDraw(g, x0, x1); if (opt.hit) { GFX.draw(c, cells, x0, x1, { fill: 'transparent', line: 'transparent', spike: 'transparent', sline: 'transparent' }, 0, { hitbox: true, only: true }); boxes(s) } c.setTransform(1, 0, 0, 1, 0, 0) }
  if (g) hud(g, s, now);
}
const cpDraw = (g, x0, x1) => { for (const p of g.cps) if (p.s.x > x0 - 20 && p.s.x < x1) { c.fillStyle = '#7dff8a'; c.beginPath(); c.moveTo(p.s.x, p.s.y - 9); c.lineTo(p.s.x + 7, p.s.y); c.lineTo(p.s.x, p.s.y + 9); c.lineTo(p.s.x - 7, p.s.y); c.fill() } }, boxes = s => { for (const p of s.dual ? [s, s.dual] : [s]) { const R = GD.half(s), i = s.mode === 'wave' ? (s.mini ? 1.5 : 2.5) : (s.mini ? 2.7 : 4.5); c.lineWidth = .9; c.strokeStyle = '#ff3030'; c.strokeRect(s.x - R, p.y - R, 2 * R, 2 * R); c.strokeStyle = '#4b8dff'; c.strokeRect(s.x - i, p.y - i, 2 * i, 2 * i) } };
function draw(now) {
  if (R && !R.lost && save.deco !== 2) return deco(now);
  const g = G, demo = !g, k = demo ? 0 : g.s.k, s = demo ? snaps[sec ? Math.min(L.end, L.secs[sec].start + 60) : 1560][0] : g.s; if (demo) draw.g = Object.assign(draw.g || {}, { cam: null }); const cam = camera(s, demo ? draw.g : g), z = VH / 320, t = (demo ? s.k : k) / 240 + L.off;
  const want = [...rgb(PAL[palOf(L.secs[secAt(s.k)].name)][0]), ...rgb(PAL[palOf(L.secs[secAt(s.k)].name)][1])]; for (let i = 0; i < 6; i++) bg[i] += (want[i] - bg[i]) * .12;
  const beat = calm || demo ? 0 : Math.exp(-(((t - .692) % .5 + .5) % .5) * 9) * (t > 35.4 && t < 45 || t > 63.9 ? .22 : .07), lit = (i, m) => `rgb(${[0, 1, 2].map(j => Math.min(255, bg[i + j] * (1 + beat) * m) | 0)})`;
  c.setTransform(1, 0, 0, 1, 0, 0); const gr = c.createLinearGradient(0, 0, 0, VH); gr.addColorStop(0, lit(0, 1)); gr.addColorStop(1, lit(3, 1)); c.fillStyle = gr; c.fillRect(0, 0, VW, VH);
  c.strokeStyle = 'rgba(0,0,0,.16)'; c.lineWidth = 2 * z; c.beginPath(); const S = 96 * z, ox = -(cam.x * .22 * z) % S, oy = (cam.y * .12 * z) % S; for (let x = ox - S; x < VW + S; x += S) { c.moveTo(x, 0); c.lineTo(x, VH) } for (let y = oy - S; y < VH + S; y += S) { c.moveTo(0, y); c.lineTo(VW, y) } c.stroke();
  let sx = 0, sy = 0; if (g && g.dead && !calm) { const u = Math.max(0, 1 - (now - g.dead) / 260); sx = Math.sin(now * .09) * 5 * u; sy = Math.cos(now * .11) * 5 * u }
  c.setTransform(z, 0, 0, -z, (-cam.x + sx) * z, VH + (cam.y + sy) * z); const x0 = cam.x, x1 = cam.x + cam.w;
  c.fillStyle = 'rgba(8,2,3,.82)'; c.fillRect(x0, -400, cam.w, 400 + s.fl); if (s.ce < 1e4) c.fillRect(x0, s.ce, cam.w, 400); c.strokeStyle = '#f3e6da'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(x0, s.fl); c.lineTo(x1, s.fl); if (s.ce < 1e4) { c.moveTo(x0, s.ce); c.lineTo(x1, s.ce) } c.stroke();
  GFX.draw(c, cells, x0, x1, { fill: '#0a0304', line: '#f3e6da', spike: '#0a0304', sline: '#ffffff' }, t, { hitbox: opt.hit });
  if (opt.line) line(x0, x1); if (g) { trail(g); if (g.kind === 'practice') cpDraw(g, x0, x1) }
  const A = '#f3e6da', C = '#e01b2a'; if (!g || !g.dead) { if (g && opt.noclip && g.nc && s.k - g.nc < 24) c.globalAlpha = .45; const rot = demo ? (s.mode === 'wave' ? Math.atan2(s.v, GD.SPEED[s.sp] / 54) : 0) : g.rot; GFX.player(c, s, rot, A, C); if (s.dual) GFX.player(c, Object.assign({}, s, s.dual), -rot, C, A); c.globalAlpha = 1 }
  if (opt.hit) boxes(s);
  if (g) { c.fillStyle = '#ffd9c2'; const dt = Math.min(.05, (now - (draw.l || now)) / 1000); for (const p of g.parts) { p.t += dt; const d = p.v * p.t, u = 1 - p.t / p.l; if (u > 0) { c.globalAlpha = u; c.fillRect(p.x + Math.cos(p.a) * d - p.r / 2, p.y + Math.sin(p.a) * d - p.r / 2, p.r, p.r) } } c.globalAlpha = 1; g.parts = g.parts.filter(p => p.t < p.l) } draw.l = now;
  c.setTransform(1, 0, 0, 1, 0, 0); if (g) hud(g, s, now);
}
function trail(g) { const T = g.trail, s = g.s; if (T.length < 2) return; for (const id of [1, 3]) for (const wave of [1, 0]) { c.strokeStyle = wave ? (id === 1 ? '#ffffff' : '#ff5a66') : 'rgba(255,217,194,.4)'; c.lineWidth = wave ? (s.mini ? 3 : 5) : 2.5; c.lineJoin = 'miter'; c.lineCap = 'butt'; c.beginPath(); let on = 0; for (let i = wave ? 0 : Math.max(0, T.length - 34); i < T.length; i++) { const p = T[i]; if (p[id] === null || p[2] !== wave) { on = 0; continue } on ? c.lineTo(p[0], p[id]) : c.moveTo(p[0], p[id]); on = 1 } const y = id === 1 ? s.y : s.dual ? s.dual.y : null; if (on && y !== null && !g.dead) c.lineTo(s.x, y); c.stroke() } }
function line(x0, x1) { let a = 0, b = path.length - 1; while (a < b) { const m = a + b >> 1; path[m][0] < x0 ? a = m + 1 : b = m } for (const h of [0, 1]) { c.strokeStyle = h ? '#ffd23c' : 'rgba(110,220,255,.75)'; c.lineWidth = h ? 2.4 : 1.6; c.beginPath(); for (let i = Math.max(1, a); i < path.length && path[i][0] < x1; i++) if (path[i][2] === h) { c.moveTo(path[i - 1][0], path[i - 1][1]); c.lineTo(path[i][0], path[i][1]) } c.stroke() } }
function hud(g, s, now) {
  const p = Math.min(100, pct(s.k)), u = VH / 320, bw = Math.min(VW * .34, 300 * u), x = VW / 2 - bw / 2 - 16 * u; c.fillStyle = '#000a'; c.fillRect(x, 9 * u, bw, 6 * u); c.fillStyle = '#e01b2a'; c.fillRect(x, 9 * u, bw * p / 100, 6 * u); c.fillStyle = '#f3e6da'; c.textBaseline = 'middle'; c.textAlign = 'left'; c.font = `700 ${12 * u}px Barlow,sans-serif`; const txt = (t, x, y) => { c.lineJoin = 'round'; c.lineWidth = 3.4 * u; c.strokeStyle = '#120507'; c.strokeText(t, x, y); c.fillText(t, x, y) }; txt(Math.floor(p) + ' %', x + bw + 6 * u, 12.5 * u);
  c.textAlign = 'center'; c.font = `700 ${10 * u}px Barlow,sans-serif`; const z = L.secs[secAt(s.k)]; txt(z.name + (g.kind === 'bot' ? ', Bot' : g.kind === 'practice' ? ', Practice' : '') + (opt.noclip ? `, Noclip: ${g.hits}` : ''), VW / 2, 25 * u);
  if (g.kind !== 'bot' && s.k - g.k0 < 330) { c.globalAlpha = Math.min(1, (330 - s.k + g.k0) / 90); c.font = `400 ${24 * u}px Anton,Impact,sans-serif`; c.fillStyle = '#fff'; txt('Versuch ' + g.att, VW / 2, 62 * u); c.globalAlpha = 1 }
  if (g.dead && g.nb) { c.font = `400 ${34 * u}px Anton,Impact,sans-serif`; c.fillStyle = '#fff'; txt('Neuer Rekord: ' + g.nb + ' %', VW / 2, VH * .42) }
}
function loop() {
  requestAnimationFrame(loop); if (!L) return; const now = performance.now();
  if (G && !G.pause) { if (G.dead) { if (now - G.dead > (G.nb ? 1300 : 650)) spawn() } else if (!G.done) advance(now); last = now }
  if (draw.v !== false) draw(now);
}
// ---------------------------------------------------------------- input
const press = t => { down++; if (down === 1) ev.push([t, 1]) }, lift = t => { if (!down) return; down--; if (!down) ev.push([t, 0]) };
stage.addEventListener('pointerdown', e => { if (e.target.closest('button') || !G || G.pause) return; e.preventDefault(); try { stage.setPointerCapture(e.pointerId) } catch (x) {} stage.p = stage.p || new Set(); stage.p.add(e.pointerId); press(e.timeStamp) });
for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) stage.addEventListener(n, e => { if (stage.p && stage.p.delete(e.pointerId)) lift(e.timeStamp) });
stage.addEventListener('contextmenu', e => e.preventDefault()); const J = { Space: 1, ArrowUp: 1, KeyW: 1 }, held = {};
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return; const on = G && !G.pause; if (J[e.code] && on) { e.preventDefault(); if (!e.repeat && !held[e.code]) { held[e.code] = 1; press(e.timeStamp) } return } if (e.repeat) return;
  if (e.code === 'KeyR' && G) { if (G.pause) resume(); spawn() } else if (e.code === 'KeyP' || e.code === 'Escape') { if (!G) return; G.pause ? resume() : pause() } else if (e.code === 'KeyC') cpAdd(); else if (e.code === 'KeyX') cpDel(); else if (e.code === 'KeyH') $('hit').click(); else if (e.code === 'KeyL') $('line').click();
});
addEventListener('keyup', e => { if (held[e.code]) { held[e.code] = 0; lift(e.timeStamp) } }); addEventListener('blur', () => { for (const k in held) held[k] = 0; down = 0; if (stage.p) stage.p.clear(); if (G && !G.pause) pause() }); document.addEventListener('visibilitychange', () => { if (document.hidden) pause() });
const cpAdd = () => { if (G && G.kind === 'practice' && !G.dead && !G.pause) { G.cps.push({ s: GD.clone(G.s), cam: Object.assign({}, G.cam), vm: G.vm && Object.assign({}, G.vm) }); G.lastCp = G.s.k; G.pend = null } }, cpDel = () => { if (G && G.kind === 'practice') { G.cps.pop(); if (!G.dead) G.lastCp = G.s.k } };
// ---------------------------------------------------------------- buttons
$('play').onclick = () => G && G.pause ? resume() : begin('play'); $('prac').onclick = () => begin('practice'); $('bot').onclick = () => begin('bot'); $('pause').onclick = pause; $('cpadd').onclick = cpAdd; $('cpdel').onclick = cpDel;
const SP = [1, .75, .5, .25]; $('slow').onclick = () => { speed = SP[(SP.indexOf(speed) + 1) % 4]; $('slow').textContent = `Tempo ${speed * 100} %`; if (G && !G.pause && G.snd) { rebase(performance.now()); sound() } };
for (const id of ['hit', 'line', 'noclip']) $(id).onclick = () => { opt[id] = !opt[id]; $(id).setAttribute('aria-pressed', opt[id]) };
$('deco').onclick = () => decoSet((save.deco + 1) % 3);
$('full').onclick = async () => { const on = !stage.classList.contains('full'); stage.classList.toggle('full', on); $('full').textContent = on ? 'Schließen' : 'Vollbild'; try { if (on) { await stage.requestFullscreen(); await screen.orientation.lock('landscape') } else if (document.fullscreenElement) await document.exitFullscreen() } catch (e) {} size() };
document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && stage.classList.contains('full')) { stage.classList.remove('full'); $('full').textContent = 'Vollbild' } size() });
const named = () => { $('sname').textContent = `Geladen: ${SONG.name}. Falls Klicks und Musik nicht zusammenpassen, verschiebe sie mit dem Versatz.`; $('forget').hidden = false };
$('song').onchange = async e => { const f = e.target.files[0]; if (!f) return; $('msg').textContent = 'Song wird gelesen'; try { const d = await SONG.file(f); named(); $('msg').textContent = Math.abs(d - 105.7) < 1.5 ? 'Song geladen. Die Länge passt genau zum Level.' : `Song geladen (${Math.round(d)} s). Das Level erwartet 105,7 s, vielleicht brauchst du etwas Versatz.`; if (G && !G.pause && G.snd) sound() } catch (x) { $('msg').textContent = 'Diese Datei konnte nicht als Audio gelesen werden. Versuch es mit einer mp3.' } };
$('forget').onclick = () => { SONG.forget(); $('forget').hidden = true; $('sname').textContent = 'Eigener Song entfernt, es läuft wieder der gebaute Beat.' };
$('mute').onclick = () => { save.on = SONG.on = !SONG.on; $('mute').setAttribute('aria-pressed', !SONG.on); if (!SONG.on) SONG.stop(); else if (G && !G.pause && G.snd) sound(); store() };
$('vol').oninput = e => { save.vol = +e.target.value; SONG.setVol(save.vol); store() }; const shift = d => { save.shift = SONG.shift = save.shift + d; $('sh').textContent = `${save.shift > 0 ? '+' : ''}${save.shift} ms`; store() }; for (const b of document.querySelectorAll('[data-s]')) b.onclick = () => shift(+b.dataset.s);
$('vol').value = save.vol; SONG.vol = save.vol; SONG.on = save.on; $('mute').setAttribute('aria-pressed', !save.on); shift(0);
const pick = i => { sec = i; dk = L.secs[i].start; [...$('parts').children].forEach((b, j) => b.setAttribute('aria-pressed', j === i)); G = null; SONG.stop(); menu('Gristle', i ? `Start: ${L.secs[i].name}` : 'Start: ganz von vorn'); map(); $('msg').textContent = i ? `Start ist jetzt ${L.secs[i].name}. Rekord zählt nur von vorn.` : 'Start ganz von vorn.' };
function parts() { $('parts').innerHTML = L.secs.map((z, i) => `<button style="--c:${GFX.PORT[z.tag]}" class="${CHOKE.includes(z.name) ? 'hard' : ''}" aria-pressed="${i === sec}"><span>${z.name}</span><span>${Math.round(pct(z.k0))} %</span><small>${MODE[z.tag]}${z.w ? `, ${Math.round(z.w)} Frames` : ''}</small><small></small></button>`).join(''); [...$('parts').children].forEach((b, i) => b.onclick = () => { pick(i); stage.scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' }) }) }
function stats() { const dn = Object.values(save.d).reduce((a, b) => a + b, 0), w = Object.entries(save.d).sort((a, b) => b[1] - a[1])[0]; $('stats').innerHTML = `<div><b>${save.best} %</b>Rekord von vorn</div><div><b>${save.att}</b>Versuche</div><div><b>${dn}</b>Tode</div><div><b>${w ? w[0] : 'keine'}</b>häufigste Todesstelle</div>`; L.secs.forEach((z, i) => { const b = $('parts').children[i]; if (b) b.lastChild.textContent = save.d[z.name] ? save.d[z.name] + '×' : '' }) }
$('copy').onclick = async () => { const o = $('out'); o.value = `Gristle: Rekord ${save.best} %, ${save.att} Versuche, ${save.prac} Practice-Leben\nTode: ${L.secs.filter(z => save.d[z.name]).map(z => `${z.name} ${save.d[z.name]}`).join(', ') || 'keine'}\nAb Part (Versuche/geschafft): ${Object.entries(save.part).map(([n, p]) => `${n} ${p.n}/${p.ok}`).join(', ') || 'keine'}`; try { await navigator.clipboard.writeText(o.value); $('copy').textContent = 'Kopiert' } catch (e) { o.hidden = false; o.select() } setTimeout(() => $('copy').textContent = 'Ergebnis kopieren', 1600) };
let sure = 0; $('reset').onclick = () => { if (!sure) { sure = 1; $('reset').textContent = 'Wirklich löschen?'; setTimeout(() => { sure = 0; $('reset').textContent = 'Zurücksetzen' }, 2500); return } Object.assign(save, { att: 0, best: 0, prac: 0, d: {}, part: {} }); store(); stats(); map() };
function map() { // whole level: path in the colour of the mode, choke points as red fields, deaths as bars
  if (!L) return; const m = $('map'), w = Math.max(900, m.clientWidth), h = 190, d = Math.min(2, devicePixelRatio || 1); m.width = w * d; m.height = h * d; const g = m.getContext('2d'); g.scale(d, d); g.fillStyle = '#1a0a0c'; g.fillRect(0, 0, w, h); const X = k => k / L.end * w, most = Math.max(1, ...Object.values(save.d));
  L.secs.forEach((z, i) => { const a = X(z.k0), b = X(i + 1 < L.secs.length ? L.secs[i + 1].k0 : L.end); if (CHOKE.includes(z.name)) { g.fillStyle = '#6d0b15'; g.fillRect(a, 0, b - a, h) } if (i === sec) { g.fillStyle = '#f3e6da33'; g.fillRect(a, 0, b - a, h) } const n = save.d[z.name]; if (n) { g.fillStyle = '#e01b2a'; g.fillRect(a + 1, h - 26 * n / most, b - a - 2, 26 * n / most) } });
  g.lineWidth = 2.4; g.lineJoin = 'round'; for (const id of [1, 4]) for (let i = 4, p = null; i < path.length; i += 4) { const q = path[i]; if (q[id] === null) { p = null; continue } const pt = [X(i * 2), 150 - Math.min(330, q[id]) * .42]; if (p) { g.strokeStyle = GFX.PORT[q[3]]; g.beginPath(); g.moveTo(...p); g.lineTo(...pt); g.stroke() } p = pt }
  g.fillStyle = '#f3e6da'; g.font = '700 14px Barlow,sans-serif'; for (const [t, n] of [[35.442, 'Drop 1'], [63.942, 'Drop 2']]) { const x = X((t - L.off) * 240); g.fillRect(x, 0, 2, h); g.fillText(n, x + 7, 16) } if (save.best) { const x = X(kOf(save.best)); g.fillStyle = '#fff'; g.fillRect(x - 1, 24, 2, h); g.textAlign = x > w - 90 ? 'right' : 'left'; g.fillText(`Rekord ${save.best} %`, x + (x > w - 90 ? -6 : 6), 36); g.textAlign = 'left' }
}
$('map').onclick = e => { const r = $('map').getBoundingClientRect(); pick(secAt((e.clientX - r.left) / r.width * L.end)) };
const roStage = new ResizeObserver(() => { size(); map() }); roStage.observe(stage); size();
if (document.fonts) document.fonts.ready.then(() => map());
// a new version of the page puts the player back to the part that was open
const hot = window.claude && window.claude.hot; let back = {}; if (hot && hot.snapshot) hot.snapshot(() => ({ sec }));
const start = d => { back = d || {}; Promise.all([fetch('level.json').then(r => r.json()), fetch('deco.json').then(r => r.json()).catch(() => null)]).then(([l, d]) => { boot(l, d); if (back.sec) pick(back.sec) }).catch(e => { $('ms').textContent = 'Das Level konnte nicht geladen werden. Lade die Seite neu.'; console.error(e) }) }; hot && hot.ready ? hot.ready(start) : start(hot && hot.data);
requestAnimationFrame(loop);
window.SIM = { get R() { return R }, get scale() { return scale }, decoSet, get G() { return G }, get L() { return L }, snaps, begin, pick: i => pick(i), save, opt };
}
