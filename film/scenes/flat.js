// 06 / 100 Flat design, t 16.5 -> 19.5 (valid from 15.9 for liquid metal's pool-goes-flat). Canvas 2D.
// Flat design at its peak: a bento of widget tiles in one disciplined palette of paired tones, solid white glyphs,
// thin huge numerals, small radii, and ONE light: every glyph (and Moovi on his badge disc) throws a hard 45-degree
// long shadow in the darker partner tone, clipped by its container. Far pale geometry, tiles, disc + Moovi, and
// foreground confetti move at their own parallax.
//
// Five ideas (hero): 1 a flat dashboard with Moovi in the middle (default) / 2 icons popping in / 3 Moovi as an app
// icon / 4 (BUILT) a bento of widgets round Moovi's own badge disc, all under one 45 degree light / 5 (BUILT, on 4) the
// weather tile is the story.
// Moovi's action: waves / taps / bounces / (BUILT) reaches and flips the weather tile in perspective, Rain -> Sun on
// the beat, then cheers with the halo ticking fast / jumps into a tile.
// Transition out [18.9, 19.5) into 07 clay: crossfade (banned) / tiles flip to clay (flip is the action) / colours
// drain / a sheet slides / (BUILT) THE LONG SHADOWS OPEN: every tile, the disc and Moovi throw long shadows that race
// across the frame; inside them is the clay world (first in shade, then lit); a 45-degree front sweeps up-left.
import { W, H, TL, NEXT, clamp, lerp, inv, smooth, E, bez, kf, spring, noise1, rand, layer, mooviGeom, mooviLife, FONT } from '../core.js';
import { PAL, GLYPH, flatMoovi, flatMooviShape, hullShadow, PC, GP, mooviPieces, shade } from './flat/kit.js';

const T0 = TL.flat[0], T1 = TL.flat[1], TX = T1 - 0.6, NX = NEXT.flat;
const C = { x: 960, y: 590 };
const FL0 = 17.66, FL1 = 18.14, FLE = bez(0.55, 0, 0.22, 1.16); // the flip
const TILES = {
  cal: { x: 90, y: 136, w: 330, h: 384, c: PAL.midnight },
  prof: { x: 440, y: 136, w: 190, h: 182, c: PAL.turq },
  steps: { x: 440, y: 338, w: 190, h: 182, c: PAL.amethyst },
  music: { x: 90, y: 540, w: 540, h: 232, c: PAL.carrot },
  wx: { x: 1290, y: 136, w: 330, h: 384, c: PAL.asphalt },
  mail: { x: 1640, y: 136, w: 190, h: 182, c: PAL.alizarin },
  tog: { x: 1640, y: 338, w: 190, h: 182, c: PAL.white },
  chart: { x: 1290, y: 540, w: 540, h: 232, c: PAL.emerald },
  map: { x: 1290, y: 792, w: 540, h: 250, c: '#E4E9EC' },
};
const DISC = { x: 960, y: 548, r: 336 };
let B = null;
// ---------------- the flat city (pure data, seeded) ----------------
function mkCity(seed, y0, hMin, hMax, wMin, wMax) {
  const out = []; let x = -260, i = 0;
  while (x < 2200) { const w = wMin + (wMax - wMin) * rand(i, seed), h = hMin + (hMax - hMin) * rand(i, seed + 1);
    out.push({ x, w, top: y0 - h, roof: rand(i, seed + 2), lit: rand(i, seed + 3) }); x += w + 8 + 30 * rand(i, seed + 4); i++; }
  return out;
}
const CITY_FAR = mkCity(11, 800, 120, 380, 70, 150), CITY_NEAR = mkCity(23, 900, 60, 230, 90, 170);
function city(f, T, B2, t, body, shadowC, win) {
  setT(f, T);
  // long shadows first (to the right, 45 degrees, clipped by the ground line)
  f.save(); f.beginPath(); f.rect(-400, 0, 2800, B2 === CITY_FAR ? 800 : 900); f.clip(); f.fillStyle = shadowC; f.beginPath();
  for (const b of B2) { f.moveTo(b.x + b.w, b.top); f.lineTo(b.x + b.w + 260, b.top + 260); f.lineTo(b.x + b.w + 260, 1400); f.lineTo(b.x + b.w, 1400); f.closePath(); }
  f.fill(); f.restore();
  const tones = Array.isArray(body) ? body : [body];
  for (const b of B2) {
    f.fillStyle = tones[Math.floor(b.lit * tones.length)];
    f.fillRect(b.x, b.top, b.w, 1300 - b.top);
    if (b.roof > 0.66) f.fillRect(b.x + b.w * 0.3, b.top - 22, b.w * 0.4, 22); else if (b.roof > 0.4) { f.fillRect(b.x + b.w * 0.5 - 1.5, b.top - 46, 3, 46); }
  }
  // windows (not in the caption corner), a few lit ones blink on slowly
  f.fillStyle = win;
  for (const b of B2) {
    const sx = T.s * b.x + T.ox; if (sx < 560 && B2 === CITY_NEAR) continue;
    for (let y = b.top + 18; y < b.top + 260 && y < 1060; y += 26) for (let x = b.x + 12; x < b.x + b.w - 18; x += 22) {
      const k = rand(((x * 7) | 0) + ((y * 13) | 0), 5); if (k < 0.35) continue;
      f.fillStyle = k > 0.93 && Math.sin(t * 2 + k * 40) > 0 ? '#F7E3A1' : win; f.fillRect(x, y, 10, 14);
    }
  }
}

