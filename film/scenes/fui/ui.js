// fui/ui.js: the film-interface kit (palette, type, chamfered frames) + the panels (static chrome baked, live parts per t).
import { W, H, clamp, lerp, inv, smooth, E, noise1, rand, rnd, fbm } from '../../core.js';

export const OR = [255, 154, 74], HOT = [255, 214, 168], TEAL = [79, 227, 214], DTEAL = [30, 92, 96], RED = [255, 80, 64], WHITE = [244, 251, 255];
export const c = (col, a = 1) => `rgba(${col[0]},${col[1]},${col[2]},${a})`;
export function font(g, w, px, fam = 'mono', ls = 0) {
  if (fam === 'mono') g.font = `${w} ${px}px "JetBrains Mono"`;
  else g.font = `${w} ${px}px "Archivo"`;
  g.fontStretch = fam === 'cond' ? 'extra-condensed' : 'normal';
  g.letterSpacing = ls + 'px';
}
export const pad = (n, k = 2) => String(Math.abs(n | 0)).padStart(k, '0');
export const S = (x) => Math.round(x) + 0.5; // pixel-snap a hairline
// a chamfered frame (cut corners) path
export function chamfer(g, x, y, w, h, k = 10, cuts = [1, 0, 1, 0]) {
  g.beginPath();
  g.moveTo(x + (cuts[0] ? k : 0), y); g.lineTo(x + w - (cuts[1] ? k : 0), y); if (cuts[1]) g.lineTo(x + w, y + k);
  g.lineTo(x + w, y + h - (cuts[2] ? k : 0)); if (cuts[2]) g.lineTo(x + w - k, y + h);
  g.lineTo(x + (cuts[3] ? k : 0), y + h); if (cuts[3]) g.lineTo(x, y + h - k);
  g.lineTo(x, y + (cuts[0] ? k : 0)); if (cuts[0]) g.lineTo(x + k, y);
  g.closePath();
}
// panel chrome: chamfer frame + a tab header + thick corner accents + tick ruler on the left edge
export function panel(g, x, y, w, h, title, code, col = TEAL) {
  x = Math.round(x) + 0.5; y = Math.round(y) + 0.5;
  const gr = g.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, 'rgba(20,60,66,0.30)'); gr.addColorStop(1, 'rgba(8,24,28,0.12)');
  chamfer(g, x, y, w, h, 12); g.fillStyle = gr; g.fill();
  g.strokeStyle = c(col, 0.42); g.lineWidth = 1; g.stroke();
  // header tab
  g.fillStyle = c(col, 0.13); g.fillRect(x + 12, y + 1, w - 24, 22);
  g.strokeStyle = c(col, 0.55); g.beginPath(); g.moveTo(x + 12, y + 23); g.lineTo(x + w - 12, y + 23); g.stroke();
  font(g, 700, 14, 'cond', 3); g.fillStyle = c(HOT, 0.92); g.fillText(title, x + 22, y + 17);
  font(g, 400, 10, 'mono', 1); g.fillStyle = c(col, 0.7); g.textAlign = 'right'; g.fillText(code, x + w - 22, y + 16); g.textAlign = 'left';
  // corner accents (thicker than the frame)
  g.strokeStyle = c(OR, 0.95); g.lineWidth = 3; g.lineCap = 'butt';
  g.beginPath(); g.moveTo(x, y + 30); g.lineTo(x, y + 12); g.lineTo(x + 12, y); g.lineTo(x + 34, y); g.stroke();
  g.beginPath(); g.moveTo(x + w, y + h - 30); g.lineTo(x + w, y + h - 12); g.lineTo(x + w - 12, y + h); g.lineTo(x + w - 34, y + h); g.stroke();
  g.lineWidth = 1;
  // left ruler ticks
  g.strokeStyle = c(col, 0.35);
  for (let i = 0; y + 34 + i * 8 < y + h - 14; i++) { const l = i % 5 === 0 ? 7 : 3; g.beginPath(); g.moveTo(x + 4, S(y + 34 + i * 8)); g.lineTo(x + 4 + l, S(y + 34 + i * 8)); g.stroke(); }
}
export function label(g, s, x, y, px = 12, col = TEAL, a = 0.75, w = 600, ls = 2) { font(g, w, px, 'cond', ls); g.fillStyle = c(col, a); g.fillText(s, x, y); }
export function mono(g, s, x, y, px = 11, col = TEAL, a = 0.8, w = 400, ls = 0.5) { font(g, w, px, 'mono', ls); g.fillStyle = c(col, a); g.fillText(s, x, y); }
// a drawn icon set: one 1.5 px stroke, 14 px grid, square caps
export function icon(g, k, x, y, col = TEAL, a = 0.9) {
  g.save(); g.translate(x, y); g.strokeStyle = c(col, a); g.lineWidth = 1.5; g.lineCap = 'square'; g.beginPath();
  if (k === 'eye') { g.moveTo(0, 7); g.quadraticCurveTo(7, 0, 14, 7); g.quadraticCurveTo(7, 14, 0, 7); g.moveTo(9, 7); g.arc(7, 7, 2, 0, 7); }
  if (k === 'lock') { g.rect(2, 6, 10, 8); g.moveTo(4, 6); g.lineTo(4, 3); g.lineTo(10, 3); g.lineTo(10, 6); }
  if (k === 'wave') { g.moveTo(0, 7); for (let i = 0; i <= 14; i++) g.lineTo(i, 7 - 5 * Math.sin(i * 0.9)); }
  if (k === 'tgt') { g.arc(7, 7, 5, 0, 7); g.moveTo(7, 0); g.lineTo(7, 4); g.moveTo(7, 10); g.lineTo(7, 14); g.moveTo(0, 7); g.lineTo(4, 7); g.moveTo(10, 7); g.lineTo(14, 7); }
  if (k === 'grid') { g.rect(1, 1, 12, 12); g.moveTo(5, 1); g.lineTo(5, 13); g.moveTo(9, 1); g.lineTo(9, 13); g.moveTo(1, 5); g.lineTo(13, 5); g.moveTo(1, 9); g.lineTo(13, 9); }
  if (k === 'bolt') { g.moveTo(8, 0); g.lineTo(3, 8); g.lineTo(8, 8); g.lineTo(6, 14); g.lineTo(11, 5); g.lineTo(6, 5); g.closePath(); }
  g.stroke(); g.restore();
}

