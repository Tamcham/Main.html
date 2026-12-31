const fs = require('fs'), path = require('path'), { B, START } = require('./builder.js'), R = path.join(__dirname, '..'); const b = new B(); let err = null;
try { for (const f of ['design-a.js', 'design-b.js', 'design-c.js']) { const p = path.join(__dirname, f); if (!fs.existsSync(p)) continue; const m = require(p); (m.intro || m.mid || m.drop2)(b) } } catch (e) { err = e; console.log('!!', e.message, (e.stack.match(/(design-[abc]|parts)\.js:\d+/g) || []).slice(0, 3).join(' < ')) }
for (const m of b.frames()) console.log('frame?', m);
fs.writeFileSync(R + '/level.json', JSON.stringify({ off: START, objs: b.o, toggles: b.tg, secs: b.secs, end: b.s.k }));
// second pass with every object in place
const GD = require('../gdcore.js'), s = GD.init(), ok = GD.replay(new GD.World(b.o), s, b.tg, b.s.k);
console.log('built to', (b.s.k / 240).toFixed(2) + ' s (song ' + (b.s.k / 240 + START).toFixed(2) + ')  x', b.s.x.toFixed(0), 'objects', b.o.length, '| replay', ok ? 'OK' : `DEAD ${(s.k / 240).toFixed(2)} s x=${s.x.toFixed(0)} y=${s.y.toFixed(0)} ${s.mode} ${s.why}`);
