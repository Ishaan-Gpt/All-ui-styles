// vaporui/ui.js: the dream-desktop kit. Pastel retro-OS chrome (bevels, gradient title bars, menu bars, fields,
// sliders, checkboxes), hand-drawn desktop icons on one 64 px grid / 2 px ink stroke, and baked world pieces
// (sky + slotted sun glow, wireframe mountains, palms, marble column, marble plinth). Pure, no randomness except seeded.
import { FONT, rng, fbm, clamp, lerp, smooth } from '../../core.js';

export const C = {
  face: '#F6E8F4', face2: '#EBD7EE', hi: '#FFFFFF', lo: '#8E6C9E', dk: '#4A2E5C', ink: '#2B1638',
  t1: '#FF7FD0', t2: '#7FE6FF', pink: '#FF5FB8', cyan: '#4FE8FF', lcd: '#16233A', lcdOn: '#7FFFE0', mint: '#9CFFD9',
  vio: '#6B3FA0', sel: '#B86BE0',
};
export const sp = (s) => s.split('').join(' ');      // "aesthetic" letter spacing for display words
export function bevel(g, x, y, w, h, up = true, face = C.face) {
  g.fillStyle = face; g.fillRect(x, y, w, h);
  const a = up ? C.hi : C.dk, b = up ? C.dk : C.hi, a2 = up ? C.face : C.lo, b2 = up ? C.lo : C.face2;
  g.fillStyle = a; g.fillRect(x, y, w - 1, 1); g.fillRect(x, y, 1, h - 1);
  g.fillStyle = b; g.fillRect(x, y + h - 1, w, 1); g.fillRect(x + w - 1, y, 1, h);
  g.fillStyle = a2; g.fillRect(x + 1, y + 1, w - 3, 1); g.fillRect(x + 1, y + 1, 1, h - 3);
  g.fillStyle = b2; g.fillRect(x + 1, y + h - 2, w - 2, 1); g.fillRect(x + w - 2, y + 1, 1, h - 2);
}
export function text(g, s, x, y, font, col, align = 'left', ls = 0) {
  g.font = font; g.textAlign = align; g.textBaseline = 'alphabetic'; g.letterSpacing = ls + 'px'; g.fillStyle = col; g.fillText(s, x, y); g.letterSpacing = '0px';
}
// chroma-ghosted display text (pink left, cyan right), the VHS bleed on big type
export function ghost(g, s, x, y, font, col, align = 'left', ls = 0, d = 2.5) {
  g.save(); g.globalAlpha = 0.55; text(g, s, x - d, y, font, '#FF4FB0', align, ls); text(g, s, x + d, y, font, '#3FE6FF', align, ls); g.restore();
  text(g, s, x, y, font, col, align, ls);
}
function tbtn(g, x, y, kind) {
  bevel(g, x, y, 26, 22, true);
  g.strokeStyle = C.ink; g.lineWidth = 2; g.lineCap = 'square'; g.beginPath();
  if (kind === 0) { g.moveTo(x + 8, y + 15); g.lineTo(x + 17, y + 15); }
  if (kind === 1) { g.rect(x + 7, y + 6, 12, 10); g.moveTo(x + 7, y + 8); g.lineTo(x + 19, y + 8); }
  if (kind === 2) { g.moveTo(x + 8, y + 6); g.lineTo(x + 18, y + 16); g.moveTo(x + 18, y + 6); g.lineTo(x + 8, y + 16); }
  g.stroke();
}
// a whole window frame: returns the client rect {x,y,w,h}
export function windowFrame(g, x, y, w, h, title, { icon = null, menu = null, status = null, active = true } = {}) {
  // soft pastel drop shadow (dream glow, not a hard OS shadow)
  g.save(); g.shadowColor = 'rgba(60,10,90,0.45)'; g.shadowBlur = 34; g.shadowOffsetY = 14; g.fillStyle = C.face; g.fillRect(x, y, w, h); g.restore();
  bevel(g, x, y, w, h, true);
  bevel(g, x + 2, y + 2, w - 4, h - 4, true);
  const th = 32, gr = g.createLinearGradient(x + 5, 0, x + w - 5, 0);
  if (active) { gr.addColorStop(0, '#E8459E'); gr.addColorStop(0.55, '#9A5CDB'); gr.addColorStop(1, '#3FB6E2'); } else { gr.addColorStop(0, '#9B86AE'); gr.addColorStop(1, '#B9A6C8'); }
  g.fillStyle = gr; g.fillRect(x + 5, y + 5, w - 10, th);
  // pinstripes in the title bar (the gel-era sheen)
  g.fillStyle = 'rgba(255,255,255,0.08)'; for (let yy = y + 6; yy < y + 5 + th; yy += 3) g.fillRect(x + 5, yy, w - 10, 1);
  const gl = g.createLinearGradient(0, y + 5, 0, y + 5 + th); gl.addColorStop(0, 'rgba(255,255,255,0.28)'); gl.addColorStop(0.5, 'rgba(255,255,255,0.0)'); gl.addColorStop(1, 'rgba(80,0,90,0.12)');
  g.fillStyle = gl; g.fillRect(x + 5, y + 5, w - 10, th);
  let tx = x + 14; if (icon) { icon(g, x + 12, y + 9, 24); tx += 30; }
  g.save(); g.shadowColor = 'rgba(70,0,90,0.6)'; g.shadowOffsetX = 1; g.shadowOffsetY = 1;
  text(g, title, tx, y + 28, `700 17px ${FONT.sans}`, '#FFFFFF', 'left', 1.5); g.restore();
  tbtn(g, x + w - 96, y + 10, 0); tbtn(g, x + w - 68, y + 10, 1); tbtn(g, x + w - 36, y + 10, 2);
  let cy = y + 5 + th + 2;
  if (menu) {
    let mx = x + 12; for (const m of menu) { text(g, m, mx, cy + 19, `500 15px ${FONT.sans}`, C.ink); g.fillStyle = C.ink; g.fillRect(mx, cy + 21, g.measureText(m[0]).width, 1); mx += g.measureText(m).width + 22; }
    g.fillStyle = C.lo; g.fillRect(x + 5, cy + 27, w - 10, 1); g.fillStyle = C.hi; g.fillRect(x + 5, cy + 28, w - 10, 1);
    cy += 30;
  }
  let ch = y + h - 6 - cy;
  if (status) {
    const sy = y + h - 30; bevel(g, x + 6, sy, w - 12, 24, false, C.face2);
    let sx = x + 14; for (const s of status) { text(g, s, sx, sy + 17, `500 13px ${FONT.sans}`, C.dk); sx += g.measureText(s).width + 26; g.fillStyle = C.lo; g.fillRect(sx - 13, sy + 4, 1, 16); }
    ch -= 30;
  }
  return { x: x + 6, y: cy, w: w - 12, h: ch };
}
export function button(g, x, y, w, h, label, pressed = false, def = false) {
  if (def) { g.fillStyle = C.ink; g.fillRect(x - 1, y - 1, w + 2, h + 2); }
  bevel(g, x, y, w, h, !pressed);
  text(g, label, x + w / 2 + (pressed ? 1 : 0), y + h / 2 + 5 + (pressed ? 1 : 0), `600 14px ${FONT.sans}`, C.ink, 'center');
  if (def) { g.setLineDash([1, 2]); g.strokeStyle = C.dk; g.lineWidth = 1; g.strokeRect(x + 4.5, y + 4.5, w - 9, h - 9); g.setLineDash([]); }
}
export function checkbox(g, x, y, on, label) {
  bevel(g, x, y, 18, 18, false, '#FFFFFF');
  if (on) { g.strokeStyle = C.vio; g.lineWidth = 2.6; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(x + 4, y + 9); g.lineTo(x + 8, y + 13); g.lineTo(x + 14, y + 5); g.stroke(); }
  text(g, label, x + 28, y + 15, `500 15px ${FONT.sans}`, C.ink);
}
// slider track only (knob is drawn per frame)
export function sliderTrack(g, x, y, w, ticks = 10) {
  bevel(g, x, y - 3, w, 7, false, '#FFFFFF');
  g.fillStyle = C.lo; for (let i = 0; i <= ticks; i++) g.fillRect(Math.round(x + i * (w - 1) / ticks), y + 10, 1, i % 5 ? 4 : 7);
}
export function sliderKnob(g, x, y) {
  bevel(g, x - 7, y - 12, 14, 24, true);
  g.fillStyle = C.lo; g.fillRect(x - 3, y - 5, 6, 1); g.fillRect(x - 3, y - 1, 6, 1); g.fillRect(x - 3, y + 3, 6, 1);
}

