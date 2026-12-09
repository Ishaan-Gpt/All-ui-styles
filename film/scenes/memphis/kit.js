// memphis/kit.js: palette, drawing primitives and the baked static art for 19 memphis.
// Everything here is drawn once in setup() (static) or is a cheap pure-of-t primitive.
import { rng, rand, FONT } from '../../core.js';

export const C = {
  bone: '#FFF6E6', ink: '#16141A', pink: '#FF9EC4', mint: '#71D9C2', lemon: '#FFE158', sky: '#7CC7F2',
  coral: '#FF6A55', lilac: '#B7A2FF', grape: '#5B3FD9', cream: '#FFFBF2', grey: '#6E6A75', blush: '#FFD3E3',
};
export const SH = 'rgba(22,20,26,1)';

export function T(g, s, x, y, size, weight, color, o = {}) {
  g.font = `${o.italic ? 'italic ' : ''}${weight} ${size}px ${o.font || FONT.sans}`;
  g.letterSpacing = (o.ls || 0) + 'px'; g.textAlign = o.align || 'left'; g.textBaseline = o.base || 'alphabetic';
  g.fillStyle = color; g.fillText(s, x, y); g.letterSpacing = '0px'; g.textAlign = 'left';
}
// a sine squiggle from (x,y) along +x
export function squiggle(g, x, y, len, amp, waves, lw, color, phase = 0, cap = 'round') {
  g.beginPath(); const n = Math.max(12, Math.ceil(waves * 14));
  for (let i = 0; i <= n; i++) { const k = i / n, px = x + k * len, py = y + Math.sin(k * waves * Math.PI * 2 + phase) * amp; i ? g.lineTo(px, py) : g.moveTo(px, py); }
  g.lineWidth = lw; g.lineCap = cap; g.lineJoin = 'round'; g.strokeStyle = color; g.stroke();
}
export function zigzag(g, x, y, len, amp, n, lw, color) {
  g.beginPath(); for (let i = 0; i <= n; i++) { const px = x + len * i / n, py = y + (i % 2 ? -amp : amp); i ? g.lineTo(px, py) : g.moveTo(px, py); }
  g.lineWidth = lw; g.lineJoin = 'miter'; g.lineCap = 'butt'; g.strokeStyle = color; g.stroke();
}
export function tri(g, x, y, r, rot = 0) {
  g.beginPath(); for (let i = 0; i < 3; i++) { const a = rot - Math.PI / 2 + i * Math.PI * 2 / 3; i ? g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r) : g.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } g.closePath();
}
// slab: a Memphis laminate panel: hard offset shadow, black 4 px border, an edge band showing the laminate thickness
export function slab(g, x, y, w, h, r, fill, o = {}) {
  const sd = o.shadow ?? 12, bw = o.border ?? 4;
  if (sd) { g.fillStyle = o.shadowFill || SH; g.beginPath(); g.roundRect(x + sd, y + sd, w, h, r); g.fill(); }
  if (o.edge) { g.fillStyle = o.edge; g.beginPath(); g.roundRect(x + 5, y + 6, w, h, r); g.fill(); g.lineWidth = bw; g.strokeStyle = C.ink; g.stroke(); }
  g.fillStyle = fill; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill();
  if (bw) { g.lineWidth = bw; g.strokeStyle = C.ink; g.stroke(); }
}
// patterns (canvas tiles)
function tile(w, h, f) { const c = new OffscreenCanvas(w, h), g = c.getContext('2d'); f(g); return c; }
export function patterns() {
  return {
    grid: tile(36, 36, g => { g.fillStyle = '#fff'; g.fillRect(0, 0, 36, 36); g.fillStyle = C.ink; g.fillRect(0, 0, 36, 3); g.fillRect(0, 0, 3, 36); }),
    dots: tile(28, 28, g => { g.fillStyle = C.ink; g.beginPath(); g.arc(7, 7, 2.6, 0, 7); g.arc(21, 21, 2.6, 0, 7); g.fill(); }),
    wdots: tile(30, 30, g => { g.fillStyle = 'rgba(255,255,255,0.9)'; g.beginPath(); g.arc(8, 8, 3, 0, 7); g.arc(23, 23, 3, 0, 7); g.fill(); }),
    hatch: tile(12, 12, g => { g.strokeStyle = C.ink; g.lineWidth = 2.4; g.beginPath(); for (let k = -12; k <= 24; k += 12) { g.moveTo(k, 12); g.lineTo(k + 12, 0); } g.stroke(); }),
    stripes: tile(20, 20, g => { g.fillStyle = '#fff'; g.fillRect(0, 0, 20, 20); g.fillStyle = C.ink; g.beginPath(); g.moveTo(0, 0); g.lineTo(10, 0); g.lineTo(0, 10); g.closePath(); g.moveTo(20, 0); g.lineTo(20, 10); g.lineTo(10, 20); g.lineTo(0, 20); g.closePath(); g.fill(); }),
    checker: tile(28, 28, g => { g.fillStyle = '#fff'; g.fillRect(0, 0, 28, 28); g.fillStyle = C.ink; g.fillRect(0, 0, 14, 14); g.fillRect(14, 14, 14, 14); }),
  };
}
export const pat = (g, img, ox = 0, oy = 0) => { const p = g.createPattern(img, 'repeat'); p.setTransform(new DOMMatrix().translate(ox, oy)); return p; };

