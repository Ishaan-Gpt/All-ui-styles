# 100 UI Styles with Moovi

A cinematic film in two parts: **Moovi** (Edit Easy's guide character) travels through **100 user-interface design
styles**, 3 seconds each, as two 150 s videos of 50 styles (16:9, 1920×1080), with a genre medley score and UI
foley that change every 3 s. Plus a skill pack: one `SKILL.md` per UI style.

| Folder | What |
|---|---|
| `film/` | the film: `core.js` (timeline, Moovi canon, helpers), `moovigl.js` (the real 3D Moovi), `film.html` (player, `?video=2`), `scenes/` (one module per style + `overlay.js`), `notes/` (master spec per style), `music/` + `cues/` + `sfx/` (score and foley), `tools/` (grab, sweep, mix) |
| `skills/` | the skill pack (an index skill + one skill per UI style) |

Briefs: `film/CONTRACT.md` (the film contract), `film/PROTOCOL.md` (the quality protocol), `film/DIRECTIONS.md` (the
100 directions), `film/music/BRIEF.md` (sound), `film/CONTRACT-NOTES.md` (the transition log).

## The character: Moovi

- **Name:** Moovi (Edit Easy's guide; the Studio wears his icy blue and white). Canon copied from Edit Easy
  `apps/studio/src/site/lib/character` (MooviRenderer, halo).
- **Look:** a round, soft jelly body (icy white `#F7FAFD`, ice-blue `#CFE6F7` subsurface), two tall ink eyes
  (`#0E1A2B`, iris `#294D8F`) with a highlight, short pseudopod arms with ball hands, two drop feet, and **his halo:
  a jelly wheel** (a ring with eight spokes, a ball on every tip) floating above his head, tipped toward you.
  Identity colour: ice blue `#CFE6F7`.
- **Personality / signature gesture:** a friendly director. He **waves**, and his halo **ticks round one spoke at a
  time** with a jelly overshoot (faster when he thinks or cheers), never a smooth spin.

## Run it

```
cd film && npm install
node tools/serve.cjs 4351          # open http://localhost:4351/film.html (film 1) or film.html?video=2
node tools/grab.mjs --out frames/x --only neobrutal,skeuo --range 1.5:4.5:0.375
```
The integrator fetches the CC0 foley kit into `film/sfx-lib/` (`npm pack @fastmotion/sfx@0.5.0`, flattened to
`sfx-lib/fm/`) and needs `fluidsynth` + `musescore-general-soundfont` for the score.
