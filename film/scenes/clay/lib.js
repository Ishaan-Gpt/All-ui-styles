// clay/lib.js: the claymorphism kit. One shading stack for every object (cards, pills, icons, blobs):
// coloured soft outer shadow + tight contact shadow + inset white top-left + inset tinted bottom-right + gloss bloom
// + matte clay grain. One key light, top-left. All static pieces are baked once into sprites.
import { rng, hex, clamp, FONT } from '../../core.js';

export const INK = '#2E2A4F';
export const PAL = {
  mint: ['#BDEBD7', '#6FB89C'], butter: ['#FFE9A6', '#D9B252'], peach: ['#FFD2BE', '#E08F70'],
  lav: ['#D8CBFA', '#9A85DE'], sky: ['#C8E3FA', '#7FAEDB'], coral: ['#FF8E78', '#D5543F'],
  milk: ['#FBF8FF', '#B9AED6'], rose: ['#FFC7DA', '#DB7FA0'], ice: ['#DCEEFB', '#8DB5DC'],
};
const toRGB = (c) => (typeof c === 'string' ? hex(c) : c);
export const rgba = (c, a) => { const v = toRGB(c); return `rgba(${v[0] | 0},${v[1] | 0},${v[2] | 0},${a})`; };
export const mixHex = (a, b, k) => { const A = toRGB(a), B = toRGB(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * k)).join(',')})`; };

let _noise = null;
export function clayNoise() {
  if (_noise) return _noise;
  const N = 256, c = new OffscreenCanvas(N, N), g = c.getContext('2d'), im = g.createImageData(N, N), r = rng(77);
  // soft blotchy matte noise: two octaves of value noise + fine grain (reads as hand-pressed clay at 100%)
  const v = new Float32Array(N * N);
  const oct = (cell, amp) => { const G = N / cell, grid = []; for (let i = 0; i < (G + 1) * (G + 1); i++) grid.push(r());
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const gx = x / cell, gy = y / cell, xi = Math.floor(gx), yi = Math.floor(gy), fx = gx - xi, fy = gy - yi;
      const at = (a, b) => grid[((b % G) * (G + 1)) + (a % G)]; const sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
      v[y * N + x] += amp * ((at(xi, yi) * (1 - sx) + at(xi + 1, yi) * sx) * (1 - sy) + (at(xi, yi + 1) * (1 - sx) + at(xi + 1, yi + 1) * sx) * sy); } };
  oct(64, 0.55); oct(16, 0.3);
  for (let i = 0; i < N * N; i++) { const k = clamp(v[i] * 1.0 + r() * 0.04) * 255; im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = k; im.data[i * 4 + 3] = 255; }
  g.putImageData(im, 0, 0); _noise = c; return c;
}

// the full claymorphism shading stack on a Path2D (drawn in g's current transform). bb = [x, y, w, h] of the path.
// o: { col, dark, s (shadow scale), out (outer shadows), gloss, grain, inset (pressed 0..1) }
export function clay(g, path, bb, o) {
  const [x, y, w, h] = bb, s = o.s ?? 1, col = o.col, dark = o.dark, press = o.inset || 0;
  if (o.out !== false) {
    g.save(); g.fillStyle = col;
    g.shadowColor = rgba(dark, 0.5 * (1 - press * 0.6)); g.shadowBlur = 44 * s * (1 - press * 0.5); g.shadowOffsetX = 14 * s * (1 - press * 0.7); g.shadowOffsetY = 22 * s * (1 - press * 0.7);
    g.fill(path);
    g.shadowColor = rgba(dark, 0.32); g.shadowBlur = 9 * s; g.shadowOffsetX = 3 * s; g.shadowOffsetY = 5 * s; g.fill(path);
    g.restore();
  }
  const gr = g.createLinearGradient(x, y, x + w * 0.6, y + h);
  gr.addColorStop(0, mixHex(col, '#ffffff', 0.32 - press * 0.25)); gr.addColorStop(0.45, col); gr.addColorStop(1, mixHex(col, dark, 0.22 + press * 0.1));
  g.fillStyle = gr; g.fill(path);
  g.save(); g.clip(path);
  const inv = new Path2D(); inv.rect(x - 400, y - 400, w + 800, h + 800); inv.addPath(path);
  const ins = (c, a, blur, dx, dy) => { g.shadowColor = rgba(c, a); g.shadowBlur = blur; g.shadowOffsetX = dx; g.shadowOffsetY = dy; g.fillStyle = '#000'; g.fill(inv, 'evenodd'); };
  const m = Math.min(w, h), k = clamp(m / 160, 0.25, 1.2) * s;
  ins(dark, 0.42 + press * 0.25, 26 * k, -11 * k * (1 - press * 2), -14 * k * (1 - press * 2));   // bottom-right inner shade (flips to top-left when pressed)
  ins('#ffffff', 0.95 * (1 - press * 0.6), 20 * k, 9 * k, 12 * k);                                  // top-left inner light
  g.shadowColor = 'transparent';
  if (o.gloss !== false) { // the inflated bloom: a soft white lobe near the top-left
    const gx = x + w * 0.26, gy = y + h * 0.22, rg = g.createRadialGradient(gx, gy, 0, gx, gy, Math.max(w, h) * 0.42);
    rg.addColorStop(0, `rgba(255,255,255,${0.42 * (1 - press)})`); rg.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = rg; g.fillRect(x, y, w, h);
  }
  if (o.grain !== false) {
    const p = g.createPattern(clayNoise(), 'repeat'); g.globalCompositeOperation = 'overlay'; g.globalAlpha = 0.08; g.fillStyle = p; g.fillRect(x, y, w, h);
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  }
  g.restore();
}
export function pill(x, y, w, h, r = Math.min(w, h) / 2) { const p = new Path2D(); p.roundRect(x, y, w, h, r); return p; }
export function clayRect(g, x, y, w, h, r, C, o = {}) { const p = pill(x, y, w, h, r); clay(g, p, [x, y, w, h], { col: C[0], dark: C[1], ...o }); return p; }
export function clayBall(g, x, y, r, C, o = {}) {
  const p = new Path2D(); p.arc(x, y, r, 0, Math.PI * 2);
  clay(g, p, [x - r, y - r, 2 * r, 2 * r], { col: C[0], dark: C[1], ...o });
  if (o.dot !== false) { g.fillStyle = 'rgba(255,255,255,0.85)'; g.beginPath(); g.ellipse(x - r * 0.38, y - r * 0.42, r * 0.16, r * 0.1, -0.6, 0, Math.PI * 2); g.fill(); }
  return p;
}

// ---------- clay icons: one grid (unit 100), one language (puffed shapes, shading stack, one glossy dot) ----------
const ICON = {
  flame(p) { p.moveTo(50, 6); p.bezierCurveTo(64, 26, 88, 40, 86, 64); p.bezierCurveTo(84, 86, 68, 96, 50, 96); p.bezierCurveTo(30, 96, 14, 84, 14, 62);
    p.bezierCurveTo(14, 46, 26, 36, 30, 24); p.bezierCurveTo(38, 34, 40, 40, 42, 46); p.bezierCurveTo(46, 32, 46, 18, 50, 6); p.closePath(); },
  bell(p) { p.moveTo(50, 8); p.bezierCurveTo(74, 8, 80, 30, 80, 50); p.lineTo(80, 64); p.quadraticCurveTo(80, 72, 90, 78); p.lineTo(90, 82); p.lineTo(10, 82); p.lineTo(10, 78);
    p.quadraticCurveTo(20, 72, 20, 64); p.lineTo(20, 50); p.bezierCurveTo(20, 30, 26, 8, 50, 8); p.closePath(); p.moveTo(62, 88); p.arc(50, 88, 12, 0, Math.PI * 2); },
  heart(p) { p.moveTo(50, 90); p.bezierCurveTo(14, 66, 4, 46, 10, 30); p.bezierCurveTo(16, 12, 42, 8, 50, 28); p.bezierCurveTo(58, 8, 84, 12, 90, 30); p.bezierCurveTo(96, 46, 86, 66, 50, 90); p.closePath(); },
  note(p) { p.ellipse(32, 76, 20, 15, -0.4, 0, Math.PI * 2); p.moveTo(42, 76); p.roundRect(40, 14, 13, 64, 6); p.roundRect(40, 10, 46, 20, [6, 10, 10, 6]); },
  play(p) { p.moveTo(30, 16); p.quadraticCurveTo(26, 14, 26, 22); p.lineTo(26, 78); p.quadraticCurveTo(26, 86, 32, 84); p.lineTo(82, 56); p.quadraticCurveTo(88, 50, 82, 44); p.closePath(); },
  home(p) { p.moveTo(50, 8); p.lineTo(92, 44); p.quadraticCurveTo(94, 50, 86, 50); p.lineTo(84, 50); p.lineTo(84, 86); p.quadraticCurveTo(84, 92, 78, 92); p.lineTo(22, 92);
    p.quadraticCurveTo(16, 92, 16, 86); p.lineTo(16, 50); p.lineTo(14, 50); p.quadraticCurveTo(6, 50, 8, 44); p.closePath(); },
  chart(p) { p.roundRect(10, 50, 22, 42, 9); p.roundRect(39, 24, 22, 68, 9); p.roundRect(68, 38, 22, 54, 9); },
  chat(p) { p.moveTo(20, 12); p.lineTo(80, 12); p.quadraticCurveTo(94, 12, 94, 28); p.lineTo(94, 58); p.quadraticCurveTo(94, 72, 80, 72); p.lineTo(44, 72); p.lineTo(24, 90);
    p.lineTo(28, 72); p.lineTo(20, 72); p.quadraticCurveTo(6, 72, 6, 58); p.lineTo(6, 28); p.quadraticCurveTo(6, 12, 20, 12); p.closePath(); },
  gear(p) { for (let i = 0; i <= 64; i++) { const a = i / 64 * Math.PI * 2, r = 40 + 8 * clamp(Math.cos(a * 8) * 2.2, -1, 1); const X = 50 + Math.cos(a) * r, Y = 50 + Math.sin(a) * r; i ? p.lineTo(X, Y) : p.moveTo(X, Y); } p.closePath(); },
  star(p) { for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 22 : 46; const X = 50 + Math.cos(a) * r, Y = 54 + Math.sin(a) * r; i ? p.lineTo(X, Y) : p.moveTo(X, Y); } p.closePath(); },
  arrow(p) { p.moveTo(14, 42); p.lineTo(56, 42); p.lineTo(56, 22); p.quadraticCurveTo(56, 14, 64, 20); p.lineTo(90, 44); p.quadraticCurveTo(96, 50, 90, 56); p.lineTo(64, 80);
    p.quadraticCurveTo(56, 86, 56, 78); p.lineTo(56, 58); p.lineTo(14, 58); p.quadraticCurveTo(6, 58, 6, 50); p.quadraticCurveTo(6, 42, 14, 42); p.closePath(); },
  next(p) { p.moveTo(16, 18); p.lineTo(60, 46); p.quadraticCurveTo(66, 50, 60, 54); p.lineTo(16, 82); p.quadraticCurveTo(10, 86, 10, 78); p.lineTo(10, 22); p.quadraticCurveTo(10, 14, 16, 18); p.closePath(); p.roundRect(70, 16, 18, 68, 8); },
  spark(p) { p.moveTo(50, 4); p.quadraticCurveTo(56, 44, 96, 50); p.quadraticCurveTo(56, 56, 50, 96); p.quadraticCurveTo(44, 56, 4, 50); p.quadraticCurveTo(44, 44, 50, 4); p.closePath(); },
};
// rounded-join outline gives every icon the same puffed edge: stroke-union by drawing the path thickened
export function clayIcon(g, name, x, y, size, C, o = {}) {
  const p = new Path2D(); ICON[name](p);
  g.save(); g.translate(x, y); g.scale(size / 100, size / 100);
  const fat = new Path2D(); fat.addPath(p);
  const k = 100 / size;
  // puff: draw a thick round-joined stroke in the base colour under the fill, so corners read inflated
  g.save(); g.lineJoin = 'round'; g.lineWidth = 7; g.strokeStyle = C[0];
  g.shadowColor = rgba(C[1], 0.55); g.shadowBlur = 16 / k * k * 1.0; g.shadowOffsetX = 5; g.shadowOffsetY = 8; g.stroke(p); g.fill(p); g.restore();
  g.save(); g.lineJoin = 'round'; g.lineWidth = 7; g.strokeStyle = mixHex(C[0], C[1], 0.12); g.stroke(p); g.restore();
  clay(g, p, [0, 0, 100, 100], { col: C[0], dark: C[1], out: false, s: 0.55, grain: o.grain });
  if (o.dot !== false) { g.fillStyle = 'rgba(255,255,255,0.9)'; g.beginPath(); g.ellipse(o.dx ?? 34, o.dy ?? 30, 7, 4.5, -0.6, 0, Math.PI * 2); g.fill(); }
  g.restore();
}

// text helpers
export function text(g, s, x, y, font, col = INK, o = {}) {
  g.save(); g.font = font; g.fillStyle = col; g.textAlign = o.align || 'left'; g.textBaseline = o.base || 'alphabetic'; g.letterSpacing = (o.ls || 0) + 'px';
  if (o.emb) { g.fillStyle = 'rgba(255,255,255,0.7)'; g.fillText(s, x + 1, y + 1.5); g.fillStyle = col; }
  g.fillText(s, x, y); g.restore();
}
export const F = {
  disp: (w, s) => `${w} ${s}px ${FONT.grot}`, sans: (w, s) => `${w} ${s}px ${FONT.sans}`,
};

// bake a sprite: draw(g) in local coords [0..w]x[0..h]; margin M for shadows. returns { c, M, w, h }
export function bake(w, h, M, draw) {
  const c = new OffscreenCanvas(Math.ceil(w + 2 * M), Math.ceil(h + 2 * M)), g = c.getContext('2d');
  g.translate(M, M); draw(g); return { c, M, w, h };
}
export function blurred(src, px) {
  const c = new OffscreenCanvas(src.width, src.height), g = c.getContext('2d'); g.filter = `blur(${px}px)`; g.drawImage(src, 0, 0); return c;
}
