# 06 Flat design (TL [16.5, 19.5), renders valid from 15.9)

## What the finest flat UI looks like (the craft)
Flat design at its peak (the dashboard and widget kits of its golden years) is colour and geometry only: pure
saturated fields from one disciplined palette of paired tones (a colour and its darker partner), no gradients, no
bevels, no textures. Depth comes from ONE light: every glyph casts a long, hard 45-degree shadow in the darker partner
tone, clipped by its container. Icons are solid white geometric glyphs on one grid. Type carries the hierarchy:
huge thin numerals (24 deg, 7,842), bold short titles, small caps labels with tracking. Small corner radii, strict
gutters, a bento of tiles (calendar, weather, profile, music, chart, inbox, toggles). Motion is crisp and graphic:
tiles flip in perspective, badges pop on a spring, bars grow staggered, selection dots hop.

## Craft details (checkable) - * = weighted
1. * The long shadow: 45 degrees, hard-edged, darker partner tone, from every glyph AND from Moovi, clipped to the
   container (tile or disc), consistent length rule; one light for the whole frame.
2. * Moovi made of flat shapes: pure ice-white silhouette with a hard diagonal two-tone split, flat ink eyes with a
   hard iris band and dot highlights, flat two-tone halo wheel (back knobs in the shade tone), a long shadow on his
   disc badge. Round body, two tall eyes, 8 spokes read.
3. * The flip: the weather tile turns in perspective (near edge grows, far edge shrinks, edge-on frame), Rain 16 ->
   Sun 24 on the beat, with an overshoot settle; Moovi reaches for it and cheers.
4. Palette discipline: paired flat tones only (turquoise/green sea, peter river/belize hole, amethyst, carrot,
   alizarin, sunflower, midnight, emerald, clouds); no gradients anywhere.
5. Real UI density: app bar (title, date, search, bell+badge, menu, avatar), calendar month grid with today and
   event dots, profile, steps ring, music player with EQ, weather with 4-day row, inbox with badge, toggles, chart.
6. Type hierarchy: thin huge numerals, bold titles, tracked small caps; crisp, pixel-snapped.
7. Drawn, consistent icons: solid white glyphs on one 24-grid (cloud, rain, sun, envelope, play, search, bell, menu,
   vinyl, chevrons).
8. Depth planes: a flat-illustrated city (two building planes 0.3/0.55 with 45 degree shadows, sun 0.18, clouds 0.26, a tree row 0.7), tiles (0.85), disc + Moovi (1.0), foreground confetti (1.35).
9. Camera always moving: log push and slide toward the weather tile, back to ANCHOR for the hand-over.
10. Something animates every frame: steps tick, ring fills, EQ bars, calendar dot hop, badge pop, chart bars, toggle.
11. Small radii (6 px), strict 20 px gutters, aligned grid.
12. Bottom-left 520x160 calm (plain field).
13. Transition: the long shadows themselves open into the clay world.

## Five ideas
Hero: 1 a flat dashboard with Moovi in the middle. 2 icons popping in with long shadows. 3 Moovi as an app icon on a
home grid. 4 (BUILT) a flat bento of widget tiles around Moovi's own badge disc, everything casting the one 45 degree
shadow. 5 (BUILT, on 4) the weather tile is the story: he flips it from Rain to Sun, and the shadows stay true.
Action: 1 waves. 2 taps a tile. 3 bounces. 4 (BUILT) reaches and flips the weather tile in perspective on the beat,
then cheers with the halo ticking fast. 5 he jumps into a tile (too long).
Transition out into 07 clay: 1 crossfade (banned). 2 tiles flip to clay (a flip is the action, and flips belong to
neobrutal). 3 colours drain. 4 a sheet slides. 5 (BUILT) THE LONG SHADOWS OPEN: every tile, the disc and Moovi
suddenly throw long shadows that race across the frame at 45 degrees; inside the shadows is the clay world (first in
shade, then lit), and a 45 degree shadow front sweeps up-left to take the rest.

## Taste defaults for the owner's yes
Field #E9EEF1, disc #3498DB / shadow #2980B9; tiles: midnight #2C3E50, turquoise #1ABC9C, amethyst #9B59B6, carrot
#E67E22, wet asphalt #34495E -> sunflower #F1C40F (flip), alizarin #E74C3C, white, emerald #2ECC71. Type: Inter
Tight (200 numerals, 700 titles, 600 tracked caps). Flip 17.75-18.15 landing on beat 18.0; badge pop 17.0;
calendar hop 16.75; toggle 18.5; shadow alpha 0.2 black over the tile hue.

## Scores (self-check)
Loop 1: shadows via self-blit extrusion looked right but cost 350 ms/frame; 24 deg clipped; flip too fast (all in
0.1 s); hand short of the tile; the shadow transition could expose part of clay's Moovi beside flat Moovi.
Fixes: exact geometric long shadows (convex hull of every convex piece and its 45 degree translate, opaque partner
tone, one nonzero fill) -> 32 ms/frame; numerals right-aligned; flip on bez(0.55,0,0.22,1.16) over 17.66-18.14;
the hand is solved onto the tile edge; Moovi's area is held out of the shadow mask so only the sweep front crosses him.
Loop 2 (final): 1* long shadow 9 / 2* Moovi flat 8 / 3* flip 8 / 4 palette 9 / 5 density 9 / 6 type 8 / 7 icons 8 /
8 depth planes 7 / 9 camera 8 / 10 animation 8 / 11 radii+gutters 8 / 12 calm corner 9 / 13 transition 8.
Weakest: the far plane (pale shapes) is the thinnest of the three planes.

Judge round 1 (wave 1): 6.6 (craft 7, Moovi 8, depth 5, motion 6, finish 7). Fixes: the camera now pushes straight
into Moovi (z 1.05, no off-frame slide), so the app bar and calendar keep their margins; the pale circles and the
45 degree bands are gone; a flat-illustrated city fills the far planes (far and near skylines in varied flat tints
with their own long shadows, lit windows that blink, a sun, drifting clouds, a swaying tree row in front; the
caption corner keeps plain silhouettes); plus marks removed; flip perspective toned down. Self-check: 8 depth
planes 8 (was 7), rest unchanged (all 7+, weighted 8+). Flat alone stays ~35 ms/frame.