// ---------------- layout (screen px at camera identity) ----------------
export const LP = { x: 54, w: 420 };            // left column
export const RP = { x: 1446, w: 420 };          // right column
export const L1 = { y: 92, h: 226 }, L2 = { y: 336, h: 180 }, L3 = { y: 534, h: 196 }, L4 = { y: 748, h: 94 };
export const R1 = { y: 92, h: 250 }, R2 = { y: 360, h: 250 }, R3 = { y: 628, h: 240 };
export const TABLE = [['GEL DENSITY', 0.97, 'g/cc', 0.004], ['CORE TEMP', 36.6, 'deg', 0.2], ['HALO RPM', 60.0, 'rpm', 0.0], ['OPTIC GAIN', 12.4, 'dB', 0.3],
  ['SPOKE PHASE', 45.0, 'deg', 0], ['JELLY MOD', 0.83, 'k', 0.01], ['MASS', 4.18, 'kg', 0.002], ['BOUNCE', 2.40, 'Hz', 0.01], ['SIGNAL', 98.2, '%', 0.4]];
export const CLIPS = [['IDLE', 43.0, 43.55], ['SCAN', 43.55, 44.35], ['TURN', 44.0, 45.0], ['WAVE', 45.05, 45.8], ['HAND OFF', 45.9, 46.5]];