// "Bacterio" field: short black squiggles scattered like microbes
function bacterio(g, x, y, w, h, seed, color = C.ink, dens = 1) {
  const r = rng(seed), n = Math.round(w * h / 1700 * dens);
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
  for (let i = 0; i < n; i++) {
    const px = x + r() * w, py = y + r() * h, a = r() * Math.PI, l = 14 + r() * 22;
    g.save(); g.translate(px, py); g.rotate(a);
    if (r() < 0.78) squiggle(g, -l / 2, 0, l, 3.2, 1 + (r() * 2 | 0) * 0.5, 2.6, color, r() * 6);
    else { g.fillStyle = color; g.beginPath(); g.ellipse(0, 0, 3.5, 2.2, 0, 0, 7); g.fill(); }
    g.restore();
  }
  g.restore();
}

// ---------------- the wall + floor (plane pf 0.55), 2400 x 1500, world origin at (-240, -200) ----------------
export const WALL = { ox: -240, oy: -200, w: 2400, h: 1500, floorY: 792 };
export function bakeWall(P) {
  const c = new OffscreenCanvas(WALL.w, WALL.h), g = c.getContext('2d');
  g.translate(-WALL.ox, -WALL.oy);
  const fy = WALL.floorY;
  // fields
  g.fillStyle = C.lemon; g.fillRect(-240, -200, 900, fy + 200);
  bacterio(g, -240, -200, 900, fy + 200, 11);
  g.fillStyle = C.blush; g.fillRect(660, -200, 640, fy + 200);
  g.fillStyle = pat(g, P.dots); g.globalAlpha = 0.16; g.fillRect(660, -200, 640, fy + 200); g.globalAlpha = 1;
  g.fillStyle = pat(g, P.grid); g.fillRect(1300, -200, 900, 560);
  g.fillStyle = C.sky; g.fillRect(1300, 360, 900, fy - 360);
  g.fillStyle = pat(g, P.wdots); g.fillRect(1300, 360, 900, fy - 360);
  // seams (black rules between fields)
  g.fillStyle = C.ink; g.fillRect(656, -200, 6, fy + 200); g.fillRect(1298, -200, 6, fy + 200); g.fillRect(1300, 357, 900, 6);
  // the big mint arch behind Moovi, a coral rim, a grape stepped plinth line
  g.save(); g.beginPath(); g.arc(960, fy, 368, Math.PI, 0); g.closePath(); g.fillStyle = C.mint; g.fill();
  g.clip(); g.fillStyle = pat(g, P.wdots); g.globalAlpha = 0.55; g.fillRect(560, 300, 800, 500); g.globalAlpha = 1;
  // arch rays (a Memphis sunburst inside the arch)
  g.fillStyle = 'rgba(255,255,255,0.32)';
  for (let i = 0; i < 9; i++) { const a0 = Math.PI + i * Math.PI / 9, a1 = a0 + Math.PI / 18; g.beginPath(); g.moveTo(960, fy); g.arc(960, fy, 400, a0, a1); g.closePath(); g.fill(); }
  g.restore();
  g.lineWidth = 6; g.strokeStyle = C.ink; g.beginPath(); g.arc(960, fy, 368, Math.PI, 0); g.stroke();
  g.lineWidth = 14; g.strokeStyle = C.coral; g.beginPath(); g.arc(960, fy, 384, Math.PI, 0); g.stroke();
  g.lineWidth = 4; g.strokeStyle = C.ink; g.beginPath(); g.arc(960, fy, 393, Math.PI, 0); g.stroke();
  // a lemon "lamp" disc top-right of the arch with a black ring
  g.fillStyle = C.ink; g.beginPath(); g.arc(1196 + 9, 318 + 9, 74, 0, 7); g.fill();
  g.fillStyle = C.lemon; g.beginPath(); g.arc(1196, 318, 74, 0, 7); g.fill(); g.lineWidth = 4; g.stroke();
  g.save(); g.beginPath(); g.arc(1196, 318, 72, 0, 7); g.clip(); g.fillStyle = pat(g, P.stripes); g.globalAlpha = 0.9; g.fillRect(1196, 240, 90, 160); g.restore();
  // coral triangle + grape half-moon high on the pink field
  g.fillStyle = C.ink; tri(g, 742 + 8, 250 + 8, 60, 0.3); g.fill(); g.fillStyle = C.coral; tri(g, 742, 250, 60, 0.3); g.fill(); g.lineWidth = 4; g.stroke();
  g.fillStyle = C.grape; g.beginPath(); g.arc(1150, 600, 44, -Math.PI / 2, Math.PI / 2); g.closePath(); g.fill(); g.lineWidth = 4; g.stroke();
  // skirting: a checker band
  g.fillStyle = pat(g, P.checker); g.fillRect(-240, fy - 30, 2400, 30);
  g.fillStyle = C.ink; g.fillRect(-240, fy - 34, 2400, 5); g.fillRect(-240, fy - 2, 2400, 5);
  // floor: terrazzo in a soft perspective (chips flatten and grow toward camera)
  const r = rng(77), fg = g.createLinearGradient(0, fy, 0, 1300);
  fg.addColorStop(0, '#F2E9DE'); fg.addColorStop(1, '#E4D8EE'); g.fillStyle = fg; g.fillRect(-240, fy + 3, 2400, 1300 - fy);
  const cols = [C.pink, C.mint, C.lemon, C.sky, C.coral, C.ink, C.lilac, C.ink];
  for (let i = 0; i < 2600; i++) {
    const y = fy + 6 + Math.pow(r(), 1.25) * (1300 - fy), d = (y - fy) / 500, x = -240 + r() * 2400;
    const s = (2 + r() * 7) * (0.5 + d * 1.6), col = cols[(r() * cols.length) | 0];
    // keep the bottom-left caption corner calm: thin the chips there
    if (x < 720 && y > 850 && r() < 0.96) continue;
    g.fillStyle = col; g.beginPath();
    const n = 3 + (r() * 3 | 0), a0 = r() * 6;
    for (let k = 0; k < n; k++) { const a = a0 + k * Math.PI * 2 / n + r() * 0.6, rr = s * (0.6 + r() * 0.5); const px = x + Math.cos(a) * rr * 1.5, py = y + Math.sin(a) * rr * 0.55; k ? g.lineTo(px, py) : g.moveTo(px, py); }
    g.closePath(); g.fill();
  }
  // floor falloff toward the camera (calm corner)
  const lf = g.createLinearGradient(0, fy, 0, 1300); lf.addColorStop(0, 'rgba(70,40,90,0.10)'); lf.addColorStop(0.15, 'rgba(70,40,90,0)'); lf.addColorStop(1, 'rgba(70,40,90,0.18)');
  g.fillStyle = lf; g.fillRect(-240, fy, 2400, 1300 - fy);
  return c;
}

