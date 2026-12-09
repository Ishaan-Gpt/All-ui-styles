# 12 y2k: Y2K glossy gel (34.5 -> 37.5, valid from 33.9)

## What the finest examples look like (the craft)
The turn-of-the-millennium gel interface at its best: candy-translucent aqua plastic, buttons that look like wet
boiled sweets (a dark saturated top under a big white gloss lens, a glowing light bottom where the light gathers
inside), chrome type and rings with a sky-over-horizon reflection, fine pinstripes, bubbles, sparkle glints, LCD
readouts with ghost segments, media-player skins with equalisers, buddy lists. Everything bounces and squishes; light
lives inside the material.

## Craft details (checkable) -- * = weighted
1. * Gel buttons done right: dark top, saturated middle, glowing bottom, a big white gloss lens inset from the top
   edge, a 1 px darker rim, a tinted (not grey) drop shadow. Aqua, lime, tangerine, grape, pink variants.
2. * Moovi is a translucent gel candy (moovigl, custom shade): aqua transmission deepening with thickness, a bright
   inner bottom glow, a top gloss lens, rim fresnel, the background visible through him; his halo is chrome
   (sky/horizon/ground reflection) with sparkles; round body + tall eyes + 8-spoke wheel read.
3. * Chrome: wordmark and the orbit ring with a sky-horizon-ground gradient, a dark horizon line, white rim light.
4. Pinstripes (2 px white every 4 px) over an aqua sky gradient, inside panels too.
5. Translucent plastic panels: frosted aqua fill, inner white highlight edge, chrome rim, tinted soft shadow.
6. LCD: backlit gradient, ghost 88:88 segments behind the time, ticking seconds, scrolling title, kbps/kHz line.
7. Equaliser of gel capsules that dance (noise) and spike on the landing.
8. Playlist: numbered rows, selected row as an aqua gel capsule that springs to the next track on the landing;
   a mini animated equaliser icon on the playing row; gel scroll thumb.
9. Buddy list: gel ball avatars, status dots, italic away messages, counts.
10. Bubbles in three depths: defocused far bokeh, mid bubbles, sharp front bubbles with rim/iridescence/glint;
    a burst from the pedestal on the landing.
11. Motion: Moovi crouches, hops (cheer, halo racing), lands with a jelly squash on the play pedestal (gel squish,
    ripple rings), camera push + landing shake, sparkles twinkle.
12. Type: Archivo expanded italic for labels, Inter Tight for lists, JetBrains Mono for LCD, chrome display type.

## Five ideas
Hero: 1 a page of glossy buttons / 2 a gel desktop with a dock / 3 a translucent computer / 4 a gel-and-chrome media
player skin floating in an aqua pinstriped sky, Moovi on its big play pedestal (BUILT) / 5 ...with a chrome orbit ring
round the pedestal and bubbles in three depths (BUILT).
Moovi's action: 1 waves / 2 presses play / 3 bounces on a button / 4 crouches, hops (cheer, halo racing) and lands
on the play pedestal like jelly: the pedestal squishes, ripples run, the EQ spikes, bubbles burst, the playlist
springs to the next track (BUILT) / 5 blows a bubble.
Transition out -> vaporui [36.9, 37.5): 1 crossfade / 2 chrome sheen wipe / 3 the gel melts / 4 a giant bubble lens
/ 5 BUBBLE FOAM: a rush of gel bubbles rises from the pedestal and the bottom edge, the foam front climbing the frame;
inside every bubble is the next style (lone bubbles ahead of the front magnify it like lenses), rims glinting; the
foam closes over the frame and the rims fade to vaporui at T (BUILT).

## Taste defaults for the owner's yes
Sky #1374CF -> #64C2F2 -> #EAF9FF, pinstripes white 26%; gel aqua #0A6FD6/#2FA6F2/#9BE7FF, lime #3E9A0A/#7DD321/
#E2FF9E, tangerine #D25A00/#FF9A1F/#FFE0A0, grape, pink; chrome sky/horizon gradient; LCD #BDF3FF -> #7FD6F0 with
#0B3A66 segments; Moovi gel aqua (ice white at thin edges, #2E9FE6 deep), chrome halo. Archivo expanded italic,
Inter Tight, JetBrains Mono. Hop: crouch 35.25, take-off 35.5, land on the beat at 36.0, back at ANCHOR 36.85.

## Scores (self-check)
Loop 1 (34.5-37.1 sheet + 36.38 full res): labels collided with the wordmark, thin gel parts ghostly, hands read as
chrome when near the halo, the orbit ring crossed the buddy list, landing bubbles covered his eyes, foam finished at
37.3 (dead 0.15 s). Fixed: label shift, alpha floor 0.72 + more saturated thin gel, halo test dh < 0.012, ring 318x58,
prev/next balls moved below, burst behind him and sideways, floor reflection, foam timed to close at 37.44.
Loop 2 scores: 1* gel buttons 8 · 2* gel-candy Moovi + chrome halo 9 · 3* chrome 8 · 4 pinstripes 8 · 5 plastic panels 8 ·
6 LCD 8 · 7 equaliser 8 · 8 playlist 8 · 9 buddies 7 · 10 bubbles 3 depths 7 · 11 motion 8 · 12 type 8.
Lowest: buddies, bubbles (7).
Transition checked at 36.95/37.1/37.2/37.3/37.38/37.44/37.46/37.5 against the real vaporui: no fog/black frames, one
Moovi (split by the foam front at the same place and size), exact at 37.47.
