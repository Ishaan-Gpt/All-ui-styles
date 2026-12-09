# Contract notes: the transition log + builder notes

Every transition is logged here by the builder who owns it, with a **"No other transition may …"** line. Read the
whole log before designing yours; never reuse a device (a shatter, a flip, a wipe by an object, a ripple, a peel,
a pixelation, a fold, a slide-apart...). Also note here: from which time each scene renders valid frames, perf
numbers, and the taste defaults you picked (palette, fonts, timings) for the owner's yes.

Format:
- NN a -> NN+1 b [T-0.6, T): <device in one sentence>. No other transition may <the device class>.

## Log

### 01 neobrutal + 02 skeuo (builder 1)
- 01 neobrutal -> 02 skeuo [3.9, 4.5): CARD-STAMP WINDOWS: six neobrutal cards (thick ink border, hard offset shadow,
  impact ticks) slam down one after another (55 ms apart) in a bento layout, each a window onto skeuo at its exact
  place; one tall centre card over all of Moovi lands last with its content held still (he swaps in one frame), then the
  full skeuo frame lies under the cards, the ink borders and shadows are gone by 4.33. No other transition may stamp, slam or deal cards/tiles/panels in as windows onto the next style (no
  bento/grid-of-windows reveal).
- 02 skeuo -> 03 glass [6.9, 7.5): CONDENSATION BLOOM: Moovi's breath fog spreads off his glass dome over the whole
  frame as an fbm-edged condensation front with beaded droplets riding its edge; behind the front is the next style.
  No other transition may use fog, breath, condensation, frost or mist spreading as a mask.
- Render from: neobrutal valid from 1.5 (opens film 1, lit on frame 1, upper third calm to 3.25; reaches ANCHOR at
  3.95). skeuo valid from 3.9 (camera at ANCHOR until 4.5, back on ANCHOR from 6.86).
- Perf (SwiftShader): neobrutal + skeuo sweep 1.5-7.5 @0.05: mean 179 ms, p95 310, max 590 (after fix round 1). skeuo alone 4.5-7.5:
  mean 212, max 465; bloom window 6.6-7.5 with the real glass scene: mean 316, max 501 (glass dominates; skeuo skips
  its own render once the front has passed every pixel). skeuo uses moovigl (glass shade, key 'skeuo', scale 0.85).
- Taste defaults for the owner's yes: neobrutal cream #FFF3DC, lemon #FFE14D, bubblegum #FF8FC7, mint #7DE3B8, sky
  #8EC2FF, ink #121015; Bricolage Grotesque 800 / Archivo 800 / Inter Tight / JetBrains Mono; punch on the beat at 3.5.
  skeuo walnut, tan leather, brass #C89A40, brushed aluminium, legal-pad yellow; Fraunces + Instrument Serif italic;
  TAPE toggle on the beat at 5.0, tick at 5.5, "hi" 6.0-6.55. Full lists in notes/neobrutal.md and notes/skeuo.md.

### Builder 5: 09 elevation + 10 swissgrid
- 09 elevation -> 10 swissgrid [27.9, 28.5): CONTAINER TRANSFORM: the FAB is pressed (white ink ripple), rises 6 -> 12 dp
  and grows with its shadow and relaxing corner radius from bottom-right into the full frame, carrying the swiss page
  inside it; Moovi stays topmost, his paper sheets flatten to 0 dp, then swiss grid modules slide in along one axis
  each and land on him. No other transition may grow a button, card or container into the next frame (container
  transform), and none may rebuild Moovi module by module on top of his old self.
- 10 swissgrid -> 11 rawweb [30.9, 31.5): LOUVRES: the twelve grid columns turn 180 degrees on their vertical axes, left
  to right 26 ms apart (0.27 s each), each blade's back face is the next page; the slot behind a turning blade is swiss
  red, the blade edge is black with a light line. No other transition may turn the frame in vertical or horizontal
  strips (louvres, blinds, slats, split-flap columns).
- Valid from: elevation 24.9 (ANCHOR, all UI present), swissgrid 27.9 (ANCHOR, camera still).
- Note for the integrator: elevation imports swissgrid.js directly (renderWorld(ctx, t, { noMoovi }) and
  swissMoovi(ctx, t, { reveal })) instead of api.renderScene, so the swiss page can be drawn without its Moovi during
  the hand-over; elevation's setup() calls swissgrid's prepare(), so it works with or without swissgrid loaded.
  Swissgrid composites rawweb via api.renderScene (built against the placeholder).
