// 17 / 100 8-bit game UI, t 49.5 -> 52.5 (valid from 48.9: the terminal hands over onto this frame). Canvas 2D at the
// native 8-bit resolution (320 x 180, every native pixel = 6 x 6 screen px, nearest-neighbour, integer motion only).
// A side-view adventure field at morning (sun upper-left), six parallax planes (sky + sun, clouds, snowy peaks, hills
// with a castle and a palette-cycled waterfall, a tree line, ground tiles, a foreground fringe) inside the full game UI:
// status strip (name, hearts, HP/MP, LV + XP, coins, time), quest tracker, inventory grid with a hand cursor, and a
// dialogue box with Moovi's portrait, a name tab, typewriter text and the blinking arrow.
// Moovi IS a hand-pixelled sprite: selective outline, 4-tone ice ramp lit from the sun, bounce light, pixel eyes, his
// 8-spoke halo wheel with knob balls; his life steps at 12 fps like sprite frames.
//
// Five ideas (hero): 1 a platformer level with a HUD / 2 an RPG overworld map / 3 a turn-based battle menu / 4 a side-
// view adventure field with the whole game UI around it (BUILT) / 5 the find ripples through every panel (BUILT).
// Moovi's action: 1 walks / 2 waves / 3 bumps a block from below (a known trope) / 4 hop-walks in, crouches, jumps and
// ground-pounds on the beat (51.0): the chest beside him bursts open, coins and the ICE GEM fly into his inventory,
// XP fills, LV 7 -> 8 (BUILT) / 5 then a 2-frame sprite wave with the halo ticking double time (BUILT).
// Transition out -> bevel90s [51.9, 52.5): 1 pixel dissolve / 2 iris-out / 3 palette fade / 4 save to floppy /
// 5 THE ROOM SCROLL: the camera hard-scrolls one screen right like an 8-bit dungeon (6 px steps, the whole playfield
// and UI as one plane), the next room is the 90s desktop with its leading column still blocky as the "game" draws it;
// Moovi stays centred and is re-made from sprite to bevelled controls as the seam crosses him (BUILT).
import { TL, ANCHOR, clamp, lerp, inv, smooth, E, kf, spring, mooviGeom, mooviLife, haloAngle, rand, noise1 } from '../core.js';
import { NW, NH, PX, P, SUN, FALL, GROUND, bake, icon, box, bar, chest, sprite, px, bay } from './pixelui/art.js';
import { text, textW } from './pixelui/font.js';
import * as B90 from './bevel90s.js';

const [T0, T1] = TL.pixelui, TS = T1 - 0.6;            // 49.5, 52.5, 51.9
const CROUCH = 50.38, JUMP = 50.5, LAND = 51.0, GEM0 = 51.08, GEM1 = 51.5, LVUP = 51.6, WAVE0 = 51.25, WAVE1 = 51.85;
let S = null, N = null, NG = null;
async function setup(api) {
  if (!S) { S = bake(); N = new OffscreenCanvas(NW, NH); NG = N.getContext('2d'); NG.imageSmoothingEnabled = false; }
  if (B90.prepare) await B90.prepare();
}

// ---------------- camera (native px, integers) ----------------
function camX(t) {
  // hop-walk at 22 px/s, decelerate to the chest (50.35), still, then creep into the room scroll
  const t0 = 48.9, ta = 49.9, tb = 50.35;
  let x;
  if (t < ta) x = 22 * (t - t0);
  else if (t < tb) { const d = t - ta; x = 22 + 22 * (d - d * d / (2 * 0.45)); }
  else x = 22 + 22 * 0.225;
  if (t > 51.15) x += 5 * Math.pow(Math.min(t, TS) - 51.15, 2);
  return x;
}
function jumpH(t) {
  if (t < JUMP || t >= LAND) return 0;
  const k = (t - JUMP) / (LAND - JUMP); return 17 * 4 * k * (1 - k);
}
function camY(t) { // the game camera follows the jump with a lag (integer px)
  const lag = 0.12; return Math.round(jumpH(t - lag) * 0.35);
}
function shake(t) {
  const d = t - LAND; if (d < 0 || d > 0.2) return [0, 0];
  const f = Math.floor(d * 30), a = d < 0.1 ? 2 : 1; return [[a, -a, a, 0, -1, 1][f % 6], [-a, a, 0, a, 0, -1][f % 6]];
}

