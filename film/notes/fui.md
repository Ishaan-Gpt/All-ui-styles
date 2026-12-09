# 15 fui: Sci-fi film interface (scene 43.5 -> 46.5, valid from 42.9)

## What the finest examples look like (the craft, not one product)
The screen graphics of a big sci-fi film are drawn by motion-graphics studios to read in a half-second cut and
reward a freeze-frame: a near-black teal field, ONE hot primary (amber/orange) and ONE cold secondary (teal), white
only for the hottest point, a rare red for alert. Everything is hairline (1 px, pixel-snapped) and chamfered, never
rounded. Density is the point: every panel carries tick rulers, micro-labels, unit suffixes, codes and live numbers
that update at a "computer" rate (stepped, not smooth). Hierarchy comes from a condensed wide-tracked caps face for
labels, a mono for numbers, and one or two big condensed numerals. Things are always busy: rings counter-rotate,
traces scroll, scans sweep, callouts draw their leaders then type their text, numbers roll. The hero object is a
wireframe schematic (latitude/longitude lines, hidden lines dashed, cross-section slices with dimension lines) held
by leader-line callouts that track it as it turns. Glow is a soft bloom of the lines, plus scanlines and a little
chromatic fringing of the projection glass. It is projected, so there is a source (an emitter), a light cone, and
depth: a holo-table floor grid, panels at several depths, and out-of-focus glass elements in front of the lens.

## 12 craft details (W = weighted)
1. **(W) Moovi is a real 3D wireframe schematic** that turns on a turntable: latitude rings (amber) + meridians (teal)
   on his ellipsoid, hidden lines dashed and dim, eyes as filled amber shapes projected on the surface, 3D arms,
   ball hands and feet as wire spheres, the halo as a 3D tipped ring with 8 spokes and knobs. Front-on at 43.5/45.9.
2. **(W) Callouts with leader lines that track 3D anchors** as he turns (halo, optic, gel core, manipulator, foot);
   leaders draw first (dot, elbow at 45 deg, rule), then text types on; live values (halo angle steps with the halo).
3. **(W) Real FUI density in the panels:** chamfered frames, tick rulers, micro-labels, units, codes, a specimen ID
   block, 3 radial gauges, an oscilloscope, a load histogram, a data table with a stepping highlight row, a radar,
   a wireframe terrain, a header with clock and ruler, a bottom timeline whose clip names are the shot's own story.
4. Palette discipline: amber #FF9A4A primary, teal #4FE3D6 secondary, white only at hot points, red once (alert chip).
5. Hairlines pixel-snapped (.5 offsets), chamfered corners, corner accents thicker than the frame line.
6. Type hierarchy: Archivo extra-condensed caps tracked +2..+4 for labels, JetBrains Mono for numbers, one big
   condensed numeral (MV-08), micro mono at 10-11 px.
7. A cross-section scan sweeps down through him: a bright plane line with end ticks, the slice ellipse hatched, a
   dimension readout that changes with the slice.
8. Counter-rotating segmented gauge rings behind him with degree labels (they become the transition).
9. A holo emitter platform under his feet with a volumetric cone and floor glow on a perspective grid.
10. Numbers tick at a stepped 12 Hz, traces scroll, radar sweeps, highlight steps on the beat: life everywhere.
11. Depth: back wall/grid (k 0.35), floor grid, Moovi + rings (k 1), panels (k 1.12), bars (k 1.2), out-of-focus
    foreground glass shapes (k 1.7) + a log camera push with a slight roll.
12. Finish: bloom of the lines (half-res blur, additive), scanlines, vignette, grain.
13. Mocap trace of his wave: the right hand leaves a dotted, time-ticked trail with a GESTURE callout.

## Five ideas
Hero: 1 a wireframe Moovi on black / 2 a radar around him / 3 a medical scan bay / 4 a specimen-analysis console:
the hologram on an emitter table read by an entire film-grade interface (BUILT) / 5 the same, plus the interface
reacts to him (the timeline's clips are SCAN, TURN, WAVE; the halo callout's angle steps with his halo) (BUILT).
Moovi's action: 1 waves / 2 spins / 3 is scanned / 4 the scan plane slices him top to bottom and each callout locks
as the plane passes its part, then he turns a full turntable revolution (BUILT) / 5 then he waves and the system
records it as a mocap trail with a GESTURE callout (BUILT).
Transition out: 1 glitch / 2 scanline wipe / 3 zoom into a screen / 4 the vectors rasterise into a character grid /
5 RADIAL GAUGE IRIS: the gauge rings behind him lock, spin up, and a segmented counter-rotating ring opens from his
chest out past the corners; inside it is the terminal, its segments tease the terminal ahead of the edge (BUILT).

## Taste defaults for the owner's yes
Field #03090C -> #0A1C22, amber #FF9A4A, hot #FFD6A8, teal #4FE3D6, deep teal #1E5C5E, alert red #FF5040.
Archivo extra-condensed 600-800 caps (labels), JetBrains Mono 400-600 (numbers). Copy: KESTREL ARRAY, BAY 04,
SPECIMEN MV-08, HALO ASSY, OPTIC L/R, GEL CORE, MANIP R, PED L, KELO RIDGE. Scan 43.55-44.35, turn 44.0-45.0 (lands on
the 45.0 beat), wave 45.05-45.8, camera push to 1.085 at 44.9 then back to ANCHOR by 45.86, iris 45.9-46.42.

## Self-check scores
Loop 1 (first build): 1:8 2:6 (labels collided with knobs/arm) 3:8 4:8 5:7 6:6 (MV-08 hit TRACKING) 7:7 8:7 9:8 10:8
11:6 (push cropped panels into the caption corner) 12:7 13:4 (trail invisible).
Loop 2 (fixes: callout rows moved off the halo/arm, specimen block re-laid, sequence panel shortened, push reduced to
1.065 so nothing enters the corner, strip chart added to the GESTURE callout, ring labels skip the timeline/corner):
1 wire Moovi 9 (W) | 2 callouts 8 (W) | 3 density 9 (W) | 4 palette 9 | 5 hairlines 8 | 6 type 8 | 7 scan 7 |
8 rings 8 | 9 emitter 8 | 10 life 9 | 11 depth 7 | 12 finish 8 | 13 mocap 7.
Lowest: scan (7), depth (7, the back wall is quiet), mocap (7).
Perf: sweep 43.5-49.5 @0.05 with terminal: mean 150 ms, p95 232, max 276. Valid from 42.9 (checked by direct render,
and inside cyberhud's rain hand-over).