- Perf (headless SwiftShader, sweep 25.5-31.5 step 0.05, after judge fixes): mean 88 ms, p95 143, max 195.
- Taste defaults: elevation = surface #E7ECF1, cards #FFF, ink #17212E, indigo #2F4FA2, coral #EF6A3E, Inter Tight;
  Moovi paper #B4D2EC / #DCEBF7 / #FBFDFF. Swissgrid = paper #F3F1EC, ink #111, red #E3241B, field #101010, board
  #C9C6BF, Inter Tight 800-300, 12 col 122/24, baseline 24. Full lists in notes/elevation.md and notes/swissgrid.md.

### Builder 3: 05 liquidmetal + 06 flat
- 05 liquidmetal -> 06 flat [15.9, 16.5): THE POOL GOES FLAT: the mercury floor surges up the frame as a liquid sheet
  with a rounded chrome lip; the sheet is a rippled cold mirror of the flat world, and as it rises its ripples settle
  until the mirror is perfectly still and simply is the flat frame on T. No other transition may raise a liquid
  surface or sheet over the frame, or reveal the next style as a reflection/mirror that settles still.
- 06 flat -> 07 clay [18.9, 19.5): THE LONG SHADOWS OPEN: every tile, the app bar, the disc and Moovi suddenly throw
  45-degree long shadows that race across the frame; inside the shadows is the clay world (first in shade, then lit),
  and a 45-degree shadow front sweeps up-left to take the shapes themselves (Moovi's area is only crossed by the
  front, so one Moovi is ever visible). No other transition may use cast shadows (long, hard or soft) as the reveal
  mask, or a diagonal 45-degree front sweep.
- Valid from: liquidmetal 12.9 (ANCHOR at 13.5, camera moving linearly through T0), flat 15.9 (ANCHOR at 16.5).
- Perf (headless SwiftShader, after judge fixes): neumorph + liquidmetal + flat + clay, 12.9-19.5 @0.1: mean 181 ms,
  p95 416, max 474 (tide frames). Flat alone: mean 32 ms. liquidmetal uses moovigl (key 'lm',
  chrome shade, scale 0.75) and two WebGL2 contexts of its own (1920x1080 scissored chrome passes; 960x540 tide).
- Taste defaults for the owner's yes: liquidmetal = graphite studio #07090D-#141922, cold sheen #8FB4E6, softbox
  #F4F8FF, one procedural ENV for all chrome; Anton chrome plate "MERCURA", Inter Tight UI, JetBrains Mono numbers,
  Fraunces title; drop pinches 14.27, hits the halo on the 14.5 beat, wave 15.0-15.7, toggle 15.5. Flat = field
  #E9EEF1, disc #3498DB / #2980B9, tiles midnight, turquoise, amethyst, carrot, asphalt -> sunflower, alizarin, white,
  emerald, map; Inter Tight 200/700/800; flip 17.66-18.14 (lands on 18.0), badge 17.0, calendar hop 16.75, toggle
  18.5; shadows = tile colour x0.8, opaque. Full lists in notes/liquidmetal.md and notes/flat.md.

### Builder 4: 07 clay + 08 liquidglass
- 07 clay -> 08 liquidglass [21.9, 22.5): THROUGH THE DONUT: the soft, out-of-focus peach clay donut that floats in
  the top-left foreground all shot is flicked at the lens when Moovi pokes "Squish!"; it swings in front of him with
  its hole lined up on his face and rushes at the camera (log-even growth, deepening defocus); inside the hole is the
  liquid-glass world, the sharp clay ring (it thins as it nears) sweeps out past every edge by T-0.07. The opaque ring
  hides the clay Moovi while the hole shows the glass one at the same ANCHOR. No other transition may fly the camera
  through a hole or ring in a foreground object (donut, ring, keyhole, portal, tunnel) to reveal the next style.
- 08 liquidglass -> 09 elevation [24.9, 25.5): THE GLASS ROD: a solid clear glass cylinder rolls across the full height
  of the frame from left to right; the paper world lies behind it, the glass world ahead, and inside the rod each half
  magnifies what lies under it (two crisp scaled blits, a faint seam at the axis), with dark limbs, a hot specular
  line and the rod's shadow on the outgoing world. No other transition may sweep a lens, rod, cylinder or magnifier across the frame as the wipe.
