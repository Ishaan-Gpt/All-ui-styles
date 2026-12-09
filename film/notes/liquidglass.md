# 08 liquidglass: Liquid glass (TL.liquidglass = 22.5 -> 25.5, out to 09 elevation in [24.9, 25.5))

## What the finest liquid glass looks like (the craft, not one product)
Liquid glass is a *thick, clear, refractive* material for controls that float over full-bleed content. Unlike frosted
glassmorphism, it is mostly clear: it **bends** what is under it. Each control is a slab with a flat top and a round
bevel; through the bevel the content just outside the edge is pulled in and compressed, so straight lines and type
visibly kink at the rim; the flat top magnifies very slightly. Edges carry a thin chromatic fringe, a bright specular
line on the side facing the light and a weaker one opposite, a 1 px inner light border and a faint shadow below.
Controls are capsules and circles with continuous corners; they behave like a liquid: a selection droplet slides
between tabs and *stretches* with speed, neighbouring controls merge with a gooey neck when they come close and split
apart with a wobble. Under the glass the content keeps moving (scroll, video), so the refraction is always alive.
Type over glass is clean, semibold, white with a soft shadow; icons are simple rounded strokes.

## Craft details (checkable). W = weighted
1. **W  True refraction**: content displaced by the lens normal; the bevel compresses the world outside the edge,
   the top magnifies slightly; lines, the horizon and type visibly bend at every rim.
2. **W  Moovi is a lens of liquid glass**: his body is a dome lens (the world magnified at his centre and wrapped at
   his rim), an icy tint, specular rim, a caustic crescent; the halo wheel's ring, spokes and beads are glass too; his
   ink eyes float inside.
3. **W  Liquid morphing**: smooth-union necks: his hand merges into the player pill and pulls a neck that snaps; the
   tab droplet stretches with speed; the search orb merges into the tab bar.
4. Chromatic dispersion at edges only (R/B split growing with slope).
5. Specular edge facing the light (top-left), weaker opposite rim, 1 px inner border; a glint sweeps on the flex.
6. Soft drop shadow under each control.
7. Vibrancy under glass (saturation + brightness lift); frosted variant on the tide card and toolbar.
8. A photo-like world: dusk lagoon with layered ridges in haze, sun glow, cloud streaks, water reflection, sun path
   glints, shore lights, a boat; grain.
9. Live content under the glass: headline, metadata, a scrolling row of moment thumbnails.
10. UI density: back button, action capsule (share, like, more), segmented control, mini player (art, title, artist,
    progress, controls), tide widget (value, sparkline, times), tab bar (4 icons + labels + selection), search orb.
11. Type: Inter Tight 600/700 white with soft shadow; display headline 150 px; icons one 3 px rounded stroke.
12. Depth: photo (far, parallax), content (mid), glass controls + Moovi (front), floating glass beads.
13. Camera: continuous log push with plane parallax; Moovi pinned at ANCHOR scale.
14. Transition: a solid glass rod rolls across the frame, inverting the seam inside it.

## Five ideas
Hero: 1 a lock-screen with glass widgets. 2 a music player in glass. 3 Moovi behind a glass pane. 4 a travel photo
app with glass controls over a dusk lagoon. **5 (built)** 4, and Moovi is the thickest lens in the UI, standing in
the photo; everything bends through him while the content scrolls beneath.
Moovi's action: 1 waves. 2 taps a button. 3 swims. 4 presses play. **5 (built)** reaches out, his ball hand merges
into the mini player like two drops, he pulls back so a liquid neck stretches and snaps, the pill wobbles; then he
flexes (his lens swells, the halo ticks fast, a glint sweeps the glass).
Transition out: 1 shatter (cliche). 2 zoom through his lens. 3 frost to paper. 4 a capsule expands to fill.
**5 (built)** a solid glass rod rolls across the frame from left to right; behind it is the paper world, inside it
the seam is refracted (flipped and compressed).

## Self-check scores (loop 3: sheets frames/liquidglass/sheet.jpg, frames/liquidglass-tx/sheet.jpg, full-res 22.50,
23.30, 23.63, 24.20, 25.25)
| # | detail | L1 | L2 | L3 |
|---|---|---|---|---|
| 1 W | true refraction | 8 | 9 | 9 |
| 2 W | Moovi is a glass lens | 6 (hard seams on the arms, busy lower body) | 8 | 9 (limb bevels, clipped carousel, ice rim) |
| 3 W | liquid morphing (neck, droplet, orb) | 8 | 8 | 8 |
| 4 | dispersion at edges | 8 | 8 | 8 |
| 5 | specular rim + inner border + glint | 8 | 8 | 8 |
| 6 | soft drop shadows | 6 (seam line from a bound) | 7 | 8 |
| 7 | vibrancy + frost variant | 8 | 8 | 8 |
| 8 | photo-like world | 8 | 8 | 8 |
| 9 | live content under glass | 8 | 8 | 8 |
| 10 | UI density | 9 | 9 | 9 |
| 11 | type + icons | 8 | 8 | 8 |
| 12 | depth planes | 8 | 8 | 8 |
| 13 | camera | 7 | 7 | 7 |
| 14 | transition (glass rod) | 7 (mirrored third eye) | 8 | 8 |
Lowest: camera (7, a gentle push with parallax; Moovi pinned at ANCHOR by design), droplet/orb morph (8), shadows (8).
Rod windows checked at 24.9/25.05/25.18/25.2/25.35/25.48/25.5: both worlds sharp either side, one Moovi (split by the
rod), no size jump, ends on elevation's own frame. Perf: 22.5-24.85 mean 163, max 218 ms; rod window 24.9-25.48 mean
267, max 374 ms (includes elevation). Lens pass renders at 1/1.25 resolution; text, icons and eyes are drawn at full
res on top.

## Taste defaults for the owner's yes
Dusk lagoon palette (indigo `#1B1F4A` -> rose `#C2577A` -> apricot `#F59A6B`); glass tint white 6 %, Moovi ice
`#CFE6F7` 10 %; light from the top-left; bevel 30 px on controls, Moovi a full dome; dispersion 8 %. Inter Tight
600/700. Copy: "Lumo Bay", "Sat 14 / 7:42 PM / 21°", "Day Dusk Night", "Drift Lines / Ovi Sol", "Tide 0.8 m",
"Moments", tabs "Home Explore Saved You". Merge 23.25, snap 23.85, flex 24.0-24.45, rod 24.9-25.5.

## Fix round 1 (blind judge wave 1: liquidglass 7.6, transition 6)
- Rod: no more 3 px strips. Inside the rod each half is ONE crisp scaled blit (x1.39 magnifier) of what lies under it:
  paper under the trailing half, glass under the leading half, a faint seam line at the axis; lighter limb shading.
  Width 130 px, eased E.inOut, clears the frame by T-0.04. Checked 25.0/25.15/25.3/25.42: both worlds crisp, no
  leftover purple over the paper.
- Water: hard 1-4 px ripple scanlines replaced by soft blurred wave ellipses and blurred glints (no streaks under the
  tab bar, the carousel or the water).
- "0.8 m": the unit is placed from the measured number width. The bead off "Lumo Bay" moved beside "Moments".
- Carousel: paged snaps (23.0, 24.3) instead of a continuous scroll; the leaving card tucks back, shrinks and fades
  instead of being cropped at the left edge.
- Rescored: 8 photo world 8, 9 live content 8, 14 transition 8.
- Perf after fix: 22.5-24.85 mean 172 / max 199 ms; rod window mean 231 / max 331 ms.