// ---------------- icons (one 3 px stroke, round caps, 24-unit grid) ----------------
export const icon = {
  search(g, x, y, s, col) { g.save(); g.translate(x, y); g.scale(s / 24, s / 24); g.strokeStyle = col; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.arc(10, 10, 6.5, 0, 7); g.moveTo(15, 15); g.lineTo(21, 21); g.stroke(); g.restore(); },
  heart(g, x, y, s, col, fill) { g.save(); g.translate(x, y); g.scale(s / 24, s / 24); g.beginPath(); g.moveTo(12, 20); g.bezierCurveTo(2, 13, 2, 5, 7.5, 5); g.bezierCurveTo(10, 5, 11.5, 7, 12, 8.5); g.bezierCurveTo(12.5, 7, 14, 5, 16.5, 5); g.bezierCurveTo(22, 5, 22, 13, 12, 20); g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } g.strokeStyle = col; g.lineWidth = 3; g.lineJoin = 'round'; g.stroke(); g.restore(); },
  bag(g, x, y, s, col) { g.save(); g.translate(x, y); g.scale(s / 24, s / 24); g.strokeStyle = col; g.lineWidth = 3; g.lineJoin = 'round'; g.lineCap = 'round'; g.beginPath(); g.moveTo(4, 8); g.lineTo(20, 8); g.lineTo(18.5, 21); g.lineTo(5.5, 21); g.closePath(); g.moveTo(8.5, 8); g.arc(12, 8, 3.5, Math.PI, 0); g.stroke(); g.restore(); },
  prev(g, x, y, s, col) { g.save(); g.translate(x, y); g.scale(s / 24, s / 24); g.fillStyle = col; g.fillRect(4, 5, 3.2, 14); g.beginPath(); g.moveTo(20, 5); g.lineTo(9, 12); g.lineTo(20, 19); g.closePath(); g.fill(); g.restore(); },
  next(g, x, y, s, col) { g.save(); g.translate(x + s, y); g.scale(-s / 24, s / 24); icon.prev(g, 0, 0, 24, col); g.restore(); },
  shuffle(g, x, y, s, col) { g.save(); g.translate(x, y); g.scale(s / 24, s / 24); g.strokeStyle = col; g.lineWidth = 3; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(3, 7); g.lineTo(8, 7); g.lineTo(15, 17); g.lineTo(20, 17); g.moveTo(3, 17); g.lineTo(8, 17); g.lineTo(15, 7); g.lineTo(20, 7); g.moveTo(17, 4); g.lineTo(20, 7); g.lineTo(17, 10); g.moveTo(17, 14); g.lineTo(20, 17); g.lineTo(17, 20); g.stroke(); g.restore(); },
  repeat(g, x, y, s, col) { g.save(); g.translate(x, y); g.scale(s / 24, s / 24); g.strokeStyle = col; g.lineWidth = 3; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(4, 12); g.lineTo(4, 9); g.quadraticCurveTo(4, 6, 7, 6); g.lineTo(20, 6); g.moveTo(17, 3); g.lineTo(20, 6); g.lineTo(17, 9); g.moveTo(20, 12); g.lineTo(20, 15); g.quadraticCurveTo(20, 18, 17, 18); g.lineTo(4, 18); g.moveTo(7, 15); g.lineTo(4, 18); g.lineTo(7, 21); g.stroke(); g.restore(); },
  star(g, x, y, s, col, fill) { g.save(); g.translate(x + s / 2, y + s / 2); g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = (i % 2 ? 0.42 : 1) * s / 2; i ? g.lineTo(Math.cos(a) * r, Math.sin(a) * r) : g.moveTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } g.lineWidth = 2.4; g.lineJoin = 'round'; g.strokeStyle = col; g.stroke(); g.restore(); },
  check(g, x, y, s, col) { g.save(); g.translate(x, y); g.scale(s / 24, s / 24); g.strokeStyle = col; g.lineWidth = 3.4; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(5, 12.5); g.lineTo(10, 17.5); g.lineTo(19, 7); g.stroke(); g.restore(); },
};

