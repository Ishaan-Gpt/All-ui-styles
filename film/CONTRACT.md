# 100 UI Styles with Moovi: the film contract

Two 150 s films (16:9, 1920×1080, 30 fps). One character, **Moovi** (Edit Easy's guide), travels through **100
user-interface design styles**, 3 s each: styles 01–50 are film 1, 51–100 are film 2. Each 3 s style is ONE dense,
continuous, gorgeous shot in which Moovi is *made of that UI style* and does one clear thing, the camera moves, and
the shot hands over to the next style through a transition born from the outgoing style.

**The bar:** every style must look like **the best real-world example of that UI language**, the shot a top product
studio puts in its showreel. Never a starter demo, never a generic AI-made screen. If a frame could be a ten-minute
Dribbble shot, it is not done. Read `PROTOCOL.md` (how) and `DIRECTIONS.md` (what, per style) next.

## Moovi (keep him exactly himself)

Canon: `core.js` (`MOOVI`, `mooviGeom`, `mooviLife`, `mooviPose`, `haloAngle`, `mooviPath`, `haloPath`, `haloRing`,
`mooviInside`, `drawMoovi`, `drawMooviEyes`) and `moovigl.js` (the real 3D jelly as a signed-distance field, with a
pluggable GLSL material). Source of truth: Edit Easy's `MooviRenderer` (WebGL2 SDF) and `halo.ts`.

- **Silhouette:** a round jelly body (ellipse 60 × 56 units), two tall ink eyes (each ~10 × 12 units, at x ±18,
  highlight upper-right, a small glint lower-left), short pseudopod arms ending in ball hands (his right hand is up
  in a resting "hi" by default), two little drop feet, and **his halo: a jelly wheel** (a ring + 8 spokes with a ball
  on every tip) floating above his head (centre y −89 units), tipped toward you.
- **Identity colour:** icy white `#F7FAFD` with ice-blue `#CFE6F7` subsurface, ink eyes `#0E1A2B` / iris `#294D8F`.
  Translate it into the style's material (an ice-white card with a hard ink shadow; a frosted pane tinted ice blue;
  a neumorphic extrusion of the surface; liquid chrome with a cold blue sheen; a phosphor-amber ASCII figure on a
  CRT...). The **round body + two tall eyes + the 8-spoke halo wheel** must read in every style.
