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
  place; the cards over Moovi land last with their content held still, then the ink gutters close and the shadows fall
  to zero on T. No other transition may stamp, slam or deal cards/tiles/panels in as windows onto the next style (no
  bento/grid-of-windows reveal).
- 02 skeuo -> 03 glass [6.9, 7.5): CONDENSATION BLOOM: Moovi's breath fog spreads off his glass dome over the whole
  frame as an fbm-edged condensation front with beaded droplets riding its edge; behind the front is the next style.
  No other transition may use fog, breath, condensation, frost or mist spreading as a mask.
- Render from: neobrutal valid from 1.5 (opens film 1, lit on frame 1, upper third calm to 3.25; reaches ANCHOR at
  3.95). skeuo valid from 3.9 (camera at ANCHOR until 4.5, back on ANCHOR from 6.86).
- Perf (SwiftShader): neobrutal + skeuo sweep 1.5-7.5 @0.05: mean 143 ms, p95 252, max 382. skeuo alone 4.5-7.5:
  mean 199, max 327; bloom window 6.5-7.5 with the real glass scene: mean 367, max 576 (glass dominates; skeuo skips
  its own render once the front has passed every pixel). skeuo uses moovigl (glass shade, key 'skeuo', scale 0.66).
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
- Perf (headless SwiftShader, sweep 25.5-31.5 step 0.05): mean 64 ms, p95 105, max 134.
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
- Perf (headless SwiftShader): liquidmetal + flat sweep 13.5-19.4 @0.1: mean 152 ms, p95 360, max 482 (tide frames);
  with neumorph and clay 12.9-19.5: mean 201, max 482. Flat alone: mean 32 ms. liquidmetal uses moovigl (key 'lm',
  chrome shade, scale 0.75) and two WebGL2 contexts of its own (1920x1080 scissored chrome passes; 960x540 tide).
- Taste defaults for the owner's yes: liquidmetal = graphite studio #07090D-#141922, cold sheen #8FB4E6, softbox
  #F4F8FF, one procedural ENV for all chrome; Anton chrome plate "MERCURA", Inter Tight UI, JetBrains Mono numbers,
  Fraunces title; drop pinches 14.27, hits the halo on the 14.5 beat, wave 15.0-15.7, toggle 15.5. Flat = field
  #E9EEF1, disc #3498DB / #2980B9, tiles midnight, turquoise, amethyst, carrot, asphalt -> sunflower, alizarin, white,
  emerald, map; Inter Tight 200/700/800; flip 17.66-18.14 (lands on 18.0), badge 17.0, calendar hop 16.75, toggle
  18.5; shadows = tile colour x0.8, opaque. Full lists in notes/liquidmetal.md and notes/flat.md.