// ---------------- Moovi (stepped 12 fps sprite frames) ----------------
function moovi(t) {
  const tq = Math.floor(t * 12) / 12, L = { ...mooviLife(tq) };
  let sq = L.squash, lift = L.lift, pose = {};
  // anticipation, stretch, landing squash
  if (t >= CROUCH && t < JUMP) { sq = 0.86; lift = 3; }
  else if (t >= JUMP && t < LAND) { const k = (t - JUMP) / (LAND - JUMP); sq = k < 0.5 ? 1.1 : 1.06; lift = 0; pose = { cheer: smooth(clamp(k * 3)) }; }
  else if (t >= LAND && t < LAND + 0.3) { const d = t - LAND; sq = 1 - 0.16 * Math.exp(-d * 14) * Math.cos(d * 30); lift = 3 * Math.exp(-d * 12); pose = { cheer: 1 - smooth(inv(LAND, LAND + 0.2, t)) }; }
  L.squash = sq; L.lift = lift;
  const rate = t > LAND && t < 51.9 ? 2 : 1;
  const G = mooviGeom(tq, { life: L, pose, halo: haloAngle(tq, rate) });
  if (t >= WAVE0 && t < WAVE1) { // a true 2-frame sprite wave
    const f = Math.floor((t - WAVE0) * 7) % 2, hd = G.hands[1];
    hd.x = f ? 78 : 64; hd.y = (f ? -52 : -44) + L.lift * 0.8; G.arms[1].b = hd;
  }
  return { G, jy: Math.round(jumpH(t)) };
}