function cam(t) {
  const z = kf(t, [[15.9, 0.985], [T0, 1, E.linear], [17.85, 1.05, bez(0.25, 0.1, 0.3, 1)], [18.85, 1.0, bez(0.55, 0, 0.3, 1)], [T1, 0.99, E.linear]]);
  const fx = 960 + kf(t, [[15.9, -12], [T0, 0, E.linear], [17.85, 8, bez(0.25, 0.1, 0.3, 1)], [18.85, 0, bez(0.55, 0, 0.3, 1)], [T1, -6, E.linear]]);
  const fy = 590 + kf(t, [[15.9, 6], [T0, 0, E.linear], [17.85, -16, bez(0.25, 0.1, 0.3, 1)], [18.85, 0, bez(0.55, 0, 0.3, 1)], [T1, 3, E.linear]]);
  return { z, fx, fy };
}
function plane(c, k) { const s = 1 + (c.z - 1) * k, ax = C.x + (c.fx - C.x) * k, ay = C.y + (c.fy - C.y) * k; return { s, ox: C.x - s * ax, oy: C.y - s * ay }; }
const setT = (g, T) => g.setTransform(T.s, 0, 0, T.s, T.ox, T.oy);
const scr = (T, R) => [T.s * R.x + T.ox, T.s * R.y + T.oy, T.s * R.w, T.s * R.h];
const font = (g, w, s, f = FONT.sans) => { g.font = `${w} ${s}px ${f}`; };
function text(g, s, x, y, col, w, size, o = {}) { font(g, w, size, o.f); g.letterSpacing = (o.ls || 0) + 'px'; g.textAlign = o.al || 'left'; g.fillStyle = col; g.globalAlpha = o.a ?? 1; g.fillText(s, x, y); g.globalAlpha = 1; g.letterSpacing = '0px'; g.textAlign = 'left'; }
const W70 = 'rgba(255,255,255,0.72)', W45 = 'rgba(255,255,255,0.5)';

// ---------------- tiles ----------------
function tileBase(g, R, col) { g.fillStyle = col; g.beginPath(); g.roundRect(R.x, R.y, R.w, R.h, 6); g.fill(); }
function shadowIn(g, R, pieces, len = 420, col) { g.save(); g.beginPath(); g.roundRect(R.x, R.y, R.w, R.h, 6); g.clip(); g.beginPath(); for (const p of pieces) hullShadow(g, p, len); g.fillStyle = col || shade(R.c); g.fill(); g.restore(); }