- Valid from: clay 18.9 (ANCHOR, camera z = 1 until 19.5), liquidglass 21.9 (Moovi pinned at ANCHOR scale for the
  whole span). Both scenes warm their shaders and first-use textures in setup().
- Perf (headless SwiftShader): clay 19.5-21.85 mean 146 / max 198 ms; donut window mean 321 / max 370 (fix round 1); liquidglass
  22.5-24.85 mean 163 / max 218; rod window (with elevation) mean 231 / max 331 (fix round 1). clay uses moovigl (clay shade, key
  'clay', scale 0.9); liquidglass has its own WebGL2 lens pass (2D SDF glass incl. Moovi, at 1/1.25 res).
- Taste defaults: clay = ground #F3EDF8 -> #E9E1F2, mint #BDEBD7, butter #FFE9A6, peach #FFD2BE, lavender #D8CBFA,
  sky #C8E3FA, coral CTA #FF8E78, ink #2E2A4F; Bricolage Grotesque 800 + Inter Tight; hop 20.2-21.0, land on the 21.0
  beat, poke 21.9. Liquidglass = dusk lagoon #141A42 -> #D0607A -> #FFD1A0, glass tint white 5 %, Moovi ice 21 %,
  light top-left, bevel 30 px, dispersion 7 %; Inter Tight 600/700; merge 23.25, snap 23.86, flex 24.0-24.45, rod
  24.9-25.5. Full lists in notes/clay.md and notes/liquidglass.md.
- 03 glass -> 04 neumorph [9.9, 10.5): THE GLASS DOORS: behind Moovi the whole glass world splits at his centre line into
  two frosted slabs that slide apart left and right (lit slab edges, a soft cast shadow on the room behind), revealing
  the soft-UI room sharp between them (fully open by 10.4); Moovi stays in front at ANCHOR: his three panes laminate into
  one, the frost fills to opaque soft plastic (glass at 100 % frost is the neumorphic material) and he settles into his
  extruded self (10.3-10.47). No other transition may split the frame into panels that slide apart (doors, a parting
  curtain of panes), and none may turn the character's material opaque in place as the hand-over.