- **Life:** `mooviLife(t)` gives the shared bounce, squash, blinks, eye look and the halo's **stepped turn** (one
  spoke a second with a jelly overshoot, never a constant spin; faster steps when he thinks or cheers:
  `haloAngle(t, rate)`). Signature gestures: **the wave** (`pose: { wave: 1 }`) and the halo ticking on the beat.
  Other poses: `point`, `frame` (director's frame), `cheer`, `down`, `hug`.
- **He is made of the UI style,** never a flat sticker pasted onto a styled background. A flat shape on a backdrop
  fails automatically. `drawMoovi` is the reference look to translate, not something to paste.
- Never invent other characters. Never use real people, brands, operating systems, app UIs, logos or icon sets.

## ANCHOR (how 100 cuts feel like one take)

At every style boundary T, Moovi is **front-on, body centre at screen (960, 590), 3.4 px per unit**
(`ANCHOR` in core.js): body x 756..1164, y 400..780, feet to y ~801, halo knobs up to y ~158, arms out to x ~705..1215.
In 3D: `mooviGL({ t, w, h, ppu: ANCHOR.s, cx, cy })` drawn so (cx, cy) lands on (960, 590).

## Timeline (`TL` in core.js, scene seconds)

Style i spans [1.5 + 3(i−1), 1.5 + 3i). Film 1 = 1.5–151.5, film 2 = 151.5–301.5 (`VIDEOS`, `film.html?video=2`).
120 BPM, a beat is 0.5 s: land big moves on beats.

- **Style 01 and 51 open their films.** The overlay draws the title over their first 1.75 s in the upper third
  (centred, y ~90–300). They must be **lit and moving on frame 1 (never black, never a grey start)** and keep the upper
  third calm during the title. They may open on a wider framing (Moovi smaller, lower) and must reach ANCHOR for their
  transition out.
- **Style 100 (finale)** ends film 2: no transition out; it lands on a final end-frame moment.

## Transitions

- The outgoing scene owns **[T − 0.6, T)** and must end exactly on the incoming frame: composite the next scene with
  `api.renderScene(nextId, g, t)` (into a `layer()` to mask or distort it). At T the incoming scene takes over, so the
  last outgoing frames must converge to the incoming frame (no jump).
- The incoming scene must render valid frames from **T − 0.6**, with Moovi at ANCHOR front-on.
- Every transition is **born from the outgoing style** (a glass pane shatters into the next style, a neobrutal card
  slams and flips, a terminal clears line by line, a neumorphic button presses through, a toggle flips the whole
  frame...). Both images stay legible every frame: no fog frames, no black or grey frames, never two Moovis at once,
  no size jump. Log it in `CONTRACT-NOTES.md` with a **"No other transition may …"** line. Never reuse one; read the
  log first.
- If the next scene does not exist yet, `api.renderScene` draws a placeholder (the canonical Moovi at ANCHOR on grey):
  build against it; it will just work once the real scene lands.

## Scene module (the only interface)

`scenes/<id>.js` exports default `{ t0, t1, setup?(api), render(ctx, t, api) }`.
- Export **`t0 = TL[id][0]`, `t1 = TL[id][1]`**. Make `render` valid for every t ≥ `TL[id][0] − 0.6` too: the previous
  scene calls you there for its transition. Your own transition out happens in [t1 − 0.6, t1), compositing the next
  scene (`NEXT[id]` in core.js gives its id).
- `render` draws the whole 1920×1080 frame on a 2D context. **Pure function of t:** no `Math.random`, `Date`,
  `performance.now`, timers, CSS animation, or state carried between frames (caches of static art are fine). Use
  `rand`, `rng`, `noise1/2`, `fbm`.
- `setup()` (async) bakes heavy static textures into OffscreenCanvases. Never allocate big canvases per frame (use
  `layer(name)`; reuse arrays).
- three.js: `import * as THREE from 'three'` (+ `three/addons/...`); render into your own WebGL canvas, then
  `ctx.drawImage`. Or use `moovigl.js` for Moovi himself (custom `shade()` GLSL for chrome, glass, clay, gel...).
- **Performance:** under ~600 ms a frame in headless SwiftShader (target 60–250 ms). Check with `--sweep`.
- **Only edit your own files:** `scenes/<id>.js`, `scenes/<id>/*`, `notes/<id>.md`, `frames/<id>*`, and append your
  block to `CONTRACT-NOTES.md`. Do not edit `core.js`, `moovigl.js`, `film.html`, `overlay.js`, tools, other scenes,
  music or cues. Need something there? Write it in your report.

## No titles or counters inside scenes

The overlay draws the film title (01 and 51 only) and the chapter mark bottom-left ("01 / 100" + the style name).
**Keep the bottom-left 520×160 corner (x 0..520, y 920..1080) calm in every frame** (no key detail, no busy UI there).
UI text inside the world must be invented and short: pronounceable invented words, numbers and labels (or the letters
of MOOVI). Random letter salad reads as broken. Never a real brand, product or OS name.

## Tools

- `node tools/grab.mjs --out frames/<id> --only <id>[,<next>] 4.6 5.2 6.0 ...` writes 1920×1080 jpgs + `sheet.jpg`.
  `--range 1.5:4.5:0.375` for an 8-frame sheet. Add `--cols 4 --w 480` for the sheet layout.
- `node tools/grab.mjs --only <id>,<next> --sweep 1.5:4.5:0.05` reports mean/p95/max ms and exceptions.
- Live preview: `node tools/serve.cjs 4351`, open `film.html?only=<id>&also=<next>&t=<film seconds>`.
- Grab frugally: 4 CPUs are shared by 5 builders.