function calendar(g, T, t) {
  const R = TILES.cal; tileBase(g, R, R.c);
  const hop = E.outBack(inv(16.7, 16.95, t)), day = hop;
  const cell = (d) => { const i = d + 3, col = i % 7, row = Math.floor(i / 7); return [R.x + 34 + col * 44, R.y + 132 + row * 46]; };
  const [ax, ay] = cell(13), [bx, by] = cell(14), sx = lerp(ax, bx, day), sy = lerp(ay, by, day) - 5;
  const sq = 1 + 0.25 * Math.sin(Math.PI * clamp(day));
  shadowIn(g, R, [PC.ellipse(sx, sy, 18 * sq, 18 / sq), ...GP.chevL(R.x + R.w - 64, R.y + 38, 20), ...GP.chevR(R.x + R.w - 34, R.y + 38, 20)]);
  g.fillStyle = PAL.alizarin; g.beginPath(); g.ellipse(sx, sy, 18 * sq, 18 / sq, 0, 0, 7); g.fill();
  g.fillStyle = '#fff'; g.beginPath(); GLYPH.chevL(g, R.x + R.w - 64, R.y + 38, 20); GLYPH.chevR(g, R.x + R.w - 34, R.y + 38, 20); g.fill();
  text(g, 'MAY', R.x + 30, R.y + 46, '#fff', 700, 22, { ls: 3 });
  text(g, 'Kelo week', R.x + 96, R.y + 46, W45, 500, 15);
  ['M', 'T', 'W', 'T', 'F', 'S', 'S'].forEach((d, i) => text(g, d, R.x + 34 + i * 44, R.y + 92, W45, 700, 12, { al: 'center', ls: 1 }));
  for (let d = 1; d <= 31; d++) {
    const [x, y] = cell(d), on = (d === 13 && day < 0.5) || (d === 14 && day >= 0.5);
    text(g, String(d), x, y, on ? '#fff' : (d % 7 === 3 || d % 7 === 4 ? W45 : 'rgba(255,255,255,0.86)'), on ? 700 : 500, 15, { al: 'center' });
    if ([5, 9, 18, 22, 27].includes(d)) { g.fillStyle = [PAL.turq, PAL.sun, PAL.carrot, PAL.turq, PAL.amethyst][[5, 9, 18, 22, 27].indexOf(d)]; g.beginPath(); g.arc(x, y + 11, 2.6, 0, 7); g.fill(); }
  }
}
function profile(g, T, t) {
  const R = TILES.prof; tileBase(g, R, R.c);
  const cx = R.x + R.w / 2, cy = R.y + 66;
  shadowIn(g, R, [PC.circle(cx, cy, 36, 28)]);
  g.fillStyle = '#fff'; g.beginPath(); g.arc(cx, cy, 36, 0, 7); g.fill();
  text(g, 'NK', cx, cy + 9, PAL.sea, 800, 26, { al: 'center', ls: 1 });
  g.fillStyle = PAL.emerald; g.beginPath(); g.arc(cx + 27, cy + 26, 8, 0, 7); g.fill(); g.strokeStyle = PAL.turq; g.lineWidth = 3; g.stroke();
  text(g, 'Nika Brisk', cx, R.y + 136, '#fff', 700, 18, { al: 'center' });
  text(g, '2.4k fans  ·  Plaza', cx, R.y + 160, W70, 500, 13, { al: 'center' });
}
function steps(g, T, t) {
  const R = TILES.steps; tileBase(g, R, R.c);
  const cx = R.x + R.w / 2, cy = R.y + 68, p = 0.62 + 0.12 * smooth(inv(16.2, 19.2, t)), n = Math.round(7790 + 240 * inv(15.9, 19.5, t));
  g.lineCap = 'butt';
  const arc = []; const na = Math.ceil(p * 40); for (let i = 0; i < na; i++) { const a0 = -Math.PI / 2 + p * Math.PI * 2 * i / na, a1 = -Math.PI / 2 + p * Math.PI * 2 * (i + 1) / na;
    arc.push([cx + Math.cos(a0) * 36, cy + Math.sin(a0) * 36, cx + Math.cos(a0) * 48, cy + Math.sin(a0) * 48, cx + Math.cos(a1) * 48, cy + Math.sin(a1) * 48, cx + Math.cos(a1) * 36, cy + Math.sin(a1) * 36]); }
  shadowIn(g, R, [...arc, ...GP.steps(cx, cy, 30)]);
  g.strokeStyle = 'rgba(255,255,255,0.25)'; g.lineWidth = 12; g.beginPath(); g.arc(cx, cy, 42, 0, 7); g.stroke();
  g.strokeStyle = '#fff'; g.beginPath(); g.arc(cx, cy, 42, -Math.PI / 2, -Math.PI / 2 + p * Math.PI * 2); g.stroke();
  g.fillStyle = '#fff'; g.beginPath(); GLYPH.steps(g, cx, cy, 30); g.fill();
  text(g, n.toLocaleString('en-US'), cx, R.y + 158, '#fff', 700, 21, { al: 'center' });
  text(g, 'STEPS', cx, R.y + 140, W70, 700, 10, { al: 'center', ls: 2.5 });
}
function music(g, T, t) {
  const R = TILES.music; tileBase(g, R, R.c);
  const ax = R.x + 30, ay = R.y + 30;
  const pr = 0.38 + 0.05 * (t - 16.5);
  shadowIn(g, R, [PC.rect(ax, ay, 120, 120), PC.circle(R.x + 470, R.y + 92, 34, 28)]);
  g.fillStyle = '#fff'; g.beginPath(); g.roundRect(ax, ay, 120, 120, 4); g.fill();
  g.fillStyle = PAL.midnight; g.beginPath(); GLYPH.vinyl(g, ax + 60, ay + 60, 92); g.fill('evenodd');
  g.fillStyle = PAL.carrot; g.beginPath(); g.arc(ax + 60, ay + 60, 11, 0, 7); g.fill();
  g.save(); g.translate(ax + 60, ay + 60); g.rotate(t * 2.2); g.fillStyle = 'rgba(255,255,255,0.22)'; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 41, -0.3, 0.3); g.closePath(); g.fill(); g.restore();
  text(g, 'NOW PLAYING', R.x + 176, R.y + 52, W70, 700, 11, { ls: 2.5 });
  text(g, 'Plaza Nights', R.x + 174, R.y + 90, '#fff', 800, 30);
  text(g, 'Kelo Brisk  ·  Tovel', R.x + 176, R.y + 116, W70, 500, 16);
  // eq bars
  for (let i = 0; i < 5; i++) { const h = 8 + 22 * Math.abs(Math.sin(t * (5 + i * 1.7) + i * 1.3)); g.fillStyle = '#fff'; g.fillRect(R.x + 340 + i * 9, R.y + 56 - h + 6, 5, h); }
  g.fillStyle = 'rgba(255,255,255,0.3)'; g.fillRect(R.x + 30, R.y + 182, 400, 5); g.fillStyle = '#fff'; g.fillRect(R.x + 30, R.y + 182, 400 * pr, 5);
  g.beginPath(); g.arc(R.x + 30 + 400 * pr, R.y + 184.5, 9, 0, 7); g.fill();
  const el = 98 + (t - 16.5), fm = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  text(g, fm(el), R.x + 30, R.y + 212, W70, 600, 13); text(g, '4:12', R.x + 430, R.y + 212, W70, 600, 13, { al: 'right' });
  g.fillStyle = '#fff'; g.beginPath(); g.arc(R.x + 470, R.y + 92, 34, 0, 7); g.fill();
  g.fillStyle = PAL.carrot; g.beginPath(); GLYPH.play(g, R.x + 473, R.y + 92, 32); g.fill();
  g.fillStyle = '#fff'; g.beginPath(); GLYPH.prev(g, R.x + 470, R.y + 168, 20); GLYPH.next(g, R.x + 504, R.y + 168, 20); g.fill();
}
function mail(g, T, t) {
  const R = TILES.mail; tileBase(g, R, R.c);
  const cx = R.x + R.w / 2, cy = R.y + 70, pop = t < 17.0 ? 0 : spring(t - 17.0, 3.2, 0.38);
  const env = (q) => { q.beginPath(); q.roundRect(cx - 34, cy - 23, 68, 46, 3); q.fill(); };
  shadowIn(g, R, pop > 0.01 ? [PC.rect(cx - 34, cy - 23, 68, 46), PC.circle(cx + 34, cy - 24, 15 * pop)] : [PC.rect(cx - 34, cy - 23, 68, 46)]);
  g.fillStyle = '#fff'; env(g);
  g.strokeStyle = PAL.alizarin; g.lineWidth = 3.5; g.lineJoin = 'round'; g.beginPath(); g.moveTo(cx - 30, cy - 18); g.lineTo(cx, cy + 4); g.lineTo(cx + 30, cy - 18); g.stroke();
  if (pop > 0.01) { g.fillStyle = PAL.sun; g.beginPath(); g.arc(cx + 34, cy - 24, 15 * pop, 0, 7); g.fill(); g.save(); g.translate(cx + 34, cy - 24); g.scale(pop, pop); text(g, '3', 0, 6, PAL.midnight, 800, 17, { al: 'center' }); g.restore(); }
  text(g, 'Inbox', cx, R.y + 136, '#fff', 700, 18, { al: 'center' });
  text(g, t < 17.0 ? 'all read' : '3 new  ·  Kelo', cx, R.y + 160, W70, 500, 13, { al: 'center' });
}
function toggles(g, T, t) {
  const R = TILES.tog; tileBase(g, R, R.c);
  const rows = [['Glow', 1], ['Hush', E.outBack(inv(18.45, 18.7, t))], ['Sync', 0]];
  rows.forEach(([s, v], i) => {
    const y = R.y + 44 + i * 50, x = R.x + 128;
    text(g, s, R.x + 24, y + 6, PAL.midnight, 700, 16);
    const col = v > 0.5 ? PAL.turq : PAL.silver; g.fillStyle = col; g.beginPath(); g.roundRect(x, y - 13, 42, 26, 13); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(x + 13 + 16 * clamp(v, -0.1, 1.1), y, 9.5, 0, 7); g.fill();
    if (i < 2) { g.fillStyle = PAL.clouds; g.fillRect(R.x + 24, y + 24, R.w - 48, 2); }
  });
}
function chart(g, T, t) {
  const R = TILES.chart; tileBase(g, R, R.c);
  const base = [0.42, 0.58, 0.36, 0.72, 0.55, 0.86, 0.64], next = [0.5, 0.46, 0.62, 0.68, 0.8, 0.74, 0.92];
  const hs = base.map((b, i) => { const k = t < 17.0 + i * 0.05 ? 0 : spring(t - 17.0 - i * 0.05, 2.6, 0.45); return lerp(b, next[i], k); });
  const bx = (i) => R.x + 40 + i * 48, by = R.y + 196, bh = (i) => 130 * hs[i];
  shadowIn(g, R, [0, 1, 2, 3, 4, 5, 6].map(i => PC.rect(bx(i), by - bh(i), 26, bh(i))));
  g.fillStyle = '#fff'; for (let i = 0; i < 7; i++) { g.globalAlpha = i === 6 ? 1 : 0.86; g.beginPath(); g.roundRect(bx(i), by - bh(i), 26, bh(i), [3, 3, 0, 0]); g.fill(); } g.globalAlpha = 1;
  ['M', 'T', 'W', 'T', 'F', 'S', 'S'].forEach((d, i) => text(g, d, bx(i) + 13, by + 22, W70, 700, 12, { al: 'center' }));
  g.fillStyle = 'rgba(255,255,255,0.5)'; for (let x = R.x + 30; x < R.x + 360; x += 12) g.fillRect(x, R.y + 110, 6, 2);
  text(g, 'THIS WEEK', R.x + 388, R.y + 52, W70, 700, 11, { ls: 2.5 });
  const pct = Math.round(lerp(12, 18, smooth(inv(17.0, 17.6, t))));
  text(g, `+${pct}%`, R.x + 386, R.y + 108, '#fff', 200, 56);
  text(g, 'Plaza goal', R.x + 388, R.y + 140, W70, 500, 15);
  g.fillStyle = 'rgba(255,255,255,0.3)'; g.fillRect(R.x + 388, R.y + 160, 120, 6); g.fillStyle = '#fff'; g.fillRect(R.x + 388, R.y + 160, 120 * (0.6 + 0.2 * smooth(inv(17, 17.6, t))), 6);
}
function map(g, T, t) {
  const R = TILES.map; tileBase(g, R, R.c);
  g.save(); g.beginPath(); g.roundRect(R.x, R.y, R.w, R.h, 6); g.clip();
  g.fillStyle = '#9FD0F0'; g.beginPath(); g.moveTo(R.x + 330, R.y + R.h); g.bezierCurveTo(R.x + 380, R.y + 170, R.x + 470, R.y + 150, R.x + R.w, R.y + 120); g.lineTo(R.x + R.w, R.y + R.h); g.closePath(); g.fill();
  g.fillStyle = '#A9E5C4'; g.beginPath(); g.roundRect(R.x + 40, R.y + 120, 130, 90, 6); g.fill(); g.beginPath(); g.arc(R.x + 470, R.y + 50, 44, 0, 7); g.fill();
  g.fillStyle = '#fff';
  for (const [x, y, w, h, a] of [[R.x - 20, R.y + 92, 600, 16, -0.08], [R.x + 210, R.y - 20, 14, 300, 0.12], [R.x + 60, R.y + 220, 420, 10, 0.05], [R.x + 380, R.y - 10, 10, 200, -0.3]]) { g.save(); g.translate(x, y); g.rotate(a); g.fillRect(0, 0, w, h); g.restore(); }
  g.fillStyle = '#F7F9FA'; for (let i = 0; i < 9; i++) { g.fillRect(R.x + 250 + (i % 3) * 34, R.y + 130 + Math.floor(i / 3) * 30, 24, 20); }
  // route (dashes march) from the dot to the pin
  g.strokeStyle = PAL.disc; g.lineWidth = 6; g.lineCap = 'round'; g.setLineDash([2, 13]); g.lineDashOffset = -t * 40;
  g.beginPath(); g.moveTo(R.x + 110, R.y + 160); g.bezierCurveTo(R.x + 200, R.y + 70, R.x + 290, R.y + 210, R.x + 400, R.y + 120); g.stroke(); g.setLineDash([]);
  g.fillStyle = '#fff'; g.beginPath(); g.arc(R.x + 110, R.y + 160, 12, 0, 7); g.fill(); g.fillStyle = PAL.disc; g.beginPath(); g.arc(R.x + 110, R.y + 160, 7, 0, 7); g.fill();
  g.restore();
  const bob = -8 * Math.abs(Math.sin((t - 16.5) * Math.PI));
  shadowIn(g, R, GP.pin(R.x + 400, R.y + 98 + bob, 58));
  g.fillStyle = PAL.alizarin; g.beginPath(); GLYPH.pin(g, R.x + 400, R.y + 98 + bob, 58); g.fill('evenodd');
  g.fillStyle = '#fff'; g.beginPath(); g.roundRect(R.x + 24, R.y + 22, 172, 44, 4); g.fill();
  g.fillStyle = PAL.disc; g.beginPath(); g.arc(R.x + 48, R.y + 44, 9, 0, 7); g.fill();
  text(g, 'Plaza', R.x + 66, R.y + 42, PAL.midnight, 800, 15); text(g, '12 min  ·  0.9 km', R.x + 66, R.y + 59, PAL.concrete, 500, 12);
}
// the weather tile, drawn into its own layer (local coords 0..w, 0..h at 2x), front (rain) or back (sun)
function weatherFace(back, t) {
  const R = TILES.wx, S = 1.5, [c, g] = layer(back ? 'flWxB' : 'flWxF', Math.ceil(R.w * S), Math.ceil(R.h * S));
  g.clearRect(0, 0, c.width, c.height); g.setTransform(S, 0, 0, S, 0, 0);
  const L = { x: 0, y: 0, w: R.w, h: R.h }, col = back ? PAL.sun : PAL.asphalt;
  tileBase(g, L, col);
  const T = { s: S, ox: 0, oy: 0 };
  const icon = (q) => {
    if (back) { q.beginPath(); GLYPH.sun(q, 94, 104, 120, t * 0.6); q.fill(); }
    else { q.beginPath(); GLYPH.cloud(q, 96, 96, 120); q.fill(); for (let i = 0; i < 3; i++) { q.beginPath(); GLYPH.drop(q, 66 + i * 30, 148 + ((t * 90 + i * 17) % 22), 22); q.fill(); } }
  };
  const pcs = back ? GP.sun(94, 104, 120, t * 0.6) : [...GP.cloud(96, 96, 120), ...[0, 1, 2].flatMap(i => GP.drop(66 + i * 30, 148 + ((t * 90 + i * 17) % 22), 22))];
  shadowIn(g, L, pcs, 340, shade(col, 0.82));
  g.fillStyle = '#fff'; icon(g);
  const ink = '#fff';
  text(g, back ? '24°' : '16°', R.w - 26, 140, ink, 200, 92, { al: 'right' });
  text(g, 'TOVEL', 32, 238, back ? 'rgba(255,255,255,0.9)' : W70, 700, 12, { ls: 3 });
  text(g, back ? 'Clear and bright' : 'Light rain', 32, 266, ink, 700, 22);
  text(g, back ? 'Wind 4 km/h  ·  UV 6' : 'Wind 12 km/h  ·  80%', 32, 290, back ? 'rgba(255,255,255,0.9)' : W70, 500, 14);
  g.fillStyle = 'rgba(255,255,255,0.3)'; g.fillRect(30, 312, R.w - 60, 2);
  ['FRI', 'SAT', 'SUN', 'MON'].forEach((d, i) => {
    const x = 62 + i * 70; text(g, d, x, 340, back ? 'rgba(255,255,255,0.9)' : W70, 700, 10, { al: 'center', ls: 1.5 });
    g.fillStyle = '#fff'; g.beginPath(); (back ? (i % 2 ? GLYPH.cloud : GLYPH.sun) : (i === 3 ? GLYPH.sun : GLYPH.cloud))(g, x, 358, 20); g.fill();
    text(g, String([18, 21, 23, 19][i] + (back ? 4 : 0)) + '°', x, 382, ink, 600, 13, { al: 'center' });
  });
  g.fillStyle = '#fff'; g.beginPath(); GLYPH.pin(g, 300, 34, 18); g.fill('evenodd');
  return c;
}
function weather(g, T, t) {
  const R = TILES.wx, a = Math.PI * FLE(inv(FL0, FL1, t)), cs = Math.cos(a), back = cs < 0;
  const face = weatherFace(back, t), S = face.width / R.w;
  if (Math.abs(a) < 1e-4) { g.drawImage(face, R.x, R.y, R.w, R.h); return; }
  // perspective flip about the vertical centre axis: slice into strips, the near edge grows
  const n = 40, sw = R.w / n, cx = R.x + R.w / 2, sn = Math.sin(a), f = 0.001;
  for (let i = 0; i < n; i++) {
    const v0 = -R.w / 2 + i * sw, v1 = v0 + sw;
    const pj = (v) => { const u = back ? -v : v, p = 1 / (1 + u * sn * f); return [cx + u * cs * p, p]; };
    const [x0, p0] = pj(v0), [x1, p1] = pj(v1), hh = R.h * (p0 + p1) / 2;
    const dx = Math.min(x0, x1), dw = Math.abs(x1 - x0) + 0.6;
    g.drawImage(face, i * sw * S, 0, sw * S, face.height, dx, R.y + R.h / 2 - hh / 2, dw, hh);
  }
  // the edge-on darkening (a flat shade, no gradient)
  const sh = 1 - Math.abs(cs); if (sh > 0.02) { g.fillStyle = `rgba(0,0,0,${0.18 * sh})`; g.fillRect(cx - R.w / 2 * Math.abs(cs) - 2, R.y - 20, R.w * Math.abs(cs) + 4, R.h + 40); }
}

