// Sound for the simulator: the player's own mp3 (stays in this browser) or a home-made 120 BPM beat with the same drops, kick and snare on the hits of the real song.
(function () {
'use strict';
const SR = 22050, LEN = 105.7, B = .5, OFF = .692; // beat grid of the level: T(bar, q) = 0.692 + 2 bar + 0.25 q
const KICK = '000111101121100101011000001111200111200120112100201010120100330101010102023202020101021011116300001220001112010000000010110111004111011220111001211011101110011200000001000011002001120100104200001002010010021122101100110053000002200000121001100120111019510120064220001130023100109925201204462202289000102011226831330518112221270200079200007321013502524238220383012141046233304071103116043183841142404013240411041212515244164032051140405545051552420301041110203343020102440222103403302403112106430340203015347340118000039100702101802100912281010170200170007030007200008010760101901021803060011260120290009001016000017010700002611000100080600090010210208020019024010202918011701100700080510082020000017090119001201030700001601101021190512171001070007051117122100011806001800102111080301181240102028904022802013701070000170300110103011000230000', SNARE = '201110002001200001111220400020101101110001011110102210100130211011010000010101010111000002102120110011100100011011210120032012200000001110001102010100111130001110101220021040013001111000101001100210001010111010102101500020101001011100211012010012120120010210031001000501030023009915200919416028870927604000708003520790220965900018070541402300785003310480102011220000010000100000000000101000001110100110021011010010101000000001001010010100020001111001000000000212001100110000000010010101000112100010010001378741000420101520142001051012042015120107010002310421101420101401061100162110030005210002201002200611010420010521150010152000701004351214802011010420010670002020092510067010052003273105600111000415102680100000082100039121111003351215900105121313120380020120032310049000011015110005901100010161412099012051003201204900510101020000000000'; // how hard the real song hits on every sixteenth, 0-9
let ctx = null, own = null, beat = null, src = null, gain = null; const S = { name: '', shift: 0, vol: .8, on: true };
async function synth() { // in small steps, so the page stays responsive on phones
  const N = Math.floor(LEN * SR), o = new Float32Array(N), add = (t, d, f) => { const a = Math.max(0, Math.floor(t * SR)), n = Math.min(N - a, Math.floor(d * SR)); for (let i = 0; i < n; i++) o[a + i] += f(i / SR, i) };
  let seed = 9; const nz = () => ((seed = (seed * 16807) % 2147483647) / 1073741824) - 1, hz = m => 440 * Math.pow(2, (m - 69) / 12), TAU = Math.PI * 2;
  const kick = (t, g) => { let p = 0; add(t, .34, x => { p += TAU * (44 + 190 * Math.exp(-x * 34)) / SR; return Math.tanh(Math.sin(p) * 3.2) * Math.exp(-x * 8) * g }) };
  const snare = (t, g) => add(t, .2, x => (nz() * .7 + Math.sin(TAU * 190 * x) * .5) * Math.exp(-x * 19) * g), hat = (t, g) => { let l = 0; add(t, .05, x => { const n = nz(), h = n - l; l = n; return h * Math.exp(-x * 70) * g }) };
  const bass = (t, m, d, g) => { let l = 0, p = 0; const f = hz(m); add(t, d, x => { p = (p + f / SR) % 1; const q = (p * 2 - 1) + (p < .5 ? .6 : -.6), k = .05 + .3 * Math.exp(-x * 9); l += (q - l) * k; return Math.tanh(l * 2.4) * Math.min(1, x * 200) * Math.min(1, (d - x) * 90) * g }) };
  const pluck = (t, m, g) => { const f = hz(m); add(t, .5, x => (Math.sin(TAU * f * x) + .4 * Math.sin(TAU * f * 2.01 * x) * Math.exp(-x * 9)) * Math.exp(-x * 7) * g) };
  const pad = (t, ms, d, g) => { for (const m of ms) { const f = hz(m); add(t, d, x => (Math.sin(TAU * f * x) + .5 * Math.sin(TAU * f * 1.006 * x)) * Math.min(1, x * 1.6) * Math.min(1, (d - x) * 2.5) * g) } };
  const chord = [[45, 57, 60, 64], [41, 53, 57, 60], [48, 55, 60, 64], [44, 56, 59, 64]], riff = [0, 0, 12, 0, 3, 0, 10, 7], lead = [76, 72, 71, 69, 72, 71, 67, 69];
  for (let b = 0; b < 52; b++) {
    if (b % 2 === 0) await new Promise(r => setTimeout(r));
    const t = OFF + b * 2, c = chord[b % 4], drop = t > 35 && t < 44.6 || t > 63.8, build = t > 54 && t < 63.8, quiet = !drop && !build;
    if (t < 34.2 || (t > 44.6 && t < 62)) pad(t, c.slice(1), 2.1, quiet ? .05 : .035);
    for (let q = 0; q < 8; q++) {
      const s = t + q * .25; if (s > 34.85 && s < 35.36 || s > LEN - 1) continue; const d = s >= 35.37 && s < 44.7 || s >= 63.87;
      if (quiet && !d) { pluck(s, c[1 + (q * 3 + b) % 3] + (q % 3 === 0 ? 12 : 0), .11); if (t > 8 && q % 4 === 0) kick(s, .32); if (t > 16 && q % 2) hat(s, .12) }
      if (build) { pluck(s, c[1 + q % 3] + 12, .1); if (q % 2 === 0) kick(s, .5); const n = t > 60 ? 4 : t > 57.5 ? 2 : 1; for (let j = 0; j < n; j++) snare(s + j * .25 / n, .1 + .02 * (s - 54)) }
      if (d) { for (const j of [0, 1]) { const i = b * 16 + q * 2 + j, k = +KICK[i], n = +SNARE[i]; if (k > 4) kick(s + j * .125, .4 + k * .045); if (n > 4) snare(s + j * .125, .15 + n * .04); if (k < 5 && n < 5) hat(s + j * .125, .1) } bass(s, c[0] - 12 + riff[(q + b * 3) % 8], .22, .3); if (s > 63.8 && b % 4 !== 3) pluck(s, lead[(q + (b >> 1)) % 8], .12) }
    }
  }
  for (const s of [31.97, 35.442, 63.942, 64.692]) add(s, 1.6, x => nz() * Math.exp(-x * 3.2) * .28);
  for (let i = 0; i < N; i++) o[i] = Math.tanh(o[i] * 1.1) * .8;
  const b = new AudioBuffer({ length: N, sampleRate: SR, numberOfChannels: 1 }); b.copyToChannel(o, 0); return b;
}
// ---- the own file is kept in IndexedDB so it has to be picked only once
const db = f => new Promise((ok, no) => { try { const r = indexedDB.open('gristle', 1); r.onupgradeneeded = () => r.result.createObjectStore('f'); r.onerror = no; r.onsuccess = () => { try { const t = r.result.transaction('f', 'readwrite'), q = f(t.objectStore('f')); t.oncomplete = () => ok(q && q.result); t.onerror = no } catch (e) { no(e) } } } catch (e) { no(e) } });
let job = null; S.prep = () => job || (job = synth().then(b => { beat = b }).catch(() => {}));
S.unlock = () => { try { if (!ctx) { ctx = new (window.AudioContext || window.webkitAudioContext)(); gain = ctx.createGain(); gain.connect(ctx.destination) } if (ctx.state === 'suspended') ctx.resume() } catch (e) { ctx = null } };
S.file = async (f, keep) => { S.unlock(); if (!ctx) throw new Error('kein Audio'); const raw = f.arrayBuffer ? await f.arrayBuffer() : f.data, copy = raw.slice(0); own = await ctx.decodeAudioData(raw); S.name = f.name; if (keep !== false) db(s => s.put({ name: f.name, data: copy }, 'song')).catch(() => {}); return own.duration };
S.saved = () => db(s => s.get('song')).catch(() => null);
S.forget = () => { own = null; S.name = ''; db(s => s.delete('song')).catch(() => {}) };
S.stop = () => { if (src) { try { src.stop() } catch (e) {} src.disconnect(); src = null } };
S.play = (sec, rate) => { S.stop(); if (!ctx || !S.on) return; if (!own && !beat) { S.prep(); return } gain.gain.value = S.vol; src = ctx.createBufferSource(); src.buffer = own || beat; src.playbackRate.value = rate || 1; src.connect(gain); const lat = (ctx.outputLatency || ctx.baseLatency || 0), at = sec + S.shift / 1000 + lat * (rate || 1); if (at >= 0) src.start(0, at); else src.start(ctx.currentTime - at / (rate || 1), 0) };
S.setVol = v => { S.vol = v; if (gain) gain.gain.value = v };
window.SONG = S;
})();
