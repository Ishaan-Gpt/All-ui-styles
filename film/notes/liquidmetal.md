# 05 Liquid metal (TL [13.5, 16.5), renders valid from 12.9)

## What the finest liquid-chrome UI looks like (the craft)
The best liquid-metal interface shots are product renders more than screens: a dark graphite studio lit by one big
overhead softbox and two tall strip lights, every control made of polished mercury that *reflects that studio*.
Chrome reads only through what it reflects: a bright sky band on top, a hard dark horizon line, a darker ground
below, white strip-light streaks on the rims, a cold blue sheen. Liquid chrome is chrome that obeys surface
tension: beads neck and merge (metaball smooth unions), selection pills stretch between tabs, drops pinch off and
land with a wobble. The type is a bevelled chrome plate with the horizon running through the letters. Everything
sits above a glossy black floor that mirrors it, in a cold blue-black grade with a little grain.

## Craft details (checkable) - * = weighted
1. * Real environment reflection: one procedural studio (softbox, 2 strip lights, horizon line, dark ground) is
   reflected by EVERY chrome thing (Moovi, beads, type plate), so they agree.
2. * Moovi is mercury: moovigl SDF jelly with a chrome shade (reflect + fresnel + cold sheen); eyes ink inlays;
   the halo wheel is chrome; round body + two tall eyes + 8 spokes read.
3. * Surface tension: beads neck/merge (smin), the tab pill stretches when it moves, the drop pinches off a neck,
   the toggle bead stretches across its track, the halo goes liquid and necks back out of his head.
4. A poured chrome ARCH (Moovi's halo writ large, inner ring + studs) rising from the floor behind him, mirrored in the floor (replaced the occluded MERCURA plate after the judge).
5. Real UI density: nav with 5 tabs, a player card (cover, title, artist, progress, times, transport, shuffle,
   repeat, like), a 4-band mixer (ticks, dB labels, values, levels), two toggles with labels.
6. Contact shadows under every bead (AO under the chrome).
7. Glossy black floor mirrors Moovi and the UI, fading with distance.
8. 3+ depth planes: wall type (0.55), panels (0.92), Moovi and nav (1.0), foreground bokeh drops (1.6).
9. Camera always moving: log push into the impact, drift and pull back to ANCHOR; parallax by plane.
10. Something animates every frame: progress bead, elapsed time ticking, fader levels, cover blobs orbiting.
11. Drawn, consistent icons: 1.6 px rounded strokes, one 24 px grid (drop, prev/next, shuffle, repeat, heart, dots).
12. Smoked graphite panels: 1 px top light edge, inner gradient, softbox sheen, 28 px corners.
13. Cold grade: blue-black, vignette, fine grain; highlights clipped to cold white, no banding.
14. Moovi reacts: looks up at the drop, squashes on impact, waves afterwards.

## Five ideas
Hero: 1 chrome blobs floating round Moovi. 2 a chrome dashboard with metal buttons. 3 Moovi melts and reforms.
4 a mercury control app (player + mixer) in a dark studio where every control is liquid chrome. 5 (BUILT, on 4) the
interface feeds him: the nav's selection pill slides, swells and drips a drop of mercury onto his halo.
Moovi's action: 1 waves. 2 spins. 3 melts. 4 catches a drop. 5 (BUILT) the drop hits the halo hub, the halo goes
liquid and sinks into his head, then necks back out with a spring, ticks two spokes, he waves.
Transition out: 1 crossfade (banned). 2 chrome melts down. 3 reflection becomes the next world. 4 a sheen wipe.
5 (BUILT) THE POOL GOES FLAT: the mercury floor surges up as a liquid sheet with a rounded chrome lip; the sheet
is a rippled mirror of the flat world, and as it rises its ripples settle until the mirror is perfectly still and
simply IS the flat frame (liquid metal literally goes flat).

## Scores (self-check)
Loop 1 (first render): type plate 4 (8-bit banding, stair-step teeth), Moovi 5 (seam from a big halo bridge vs
moovigl's halo bound early-out; murky belly), nav pill 4 (label lost on the chrome), splash 3 (dark specks), tide 5
(washed-out haze), perf 760 ms max in the tide.
Fixes: 3x supersampled exact-distance bevel in 16 bits; bridge capped at 0.08; brighter lit floor + gridded softbox +
bounce card in ENV; nav selection became a mercury underline that drips; bigger, brighter, short-lived splash; tide
tint became a cold mirror multiply; tide pass at half res on its own context with the crisp frame fading in as it
stills (max 482 ms).
Loop 2 (final): 1* ENV shared 8 / 2* Moovi mercury 8 / 3* surface tension 8 / 4 type plate 8 / 5 density 8 /
6 contact shadows 7 / 7 floor mirror 8 / 8 planes 8 / 9 camera 8 / 10 animation 8 / 11 icons 7 / 12 panels 8 /
13 grade 7 / 14 Moovi reacts 7.
Weakest: his lower half is still dark navy (honest chrome over a dark floor); the halo dip reads subtly at speed.
Perf (liquidmetal + flat, sweep 13.5-19.4 @0.1): mean 152 ms, p95 360, max 482 (tide frames).

## Taste defaults for the owner's yes
Studio: graphite #07090D to #141922, cold sheen #8FB4E6, softbox white #F4F8FF; type: Anton (chrome plate), Inter
Tight UI, JetBrains Mono numbers, Fraunces title; drop impact on the beat 14.5; wave 15.0-15.7; toggle 15.5.

Judge round 1 (wave 1): 6.6 (craft 7, Moovi 8, depth 7, motion 6, finish 5). Fixes: the illegible MERCURA plate and its
mirror replaced by a legible chrome arch framing Moovi; the cut-off softbox panel and the corner bokeh removed; panel
edges, the nav capsule and toggle tracks are now poured chrome rims (box/capsule shells in the same smin shader, GL
blending so passes no longer overwrite); a floor-bounce fill and brighter lit ground lift Moovi's belly to bright
chrome; more life: a bigger camera push and truck, a longer wave, splash droplets now land and ring the mirror floor.
Tide: the crisp flat frame sits directly under the sheet; the shader only adds the lip and a 45 px ripple band, so
the middle of the wave is never muddy. Self-check after fixes: 4 arch 8 / 6 contact shadows 8 / 12 panels 8 /
13 grade 8 / 14 Moovi reacts 8 (rest unchanged, all 7+, weighted 8+).
Perf with neumorph + flat + clay, 12.9-19.5 @0.1: mean 181 ms, p95 416, max 474.