function appBar(g, T, t) {
  const R = { x: 90, y: 30, w: 1740, h: 78 };
  g.fillStyle = '#fff'; g.beginPath(); g.roundRect(R.x, R.y, R.w, R.h, 6); g.fill();
  text(g, 'Today', R.x + 30, R.y + 50, PAL.midnight, 800, 28);
  text(g, 'Thursday, 14 May  ·  Tovel', R.x + 130, R.y + 49, PAL.concrete, 500, 16);
  const tabs = ['Home', 'Plaza', 'Kelo'], sel = 0;
  tabs.forEach((s, i) => text(g, s, 820 + i * 140, R.y + 48, i === sel ? PAL.midnight : PAL.concrete, i === sel ? 700 : 500, 16, { al: 'center' }));
  g.fillStyle = PAL.disc; g.fillRect(790, R.y + R.h - 5, 60, 5);
  g.fillStyle = PAL.midnight; g.beginPath(); GLYPH.search(g, 1580, R.y + 39, 26); g.fill('evenodd'); g.beginPath(); GLYPH.bell(g, 1640, R.y + 39, 26); g.fill(); g.beginPath(); GLYPH.menu(g, 1700, R.y + 39, 26); g.fill();
  const bp = 0.6 + 0.4 * Math.abs(Math.sin(t * Math.PI)); g.fillStyle = PAL.alizarin; g.beginPath(); g.arc(1650, R.y + 28, 5.5, 0, 7); g.fill();
  g.fillStyle = PAL.turq; g.beginPath(); g.arc(1774, R.y + 39, 22, 0, 7); g.fill(); text(g, 'MV', 1774, R.y + 46, '#fff', 800, 15, { al: 'center' });
}

