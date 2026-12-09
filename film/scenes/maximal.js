// 23 / 100 Maximalism, t 67.5 -> 70.5 (valid from 66.9 for minimal's weight bloom). Canvas 2D.
// A maximalist "Moovi Max" mart on its loudest day: papered walls (damask / waves / chequer, gold mouldings, a dado and
// a wainscot), a turning warm sunburst with a cobalt scalloped rim, a collage of shop, bandstand, polaroid, ticket,
// coupon and stickers, and Moovi as a patchwork quilt sticker (pattern patches, stitches, die-cut border) with a
// candy-ribbon halo and sewing-button knobs. Planes: wall 0.35, sunburst 0.55, collage 0.85, type 0.92, Moovi 1.0,
// tapes/stickers/confetti 1.25-1.4.
//
// Five ideas (hero): 1 a collage landing page with Moovi in the middle / 2 a grid of patterned tiles / 3 a maximal
// magazine spread / 4 (BUILT) the Moovi Max mart, collage over papered walls, Moovi a patchwork sticker before a
// sunburst / 5 the page keeps adding layers until it overflows (folded into 4 as the beat slaps).
// Moovi's action: 1 waves / 2 dances / 3 throws stickers / 4 (BUILT) conducts the shout chorus: on every beat a sticker
// slaps on round him and one patch of his quilt re-sews to a new pattern; cheer on 69.0, wave into the hand-over /
// 5 peels himself off the page.
// Transition out [69.9, 70.5) into 24 isometric: 1 crossfade (banned) / 2 stickers cover the frame (stamping: 01) /
// 3 the page tears / 4 the chequer wallpaper tilts into the iso grid (two Moovis) / 5 (BUILT) THE SWATCH FAN: a giant
// pattern-swatch fan deck pivoted below the frame swings across left -> right while it fans open; ahead of it is
// maximal, behind its trailing blade the isometric city; it spans 64 degrees at mid-sweep (Moovi spans 38), so his
// patchwork self is fully covered before the iso Moovi is uncovered.
import { W, H, TL, NEXT, clamp, lerp, inv, E, bez, kf, noise1, layer, grain } from '../core.js';
import { C, bakePatterns, pat, star, scallopCircle, tx, F } from './maximal/kit.js';
import { bakeWorld, B, WALL, nav, polaroid, product, ticket, player, crowd, coupon, typeStack, STICK, sticker, tape, confetti } from './maximal/world.js';
import { patchMoovi } from './maximal/moovi.js';

const T0 = TL.maximal[0], T1 = TL.maximal[1], TX = T1 - 0.6, NX = NEXT.maximal;
const CX = 960, CY = 590;

function cam(t) {
  const z = kf(t, [[66.9, 0.985], [T0, 1, E.linear], [69.45, 1.07, bez(0.3, 0.1, 0.3, 1)], [T1, 1.085, E.linear]]);
  const fx = 960 + kf(t, [[66.9, -10], [T0, 0, E.linear], [69.45, 14, bez(0.3, 0.1, 0.3, 1)], [T1, 18, E.linear]]);
  const fy = 590 + kf(t, [[66.9, 4], [T0, 0, E.linear], [69.45, -18, bez(0.3, 0.1, 0.3, 1)], [T1, -20, E.linear]]);
  const r = t < T0 ? 0 : 0.008 * Math.sin((t - T0) * 1.4) * inv(T0, T0 + 0.6, t);
  return { z, fx, fy, r };
}
function plane(g, c, k) {
  const s = 1 + (c.z - 1) * k, ax = CX + (c.fx - CX) * k, ay = CY + (c.fy - CY) * k;
  g.setTransform(1, 0, 0, 1, 0, 0); g.translate(CX, CY); g.rotate(c.r * k); g.scale(s, s); g.translate(-ax, -ay);
}

async function setup() { bakePatterns(); bakeWorld(); }