// ---------------- nav bar (1640 x 84) ----------------
export const NAV = { x: 140, y: 34, w: 1640, h: 84 };
export function bakeNav(P) {
  const c = new OffscreenCanvas(NAV.w + 24, NAV.h + 24), g = c.getContext('2d');
  slab(g, 4, 4, NAV.w - 8, NAV.h - 8, 38, C.cream, { shadow: 10 });
  // logo: chunky lowercase + a squiggle underline + a confetti triangle
  T(g, 'moovi', 46, 60, 46, 800, C.ink, { font: FONT.grot, ls: -1.5 });
  squiggle(g, 50, 72, 118, 3.2, 3, 4, C.coral, 0.5);
  g.fillStyle = C.lemon; tri(g, 186, 30, 11, 0.4); g.fill(); g.lineWidth = 3; g.strokeStyle = C.ink; g.stroke();
  // nav pills (Disco is drawn live: the active pill)
  const items = [['Shop', 330], ['Rooms', 440], ['Disco', 566], ['Sale', 690]];
  for (const [s, x] of items) if (s !== 'Disco') T(g, s, x, 55, 22, 700, C.ink, { font: FONT.sans });
  g.fillStyle = C.coral; g.beginPath(); g.arc(748, 36, 5, 0, 7); g.fill();
  // search pill
  g.fillStyle = '#fff'; g.beginPath(); g.roundRect(900, 18, 420, 44, 22); g.fill(); g.lineWidth = 3; g.strokeStyle = C.ink; g.stroke();
  icon.search(g, 916, 28, 24, C.ink); T(g, 'Search lamps, tapes, rugs', 952, 47, 18, 500, C.grey);
  g.fillStyle = C.lilac; g.beginPath(); g.roundRect(1262, 26, 46, 28, 8); g.fill(); g.lineWidth = 2.5; g.stroke(); T(g, '⌘K'.replace('⌘', '#'), 1272, 46, 15, 700, C.ink, { font: FONT.mono });
  // right: avatar (a Memphis face of shapes), heart, bag
  icon.heart(g, 1400, 26, 30, C.ink, null);
  icon.bag(g, 1470, 24, 32, C.ink);
  g.fillStyle = C.mint; g.beginPath(); g.arc(1575, 42, 22, 0, 7); g.fill(); g.lineWidth = 3; g.stroke();
  g.save(); g.beginPath(); g.arc(1575, 42, 20.5, 0, 7); g.clip(); g.fillStyle = C.pink; g.fillRect(1575, 20, 24, 44); g.fillStyle = C.ink; g.beginPath(); g.arc(1568, 40, 3, 0, 7); g.arc(1583, 40, 3, 0, 7); g.fill(); g.restore();
  return c;
}

