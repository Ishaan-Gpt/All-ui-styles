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
