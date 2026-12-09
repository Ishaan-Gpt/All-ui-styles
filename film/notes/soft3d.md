# 25 soft3d: Soft 3D icons (TL.soft3d = 73.5 -> 76.5, out to 26 glow in [75.9, 76.5))

## What the finest soft-3D icon work looks like (the craft, not one product)
The soft-3D icon language is the rendered-plastic evolution of the app icon: every glyph (a heart, a star, a cloud, a
bell, a note) is modelled as an inflated, rounded 3D object in candy-coloured glossy plastic, lit like a product shot
in a pastel infinity-cove studio. The best packs and the product pages that use them share a recipe: one big soft key
softbox top-left whose rounded-rectangle reflection sits crisply on every glossy surface, a warm rim strip from the
back-right, a cool top fill; soft gradients inside every material (lighter top, deeper saturated shadow side, never
grey); ambient occlusion where parts meet; contact shadows on the tile or floor; true depth of field (the hero sharp,
near and far objects melting into round soft shapes). Around the icons the UI is calm white: frosted panels with huge
continuous corners, soft floor shadows, quiet type in a deep ink-navy, so the 3D objects carry the colour. Motion is
toy-like: springs, overshoot, little bounces and slow turntable turns.

## Craft details (checkable). W = weighted (the three that matter most)
1. **W  Real rendered 3D icons:** every icon is a raymarched SDF object (my own WebGL2 renderer baked in setup):
   inflated glyphs (heart, star, cloud+sun, bell, chat, note, play, torus, capsule, sphere, puck) with the same
   studio: key softbox reflection visible as a crisp rounded rectangle, peach rim strip, cool top fill, AO, soft
   self-shadow on the tile.
2. **W  Moovi is a soft 3D icon:** the real SDF jelly (moovigl) with a glossy candy-plastic shader from the SAME
   studio environment (softbox rectangle in his body, peach rim, ice-white top to periwinkle-ice soft gradient,
   ink-bead glossy eyes), standing on a glossy pedestal puck with a contact shadow.
3. **W  Depth of field + depth planes:** a blurred far plane (big soft primitives + a far panel), sharp mid UI and
   Moovi, big out-of-focus foreground icons crossing the corners; per-plane parallax with the camera.
4. Soft gradients inside every material (top lighter, saturated shadow side; no grey shading).
5. Pastel infinity cove: wall-to-floor sweep, warm light pool top-left, cast floor shadows under floating objects.
6. Real UI density: icon-kit sidebar (app mark, search, 5 category rows with 3D icons, counts, active row, two
   sliders with 3D knobs), weather card (3D cloud-sun, temperature, hourly row), music card (art, title, progress,
   3D play button), toggles, segmented nav pill, dock of 3D app tiles with a badge.
7. Type hierarchy: Bricolage Grotesque 800 display numbers, Inter Tight 700/600/500 labels; ink `#25223F` at 100/62/42 %.
8. Corners and panels: frosted white panels, 40-48 px continuous corners, 1 px inner light border, soft long shadows.
9. States that move: the hero star is "added" (row count rolls 23 -> 24, row icon springs, badge pops), a toggle
   springs on, the slider knob glides, the selected row pill.
10. Motion: icons bob and sway on springs at different phases, the hero star turns (live 3D render), pops with
    overshoot; Moovi's halo ticks.
11. Camera: log push up toward the halo as the star arrives, settle home to ANCHOR before the transition; never still.
12. Texture at 100 %: fine plastic micro-noise/dither on the cove so no crop is a flat gradient; crisp 1 px lines.
13. Transition: the turntable orbit (see below), both images crisp, one Moovi.

## Five ideas
Hero: 1 a home screen of 3D app icons. 2 icons orbit Moovi. 3 a 3D-icon store page. 4 a studio infinity cove
where the icons of a kit float at different depths around a frosted icon-kit app. **5 (built)** 4 + Moovi is the
kit's hero icon on a turntable puck, and the kit is being assembled live (a star is caught and filed into its row).
Moovi's action: 1 waves. 2 hops (clay did). 3 pokes a 3D like-button. **4 (built)** a glossy 3D star drops from the
top-right, Moovi bobs up and heads it with his halo (the wheel spins three fast steps on the hit, he squashes), the
star arcs into the "Stars" row of the kit (23 -> 24, badge pop), he cheers, then waves. 5 he inflates like a balloon.
Transition out: 1 crossfade (banned). 2 the icon flips. 3 bokeh discs open as windows (circles as masks: banned by
12). 4 studio lights switch off one by one (reads as a dim crossfade). **5 (built)** TURNTABLE ORBIT: the 3D-icon
showreel turn: Moovi pirouettes 360 degrees on his puck (a real 3D turn of the SDF body, hop on the spin), while the
camera orbits off the end of the studio set: the cove, panels and icons sweep left with depth parallax, the paper
sweep's lit edge passes behind him, and the dark glow room slides in from the right with its own parallax; his
material changes from glossy plastic to inner-glow glass at the instant his back faces us; front-on at ANCHOR at 76.5.

## Self-check scores
(filled in below by the loop)

## Taste defaults for the owner's yes
(filled in below)
