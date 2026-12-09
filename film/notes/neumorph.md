# 04 neumorph (10.5 -> 13.5): master spec

## What the finest real examples look like
Neumorphism (soft UI) at its best is a single soft-touch material: every control is the same off-white surface pushed
up (extruded) or pressed in (debossed), and nothing has a border or a fill of its own. The whole look is two shadows
from one light: a cool grey-blue shadow down-right and a white highlight up-left, both wide and soft, their distance
proportional to the element's height. Pressed states invert them into inner shadows. The best smart-home thermostats
and audio remotes in this language add a convex dome to knobs (a gentle TL->BR gradient), a recessed track ring with
a glowing accent arc, embossed tick marks, tiny accent LEDs, low-contrast grey type set light and large for numbers,
and very little colour (one cool accent). The craft is restraint plus physical truth: shadow length grows with height,
a press moves the shadows inward on a spring, a knob turns in detents, a toggle knob slides in an inset track, and
the room's daylight (a window, a leaf) falls softly across the plastic.

## Craft details (12+, the three weighted ones marked W)
1. **W** Paired shadows from ONE top-left light: grey-blue down-right + white up-left on every raised element, wide
   and soft, distance by elevation (cards 10 px, Moovi 18 px, his floating halo 30 px).
2. **W** True pressed states: inner shadows (dark top-left inside, light bottom-right inside) on tracks, the groove ring,
   eye sockets and every pressed button; the press flips raised -> inset on a spring with a haptic dip.
3. **W** Moovi extruded from the surface itself: same material, convex dome shading, a seamless light rim and dark
   rim, eyes as glossy ink beads sitting in debossed sockets, a raised halo wheel floating higher (longer, softer shadow)
   with domed knobs. No outline anywhere.
4. One off-white cool surface (#E4E9F0) with a whisper of grain (no banding) and a soft daylight falloff.
5. Motivated light: window-mullion and leaf shadows (a soft gobo) drifting across the surface, warm daylight patch top-left.
6. The thermostat: raised disc, 54 embossed ticks (active ticks in accent), a recessed groove with a glowing ice-blue arc,
   a domed knob with an inset indicator dot that turns in detents, a big light 300-weight number that rolls in 0.5 steps.
7. Real UI density: header (menu button, greeting, sub-line), three round icon buttons (search, bell with LED, gear),
   a Rooms card with 3 rows (inset icon wells, names, temps, toggles), a Humidity card with a slider, a 4-mode button
   row, a segmented control (Auto / Eco / Boost), a schedule pill under the dial.
8. Micro-interactions in sequence after the press: knob detents + number roll, segmented pill slides with overshoot,
   toggle flips, slider glides, mode button presses in, LED ring lights.
9. Type: Inter Tight, greys #4F5B6E / #8A96A8, light 300 for big numbers, small caps labels with tracking, an
   embossed 1 px white under-shadow on text.
10. Drawn icons in grey 2 px strokes (same grid as glass for the film's consistency), accent when active.
11. Depth: the base surface, raised cards/controls, Moovi higher, his halo highest, plus a defocused big dial in the
    foreground bottom-right corner (parallax), so 4 planes.
12. Camera always moving: log push toward the press + a tiny roll, back to ANCHOR for the hand-over.
13. Bottom-left 520x160 calm (surface and gobo only).

## Five ideas
Hero:
1. A panel of toggles flipping. (a component sheet)
2. A thermostat dial turning alone. (one widget)
3. Moovi rises out of a flat surface. (an intro only)
4. A full soft-UI home controller, Moovi extruded from the same plastic, his press driving the whole panel. (BUILT)
5. Daylight from a window moves across the soft plastic while he works (BUILT, as the light)
Moovi's action:
1. Wave. 2. Turns the dial. 3. Toggles a switch. 4. Presses the big power button beside him: it sinks in, and the room
   wakes up control by control (detents, rolls, slides). (BUILT) 5. He presses himself into the surface. (BUILT as the transition)
Transition out (to 05 liquidmetal):
1. Crossfade (banned). 2. Iris (generic). 3. The light swings round (both images dim). 4. Everything flattens to a plane.
5. THE MOULD: Moovi presses himself into the surface: his extrusion inverts into a Moovi-shaped debossed mould (the
   shadows flip inward), the mould's floor fills with liquid metal (the next scene's Moovi in his exact place), and
   the debossed rim widens outward, carrying its inner shadow, until the whole frame is the metal world. (BUILT)

## Taste defaults for the owner's yes
Surface #E4E9F0, shadow #A3B1C6 at 75 %, highlight #FFFFFF at 90 %; accent ice #6FAEE0 -> #8ED0F5; type #4F5B6E / #8A96A8;
press at 11.5 s (beat), cascade 11.55-12.4 s, mould 12.9-13.5 s; window light from the top-left.

## Self-check log
Loop 1 (sheet 10.5-13.1, full-res 11.56 / 13.25): low-res shadow layers were never cleared and smeared across frames (fixed);
gobo too blurry (a mottled fog) -> crisper mullions, alpha 6 %; header cut by the pan -> moved in; the foreground dial was
invisible -> radial shading + accent arc; the mould's last frames left a corner because the foreground dial was drawn over it
(-> drawn under the mould).
Loop 2 (11.3 / 12.0 / 12.6 full-res): power glyph drew as an arrow (arc direction) fixed; dark hairline round eye sockets
(the shadow ring's fill) fixed; body got a radial dome with an ice-blue shadow side; number roll clipped to one line.
Final scores: 1 paired shadows 9 (W) | 2 pressed states 8 (W) | 3 Moovi extruded 8 (W) | 4 surface 8 | 5 window light 7 |
6 thermostat 9 | 7 density 8 | 8 micro-interactions 8 | 9 type 8 | 10 icons 7 | 11 depth 7 | 12 camera 7 | 13 calm corner 9.
Lowest: window light (subtle), icons (borrowed stroke set, thin on soft UI), foreground dial (faint).
Transition windows checked at 12.9 / 13.02 / 13.05 / 13.1 / 13.2 / 13.35 / 13.44 / 13.48 / 13.5 with the real liquidmetal:
no black or grey frame, never two Moovis (the mould IS his silhouette, the metal Moovi fills it), no size jump.
Perf: span mean 178 / max 226 ms; window mean 345 / max 422 ms.
