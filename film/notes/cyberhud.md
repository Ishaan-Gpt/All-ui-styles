# 14 cyberhud: Cyberpunk HUD (TL.cyberhud = 40.5 -> 43.5, out to 15 fui in [42.9, 43.5))

## What the finest cyberpunk HUD looks like (the craft, not one product)
A cyberpunk HUD is a visor you look *through* at a rain-soaked megacity: the world is deep (fog between towers,
neon signs at three distances, traffic lights drifting, rain lit by the signs, a wet floor mirroring everything),
and over it floats a dense, technical, slightly hostile interface in two inks (cyan and magenta, one warning yellow):
cut-corner panels with thin 1 px strokes and translucent dark fills, monospaced micro-labels with tracking, tick
rulers, a compass tape, a minimap with a radar sweep, scrolling logs that type in, sparklines, hex readouts,
barcodes, and target brackets that hunt and snap onto a subject with a lock-on. Holograms are additive light with
scanlines, a fresnel rim, horizontal tears and a chroma split. Motion is snappy and digital: typing, ticking numbers,
step-snaps on the beat, glitch slices that tear for one or two frames and recover.

## Craft details (checkable). W = weighted
1. **W Moovi is a hologram**: cyan additive light with moving scanlines, a bright fresnel rim and contour slices
   through his volume, dark-ink solid eyes, a magenta halo wheel, a chroma ghost, glitch tears on the beats, projected
   from a hex emitter puck with a light cone; his reflection shimmers in the wet floor.
2. **W A deep rain-soaked city**: three tower planes in fog (far haze, mid with lit windows and vertical neon signs,
   near with balconies, pipes, AC units and edge neon), drifting traffic lights, a wet rooftop whose puddles mirror
   the neon, rain in three depths lit by the signs, splashes and ripple rings.
3. **W A dense, believable HUD**: compass tape, visor corner brackets and edge rulers, a status block with clock and
   link, a typing SCAN FEED log with a sparkline, a TARGET card (schematic, fields, bars, barcode, state badge), a
   minimap with a radar sweep and blips, a comm subtitle line, all in cut-corner thin-stroke panels.
4. Target brackets hunt and snap onto Moovi on the beat (41.0) with a rotating dashed ring, range readout and tag.
5. A scan line sweeps his body; the ID resolves from SCANNING (magenta) to FRIENDLY (cyan); numbers roll.
6. Two-ink palette discipline: cyan structure, magenta alerts, a single yellow warning accent; no other hues in the HUD.
7. Typography: JetBrains Mono micro-labels with tracking, Archivo wide condensed headers, tabular numbers.
8. Glitch slices: HUD and hologram tear horizontally for 1-2 frames on beats and recover (never a fog frame).
9. Visor parallax: the HUD lags the camera slightly (a worn visor), the city parallaxes in planes.
10. Light: neon spill on the parapet and floor, the emitter cone lights the floor cyan, haze bands glow.
11. Camera: a slow push toward Moovi with a handheld drift and roll; ANCHOR at both ends.
12. Fine texture holds at 100%: window grids, sign letters, rain, scanlines, grain, panel micro-text.
13. Calm bottom-left corner.

## Five ideas
Hero: 1 a HUD over a skyline. 2 a visor POV down a street. 3 Moovi as a holo ad on a tower. 4 a holo projected from a
street puck, scanned by a drone. 5 (built) the camera IS a worn visor on a rooftop in the rain: a dense two-ink HUD
over a deep city, and Moovi is the hologram a puck projects in front of us.
Moovi's action: 1 waves. 2 glitches in. 3 points at the HUD. 4 hacks the HUD. 5 (built) the visor hunts him: the
brackets snap and lock on the beat, a scan line runs over him while his halo ticks fast, the ID resolves FRIENDLY,
and he waves at us; his hologram tears on the wave's beats.
Transition out: 1 glitch cut (cliche). 2 a scan line wipe. 3 brackets expand to the frame. 4 the visor powers down.
5 (built) RAIN ON THE LENS: raindrops land on the visor glass; each bead is a lens that shows the next style
(magnified a little, with a dark meniscus rim and a specular), they swell, merge and run down until the glass is
one sheet of water showing the next frame.

## Self-check scores (loop 3, sheet 40.5-43.13 + full-res 41.10 / 41.90 / 42.00 / 42.38 + tx 42.92-43.48)
1 W hologram Moovi 8 (was too transparent; alpha + glow raised; eyes still read purple-ink, not pure ink)
2 W deep rain city 8 · 3 W dense HUD 9 · 4 lock brackets 8 (overshoot crowded the compass; tightened)
5 scan + ID resolve 8 · 6 two-ink discipline 8 · 7 typography 8 · 8 glitch slices 7 · 9 visor lag/parallax 7
10 light/spill 7 (projection cone faint) · 11 camera 8 · 12 texture at 100% 8 · 13 calm corner 9
Lowest: glitch 7, visor lag 7, cone light 7. Transition: drop growth retimed twice (back-loaded, then too early);
now beads grow steadily, rims fade as they merge, full next frame by 43.44; checked against the placeholder only.

## Taste defaults for the owner's yes
Night #07051A -> smog #4A1450; HUD cyan #3FF4FF, magenta #FF2E9A, warning yellow #FFE14D, panel fill rgba(6,14,28,.55);
hologram cyan #59F2FF with a magenta halo #FF4FD8. Fonts: JetBrains Mono 500/700 (labels, numbers), Archivo 800 wide
(headers). Copy: "KITE // VISOR 4.2", "SCAN FEED", "TARGET 01", "MOOVI-01", "CLASS GUIDE", "ORIGIN ICE-7",
"FRIENDLY", "VEX: he's a friend. let him through", signs "NIMO", "KELO", "VYRA", "TOVEL". Lock 41.0, scan 41.0-41.6,
resolve 41.6, wave 41.75-42.55, rain 42.9-43.5.