- 04 neumorph -> 05 liquidmetal [12.9, 13.5): THE MOULD: Moovi presses himself into the surface (his extrusion inverts
  into a Moovi-shaped debossed mould, shadows flip inward), liquid metal fills the mould from the bottom with a bright
  meniscus (the next scene's frame, his metal self in his exact place), then the mould's rim widens outward (silhouette
  dilated, inner shadow kept) until the frame is the metal world (~13.42). No other transition may turn the character
  into a debossed mould / cavity that is filled or grows into the next world (a pressed-in hole, distinct from 09's raised container transform; integrator to confirm).
  Notes (builder 2): glass renders valid frames from 6.9 (Moovi at ANCHOR front-on), neumorph from 9.9. Perf (headless
  SwiftShader, shared CPUs): glass span mean 197 / max 314 ms, window 9.9-10.5 mean 319 / max 373 ms; neumorph span mean
  178 / max 226 ms, window 12.9-13.5 mean 345 / max 422 ms. Taste defaults for the owner's yes: glass = navy #0B1030 with
  violet/blue/magenta/coral/teal blobs, white panes at 10-20 % wash, Inter Tight, the light moving left -> right, tap on
  8.5 (beat) then the field pulses on every beat; neumorph = surface #E4E9F0, shadow #A3B1C6, ice accent #6FAEE0 ->
  #8ED0F5, greys #4F5B6E / #8A96A8, window-light gobo from the top-left, press on 11.5 (beat) then detents on 11.6/11.76/11.92/12.08.
  Copy used: Plaza, Tovel Nights, Brisk & Kelo, Nimo Bay, Haven, Nimo.
- Integrator ruling (wave 1): 04 neumorph's "mould" (Moovi presses into the surface, metal fills the mould, the rim widens) is a fill-and-widen, not a UI element growing into the frame; it stands beside 09's container transform. Future transitions may not use a mould/cast/fill-a-cavity device either.

### Builder 6: 11 rawweb + 12 y2k
- 11 rawweb -> 12 y2k [33.9, 34.5): INTERLACED LOAD: the y2k frame arrives like an interlaced GIF over a modem: four
  row passes sweep top to bottom (4 px rows; pass 1 every 8th row replicated 32 px down, then 16, 8, 4), the raw page
  stays legible below the pass-1 front, the status bar reads "Loading ... y2k.html", the frame is exact from 34.475.
  No other transition may load the next frame progressively (interlaced row passes, progressive refinement, top-to-
  bottom image loading or scanline-by-scanline arrival).
- 12 y2k -> 13 vaporui [36.9, 37.5): BUBBLE FOAM: gel bubbles rush up from the play pedestal and the bottom edge; the
  foam front (a row of overlapping bubbles over a filled region) climbs the frame with vaporui inside, lone bubbles
  ahead of it are lenses magnifying vaporui 1.22x, iridescent rims and glints fade over the last 0.1 s, exact at 37.47.
  No other transition may use bubbles, foam, froth or rising circles/lenses as the mask.
- Valid from: rawweb 30.9 (ANCHOR, camera still at z 1 until 31.5, back on ANCHOR from 33.88); y2k 33.9 (ANCHOR, camera
  still until 34.5, back on ANCHOR from 36.86).
- Perf (headless SwiftShader, rawweb+y2k+vaporui, sweep 30.9-37.5 @0.05): mean 98 ms, p95 274, max 377. rawweb+y2k
  alone 31.5-37.45: mean 77, max 277. y2k uses moovigl (gel shade, key 'y2k', scale 0.6).
- Taste defaults for the owner's yes: rawweb = browser defaults (#FFF page, #C0C0C0 chrome/frame, link #0000EE,
  visited #551A8B, navy #000080, hazard #FFCC00), system serif (Times New Roman / Liberation Serif), Arial chrome,
  Courier counter, beige CRT #D8D0BC; Submit on the beat 32.5, row snaps in 33.1. y2k = aqua sky #1374CF -> #EAF9FF with
  white pinstripes, gels aqua/lime/tangerine/grape/pink, chrome sky-horizon gradient, LCD #D6FAFF -> #7FD6F0, Archivo
  expanded italic + Inter Tight + JetBrains Mono; hop lands on the beat at 36.0. Full lists in notes/rawweb.md, notes/y2k.md.

### Builder 7: 13 vaporui + 14 cyberhud
- 13 vaporui -> 14 cyberhud [39.9, 40.5): VHS TRACKING JUMP: the tape seeks to the next recording; a tracking band
  (white noise, pink/cyan chroma fringe, torn white dropouts) rolls down the frame with a head-switch skew above it
  and a tape smear below it; above the band is the cyber city, below it the dream desktop; a TRACKING OSD meter shows
  and clears before the cut. No other transition may use a VHS/tape artefact (tracking band, head-switch skew, rewind,
  tape smear, VCR OSD) as the hand-over.
- 14 cyberhud -> 15 fui [42.9, 43.5): RAIN ON THE LENS: raindrops land on the visor glass, each bead a lens (dark
  meniscus rim, specular, caustic) showing the next style slightly magnified; they swell, run and merge until the glass
  is one sheet showing the next frame 1:1. No other transition may use drops, beads or water on the lens/glass as
  windows onto the next style (skeuo's condensation bloom is a fog front; this is discrete refracting drops).
- Valid from: vaporui 36.9 (camera at ANCHOR until 37.5 and back from 39.9), cyberhud 39.9 (ANCHOR, HUD already up).
  cyberhud composites fui via api.renderScene (built against the placeholder).
- Perf (headless SwiftShader, sweep 36.9-43.45 @0.05 with both scenes): mean 194 ms, p95 308, max 383. Both use
  moovigl (vaporui marble shade key 'vp' scale 0.62; cyberhud hologram shade key 'ch' scale 0.6).
- Taste defaults: vaporui sky #1C0D3E -> #E0568E -> #FFB48A, sun #FFF3A0 -> #FF3D9E, grid #FF8CEB / #A0F5FF, windows
  #F6E8F4 with title #E8459E -> #9A5CDB -> #3FB6E2, marble #F0E8EE veins #8F7090, Inter Tight / Archivo / JetBrains
  Mono OSD; drag 37.92-38.95, wave 39.22-39.86. cyberhud cyan #3FF4FF, magenta #FF2E9A, yellow #FFE14D, smog #4A1450,
  JetBrains Mono + Archivo 800; lock 41.0, resolve 41.6, wave 41.75-42.55. Full lists in notes/vaporui.md and
  notes/cyberhud.md.

### Builder 8: 15 fui + 16 terminal
- 15 fui -> 16 terminal [45.9, 46.5): RADIAL GAUGE IRIS: the target brackets snap tight and the gauge rings behind the
  hologram spin up, then a segmented FUI gauge ring (hot rim, counter-rotating teeth, tick ring, radius readouts)
  opens from Moovi's chest out past every corner (R 0 -> 1300 by 46.42); inside it is the terminal 1:1, its teeth let
  the terminal show just ahead of the edge. Not a fly-through (07's donut moves the camera through an object); this is
  a flat circular mask growing from a point. No other transition may open the next style inside an expanding circle,
  iris or concentric/segmented gauge ring.
- 16 terminal -> 17 pixelui [48.9, 49.5): THE TERMINAL PRINTS THE NEXT FRAME: `play kelo` is typed and entered (48.88),
  then the next scene is printed as terminal output row by row, top to bottom (one 18 px text row every 7.5 ms,
  48.92-49.37); each fresh row first appears as coloured character cells (9x9 px quantised, cell grid visible) for
  75 ms, then resolves to the real frame; a block cursor and a lit scan row race the print head. Pure next frame from
  ~49.44. No other transition may print, type or scroll the next frame in as terminal/teletype output row by row or
  show it as character cells (pixelation in general stays free).
- Valid from: fui 42.9 (camera identity, Moovi front-on at ANCHOR until 44.0; back on ANCHOR from 45.86), terminal
  45.9 (camera identity until 46.5, back on ANCHOR from 48.86; z 1.012 by 49.5 under the print, invisible).
  Both composite their neighbour via api.renderScene. Note: pixelui.js failed to import when I last tested
  ("Failed to fetch dynamically imported module"), so the print was checked against the placeholder.
- Perf (headless SwiftShader, sweep 43.5-49.5 @0.05, fui + terminal): mean 150 ms, p95 232, max 276; 42.9-49.5 earlier
  build: mean 128, max 240. No canvases allocated per frame (layer()).
- Taste defaults for the owner's yes: fui field #03090C -> #0A1C22, amber #FF9A4A, hot #FFD6A8, teal #4FE3D6, alert red
  #FF5040; Archivo extra-condensed caps + JetBrains Mono; scan 43.55-44.35, turntable 44.0-45.0, wave 45.05-45.8, push
  to 1.065. Terminal "Fjord" scheme bg #0C1016, fg #C8D3DE, ice #7FC8E8 focus, green #9ECE84, yellow #E6C07B, red
  #E06C75, magenta #C49BE3; JetBrains Mono 15/18 (9x18 cells); `moovi wave --hi` typed 46.62-47.32, Enter 47.5, wave
  47.5-48.4, pull-back to 0.80 at 47.62. Full lists in notes/fui.md and notes/terminal.md.

### Builder 10: 19 memphis + 20 bauhausui
- 19 memphis -> 20 bauhausui [57.9, 58.5): SQUIGGLE LASSO: a fat ink squiggle with a pink offset echo is drawn by a lemon
  pen ball as a closed loop round Moovi (57.9-58.14); the pen's swept sector opens the Bauhaus frame inside the loop,
  then the loop is pulled outward (log growth) while its wiggle calms into a perfect compass circle and leaves the frame
  by ~58.45. No other transition may use an expanding closed loop / iris (a drawn line, lasso or circle whose interior
  is the next style), nor a pen-drawn clock sweep.
- 20 bauhausui -> 21 editorial [60.9, 61.5): POINT, LINE, PLANE (Kandinsky): a red wooden point springs in at the left
  edge (60.9), shoots into a full-height red line (61.0-61.1), and the line is dragged right across the frame
  (61.09-61.47, bevelled, casting a shadow on the outgoing page), leaving the next style as the plane behind it. No
  other transition may wipe with a straight full-height (or full-width) bar or rule dragged across the frame.
- Valid from: memphis 54.9 (camera z = 1, Moovi at ANCHOR front-on, player paused), bauhausui 57.9 (ANCHOR, camera
  still, wordmark shown as dashed outlines). Built against the editorial placeholder.
- Perf (headless SwiftShader, sweep 55.5-61.48 @0.06 with both scenes): mean 92 ms, p95 158, max 196. memphis uses
  moovigl (terrazzo shade, key 'mph', scale 0.6); bauhausui is pure 2D (no blur filters).
- Taste defaults: see notes/memphis.md and notes/bauhausui.md (palettes, fonts, beat timings, copy).
