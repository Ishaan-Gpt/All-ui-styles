// music/build.mjs: render every style's arrangement and lay them on the film's timeline -> music/medley.wav
//   node music/build.mjs                 all styles (cached segments are re-used unless their module changed)
//   node music/build.mjs --only noir,ink re-render these, re-use the rest
//   node music/build.mjs --solo noir     renders ONLY noir -> music/.build/noir.solo.wav (0.5 s pre-roll); no medley
// At each cut the outgoing style is pulled down fast (-12 dB in 80 ms) and its tail dies under the new downbeat.
import fs from 'node:fs'; import path from 'node:path';
import { HERE, SR, PRE, BODY, LEN, makeSegment, readWav, writeWav, lufs } from './lib.mjs';
import { TL, VIDEOS } from '../core.js';
const arg = (k) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null; };
const only = (arg('--only') || '').split(',').filter(Boolean), solo = arg('--solo'), VID = +(arg('--video') || 1);
const [START, DURATION] = VIDEOS[VID - 1];
const ids = Object.keys(TL).filter((k) => k !== 'intro' && TL[k][0] >= START - 1e-6 && TL[k][0] < DURATION - 1e-6);
const B = path.join(HERE, '.build'); fs.mkdirSync(B, { recursive: true });
const FILM = DURATION - START, N = Math.round(FILM * SR), L = new Float32Array(N), R = new Float32Array(N);
for (const id of (solo ? [solo] : ids)) {
  const mod = path.join(HERE, 'styles', id + '.mjs'); if (!fs.existsSync(mod)) { console.log('  (no music yet)', id); continue; }
  const seg = path.join(B, id + '.seg.wav'), stale = !fs.existsSync(seg) || fs.statSync(seg).mtimeMs < fs.statSync(mod).mtimeMs || fs.statSync(seg).mtimeMs < fs.statSync(path.join(HERE, 'lib.mjs')).mtimeMs;
  let S;
  if (stale || only.includes(id) || solo === id) {
    const t0 = Date.now(), { default: arrange } = await import(mod + '?v=' + fs.statSync(mod).mtimeMs);
    S = makeSegment(id, arrange); writeWav(seg, S.L, S.R);
    console.log(`  ${id.padEnd(11)} rendered in ${((Date.now() - t0) / 1000).toFixed(1)} s (raw ${S.lufsIn.toFixed(1)} LUFS)`);
  } else S = readWav(seg);
  if (solo === id) writeWav(path.join(B, id + '.solo.wav'), S.L, S.R);
  const T = TL[id][0] - START, s0 = Math.round((T - PRE) * SR), cut = Math.round((T + BODY) * SR), last = id === ids[ids.length - 1];
  for (let i = 0; i < S.L.length; i++) {
    const j = s0 + i; if (j < 0) continue; if (j >= N) break;
    let g = 1;
    if (!last && j >= cut) { const x = (j - cut) / SR; g = 0.25 + 0.75 * Math.exp(-x / 0.03); g *= Math.max(0, 1 - x / 1.0); }
    L[j] += S.L[i] * g; R[j] += S.R[i] * g;
  }
}
if (solo) { console.log('solo written:', path.join('music/.build', solo + '.solo.wav')); process.exit(0); }
const fo = Math.round(0.6 * SR); for (let i = 0; i < fo; i++) { const g = i / fo; L[N - 1 - i] *= g; R[N - 1 - i] *= g; }
const OUT = VID > 1 ? `medley${VID}.wav` : 'medley.wav';
writeWav(path.join(HERE, OUT), L, R);
console.log(OUT, FILM.toFixed(1), 's,', lufs(L, R).toFixed(1), 'LUFS');
