// swissgrid/page.js: the printed swiss page, the pasteboard around it and the acetate grid overlay (baked once).
import { rng, FONT } from '../../core.js';

export const G = { M: 96, GUT: 24, CW: 122, STEP: 146, BL: 24, top: 120, bot: 888 };
export const colX = (i) => G.M + i * G.STEP;                 // left edge of column i (0..11)
export const colR = (i) => G.M + i * G.STEP + G.CW;          // right edge
export const K = { paper: '#F3F1EC', ink: '#111111', ink2: '#5B5955', ink3: '#9A968F', red: '#E3241B', block: '#101010', board: '#C9C6BF' };
export const SC = 1.25;                                       // page bake scale (crisp under the push)
export const ROWS = [['18:47', 'Velo', '4'], ['18:52', 'Teska', '7'], ['19:05', 'Lumen', '2'], ['19:11', 'Orsa', '9'], ['19:24', 'Kelo', '1'], ['19:30', 'Brin', '3'], ['19:42', 'Amsel', '5']];
export const INDEX = [['01', 'Grid', '12'], ['02', 'Module', '24'], ['03', 'Figure', '60'], ['04', 'Circle', '8'], ['05', 'Type', '9'], ['06', 'Index', '41']];
const oc = (w, h) => { const c = new OffscreenCanvas(Math.ceil(w), Math.ceil(h)); return [c, c.getContext('2d')]; };