// ---------------- the native frame ----------------
const CHEST_WX = 207;          // chest x in the ground layer (screen-native x = CHEST_WX - camX at rest ~ 180)
function drawWorld(g, t, o = {}) {
  const cx = camX(t), cy = camY(t), [shx, shy] = shake(t), oy = cy + shy;
  const lay = (img, rate, y = 0, wrap = 0) => { let x = -Math.round(cx * rate) + shx; if (wrap) x = ((x % wrap) + wrap) % wrap - wrap; g.drawImage(img, x, Math.round(oy * Math.min(1, rate + 0.3)) + y); if (wrap) g.drawImage(img, x + wrap, Math.round(oy * Math.min(1, rate + 0.3)) + y); };
  g.drawImage(S.sky, shx, -10 + Math.round(oy * 0.3));
  // clouds drift on their own as well as with the camera
  { let x = -Math.round(cx * 0.12 + t * 3.2) % 640; if (x > 0) x -= 640; const y = Math.round(oy * 0.4) + 4; g.drawImage(S.clouds, x + shx, y); g.drawImage(S.clouds, x + 640 + shx, y); }
  lay(S.peaks, 0.2);
  lay(S.hills, 0.45);
  // waterfall: palette cycling down the cliff (the hardware way), with foam at the foot
  {
    const ox = -Math.round(cx * 0.45) + shx, oyy = Math.round(oy * 0.75), f = Math.floor(t * 20);
    for (let y = FALL.y0; y < FALL.y1; y++) for (let x = 0; x < FALL.w; x++) {
      const v = (y * 2 - f * 2 + (x % 3) * 3 + (x > 5 ? 2 : 0)) & 7, edge = x === 0 || x === FALL.w - 1;
      px(g, ox + FALL.x + x, oyy + y, edge ? P.wf[3] : P.wf[[0, 1, 2, 2, 3, 2, 1, 2][v]]);
    }
    px(g, ox + FALL.x - 1, oyy + FALL.y0 - 1, P.wf[1], FALL.w + 2, 1);
    for (let i = 0; i < 7; i++) { const fx = ox + FALL.x - 4 + ((i * 5 + f) % (FALL.w + 8)), fy = oyy + FALL.y1 - 2 - ((i + f) % 3); px(g, fx, fy, P.wf[(i + f) % 2], 2, 2); }
    // the castle flag, two frames
    const fl = (f >> 2) & 1, fx = -Math.round(cx * 0.45) + shx + 57, fy = oyy + 50;
    px(g, fx, fy, P.st0, 1, 11); px(g, fx + 1, fy, P.red, 5, 2); px(g, fx + 1, fy + 2, P.red2, fl ? 4 : 5, 1); px(g, fx + (fl ? 5 : 6), fy + (fl ? 1 : 0), P.red, 1, 2);
  }
  lay(S.trees, 0.7);
  lay(S.ground, 1);
  // the chest (world-anchored)
  const chx = CHEST_WX - Math.round(cx) + shx, chy = GROUND + oy + 1;
  const open = t >= LAND + 0.02 ? 1 : 0;
  // its shadow
  for (let x = 0; x < 20; x++) if ((x + chy) & 1 || x > 2 && x < 17) px(g, chx - 1 + x, chy, P.g0);
  chest(g, chx, chy, open, open ? 1 - inv(LAND, 51.6, t) : 0);
  if (open) { // light rays out of the open chest, stepped
    const k = 1 - inv(LAND, 51.7, t), fr = Math.floor(t * 16) & 1;
    if (k > 0) for (let r = 0; r < 5; r++) { const rx = chx + 3 + r * 3, len = Math.round((6 + (r % 2) * 5 + fr * 2) * k); for (let y = 0; y < len; y++) if ((y + r + fr) % 3) px(g, rx, chy - 14 - y, y < 3 ? P.sun0 : P.sun1); }
  }
  // walk dust and landing puffs (3-frame pixel puffs)
  const puff = (x, y, age) => { const fr = Math.floor(age * 14); if (fr > 3) return; const r = [1, 2, 3, 3][fr], col = fr < 2 ? P.white : P.cl1;
    if (fr === 3) { px(g, x - 3, y - 1, col); px(g, x + 3, y - 2, col); px(g, x, y - 3, col); return; }
    for (let yy = -r; yy <= 0; yy++) for (let xx = -r; xx <= r; xx++) if (xx * xx + yy * yy <= r * r) px(g, x + xx, y + yy, (xx < 0 && yy < 0) ? P.white : P.cl1); };
  if (t < 50.3) for (let k = 0; k < 8; k++) { const st = 48.9 + k * 0.2, age = t - st; if (age >= 0 && age < 0.3) puff(160 + (k & 1 ? 12 : -12) - Math.round(age * 22), GROUND + oy - 1, age); }
  if (t >= LAND) for (const s of [-1, 1]) for (let k = 0; k < 2; k++) { const age = t - LAND - k * 0.05; if (age >= 0 && age < 0.3) puff(160 + s * (18 + Math.round(age * 40) + k * 6), GROUND + oy - 1, age); }
  return { chx, chy, oy, shx };
}
function drawFringe(g, t, oy, shx) {
  const f = Math.floor(t * 4) & 1, x = -Math.round(camX(t) * 1.35) + shx;
  g.drawImage(S.fringe[f], x - 20, oy + 2);
}
function drawShadow(g, t, oy) {
  const h = jumpH(t), w = Math.round(30 - h * 0.8);
  for (let x = -w; x <= w; x++) { const y = GROUND + oy; if (Math.abs(x) > w - 3 && (x & 1)) continue; px(g, 160 + x, y, P.g0); if (Math.abs(x) < w - 6) px(g, 160 + x, y + 1, (x & 1) ? P.g0 : P.g1); }
}
function drawMoovi(g, t, oy, shx) {
  const { G, jy } = moovi(t);
  const sx = ANCHOR.x + shx * PX, sy = ANCHOR.y + (oy - jy) * PX;
  sprite(g, G, sx, sy, 100 + shx, 16 + oy - jy);
}
// sparkles from the chest + coins + the ICE GEM flight
function drawLoot(g, t, chx, chy) {
  const cx = chx + 9, cy = chy - 12;
  if (t >= LAND && t < LAND + 0.45) for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4 + 0.3, age = t - LAND - (i % 3) * 0.03; if (age < 0) continue;
    const r = 4 + age * 60, x = Math.round(cx + Math.cos(a) * r), y = Math.round(cy + Math.sin(a) * r * 0.8), fr = Math.floor(age * 14) % 3;
    const col = i % 2 ? P.gold : P.white;
    if (fr === 0) { px(g, x - 1, y, col, 3, 1); px(g, x, y - 1, col, 1, 3); }
    else if (fr === 1) { px(g, x - 2, y, col, 5, 1); px(g, x, y - 2, col, 1, 5); px(g, x, y, P.white); }
    else px(g, x, y, col);
  }
  // three coins pop out and spin up to the HUD counter
  for (let i = 0; i < 3; i++) {
    const s = LAND + 0.05 + i * 0.08, k = inv(s, s + 0.42, t); if (k <= 0 || k >= 1) continue;
    const x0 = cx + (i - 1) * 6, tx = 268, ty = 6;
    const x = Math.round(lerp(x0, tx, E.in(k))), y = Math.round(lerp(cy, ty, k) - 34 * Math.sin(Math.PI * Math.min(1, k * 1.4)) * (1 - k));
    const w = [7, 5, 3, 5][Math.floor(t * 16 + i) % 4];
    const im = icon('coin'); g.drawImage(im, (7 - w) >> 1, 0, w, 7, x - (w >> 1), y - 3, w, 7);
  }
  // the gem
  const k = inv(GEM0, GEM1, t);
  if (k > 0 && k < 1) {
    const p0 = [cx - 6, cy - 6], p2 = [SLOT(11)[0], SLOT(11)[1]], p1 = [cx + 6, -18];
    const e = E.inOut(k), x = Math.round((1 - e) ** 2 * p0[0] + 2 * (1 - e) * e * p1[0] + e * e * p2[0]), y = Math.round((1 - e) ** 2 * p0[1] + 2 * (1 - e) * e * p1[1] + e * e * p2[1]);
    for (let j = 1; j <= 3; j++) { const ee = E.inOut(clamp(k - j * 0.07)), tx = Math.round((1 - ee) ** 2 * p0[0] + 2 * (1 - ee) * ee * p1[0] + ee * ee * p2[0]), ty = Math.round((1 - ee) ** 2 * p0[1] + 2 * (1 - ee) * ee * p1[1] + ee * ee * p2[1]); px(g, tx + 5, ty + 4, j === 1 ? P.white : P.mv1, j === 1 ? 2 : 1, j === 1 ? 2 : 1); }
    g.drawImage(icon('gem'), x, y);
    if ((Math.floor(t * 16) & 1)) { px(g, x + 9, y - 2, P.white); px(g, x + 8, y - 1, P.white, 3, 1); px(g, x + 9, y, P.white); }
  }
}
// ---------------- the game UI ----------------
const SX = 248, SY = 37;
const SLOT = (i) => [SX + (i % 4) * 17 + 1, SY + Math.floor(i / 4) * 17 + 1];
const ITEMS = ['potion', 'key', 'shield', 'apple', 'scroll', 'bomb', 'boot', 'star', 'feather', null, null, 'gem'];
const COUNTS = [2, 1, 0, 3, 0, 5, 0, 0, 0, 0, 0, 0];
function hud(g, t) {
  // ---- status strip ----
  box(g, 2, 1, 316, 18);
  text(g, 'MOOVI', 9, 7, P.white, P.ui0);
  const full = t >= LVUP ? 5 : 4;
  for (let i = 0; i < 5; i++) g.drawImage(icon(i < full ? 'heart' : 'heartE'), 40 + i * 8, 7);
  text(g, 'HP', 86, 7, P.gold, P.ui0); bar(g, 98, 7, 44, 7, t < LVUP ? 0.62 : lerp(0.62, 1, clamp(Math.floor((t - LVUP) * 20) / 6)), P.hp, P.hp2, 8);
  text(g, 'MP', 148, 7, P.gold, P.ui0); bar(g, 160, 7, 30, 7, 0.55 + 0.05 * Math.sin(Math.floor(t * 4)), P.mp, P.mp2, 5);
  const lv = t >= LVUP ? 8 : 7, xp = t < LAND ? 0.78 : t < LVUP ? lerp(0.78, 1, clamp(Math.floor((t - LAND) * 24) / 12)) : 0.06;
  const blink = t >= LVUP && t < 51.9 && (Math.floor(t * 8) & 1);
  text(g, 'LV' + lv, 196, 7, blink ? P.white : P.gold, P.ui0); bar(g, 214, 7, 26, 7, xp, P.xp, P.xp2);
  g.drawImage(icon('coin'), 246, 7);
  const coins = 41 + Math.min(9, Math.max(0, Math.floor((t - LAND - 0.3) * 24)));
  text(g, 'x' + String(coins).padStart(3, '0'), 255, 7, P.white, P.ui0);
  const tm = 312 - Math.floor((t - 48.9) / 0.4);
  text(g, 'T' + tm, 286, 7, P.white, P.ui0);
  // ---- quest ----
  box(g, 4, 21, 84, 27);
  text(g, 'QUEST', 10, 26, P.gold, P.ui0);
  g.drawImage(icon('wheel'), 10, 35);
  const got = t >= GEM1 ? 8 : 7;
  text(g, 'Spokes', 22, 36, P.white, P.ui0); text(g, got + '/8', 60, 36, got === 8 && (Math.floor(t * 8) & 1) ? P.gold : P.white, P.ui0);
  if (got === 8) { px(g, 78, 38, P.hp, 1, 2); px(g, 79, 39, P.hp, 1, 2); px(g, 80, 37, P.hp, 1, 2); px(g, 81, 35, P.hp, 1, 2); }
  // ---- inventory ----
  box(g, 244, 21, 74, 101);
  text(g, 'ITEMS', 250, 26, P.gold, P.ui0); text(g, '1/2', 300, 26, P.grey, null);
  for (let i = 0; i < 12; i++) {
    const [x, y] = SLOT(i), sel = (t < GEM1 + 0.05 ? 0 : 11) === i;
    px(g, x - 1, y - 1, P.ui0, 16, 16); px(g, x, y, sel ? P.ui3 : P.ui2, 14, 14); px(g, x, y + 13, P.ui1, 14, 1); px(g, x + 13, y, P.ui1, 1, 14);
    const it = ITEMS[i];
    if (it && (it !== 'gem' || t >= GEM1)) {
      g.drawImage(icon(it), x + 1, y + 1);
      if (COUNTS[i] > 1) text(g, String(COUNTS[i]), x + 10, y + 8, P.white, P.ui0);
    }
    if (it === 'gem' && t >= GEM1 && t < GEM1 + 0.14) { const f = Math.floor((t - GEM1) * 30) & 1; if (f) { px(g, x - 1, y - 1, P.white, 16, 1); px(g, x - 1, y + 14, P.white, 16, 1); px(g, x - 1, y - 1, P.white, 1, 16); px(g, x + 14, y - 1, P.white, 1, 16); } }
  }
  if (t >= GEM1 && t < GEM1 + 0.5) { const [x, y] = SLOT(11); text(g, '+1', x + 2, y - 4 - Math.floor((t - GEM1) * 20), P.gold, P.ui0); }
  // the hand cursor, bobbing a pixel at 4 Hz
  { const i = t < GEM1 + 0.05 ? 0 : 11, [x, y] = SLOT(i), b = Math.floor(t * 4) & 1; g.drawImage(icon('hand'), x - 9 + b, y + 4); }
  px(g, 249, 89, P.uiB, 64, 1);
  const name = t < GEM1 + 0.05 ? 'POTION' : 'ICE GEM', desc = t < GEM1 + 0.05 ? 'Heals 3' : 'Spoke 8';
  text(g, name, 250, 94, P.white, P.ui0); text(g, desc, 250, 105, P.mv1, P.ui0);
  if (t >= GEM1 + 0.05) { g.drawImage(icon('gem'), 302, 99); }
  // ---- dialogue ----
  box(g, 92, 142, 226, 36);
  // portrait frame with his face (eyes + halo crown), shares the sprite raster at a close crop
  px(g, 97, 147, P.ui0, 28, 27); px(g, 98, 148, P.sky[5], 26, 25); px(g, 98, 166, P.sky[6], 26, 7);
  portrait(g, t, 98, 148);
  px(g, 97, 147, P.uiB, 28, 1); px(g, 97, 147, P.uiB, 1, 27);
  // name tab
  box(g, 128, 135, 38, 11, P.ui3);
  text(g, 'MOOVI', 133, 137, P.gold, P.ui0);
  // typewriter pages
  const pages = [[49.12, 'Kelo Vale. A chest!', 'The last spoke is inside...'], [LAND + 0.06, 'You got the ICE GEM!', 'Spokes 8/8.  LV UP!']];
  const pg = t >= pages[1][0] ? pages[1] : pages[0], n = Math.floor((t - pg[0]) * (pg === pages[1] ? 46 : 30));
  const l1 = pg[1].slice(0, clamp(n, 0, pg[1].length)), l2 = pg[2].slice(0, clamp(n - pg[1].length, 0, pg[2].length));
  text(g, l1, 131, 151, P.white, P.ui0); text(g, l2, 131, 163, P.white, P.ui0);
  if (n >= pg[1].length + pg[2].length) { if (Math.floor(t * 4) & 1) g.drawImage(icon('arrow'), 305, 170); }
  else { const cx = 131 + textW(n < pg[1].length ? l1 : l2) + 1, cy = n < pg[1].length ? 151 : 163; px(g, cx, cy + 6, P.white, 4, 1); }
}
// his face, pixelled big inside the portrait frame (2.2x the sprite's scale)
let PORT = null;
function portrait(g, t, x0, y0) {
  if (!PORT) { PORT = new OffscreenCanvas(26, 25); }
  const pg = PORT.getContext('2d'); pg.clearRect(0, 0, 26, 25);
  const tq = Math.floor(t * 12) / 12, G = mooviGeom(tq, { halo: haloAngle(tq, t > LAND && t < 51.9 ? 2 : 1) });
  // face crop: unit centre (0,-26), ~1.25 native px per unit: 3.4*... -> screen-equivalent k for the rasteriser
  const k = 1.9; // screen px per unit inside the frame (the bust: eyes, crown, the halo's front knobs)
  sprite(pg, G, 81, 78 + 30 * k, 0, 0, 26, 25, k);
  g.drawImage(PORT, x0, y0);
}
function renderNative(t, o = {}) {
  const g = NG; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1;
  const W0 = drawWorld(g, t);
  if (!o.noMoovi) { drawShadow(g, t, W0.oy); drawMoovi(g, t, W0.oy, W0.shx); }
  else drawShadow(g, t, W0.oy);
  drawFringe(g, t, W0.oy, W0.shx);
  drawLoot(g, t, W0.chx, W0.chy);
  hud(g, t);
  return N;
}

