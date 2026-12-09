# 01 neobrutal (1.5 -> 4.5): master spec

## What the finest real examples look like
The best neobrutalist product pages (the loud indie-SaaS and creator-tool landing pages of the mid 2020s) are flat but
never thin: a warm cream paper ground, a small set of candy fills (lemon, bubblegum, mint, sky) used as solid blocks,
every shape cut out by the same heavy ink outline (3-5 px at 1x), and every card lifted by a HARD offset shadow (pure
ink, no blur, 6-12 px down-right). Type is chunky grotesque at display sizes with tight tracking, set against small
mono labels. Buttons are fat pills whose pressed state is the shadow collapsing (the button travels into its shadow).
Decoration is sticker-like: starbursts, rotated badges, a hand-drawn arrow, a marquee tape. The motion is snappy and
physical: things slam, overshoot and settle; nothing fades.

## Craft details that must read in the frames (W = weighted)
1. (W) One ink outline weight across the whole page (4 px at 1x; Moovi 5 px), pure ink #121015, never grey.
2. (W) Hard offset shadows, unblurred, all to the same light direction (down-right), and the PRESSED state of the giant
   button = the pill sliding into its shadow (offset 14 -> 0).
3. (W) Moovi made of the style: a die-cut ice-white card figure, thick ink outline, flat ice-blue shading crescent with
   a halftone dot screen, hard ink drop shadow, flat halo wheel with outlined knobs; round body, tall eyes, 8 spokes.
4. A real product page: browser chrome, nav (logo, 4 links, a pill CTA), headline, sub copy, two buttons, social proof
   (avatars + count + stars), a stats card with a segmented control, a chart, chips, a settings toggle card.
5. Type hierarchy: Bricolage Grotesque 800 display (tight), Archivo 800 caps for buttons, Inter Tight body, JetBrains
   Mono for labels and numbers.
6. A marquee tape that scrolls (and kicks when the punch lands) + a second tilted tape in the foreground.
7. Stickers: a starburst badge, a rotated "NEW" pill, a smiley, a hand-drawn arrow doodle, all outlined + hard shadow.
8. Drawn icon set on one grid (3 px stroke, round caps): arrow, play, bolt, check, star, bell.
9. UI states: hover (cursor on "See demo", lifted), focus ring, toggle ON with a spring, selected segment, pressed pill.
10. Data that lives: counter ticking and rolling +1 on the punch, bars re-growing on the spring.
11. The layout spring: after the punch, every card jumps with a damped spring, staggered by distance from the button,
    its shadow lengthening while it is in the air.
12. A world in depth: backdrop with other windows (only in the wide opening), the browser window with its hard
    shadow, a dot-grid page plane with a giant outlined watermark word (parallax), the cards, Moovi, front stickers
    and the foreground tape (parallax faster).
13. Camera: opens wide (window in the room of the backdrop), log push, anticipation on the wind-up, a punch kick
    (shake), lands exactly on ANCHOR.
14. Upper third calm in 1.5-3.25 (title), bottom-left 520x160 calm always.

## Five ideas
Hero: 1 a flat landing page. 2 a scrolling landing page. 3 a pricing table. 4 a live product page in a chunky browser
window, opened wide, whose cards are physical cut cards with real hard shadows. 5 (BUILT, 4 + 5) ...and the page is
alive like a used product: cursor hovering, toggle flipping, counter ticking, marquee running.
Moovi's action: 1 waves. 2 jumps onto a card. 3 drags a slider. 4 presses a button. 5 (BUILT) waves hi on the wide
shot, winds up, and PUNCHES the giant "PRESS ME" pill: it slams into its shadow, a "PLONK!" starburst pops, and the
whole layout springs.
Transition out: 1 crossfade. 2 card flip. 3 the page slides away. 4 the giant button presses through. 5 (BUILT)
CARD-STAMP WINDOWS: six neobrutal cards (thick ink border, hard shadow) slam down one after another in a bento
layout, each a window onto skeuo at its exact place; the ink gutters then close and the shadows fall to zero on T.

## Taste defaults for the owner's yes
Palette: cream #FFF3DC, lemon #FFE14D, bubblegum #FF8FC7, mint #7DE3B8, sky #8EC2FF, ink #121015, Moovi ice
#F7FAFD / #CFE6F7. Fonts: Bricolage Grotesque 800, Archivo 800, Inter Tight 500, JetBrains Mono 600. Outline 4 px
(Moovi 5 px), shadow 10 px. Punch on the beat at 3.5. Card stamps 55 ms apart from 3.90.

## Self-check (frames/neobrutal, frames/neobrutal-x; scores /10)
Round 1 (first build): 1 outline 8 | 2 hard shadows + pressed pill 8 | 3 Moovi made of the style 8 | 4 real page 9 |
5 type hierarchy 8 | 6 marquees 8 | 7 stickers 7 (PLONK! too small, hidden under the chart) | 8 icons 7 (bolt collided
with "PRESS ME") | 9 UI states 8 | 10 live data 8 | 11 layout spring 8 | 12 depth 7 | 13 camera 8 | 14 calm zones 9.
Fixes: PLONK! moved left of the fist over the gap between Moovi and the button, smaller and bolder; "PRESS ME" re-set
with the bolt on its own; card-stamp windows tuned (Moovi's two cards land last with their content held still).
Round 2: 7 stickers 8 | 8 icons 8. Every detail 7+, weighted three 8 / 8 / 8.
Transition windows checked at 3.90 4.02 4.12 4.20 4.30 4.40 4.48 4.50: no black or grey frame, one Moovi (the windows
show skeuo's Moovi exactly where the neobrutal one stands, so he is one figure changing material), no size jump.
Weakest: depth at ANCHOR is mostly parallax between page, stickers and the front tape (the room of windows only shows
in the wide opening); the watermark word is faint.
Perf (SwiftShader sweep 1.5-7.5 every 0.05 with skeuo): mean 143 ms, p95 252, max 382 (the stamp window renders both).

## Fix round (judge wave 1: 6.6; craft 8, Moovi 6, depth 6, motion 7, finish 6; transition 6)
- Moovi: a 6.5 px ink outline at ANCHOR (13 px stroke covered by the fill) and a 17 px hard ink drop block under his
  body and halo, the same language as the cards.
- Title: the camera opens lower (focus y 196), so the browser tabs and URL sit under the title band (y > 340) for
  1.5-3.25.
- PLONK! moved into the empty gap below the disc, left of the chips; the "100% LOUD" badge left the marquee for the
  empty corner beside the halo.
- Depth at ANCHOR: parallax drift on the front planes x4, the front tape on plane 1.22, the disc raised (24 px block),
  and two oversized stickers on a 1.38 plane, cropped by the frame corners, that slap in with the layout spring.
- Transition: the two centre cards are now ONE tall card over all of Moovi, so he swaps in a single frame (never part
  neobrutal, part skeuo). Once every card has landed (4.235) the full skeuo frame lies under them, so the gutters open
  onto skeuo, never back onto the page; borders and shadows are gone by 4.33. No seam lines.
Re-check: 1.5 3.6 4.05 4.15 4.25 4.3 4.4 4.48: one Moovi per frame, no seams, no black or grey frames.
Scores after the fix: 3 Moovi made of the style 8 | 12 depth 8 | 7 stickers 8 | 14 calm zones 9.
Perf (sweep 1.5-7.5 @0.05 with skeuo): mean 179 ms, p95 310, max 590.