function sunburst(g, t) {
  const x = 960, y = 600, R = 560, n = 28, a0 = t * 0.11;
  g.save();
  g.fillStyle = 'rgba(40,10,30,0.45)'; scallopCircle(g, x + 10, y + 14, R + 30, 30, 18); g.fill();
  g.fillStyle = C.cobalt; scallopCircle(g, x, y, R + 30, 30, 18); g.fill(); g.lineWidth = 3; g.strokeStyle = C.ink; g.stroke();
  // polka on the rim
  g.fillStyle = C.cream; for (let i = 0; i < 60; i++) { const a = i / 60 * Math.PI * 2 - a0 * 0.3; g.beginPath(); g.arc(x + Math.cos(a) * (R + 14), y + Math.sin(a) * (R + 14), 5, 0, 7); g.fill(); }
  g.beginPath(); g.arc(x, y, R, 0, 7); g.clip();
  g.fillStyle = C.tang; g.fillRect(x - R, y - R, 2 * R, 2 * R);
  g.fillStyle = C.tomato; g.beginPath();
  for (let i = 0; i < n; i += 2) { const a = a0 + i * Math.PI * 2 / n, b = a + Math.PI * 2 / n; g.moveTo(x, y); g.arc(x, y, R, a, b); g.closePath(); }
  g.fill();
  // concentric warmth + a lemon halo ring behind Moovi
  const rg = g.createRadialGradient(x, y - 40, 40, x, y, R); rg.addColorStop(0, 'rgba(255,230,140,0.55)'); rg.addColorStop(0.5, 'rgba(255,200,80,0.12)'); rg.addColorStop(1, 'rgba(110,26,42,0.35)');
  g.fillStyle = rg; g.fillRect(x - R, y - R, 2 * R, 2 * R);
  g.strokeStyle = C.lemon; g.lineWidth = 10; g.setLineDash([2, 22]); g.lineCap = 'round'; g.beginPath(); g.arc(x, y, R - 40, a0 * -0.6, a0 * -0.6 + 7); g.stroke(); g.setLineDash([]);
  g.restore();
  g.lineWidth = 3; g.strokeStyle = C.ink; g.beginPath(); g.arc(x, y, R, 0, 7); g.stroke();
}

function pose(t) {
  const cheer = kf(t, [[68.85, 0], [69.05, 1, E.outBack], [69.5, 1], [69.7, 0]]);
  const wave = kf(t, [[67.75, 0], [67.95, 0.8], [68.75, 0.8], [68.9, 0], [69.6, 0], [69.8, 1]]);
  return { cheer, wave };
}

function world(g, t) {
  const c = cam(t);
  plane(g, c, 0.35); g.drawImage(B.wall, WALL.x, WALL.y);
  // warm theatre spot on the wall
  plane(g, c, 0.35); const sp = g.createRadialGradient(560, 120, 30, 560, 220, 1300); sp.addColorStop(0, 'rgba(255,214,150,0.35)'); sp.addColorStop(0.5, 'rgba(255,190,120,0.08)'); sp.addColorStop(1, 'rgba(30,6,20,0.35)');
  g.fillStyle = sp; g.fillRect(WALL.x, WALL.y, WALL.w, WALL.h);
  plane(g, c, 0.55); sunburst(g, t);
  plane(g, c, 0.85); polaroid(g, t); product(g, t); ticket(g, t); player(g, t); crowd(g, t); coupon(g, t); nav(g, t);
  plane(g, c, 0.92); typeStack(g, t);
  // Moovi (patchwork sticker), squash-pop on each beat swap
  plane(g, c, 1.0);
  const beat = [68.0, 68.5, 69.0, 69.5].reduce((m, b) => (t >= b && t - b < 0.3 ? Math.exp(-(t - b) * 14) * Math.sin((t - b) * 30) : m), 0);
  const P = pose(t);
  g.save(); g.translate(CX, CY + 54 * 3.4); g.scale(1 + 0.025 * beat, 1 - 0.025 * beat); g.translate(-CX, -(CY + 54 * 3.4));
  patchMoovi(g, t, CX, CY, 3.4, { pose: P, spin: P.cheer > 0.3 ? 3 : 1 });
  g.restore();
  // front plane: stickers, tapes, confetti
  plane(g, c, 1.25);
  for (const s of STICK) sticker(g, t, s);
  plane(g, c, 1.35);
  tape(g, t, 1180, 1135, -0.2, 1000, 66, C.lemon, C.ink, ['SHOUT CHORUS', 'MORE IS MOOVI', 'LOUD GOODS'], 160, 'zig');
  tape(g, t, -120, 300, -0.62, 620, 52, C.tomato, C.cream, ['NEW DROP', 'NEW DROP'], 120, 'stripe');
  plane(g, c, 1.4); confetti(g, t);
  g.setTransform(1, 0, 0, 1, 0, 0);
  // finish: vignette + grain
  const vg = g.createRadialGradient(W / 2, H / 2, H * 0.4, W / 2, H / 2, H * 1.05); vg.addColorStop(0, 'rgba(30,6,20,0)'); vg.addColorStop(1, 'rgba(30,6,20,0.4)');
  g.fillStyle = vg; g.fillRect(0, 0, W, H);
  grain(g, t, 0.07, 23);
}