// ---------------- icons: one 64 grid, 2 px ink stroke (scaled), pastel fills ----------------
const ICON = (draw) => (g, x, y, s = 64) => { g.save(); g.translate(x, y); g.scale(s / 64, s / 64); g.lineWidth = 2.5; g.lineJoin = 'round'; g.lineCap = 'round'; g.strokeStyle = C.ink; draw(g); g.restore(); };
export const icons = {
  floppy: ICON((g) => {
    g.fillStyle = '#9C8CFF'; g.beginPath(); g.moveTo(8, 6); g.lineTo(50, 6); g.lineTo(58, 14); g.lineTo(58, 58); g.lineTo(8, 58); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#E8ECF4'; g.fillRect(18, 6, 28, 18); g.strokeRect(18, 6, 28, 18); g.fillStyle = '#6B5FBF'; g.fillRect(36, 9, 6, 12);
    g.fillStyle = '#FFFFFF'; g.fillRect(14, 32, 38, 26); g.strokeRect(14, 32, 38, 26);
    g.strokeStyle = '#FF7FD0'; g.lineWidth = 2; g.beginPath(); g.moveTo(19, 40); g.lineTo(46, 40); g.moveTo(19, 47); g.lineTo(40, 47); g.stroke();
  }),
  disc: ICON((g) => {
    const gr = g.createConicGradient(0.6, 32, 32); ['#FFB3E6', '#B3F7FF', '#FFF3A8', '#D7B3FF', '#FFB3E6'].forEach((c, i) => gr.addColorStop(i / 4, c));
    g.fillStyle = gr; g.beginPath(); g.arc(32, 32, 26, 0, 7); g.fill(); g.stroke();
    g.fillStyle = '#F6E8F4'; g.beginPath(); g.arc(32, 32, 8, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.arc(32, 32, 3, 0, 7); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,0.9)'; g.lineWidth = 3; g.beginPath(); g.arc(32, 32, 18, -2.4, -1.5); g.stroke();
  }),
  folder: ICON((g) => {
    g.fillStyle = '#FFD27A'; g.beginPath(); g.moveTo(6, 16); g.lineTo(24, 16); g.lineTo(29, 22); g.lineTo(58, 22); g.lineTo(58, 54); g.lineTo(6, 54); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#FFE6A8'; g.beginPath(); g.moveTo(6, 28); g.lineTo(58, 28); g.lineTo(58, 54); g.lineTo(6, 54); g.closePath(); g.fill(); g.stroke();
    // a tiny palm on the folder
    g.strokeStyle = '#B03A8A'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(32, 50); g.quadraticCurveTo(34, 42, 31, 34);
    g.moveTo(31, 34); g.quadraticCurveTo(24, 30, 21, 36); g.moveTo(31, 34); g.quadraticCurveTo(38, 29, 43, 35); g.moveTo(31, 34); g.quadraticCurveTo(30, 28, 25, 28); g.moveTo(31, 34); g.quadraticCurveTo(36, 28, 39, 27); g.stroke();
  }),
  bin: ICON((g) => {
    g.fillStyle = '#B3F7FF'; g.beginPath(); g.moveTo(14, 18); g.lineTo(50, 18); g.lineTo(46, 58); g.lineTo(18, 58); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#7FE6FF'; g.fillRect(10, 12, 44, 7); g.strokeRect(10, 12, 44, 7); g.strokeRect(26, 6, 12, 6);
    g.beginPath(); for (const xx of [24, 32, 40]) { g.moveTo(xx, 25); g.lineTo(xx, 52); } g.stroke();
  }),
  sun: ICON((g) => {
    g.save(); g.beginPath(); g.arc(32, 32, 26, 0, 7); g.clip();
    const gr = g.createLinearGradient(0, 6, 0, 58); gr.addColorStop(0, '#FFE66B'); gr.addColorStop(1, '#FF4FA0'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
    g.fillStyle = '#3A1E5C'; for (let i = 0; i < 4; i++) g.fillRect(0, 36 + i * 6, 64, 1.5 + i * 0.9);
    g.restore(); g.beginPath(); g.arc(32, 32, 26, 0, 7); g.stroke();
  }),
  bust: ICON((g) => {
    g.fillStyle = '#F4EEF0'; g.beginPath(); g.ellipse(32, 30, 17, 16, 0, 0, 7); g.fill(); g.stroke();
    g.fillRect(18, 48, 28, 10); g.strokeRect(18, 48, 28, 10);
    g.fillStyle = C.ink; g.beginPath(); g.ellipse(26, 30, 2.6, 3.6, 0, 0, 7); g.ellipse(38, 30, 2.6, 3.6, 0, 0, 7); g.fill();
    g.beginPath(); g.ellipse(32, 9, 9, 3.5, 0, 0, 7); g.stroke();
  }),
};

// ---------------- baked world pieces ----------------
export function bakeMountains(w, h, seed, hue) {
  // wireframe ridge: a height profile sampled on a mesh, filled dark violet, lines in neon
  const c = new OffscreenCanvas(w, h), g = c.getContext('2d'), R = rng(seed);
  const N = 26, M = 7, prof = [];
  for (let i = 0; i <= N; i++) { const u = i / N, base = Math.sin(u * Math.PI) ** 1.2; prof.push(h * (1 - (0.25 + 0.7 * base * (0.75 + 0.25 * Math.sin(u * 13 + seed)) * (0.8 + 0.3 * R())))); }
  prof[0] = h; prof[N] = h;
  const P = (i, j) => { const x = (i / N) * w, top = prof[i]; return [x + (j / M) * (i - N / 2) * 2, lerp(top, h, (j / M) ** 1.4)]; };
  g.beginPath(); g.moveTo(0, h); for (let i = 0; i <= N; i++) g.lineTo(...P(i, 0)); g.lineTo(w, h); g.closePath();
  const gr = g.createLinearGradient(0, h * 0.2, 0, h); gr.addColorStop(0, '#3A1460'); gr.addColorStop(1, '#170A30'); g.fillStyle = gr; g.fill();
  g.strokeStyle = hue; g.lineWidth = 1.6; g.globalAlpha = 0.85;
  for (let j = 0; j <= M; j++) { g.beginPath(); for (let i = 0; i <= N; i++) { const [x, y] = P(i, j); i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); }
  for (let i = 0; i <= N; i++) { g.beginPath(); for (let j = 0; j <= M; j++) { const [x, y] = P(i, j); j ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); }
  g.globalAlpha = 1; g.lineWidth = 3; g.strokeStyle = '#FFC4F0'; g.beginPath(); for (let i = 0; i <= N; i++) { const [x, y] = P(i, 0); i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
  return c;
}
export function bakePalm(h, seed, lean = 0.2, rim = '#FF9ED8') {
  const w = Math.round(h * 0.95), c = new OffscreenCanvas(w, h), g = c.getContext('2d'), R = rng(seed);
  const bx = w * 0.5, by = h, tx = bx + lean * h * 0.55, ty = h * 0.2;
  const trunk = (k) => [lerp(bx, tx, k) + Math.sin(k * 3) * lean * 30, lerp(by, ty, k)];
  // trunk with ring segments
  for (let i = 0; i < 40; i++) {
    const k = i / 40, [x, y] = trunk(k), r = lerp(h * 0.028, h * 0.016, k);
    g.fillStyle = '#1E0B33'; g.beginPath(); g.ellipse(x, y, r, h * 0.016, 0, 0, 7); g.fill();
    g.fillStyle = rim; g.globalAlpha = 0.5; g.fillRect(x - r, y - 1, r * 0.35, 2); g.globalAlpha = 1;
  }
  // fronds: curved, feathered leaves
  const [cx, cy] = trunk(1);
  for (let f = 0; f < 9; f++) {
    const a = -Math.PI / 2 + (f - 4) * 0.42 + (R() - 0.5) * 0.2, L = h * (0.33 + 0.12 * R()), droop = 0.9 + 0.5 * R();
    const pts = []; for (let i = 0; i <= 18; i++) { const k = i / 18; pts.push([cx + Math.cos(a) * L * k, cy + Math.sin(a) * L * k + droop * L * k * k * 0.75]); }
    for (let i = 1; i < pts.length; i++) {
      const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy), nx = -dy / l, ny = dx / l, lf = h * 0.085 * Math.sin(Math.PI * (i / 18)) ** 0.7;
      g.strokeStyle = '#1E0B33'; g.lineWidth = 2.2;
      g.beginPath(); g.moveTo(x1, y1); g.lineTo(x1 + nx * lf + dx * 1.4, y1 + ny * lf + dy * 1.4 + lf * 0.4); g.moveTo(x1, y1); g.lineTo(x1 - nx * lf + dx * 1.4, y1 - ny * lf + dy * 1.4 + lf * 0.4); g.stroke();
    }
    g.strokeStyle = '#1E0B33'; g.lineWidth = 4; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke();
    g.strokeStyle = rim; g.globalAlpha = 0.55; g.lineWidth = 1.4; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y - 1.5) : g.moveTo(x, y - 1.5)); g.stroke(); g.globalAlpha = 1;
  }
  // coconuts
  g.fillStyle = '#2A1240'; for (const [dx, dy] of [[-8, 6], [6, 8], [0, 14]]) { g.beginPath(); g.arc(cx + dx, cy + dy, h * 0.014, 0, 7); g.fill(); }
  return { c, ax: bx, ay: by };
}
export function marbleFill(g, x, y, w, h, seed, base = [244, 238, 240], vein = [190, 160, 178]) {
  const im = g.createImageData(w, h), d = im.data;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const u = (x + i) / 140, v = (y + j) / 140, f = fbm(u, v, seed, 5);
    const vn = Math.abs(Math.sin((u * 2.1 + v * 1.3 + f * 3.4) * 3.0)), line = Math.pow(1 - vn, 14), soft = Math.pow(1 - vn, 3) * 0.25;
    const k = clamp(line * 0.85 + soft), m = 0.97 + 0.05 * f;
    const o = (j * w + i) * 4;
    d[o] = lerp(base[0] * m, vein[0], k); d[o + 1] = lerp(base[1] * m, vein[1], k); d[o + 2] = lerp(base[2] * m, vein[2], k); d[o + 3] = 255;
  }
  return im;
}
export function bakeColumn(w, h, seed) {
  // a broken fluted marble column: fluting by a cosine across the shaft, lit pink left, cyan right
  const c = new OffscreenCanvas(w, h), g = c.getContext('2d');
  const im = marbleFill(g, 0, 0, w, h, seed), d = im.data;
  const capH = 34, baseH = 40;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const o = (j * w + i) * 4, u = i / (w - 1);
    let shaft = j > capH && j < h - baseH, xi = shaft ? (u - 0.5) / 0.42 : (u - 0.5) / 0.5;
    // broken top: a jagged diagonal
    const brk = 14 + 7 * Math.abs(Math.sin(i * 0.55)) + 36 * u;
    if (j < brk || Math.abs(xi) > 1) { d[o + 3] = 0; continue; }
    const nz = Math.sqrt(Math.max(0, 1 - xi * xi)), flute = shaft ? 0.62 + 0.38 * Math.abs(Math.cos(u * Math.PI * 9)) ** 0.6 : 1;
    const pink = clamp(-xi) * 0.55, cy = clamp(xi) * 0.6, lit = (0.3 + 0.7 * nz) * flute * (0.75 + 0.25 * clamp(-xi + 0.5));
    d[o] = d[o] * lit + 90 * pink + 20 * cy; d[o + 1] = d[o + 1] * lit + 20 * pink + 70 * cy; d[o + 2] = d[o + 2] * lit + 60 * pink + 80 * cy;
    if (!shaft) { const band = (j > h - baseH && ((j - (h - baseH)) % 14) < 2); if (band) { d[o] *= 0.8; d[o + 1] *= 0.78; d[o + 2] *= 0.82; } }
  }
  g.putImageData(im, 0, 0);
  return c;
}
export function bakePlinth(w, h, seed) {
  // marble plinth: polished top face (ellipse-ish perspective strip) + front face with a gold plate
  const c = new OffscreenCanvas(w, h), g = c.getContext('2d');
  const top = 34;
  const imF = marbleFill(g, 0, 0, w, h, seed, [236, 226, 234], [176, 140, 166]); g.putImageData(imF, 0, 0);
  // shade the front face: pink key from left, cyan bounce right, dark to the floor
  let gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, 'rgba(255,120,200,0.20)'); gr.addColorStop(0.5, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(80,220,255,0.22)');
  g.fillStyle = gr; g.fillRect(0, top, w, h - top);
  gr = g.createLinearGradient(0, top, 0, h); gr.addColorStop(0, 'rgba(60,20,90,0.05)'); gr.addColorStop(1, 'rgba(40,10,70,0.55)'); g.fillStyle = gr; g.fillRect(0, top, w, h - top);
  // top face: lighter, polished
  g.fillStyle = 'rgba(255,245,255,0.45)'; g.fillRect(0, 0, w, top);
  g.fillStyle = 'rgba(255,255,255,0.9)'; g.fillRect(0, top - 2, w, 2); g.fillStyle = 'rgba(60,20,80,0.35)'; g.fillRect(0, top, w, 3);
  // moulding lines
  g.fillStyle = 'rgba(70,30,90,0.25)'; g.fillRect(0, top + 14, w, 2); g.fillRect(0, h - 18, w, 2);
  g.fillStyle = 'rgba(255,255,255,0.5)'; g.fillRect(0, top + 16, w, 1); g.fillRect(0, h - 16, w, 1);
  // gold plate
  const px = w / 2 - 120, py = top + 26, pw = 240, ph = 40;
  gr = g.createLinearGradient(0, py, 0, py + ph); gr.addColorStop(0, '#FFF1B0'); gr.addColorStop(0.45, '#E0B24E'); gr.addColorStop(0.55, '#B8862E'); gr.addColorStop(1, '#F3D27A');
  g.fillStyle = gr; g.fillRect(px, py, pw, ph); g.strokeStyle = '#6E4A14'; g.lineWidth = 1.5; g.strokeRect(px + 0.75, py + 0.75, pw - 1.5, ph - 1.5);
  g.strokeStyle = 'rgba(255,250,220,0.8)'; g.strokeRect(px + 4.5, py + 4.5, pw - 9, ph - 9);
  text(g, sp('MOOVI'), w / 2, py + 27, `800 19px ${FONT.wide}`, '#5A3A0E', 'center', 4);
  for (const sx of [px + 10, px + pw - 10]) { g.fillStyle = '#8A6420'; g.beginPath(); g.arc(sx, py + ph / 2, 3, 0, 7); g.fill(); }
  return c;
}
