// Can a player get past a portal without touching it? Floods every reachable state (both inputs, every 6 ticks) and
// reports each portal that somebody survived without its effect. Leaked states are dropped, so only root causes show up.
// Runs in parallel by itself: node tools/leaks.js [workers]
const fs = require('fs'), path = require('path'), os = require('os'), cp = require('child_process'), GD = require('../gdcore.js'), L = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'level.json')));
if (!process.env.PART) { const n = +process.argv[2] || Math.min(4, os.cpus().length); let left = n, out = []; for (let i = 0; i < n; i++) cp.execFile(process.execPath, [__filename], { env: { ...process.env, PART: i + '/' + n } }, (e, o) => { if (e) console.log('worker failed', e.message); out[i] = o; if (!--left) { const t = out.join('').trim(); console.log(t || 'no portal can be missed') } }) }
else {
  const [I, P] = process.env.PART.split('/').map(Number), W = new GD.World(L.objs), { clone, step, T } = GD, tg = L.toggles, snaps = [], s0 = GD.init(); let q = 0, h = 0; snaps[0] = [clone(s0), 0]; while (s0.k < L.end) { let e = 0; while (q < tg.length && tg[q] <= s0.k) { h ^= 1; e = h; q++ } step(W, s0, h, e); snaps[s0.k] = [clone(s0), h] }
  const kAt = x => { let k = 0; while (k < L.end && snaps[k][0].x < x) k++; return k };
  const ports = L.objs.filter(o => T[o.i] && ['mode', 'grav', 'size', 'dual', 'speed'].includes(T[o.i].t)).map(o => ({ o, d: T[o.i], k: kAt(o.x), end: o.x + 50 })).sort((a, b) => a.o.x - b.o.x), size = Math.ceil(ports.length / P), mine = ports.slice(I * size, (I + 1) * size); if (!mine.length) process.exit(0);
  const good = (s, d) => d.t === 'mode' ? s.mode === d.k : d.t === 'grav' ? s.g === d.k : d.t === 'size' ? s.mini === d.k : d.t === 'dual' ? !!s.dual === !!d.k : s.sp === d.k;
  let seed = 7 + I; const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648, Q = 6, k0 = Math.max(0, Math.floor((mine[0].k - 1100) / Q) * Q), leaks = new Map(); let cur = new Map([['', [clone(snaps[k0][0]), snaps[k0][1]]]]);
  // gravity portals are judged while the player is still near them, because orbs and clicks change gravity again
  const list = ports.filter(p => p.o.x > snaps[k0][0].x && p.k <= mine[mine.length - 1].k), key = (s, h) => `${s.mode}${s.g}${s.mini}${s.sp}${s.dual ? 1 : 0}${h}${s.gr}|${Math.round(s.y / 4)}|${Math.round(s.v)}|${s.dash}${s.rob < 9 ? Math.round(s.rob * 3) : ''}|${Math.round((s.x - snaps[Math.min(s.k, L.end)][0].x) / 12)}`;
  for (let k = k0; k < Math.min(L.end - Q, mine[mine.length - 1].k + 60); k += Q) {
    const nx = new Map(); for (const [, [s, h]] of cur) for (const a of [0, 1]) {
      const c = clone(s); let e = a && !h ? 1 : 0, ok = true; const x0 = c.x; let seen = c.seen || 0; for (let j = 0; j < Q && ok; j++) { ok = step(W, c, a, e); e = 0; if (ok) for (let n = 0; n < list.length; n++) { const p = list[n], R = GD.half(c); if (p.o.x > c.x + 90) break; if (p.d.t === 'grav' && Math.abs(c.x - p.o.x) < 60 && Math.abs(p.o.x - c.x) < 12.5 + R && Math.abs(p.o.y - c.y) < 37.5 + R) c['p' + n] = 1 } }
      if (!ok) continue; let leak = false; for (let n = 0; n < list.length; n++) { const p = list[n]; if (p.end > c.x) break; if (p.end <= x0) continue; if (p.d.t === 'grav' ? !c['p' + n] && c.g !== p.d.k : !good(c, p.d)) { if (c.y < 900) { const l = leaks.get(p) || [1e9, -1e9, 0]; l[0] = Math.min(l[0], c.y); l[1] = Math.max(l[1], c.y); l[2]++; leaks.set(p, l) } leak = true } delete c['p' + n] } if (leak) continue;
      const K = key(c, a); if (!nx.has(K)) nx.set(K, [c, a]) }
    let arr = [...nx]; if (arr.length > 7000) { for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]] } arr = arr.slice(0, 7000) } cur = new Map(arr); if (!cur.size) { console.log('flood empty at', k / 240); break }
  }
  for (const [p, l] of leaks) if (mine.includes(p)) console.log(`missed ${p.d.t} ${p.d.k} at x ${p.o.x} y ${p.o.y} (${(p.k / 240).toFixed(2)} s), players at y ${l[0].toFixed(0)}-${l[1].toFixed(0)}, states ${l[2]}`);
}
