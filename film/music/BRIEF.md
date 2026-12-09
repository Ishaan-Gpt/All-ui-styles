# Sound brief: every 3 s the music and foley embody the UI style

The owner's verdict on the first soundtrack was "0/10": every 3 s the music must sound like that style. So the score
is a **medley**: every 3 s style is its own short piece in a genre that embodies that UI language, on real sampled
instruments (MuseScore General Full via fluidsynth) plus code synths where the genre IS synthesis, and every sound
effect is the UI's own material: clicks, toggles, haptic ticks, glass taps, gel squishes, keys, chimes, slider drags,
CRT hum, card slaps.

## How the film runs
- Film 1 = styles 01-50 (scene time 1.5-151.5), film 2 = 51-100 (151.5-301.5). Film time = scene time - start.
- Each style's music segment is local time 0..3 (0 = its first frame = the cut). Pickups may start at -0.5.
  After 3.0 the build pulls the segment down fast (-12 dB in ~80 ms) and its tail dies under the next style.
- Cue files `cues/<id>.json` are in **scene time**: `[{ "t": 19.62, "sfx": "fm/click-toggle-on-firm.flac", "gain": 0.6 }]`.

## Music: the rules
1. **One theme, 100 idioms.** Moovi's motif `D A G B` (eighth, eighth, quarter, half) and its answer `B A G E D`
   (tonic D, any mode) appear in every style, transformed the way that genre would (swung, as a 303 line, on a
   bandoneon, as a brass stab, as a chip arpeggio, as a gamelan interlock...).
2. **Each style has its own genre** (DIRECTIONS.md gives a seed; beat it if you have a truer one). **No genre and no
   lead instrument repeats** in the film: check and log yours in `music/NOTES.md` (genre + lead instrument per style).
3. **Downbeat on 0** (the cut): the genre-defining sound lands on the cut. No silence at the start.
4. **Tempo** 60, 80, 120 or 160 bpm so beats fit 3 s.
5. **The idiom is the point.** A listener with eyes shut names the genre within one second: real instruments, real
   playing technique, real production colour (S.post: radio, lofi, crush, sat, wow...).
6. **Hit the picture.** Read the scene (header comment, key times, frames) and put accents on its events.
7. **Rich, not busy:** 3-6 parts, a real bass register and a real top. Humanise unless the genre is mechanical.

## The api (music/lib.mjs; study music/examples/voxel.mjs, noir.mjs and pixel.mjs (from the first film))
```js
export default function (S) {
  S.bpm(120); const { b, n, ns } = S;                // b(beats) -> seconds; n('D4') -> 62; ns('D4 F4 A4')
  const k = S.track({ prog: 107, bank: 0, vol: 100, pan: -0.2, rev: 50, cho: 0 });   // GM program (MuseScore General)
  const d = S.track({ drums: true, prog: 40 });      // kits: 0 standard, 8 room, 16 power, 24 electronic, 25 TR-808, 32 jazz, 40 brush, 48 orchestra
  k.note(t, dur, midi|'D4'|[..], vel); k.chord(t, dur, [..], vel, strum); k.cc(t, 11, v); k.ramp(t0,t1,cc,v0,v1); k.bend(t, semis)
  S.synth.pulse/tri/noise (chip), bronze/gong (gamelan), fm (bells), saw (analog poly), sub (808), vinyl/rain/fire/hiss (beds)
  S.post = { radio, lofi, crush: {bits, hold}, sat, lp, hp, eq: [[type,f,q,dB]], mono, wow, verb: {room, mix} }
  S.fluid = { room, damp, level, width, gain }; S.trim = dB (each segment is normalised to −17 LUFS, then trimmed)
}
```
Useful non-GM presets (bank-program): 8-107 Taisho Koto, 1-115 Temple Blocks, 8-115 Castanets, 8-14 Church Bell,
8-24 Ukulele, 16-25 Mandolin, 8-19 Church Organ 2, 8-21 Italian Accordion, 20-45 Violins Pizzicato, 40-45 Celli
Pizzicato, 20-48 Violins Fast, 20-44 Violins Tremolo, 8-48 Orchestral Pad, 8-116 Concert Bass Drum, 128-56 marching
snare kits (drums prog 56). GM: 106 shamisen, 77 shakuhachi, 104 sitar, 108 kalimba, 10 music box, 116 taiko,
115 woodblock, 14 tubular bells, 6 harpsichord, 19 church organ, 52 choir aahs, 46 harp, 59 muted trumpet, 66 tenor
sax, 71 clarinet, 105 banjo, 110 fiddle, 75 pan flute, 22 harmonica, 15 dulcimer, 8 celesta, 11 vibes, 4 rhodes...
List every preset: `python3 tools/sf-presets.py` (writes music/presets.txt).

Build and check: `node music/build.mjs --solo <id>` writes `music/.build/<id>.solo.wav` and the whole `music/medley.wav`.
You cannot listen, so verify with numbers: `ffmpeg -i music/.build/<id>.solo.wav -lavfi showspectrumpic=s=1200x500:fscale=log out.png`
(look at the picture: are all parts sounding, is the downbeat at 0.5 s in the solo file, is anything clipping or
missing?), and check notes are in range for each instrument.


## Foley: the rules
1. **The UI's own material**, 3-7 cues per style, synced to frames (read the scene code for key times), one on the
   transition out (the scene owns [T-0.6, T)). Never more than ~2 cues in any 0.25 s.
2. **Sources:** `sfx-lib/fm/*.flac` (320 CC0 sounds from @fastmotion/sfx: click-*, digital-*, data-*, foley-*,
   impact-*, swish-*, ui-*, keyboard-*, ...; refer to them as `"fm/<name>.flac"`; `ls sfx-lib/fm`), `sfx/`, and
   generated sounds: write `music/sfxgen/<id>.mjs` using `renderSfx('sfx/gen/<id>-<name>.wav', len, (s) => ...)`
   from lib.mjs (see music/examples/sfxgen-example.mjs) and run it. Normalise generated sounds to about -3 dBFS.
3. Gains: the bed sits at about -17 LUFS; foley typically 0.3-0.9, the transition a little stronger.

## Soundfont gotchas
- MuseScore "Expr." presets are silent without CC2 (send `k.cc(0, 2, 100)`).
- Temple blocks only sound on keys 58-62.
- Library sounds peak at -10 to -24 dBFS; generated ones should be normalised to about -3 dBFS.

## You cannot listen: verify by numbers
`node music/build.mjs --solo <id>` writes `music/.build/<id>.solo.wav` (0.5 s pre-roll). Then
`ffmpeg -i music/.build/<id>.solo.wav -lavfi showspectrumpic=s=1200x500:fscale=log /tmp/<id>.png` and look: every
part sounds, the downbeat sits at 0.5 s, nothing clips, notes are in each instrument's range.

## Who owns what
Your files: `music/styles/<id>.mjs`, `cues/<id>.json`, `music/sfxgen/<id>.mjs`, `sfx/gen/<id>-*.wav`, and one section
per style in `music/NOTES.md` (genre, lead instrument, tempo, how the motif appears, which events the music and
foley hit, every taste choice for the owner's yes). Use `--solo` only, so parallel builders never race on the full
medley file. Do not touch scenes/, core.js, overlay, film.html.