// ---------------- static bakes ----------------
export function bakePanels() {
  const cv = new OffscreenCanvas(W, H), g = cv.getContext('2d');
  // left
  panel(g, LP.x, L1.y, LP.w, L1.h, 'SPECIMEN', 'ID 0x08 / BAY 04', TEAL);
  panel(g, LP.x, L2.y, LP.w, L2.h, 'RESONANCE', 'CH A+B / 48k', TEAL);
  panel(g, LP.x, L3.y, LP.w, L3.h, 'SPOKE LOAD', '8 x 3 / NOM', TEAL);
  panel(g, LP.x, L4.y, LP.w, L4.h, 'SEQUENCE', 'RUN 3 / 5', TEAL);
  // specimen block static
  const x = LP.x, y = L1.y;
  label(g, 'CLASS', x + 24, y + 48, 11, TEAL, 0.6); label(g, 'JELLY / ICE  TYPE 8', x + 24, y + 64, 14, HOT, 0.85, 600, 2);
  font(g, 800, 46, 'cond', 1); g.fillStyle = c(HOT, 0.95); g.fillText('MV-08', x + 24, y + 108);
  label(g, 'ORIGIN  NIMO SHELF', x + 196, y + 48, 11, TEAL, 0.6); label(g, 'KESTREL ARRAY', x + 196, y + 64, 14, TEAL, 0.85);
  // barcode
  for (let i = 0, bx = x + 196; i < 46; i++) { const w2 = rand(i, 5) < 0.3 ? 3 : 1; g.fillStyle = c(TEAL, 0.55); g.fillRect(bx, y + 80, w2, 26); bx += w2 + 2 + (rand(i, 6) < 0.3 ? 2 : 0); }
  mono(g, '0815 2203 4471', x + 196, y + 118, 10, TEAL, 0.55);
  g.strokeStyle = c(TEAL, 0.25); g.beginPath(); g.moveTo(x + 20, S(y + 138)); g.lineTo(x + LP.w - 20, S(y + 138)); g.stroke();
  ['GEL', 'HALO', 'OPTIC'].forEach((s, i) => { label(g, s, x + 56 + i * 132 - 10, y + 221, 12, TEAL, 0.75, 700, 3); });
  // oscilloscope grid
  const ox = LP.x + 20, oy = L2.y + 34, ow = LP.w - 40, oh = 120;
  g.strokeStyle = c(TEAL, 0.12);
  for (let i = 0; i <= 10; i++) { g.beginPath(); g.moveTo(S(ox + i * ow / 10), oy); g.lineTo(S(ox + i * ow / 10), oy + oh); g.stroke(); }
  for (let i = 0; i <= 6; i++) { g.beginPath(); g.moveTo(ox, S(oy + i * oh / 6)); g.lineTo(ox + ow, S(oy + i * oh / 6)); g.stroke(); }
  g.strokeStyle = c(TEAL, 0.35); g.beginPath(); g.moveTo(ox, S(oy + oh / 2)); g.lineTo(ox + ow, S(oy + oh / 2)); g.stroke();
  for (let i = 0; i <= 50; i++) { g.beginPath(); g.moveTo(S(ox + i * ow / 50), oy + oh / 2 - (i % 5 ? 2 : 4)); g.lineTo(S(ox + i * ow / 50), oy + oh / 2 + (i % 5 ? 2 : 4)); g.stroke(); }
  mono(g, 'A', ox + 4, oy + 12, 10, OR, 0.8); mono(g, 'B', ox + 4, oy + oh - 4, 10, TEAL, 0.8);
  // histogram axes
  const hx = LP.x + 40, hy = L3.y + 160, hw = LP.w - 64;
  g.strokeStyle = c(TEAL, 0.4); g.beginPath(); g.moveTo(hx, S(hy)); g.lineTo(hx + hw, S(hy)); g.stroke();
  for (let i = 0; i < 8; i++) mono(g, String(i + 1), hx + i * hw / 8 + hw / 16 - 3, hy + 16, 10, TEAL, 0.55);
  for (let i = 0; i <= 4; i++) { mono(g, String(i * 25), LP.x + 14, hy - i * 30 + 3, 9, TEAL, 0.45); g.strokeStyle = c(TEAL, 0.08); g.beginPath(); g.moveTo(hx, S(hy - i * 30)); g.lineTo(hx + hw, S(hy - i * 30)); g.stroke(); }
  // right
  panel(g, RP.x, R1.y, RP.w, R1.h, 'PROXIMITY', 'R 400 / 2 Hz', TEAL);
  panel(g, RP.x, R2.y, RP.w, R2.h, 'TELEMETRY', 'LIVE / 12 Hz', TEAL);
  panel(g, RP.x, R3.y, RP.w, R3.h, 'SURFACE MAP', 'KELO RIDGE', TEAL);
  // radar rings + labels
  const rx = RP.x + 130, ry = R1.y + 140;
  g.strokeStyle = c(TEAL, 0.3);
  for (let r = 25; r <= 100; r += 25) { g.beginPath(); g.arc(rx, ry, r, 0, 7); g.stroke(); }
  g.beginPath(); g.moveTo(rx - 108, S(ry)); g.lineTo(rx + 108, S(ry)); g.moveTo(S(rx), ry - 108); g.lineTo(S(rx), ry + 108); g.stroke();
  for (let i = 0; i < 72; i++) { const a = i / 72 * Math.PI * 2, l = i % 6 ? 4 : 9; g.beginPath(); g.moveTo(rx + Math.cos(a) * 100, ry + Math.sin(a) * 100); g.lineTo(rx + Math.cos(a) * (100 + l), ry + Math.sin(a) * (100 + l)); g.stroke(); }
  ['000', '090', '180', '270'].forEach((s, i) => { const a = -Math.PI / 2 + i * Math.PI / 2; mono(g, s, rx + Math.cos(a) * 122 - 10, ry + Math.sin(a) * 122 + 4, 9, TEAL, 0.6); });
  label(g, 'CONTACTS', RP.x + 268, R1.y + 52, 11, TEAL, 0.6); label(g, 'NEAREST', RP.x + 268, R1.y + 120, 11, TEAL, 0.6); label(g, 'BEARING', RP.x + 268, R1.y + 188, 11, TEAL, 0.6);
  // table header + rows
  const tx = RP.x + 22, ty = R2.y + 44;
  label(g, 'CHANNEL', tx, ty, 11, TEAL, 0.55); label(g, 'VALUE', tx + 200, ty, 11, TEAL, 0.55); label(g, 'DELTA', tx + 316, ty, 11, TEAL, 0.55);
  g.strokeStyle = c(TEAL, 0.3); g.beginPath(); g.moveTo(tx, S(ty + 7)); g.lineTo(RP.x + RP.w - 22, S(ty + 7)); g.stroke();
  TABLE.forEach(([n, , u], i) => { label(g, n, tx, ty + 27 + i * 21, 13, HOT, 0.78, 600, 1.5); mono(g, u, tx + 268, ty + 27 + i * 21, 10, TEAL, 0.5);
    g.strokeStyle = c(TEAL, 0.07); g.beginPath(); g.moveTo(tx, S(ty + 33 + i * 21)); g.lineTo(RP.x + RP.w - 22, S(ty + 33 + i * 21)); g.stroke(); });
  // sequence list
  ['SEQ 01  WARM', 'SEQ 02  SCAN', 'SEQ 03  TURN', 'SEQ 04  WAVE'].forEach((s, i) => { label(g, s, LP.x + 46, L4.y + 44 + i * 14, 11, HOT, 0.7, 600, 1.5); });
  return cv;
}

