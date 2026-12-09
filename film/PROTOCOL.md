# The quality protocol (every style, no exceptions)

These rules come from the first 100-styles film. The owner called its first 25 styles "10/10"; the later ones were
"very simple or very bad, not at the pinnacle of finesse which they are in reality". This protocol fixed it.

1. **Master spec first, before code.** `notes/<id>.md`: what the finest real examples of this UI language look like
   (described as a craft, never one product), and **at least 12 concrete, checkable craft details** (for glass:
   background blur radius, the 1 px inner light border, saturation boost under the pane, noise to stop banding, the
   specular edge that moves with the light, layered panes at different blur depths...). Mark the **3 that matter
   most** (weighted).
2. **Five ideas, build the 4th or 5th.** For the hero idea, Moovi's action and the transition out. Write all five in
   the notes and in a comment at the top of the scene. The first three are what everyone makes.
3. **Moovi is made of the style.** A flat shape on a backdrop fails automatically.
4. **A world, not a backdrop.** At least 3 depth planes (UI in front, UI behind, the room or space around the screen,
   or a pull-back revealing a device, desk, hand or city), motivated light, secondary detail, and texture that holds
   at 100%: **any 480×270 crop of any frame must show crafted detail.**
5. **Something happens in every frame.** The camera moves (log-space push, ramp, slide, rack focus, orbit). UI
   elements animate the way that style animates (springs, ripples, elastic pills, typing, data ticking).
6. **Self-check loop.** Grab a contact sheet (8 frames) plus 3 full-res frames, score each of the 12 details /10 in
   the notes, fix the weakest, repeat until every detail is 7+ and the weighted three are 8+.
7. **Blind judge.** After each wave a fresh judge (who has not seen notes or code) scores the new styles' stills,
   shuffled among the best previous styles, on five axes /10: craft fidelity, Moovi made of the style, depth and
   world, motion and life, premium finish. Below the bar (the weakest accepted style): the judge's 3 fixes go back to
   the builder, then re-judge. Every transition is checked too (last 0.6 s at 4 sub-steps) for black or grey frames, a
   broken hand-over, two Moovis at once, or a size jump.
8. **Performance:** under ~600 ms a frame in headless SwiftShader. Bake heavy textures once in `setup()`. Avoid
   per-frame allocation churn (it causes periodic 1.5 s frames).
9. **Taste defaults are proposals.** Every palette, font, grade, timing and sound a builder picks is listed in the
   style's notes ("Taste defaults for the owner's yes") for Ishaan's yes.

## Failure modes from the first film (never repeat)

| Weak | Why | Fix |
|---|---|---|
| a flat grid of squares | no material, light, curl or room | real material, shadows, light, a world |
| simple shapes with none of the real density | the medium's richness skipped | fill the frame the way masters do |
| a dark style left as an empty black frame | dark ≠ empty | layers, grain, structure, glow in depth |
| gibberish letters | reads as broken | short invented words or MOOVI's letters |
| a start on flat grey | reads as a broken frame | start on the style's true first state, sharp |
| a transition with fog frames | both images lost | keep both images legible every frame |
| detail drifting into the caption corner | fights the overlay | keep the bottom-left 520×160 calm |

## UI-specific laws (this film)

- **Real UI density.** Real product UIs are dense with purposeful detail: nav bars, tabs, labels, counts, icons,
  avatars, progress, timestamps, states (hover, pressed, focused, disabled), dividers, badges. Build the full screen
  a master team would ship, not three rounded rectangles.
- **Type is the UI's backbone.** Set real type hierarchies (sizes, weights, tracking, line heights) with the fonts in
  `core.js` `FONT` (Inter Tight, Archivo, Bricolage Grotesque, Instrument Serif, Fraunces, Anton, JetBrains Mono).
  Pixel-snap thin lines (draw 1 px lines on .5 offsets) and keep text crisp.
- **Icons are drawn, original and consistent** (one stroke width, one corner radius, one grid), never a known set.
- **The world around the screen.** Pull back to the device, a desk, a hand, a room, a city, a cockpit, or go *into*
  the UI's own space (depth layers, parallax, light). A UI floating on a flat colour is a backdrop.
- **Motion is the style's own motion:** spring physics (overshoot, settle), ripples from the touch point, staggered
  list entrances, elastic pills, typing cursors, data ticking, number rolls, haptic micro-bounces. Use `spring()`,
  `E.outBack`, `kf()`.
- **Invented copy only:** short pronounceable words (Tovel, Brisk, Nimo, Plaza, Kelo...), numbers, times, labels.
  Never real brands, products, people or OS names; never lorem ipsum.
