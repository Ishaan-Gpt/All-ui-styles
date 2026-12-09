# 07 clay: Claymorphism (TL.clay = 19.5 -> 22.5, out to 08 liquidglass in [21.9, 22.5))

## What the finest claymorphism looks like (the craft, not one product)
Claymorphism is the soft, toy-like evolution of soft UI: every surface is an *inflated* pastel object, as if pressed out
of modelling clay and filled with air. The best work (kids' banking, habit and fitness apps, playful landing pages)
shares a recipe: a light pastel ground, very large continuous corners, chunky padding, and on every object the same
four-layer shadow stack: a wide, soft, *coloured* outer shadow toward the bottom-right, a tight contact shadow, an
inset white highlight hugging the top-left inner edge and an inset tinted shade on the bottom-right inner edge. Icons
are small 3D clay sculptures (a flame, a bell, a heart) with one glossy dot. Type is round, heavy and friendly in a
deep plum-navy ink, never black. Motion is squishy: things press in, spring back with overshoot, and wobble in
staggered waves. One key light from the top-left governs every highlight and shadow in the frame.

## Craft details (checkable). W = weighted (the three that matter most)
1. **W  Inflated shadow stack** on every card, pill and icon: coloured soft outer shadow (blur ~40, offset ~(14,22),
   tinted from the object's own hue), a tight contact shadow, inset white top-left highlight, inset tinted
   bottom-right shade, a soft glossy bloom top-left.
2. **W  Moovi is clay**: matte ice-blue modelling clay (3D SDF, `moovigl` with a clay shader): wrap-lit from the same
   top-left key, pastel violet-blue shade side, broad low sheen, fingerprint micro-noise, glossy ink bead eyes; his
   halo wheel is the same clay. Coloured clay shadow behind him like every card.
3. **W  Squish physics**: anticipation crouch, hop, a big squash on the landing beat (21.0) about his feet with a
   spring settle; the pad he lands on dents; a staggered spring wave runs out through every card by distance.
4. Pastel palette: lilac-cream ground, mint / butter / peach / lavender / sky cards, one coral CTA; low contrast.
5. Huge corners (44-60 px cards, full pills), chunky padding, generous gaps.
6. 3D clay icons drawn by me (flame, bell, note, play, home, chart, chat, gear, sparkle, arrow) in one language:
   same shading stack, same glossy dot.
7. Real UI density: sidebar nav with active state, greeting header + avatar + bell badge, streak card with number
   roll and progress ring, week chips, toggles, stat chips, CTA, a music card with art, title, progress and an
   equaliser of clay beads.
8. Type hierarchy: Bricolage Grotesque 800 for display numbers/headings, Inter Tight 600/500 for labels; plum ink
   `#2E2A4F` at 100/70/45 % for primary/secondary/tertiary.
9. States: the CTA shows a real pressed state (inset deepens, scale 0.95) when Moovi pokes it; toggles flip with a
   spring; the streak number rolls 12 -> 13 on landing.
10. Three depth planes + room: a blurred far dashboard, the sharp mid cards with Moovi, out-of-focus foreground
    clay blobs crossing the frame; parallax per plane.
11. Motivated light: one big soft key top-left (light pool on the wall), all shadows bottom-right, warm bounce.
12. Camera: log push that follows the hop up, a landing bump, an ease home to ANCHOR before the transition.
13. Texture at 100%: fine matte clay noise on every surface so no crop is a flat gradient.
14. Transition: fly through the foreground clay donut's hole; the hole is the next world; the ring stays clay-lit.

## Five ideas
Hero: 1 a clay dashboard grid. 2 Moovi presses a clay button. 3 cards orbit Moovi. 4 a toy-box habit app where
Moovi stands on a "bounce pad" cushion card. **5 (built)** 4 + the landing shock: his squish dents the pad and the
whole UI answers in a staggered spring wave (streak rolls to 13, toggle flips, equaliser jumps, +1 sticker pops).
Moovi's action: 1 waves. 2 walks on. 3 rolls in as a ball. 4 hops on the pad. **5 (built)** crouch, hop, land on the
beat in a big squash, then pokes the coral "Squish!" pill.
Transition out: 1 crossfade (banned). 2 card flip. 3 the poked pill inflates into a full-frame bubble (built, then
dropped: elevation owns "a container grows into the next frame"). 4 a clear ceramic glaze pours down the frame (built,
then dropped: liquidmetal owns "a liquid sheet over the frame"). **5 (built)** THROUGH THE DONUT: the soft, out-of-focus
peach clay donut that floats in the top-left foreground all shot is flicked at the lens by the poke; it swings in
front of Moovi with its hole lined up on him and rushes at the camera (log-even growth), the liquid-glass world inside
the hole, the defocused clay ring (coloured shadow, top-left key, gloss bloom) sweeping out past every edge, so the
hole is the whole frame on 22.5.

## Self-check scores (loop 3: sheets frames/clay/sheet.jpg, frames/clay-tx/sheet.jpg, full-res 19.50, 21.08, 21.88, 22.20)
| # | detail | L1 | L2 | L3 |
|---|---|---|---|---|
| 1 W | inflated shadow stack | 8 | 9 | 9 |
| 2 W | Moovi is clay | 6 (grainy, aliased) | 8 | 9 (hand clipped -> canvas widened; shadow de-stepped) |
| 3 W | squish physics + spring wave | 7 (confetti over him) | 8 | 8 |
| 4 | pastel palette | 9 | 9 | 9 |
| 5 | corners / padding | 8 | 8 | 8 |
| 6 | clay icons | 7 (play over title) | 8 | 8 |
| 7 | UI density | 8 | 8 | 8 |
| 8 | type hierarchy | 8 | 8 | 8 |
| 9 | states (press, toggle, rolls) | 6 (roll clip leak) | 8 | 8 |
| 10 | three depth planes | 8 | 8 | 8 |
| 11 | motivated light | 8 | 8 | 8 |
| 12 | camera | 6 (halo cropped at apex) | 8 | 8 |
| 13 | texture at 100% | 7 | 7 | 7 |
| 14 | transition | 7 (two Moovis via magnified bubble) | 8 (glaze) | 8 (donut, after two device clashes) |
Lowest: texture at 100% (7), corners (8), camera (8). Transition window checked at 21.9/22.05/22.15/22.25/22.35/22.42/
22.48/22.5: no black or grey frame, one Moovi at a time (the opaque ring hides the clay one while the hole shows the
glass one at the same ANCHOR), no size jump, ends on liquidglass's own frame. Incoming check from flat at 18.9/19.2/19.45/19.5: clay at ANCHOR, camera z = 1 before 19.5.
Perf (SwiftShader, 0.05 / 0.02 steps): clay 19.5-21.85 mean 146, max 198 ms; donut window 21.9-22.48 mean 280, max
336 ms (includes the full liquidglass render).

## Taste defaults for the owner's yes
Ground `#F3EDF8`->`#E9E1F2`; cards mint `#BDEBD7`, butter `#FFE9A6`, peach `#FFD2BE`, lavender `#D8CBFA`, sky
`#C8E3FA`, CTA coral `#FF8E78`; ink `#2E2A4F`. Fonts Bricolage Grotesque 800 + Inter Tight 600. Key light top-left,
shadows (14,22) blur 40. Hop: crouch 20.2, take-off 20.5, land 21.0 (beat), poke 21.9, donut flight 21.94-22.5 (log-even
growth, defocus blur 14 -> 26 px, peach `#FFD9C8` / `#C97A62`).
Copy: "Hi, Moovi", "Bounce streak", "Squish mode", "Soft landing", "Plum Rain / Kelo & Nimo", "Squish!".

## Fix round 1 (blind judge wave 1: clay 7.4, transition 6)
- Transition: the donut is now drawn SHARP at full res (tube shading, top-left key, gloss bloom, matte grain, light lip
  line, coloured shadow); the ring thins as it nears (perspective) so it never covers most of the frame; it is fully
  out of frame by T-0.07, and the last frames are the liquid-glass frame itself (no vignette left at T-0.05).
- Far dashboard blurred 5 -> 13 px (no half-legible words). Clay micro-texture softened (low-frequency only, overlay
  0.16 -> 0.08), frame grain 0.035 -> 0.018. Stronger warm key light pool top-left (soft-light + screen). Contact
  shadow under Moovi 0.42 -> 0.62 with a wider falloff, coloured silhouette shadow 0.34 -> 0.46. The poke on "Squish!"
  now squashes Moovi (13 % about his feet, with a small rebound).
- Rescored: 13 texture 8, 11 light 8, 14 transition 8 (crisp ring, both images legible at every sub-step 21.95/22.1/
  22.2/22.3/22.38/22.45). Perf: 19.5-21.85 mean 146 / max 205 ms; window mean 321 / max 370 ms.
