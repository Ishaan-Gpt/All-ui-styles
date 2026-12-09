// 07 Film noir: a smoky 1940s after-hours ballad heard through the office radio. Harmon-muted trumpet (Miles in a
// rented room) states the Clawd motif in swung eighths over a minor 6/9, piano comps rootless voicings, upright bass
// walks, brushes swirl on the snare with a feathered ride. 80 bpm swing (one bar of 4/4), D dorian/minor:
// Dm6/9 | Em7b5 | A7b9 (the dominant is left hanging, so the next cut is the resolution).
// Picture: blink 0.62; the passing car's headlights rake the room 0.85-1.85 (peak ~1.35), Clawd's eyes follow;
// blink 2.12; out at 2.4: Clawd's orange bleeds wet-in-wet into the watercolour (the piano's answer run bleeds down).
export default function (S) {
  const { b, n, ns } = S; S.bpm(80);
  const sw = (beat) => { const k = Math.floor(beat), f = beat - k; return b(k + (f === 0.5 ? 2 / 3 : f)); }; // swung 8ths
  const tpt = S.track({ prog: 59, vol: 108, pan: 0.12, rev: 55 });        // Harmon mute trumpet
  const pno = S.track({ prog: 0, vol: 86, pan: -0.2, rev: 45 });          // piano
  const bas = S.track({ prog: 32, vol: 110, pan: 0.0, rev: 25 });         // upright bass
  const dr = S.track({ drums: true, prog: 40, vol: 100, rev: 40 });       // brush kit
  const sax = S.track({ prog: 66, vol: 78, pan: -0.35, rev: 60 });        // tenor sax: a sub-tone pad under the motif

  // ---- the motif: D4 A4 | G4 | B4 (the raised 6th = the Dm6 colour, the most noir note there is) ----
  tpt.note(0.0, sw(0.5) - 0.03, n('D4'), 96);
  tpt.note(sw(0.5) + 0.01, sw(1) - sw(0.5) - 0.02, n('A4'), 88);
  tpt.note(sw(1), 0.44, n('G4'), 100);
  // B4 anticipates beat 3 (the swung "and" of 2) right on the headlights' peak, held, then a slow fall-off
  const tB = sw(1.5);
  tpt.note(tB, 1.0, n('B4'), 104);
  tpt.bend(tB, -0.6).bend(tB + 0.06, -0.3).bend(tB + 0.12, 0);                    // a scoop into it
  for (let i = 0; i < 10; i++) tpt.bend(tB + 0.3 + i * 0.06, 0.12 * Math.sin(i * 1.9) * (i / 10));    // late vibrato
  tpt.bend(tB + 0.92, -0.4).bend(tB + 0.98, -1.2).bend(tB + 1.02, 0);           // the fall at the end of the phrase
  for (let i = 0; i < 12; i++) tpt.cc(tB + i * 0.08, 11, 127 - i * 4);
  // tenor sax sub-tone under it: F3 (the minor third) sinking to E3 (the A7b9's fifth)
  sax.note(0.02, b(2.2), n('F3'), 52).note(b(2.25), b(1.6), n('E3'), 56);
  sax.ramp(0, 1.2, 11, 60, 110).ramp(1.2, 2.2, 11, 110, 80);

  // ---- piano: rootless left-hand voicings, a "Red Garland" push on the and-of-2 with the trumpet ----
  pno.chord(0.0, b(1.3), ns('F3 A3 B3 E4'), 72, 0.01);                       // Dm6/9
  pno.chord(sw(0.5) + 0.004, 0.18, ns('A4 B4 E5'), 56, 0.006);                // light RH tinkle in the gap
  pno.chord(tB - 0.01, b(1.2), ns('D3 G3 Bb3 E4'), 76, 0.012);              // Em7b5 (pushed)
  pno.chord(b(3), b(1.1), ns('C#3 G3 Bb3 E4'), 70, 0.01);                   // A7b9 (b9 = Bb)
  // the answer bleeds down with the orange (from 2.36): B A G E D as a soft right-hand run in 16th triplets
  const ans = ns('B5 A5 G5 E5 D5');
  ans.forEach((m, i) => pno.note(2.36 + i * b(1 / 6) + S.hum(0.006), 0.6 - i * 0.05, m, S.vel(64 - i * 3, 4)));
  pno.note(2.36 + 5 * b(1 / 6), 0.6, n('C#5'), 52);                          // and leans on the leading tone (unresolved)

  // ---- upright bass: walking quarters + a swung ghost; D A E A ----
  const walk = [[0, 'D2', 108], [1, 'A1', 92], [2, 'E2', 100], [3, 'A1', 100]];
  for (const [bt, m, v] of walk) bas.note(b(bt) + S.hum(0.006), b(1) - 0.06, n(m), S.vel(v, 4));
  bas.note(sw(1.5) - 0.02, 0.08, n('G#1'), 46);                               // ghost pickup (dead note feel)
  bas.note(sw(3.5), 0.12, n('Bb1'), 60);                                        // chromatic approach toward the next cut

  // ---- brushes: a snare swirl under every beat, taps on 2 and 4, feathered ride in swing ----
  for (let k = 0; k < 4; k++) dr.note(b(k), b(1) - 0.02, 40, S.vel(k % 2 ? 64 : 54, 5));       // swirl (sweep)
  dr.note(b(1), 0.2, 38, 72).note(b(3), 0.2, 38, 76);                                            // taps on 2 and 4
  dr.note(b(1), 0.1, 44, 60).note(b(3), 0.1, 44, 64);                                            // pedal hat 2 & 4
  for (const x of [0, 1, 1.5, 2, 3, 3.5]) dr.note(sw(x) + S.hum(0.006), 0.3, 51, S.vel(x % 1 ? 52 : 70, 5)); // ding, ding-ga-ding
  dr.note(0, 0.3, 35, 70);                                                                        // a soft kick "feather" on 1
  dr.note(tB, 1.2, 59, 50);                                                                        // the headlights: ride bell bloom

  // ---- production: a 1940s radio, record crackle, a touch of wow ----
  S.synth.vinyl(-0.5, 4.5, { gain: 0.14, pops: 7 });
  S.post = { radio: true, wow: 0.6, sat: 1.4 };
  S.fluid.room = 0.7; S.fluid.level = 0.6; S.trim = -0.5;
}
