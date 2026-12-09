// music/lib.mjs: the medley engine. Each style is a 3 s arrangement of the same Moovi theme in that medium's own
// musical idiom, played on real sampled instruments (MuseScore General, MIT, via fluidsynth) plus code synths where
// the genre IS synthesis (chiptune, gamelan bronze, analog synth, vinyl, rain, fire).
//
// A style module (music/styles/<id>.mjs) exports default function arrange(S) and uses the S api (see makeSegment):
//   S.bpm(120)                         sets the beat for S.b(n) -> seconds (n beats from the downbeat)
//   const k = S.track({ prog, bank, drums, vol, pan, rev, cho })   a sampled instrument (GM program number)
//   k.note(t, durSec, midi, vel 0..127)   k.chord(t, d, [midis], vel, strumSec)   k.cc(t, ctl, v)   k.bend(t, semis)
//   S.synth.<fn>(...)                   code instruments writing into the segment (see synth below)
//   S.post = { lp, hp, crush, sat, radio, vinyl, ... }   S.fluid = { room, damp, level, width }   S.trim = dB
// Times are seconds from the style's first frame (0 = the cut). The segment renders [-PRE, 3 + TAIL).
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

export const HERE = path.dirname(fileURLToPath(import.meta.url));
export const SR = 48000, PRE = 0.5, BODY = 3.0, TAIL = 2.0, LEN = PRE + BODY + TAIL;
export const SF = fs.existsSync('/usr/share/sounds/sf3/MuseScore_General_Full.sf3') ? '/usr/share/sounds/sf3/MuseScore_General_Full.sf3' : '/usr/share/sounds/sf2/FluidR3_GM.sf2';
const TAU = Math.PI * 2;
export const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);

