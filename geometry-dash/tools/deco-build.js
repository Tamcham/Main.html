// level.json -> deco.json (drawings, channels, groups and triggers of the whole level)
const fs = require('fs'), path = require('path'), { Deco } = require('./deco.js'), { gadgets, grounds } = require('./scene.js'), R = path.join(__dirname, '..'), L = JSON.parse(fs.readFileSync(R + '/level.json')), D = new Deco(L);
D.chan('white', '#ffffff', 0); D.chan('black', '#000000', 0); D.chan('vig', '#000000', .6); D.chan('ob', '#0a0204');
const parts = {}; let last = 0; const count = n => { parts[n] = D.o.length - last; last = D.o.length }; count('');
for (const f of ['a', 'b', 'c']) if (fs.existsSync(__dirname + `/deco-${f}.js`)) { require(`./deco-${f}.js`)(D); count('deco-' + f) }
grounds(D); count('grounds'); gadgets(D); count('gadgets');
{ // over everything: dark corners, one flash and one blackout plate, floor and ceiling
  const g = D.group(); D.lock(g, 0, L.end + 100, 1); const x = D.px[0] + 75, p = D.pen({ z: 9, zo: 50, g: [g] }), T = D.pen({ z: 11, g: [g] }); for (const [a, b, w, h] of [[-300, 0, 120, 330], [335, 0, 110, 330], [0, -176, 480, 70], [0, 176, 480, 70]]) p.glow(x + a, 150 + b, w, 'vig', h); T.rect(x, 150, 1100, 900, 'white'); T.up().rect(x, 150, 1100, 900, 'black'); count('screen');
}
// deco-gd.json only holds what the exporter needs on top
const out = D.finish(L.end), ex = out.ex; delete out.ex; fs.writeFileSync(R + '/deco.json', JSON.stringify(out)); fs.writeFileSync(R + '/tools/deco-gd.json', JSON.stringify(ex)); const tr = out.gr.reduce((a, g) => a + g[3].length, 0) + out.ch.reduce((a, c) => a + c[5].length + c[6].length, 0);
console.log('objects', out.o.length / 12, 'never seen', D.dropped, '| groups', out.gr.length, '| channels', out.ch.length, '| group and colour triggers', tr, '|', (fs.statSync(R + '/deco.json').size / 1e6).toFixed(2) + ' MB', JSON.stringify(parts)); module.exports = D;