// ---------------------------------------------------------------- THE SWATCH FAN
const PX = 960, PY = 1560, NB = 11, BL = 2150;
const BLADES = [['stripe', 'Brisk Rose'], ['zig', 'Lemon Kelo'], ['daisy', 'Pink Plaza'], ['cobaltStar', 'Night Tovel'], ['leo', 'Gold Nimo'], ['scallop', 'Mint Brisk'],
  ['cheq', 'Ink Plaza'], ['polka', 'Tang Dot'], ['gingLilac', 'Lilac Kelo'], ['wave', 'Cream Tide'], ['damask', 'Oxblood']];
const D2R = Math.PI / 180;
function fanState(t) {
  const k = clamp((t - TX) / 0.6), e = bez(0.42, 0, 0.5, 1)(k);
  const S = 30 + 34 * Math.sin(Math.PI * k), A = lerp(-93, 95, e);
  return { A, S, k };
}
function wedge(g, a0, a1, r0, r1) { // angles in deg from vertical, clockwise
  const p0 = a0 * D2R - Math.PI / 2, p1 = a1 * D2R - Math.PI / 2;
  g.beginPath(); g.arc(PX, PY, r1, p0, p1); g.arc(PX, PY, r0, p1, p0, true); g.closePath();
}
function drawFan(g, t, f) {
  const sp = f.S / (NB - 1), hw = sp * 0.62 + 0.6;
  const trail = f.A - f.S / 2;
  // shadow thrown ahead onto maximal
  g.save(); g.fillStyle = 'rgba(30,8,24,0.42)'; wedge(g, f.A + f.S / 2 - hw, f.A + f.S / 2 + hw + 3.2, 300, BL); g.fill(); g.restore();
  for (let i = 0; i < NB; i++) {
    const a = trail + i * sp, [pn, name] = BLADES[i];
    const ang = a * D2R;
    g.save();
    wedge(g, a - hw, a + hw, 260, BL);
    g.fillStyle = pat(pn, 1.4, 0, 0, ang); g.fill();
    // blade shade: darker toward the pivot, a light edge on the leading side
    const sh = g.createRadialGradient(PX, PY, 300, PX, PY, BL); sh.addColorStop(0, 'rgba(23,17,29,0.35)'); sh.addColorStop(0.4, 'rgba(23,17,29,0)'); sh.addColorStop(1, 'rgba(255,255,255,0.06)');
    g.fillStyle = sh; g.fill();
    g.lineWidth = 3; g.strokeStyle = C.ink; g.stroke();
    // label panel along the blade (cream), radius 1160..1460
    g.translate(PX, PY); g.rotate(ang);
    g.fillStyle = 'rgba(23,17,29,0.35)'; g.fillRect(-46 + 5, -1460 + 6, 92, 300);
    g.fillStyle = C.cream; g.fillRect(-46, -1460, 92, 300); g.lineWidth = 2; g.strokeStyle = C.ink; g.strokeRect(-46, -1460, 92, 300);
    g.rotate(-Math.PI / 2);
    tx(g, name.toUpperCase(), 1310, 4, F.anton(30), C.ink, 'center', 1);
    tx(g, `No. 23-${String(i + 1).padStart(2, '0')}`, 1310, 30, F.mono(13, 700), C.tomato, 'center', 2);
    g.restore();
  }
}
function render(ctx, t, api) {
  if (t < TX) { world(ctx, t); return; }
  const f = fanState(t), sp = f.S / (NB - 1), hw = sp * 0.62 + 0.6;
  const lead = f.A + f.S / 2 + hw, trail = f.A - f.S / 2 - hw;
  if (lead < 80) world(ctx, t); else { ctx.fillStyle = C.ox; ctx.fillRect(0, 0, W, H); }
  if (trail > -80) {
    const [lc, lg] = layer('mx-iso'); lg.clearRect(0, 0, W, H); api.renderScene(NX, lg, t);
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.beginPath(); ctx.moveTo(PX, PY); ctx.arc(PX, PY, 4000, -Math.PI * 1.5, trail * D2R - Math.PI / 2); ctx.closePath(); ctx.clip();
    ctx.drawImage(lc, 0, 0); ctx.restore();
  }
  if (trail < 80) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); drawFan(ctx, t, f); ctx.restore(); }
}
export default { t0: T0, t1: T1, setup, render };
