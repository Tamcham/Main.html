// Difficulty and safety analysis of level.json
// node tools/analyze.js [trials]   (portal leaks: tools/leaks.js)
// Runs one worker per core by itself. `--write` stores the pass rate of every part (sigma 15 ms) in level.json for the simulator page.
if (!process.env.PART) {
  const cp = require('child_process'), n = Math.min(4, require('os').cpus().length), F = require('path').join(__dirname, '..', 'level.json'), args = process.argv.slice(2).filter(a => a !== '--write'); let left = n, rows = [];
  for (let i = 0; i < n; i++) cp.execFile(process.execPath, [__filename, ...args], { env: { ...process.env, PART: i + '/' + n } }, (e, o) => {
    if (e) { console.log(o, e.message); process.exitCode = 1 } for (const l of o.split('\n')) if (l.startsWith('{')) rows.push(JSON.parse(l)); if (--left) return; rows.sort((a, b) => a.t0 - b.t0); for (const r of rows) console.log(r.line);
    console.log('whole level', [0, 1, 2].map(i => rows.reduce((p, r) => p * r.pass[i], 1).toExponential(1)).join(' / '), ' (timing error 10 / 15 / 20 ms)');
    if (process.argv.includes('--write')) { const fs = require('fs'), L = JSON.parse(fs.readFileSync(F)); for (const s of L.secs) { const r = rows.find(r => r.name === s.name); s.p = r ? +r.pass[1].toFixed(2) : 1; s.w = r ? r.med : 0 } fs.writeFileSync(F, JSON.stringify(L)) }
  });
  return;
}
const GD = require('../gdcore.js'), fs = require('fs'), path = require('path'), L = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'level.json'))), W = new GD.World(L.objs), { clone, step } = GD;
const N = +(process.argv[2] || 120), tg = L.toggles, snaps = [], s0 = GD.init(); let seed = 12345; const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648, gauss = () => Math.sqrt(-2 * Math.log(rnd() + 1e-12)) * Math.cos(6.2831853 * rnd());
{ let q = 0, h = 0; snaps[0] = [clone(s0), 0]; while (s0.k < L.end) { let e = 0; while (q < tg.length && tg[q] <= s0.k) { h ^= 1; e = h; q++ } if (!step(W, s0, h, e)) { console.log('bot dies', (s0.k / 240).toFixed(2), s0.x.toFixed(0), s0.why); process.exit(1) } snaps[s0.k] = [clone(s0), h] } }
const nomY = k => snaps[Math.min(k, L.end)][0].y;
// play from state s with hold h: list of upcoming toggle ticks, up to tick k1; returns cost against the nominal path
function run(s, h, list, k1) { let q = 0, c = 0; while (s.k < k1) { let e = 0; while (q < list.length && list[q] <= s.k) { h ^= 1; e = h; q++ } if (!step(W, s, h, e)) return [1e6 + (k1 - s.k) * 1e3, h]; if (s.k % 4 === 0) { const d = s.y - nomY(s.k); c += d * d } } return [c, h] }
const after = k => { let i = 0; while (i < tg.length && tg[i] < k) i++; return i };
function human(k0, k1, sig) { // closed loop player: re-aims every toggle, then misses it by gaussian noise
  let [s, h] = [clone(snaps[k0][0]), snaps[k0][1]], i = after(k0); while (i < tg.length && tg[i] < k1) {
    const t = tg[i], hor = Math.min(k1, (tg[i + 1] || t + 60) + 45, t + 150); let best = 1e18, bd = 0; const lim = s.mode === 'cube' || s.mode === 'ball' || s.mode === 'spider' || s.mode === 'robot' ? 4 : 12;
    if (t > s.k + 2) for (let d = -lim; d <= lim; d += 4) { if (t + d <= s.k || (tg[i + 1] && t + d >= tg[i + 1] - 2)) continue; const [c] = run(clone(s), h, [t + d, ...tg.slice(i + 1, i + 3)], hor); if (c + d * d * 2 < best) { best = c + d * d * 2; bd = d } }
    const at = Math.max(s.k + 1, Math.round(t + bd + gauss() * sig * .24)); const [c] = run(s, h, [], at); if (s.dead) return s; // hold h until then
    h ^= 1; const e = h; if (!step(W, s, h, e)) return s; i++;
  }
  run(s, h, [], k1); return s;
}
function window(i) { // how far one toggle can move while the next two may be re-aimed (d itself puts a wave back on its line)
  const t = tg[i], hor = Math.min(L.end, t + 170), nx = tg.slice(i + 1, i + 14).filter(k => k < hor), b = Math.max(i ? tg[i - 1] + 1 : 0, t - 60), lim = 40; let lo = 0, hi = 0;
  const ok = d => { if (t + d <= b) return false; for (const e of [d, 0, d / 2 | 0, -d, -6, 6, -12, 12, -20, 20]) for (const f of [0, -8, 8]) { const l = nx.slice(); if (l.length) l[0] += e; if (l.length > 1) l[1] += f; let m = true, p = t + d; for (const k of l) { if (k <= p + 1) m = false; p = k } if (m && run(clone(snaps[b][0]), snaps[b][1], [t + d, ...l], hor)[0] < 1e6) return true; if (l.length < 2) break } return false };
  while (lo > -lim && ok(lo - 2)) lo -= 2; while (hi < lim && ok(hi + 2)) hi += 2; return [lo / .24, hi / .24];
}
const out = [];
for (let z = 0; z < L.secs.length; z++) {
  if (z % +process.env.PART.split('/')[1] !== +process.env.PART.split('/')[0]) continue; const S = L.secs[z], k0 = S.k0, k1 = z + 1 < L.secs.length ? L.secs[z + 1].k0 : L.end; if (k1 - k0 < 40) continue; const idx = []; for (let i = 0; i < tg.length; i++) if (tg[i] >= k0 && tg[i] < k1) idx.push(i);
  const pr = i => { const h = i % 2 === 0; return h }, md = snaps[Math.min(k1 - 5, L.end)][0].mode, tap = !['wave', 'ship'].includes(md), use = idx.filter(i => !tap || pr(i)), ws = use.map(i => { const [a, b] = window(i); return { i, w: (b - a) / 16.667, a, b, t: tg[i] / 240 } });
  const dx = {}, pass = [10, 15, 20].map(sg => { let n = 0; for (let q = 0; q < N; q++) { const s = human(Math.max(1, k0 - 1), Math.min(L.end, k1 + 20), sg); if (!s.dead) n++; else { const x = Math.round(s.x / 30) * 30 + ' ' + s.why; dx[x] = (dx[x] || 0) + 1 } } return n / N });
  // longest time somebody survives without touching anything / by just holding, started from the normal path
  let idle = 0, hold = 0, ii = 0, hh = 0; for (let k = k0 + 10; k < k1; k += 12) { for (const h of [0, 1]) { const s = clone(snaps[k][0]); let n = 0, e = h && !snaps[k][1] ? 1 : 0; while (n < 480 && s.k < k1 && s.y < 700 && step(W, s, h, e)) { n++; e = 0 } if (h ? n > hold : n > idle) { if (h) { hold = n; hh = k } else { idle = n; ii = k } } } }
  let gap = 0; for (let q = 0; q < idx.length; q++) gap = Math.max(gap, (tg[idx[q] + 1] || k1) - tg[idx[q]]);
  const srt = ws.map(w => w.w).sort((a, b) => a - b), med = srt[srt.length >> 1] || 0; out.push({ name: S.name, t0: k0 / 240, t1: k1 / 240, n: use.length, cps: use.length / ((k1 - k0) / 240), med, min: srt[0], pass, tight: ws.slice().sort((a, b) => a.w - b.w).slice(0, 3) });
  out[out.length - 1].line = `${S.name.padEnd(14)} ${(k0 / 240).toFixed(1).padStart(5)}s ${String(Math.round(k0 / L.end * 100)).padStart(3)}%  in ${String(use.length).padStart(2)}  win med ${med.toFixed(1).padStart(4)} min ${(srt[0] || 0).toFixed(1).padStart(4)} f  pass 10/15/20ms ${pass.map(p => String(Math.round(p * 100)).padStart(3)).join(' ')}  idle ${(idle / 240).toFixed(2)}s@${(ii / 240).toFixed(1)} hold ${(hold / 240).toFixed(2)}s@${(hh / 240).toFixed(1)}  tight: ${ws.sort((a, b) => a.w - b.w).slice(0, 3).map(w => `${w.t.toFixed(2)}s ${w.w.toFixed(1)}f`).join(', ')}  deaths: ${Object.entries(dx).sort((a, b) => b[1] - a[1]).slice(0, 4).map(d => d.join('×')).join(', ')}`; console.log(JSON.stringify(out[out.length - 1]));
}
