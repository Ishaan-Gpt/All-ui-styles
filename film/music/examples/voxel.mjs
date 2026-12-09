// 01 Voxel diorama: the opener under the title. A toy-box build: every block that lands is a pluck. Marimba ostinato
// in 16ths (blocks clicking in), glockenspiel states the Clawd motif, pizzicato strings + upright piano on the chords,
// a warm punchy kick/clap so the title lands on a real downbeat. 120 bpm, 6 beats, D dorian.
export default function (S) {
  const { b, n, ns } = S; S.bpm(120);
  const mar = S.track({ prog: 12, vol: 96, pan: -0.25, rev: 35 });          // marimba
  const glk = S.track({ prog: 9, vol: 92, pan: 0.2, rev: 60 });             // glockenspiel
  const pno = S.track({ prog: 0, vol: 84, pan: 0.1, rev: 45 });             // piano
  const piz = S.track({ prog: 45, vol: 92, pan: -0.1, rev: 40 });           // pizzicato strings
  const bas = S.track({ prog: 32, vol: 104, pan: 0, rev: 15 });             // upright bass
  const dr = S.track({ drums: true, prog: 8, vol: 110, rev: 25 });          // room kit
  // chords: Dm(add9) | G/B (the dorian IV) | Em7 -> A7sus
  const CH = [[0, 2, ns('D3 A3 E4 F4'), 'D2'], [2, 4, ns('B2 G3 D4 B4'), 'G2'], [4, 5, ns('E3 B3 D4 G4'), 'E2'], [5, 6, ns('A2 G3 D4 E4'), 'A2']];
  for (const [s0, s1, c, root] of CH) {
    pno.chord(b(s0), b(s1 - s0) - 0.03, c, S.vel(68), 0.012);
    bas.note(b(s0), b(1) - 0.05, n(root), S.vel(100)); bas.note(b(s0 + 0.75), b(0.25), n(root) + 12, S.vel(70));
    if (s1 - s0 > 1) bas.note(b(s0 + 1), b(1) - 0.05, n(root) + 7, S.vel(88));
  }
  // marimba 16ths: blocks clicking into place (broken chord, accents on the beat)
  for (let i = 0; i < 24; i++) {
    const beat = i / 4, c = CH.find(([a, z]) => beat >= a && beat < z)[2], m = c[(i * 3) % c.length] + 12;
    mar.note(b(beat) + S.hum(0.004), b(0.25), m, S.vel(i % 4 === 0 ? 96 : 66, 8));
  }
  // the motif on glockenspiel (doubled by pizzicato an octave down), answer fragment on 4-6
  const mot = [[0, 0.5, 'D6'], [0.5, 0.5, 'A6'], [1, 1, 'G6'], [2, 2, 'B6'], [4, 0.5, 'B6'], [4.5, 0.5, 'A6'], [5, 0.5, 'G6'], [5.5, 0.5, 'E6']];
  for (const [t, d, m] of mot) { glk.note(b(t), b(d), n(m), S.vel(100, 6)); piz.note(b(t) + 0.006, b(d), n(m) - 24, S.vel(84, 6)); }
  // drums: downbeat kick + crash for the title, clap on 2 and 4, shaker 8ths, a tom fill into the blueprint cut
  dr.note(0, 0.3, 36, 120).note(0, 1.5, 49, 92).note(0, 0.2, 39, 70);
  for (const k of [1, 2, 3, 4, 5]) dr.note(b(k), 0.2, 36, S.vel(k % 2 ? 84 : 104, 6));
  for (const k of [1, 3]) dr.note(b(k), 0.2, 39, S.vel(96, 6));
  for (let i = 0; i < 12; i++) dr.note(b(i / 2), 0.1, 70, S.vel(i % 2 ? 60 : 44, 8));
  dr.note(b(5), 0.15, 48, 96).note(b(5.25), 0.15, 47, 100).note(b(5.5), 0.15, 45, 104).note(b(5.75), 0.15, 43, 110);
  S.fluid.room = 0.55; S.trim = 0.5;
}
