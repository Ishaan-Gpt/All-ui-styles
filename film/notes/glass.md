# 03 glass (7.5 -> 10.5): master spec

## What the finest real examples look like
Glassmorphism at its best (the frosted-pane dashboards and music/weather widgets of the best product studios, and the
OS-level "material" blur layers it came from) is a stack of translucent panes floating over a saturated, slowly moving
colour field. The craft is all in the pane: the backdrop is blurred hard (20-40 px) and its saturation is pushed up
(the colour under frosted glass looks richer, not greyer), a faint white wash (8-20 %) sits on top, a fine noise stops
the blur from banding, and a 1 px inner light border (bright on the edge that faces the light, fading to almost
nothing on the far edge) is what makes the edge read as a cut glass edge rather than a grey rectangle. Panes at
different depths use different blur radii (the far ones are milkier), each throws a soft, wide, slightly blue drop
shadow, and a specular sheen slides across when the light moves. Type is white at several opacities (100 / 72 / 48 %)
in a clean grotesque, icons are thin even strokes, and controls sit in smaller nested panes (pills, pucks) that are
frostier than their parent. Motion is calm and springy: a press dips a pane, a light ripple runs through the glass,
bars bounce to the music, the colour blobs drift and breathe.

## Craft details (12+, the three weighted ones marked W)
1. **W** Real backdrop blur: every pane shows the blurred, saturation-boosted world behind it (blobs AND the panes
   behind it), not a flat tint. Three blur depths: far panes 1/16, cards 1/8, Moovi's front panes 1/8 + a heavier back pane.
2. **W** The 1 px inner light border: a gradient stroke, bright on the light-facing edge, ~0.1 on the far edge, plus
   a second inner dim line on the shadow edge; the bright side follows the moving light.
3. **W** Moovi made of glass panes: a back pane (whole silhouette, milkier, deeper ice-blue), a middle body pane and a
   front face pane, each with its own border and shadow, separating with parallax; smoked-ink glass eyes with a
   highlight; a frosted halo ring with glass-bead knobs, each bead with a specular dot.
4. Saturated colour field: 7 moving blobs (violet, electric blue, magenta, coral, teal) over deep navy, breathing on the beat.
5. Noise on every pane (baked tile) to kill banding; film grain on the whole frame.
6. Specular sheen: a diagonal light band that slides across all glass once (the light moving), plus edge glints.
7. Soft wide blue-black drop shadows under every pane (offset down, 40-60 px blur), lighter for near panes.
8. Real UI density: top nav pane (brand mark, 4 tabs with active pill, search field, bell with badge, avatar, time),
   a music card (art, title, artist, progress with times, 3 controls, live EQ bars), a weather card (city, temp,
   condition, hi/lo, 5-hour forecast row with drawn icons), a focus/list card, a dock with 5 icons and a running dot.
9. Type hierarchy: Inter Tight 600/500/400 at 64/28/20/16 px, white at 100/72/48 % opacity, tracking on small caps labels.
10. Drawn, consistent icons: 2 px round strokes on a 24 px grid (play, pause, prev, next, sun, cloud, rain, bell, search, home, grid, chat).
11. World with 3+ depth planes: the blob field, far milky panes, the UI cards and Moovi, and a big defocused
    foreground glass sliver crossing the right edge; parallax between them as the camera slides.
12. Moovi's action reads: he taps a frosted play puck beside his hand; the puck dips (spring), a light ripple runs
    through the glass, the icon morphs play -> pause, the EQ bars and progress start, the blobs pulse to the beat.
13. Camera always moving: log push + lateral slide with depth parallax, returning to ANCHOR for the hand-over.
14. Bottom-left 520x160 calm (only blur field there).

## Five ideas
Hero:
1. A dashboard of frosted cards over blobs, static. (a Dribbble shot)
2. Cards fly in staggered. (an intro, not a world)
3. A music card with Moovi as the album art. (sticker)
4. Moovi as a stack of three frosted panes that separate in depth as the camera slides past, inside a full glass
   music/weather desktop whose colour field breathes to the track. (BUILT)
5. The light source itself moves across the glass world; every border and sheen follows it. (BUILT, as the light)
Moovi's action:
1. Waves. 2. Spins his halo. 3. Plays the album. 4. Taps a frosted play puck by his hand: dip, ripple, play->pause,
   the music starts and the field pulses. (BUILT) 5. Wipes the frost off a pane. (kept for later)
Transition out (to 04 neumorph):
1. Crossfade (banned). 2. Shatter (cliche). 3. Frost thickens to white (a fog frame). 4. The panes laminate into one slab.
5. THE FROST SHEET: the foreground sliver sweeps across as a frosted pane revealing the next world. (built first, then
   DROPPED: too close to skeuo's frost/condensation mask and liquidglass's glass-rod sweep already in the log)
6. THE GLASS DOORS: the glass world splits behind Moovi into two frosted slabs that slide apart (lit slab edges, a soft
   shadow on the room); Moovi stays at ANCHOR while his panes laminate into one and the frost fills to opaque soft
   plastic, settling into his extruded neumorphic self. (BUILT)

## Taste defaults for the owner's yes
Navy #0B1030 base; blobs violet #6A3CFF, blue #2F6BFF, magenta #FF3D9A, coral #FF8A5B, teal #19C3C9, ice #9FD3FF;
pane wash white 10-18 %, borders white 70 % -> 8 %; Inter Tight; light moves left -> right over the shot; tap at 8.5 s
(beat), sheen at 9.0-9.6 s; transition sheet 9.9-10.5 s.

## Self-check log
Loop 1 (sheet 7.5-10.1, full-res 8.55): compound Moovi borders showed seams at every arm/knob joint -> replaced strokes by
mask-minus-shifted-mask rims (seamless); Moovi read purple -> ice tint + less saturated frost; rimmed bokeh read as soap
bubbles -> soft discs; transition pane at first defrosted the whole frame at once (a fog frame) -> rebuilt as a
travelling pane (glass world | frosted band | sharp next world), never one blurred frame.
Loop 2 (sheet + 7.7/8.6/9.0/9.45 full-res): back pane pushed further and deeper blue so the stack reads; sliver moved
right so it stops covering the weather card; perf 394 -> 200 ms (bbox-limited frost, derived snapshots).
Final scores: 1 backdrop blur 8 (W) | 2 inner light border 8 (W) | 3 Moovi of panes 8 (W) | 4 colour field 8 | 5 noise 7 |
6 sheen 7 | 7 shadows 8 | 8 UI density 9 | 9 type 8 | 10 icons 8 | 11 depth planes 8 | 12 action reads 7 | 13 camera 7 | 14 calm corner 9.
Lowest: noise (fine, low contrast at 1080p), sheen (one pass, subtle), the tap (his hand covers half the puck).
Loop 3: transition rebuilt as THE GLASS DOORS (log conflicts); the milky Moovi showed pane noise -> noise fades with the milk.
Transition windows checked at 9.85 / 9.9 / 10.0 / 10.08 / 10.16 / 10.24 / 10.32 / 10.4 / 10.46 / 10.5: no black or grey
frame, one Moovi throughout (he stays in front, same silhouette at ANCHOR, the neumorph Moovi under him), no size jump. Perf: span mean 197 / max 314 ms; window (doors) mean 319 / max 373 ms.