// ---------------- Moovi ----------------
function moovi(t, c) {
  const L = mooviLife(t, 6);
  const reach = smooth(inv(17.45, 17.72, t)) * (1 - smooth(inv(18.05, 18.3, t)));
  const cheer = smooth(inv(18.2, 18.4, t)) * (1 - smooth(inv(18.7, 18.92, t)));
  L.look = { x: lerp(L.look.x, 2.2, smooth(inv(17.3, 17.6, t)) * (1 - smooth(inv(18.3, 18.6, t)))), y: L.look.y };
  const d = t - 18.0; if (d > 0) L.squash *= 1 - 0.06 * Math.exp(-d * 5) * Math.cos(d * 20);
  const extra = (Math.PI / 4) * 3 * E.outBack(inv(18.15, 18.75, t));
  const g = mooviGeom(t, { life: L, pose: { point: reach, cheer }, halo: L.halo + extra });
  if (reach > 0 && c) { // the hand lands on the tile's left edge
    const pt = plane(c, 0.85), p1 = plane(c, 1), z = p1.s, ex = (pt.s * TILES.wx.x + pt.ox - (p1.s * 960 + p1.ox)) / (3.4 * z) - 4;
    const ey = (pt.s * (TILES.wx.y + 300) + pt.oy - (p1.s * 590 + p1.oy)) / (3.4 * z);
    const hd = g.hands[1], k = E.inOut(reach); hd.x = lerp(hd.x, ex, k); hd.y = lerp(hd.y, Math.max(ey, -30), k); g.arms[1].b = hd;
  }
  return g;
}