// header + bottom timeline chrome (screen-glass plane)
export function bakeBars() {
  const cv = new OffscreenCanvas(W, H), g = cv.getContext('2d');
  // top
  g.strokeStyle = c(TEAL, 0.5); g.lineWidth = 1;
  g.beginPath(); g.moveTo(54, S(70)); g.lineTo(600, S(70)); g.lineTo(616, S(54)); g.lineTo(1304, S(54)); g.lineTo(1320, S(70)); g.lineTo(1866, S(70)); g.stroke();
  font(g, 700, 15, 'cond', 4); g.fillStyle = c(HOT, 0.92); g.fillText('KESTREL ARRAY', 58, 50);
  label(g, '//  BAY 04  //  SPECIMEN VIEW', 212, 50, 13, TEAL, 0.7, 600, 3);
  icon(g, 'tgt', 560, 38, OR);
  // ruler
  for (let i = 0; i <= 160; i++) { const x = 640 + i * 4, l = i % 10 === 0 ? 10 : i % 5 === 0 ? 6 : 3; g.strokeStyle = c(TEAL, i % 10 === 0 ? 0.6 : 0.3); g.beginPath(); g.moveTo(S(x), 40 - l); g.lineTo(S(x), 40); g.stroke(); }
  for (let i = 0; i <= 16; i += 2) mono(g, pad(i * 10, 3), 640 + i * 40 - 9, 22, 9, TEAL, 0.5);
  label(g, 'T+', 1500, 50, 13, TEAL, 0.6, 600, 2);
  icon(g, 'lock', 1440, 38, TEAL); icon(g, 'bolt', 1470, 38, OR);
  // bottom timeline (x >= 600 keeps the caption corner calm)
  const bx = 600, by = 972, bw = 1266;
  g.strokeStyle = c(TEAL, 0.45); chamfer(g, bx + 0.5, by + 0.5, bw, 64, 10, [1, 1, 0, 0]); g.stroke();
  g.fillStyle = 'rgba(12,40,44,0.35)'; g.fill();
  for (let i = 0; i <= 126; i++) { const x = bx + 10 + i * 10, l = i % 10 === 0 ? 9 : 4; g.strokeStyle = c(TEAL, i % 10 ? 0.25 : 0.55); g.beginPath(); g.moveTo(S(x), by + 1); g.lineTo(S(x), by + 1 + l); g.stroke(); }
  label(g, 'TRK 1', bx + 14, by + 42, 11, TEAL, 0.55);
  return cv;
}
export const tlX = (t) => 660 + (t - 42.9) / (46.6 - 42.9) * 1190;

