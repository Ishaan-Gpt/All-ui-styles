# 10 swissgrid: Swiss grid UI (scene 28.5 -> 31.5, valid from 27.9)

## What the finest examples look like (the craft)
The International Typographic Style made into an interface: a visible, strict modular grid (here 12 columns of 122 px,
24 px gutters, 96 px margins, a 24 px baseline) that every edge obeys; flush-left, ragged-right grotesk in few sizes
and weights; hierarchy by size, weight and position, never by decoration; numerals used as architecture (a giant
figure, tabular data, column indices, a ruler); black, white paper and exactly one red. Motion is equally strict:
things move along the grid axes in measured steps with a hard ease and land exactly on a line; nothing bounces.
The best examples show their system: layout overlays, registration marks, dimension lines, construction drawings.

## Craft details (checkable)
1. **(W) The grid is visible and true:** a red-ruled acetate overlay with 12 column fills, edge hairlines and column
   numbers, aligned exactly with the printed page at rest; every block, rule and text edge lands on it.
2. **(W) Moovi is built from modules:** four ellipse plates cut on his axis and under the eyes (stepped ice tones as his
   subsurface), bars for arms, discs for hands, half-discs for feet, black eyes, and THE red circle as his halo wheel.
3. **(W) Numerals as structure:** the giant "12", the red minutes numeral that rolls 07 -> 06 on the snap, the tabular
   departure board, the indexed list, the 04-12 column ruler.
4. Flush-left grotesk hierarchy: 340 / 236 display, 24 header, 22 table, 17-19 body, 12-13 caps labels tracked.
5. Tabular figures (fixed advance) in every number column.
6. One red: active nav underline, active index row, next departure, halo, ruler pointer, the overlay.
7. Motion on the axes only: the explode moves x then y (Manhattan), returns y then x, with a hard ease; no overshoot.
8. The camera steps exactly one column (146 px) on the beat and back, with a hard ease.
9. Construction drawing while exploded: dashed ellipse, red module frames, a dimension line in the cut with ticking
   figures, r 24 on the halo.
10. Depth: pasteboard (crop marks, tone strip, slug line) / page (paper grain, shadow on the board) / acetate overlay
    (parallax, re-registers on the snap, film edge, sheen).
11. Phasing: two column pulses at 8 and 8x12/13 steps a second drift against each other (the mallets).
12. Live data: header clock ticks seconds, index marker steps each beat, next-departure dot blinks, ruler pointer
    reads his x.
13. Bottom-left 520x160 stays calm (the ruler starts at column 4, the list ends at 870).
14. Exit by the grid itself: the 12 columns are the louvre blades.

## Five ideas
Hero: 1 a grid overlay on a web page / 2 a poster with big type / 3 a type specimen / 4 **a construction drawing of
Moovi on a black field, exploded into modules along the grid axes on the beat, dimensioned, snapped back with a
click; the camera steps one column** (BUILT) / 5 **the acetate overlay drifts with parallax and re-registers on the
snap, columns pulse in two phase-shifted patterns** (BUILT).
Moovi's action: 1 slides into place / 2 assembles / 3 grows / 4 **explodes into modules and snaps back into the grid**
(BUILT) / 5 **then waves while the red circle steps twice as fast** (BUILT).
Transition out to rawweb: 1 crossfade / 2 columns slide apart / 3 the stylesheet unloads / 4 **LOUVRES: the 12 grid
columns turn on their vertical axes left to right, 26 ms apart, each blade's back face is the next page, the slot
behind a turning blade is swiss red, a black blade edge catches a light line** (BUILT) / 5 a red rule sweeps (a wipe).

## Taste defaults for the owner's yes
Paper #F3F1EC, ink #111, greys #5B5955 / #9A968F, red #E3241B, field #101010, pasteboard #C9C6BF; Moovi plates
#FFFFFF / #EEF5FB / #DCEBF7 / #C6DFF3, eyes #0E1A2B + iris #294D8F. Font Inter Tight (800 / 700 / 500 / 400 / 300).
Timings: explode 29.0-29.3, hold, snap 30.0-30.3 (numeral rolls), wave 30.05-30.9, louvres 30.92-31.47.
Camera: push 1.04, step out to 0.87 + one column right on 29.0, back on 30.0, ANCHOR by 30.9.
Sound: precise clicks on each module landing, a ruler zip on the camera step, a click per louvre blade.

## Self-check scores (/10)
Loop 1: 1:8 2:7 (the horizontal cut ran through his eyes) 3:9 4:8 5:8 6:9 7:8 8:7 9:6 (dimension figures sat on his
feet) 10:7 11:5 (pulse too faint) 12:8 13:9 14:7. Black field read brown under the film tint.
Fixes: plates cut under the eyes (eyes whole in the top plates); dimension line moved into the cut between the plates;
feet travel one module; film tint and sheen lowered; phasing pulses raised to 7.5% / 6%.
Loop 2: 1 visible grid **9** / 2 Moovi of modules **8** / 3 numerals as structure **9** / 4 hierarchy 8 / 5 tabular 8 /
6 one red 9 / 7 axis motion 8 / 8 camera step 7 / 9 construction 8 / 10 depth 7 / 11 phasing 7 / 12 live data 8 /
13 calm 9 / 14 louvres 7. Lowest: camera step 7, depth 7, phasing 7.
Transition window checked at 30.95 / 31.1 / 31.25 / 31.4 / 31.48 (placeholder rawweb): no black or grey slot (the slot
is swiss red), Moovi crosses the blades split, never doubled, same size (both at ANCHOR from 30.9).
Perf: in the shared sweep above, mean 64 ms, max 134 ms.

Judge round 1 (7.8) optional fixes: column tint removed from the acetate (only the two phasing columns tint), the
pasteboard is now a deep green-grey self-healing cutting mat (1 cm grid, 5 cm rules, edge numbers, knife scores) and
the sheet casts a baked soft contact + cast shadow on it. Depth 7 -> 8.