function world(f, t, c) {
  const pfar = plane(c, 0.35), pt = plane(c, 0.85), p1 = plane(c, 1), pfg = plane(c, 1.35);
  f.setTransform(1, 0, 0, 1, 0, 0); f.fillStyle = PAL.field; f.fillRect(0, 0, W, H);
  // far: a flat-illustrated city at dusk-blue tints (two planes of buildings with their own 45 degree shadows), a sun,
  // drifting clouds and a slow pair of flat birds; bottom-left kept to plain silhouettes for the caption
  setT(f, plane(c, 0.18)); f.fillStyle = '#F6E7B8'; f.beginPath(); f.arc(1180, 205, 74, 0, 7); f.fill(); f.fillStyle = '#F9F0D2'; f.beginPath(); f.arc(1180, 205, 52, 0, 7); f.fill();
  city(f, plane(c, 0.3), CITY_FAR, t, '#D5E0E8', '#C9D6E0', '#E6EDF2');
  setT(f, plane(c, 0.26));
  for (const [x0, y, sc, sp] of [[700, 150, 1, 9], [1080, 120, 0.7, 6], [300, 640, 1.2, 7], [1500, 600, 0.9, 8]]) {
    const x = x0 + (t - 16) * sp; f.fillStyle = '#FFFFFF'; f.beginPath(); GLYPH.cloud(f, x, y, 110 * sc); f.fill();
    f.fillStyle = '#E3EAF0'; f.fillRect(x - 40 * sc, y + 22 * sc, 85 * sc, 5 * sc);
  }
  city(f, plane(c, 0.55), CITY_NEAR, t, ['#B9CAD7', '#A9C3D9', '#C3CFE0', '#B3C8C9'], '#A7BBCB', '#D9E3EB');
  // a row of flat trees and a lamp line along the near street (kept out of the caption corner)
  setT(f, plane(c, 0.7));
  for (let i = 0; i < 16; i++) { const x = 600 + i * 92 + 20 * rand(i, 31), y = 1010 + 10 * rand(i, 32), r = 26 + 12 * rand(i, 33), sw = 2 * Math.sin(t * 1.6 + i);
    f.fillStyle = '#8A9FB0'; f.fillRect(x - 3, y, 6, 70); f.fillStyle = i % 3 ? '#7FCBA4' : '#5DBB8E'; f.beginPath(); f.arc(x + sw, y - r * 0.6, r, 0, 7); f.fill();
    f.fillStyle = 'rgba(0,0,0,0.12)'; f.beginPath(); f.arc(x + sw, y - r * 0.6, r, -Math.PI / 4, Math.PI * 3 / 4); f.closePath(); f.fill(); }
  // tiles
  setT(f, pt);
  appBar(f, pt, t); calendar(f, pt, t); setT(f, pt); profile(f, pt, t); setT(f, pt); steps(f, pt, t); setT(f, pt); music(f, pt, t); setT(f, pt);
  mail(f, pt, t); setT(f, pt); toggles(f, pt, t); setT(f, pt); chart(f, pt, t); setT(f, pt); map(f, pt, t); setT(f, pt);
  // the disc + Moovi
  setT(f, p1); f.fillStyle = PAL.disc; f.beginPath(); f.arc(DISC.x, DISC.y, DISC.r, 0, 7); f.fill();
  f.strokeStyle = 'rgba(255,255,255,0.18)'; f.lineWidth = 2; f.beginPath(); f.arc(DISC.x, DISC.y, DISC.r - 22, 0, 7); f.stroke();
  const geo = moovi(t, c), z = p1.s, mx = p1.s * 960 + p1.ox, my = p1.s * 590 + p1.oy, MT = { s: 3.4 * z, ox: mx, oy: my };
  const dU = { x: (DISC.x - 960) / 3.4, y: (DISC.y - 590) / 3.4, r: DISC.r / 3.4 };
  f.save(); f.beginPath(); f.arc(DISC.x, DISC.y, DISC.r, 0, 7); f.clip(); f.setTransform(MT.s, 0, 0, MT.s, MT.ox, MT.oy);
  f.beginPath(); for (const pc of mooviPieces(geo)) hullShadow(f, pc, 220); f.fillStyle = PAL.discDeep; f.fill(); f.restore();
  // weather tile goes in front of the disc (he reaches for it)
  setT(f, pt); weather(f, pt, t);
  f.setTransform(MT.s, 0, 0, MT.s, MT.ox, MT.oy); flatMoovi(f, geo);
  // foreground confetti (flat, with their own tiny long shadows)
  setT(f, pfg);
  const conf = [[640, 118, 0, PAL.sun], [1250, 870, 1, PAL.alizarin], [1880, 470, 0, PAL.amethyst]];
  for (const [x, y, k, col] of conf) {
    const yy = y + 14 * Math.sin(t * 1.3 + x), r = t * 0.8 + x;
    f.save(); f.translate(x, yy); f.rotate(r);
    const shp = (q) => { q.beginPath(); if (k === 0) q.arc(0, 0, 13, 0, 7); else if (k === 1) { q.moveTo(0, -16); q.lineTo(14, 10); q.lineTo(-14, 10); q.closePath(); } else { q.rect(-15, -4, 30, 8); q.rect(-4, -15, 8, 30); } };
    f.restore();
    f.save(); f.translate(x + 10, yy + 10); f.rotate(r); f.fillStyle = 'rgba(0,0,0,0.12)'; shp(f); f.fill(); f.restore();
    f.save(); f.translate(x, yy); f.rotate(r); f.fillStyle = col; shp(f); f.fill(); f.restore();
  }
  f.setTransform(1, 0, 0, 1, 0, 0);
  return { geo, MT, pt, p1 };
}

