// node tools/shot.js out.png x0 x1 [x0 x1 ...]  draws stacked strips of the built level with the bot path
const fs = require('fs'), path = require('path'), { chromium } = require('playwright'), R = path.join(__dirname, '..');
(async () => {
  const a = process.argv.slice(2), out = a.shift(), rows = []; while (a.length) rows.push([+a.shift(), +a.shift()]);
  const L = JSON.parse(fs.readFileSync(R + '/level.json')), H = 330, b = await chromium.launch(), W = 1600, pg = await b.newPage({ viewport: { width: W, height: 100 } });
  await pg.setContent('<body style="margin:0;background:#111"></body>'); for (const f of ['gdcore.js', 'gfx.js']) await pg.addScriptTag({ path: R + '/' + f });
  await pg.evaluate(({ L, rows, W, H }) => {
    const GD = window.GD, cells = GFX.prep(L.objs), wd = new GD.World(L.objs), s = GD.init(), P = []; GD.replay(wd, s, L.toggles, L.end, (q, h) => { P.push([q.x, q.y, h, q.k, q.dual && q.dual.y, q.mode]) }); if (s.dead) P.push([s.x, s.y, 0, s.k]);
    for (const [x0, x1] of rows) {
      const c = document.createElement('canvas'), z = W / (x1 - x0), ys = P.filter(p => p[0] > x0 && p[0] < x1).map(p => p[1]), mid = Math.max(150, (Math.min(...ys) + Math.max(...ys)) / 2), base = ys.length && Math.max(...ys) > 300 ? Math.max(0, Math.min(...ys) - 130) : -12, hh = Math.max(H, (ys.length ? Math.max(...ys) : 0) + 60 - base);
      c.width = W; c.height = hh * z; c.style.display = 'block'; c.style.borderBottom = '2px solid #f80'; document.body.append(c); const g = c.getContext('2d'); g.fillStyle = '#16203a'; g.fillRect(0, 0, W, 4000); g.setTransform(z, 0, 0, -z, -x0 * z, c.height + base * z); g.fillStyle = '#0a0f1e'; g.fillRect(x0, -60, x1 - x0, 60); g.strokeStyle = '#ffffff50'; g.lineWidth = 1; g.beginPath(); g.moveTo(x0, 0); g.lineTo(x1, 0); g.stroke();
      GFX.draw(g, cells, x0, x1, { fill: '#05070d', line: '#dfe8ff', spike: '#05070d', sline: '#fff' }, 0, {});
      for (const id of [1, 4]) { g.lineWidth = 2; for (let q = 1; q < P.length; q++) { const p = P[q], o = P[q - 1]; if (p[0] < x0 || p[0] > x1 || p[id] == null || o[id] == null) continue; g.strokeStyle = p[2] ? '#ffd23c' : '#38d6ff'; g.beginPath(); g.moveTo(o[0], o[id]); g.lineTo(p[0], p[id]); g.stroke() } }
      g.save(); g.scale(1, -1); g.font = '11px sans-serif'; g.fillStyle = '#ff9'; let lt = -1; for (const p of P) { if (p[0] < x0 || p[0] > x1) continue; const q = Math.floor((p[3] / 240 + (L.off || 0) - .692) / .25); if (q !== lt) { lt = q; if (q % 8 === 0) { g.fillText('B' + q / 8, p[0], -base + 9); g.fillRect(p[0], -base - 300, .6, 300) } else g.fillRect(p[0], -base - 4, 1, 6) } } for (const z of L.secs) if (z.x0 > x0 && z.x0 < x1) g.fillText(z.name, z.x0, -base - hh + 14); if (s.dead && s.x > x0 && s.x < x1) { g.fillStyle = '#f33'; g.font = 'bold 26px sans-serif'; g.fillText('X ' + s.why, s.x, -s.y) } g.restore();
    }
  }, { L, rows, W, H });
  await pg.screenshot({ path: out, fullPage: true }); await b.close();
})();
