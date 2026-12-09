# 02 skeuo (4.5 -> 7.5): master spec

## What the finest real examples look like
Peak skeuomorphic apps (the late-2000s / early-2010s desk, notes, audio and calendar apps, and today's hardware-synth
plug-ins) are honest about materials and about ONE light: stitched leather with real pebble grain and saddle stitches
whose holes cast tiny shadows, brushed aluminium whose streaks run one way, slotted screws at random angles, glass
covers with a soft specular arc, paper with rules and a torn perforated edge, debossed labels (dark letter, light lip
below), bat-handle toggles on hex nuts, jewel lamps that glow, VU meters with a cream face and a red zone. Everything
sits on something and casts a soft shadow away from the lamp. Nothing is flat; nothing is mirror-perfect.

## Craft details that must read in the frames (W = weighted)
1. (W) Moovi made of the style: a raymarched hand-blown glass dome (ice-tinted, Fresnel edges, a softbox and a window
   in his reflections, seed bubbles) refracting the desk behind him, on a stitched leather base with a brass bezel and
   a brass MOOVI plaque; brass halo wheel; round body, tall eyes and 8 spokes read.
2. (W) One motivated light: the brass lamp upper-left (visible shade, glowing mouth, beam with dust), a warm pool on the
   desk falling off to the edges, every object's soft shadow cast down-right, a caustic from his glass on the leather.
3. (W) Real material textures at 100%: walnut planks with grain, figure and pores; pebbled leather with creases;
   brushed aluminium streaks; paper fibre specks.
4. Stitches: saddle stitches with holes on the header, the folio and his base.
5. Debossed / embossed type: WARMTH, LAMP, TAPE, ON/OFF, TOVEL · MODEL 2, the header title.
6. A glass-covered dial: aluminium bezel, black face, 0-10 scale with red ember zone, ribbed knob, specular arc.
7. Geared life: every halo step clicks the WARMTH knob one detent with the same overshoot; the odometer rolls.
8. VU meter: cream face, red zone, needle at rest until TAPE flips on (on the beat, 5.0), then riding the music.
9. Bat toggles on hex nuts + jewel lamps that light up with a glow.
10. The legal pad: torn perforated top, blue rules, double red margin, handwriting, a coffee ring, a paper clip, a
    pencil; the third box is ticked on the beat (5.5) and struck through.
11. App chrome: stitched leather header, brushed "‹ Notes" button, a segmented control with a pressed-in segment.
12. Depth: walnut desk, the objects on it, the leather header, the lamp shade (foreground plane), a defocused
    fountain pen (nearest plane); a slow log push toward the dial and back to ANCHOR.
13. Moovi's action: waves hi, fogs his own glass with his breath and writes "hi" in the fog with a fingertip.
14. Bottom-left 520x160 calm (bare walnut).

## Five ideas
Hero: 1 a notes app with a leather header. 2 a flip clock. 3 a turntable music app. 4 a desk app that IS a desk
(leather, walnut, a legal pad, an aluminium control plate under one lamp). 5 (BUILT, 4 + 5) ...and it is Moovi's desk:
he stands under his own glass, and his brass halo is geared to the WARMTH dial.
Moovi's action: 1 waves. 2 taps the glass. 3 the dome lifts off. 4 he flips a toggle. 5 (BUILT) waves hi, breathes on
his own glass and writes "hi" in the fog with a fingertip (the hand rides in front of the body, handZ).
Transition out: 1 crossfade. 2 the lamp goes out. 3 a notepad page tears. 4 the dial lens grows. 5 (BUILT)
CONDENSATION BLOOM: his breath fog spreads past the dome over the whole frame as a condensation front with beaded
droplets on its edge; behind the front the world is already the next style (frosted glass).

## Self-check (frames/skeuo; scores /10)
Round 1: 1 glass Moovi 6 (striped "window" reflections read as stray discs; grey) | 2 light 8 | 3 textures 8 |
4 stitches 8 | 5 deboss 7 (LEVEL collided with the maker's plate; header subtitle under the stitches) | 6 dial 8 |
7 geared life 6 (knob index and needle disagreed) | 8 VU 8 | 9 toggles 8 | 10 legal pad 7 (pencil crossed the list into
Moovi) | 11 chrome 6 (back button hidden under the lamp glow) | 12 depth 7 (lamp shade cut off) | 13 action 8 | 14 9.
Fixes: ice tint and body in the glass shader, a soft rectangular window and a softbox in his reflections instead of
stripes, GL at 0.66 scale (cleaner edge); LEVEL and the subtitle removed; needle = knob index; pencil laid along the
bottom of the pad; the back button moved clear of the lamp; the lamp shade brought into frame.
Round 2: 1 glass Moovi 8 | 5 deboss 8 | 7 geared life 8 | 10 legal pad 8 | 11 chrome 8 | 12 depth 8. Every detail 7+,
weighted three 8 / 8 / 8.
Transition windows checked at 6.90 7.00 7.15 7.30 7.45 (against the glass placeholder): no black or grey frame from
skeuo itself, one Moovi (the front grows out of his body, so glass's Moovi replaces him in place), no size jump.
Weakest: the glass body reads a little grey under the walnut (it refracts the desk honestly); the halo reads as a
ship's wheel in brass (that is the canon wheel, but brass makes it nautical).
Perf (SwiftShader, sweep 4.5-7.5 every 0.1): mean 199 ms, p95 295, max 327. Bloom window with the real glass scene
(6.5-7.5 @0.05): mean 367, max 576. Checked against glass at 6.9-7.5: the front grows out of his body, the halo turns
from brass to frost in place, glass lands exactly at 7.5.

## Taste defaults for the owner's yes
Walnut #4A2A17-#7C4A2C, tan leather #70381E, header leather #3A1E12, thread #EAD9B6, brass #C89A40, aluminium
#CED2D6-#A8ACB1, legal pad #FBF0B4, ink #1D2B58, ember #E8603C. Fonts: Fraunces 600 (debossed labels, header italic),
Instrument Serif italic (handwriting), Inter Tight 600 (buttons), JetBrains Mono (odometer, VU). TAPE on at 5.0, the
tick at 5.5, fog 5.5-5.9, "hi" 6.0-6.55, bloom 6.9-7.5 (radius ~ k^2).

## Fix round (judge wave 1: 7.2; craft 8, Moovi 7, depth 8, motion 6, finish 7)
- Glass edge: moovigl at 0.85 scale (was 0.66), so the arms and feet are smooth; contact shadows (multiply) where his
  feet meet the leather, plus one under the whole dome.
- "hi": the fog is denser and whiter; the wipe now has a bright beaded lip of pushed-aside water on both sides, and
  three drips run down from the strokes after writing (6.5-6.85). The fog covers his eyes only from 6.82.
- App chrome: the leather header is fixed to the screen (the desk moves under it), so it is never clipped.
- Motion: a deeper push (1.12, toward the dial) and back to ANCHOR by 6.86.
- Bloom: the front is taller (y x0.68), so the brass halo and the body swap together (whole figure swapped by ~7.12).
Scores after the fix: 1 glass Moovi 8 | 11 chrome 9 | 13 action 8 | 12 depth 8.
Perf: skeuo alone 4.5-7.5 @0.1: mean 212, max 465. Bloom window with glass (6.6-7.5 @0.05): mean 316, max 501.