// ---------------- the transition: the long shadows open into the clay world ----------------
function transition(ctx, t, api, W0) {
  const k = inv(TX, T1, t);
  const [nc, ng] = layer('flNext'); ng.setTransform(1, 0, 0, 1, 0, 0); ng.clearRect(0, 0, W, H); api.renderScene(NX, ng, t);
  const [mc, mg] = layer('flMask'); mg.clearRect(0, 0, W, H); mg.fillStyle = '#000'; mg.strokeStyle = '#000';
  // silhouettes: tiles, disc, Moovi (they throw the shadows)
  const { pt, p1, MT, geo } = W0;
  setT(mg, pt); for (const R of Object.values(TILES)) { mg.beginPath(); mg.roundRect(R.x, R.y, R.w, R.h, 6); mg.fill(); }
  mg.beginPath(); mg.roundRect(90, 30, 1740, 78, 6); mg.fill();
  setT(mg, p1); mg.beginPath(); mg.arc(DISC.x, DISC.y, DISC.r, 0, 7); mg.fill();
  mg.setTransform(MT.s, 0, 0, MT.s, MT.ox, MT.oy); flatMooviShape(mg, geo); mg.setTransform(1, 0, 0, 1, 0, 0);
  const [sc, sg] = layer('flMask2'); sg.clearRect(0, 0, W, H);
  // shadow length grows: every silhouette is swept along 45 degrees (exact hulls)
  const L = 2400 * bez(0.55, 0, 0.25, 1)(inv(TX, T1 - 0.12, t));
  sg.fillStyle = '#000';
  if (L > 0.5) {
    setT(sg, pt); sg.beginPath(); for (const R of Object.values(TILES)) hullShadow(sg, PC.rect(R.x, R.y, R.w, R.h), L / pt.s); hullShadow(sg, PC.rect(90, 30, 1740, 78), L / pt.s); sg.fill();
    setT(sg, p1); sg.beginPath(); hullShadow(sg, PC.circle(DISC.x, DISC.y, DISC.r, 48), L / p1.s); sg.fill();
    sg.setTransform(MT.s, 0, 0, MT.s, MT.ox, MT.oy); sg.beginPath(); for (const pc of mooviPieces(geo)) hullShadow(sg, pc, L / MT.s); sg.fill(); sg.setTransform(1, 0, 0, 1, 0, 0);
  }
  sg.globalCompositeOperation = 'destination-out'; sg.drawImage(mc, 0, 0);
  // Moovi's own area is only ever taken by the front (never two Moovis): keep a soft-free hard hole round him
  sg.setTransform(MT.s, 0, 0, MT.s, MT.ox, MT.oy); sg.beginPath(); sg.ellipse(0, -30, 112, 120, 0, 0, 7); sg.fill(); sg.setTransform(1, 0, 0, 1, 0, 0);
  sg.globalCompositeOperation = 'source-over';
  // the 45-degree front sweeping up-left takes the rest (shapes included)
  const cF = lerp(3150, -260, bez(0.42, 0, 0.3, 1)(inv(TX + 0.12, T1 - 0.035, t)));
  sg.fillStyle = '#000'; sg.beginPath(); sg.moveTo(cF, 0); sg.lineTo(cF + 4000, 0); sg.lineTo(cF + 4000, H); sg.lineTo(cF - H, H); sg.closePath(); sg.fill();
  // the clay world seen through the shadow: in shade first, then lit
  const shade = 0.34 * (1 - smooth(inv(TX + 0.15, T1 - 0.05, t)));
  ng.globalCompositeOperation = 'source-atop'; ng.fillStyle = `rgba(20,40,70,${shade})`; ng.fillRect(0, 0, W, H); ng.globalCompositeOperation = 'destination-in'; ng.drawImage(sc, 0, 0); ng.globalCompositeOperation = 'source-over';
  ctx.drawImage(nc, 0, 0);
}

function render(ctx, t, api) {
  const c = cam(t);
  const [fc, f] = layer('flFrame');
  const W0 = world(f, t, c);
  ctx.drawImage(fc, 0, 0);
  if (api && t >= TX && t < T1) transition(ctx, t, api, W0);
}

export default { t0: T0, t1: T1, render };
