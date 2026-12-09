// 11 Pixel-art city at dusk (scene 31.5 -> 34.5). 16-bit platformer chiptune, pure chip synthesis: two pulse
// channels (lead 25 % + an echo channel 12.5 %), a 50 % pulse playing frame-rate arpeggio chords, the stepped
// triangle bass bouncing octaves, noise drums (kick = triangle pitch sweep + noise, snare, hats, crash).
// 160 bpm, 8 beats (beat = 0.375 s), D dorian. Mechanical timing on purpose (no humanise: the genre is a sequencer).
// Picture: walk 0.12-0.96, crouch 0.96, take-off 1.06, LANDING 1.50 (= beat 4: crash + bass drop), the light wave
// and the neon sign stutter 1.6-1.9 (a sparkle arp climbs with the wave), stitch transition 2.4-3.0 (level-clear run).
import { SR } from '../lib.mjs';

export default function (S) {
  const { n } = S; S.bpm(160);
  const q = S.b(1), e = q / 2, s16 = q / 4, s32 = q / 8;
  const P = S.synth;

  // ---------- lead: the Clawd motif, then the answer after the landing ----------
  const LEAD = [
    [0, e, 'D5'], [e, e, 'A5'], [q, q, 'G5'], [2 * q, 2 * q - 0.03, 'B5', 1],        // motif: B held with vibrato over the walk/leap
    [4 * q, e, 'B5'], [4 * q + e, e, 'A5'], [5 * q, q, 'G5'], [6 * q, q, 'E5'], [7 * q, q, 'D5', 1], // answer from the landing
  ];
  for (const [t, d, m, vib] of LEAD) {
    P.pulse(n(m), t, d, 1, { duty: 0.25, vib: vib ? 0.012 : 0, dec: 0.2, sus: 0.75, gain: 0.2, pan: -0.08 });
    P.pulse(n(m), t + s16 * 1.5, d, 0.34, { duty: 0.125, vib: vib ? 0.012 : 0, dec: 0.2, sus: 0.6, gain: 0.2, pan: 0.3 }); // NES echo trick
  }
  // grace pickup into the landing (a quick slide up from G#5 to the B, like a jump arc in the melody)
  P.pulse(n('G#5'), 4 * q - s32, s32, 0.8, { duty: 0.25, slide: 3, gain: 0.18, pan: -0.08 });

  // ---------- arpeggio chords: 50 % pulse, one note per 2 frames (33 ms), restruck on a syncopated 8th grid ----------
  const CH = [[0, 2, 'D4 F4 A4'], [2, 4, 'G4 B4 D5'], [4, 6, 'E4 G4 B4'], [6, 7, 'A4 C#5 E5'], [7, 8, 'A4 D5 E5']];
  const HITS = [0, 0.5, 1.5, 2, 2.5, 3.5, 4, 4.5, 5.5, 6, 6.5, 7.5]; // in beats: the "x.x.xx.x" platformer comp
  for (const hb of HITS) {
    const c = CH.find(([a, z]) => hb >= a && hb < z), notes = S.ns(c[2]), len = (hb % 1 === 0.5 && HITS.includes(hb + 0.5)) ? e : q * 0.9;
    for (let k = 0, t = hb * q; t < hb * q + len; k++, t += 1 / 30) {
      const age = t - hb * q, v = Math.max(0.25, Math.exp(-age / 0.22));
      P.pulse(notes[k % 3], t, 1 / 30, v, { duty: 0.5, dec: 1, sus: 1, rel: 0.002, gain: 0.075, pan: 0.18 });
    }
  }

  // ---------- triangle bass: octave bounce in 8ths, a little walk-up into each chord ----------
  const BASS = S.ns('D2 D3 D2 D3 G2 G3 G2 F#2 E1 E2 E2 G2 A2 A3 A2 C#3');   // E1 on beat 4 = the landing drop
  BASS.forEach((m, i) => P.tri(m, i * e, e * 0.82, 1, { gain: 0.36 }));

  // ---------- noise drums ----------
  const kick = (t, v = 1) => { // NES-style kick: a fast triangle-ish pitch sweep + a short noise click
    const N = Math.round(0.12 * SR), o = new Float32Array(N); let ph = 0;
    for (let i = 0; i < N; i++) { const tt = i / SR, f = 55 + 160 * Math.exp(-tt / 0.018); ph = (ph + f / SR) % 1; const tr = ph < 0.5 ? 4 * ph - 1 : 3 - 4 * ph; o[i] = Math.round(tr * 7.5) / 7.5 * Math.exp(-tt / 0.06) * v; }
    P.put(o, t, { gain: 0.55 }); P.noise(t, 0.03, v, { period: 6, decay: 0.008, gain: 0.25 });
  };
  const snare = (t, v = 1) => { P.noise(t, 0.16, v, { period: 1, decay: 0.07, gain: 0.32, hp: 900 }); P.tri(n('A3'), t, 0.03, v * 0.8, { gain: 0.3 }); };
  const hat = (t, v = 1, open = false) => P.noise(t, open ? 0.12 : 0.04, v, { period: 1, decay: open ? 0.05 : 0.012, gain: 0.2, hp: 7000, pan: -0.2 });
  const crash = (t, v = 1) => P.noise(t, 0.9, v, { period: 1, decay: 0.32, gain: 0.2, hp: 3500, pan: 0.15 });
  crash(0); crash(4 * q, 0.9);
  for (const kb of [0, 1.5, 2.5, 4, 5.5, 6.5]) kick(kb * q);
  for (const sb of [1, 3, 5, 7]) snare(sb * q);
  snare(7.5 * q, 0.6); snare(7.75 * q, 0.75);                                       // a two-16th pickup into the stitch
  for (let i = 0; i < 16; i++) if (i !== 0 && i !== 8) hat(i * e, i % 2 ? 0.55 : 0.85, i === 7);

  // ---------- the light wave after the landing: a 12.5 % sparkle climbing in 32nds (lamps switching on) ----------
  const SP = S.ns('B5 D6 E6 G6 A6 B6 D7 E7');
  SP.forEach((m, i) => P.pulse(m, 4 * q + s16 + i * s32, s32 * 0.9, 0.55, { duty: 0.125, dec: 0.05, sus: 0.4, gain: 0.12, pan: 0.35 }));

  // ---------- the stitch transition 2.4-3.0: a level-clear run, chord tones rising in 32nds to the next cut ----------
  const RUN = S.ns('D5 E5 F#5 A5 B5 D6 E6 F#6 A6 B6 D7 E7');
  RUN.forEach((m, i) => P.pulse(m, 6.5 * q + i * s32, s32 * 0.85, 0.35 + i * 0.03, { duty: 0.125, dec: 0.05, sus: 0.5, gain: 0.1, pan: 0.25 }));

  // a 16-bit DAC: slight sample-and-hold + 9-bit steps; no reverb at all (chips are dry)
  S.post = { crush: { bits: 9, hold: 2 }, hp: 30 };
  S.trim = 0;
}