export function T(g, s, x, y, size, weight = 400, col = K.ink, o = {}) {
  g.save(); g.font = `${weight} ${size}px ${o.font || FONT.sans}`; g.letterSpacing = (o.ls || 0) + 'px';
  g.textAlign = o.align || 'left'; g.fillStyle = col; g.fillText(s, x, y); g.restore();
}
// tabular figures: every digit on a fixed advance
export function TN(g, s, x, y, size, weight = 500, col = K.ink, o = {}) {
  g.save(); g.font = `${weight} ${size}px ${o.font || FONT.sans}`; g.fillStyle = col; g.textAlign = 'center';
  const adv = size * (o.adv || 0.6), w = [...s].reduce((a, ch) => a + (/[0-9]/.test(ch) ? adv : g.measureText(ch).width), 0);
  let xx = o.align === 'right' ? x - w : x;
  for (const ch of s) { const cw = /[0-9]/.test(ch) ? adv : g.measureText(ch).width; g.fillText(ch, xx + cw / 2, y); xx += cw; }
  g.restore(); return w;
}
function grain(g, w, h, seed, a) {
  const [c, cg] = oc(256, 256), r = rng(seed), im = cg.createImageData(256, 256);
  for (let i = 0; i < 256 * 256; i++) { const v = 255 - r() * 14; im.data[i * 4] = v; im.data[i * 4 + 1] = v; im.data[i * 4 + 2] = v - 2; im.data[i * 4 + 3] = 255; }
  cg.putImageData(im, 0, 0);
  g.save(); g.globalCompositeOperation = 'multiply'; g.globalAlpha = a; g.fillStyle = g.createPattern(c, 'repeat'); g.fillRect(0, 0, w, h); g.restore();
}
export function bakePage() {
  const [c, g] = oc(1920 * SC, 1080 * SC); g.scale(SC, SC);
  g.fillStyle = K.paper; g.fillRect(0, 0, 1920, 1080);
  // baseline grid (printed very faint)
  g.fillStyle = 'rgba(17,17,17,0.045)'; for (let y = G.BL; y < 1080; y += G.BL) g.fillRect(G.M, y - 0.5, 1728, 1);
  // header
  T(g, 'Moovi', colX(0), 52, 24, 800, K.ink, { ls: -0.6 });
  T(g, 'Raster', colX(1), 52, 24, 300, K.ink, { ls: -0.4 });
  ['Index', 'Module', 'Notes', 'Archive'].forEach((s, i) => T(g, s, colX(3 + i), 50, 16, i === 1 ? 700 : 500, i === 1 ? K.ink : K.ink2));
  g.fillStyle = K.red; g.fillRect(colX(4), 58, 62, 3);
  T(g, 'Ed.', colX(9), 50, 16, 500, K.ink2); TN(g, '04', colX(9) + 30, 50, 16, 700);
  g.fillStyle = K.ink; g.fillRect(G.M, 71, 1728, 2);
  // left: the numeral as structure + text + index
  T(g, '12', colX(0) - 14, 372, 340, 800, K.ink, { ls: -22 });
  g.fillStyle = K.red; g.fillRect(colX(0), 396, 24, 24);
  T(g, 'COLUMNS', colX(1), 414, 13, 700, K.ink, { ls: 2.2 });
  const body = ['A figure set on a strict', 'grid. Twelve columns, a', '24 pt baseline, one red.', 'Every edge lands on a', 'line; nothing is nudged.'];
  body.forEach((s, i) => T(g, s, colX(0), 462 + i * 24, 17, 400, i === 4 ? K.ink2 : K.ink));
  g.fillStyle = K.ink; g.fillRect(colX(0), 594, 414, 2);
  INDEX.forEach(([n, s, v], i) => {
    const y = 630 + i * 48;
    TN(g, n, colX(0), y, 15, 600, K.ink3); T(g, s, colX(1), y, 19, 500, K.ink); TN(g, v, colR(2), y, 15, 500, K.ink2, { align: 'right' });
    g.fillStyle = 'rgba(17,17,17,0.22)'; g.fillRect(colX(0), y + 16.5, 414, 1);
  });
  // centre: the black field and its printed construction
  g.fillStyle = K.block; g.fillRect(colX(3), G.top, colR(8) - colX(3), G.bot - G.top);
  T(g, 'Fig. 1', colX(3) + 24, G.top + 36, 13, 700, '#F3F1EC', { ls: 0.4 }); T(g, 'Moovi, modular', colX(3) + 72, G.top + 36, 13, 400, 'rgba(243,241,236,0.7)');
  TN(g, '60 × 56', colR(8) - 24, G.top + 36, 13, 500, 'rgba(243,241,236,0.7)', { align: 'right' });
  g.strokeStyle = 'rgba(243,241,236,0.14)'; g.lineWidth = 1;
  for (let i = 4; i <= 8; i++) { g.beginPath(); g.moveTo(colX(i) - 11.5, G.top); g.lineTo(colX(i) - 11.5, G.bot); g.stroke(); }
  for (let y = G.top + 96; y < G.bot; y += 96) { g.beginPath(); g.moveTo(colX(3), y + 0.5); g.lineTo(colR(8), y + 0.5); g.stroke(); }
  // axis cross through his centre
  g.strokeStyle = 'rgba(227,36,27,0.55)'; g.beginPath(); g.moveTo(960.5, G.top + 60); g.lineTo(960.5, G.bot - 40); g.moveTo(colX(3) + 40, 590.5); g.lineTo(colR(8) - 40, 590.5); g.stroke();
  T(g, 'A', colX(3) + 24, 596, 12, 700, 'rgba(243,241,236,0.6)'); T(g, 'B', colR(8) - 24, 596, 12, 700, 'rgba(243,241,236,0.6)', { align: 'right' });
  TN(g, 'M 1:3.4', colR(8) - 24, G.bot - 24, 12, 500, 'rgba(243,241,236,0.55)', { align: 'right' });
  T(g, 'Quadrants, bars, discs, one circle.', colX(3) + 24, G.bot - 24, 12, 400, 'rgba(243,241,236,0.55)');
  // right: the timetable
  T(g, 'MIN', colX(9), 300, 13, 700, K.ink, { ls: 2.2 });
  T(g, 'to Velo, platform 4', colX(9), 324, 15, 400, K.ink2);
  g.fillStyle = K.ink; g.fillRect(colX(9), 360, 414, 2);
  T(g, 'Time', colX(9), 388, 12, 700, K.ink3, { ls: 1.2 }); T(g, 'To', colX(10), 388, 12, 700, K.ink3, { ls: 1.2 }); T(g, 'Pl.', colR(11), 388, 12, 700, K.ink3, { ls: 1.2, align: 'right' });
  ROWS.forEach(([tm, to, pl], i) => {
    const y = 436 + i * 48;
    TN(g, tm, colX(9), y, 22, i === 0 ? 700 : 500, i === 0 ? K.red : K.ink);
    T(g, to, colX(10), y, 22, i === 0 ? 700 : 400, i === 0 ? K.red : K.ink);
    TN(g, pl, colR(11), y, 22, 500, i === 0 ? K.red : K.ink, { align: 'right' });
    g.fillStyle = 'rgba(17,17,17,0.2)'; g.fillRect(colX(9), y + 16.5, 414, 1);
  });
  T(g, 'Updated every 30 s', colX(9), 806, 13, 400, K.ink3);
  // bottom: the column ruler (starts at col 4: the caption corner stays calm)
  g.fillStyle = K.ink;
  for (let x = colX(3); x <= colR(11); x += 6) { const big = (x - colX(3)) % 146 === 0, mid = (x - colX(3)) % 30 === 0; g.fillRect(Math.round(x), 1000, 1, big ? 26 : mid ? 14 : 7); }
  for (let i = 3; i < 12; i++) TN(g, String(i + 1).padStart(2, '0'), colX(i) + 4, 1046, 12, 600, K.ink);
  g.fillRect(colX(3), 999, colR(11) - colX(3), 1);
  T(g, '12 col · 122 / 24 · baseline 24', colX(9), 966, 13, 400, K.ink3);
  grain(g, 1920, 1080, 21, 0.5);
  return c;
}
// pasteboard: neutral grey board, crop marks and a tone strip outside the page
export function bakeBoard() {
  const [c, g] = oc(1400, 900); g.scale(0.5, 0.5); g.translate(400, 360);   // world -400..2400, -360..1440
  // a self-healing cutting mat under the sheet: deep green-grey, 1 cm grid, 5 cm rules, edge numbers, knife scores
  g.fillStyle = '#34423C'; g.fillRect(-400, -360, 2800, 1800);
  grain(g, 2800, 1800, 4, 0.0);
  for (let x = -400; x <= 2400; x += 40) { g.fillStyle = (x % 200 === 0) ? 'rgba(220,235,225,0.32)' : 'rgba(220,235,225,0.14)'; g.fillRect(x, -360, x % 200 === 0 ? 2 : 1.2, 1800); }
  for (let y = -360; y <= 1440; y += 40) { g.fillStyle = (y % 200 === 0) ? 'rgba(220,235,225,0.32)' : 'rgba(220,235,225,0.14)'; g.fillRect(-400, y, 2800, y % 200 === 0 ? 2 : 1.2); }
  for (let x = -400; x <= 2400; x += 200) T(g, String((x + 400) / 40), x + 6, -330, 22, 600, 'rgba(220,235,225,0.5)');
  for (let y = -200; y <= 1400; y += 200) T(g, String((y + 360) / 40), 2330, y - 6, 22, 600, 'rgba(220,235,225,0.5)');
  { const r = rng(9); g.strokeStyle = 'rgba(10,16,14,0.35)'; g.lineWidth = 2; for (let i = 0; i < 40; i++) { const x = r() * 2800 - 400, y = r() * 1800 - 360, a = r() * Math.PI, l = 60 + r() * 260; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); } }
  g.strokeStyle = '#E8EEE9'; g.lineWidth = 1.5;
  for (const [x, y, sx, sy] of [[0, 0, -1, -1], [1920, 0, 1, -1], [1920, 1080, 1, 1], [0, 1080, -1, 1]]) {
    g.beginPath(); g.moveTo(x + sx * 20, y); g.lineTo(x + sx * 70, y); g.moveTo(x, y + sy * 20); g.lineTo(x, y + sy * 70); g.stroke();
    g.beginPath(); g.arc(x + sx * 46, y + sy * 46, 12, 0, Math.PI * 2); g.moveTo(x + sx * 46 - 18, y + sy * 46); g.lineTo(x + sx * 46 + 18, y + sy * 46); g.moveTo(x + sx * 46, y + sy * 46 - 18); g.lineTo(x + sx * 46, y + sy * 46 + 18); g.stroke();
  }
  ['#111', '#444', '#888', '#BBB', '#E3241B', '#F3F1EC'].forEach((col, i) => { g.fillStyle = col; g.fillRect(1960 + 4, 360 + i * 60, 44, 56); });
  T(g, 'MOOVI RASTER 04 · 1/1', 1968, 760, 13, 600, '#DDE6E0', { ls: 1 });
  g.save(); g.translate(1990, 320); g.rotate(-Math.PI / 2); T(g, 'SHEET A', 0, 0, 13, 700, '#DDE6E0', { ls: 2 }); g.restore();
  return c;
}
// acetate overlay: column fills + column edge hairlines + registration crosses, transparent film
export function bakeAcetate() {
  const [c, g] = oc(2000, 1160); g.translate(40, 40);                    // world -40..1960, -40..1120
    g.fillStyle = 'rgba(227,36,27,0.32)';
  for (let i = 0; i < 12; i++) { g.fillRect(colX(i), -40, 1, 1160); g.fillRect(colR(i) - 1, -40, 1, 1160); }
  for (let i = 0; i < 12; i++) T(g, String(i + 1), colX(i) + 4, 18, 11, 600, 'rgba(227,36,27,0.85)', { font: FONT.mono });
  g.strokeStyle = 'rgba(227,36,27,0.7)'; g.lineWidth = 1;
  for (const [x, y] of [[48, 96], [1872, 96], [1872, 1040]]) { g.beginPath(); g.arc(x, y, 9, 0, Math.PI * 2); g.moveTo(x - 15, y); g.lineTo(x + 15, y); g.moveTo(x, y - 15); g.lineTo(x, y + 15); g.stroke(); }
  // film edge
  g.strokeStyle = 'rgba(255,255,255,0.7)'; g.lineWidth = 2; g.strokeRect(-39, -39, 1998, 1158);
  g.strokeStyle = 'rgba(0,0,0,0.12)'; g.lineWidth = 1; g.strokeRect(-37, -37, 1994, 1154);
  return c;
}

// the sheet's soft contact + cast shadow on the mat (baked blurred, quarter res)
export function bakeSheetShadow() {
  const [c, g] = oc(560, 380); g.scale(0.25, 0.25); g.translate(160, 160);
  g.filter = 'blur(7px)'; g.fillStyle = 'rgba(0,0,0,0.55)'; g.fillRect(14, 26, 1920, 1080);
  g.filter = 'blur(2px)'; g.fillStyle = 'rgba(0,0,0,0.5)'; g.fillRect(2, 4, 1920, 1080);
  return c;
}
