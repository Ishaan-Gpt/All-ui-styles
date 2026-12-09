# 09 elevation: Paper and ink elevation (scene 25.5 -> 28.5, valid from 24.9)

## What the finest examples look like (the craft)
The best paper-and-ink interfaces treat the screen as a desk of real card stock under one soft overhead light. Every
surface is an opaque sheet at a measured height; height is never drawn with outlines, only with two shadows (a tight
directional key shadow that drops downward and a wide ambient penumbra), so a 1 dp chip and a 12 dp dialog read as
physically different distances from the table. Touch is ink: a state layer darkens the touched sheet and a circular
ripple blooms from the exact finger point, clipped to the sheet it belongs to. Motion follows the material: sheets
rise on touch (shadow grows and softens), containers transform (a button grows into the next screen, corners
relaxing), lists enter staggered, a snackbar rises from the bottom edge, and a floating action button sits highest
of the resting UI in the one accent colour. Type is a calm grotesk hierarchy (display, title, body, label caps).

## Craft details (checkable)
1. **(W) Two-shadow elevation:** every sheet casts a key shadow (offset down ~1 px/dp, blur ~1.8 px/dp) plus an ambient
   penumbra (blur ~1 px/dp, almost no offset); heights 1/2/4/6/12/20 dp read as different.
2. **(W) Ink ripple from the touch point,** clipped to the touched sheet, with a state-layer darkening, then fading.
3. **(W) Moovi is a stack of cut paper sheets** (ice-deep base with feet, ice mid with arms, white top body, ink eye
   cut-outs, a two-ply paper halo wheel) whose sheets separate in height when he is touched (inner shadows grow).
4. Elevation drives parallax: higher sheets move more and scale slightly more under the camera orbit.
5. Paper thickness: each cut sheet shows a 1 px darker edge on its lower-right, a light edge top-left.
6. Paper grain/fibre visible at 100% on surfaces and cards (no flat fills).
7. Real app density: app bar (menu, title, search field, bell, avatar), nav rail with active pill, now-playing card
   (art, title, artist, slider, times, transport), chips (selected with check), list with avatars/durations/dividers,
   switch card, FAB, snackbar, overflow menu.
8. Original icon set: one 2 px stroke, round caps, 24 grid.
9. Type hierarchy: display 300 on the surface, titles 600, body 400 secondary ink, label caps tracked.
10. The touch wave: the ripple's front travels out across the layout and lifts each card ~3 dp as it passes.
11. Staggered entrances: snackbar rises with decelerate easing; menu scales from its anchor with staggered items;
    chip selection animates the check icon in.
12. Motivated light: one soft key from upper left (warm-white falloff across the desk, soft window bands), all
    shadows agree with it.
13. Continuous life: progress slider and times tick, an equaliser icon dances, halo steps on the beat.
14. A defocused foreground sheet at 64 dp crosses the top-right corner (depth plane 4).
15. Bottom-left 520x160 stays calm (empty surface).

## Five ideas
Hero: 1 a card grid with shadows (a demo) / 2 a dialog opening over a list (one event) / 3 a material showcase of
elevations side by side (a spec sheet, no story) / 4 **a music app at dusk where Moovi is the topmost paper sheet;
a touch on his chest sends an ink ripple through him and out across the whole layout, every card lifting as the
wave passes** (BUILT) / 5 the same, with the room's window light moving across the desk (BUILT as the light bands).

Moovi's action: 1 he waves / 2 he is pressed and sinks / 3 he peels off the surface / 4 **touched: the ripple runs
through his sheets, which lift apart (12 -> 20 dp) and he waves while floating, then settles** (BUILT) / 5 he becomes
the FAB (kept for the transition).

Transition out to swissgrid: 1 crossfade (banned) / 2 a ripple wipe (ripple is this style's own, but a wipe) /
3 a sheet slides over / 4 **container transform: the FAB is pressed, rises, and grows with its shadow and relaxing
corner radius into the full frame; the sheet carries the swiss page inside it; Moovi stays topmost, his paper sheets
flatten to 0 dp and swiss grid modules snap onto him** (BUILT) / 5 every sheet drops to 0 dp and the shadows become
grid lines (unreadable in 0.6 s).

## Taste defaults for the owner's yes
Palette: surface #E7ECF1, card #FFFFFF, ink #17212E / #5A6675, primary indigo #2F4FA2, accent coral #EF6A3E,
snackbar #26303C; Moovi sheets #AFCFEA / #DCEBF7 / #FBFDFF, eyes #0E1A2B with iris #294D8F. Font Inter Tight.
Timings: touch 26.0, lift spring, wave 26.35-27.35, snackbar 26.6, chip 27.0, menu 27.25, FAB press 27.9,
container 28.0-28.44. Camera: log pull-back to 0.8 with an elevation-parallax orbit, back to ANCHOR by 27.9.
Sound: paper slide on lift, soft tap at 26.0, ripple swell, a press at 27.9.

## Self-check scores (/10)
Loop 1 (first build): 1:8 2:5 (ripple greyed his whole body) 3:6 (arm seams stroked, stack too thin) 4:7 5:7 6:6
(grain too heavy on Moovi) 7:9 8:8 9:8 10:7 11:7 12:5 (bands invisible) 13:8 14:5 (a white smear) 15:9.
Fixes: ripple = soft-edged ink disc + state layer at 2.5%; body stack = three discs (base with arms/feet, mid with
hand discs, white top), highlight only on clean outlines, rest separation 2 units; grain halved; window bands deeper
+ a warm screen key top-left; foreground sheet is now a defocused now-playing card (art, title, progress).
Loop 2: 1 two-shadow elevation **8** / 2 ink ripple **8** / 3 Moovi paper stack **8** / 4 parallax 7 / 5 paper edges 8 /
6 grain 7 / 7 density 9 / 8 icons 8 / 9 type 8 / 10 touch wave 7 / 11 entrances 7 / 12 light 7 / 13 life 8 /
14 foreground sheet 7 / 15 calm corner 9. Lowest: parallax 7, touch wave 7, light 7.
Transition window checked at 27.9 / 28.05 / 28.2 / 28.32 / 28.42 / 28.48: no black or grey frame, one Moovi (paper
until his swiss modules land on him, then the swiss figure), no size jump (same geometry, ANCHOR from 27.9).
Perf (sweep 25.5-31.5 step 0.05, both scenes): mean 64 ms, p95 105, max 134.

Judge round 1 (7.0, below bar) fixes: search field reflowed left (x 136-606) so the halo never covers it; the ghost
"Evening" word and its label cut; cards are now hand-cut stock (outline wanders 0.75 px, a cut-thickness ply and a
light catch on the cut), long paper fibres over every card, ink bleed on all printed type; Moovi's sheets offset
3.2 units down-right with 34% inner shadows, his cast shadow on the surface at 46% and offset further.
09->10 convergence: sheets flatten 27.95-28.2, the paper wheel soaks to swiss red 27.98-28.24, the swiss plate cuts
score the paper body; modules land with a 7-unit slide (was 22) finishing by 28.4. Checked 27.95/28.1/28.2/28.3/
28.38/28.45/28.48: no white->red pop, nothing rearranges after 28.3.
Loop 3: 1:8 2:8 3:9 4:7 5:9 6:8 7:9 8:8 9:8 10:7 11:7 12:7 13:8 14:7 15:9. Perf: mean 88 ms, p95 143, max 195.