// ---------------- product card (left), 470 x 580 ----------------
export const CARD = { w: 470, h: 580 };
export const CA = { x: 150, y: 196, rot: -0.038 };
export const CB = { x: 1300, y: 196, rot: 0.034 };
function lamp(g, x, y) {
  // a Memphis lamp: a striped cylinder base, a zigzag stem, a pink sphere, a lemon cone shade, a black disc
  g.lineWidth = 4; g.strokeStyle = C.ink;
  g.fillStyle = C.ink; g.fillRect(x - 70 + 8, y + 70 + 8, 140, 46);
  g.fillStyle = '#fff'; g.fillRect(x - 70, y + 70, 140, 46); g.strokeRect(x - 70, y + 70, 140, 46);
  g.save(); g.beginPath(); g.rect(x - 70, y + 70, 140, 46); g.clip(); g.fillStyle = C.ink; for (let i = -4; i < 12; i++) { g.beginPath(); g.moveTo(x - 70 + i * 18, y + 116); g.lineTo(x - 70 + i * 18 + 9, y + 116); g.lineTo(x - 70 + i * 18 + 9 + 46, y + 70); g.lineTo(x - 70 + i * 18 + 46, y + 70); g.closePath(); g.fill(); } g.restore();
  g.beginPath(); for (let i = 0; i <= 6; i++) { const py = y + 70 - i * 18, px = x + (i % 2 ? 16 : -16); i ? g.lineTo(px, py) : g.moveTo(x, py); } g.lineWidth = 6; g.strokeStyle = C.ink; g.stroke();
  g.fillStyle = C.pink; g.beginPath(); g.arc(x + 4, y - 52, 30, 0, 7); g.fill(); g.lineWidth = 4; g.stroke();
  g.fillStyle = 'rgba(255,255,255,0.8)'; g.beginPath(); g.ellipse(x - 6, y - 62, 9, 6, -0.6, 0, 7); g.fill();
  g.fillStyle = C.lemon; g.beginPath(); g.moveTo(x - 64, y - 60); g.lineTo(x + 70, y - 120); g.lineTo(x + 46, y - 40); g.closePath(); g.fill(); g.lineWidth = 4; g.strokeStyle = C.ink; g.stroke();
  g.fillStyle = C.ink; g.beginPath(); g.arc(x + 84, y - 132, 14, 0, 7); g.fill();
}
export function bakeCardA(P) {
  const c = new OffscreenCanvas(CARD.w + 30, CARD.h + 30), g = c.getContext('2d');
  slab(g, 4, 4, CARD.w - 8, CARD.h - 8, 30, C.cream, { shadow: 14 });
  // image well
  const ix = 28, iy = 28, iw = 406, ih = 262;
  g.save(); g.beginPath(); g.roundRect(ix, iy, iw, ih, 18); g.clip();
  g.fillStyle = C.mint; g.fillRect(ix, iy, iw, ih);
  g.fillStyle = pat(g, P.grid); g.fillRect(ix, iy + ih - 70, iw, 70);
  g.fillStyle = C.lilac; g.beginPath(); g.arc(ix + 70, iy + 60, 80, 0, 7); g.fill();
  bacterio(g, ix + 250, iy, 160, 120, 5, C.ink, 1.4);
  lamp(g, ix + 190, iy + 128);
  g.restore();
  g.lineWidth = 4; g.strokeStyle = C.ink; g.beginPath(); g.roundRect(ix, iy, iw, ih, 18); g.stroke();
  // copy
  T(g, 'Plaza Lamp', 30, 346, 42, 800, C.ink, { font: FONT.grot, ls: -1 });
  T(g, 'Tovel Studio  ·  No. 7  ·  laminate + glass', 32, 378, 17, 500, C.grey);
  for (let i = 0; i < 5; i++) icon.star(g, 30 + i * 26, 394, 20, C.ink, i < 4 ? C.lemon : null);
  T(g, '4.8  (212)', 168, 410, 16, 600, C.ink, { font: FONT.mono });
  T(g, '84.00', 30, 466, 46, 800, C.ink, { font: FONT.grot, ls: -1 });
  T(g, '120.00', 172, 462, 20, 500, C.grey); g.fillStyle = C.grey; g.fillRect(170, 455, 70, 2);
  g.fillStyle = C.coral; g.beginPath(); g.roundRect(256, 438, 66, 30, 15); g.fill(); g.lineWidth = 3; g.strokeStyle = C.ink; g.stroke();
  T(g, '-30%', 268, 459, 16, 800, C.ink, { font: FONT.sans });
  T(g, 'COLOUR', 342, 438, 12, 700, C.grey, { ls: 2 }); T(g, 'Blush', 342, 460, 17, 700, C.ink);
  // stepper
  g.fillStyle = '#fff'; g.beginPath(); g.roundRect(30, 498, 132, 50, 25); g.fill(); g.lineWidth = 3; g.strokeStyle = C.ink; g.stroke();
  g.fillStyle = C.ink; g.fillRect(48, 522, 16, 3.4); g.fillRect(128, 522, 16, 3.4); g.fillRect(134.3, 515.7, 3.4, 16);
  return c;
}
export function bakeCardB(P) {
  const c = new OffscreenCanvas(CARD.w + 30, CARD.h + 30), g = c.getContext('2d');
  slab(g, 4, 4, CARD.w - 8, CARD.h - 8, 30, C.cream, { shadow: 14 });
  T(g, 'NOW PLAYING', 30, 50, 14, 800, C.ink, { ls: 2.4 });
  g.fillStyle = C.lemon; g.beginPath(); g.roundRect(336, 28, 96, 30, 15); g.fill(); g.lineWidth = 3; g.strokeStyle = C.ink; g.stroke();
  T(g, 'Side A', 352, 49, 15, 800, C.ink);
  // album art
  const ix = 28, iy = 70, iw = 406, ih = 250;
  g.save(); g.beginPath(); g.roundRect(ix, iy, iw, ih, 18); g.clip();
  g.fillStyle = C.lilac; g.fillRect(ix, iy, iw, ih);
  g.fillStyle = pat(g, P.grid); g.fillRect(ix + 220, iy, 186, 130);
  g.fillStyle = C.coral; g.beginPath(); g.arc(ix + 300, iy + 150, 86, 0, 7); g.fill(); g.lineWidth = 4; g.strokeStyle = C.ink; g.stroke();
  g.fillStyle = C.lemon; tri(g, ix + 120, iy + 100, 60, -0.2); g.fill(); g.stroke();
  squiggle(g, ix + 20, iy + 40, 200, 10, 3, 7, C.ink, 0);
  g.fillStyle = pat(g, P.dots); g.fillRect(ix, iy + 150, 200, 100);
  T(g, 'KELO', ix + 150, iy + 222, 64, 400, C.ink, { font: FONT.display, ls: 2 });
  g.restore();
  g.lineWidth = 4; g.strokeStyle = C.ink; g.beginPath(); g.roundRect(ix, iy, iw, ih, 18); g.stroke();
  T(g, 'Kelo Disco', 30, 378, 40, 800, C.ink, { font: FONT.grot, ls: -1 });
  T(g, 'Brisk & Nimo  ·  1983 extended mix', 32, 408, 17, 500, C.grey);
  // controls (the play puck is a separate raised object)
  icon.shuffle(g, 140, 506, 28, C.ink); icon.prev(g, 200, 506, 28, C.ink); icon.next(g, 330, 506, 28, C.ink); icon.repeat(g, 392, 506, 28, C.ink);
  return c;
}