function render(ctx, t, api) {
  ctx.imageSmoothingEnabled = false;
  if (t < TS) { ctx.drawImage(renderNative(t), 0, 0, NW * PX, NH * PX); return; }
  // ---- THE ROOM SCROLL into the 90s desktop ----
  const s = Math.round(NW * E.inOut(inv(TS, T1 - 0.02, t))), seam = (NW - s) * PX;
  ctx.drawImage(renderNative(t, { noMoovi: true }), -s * PX, 0, NW * PX, NH * PX);
  // the next room, butted against the seam (drawn by bevel90s without its Moovi), its leading column still blocky
  ctx.save(); ctx.beginPath(); ctx.rect(seam, 0, 1920 - seam, 1080); ctx.clip();
  ctx.save(); ctx.translate(seam, 0); B90.renderWorld(ctx, t, { noMoovi: true, noGlass: true }); ctx.restore();
  B90.drawGlass(ctx, t);
  ctx.restore();
  if (seam < 1920) {
    const [lc, lg] = mosaicLayer();
    const bw = Math.min(48, 1920 - seam);
    lg.imageSmoothingEnabled = true; lg.clearRect(0, 0, 8, 180);
    lg.drawImage(ctx.canvas, seam, 0, bw, 1080, 0, 0, bw / 6, 180);
    ctx.drawImage(lc, 0, 0, bw / 6, 180, seam, 0, bw, 1080);
    ctx.fillStyle = P.ui0; ctx.fillRect(seam - 6, 0, 6, 1080);
  }
  // one Moovi, pinned at ANCHOR: sprite left of the seam, bevelled controls right of it
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, seam - 6, 1080); ctx.clip();
  const g = NG; g.clearRect(0, 0, NW, NH);
  drawMoovi(g, t, 0, 0);
  ctx.drawImage(N, 0, 0, NW * PX, NH * PX);
  ctx.restore();
  ctx.save(); ctx.beginPath(); ctx.rect(seam, 0, 1920 - seam, 1080); ctx.clip(); B90.drawMoovi(ctx, t); ctx.restore();
}
let ML = null;
function mosaicLayer() { if (!ML) { ML = new OffscreenCanvas(8, 180); } const g = ML.getContext('2d'); return [ML, g]; }

export default { t0: T0, t1: T1, setup, render };
