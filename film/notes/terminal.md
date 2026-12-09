# 16 terminal: Terminal / TUI (scene 46.5 -> 49.5, valid from 45.9)

## What the finest examples look like (the craft, not one product)
The best modern terminal UIs (system monitors, git and cluster dashboards, tiling multiplexers) are built entirely
on the character grid and still feel designed: one carefully tuned dark colour scheme (a cool near-black, a soft
off-white foreground, 6-8 muted accents with one bright focus colour), rounded box-drawing panes with their titles
set into the top border, the focused pane's border lit, inverse-video selection rows, 1/8-cell block meters with
colour gradients, braille-dot graphs four times finer than a cell, sparklines, spinners, aligned numeric columns,
dim timestamps beside colour-coded log levels, a tab bar on top and a status line below. The terminal renderer
itself draws box and block characters procedurally so lines join perfectly cell to cell. Hierarchy comes from colour,
weight, inverse and a block-letter banner, not from font size. Motion is discrete: lines scroll by whole rows, the
screen redraws at a fixed rate, keys type one by one with human rhythm, the cursor blinks at ~1.9 Hz.

## 12 craft details (W = weighted)
1. **(W) Moovi is ASCII:** a 9x18-cell character render of his body shaded by a light ramp (" .:-=+*#%@"), ice
   colours, outline characters chosen by the silhouette's direction ( / \ ( ) - _ ), eyes as ink cells with an "o"
   highlight and "." glint, the halo as ring characters with 8 spokes in - / | \ and knobs in @, redrawn at 15 fps.
2. **(W) Real TUI density and structure:** tab bar, 6 rounded panes with titles in the borders (cpu, mem, procs,
   moovi.live, log, jobs) + a shell pane + a status line; the focused pane lit in ice cyan.
3. **(W) The shell tells the story:** `moovi wave --hi` typed with a human rhythm, Enter on the 47.5 beat, he waves,
   the output prints, then `play kelo` is typed and its Enter launches the hand-off (the next scene is printed).
4. Procedural box drawing: pane borders through cell centres with rounded corners, joins perfect, 1 px snapped.
5. Braille-dot CPU graph (2x4 dots a cell) scrolling by one dot-column at 10 Hz, coloured by height.
6. 1/8-cell block meters with gradient colour (mem, cores, jobs) and inverse-video selected process row.
7. Log pane: dim timestamps, colour-coded levels (INF/DBG/WRN), module names, scrolling by whole rows, faster during
   the wave (the gesture is logged).
8. Block-letter MOOVI banner (procedural half blocks) as the only big type; everything else one size.
9. Cursor: block cursor blinking at ~1.9 Hz, solid while typing.
10. A world: the camera pulls back to reveal the monitor (graphite bezel with a highlight edge), the screen's light
    on the wall and desk, an out-of-focus backlit keyboard in front, then pushes back to ANCHOR.
11. Glass: a faint window reflection on the screen that slides against the camera, light bloom of bright text.
12. Palette discipline (Fjord): bg #0C1016, fg #C8D3DE, ice #7FC8E8 focus; accents muted (green, yellow, orange,
    red, magenta); Moovi in ice whites.

## Five ideas
Hero: 1 green text on black / 2 a system monitor / 3 Moovi typed by a cursor / 4 a full tiling TUI workspace in a
tuned scheme where Moovi is a live pane (BUILT) / 5 ...and the shell drives him: typed commands make him act, the
logs and meters react, and the last command boots the next style (BUILT).
Moovi's action: 1 waves / 2 is typed in / 3 compiles / 4 he is a live 15 fps ASCII render with a halo spinner
(BUILT) / 5 `moovi wave --hi` makes him wave, the log records it (BUILT).
Transition out [48.9, 49.5) into 17 pixelui: 1 clear screen / 2 CRT power-off / 3 scroll up / 4 `play kelo` boots the
game: the terminal PRINTS the next frame row by row, top to bottom, each fresh row first as coloured character cells
then resolving to the real frame, a block cursor racing the print head (BUILT) / 5 the frame is typed char by char.

## Taste defaults for the owner's yes
Fjord scheme: bg #0C1016, pane bg #0E131A, fg #C8D3DE, dim #5F6B78, ice #7FC8E8, blue #6AA2E0, green #9ECE84,
yellow #E6C07B, orange #E5996B, red #E06C75, magenta #C49BE3; JetBrains Mono 15/18 (cells 9x18), bold 700 for titles.
Copy: nimo@kelo, procs kelo/brisk/tovel/plaza/jellyd..., `moovi wave --hi`, `play kelo`. Typing 46.62-47.35, Enter
47.5, wave 47.5-48.4, `play kelo` 48.45-48.82, Enter 48.88, print 48.92-49.37. Pull-back to 0.84 at 47.6.

## Self-check scores
Loop 1: 1:5 (eyes read as short gaps, halo a char salad) 2:9 3:8 4:8 5:8 6:8 7:8 8:7 9:8 10:5 (world barely
visible) 11:6 12:9.
Loop 2 (fixes: Moovi cells get inverse-video ice backgrounds so the silhouette is a filled shape; eyes on quadrant
blocks (2x2 sub-cells) so they are round and tall with a white glint; the halo's ring and spokes drawn on a braille
canvas; pull-back to 0.80 with a lit keyboard and desk; proc count set into the border):
1 ASCII Moovi 8 (W) | 2 density 9 (W) | 3 shell story 8 (W) | 4 box drawing 8 | 5 braille graph 8 | 6 meters 8 |
7 log 8 | 8 banner 7 | 9 cursor 8 | 10 world 7 | 11 glass 7 | 12 palette 9.
Lowest: banner (7), world (7), glass reflection (7, very faint).
Perf: in the shared sweep above (mean 150, max 276). Valid from 45.9 (checked by direct render and inside the iris).