// ---------------- confetti + foreground sprites ----------------
export function shapeSprite(kind, size, col, blur = 0) {
  const pad = 20 + blur * 3, S = size + pad * 2, c = new OffscreenCanvas(S, S), g = c.getContext('2d');
  if (blur) g.filter = `blur(${blur}px)`;
  g.translate(S / 2, S / 2); const r = size / 2; g.lineWidth = Math.max(3, size / 22); g.strokeStyle = C.ink; g.lineJoin = 'round';
  const P = patterns();
  if (kind === 'tri') { g.fillStyle = col; tri(g, 0, 0, r); g.fill(); g.stroke(); }
  else if (kind === 'ring') { g.beginPath(); g.arc(0, 0, r * 0.9, 0, 7); g.arc(0, 0, r * 0.5, 0, 7, true); g.fillStyle = col; g.fill(); g.stroke(); }
  else if (kind === 'half') { g.beginPath(); g.arc(0, r * 0.3, r * 0.9, Math.PI, 0); g.closePath(); g.fillStyle = col; g.fill(); g.save(); g.clip(); g.fillStyle = pat(g, P.stripes); g.globalAlpha = 0.85; g.fillRect(-r, -r, r * 2, r * 2); g.restore(); g.stroke(); }
  else if (kind === 'squig') { squiggle(g, -r, 0, r * 2, r * 0.22, 2, Math.max(6, size / 9), col, 0); }
  else if (kind === 'zig') { zigzag(g, -r, 0, r * 2, r * 0.18, 6, Math.max(6, size / 10), col); }
  else if (kind === 'dot') { g.fillStyle = col; g.beginPath(); g.arc(0, 0, r * 0.7, 0, 7); g.fill(); g.stroke(); }
  else if (kind === 'cyl') { g.fillStyle = col; g.beginPath(); g.ellipse(0, -r * 0.5, r * 0.45, r * 0.16, 0, 0, 7); g.fill(); g.fillRect(-r * 0.45, -r * 0.5, r * 0.9, r); g.beginPath(); g.ellipse(0, r * 0.5, r * 0.45, r * 0.16, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(-r * 0.45, -r * 0.5); g.lineTo(-r * 0.45, r * 0.5); g.ellipse(0, r * 0.5, r * 0.45, r * 0.16, 0, Math.PI, 0, true); g.lineTo(r * 0.45, -r * 0.5); g.stroke(); g.beginPath(); g.ellipse(0, -r * 0.5, r * 0.45, r * 0.16, 0, 0, 7); g.fillStyle = '#fff'; g.fill(); g.stroke(); }
  else if (kind === 'grid') { g.fillStyle = pat(g, P.grid); g.fillRect(-r * 0.7, -r * 0.7, r * 1.4, r * 1.4); g.strokeRect(-r * 0.7, -r * 0.7, r * 1.4, r * 1.4); }
  return c;
}
// a soft round light spot (mirror-ball fleck)
export function spotSprite() {
  const c = new OffscreenCanvas(64, 64), g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,255,255,0.95)'); gr.addColorStop(0.35, 'rgba(255,255,255,0.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return c;
}
export { rand };
