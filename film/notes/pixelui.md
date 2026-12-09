# 17 8-bit game UI (TL [49.5, 52.5), renders valid from 48.9)

## What the finest 8-bit game UI looks like (the craft)
The best late-era 8-bit adventure screens are built on a hard native grid (here 320 x 180, every native pixel = 6 x 6
screen px, integer only, no smoothing, no sub-pixel motion). A small fixed palette (here ~40 invented colours), hard
alpha, hand-placed clusters instead of gradients, ordered dither only on big skies. The UI is a set of 9-slice boxes
with a 2 px light border inside a dark rim on a deep navy fill, a 5 x 7 bitmap font with a 1 px drop shadow, a status
strip (name, hearts, segmented HP / MP bars, level and XP, coins, timer), an inventory grid of 16 x 16 slots with
hand-pixelled icons and a blinking hand cursor, a quest tracker, and a dialogue box with a portrait, a name tab, the
typewriter text and the blinking "next" arrow. The world is layered parallax (sky, clouds, far mountains, mid hills
with a castle and a waterfall, near tree line, the ground tiles, a foreground fringe), animated the way the hardware
did it: palette cycling on water, 2-frame grass and flags, stepped sprite animation (12 fps), integer camera scroll,
a 2 px screen shake on a landing.

## Craft details (checkable) - * = weighted
1. * Hard pixel grid: every element on the 6 px native grid, nearest-neighbour, no AA anywhere, integer scroll.
2. * Moovi is a hand-pixelled sprite: 1 px selective outline (dark navy, lighter on the lit side), 4-tone ice ramp lit
   from the sun (upper-left), a highlight cluster, a rim-light column on the shadow side, pixel eyes with a 2 x 2
   highlight and a 1 px glint, the 8-spoke halo wheel with knob balls (back knobs behind the ring) that steps a spoke a
   second; stepped 12 fps life, a 2-frame wave.
3. * Real game-UI density: status strip (name, 5 hearts, HP and MP bars with segments, LV + XP bar, coins, timer),
   inventory 4 x 3 with 9 drawn icons + empty slots + hand cursor, quest tracker with a tick, dialogue box with
   portrait, name tab, typewriter text, blinking arrow.
4. 9-slice boxes: dark rim, 2 px light border, 1 px inner shade line, navy fill, rounded 1 px corners, same everywhere.
5. Bitmap font 5 x 7 (+ lowercase with descenders), 1 px drop shadow, proportional spacing, never a system font.
6. Palette discipline: one fixed invented palette, no colour outside it, no gradients except ordered dither in the sky.
7. Parallax depth: 6 planes (sky + sun, clouds, far snowy peaks, mid hills with castle and waterfall, tree line,
   ground, foreground fringe) at distinct scroll rates.
8. Motivated light: a low morning sun upper-left; mountains, hills, trees, chest and Moovi all lit from that side,
   with shade on the right; a sun glow in dither rings.
9. Hardware motion: palette-cycled waterfall and lake shimmer, 2-frame grass/flowers/flags, clouds drifting at their
   own speed, integer scroll, 2 px shake on the landing, the camera following the jump with a lag.
10. The action reads: anticipation squash, jump, landing on the beat (51.0) with dust puffs, the chest pops open with
    a sparkle burst, the ICE GEM arcs into an empty slot, slot flash, "+1", coins roll, XP fills and LV 7 -> 8 blinks.
11. Tile craft: 16 px ground tiles (grass lip with blades, dirt with pebbles and strata), no visible repeat.
12. Bottom-left 520 x 160 calm (plain dirt tiles only, the dialogue box starts at screen x 552).
13. Transition: the NES room scroll into the 90s desktop, Moovi pinned and re-made as the seam crosses him.

## Five ideas
Hero: 1 a platformer level with a HUD. 2 an RPG overworld map. 3 a turn-based battle menu. 4 (BUILT) a side-view
adventure field at morning with the whole game UI around it (status strip, inventory, quest, dialogue) and 6 parallax
planes. 5 (BUILT, on 4) the UI is alive with the action: the find ripples through every panel (slot, coins, XP, LV,
quest, dialogue).
Moovi's action: 1 walks. 2 waves. 3 hits a block from below (a known trope). 4 (BUILT) hop-walks in, crouches, jumps
and ground-pounds on the beat; the chest beside him bursts open and the ICE GEM flies into his inventory. 5 (BUILT)
then a 2-frame sprite wave, halo ticking twice as fast.
Transition out into 18 bevel90s: 1 pixel dissolve. 2 iris-out. 3 palette fade. 4 save to floppy. 5 (BUILT) THE ROOM
SCROLL: the camera hard-scrolls one screen right like an 8-bit dungeon (6 px steps); the next room is the 90s
desktop, its leading 8 px column still blocky as the "game" draws it; Moovi stays centred and is re-made from sprite
to bevelled controls as the seam crosses him.

## Taste defaults for the owner's yes
Native 320 x 180 at 6 px. Sky #2F64C8 -> #E8F6FC in 7 dithered bands, sun #FFF6C8 / #FFE08A; peaks #6A8CC0 / #9DBFE6
/ snow #F2F8FF; hills #2E7D3C / #64C25C; castle stone #B9B2C8 roof #C8443C; ground grass #58C34A dirt #B06F3C; UI
navy #10183A, border #FFFFFF / #8FB8E8, gold #FFD34A, HP #5CE06A, MP #4FB4FF, XP #FFB33C. Moovi ramp #1B2B57 /
#6FA0D8 / #B5D6F2 / #E6F3FC / #FFFFFF. 12 fps sprite steps; crouch 50.38, jump 50.5, land 51.0 (beat), gem in slot
51.55, wave 51.25-51.85, room scroll 51.9-52.5. Copy: MOOVI, ICE GEM, LV 8, "find the 8 spokes", Kelo Vale.

## Scores (self-check)
(filled in by the loop below)