// back wall: dim structure, a perspective floor grid (holo table), faint big schematic arcs
export function bakeBack() {
  const cv = new OffscreenCanvas(W + 240, H + 160), g = cv.getContext('2d'), ox = 120, oy = 80;
  const bg = g.createRadialGradient(960 + ox, 520 + oy, 60, 960 + ox, 560 + oy, 1250);
  bg.addColorStop(0, '#0C2328'); bg.addColorStop(0.45, '#071519'); bg.addColorStop(1, '#020709');
  g.fillStyle = bg; g.fillRect(0, 0, cv.width, cv.height);
  // fine dot grid
  g.fillStyle = 'rgba(79,227,214,0.10)';
  for (let y = 10; y < cv.height; y += 24) for (let x = 10; x < cv.width; x += 24) g.fillRect(x, y, 1.5, 1.5);
  // vertical wall ribs (structure behind the projection)
  for (let i = 0; i < 14; i++) { const x = ox + 60 + i * 150; g.fillStyle = 'rgba(0,0,0,0.12)'; g.fillRect(x, 0, 40, cv.height); g.fillStyle = 'rgba(79,227,214,0.04)'; g.fillRect(x + 40, 0, 1, cv.height); }
  // giant faint arcs
  g.strokeStyle = 'rgba(79,227,214,0.07)'; g.lineWidth = 1;
  for (let r = 520; r < 1100; r += 46) { g.beginPath(); g.arc(960 + ox, 590 + oy, r, Math.PI * 1.05, Math.PI * 1.95); g.stroke(); }
  g.lineWidth = 14; g.strokeStyle = 'rgba(79,227,214,0.035)'; g.beginPath(); g.arc(960 + ox, 590 + oy, 600, Math.PI * 1.2, Math.PI * 1.45); g.stroke();
  // big faint condensed numerals on the wall
  font(g, 800, 220, 'cond', 10); g.fillStyle = 'rgba(79,227,214,0.035)'; g.fillText('MV', 250 + ox, 620 + oy); g.fillText('08', 1420 + ox, 620 + oy);
  return { cv, ox, oy };
}
export function bakeFloor() {
  const cv = new OffscreenCanvas(W, 420), g = cv.getContext('2d');
  const vx = 960, vy = -330, y0 = 0; // vanishing point above the canvas top (floor seen from above)
  for (let i = -30; i <= 30; i++) {
    const x1 = 960 + i * 90; const a = 0.16 * (1 - Math.abs(i) / 32);
    g.strokeStyle = `rgba(79,227,214,${a})`; g.beginPath(); g.moveTo(lerp(vx, x1, (y0 - vy) / (420 - vy)), y0); g.lineTo(x1, 420); g.stroke();
  }
  for (let j = 0; j < 16; j++) { const k = Math.pow(j / 15, 1.9), y = Math.round(lerp(4, 420, k)) + 0.5; g.strokeStyle = `rgba(79,227,214,${0.05 + 0.12 * k})`; g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
  const fade = g.createLinearGradient(0, 0, 0, 420); fade.addColorStop(0, 'rgba(0,0,0,1)'); fade.addColorStop(0.35, 'rgba(0,0,0,0)');
  g.globalCompositeOperation = 'destination-out'; g.fillStyle = fade; g.fillRect(0, 0, W, 420);
  const side = g.createLinearGradient(0, 0, W, 0); side.addColorStop(0, 'rgba(0,0,0,1)'); side.addColorStop(0.25, 'rgba(0,0,0,0)'); side.addColorStop(0.75, 'rgba(0,0,0,0)'); side.addColorStop(1, 'rgba(0,0,0,1)');
  g.fillStyle = side; g.fillRect(0, 0, W, 420);
  return cv;
}
// out-of-focus foreground glass shapes (baked blurred)
export function bakeFore() {
  const cv = new OffscreenCanvas(900, 600), g = cv.getContext('2d');
  g.filter = 'blur(14px)';
  g.strokeStyle = 'rgba(255,154,74,0.55)'; g.lineWidth = 16; g.beginPath(); g.arc(700, 640, 520, Math.PI * 1.12, Math.PI * 1.42); g.stroke();
  g.strokeStyle = 'rgba(79,227,214,0.35)'; g.lineWidth = 5; g.beginPath(); g.arc(700, 640, 470, Math.PI * 1.08, Math.PI * 1.5); g.stroke();
  g.fillStyle = 'rgba(255,214,168,0.35)'; for (let i = 0; i < 6; i++) g.fillRect(260 + i * 60, 200 - i * 12, 26, 8);
  const b = new OffscreenCanvas(400, 700), h = b.getContext('2d'); h.filter = 'blur(10px)';
  h.strokeStyle = 'rgba(79,227,214,0.5)'; h.lineWidth = 6; h.beginPath(); h.moveTo(300, 60); h.lineTo(120, 60); h.lineTo(80, 100); h.lineTo(80, 600); h.stroke();
  h.fillStyle = 'rgba(255,154,74,0.4)'; h.fillRect(110, 140, 40, 10); h.fillRect(110, 170, 70, 10);
  return { arc: cv, brk: b };
}

// ---------------- live panel parts ----------------
const q12 = (t) => Math.floor(t * 12) / 12;
export function livePanels(g, t, beat) {
  const tq = q12(t), x = LP.x;
  // specimen: status chip + 3 gauges
  const blink = Math.floor(t * 4) % 2 === 0;
  g.fillStyle = c(OR, blink ? 0.95 : 0.35); g.fillRect(x + 24, L1.y + 120, 8, 8);
  label(g, t < 45.9 ? 'TRACKING' : 'HAND OFF', x + 38, L1.y + 128, 12, OR, 0.95, 700, 3);
  mono(g, 'LOCK ' + pad(Math.floor(clamp(inv(43.4, 44.4, t)) * 100), 3) + '%', x + 330, L1.y + 128, 10, TEAL, 0.7);
  const vals = [0.97 + 0.01 * noise1(tq * 3, 2), 0.5 + 0.45 * ((Math.floor(t) % 8) / 8) + 0.03 * noise1(tq * 5, 3), 0.72 + 0.12 * noise1(tq * 2, 4)];
  vals.forEach((v, i) => {
    const gx = x + 56 + i * 132 + 16, gy = L1.y + 176, r = 26;
    g.strokeStyle = c(TEAL, 0.18); g.lineWidth = 6; g.beginPath(); g.arc(gx, gy, r, Math.PI * 0.75, Math.PI * 2.25); g.stroke();
    g.strokeStyle = c(i === 1 ? OR : TEAL, 0.95); g.beginPath(); g.arc(gx, gy, r, Math.PI * 0.75, Math.PI * (0.75 + 1.5 * clamp(v))); g.stroke();
    g.lineWidth = 1; g.strokeStyle = c(TEAL, 0.5);
    for (let k = 0; k <= 12; k++) { const a = Math.PI * (0.75 + 1.5 * k / 12); g.beginPath(); g.moveTo(gx + Math.cos(a) * (r + 6), gy + Math.sin(a) * (r + 6)); g.lineTo(gx + Math.cos(a) * (r + (k % 3 ? 9 : 12)), gy + Math.sin(a) * (r + (k % 3 ? 9 : 12))); g.stroke(); }
    g.textAlign = 'center'; mono(g, String(Math.round(v * 100)), gx, gy + 5, 15, HOT, 0.95, 600, 0); g.textAlign = 'left';
  });
  // oscilloscope traces (scrolling)
  const ox = LP.x + 20, oy = L2.y + 34, ow = LP.w - 40, oh = 120;
  for (const [col, f, a, ph, amp] of [[OR, 0.045, 1, 0, 34], [TEAL, 0.07, 0.8, 2, 22]]) {
    g.strokeStyle = c(col, 0.9 * a); g.lineWidth = 1.4; g.beginPath();
    for (let i = 0; i <= 190; i++) {
      const px = ox + i * ow / 190, s = i * 0.11 - t * 9 * f / 0.045;
      const y = oy + oh / 2 + amp * (Math.sin(s + ph) * 0.7 + 0.3 * noise1(s * 0.8, 7 + ph)) * (0.7 + 0.3 * Math.sin(t * 2.4));
      i ? g.lineTo(px, y) : g.moveTo(px, y);
    }
    g.stroke();
  }
  mono(g, (4.8 + 0.1 * noise1(tq, 9)).toFixed(2) + ' Hz', ox + ow - 64, oy + 12, 10, HOT, 0.85);
  mono(g, 'PK ' + (0.62 + 0.05 * noise1(tq * 2, 10)).toFixed(3), ox + ow - 64, oy + oh - 4, 10, TEAL, 0.7);
  label(g, 'AMPLITUDE / TIME', LP.x + 22, L2.y + 172, 10, TEAL, 0.45, 600, 2);
  // histogram (24 bars, 3 per spoke, the stepping spoke lit)
  const hx = LP.x + 40, hy = L3.y + 160, hw = LP.w - 64, spoke = Math.floor(t + 0.08) % 8;
  for (let i = 0; i < 24; i++) {
    const sp = Math.floor(i / 3), v = clamp(0.3 + 0.35 * (0.5 + 0.5 * noise1(tq * 1.7 + i * 0.6, 12)) + (sp === spoke ? 0.3 : 0));
    const bw = hw / 24 - 4, bx = hx + i * hw / 24 + 2, h = v * 120;
    g.fillStyle = c(sp === spoke ? OR : TEAL, sp === spoke ? 0.9 : 0.45); g.fillRect(bx, hy - h, bw, h);
    g.fillStyle = c(HOT, 0.9); g.fillRect(bx, hy - h - 3, bw, 1.5);
  }
  mono(g, 'PEAK SPK ' + (spoke + 1) + '  ' + (70 + 25 * (0.5 + 0.5 * noise1(tq, 13))).toFixed(1) + '%', LP.x + 230, L3.y + 46, 10, HOT, 0.85);
  // sequence states
  const seqT = [43.0, 43.55, 44.0, 45.05];
  seqT.forEach((s, i) => {
    const done = t > s + 0.5, act = t >= s && !done, yy = L4.y + 42 + i * 14;
    g.strokeStyle = c(act ? OR : TEAL, 0.9); g.lineWidth = 1.2; g.strokeRect(S(x + 24), S(yy - 8), 9, 9);
    if (done) { g.fillStyle = c(TEAL, 0.85); g.fillRect(x + 26.5, yy - 5.5, 5, 5); }
    if (act) { g.fillStyle = c(OR, blink ? 1 : 0.4); g.fillRect(x + 26.5, yy - 5.5, 6, 6); }
    mono(g, done ? 'DONE' : act ? 'RUN ' + pad(Math.floor((t - s) * 100), 2) : 'WAIT', x + 300, yy, 10, act ? OR : TEAL, act ? 1 : 0.55);
    // progress hairline
    g.fillStyle = c(TEAL, 0.15); g.fillRect(x + 180, yy - 4, 100, 2); g.fillStyle = c(act ? OR : TEAL, 0.9); g.fillRect(x + 180, yy - 4, 100 * clamp((t - s) / 0.5), 2);
  });
  // radar sweep + blips
  const rx = RP.x + 130, ry = R1.y + 140, a0 = t * 2 * Math.PI * 0.5;
  for (let k = 0; k < 24; k++) { const a = a0 - k * 0.045; g.strokeStyle = c(TEAL, 0.5 * (1 - k / 24)); g.lineWidth = 2; g.beginPath(); g.moveTo(rx, ry); g.lineTo(rx + Math.cos(a) * 100, ry + Math.sin(a) * 100); g.stroke(); }
  g.lineWidth = 1;
  for (let i = 0; i < 7; i++) {
    const ba = rand(i, 21) * Math.PI * 2 + noise1(t * 0.2, i) * 0.1, br = 20 + rand(i, 22) * 78, since = ((a0 - ba) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
    const al = Math.exp(-since * 0.9), bx = rx + Math.cos(ba) * br, by = ry + Math.sin(ba) * br;
    g.fillStyle = c(i === 2 ? OR : HOT, 0.25 + 0.75 * al); g.fillRect(bx - 2, by - 2, 4, 4);
    if (i === 2) { g.strokeStyle = c(OR, 0.8); g.strokeRect(S(bx - 7), S(by - 7), 14, 14); mono(g, 'K-2', bx + 10, by - 6, 9, OR, 0.9); }
  }
  mono(g, pad(7, 2), RP.x + 268, R1.y + 80, 22, HOT, 0.95, 600); mono(g, (212.4 + 3 * noise1(tq, 30)).toFixed(1) + ' m', RP.x + 268, R1.y + 148, 18, HOT, 0.95, 500);
  mono(g, pad(Math.round(((a0 * 180 / Math.PI) % 360)), 3) + '.' + pad(Math.floor(t * 60) % 10, 1), RP.x + 268, R1.y + 216, 18, OR, 0.95, 500);
  // table values + stepping highlight
  const tx = RP.x + 22, ty = R2.y + 44, hl = ((Math.floor((t - 43) / 0.5) % TABLE.length) + TABLE.length) % TABLE.length;
  g.fillStyle = c(OR, 0.16); g.fillRect(tx - 6, ty + 14 + hl * 21, RP.w - 32, 18); g.fillStyle = c(OR, 0.95); g.fillRect(tx - 6, ty + 14 + hl * 21, 3, 18);
  TABLE.forEach(([n, v, u, jit], i) => {
    let val = v + jit * 10 * noise1(tq * 2 + i, 40 + i);
    if (n === 'SPOKE PHASE') val = (Math.floor(t + 0.08) % 8) * 45;
    const s = val >= 100 ? val.toFixed(1) : val >= 10 ? val.toFixed(2) : val.toFixed(3);
    g.textAlign = 'right'; mono(g, s, tx + 258, ty + 27 + i * 21, 13, i === hl ? HOT : WHITE, i === hl ? 1 : 0.85, 500);
    const d = jit * 10 * (noise1(tq * 2 + i, 40 + i) - noise1(tq * 2 + i - 0.17, 40 + i));
    mono(g, (d >= 0 ? '+' : '-') + Math.abs(d).toFixed(3), tx + 376, ty + 27 + i * 21, 10, d >= 0 ? TEAL : OR, 0.8); g.textAlign = 'left';
  });
  // wireframe terrain (slowly turning)
  const cx = RP.x + RP.w / 2, cy = R3.y + 140, rot = t * 0.35;
  const P = (u, v) => { const h = fbm(u * 0.35 + 3, v * 0.35 + 7, 4, 3) * 46 + 10 * Math.exp(-((u - 1) ** 2 + v ** 2) * 0.4);
    const xr = u * Math.cos(rot) - v * Math.sin(rot), zr = u * Math.sin(rot) + v * Math.cos(rot); return [cx + xr * 30, cy + zr * 11 - h]; };
  g.lineWidth = 1;
  for (let j = -5; j <= 5; j++) { g.strokeStyle = c(TEAL, 0.25 + 0.04 * (5 - Math.abs(j))); g.beginPath(); for (let i = -6; i <= 6; i += 0.5) { const [px, py] = P(i, j); i === -6 ? g.moveTo(px, py) : g.lineTo(px, py); } g.stroke(); }
  for (let i = -6; i <= 6; i++) { g.strokeStyle = c(TEAL, 0.18); g.beginPath(); for (let j = -5; j <= 5; j += 0.5) { const [px, py] = P(i, j); j === -5 ? g.moveTo(px, py) : g.lineTo(px, py); } g.stroke(); }
  const [mx, my] = P(1, 0); g.strokeStyle = c(OR, 0.95); g.beginPath(); g.moveTo(mx, my); g.lineTo(mx, my - 40); g.stroke(); g.strokeRect(S(mx - 4), S(my - 4), 8, 8);
  mono(g, 'PEAK 1204 m', mx + 8, my - 32, 10, OR, 0.95);
  label(g, 'ELEV', RP.x + 22, R3.y + 222, 10, TEAL, 0.5); mono(g, (1204 + 2 * noise1(tq, 50)).toFixed(1), RP.x + 60, R3.y + 222, 10, HOT, 0.8);
  label(g, 'GRID 30 m', RP.x + 300, R3.y + 222, 10, TEAL, 0.5);
}
export function liveBars(g, t) {
  // header ruler marker + clock
  const mk = 640 + ((t * 80) % 640);
  g.fillStyle = c(OR, 0.95); g.beginPath(); g.moveTo(mk, 42); g.lineTo(mk - 5, 50); g.lineTo(mk + 5, 50); g.closePath(); g.fill();
  const fr = Math.floor(t * 30) % 30, s = Math.floor(t) % 60;
  mono(g, `00:${pad(Math.floor(t / 60) + 41)}:${pad(s)}:${pad(fr)}`, 1530, 50, 16, HOT, 0.95, 500, 1);
  mono(g, 'REC', 1720, 50, 12, RED, Math.floor(t * 2) % 2 ? 1 : 0.35, 700); g.fillStyle = c(RED, Math.floor(t * 2) % 2 ? 1 : 0.35); g.beginPath(); g.arc(1756, 46, 4, 0, 7); g.fill();
  mono(g, 'CH 04', 1790, 50, 12, TEAL, 0.8);
  // bottom: clips + keyframes + playhead
  const by = 972;
  for (const [n, a, b] of CLIPS) {
    const x0 = tlX(a), x1 = tlX(b), act = t >= a && t < b;
    g.fillStyle = c(act ? OR : TEAL, act ? 0.32 : 0.12); g.fillRect(x0, by + 22, x1 - x0 - 2, 22);
    g.fillStyle = c(act ? OR : TEAL, 0.9); g.fillRect(x0, by + 22, 2, 22);
    label(g, n, x0 + 8, by + 38, 12, act ? HOT : TEAL, act ? 1 : 0.65, 700, 2);
  }
  for (const k of [43.55, 44.0, 44.35, 45.0, 45.05, 45.8, 45.9]) { const x = tlX(k); g.save(); g.translate(x, by + 54); g.rotate(Math.PI / 4); g.fillStyle = c(t >= k ? OR : TEAL, t >= k ? 1 : 0.5); g.fillRect(-3.5, -3.5, 7, 7); g.restore(); }
  const px = tlX(t); g.fillStyle = c(HOT, 1); g.fillRect(Math.round(px), by + 4, 2, 58);
  g.beginPath(); g.moveTo(px + 1, by + 12); g.lineTo(px - 5, by + 2); g.lineTo(px + 7, by + 2); g.closePath(); g.fill();
  mono(g, (t - 42.9).toFixed(2) + 's', px + 8, by + 14, 10, HOT, 0.95);
}
