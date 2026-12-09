// music/sfxgen/anime.mjs: TV-anime sound effects (the genre's own, drawn as much as heard).  node music/sfxgen/anime.mjs
// wind:   summer wind over the hill: a soft airy gust with grass rustling in it (the shot opens on blowing grass).
// impact: the apex impact frame: the anime "shakin!" hit: a boom, a bright metallic shing ringing out (inharmonic
//         partials around 2-5 kHz, a fast shimmer) and a little air.
// land:   the landing in the dust ring: a heavy soft-floored thud, a dust puff that spreads (noise opening then closing).
// zoom:   the concentration lines closing in: a rising tonal whoosh ("shuuun") and air rushing in, 0.6 s, tightening
//         into the cut.
import fs from 'node:fs'; import path from 'node:path';
import { HERE, SR, writeWav, rng, biquad } from '../lib.mjs';
const OUT = path.join(HERE, '..', 'sfx/gen'), TAU = Math.PI * 2, r = rng(4343);
const N = (s) => Math.round(s * SR);
const noise = (n) => { const x = new Float32Array(n); for (let i = 0; i < n; i++) x[i] = r() * 2 - 1; return x; };
// time-varying state-variable filter: f(tSec) -> Hz
function svf(x, f, q = 1, mode = 'bp') { let a = 0, b = 0; const y = new Float32Array(x.length); for (let i = 0; i < x.length; i++) { const fc = Math.min(SR * 0.45, Math.max(20, f(i / SR))), g = Math.tan(Math.PI * fc / SR), k = 1 / q, a1 = 1 / (1 + g * (g + k)), a2 = g * a1, a3 = g * a2, v3 = x[i] - b, v1 = a1 * a + a2 * v3, v2 = b + a2 * a + a3 * v3; a = 2 * v1 - a; b = 2 * v2 - b; y[i] = mode === 'lp' ? v2 : mode === 'hp' ? x[i] - k * v1 - v2 : v1; } return y; }
const tone = (n, f, amp) => { const o = new Float32Array(n); let ph = 0; for (let i = 0; i < n; i++) { ph += TAU * f(i / SR) / SR; o[i] = Math.sin(ph) * amp(i / SR); } return o; };
const add = (d, s, at = 0, g = 1) => { const o = N(at); for (let i = 0; i < s.length && o + i < d.length; i++) if (o + i >= 0) d[o + i] += s[i] * g; return d; };
const env = (x, fn) => { for (let i = 0; i < x.length; i++) x[i] *= fn(i / SR); return x; };
const modal = (len, modes, click = 0, clickF = 4000) => { const n = N(len), o = new Float32Array(n); for (const [f, a, d] of modes) { const w = TAU * f / SR, ph = r() * TAU; for (let i = 0; i < n; i++) o[i] += Math.sin(w * i + ph) * a * Math.exp(-i / (d * SR)); } if (click) add(o, env(svf(noise(N(0.006)), () => clickF, 0.8), (t) => Math.exp(-t / 0.0012)), 0, click); for (let i = 0; i < Math.min(n, 24); i++) o[i] *= i / 24; return o; };
function save(name, L, R = L, peakDb = -3, hp = 60) { R = R === L ? Float32Array.from(L) : R; L = biquad(L, 'hp', hp); R = biquad(R, 'hp', hp);
  let pk = 0; for (const X of [L, R]) for (const v of X) pk = Math.max(pk, Math.abs(v)); const g = Math.pow(10, peakDb / 20) / (pk || 1), fo = N(0.012); for (const X of [L, R]) for (let i = 0; i < X.length; i++) X[i] *= g * Math.min(1, (X.length - 1 - i) / fo); fs.mkdirSync(OUT, { recursive: true }); writeWav(path.join(OUT, name), L, R); console.log('  sfx/gen/' + name); }
{ const len = 0.9, L = new Float32Array(N(len)), R = new Float32Array(N(len)), sh = (t) => Math.sin(Math.PI * Math.min(1, t / len)) ** 1.5;
  for (const [X, s] of [[L, 0], [R, 1]]) {
    const air = svf(noise(N(len)), (t) => 700 + 900 * sh(t) + 150 * Math.sin(t * 17 + s), 0.7); env(air, sh); add(X, air, 0, 1);
    for (let k = 0; k < 220; k++) { const t = r() * len; add(X, env(svf(noise(N(0.01)), () => 3000 + r() * 4000, 2), (u) => Math.exp(-u / 0.0015)), t, 0.25 * sh(t)); }  // grass blades
  }
  save('anime-wind.wav', L, R, -4, 150); }
{ const len = 1.1, L = new Float32Array(N(len)), R = new Float32Array(N(len));
  const boom = tone(N(0.5), (t) => 45 + 90 * Math.exp(-t / 0.03), (t) => Math.min(1, t / 0.002) * Math.exp(-t / 0.12));
  for (const [X, s] of [[L, 0], [R, 1]]) {
    add(X, boom, 0, 1.1);
    add(X, modal(len, [[2210 + s * 7, 0.5, 0.35], [3380 - s * 9, 0.45, 0.3], [4720 + s * 11, 0.35, 0.25], [6150, 0.2, 0.18], [2870 + s * 5, 0.3, 0.4]], 0.8, 5000), 0.004, 0.55);
    const air = svf(noise(N(0.4)), (t) => 5000 - 3000 * t, 0.8); env(air, (t) => Math.min(1, t / 0.003) * Math.exp(-t / 0.08)); add(X, air, 0, 0.5);
  }
  save('anime-impact.wav', L, R, -3, 35); }
{ const len = 0.8, L = new Float32Array(N(len)), R = new Float32Array(N(len));
  const thud = tone(N(0.4), (t) => 55 + 60 * Math.exp(-t / 0.025), (t) => Math.min(1, t / 0.002) * Math.exp(-t / 0.09));
  for (const [X, s] of [[L, 0], [R, 1]]) {
    add(X, thud, 0, 1);
    add(X, env(svf(noise(N(0.05)), () => 350, 1), (t) => Math.exp(-t / 0.012)), 0, 0.8);
    const dust = svf(noise(N(0.7)), (t) => 500 + 2200 * Math.exp(-t / 0.18), 0.6); env(dust, (t) => Math.min(1, t / 0.02) * Math.exp(-t / 0.2)); add(X, dust, 0.01 + s * 0.006, 0.45);
  }
  save('anime-land.wav', L, R, -3, 35); }
{ const len = 0.65, L = new Float32Array(N(len)), R = new Float32Array(N(len)), sh = (t) => Math.pow(Math.min(1, t / 0.58), 2.2) * (t > 0.6 ? Math.exp(-(t - 0.6) / 0.01) : 1);
  for (const [X, s] of [[L, 0], [R, 1]]) {
    const ton = tone(N(len), (t) => 300 * Math.pow(2, 2.5 * t / 0.6) * (1 + 0.004 * s), sh); add(X, ton, 0, 0.35);
    const ton2 = tone(N(len), (t) => 450 * Math.pow(2, 2.5 * t / 0.6) * (1 - 0.003 * s), sh); add(X, ton2, 0, 0.18);
    const air = svf(noise(N(len)), (t) => 600 * Math.pow(2, 3 * t / 0.6), 1.4); env(air, sh); add(X, air, 0, 0.9);
  }
  save('anime-zoom.wav', L, R, -3, 150); }