// ---------- seeded randomness ----------
export function rng(seed) { let a = seed | 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

// ---------- note names: n('D4') = 62; scale helpers ----------
const NN = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
export function n(s) { const m = /^([A-G])(#|b)?(-?\d)$/.exec(s); if (!m) throw new Error('bad note ' + s); return 12 * (+m[3] + 1) + NN[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0); }
export const ns = (str) => str.trim().split(/\s+/).map(n);

// ---------- the Moovi theme (D dorian) ----------
// motif: D5 A5 G5 B5 (eighth, eighth, quarter, half) = a leap up, a step back, the dorian raised 6th as a question.
// answer: B5 A5 G5 E5 D5 (home). Every style quotes it (any rhythm, mode or register the genre wants).
export const THEME = { motif: ns('D5 A5 G5 B5'), motifBeats: [0.5, 0.5, 1, 2], answer: ns('B5 A5 G5 E5 D5') };

// =====================================================================================
// MIDI (SMF type 1). 120 bpm meta, 480 ppq -> 960 ticks per second; all times are given in seconds.
// =====================================================================================
function vlq(v) { const b = [v & 0x7f]; while ((v >>= 7)) b.unshift((v & 0x7f) | 0x80); return b; }
function writeMidi(file, tracks, endSec) {
  const TPS = 960, tick = (s) => Math.max(0, Math.round((s + PRE) * TPS));
  const chunks = [];
  const hdr = Buffer.alloc(14); hdr.write('MThd', 0); hdr.writeUInt32BE(6, 4); hdr.writeUInt16BE(1, 8); hdr.writeUInt16BE(tracks.length + 1, 10); hdr.writeUInt16BE(480, 12); chunks.push(hdr);
  const trk = (ev) => {
    ev.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const out = []; let last = 0;
    for (const [tk, , bytes] of ev) { out.push(...vlq(tk - last), ...bytes); last = tk; }
    out.push(0, 0xff, 0x2f, 0);
    const h = Buffer.alloc(8); h.write('MTrk', 0); h.writeUInt32BE(out.length, 4); chunks.push(h, Buffer.from(out));
  };
  trk([[0, 0, [0xff, 0x51, 3, 0x07, 0xa1, 0x20]], [tick(endSec), 0, [0xff, 0x01, 3, 0x65, 0x6e, 0x64]]]);
  for (const T of tracks) {
    const ch = T.ch, ev = [];
    ev.push([0, 0, [0xb0 | ch, 0, T.drums ? 0 : (T.bank || 0)]], [0, 0, [0xb0 | ch, 32, 0]], [0, 1, [0xc0 | ch, T.prog || 0]]);
    ev.push([0, 2, [0xb0 | ch, 7, T.vol ?? 100]], [0, 2, [0xb0 | ch, 10, Math.round(64 + (T.pan ?? 0) * 63)]], [0, 2, [0xb0 | ch, 91, T.rev ?? 40]], [0, 2, [0xb0 | ch, 93, T.cho ?? 0]], [0, 2, [0xb0 | ch, 11, 127]]);
    ev.push([0, 2, [0xb0 | ch, 101, 0]], [0, 2, [0xb0 | ch, 100, 0]], [0, 2, [0xb0 | ch, 6, 12]], [0, 2, [0xb0 | ch, 38, 0]]); // bend range 12
    for (const c of T.ccs) ev.push([tick(c.t), 3, [0xb0 | ch, c.c, Math.max(0, Math.min(127, Math.round(c.v)))]]);
    for (const b of T.bends) { const v = Math.max(0, Math.min(16383, Math.round(8192 + b.s / 12 * 8191))); ev.push([tick(b.t), 3, [0xe0 | ch, v & 0x7f, v >> 7]]); }
    for (const x of T.notes) {
      const on = tick(x.t), off = Math.max(on + 1, tick(x.t + x.d));
      ev.push([on, 5, [0x90 | ch, x.n, Math.max(1, Math.min(127, Math.round(x.v)))]], [off, 4, [0x80 | ch, x.n, 0]]);
    }
    trk(ev);
  }
  fs.writeFileSync(file, Buffer.concat(chunks));
}

// =====================================================================================
// WAV io (16/24/32-bit int, 32-bit float)
// =====================================================================================
export function readWav(file) {
  const b = fs.readFileSync(file); let o = 12, fmt = null, data = null;
  while (o + 8 <= b.length) { const id = b.toString('ascii', o, o + 4), sz = b.readUInt32LE(o + 4); if (id === 'fmt ') fmt = { tag: b.readUInt16LE(o + 8), ch: b.readUInt16LE(o + 10), sr: b.readUInt32LE(o + 12), bits: b.readUInt16LE(o + 22) }; if (id === 'data') data = b.subarray(o + 8, o + 8 + sz); o += 8 + sz + (sz & 1); }
  const bps = fmt.bits / 8, n = Math.floor(data.length / (bps * fmt.ch)), L = new Float32Array(n), R = new Float32Array(n);
  const rd = (i) => fmt.tag === 3 ? data.readFloatLE(i) : fmt.bits === 16 ? data.readInt16LE(i) / 32768 : fmt.bits === 24 ? data.readIntLE(i, 3) / 8388608 : data.readInt32LE(i) / 2147483648;
  for (let i = 0; i < n; i++) { const p = i * bps * fmt.ch; L[i] = rd(p); R[i] = fmt.ch > 1 ? rd(p + bps) : L[i]; }
  return { L, R, sr: fmt.sr };
}
export function writeWav(file, L, R, bits = 24) {
  const n = L.length, bps = bits / 8, bytes = n * 2 * bps, buf = Buffer.alloc(44 + bytes);
  buf.write('RIFF', 0); buf.writeUInt32LE(36 + bytes, 4); buf.write('WAVE', 8); buf.write('fmt ', 12); buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22); buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 2 * bps, 28); buf.writeUInt16LE(2 * bps, 32); buf.writeUInt16LE(bits, 34);
  buf.write('data', 36); buf.writeUInt32LE(bytes, 40);
  const mx = bits === 16 ? 32767 : 8388607; let o = 44;
  for (let i = 0; i < n; i++) for (const X of [L, R]) { const v = Math.round(Math.max(-1, Math.min(1, X[i])) * mx); if (bits === 16) buf.writeInt16LE(v, o); else buf.writeIntLE(v, o, 3); o += bps; }
  fs.writeFileSync(file, buf);
}

// =====================================================================================
// DSP
// =====================================================================================
export function biquad(x, type, f, q = 0.707, gainDb = 0) {
  const w = TAU * Math.min(f, SR * 0.45) / SR, cs = Math.cos(w), sn = Math.sin(w), al = sn / (2 * q), A = Math.pow(10, gainDb / 40);
  let b0, b1, b2, a0, a1, a2;
  if (type === 'lp') { b0 = (1 - cs) / 2; b1 = 1 - cs; b2 = b0; a0 = 1 + al; a1 = -2 * cs; a2 = 1 - al; }
  else if (type === 'hp') { b0 = (1 + cs) / 2; b1 = -(1 + cs); b2 = b0; a0 = 1 + al; a1 = -2 * cs; a2 = 1 - al; }
  else if (type === 'bp') { b0 = al; b1 = 0; b2 = -al; a0 = 1 + al; a1 = -2 * cs; a2 = 1 - al; }
  else if (type === 'peak') { b0 = 1 + al * A; b1 = -2 * cs; b2 = 1 - al * A; a0 = 1 + al / A; a1 = -2 * cs; a2 = 1 - al / A; }
  else if (type === 'ls') { const s = 2 * Math.sqrt(A) * al; b0 = A * ((A + 1) - (A - 1) * cs + s); b1 = 2 * A * ((A - 1) - (A + 1) * cs); b2 = A * ((A + 1) - (A - 1) * cs - s); a0 = (A + 1) + (A - 1) * cs + s; a1 = -2 * ((A - 1) + (A + 1) * cs); a2 = (A + 1) + (A - 1) * cs - s; }
  else if (type === 'hs') { const s = 2 * Math.sqrt(A) * al; b0 = A * ((A + 1) + (A - 1) * cs + s); b1 = -2 * A * ((A - 1) + (A + 1) * cs); b2 = A * ((A + 1) + (A - 1) * cs - s); a0 = (A + 1) - (A - 1) * cs + s; a1 = 2 * ((A - 1) - (A + 1) * cs); a2 = (A + 1) - (A - 1) * cs - s; }
  const B = [b0 / a0, b1 / a0, b2 / a0], Aa = [a1 / a0, a2 / a0], y = new Float32Array(x.length);
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  for (let i = 0; i < x.length; i++) { const v = B[0] * x[i] + B[1] * x1 + B[2] * x2 - Aa[0] * y1 - Aa[1] * y2; x2 = x1; x1 = x[i]; y2 = y1; y1 = v; y[i] = v; }
  return y;
}
export const stereo = (fn) => (S) => ({ L: fn(S.L), R: fn(S.R) });
// freeverb-style room on a stereo pair; returns the wet signal only
export function reverb(L, R, { room = 0.84, damp = 0.4, pre = 0.02, hp = 180, lp = 7000 } = {}) {
  const n = L.length, sc = SR / 44100, CT = [1116, 1188, 1277, 1356, 1422, 1491, 1557, 1617], AT = [556, 441, 341, 225];
  const mkC = (sp) => CT.map((l) => ({ b: new Float32Array(Math.round((l + sp) * sc)), i: 0, f: 0 })), mkA = (sp) => AT.map((l) => ({ b: new Float32Array(Math.round((l + sp) * sc)), i: 0 }));
  const cl = mkC(0), cr = mkC(23), al = mkA(0), ar = mkA(23), oL = new Float32Array(n), oR = new Float32Array(n), pd = Math.round(pre * SR);
  let mono = new Float32Array(n); for (let i = 0; i < n; i++) mono[i] = (L[i] + R[i]) * 0.5;
  mono = biquad(biquad(mono, 'hp', hp), 'lp', lp);
  for (let i = 0; i < n; i++) {
    const x = (i >= pd ? mono[i - pd] : 0) * 0.03; let l = 0, r = 0;
    for (let k = 0; k < 8; k++) {
      let c = cl[k], y = c.b[c.i]; c.f = y * (1 - damp) + c.f * damp; c.b[c.i] = x + c.f * room; if (++c.i >= c.b.length) c.i = 0; l += y;
      c = cr[k]; y = c.b[c.i]; c.f = y * (1 - damp) + c.f * damp; c.b[c.i] = x + c.f * room; if (++c.i >= c.b.length) c.i = 0; r += y;
    }
    for (let k = 0; k < 4; k++) { let A = al[k], y = A.b[A.i]; A.b[A.i] = l + y * 0.5; if (++A.i >= A.b.length) A.i = 0; l = y - l; A = ar[k]; y = A.b[A.i]; A.b[A.i] = r + y * 0.5; if (++A.i >= A.b.length) A.i = 0; r = y - r; }
    oL[i] = l; oR[i] = r;
  }
  return { L: oL, R: oR };
}
// BS.1770 integrated loudness over [s0, s1) samples
export function lufs(L, R, s0 = 0, s1 = L.length) {
  L = L.subarray(s0, s1); R = R.subarray(s0, s1);
  const k = (x) => { const a = [1.53512485958697, -2.69169618940638, 1.19839281085285], b = [-1.69065929318241, 0.73248077421585]; let x1 = 0, x2 = 0, y1 = 0, y2 = 0; const y = new Float32Array(x.length); for (let i = 0; i < x.length; i++) { const v = a[0] * x[i] + a[1] * x1 + a[2] * x2 - b[0] * y1 - b[1] * y2; x2 = x1; x1 = x[i]; y2 = y1; y1 = v; y[i] = v; } let p1 = 0, p2 = 0, q1 = 0, q2 = 0; const z = new Float32Array(x.length); for (let i = 0; i < y.length; i++) { const v = y[i] - 2 * p1 + p2 + 1.99004745483398 * q1 - 0.99007225036621 * q2; p2 = p1; p1 = y[i]; q2 = q1; q1 = v; z[i] = v; } return z; };
  const l = k(L), r = k(R), blk = Math.round(0.4 * SR), hop = Math.round(0.1 * SR), zs = [];
  for (let s = 0; s + blk <= l.length; s += hop) { let e = 0; for (let i = s; i < s + blk; i++) e += l[i] * l[i] + r[i] * r[i]; zs.push(e / blk); }
  const Lk = (e) => -0.691 + 10 * Math.log10(e + 1e-20);
  let g = zs.filter((e) => Lk(e) > -70); if (!g.length) return -70; const m1 = g.reduce((a, b) => a + b, 0) / g.length;
  g = g.filter((e) => Lk(e) > Lk(m1) - 10); return Lk(g.reduce((a, b) => a + b, 0) / g.length);
}

// =====================================================================================
// code synths: each writes into a stereo bus { L, R } at segment time t (seconds from the cut)
// =====================================================================================
function makeSynth(bus, rand) {
  const at = (t) => Math.round((t + PRE) * SR);
  const put = (buf, t, { gain = 1, pan = 0 } = {}) => {
    const a = (Math.max(-1, Math.min(1, pan)) + 1) * Math.PI / 4, gl = Math.cos(a) * Math.SQRT2 * gain, gr = Math.sin(a) * Math.SQRT2 * gain, s0 = at(t);
    for (let i = 0; i < buf.length; i++) { const j = s0 + i; if (j < 0) continue; if (j >= bus.L.length) break; bus.L[j] += buf[i] * gl; bus.R[j] += buf[i] * gr; }
  };
  const env = (n, a, d, s, r, on) => { const e = new Float32Array(n), na = Math.max(1, a * SR), non = Math.max(na, on * SR), nr = Math.max(1, r * SR); for (let i = 0; i < n; i++) { let v = i < na ? i / na : s + (1 - s) * Math.exp(-(i - na) / Math.max(1, d * SR)); if (i > non) v *= Math.max(0, 1 - (i - non) / nr); e[i] = v; } return e; };
  const blep = (t, dt) => t < dt ? (t /= dt, t + t - t * t - 1) : t > 1 - dt ? (t = (t - 1) / dt, t * t + t + t + 1) : 0;
  const sawb = (ph, dt) => 2 * ph - 1 - blep(ph, dt);
  const nz = () => rand() * 2 - 1;
  const S = {
    put, nz,
    // NES/16-bit pulse (duty 0.125/0.25/0.5), with optional vibrato and pitch slide (semis over the note)
    pulse(m, t, d, vel = 1, { duty = 0.25, vib = 0, slide = 0, rel = 0.03, dec = 0.15, sus = 0.7, gain = 0.22, pan = 0, steps = 15 } = {}) {
      const n = Math.round((d + rel) * SR), e = env(n, 0.002, dec, sus, rel, d), o = new Float32Array(n); let ph = 0;
      for (let i = 0; i < n; i++) { const tt = i / SR, f = mtof(m + slide * Math.min(1, tt / d)) * (1 + vib * Math.sin(TAU * 6 * tt) * Math.min(1, tt / 0.15)), dt = f / SR; ph += dt; if (ph >= 1) ph -= 1; let p2 = ph + duty; if (p2 >= 1) p2 -= 1; const v = sawb(ph, dt) - sawb(p2, dt); o[i] = Math.round(e[i] * steps) / steps * v * vel; }
      put(o, t, { gain, pan });
    },
    tri(m, t, d, vel = 1, { gain = 0.35, pan = 0 } = {}) { // NES triangle: 4-bit stepped
      const n = Math.round((d + 0.01) * SR), o = new Float32Array(n), f = mtof(m); let ph = 0;
      for (let i = 0; i < n; i++) { ph = (ph + f / SR) % 1; const v = ph < 0.5 ? 4 * ph - 1 : 3 - 4 * ph; o[i] = Math.round(v * 7.5) / 7.5 * vel * (i > n - 480 ? (n - i) / 480 : 1); }
      put(o, t, { gain, pan });
    },
    noise(t, d, vel = 1, { period = 1, decay = 0.05, gain = 0.25, pan = 0, lp = 0, hp = 0 } = {}) { // chip noise / hats
      const n = Math.round(d * SR); let o = new Float32Array(n), h = 0;
      for (let i = 0; i < n; i++) { if (i % Math.max(1, Math.round(period)) === 0) h = nz(); o[i] = h * Math.exp(-i / (decay * SR)) * vel; }
      if (hp) o = biquad(o, 'hp', hp); if (lp) o = biquad(o, 'lp', lp); put(o, t, { gain, pan });
    },
    // bronze gamelan bar (saron/gender) with ombak beating: a pair of slightly detuned inharmonic strikes
    bronze(m, t, vel = 1, { decay = 1.4, gain = 0.3, pan = 0, ombak = 6, damp = 0 } = {}) {
      const f = mtof(m), len = Math.min(decay * 5, 6), n = Math.round(len * SR), o = new Float32Array(n);
      const P = [[1, 1, 1], [2.76, 0.35, 0.45], [5.4, 0.12, 0.2], [8.93, 0.05, 0.1]];
      for (const [r, a, dk] of P) for (const det of [0, ombak]) { const fr = f * r + det * r * 0.5; if (fr > 15000) continue; const w = TAU * fr / SR, tau = decay * dk * SR; for (let i = 0; i < n; i++) o[i] += Math.sin(w * i) * a * 0.5 * Math.exp(-i / tau); }
      for (let i = 0; i < Math.min(n, 300); i++) o[i] += nz() * 0.25 * (1 - i / 300) * vel; // mallet click
      if (damp) for (let i = Math.round(damp * SR); i < n; i++) o[i] *= Math.exp(-(i - damp * SR) / (0.04 * SR));
      for (let i = 0; i < n; i++) o[i] *= vel * Math.min(1, i / 24); put(o, t, { gain, pan });
    },
    // gong (ageng / kempul): low, slow bloom, long beating
    gong(m, t, vel = 1, { decay = 5, gain = 0.5, pan = 0 } = {}) {
      const f = mtof(m), n = Math.round(Math.min(decay * 1.6, TAIL + BODY) * SR), o = new Float32Array(n);
      const P = [[1, 1, 1, 0.7], [1.003, 0.8, 1, 0], [2.01, 0.35, 0.6, 0.3], [2.43, 0.25, 0.5, 0.6], [3.0, 0.12, 0.35, 0.9], [4.1, 0.06, 0.25, 1.2]];
      for (const [r, a, dk, bloom] of P) { const w = TAU * f * r / SR, tau = decay * dk * SR, bl = bloom * 0.08 * SR; for (let i = 0; i < n; i++) o[i] += Math.sin(w * i) * a * Math.exp(-i / tau) * (bl ? 1 - Math.exp(-i / bl) : 1); }
      for (let i = 0; i < n; i++) o[i] *= vel * 0.5 * Math.min(1, i / 96); put(o, t, { gain, pan });
    },
    // FM bell / celesta / tine
    fm(m, t, vel = 1, { ratio = 3.5, index = 2, decay = 1.2, gain = 0.25, pan = 0, attack = 0.001 } = {}) {
      const f = mtof(m), n = Math.round(Math.min(decay * 5, 5) * SR), o = new Float32Array(n), w = TAU * f / SR;
      for (let i = 0; i < n; i++) { const tt = i / SR, I = index * Math.exp(-tt / (decay * 0.3)); o[i] = Math.sin(w * i + I * Math.sin(w * ratio * i)) * Math.exp(-tt / decay) * Math.min(1, tt / attack) * vel; }
      put(o, t, { gain, pan });
    },
    // analog poly saw (supersaw, n voices, detune cents) through a resonant lowpass with an envelope sweep
    saw(midis, t, d, vel = 1, { voices = 5, detune = 14, cutoff = 1800, envAmt = 3000, q = 1.2, a = 0.01, dec = 0.3, sus = 0.6, rel = 0.25, gain = 0.12, pan = 0, width = 0.6 } = {}) {
      midis = [].concat(midis); const n = Math.round((d + rel) * SR), e = env(n, a, dec, sus, rel, d);
      for (const side of [-1, 1]) {
        let o = new Float32Array(n);
        for (const m of midis) for (let v = 0; v < voices; v++) { const c = (v - (voices - 1) / 2) / Math.max(1, (voices - 1) / 2) * detune + side * 3, f = mtof(m) * Math.pow(2, c / 1200), dt = f / SR; let ph = rand(); for (let i = 0; i < n; i++) { ph += dt; if (ph >= 1) ph -= 1; o[i] += sawb(ph, dt) / voices; } }
        // time-varying SVF lowpass
        let ic1 = 0, ic2 = 0; const out = new Float32Array(n);
        for (let i = 0; i < n; i++) { const fc = Math.min(SR * 0.45, cutoff + envAmt * Math.exp(-i / (dec * SR))), g = Math.tan(Math.PI * fc / SR), k = 1 / q, a1 = 1 / (1 + g * (g + k)), a2 = g * a1, a3 = g * a2, v3 = o[i] - ic2, v1 = a1 * ic1 + a2 * v3, v2 = ic2 + a2 * ic1 + a3 * v3; ic1 = 2 * v1 - ic1; ic2 = 2 * v2 - ic2; out[i] = v2 * e[i] * vel; }
        put(out, t, { gain: gain * (side < 0 ? 1 : 1), pan: Math.max(-1, Math.min(1, pan + side * width)) });
      }
    },
    // sine sub / 808-style bass with pitch drop
    sub(m, t, d, vel = 1, { drop = 0, dropTime = 0.05, gain = 0.4, rel = 0.05 } = {}) {
      const n = Math.round((d + rel) * SR), o = new Float32Array(n); let ph = 0;
      for (let i = 0; i < n; i++) { const tt = i / SR, f = mtof(m + drop * Math.exp(-tt / dropTime)); ph += TAU * f / SR; o[i] = Math.tanh(Math.sin(ph) * 1.4) * vel * Math.min(1, i / 48) * (i > (d * SR) ? Math.max(0, 1 - (i - d * SR) / (rel * SR)) : 1); }
      put(o, t, { gain });
    },
    // beds: vinyl crackle, rain on a window, oil-lamp/fire crackle, tape hiss, room tone. t0..t1 seconds.
    vinyl(t0, t1, { gain = 0.12, pops = 9 } = {}) { const n = Math.round((t1 - t0) * SR); let o = new Float32Array(n); for (let i = 0; i < n; i++) o[i] = nz() * 0.05; o = biquad(biquad(o, 'bp', 1600, 0.4), 'lp', 5000); for (let k = 0; k < (t1 - t0) * pops; k++) { const p = Math.floor(rand() * (n - 200)), a = 0.3 + rand() * 0.9; for (let i = 0; i < 60; i++) o[p + i] += (i < 2 ? a : a * Math.exp(-i / 6) * nz()); } put(o, t0, { gain }); },
    rain(t0, t1, { gain = 0.2, density = 380 } = {}) { const n = Math.round((t1 - t0) * SR); let o = new Float32Array(n); for (let i = 0; i < n; i++) o[i] = nz(); o = biquad(biquad(o, 'hp', 400), 'lp', 6000); for (let i = 0; i < n; i++) o[i] *= 0.18; for (let k = 0; k < (t1 - t0) * density; k++) { const p = Math.floor(rand() * (n - 800)), f = 2500 + rand() * 4500, a = 0.05 + rand() * 0.25; for (let i = 0; i < 700; i++) o[p + i] += Math.sin(TAU * f * (1 + i / 1500) * i / SR) * a * Math.exp(-i / 90); } const fl = Math.min(n, 0.15 * SR); for (let i = 0; i < fl; i++) { o[i] *= i / fl; o[n - 1 - i] *= i / fl; } put(o, t0, { gain }); },
    fire(t0, t1, { gain = 0.2, crackles = 40 } = {}) { const n = Math.round((t1 - t0) * SR); let o = new Float32Array(n); let lp = 0; for (let i = 0; i < n; i++) { lp += 0.02 * (nz() - lp); o[i] = lp * 0.9; } for (let k = 0; k < (t1 - t0) * crackles; k++) { const p = Math.floor(rand() * (n - 400)), a = 0.2 + rand() * 0.8, len = 20 + Math.floor(rand() * 200); for (let i = 0; i < len; i++) o[p + i] += nz() * a * Math.exp(-i / (len / 4)); } o = biquad(o, 'hp', 120); put(o, t0, { gain }); },
    hiss(t0, t1, { gain = 0.03, lp = 9000 } = {}) { const n = Math.round((t1 - t0) * SR); let o = new Float32Array(n); for (let i = 0; i < n; i++) o[i] = nz(); o = biquad(biquad(o, 'lp', lp), 'hp', 2000); put(o, t0, { gain }); },
  };
  return S;
}

// =====================================================================================
// segment build: arrange -> midi -> fluidsynth -> + synth bus -> post -> normalised stereo [-PRE, BODY+TAIL)
// =====================================================================================
export function makeSegment(id, arrange, { tmp = path.join(HERE, '.build') } = {}) {
  fs.mkdirSync(tmp, { recursive: true });
  const N = Math.round(LEN * SR), synthBus = { L: new Float32Array(N), R: new Float32Array(N) };
  let seed = 0; for (const c of id) seed = seed * 31 + c.charCodeAt(0) | 0;
  const rand = rng(seed), tracks = [];
  let beat = 0.5;
  const S = {
    id, rand, BODY, PRE, TAIL, THEME, n, ns,
    bpm(v) { beat = 60 / v; return beat; },
    b: (x) => x * beat,
    hum: (sec = 0.008) => (rand() * 2 - 1) * sec,                     // timing humanise
    vel: (v, spread = 10) => Math.max(1, Math.min(127, v + (rand() * 2 - 1) * spread)),
    track(o = {}) {
      const used = new Set(tracks.map((t) => t.ch)); let ch = o.drums ? 9 : [0, 1, 2, 3, 4, 5, 6, 7, 8, 10, 11, 12, 13, 14, 15].find((c) => !used.has(c));
      if (ch === undefined) throw new Error(id + ': out of MIDI channels');
      const T = { ch, prog: o.prog ?? 0, bank: o.bank ?? 0, drums: !!o.drums, vol: o.vol ?? 100, pan: o.pan ?? 0, rev: o.rev ?? 40, cho: o.cho ?? 0, notes: [], ccs: [], bends: [] };
      tracks.push(T);
      const api = {
        note(t, d, m, v = 90) { if (Array.isArray(m)) m.forEach((x) => api.note(t, d, x, v)); else T.notes.push({ t, d, n: typeof m === 'string' ? n(m) : m, v }); return api; },
        chord(t, d, ms, v = 85, strum = 0) { ms.forEach((m, i) => api.note(t + i * strum, d - i * strum, m, v)); return api; },
        cc(t, c, v) { T.ccs.push({ t, c, v }); return api; },
        bend(t, s) { T.bends.push({ t, s }); return api; },
        ramp(t0, t1, c, v0, v1, steps = 16) { for (let i = 0; i <= steps; i++) T.ccs.push({ t: t0 + (t1 - t0) * i / steps, c, v: v0 + (v1 - v0) * i / steps }); return api; },
      };
      return api;
    },
    synth: makeSynth(synthBus, rand),
    fluid: { room: 0.6, damp: 0.4, level: 0.7, width: 0.8, gain: 0.5 },
    post: {},
    trim: 0,           // dB after loudness normalisation (style's place in the film's dynamics)
    synthGain: 1,
  };
  arrange(S);
  let L = new Float32Array(N), R = new Float32Array(N);
  if (tracks.length) {
    const mid = path.join(tmp, id + '.mid'), wav = path.join(tmp, id + '.fs.wav');
    writeMidi(mid, tracks, BODY + TAIL);
    const F = S.fluid;
    execFileSync('fluidsynth', ['-ni', '-q', '-F', wav, '-T', 'wav', '-O', 'float', '-r', String(SR), '-g', String(F.gain),
      '-o', 'synth.reverb.active=1', '-o', `synth.reverb.room-size=${F.room}`, '-o', `synth.reverb.damp=${F.damp}`, '-o', `synth.reverb.level=${F.level}`, '-o', `synth.reverb.width=${F.width}`,
      '-o', 'synth.chorus.active=1', '-o', 'synth.polyphony=512', SF, mid], { stdio: ['ignore', 'ignore', 'inherit'] });
    const w = readWav(wav);
    for (let i = 0; i < Math.min(N, w.L.length); i++) { L[i] = w.L[i]; R[i] = w.R[i]; }
  }
  for (let i = 0; i < N; i++) { L[i] += synthBus.L[i] * S.synthGain; R[i] += synthBus.R[i] * S.synthGain; }
  ({ L, R } = applyPost(L, R, S.post, rand));
  // loudness: normalise the 3 s body to -17 LUFS, then the style's trim; soft clip guard
  const s0 = Math.round(PRE * SR), s1 = Math.round((PRE + BODY) * SR), lu = lufs(L, R, s0, s1);
  const g = Math.pow(10, (-17 + S.trim - lu) / 20);
  for (let i = 0; i < N; i++) { L[i] = Math.tanh(L[i] * g * 1.05) / 1.05; R[i] = Math.tanh(R[i] * g * 1.05) / 1.05; }
  return { L, R, lufsIn: lu };
}

// post chain: tone shaping that makes a medium sound like its era / material
export function applyPost(L, R, P, rand) {
  const chain = (x) => {
    if (P.hp) x = biquad(x, 'hp', P.hp, 0.707);
    if (P.lp) x = biquad(x, 'lp', P.lp, 0.707);
    if (P.radio) { x = biquad(biquad(x, 'hp', 280, 0.9), 'lp', 4200, 0.9); x = biquad(x, 'peak', 1800, 1, 4); }       // 1940s set / 78 rpm
    if (P.lofi) { x = biquad(biquad(x, 'lp', 7500, 0.6), 'hs', 6000, 0.7, -4); x = biquad(x, 'ls', 120, 0.7, 2); }     // dusty
    if (P.eq) for (const [type, f, q, gdb] of P.eq) x = biquad(x, type, f, q, gdb);
    if (P.sat) for (let i = 0; i < x.length; i++) x[i] = Math.tanh(x[i] * P.sat) / Math.tanh(P.sat);
    if (P.crush) { const st = Math.pow(2, P.crush.bits ?? 8), hold = P.crush.hold ?? 2; let h = 0; for (let i = 0; i < x.length; i++) { if (i % hold === 0) h = Math.round(x[i] * st) / st; x[i] = h; } }
    return x;
  };
  L = chain(L); R = chain(R);
  if (P.mono) for (let i = 0; i < L.length; i++) { const m = (L[i] + R[i]) * 0.5; L[i] = R[i] = m; }
  if (P.wow) { // tape / record wow: slow pitch wobble by a modulated read head
    const d = new Float32Array(L.length), oL = new Float32Array(L.length), oR = new Float32Array(L.length);
    for (let i = 0; i < L.length; i++) { const p = i - (0.004 + P.wow * 0.002 * Math.sin(TAU * 0.55 * i / SR)) * SR, j = Math.floor(p), f = p - j; oL[i] = j >= 0 && j + 1 < L.length ? L[j] * (1 - f) + L[j + 1] * f : 0; oR[i] = j >= 0 && j + 1 < R.length ? R[j] * (1 - f) + R[j + 1] * f : 0; }
    L = oL; R = oR;
  }
  if (P.verb) { const w = reverb(L, R, P.verb), m = P.verb.mix ?? 0.25; for (let i = 0; i < L.length; i++) { L[i] += w.L[i] * m; R[i] += w.R[i] * m; } }
  return { L, R };
}

// render a stand-alone sound effect with the code synths: renderSfx('sfx/gen/pixel-coin.wav', 0.6, (s) => s.pulse(...))
// (times inside fn are seconds from the start of the file)
export function renderSfx(file, len, fn, seed = 7) {
  const N = Math.round((len + PRE) * SR), bus = { L: new Float32Array(N), R: new Float32Array(N) };
  fn(makeSynth(bus, rng(seed)));
  const s0 = Math.round(PRE * SR); fs.mkdirSync(path.dirname(file), { recursive: true });
  writeWav(file, bus.L.subarray(s0), bus.R.subarray(s0));
}
