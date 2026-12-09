// flat/kit.js: the flat toolkit: palette (paired tones), solid white glyphs on one 24-unit grid, and the 45-degree
// long shadow (silhouettes extruded by repeated self-copies, log2(len) blits, then clipped to the container).
import { layer, mooviPath, haloPath, haloRing, MOOVI } from '../../core.js';

export const PAL = {
  field: '#E9EEF1', fieldDeep: '#DCE3E8', disc: '#3498DB', discDeep: '#2980B9', midnight: '#2C3E50', asphalt: '#34495E',
  turq: '#1ABC9C', sea: '#16A085', amethyst: '#9B59B6', carrot: '#E67E22', alizarin: '#E74C3C', sun: '#F1C40F', sunDeep: '#F39C12',
  emerald: '#2ECC71', clouds: '#ECF0F1', silver: '#BDC3C7', concrete: '#95A5A6', white: '#FFFFFF', ink: '#0E1A2B', iris: '#294D8F',
};

// ---- glyphs: each adds its shape to the current path at (x, y), size s (24-grid), filled solid ----
const G = (g, x, y, s, fn) => { g.save(); g.translate(x, y); g.scale(s / 24, s / 24); g.translate(-12, -12); fn(g); g.restore(); };
export const GLYPH = {
  cloud: (g, x, y, s) => G(g, x, y, s, g => { g.moveTo(6.5, 18); g.arc(6.5, 14, 4, Math.PI / 2, Math.PI * 1.5); g.arc(11, 9.5, 5.5, Math.PI * 1.08, Math.PI * 1.95); g.arc(17, 12.5, 3.6, Math.PI * 1.25, Math.PI * 0.1); g.lineTo(20.5, 18); g.closePath(); }),
  sun: (g, x, y, s, a = 0) => G(g, x, y, s, g => { g.moveTo(17, 12); g.arc(12, 12, 5, 0, 7); for (let i = 0; i < 8; i++) { const q = a + i * Math.PI / 4, c = Math.cos(q), n = Math.sin(q), px = -n, py = c; g.moveTo(12 + c * 7 + px * 1.1, 12 + n * 7 + py * 1.1); g.lineTo(12 + c * 10 + px * 1.1, 12 + n * 10 + py * 1.1); g.lineTo(12 + c * 10 - px * 1.1, 12 + n * 10 - py * 1.1); g.lineTo(12 + c * 7 - px * 1.1, 12 + n * 7 - py * 1.1); g.closePath(); } }),
  drop: (g, x, y, s) => G(g, x, y, s, g => { g.moveTo(12, 4); g.bezierCurveTo(15, 9, 17, 12, 17, 15); g.arc(12, 15, 5, 0, Math.PI); g.bezierCurveTo(7, 12, 9, 9, 12, 4); g.closePath(); }),
  envelope: (g, x, y, s) => G(g, x, y, s, g => { g.rect(3, 6, 18, 13); }),
  play: (g, x, y, s) => G(g, x, y, s, g => { g.moveTo(8, 5); g.lineTo(19, 12); g.lineTo(8, 19); g.closePath(); }),
  prev: (g, x, y, s) => G(g, x, y, s, g => { g.moveTo(18, 6); g.lineTo(9, 12); g.lineTo(18, 18); g.closePath(); g.rect(6, 6, 2.4, 12); }),
  next: (g, x, y, s) => G(g, x, y, s, g => { g.moveTo(6, 6); g.lineTo(15, 12); g.lineTo(6, 18); g.closePath(); g.rect(15.6, 6, 2.4, 12); }),
  bell: (g, x, y, s) => G(g, x, y, s, g => { g.moveTo(5, 17); g.lineTo(6.5, 15); g.lineTo(6.5, 10.5); g.arc(12, 10.5, 5.5, Math.PI, 0); g.lineTo(17.5, 15); g.lineTo(19, 17); g.closePath(); g.moveTo(14.2, 18.5); g.arc(12, 18.5, 2.2, 0, Math.PI); g.closePath(); }),
  search: (g, x, y, s) => G(g, x, y, s, g => { g.arc(10.5, 10.5, 6.5, 0, 7); g.moveTo(14.5, 13.2); g.lineTo(20.2, 18.9); g.lineTo(18.9, 20.2); g.lineTo(13.2, 14.5); g.closePath(); g.moveTo(14.5, 10.5); g.arc(10.5, 10.5, 4, 0, 7, true); }),
  menu: (g, x, y, s) => G(g, x, y, s, g => { for (const yy of [6, 11, 16]) g.rect(4, yy, 16, 2.4); }),
  vinyl: (g, x, y, s) => G(g, x, y, s, g => { g.arc(12, 12, 9, 0, 7); g.moveTo(15, 12); g.arc(12, 12, 3, 0, 7, true); }),
  chevL: (g, x, y, s) => G(g, x, y, s, g => { g.moveTo(14.5, 5.5); g.lineTo(16.2, 7.2); g.lineTo(11.4, 12); g.lineTo(16.2, 16.8); g.lineTo(14.5, 18.5); g.lineTo(8, 12); g.closePath(); }),
  chevR: (g, x, y, s) => G(g, x, y, s, g => { g.moveTo(9.5, 5.5); g.lineTo(7.8, 7.2); g.lineTo(12.6, 12); g.lineTo(7.8, 16.8); g.lineTo(9.5, 18.5); g.lineTo(16, 12); g.closePath(); }),
  pin: (g, x, y, s) => G(g, x, y, s, g => { g.moveTo(12, 21); g.bezierCurveTo(7, 15, 5, 12, 5, 9.5); g.arc(12, 9.5, 7, Math.PI, 0); g.bezierCurveTo(19, 12, 17, 15, 12, 21); g.closePath(); g.moveTo(14.6, 9.5); g.arc(12, 9.5, 2.6, 0, 7, true); }),
  steps: (g, x, y, s) => G(g, x, y, s, g => { g.ellipse(8.5, 9, 3, 5, -0.15, 0, 7); g.moveTo(10.5, 17); g.ellipse(8.2, 17, 2.3, 2, 0, 0, 7); g.moveTo(18.5, 12); g.ellipse(15.5, 12, 3, 5, 0.15, 0, 7); g.moveTo(18, 20); g.ellipse(15.8, 20, 2.3, 2, 0, 0, 7); }),
};

// long shadow: shapes(sg) draws silhouettes (world coords, transform T already set) ; clip(g) sets the container path
// (world coords). Everything happens inside the screen rect R = [x, y, w, h] (the container's bounds).
export function longShadow(g, T, R, shapes, clip, len = 420, alpha = 0.2, color = '#000') {
  const [c, sg] = layer('flSh');
  const x = Math.max(0, Math.floor(R[0])), y = Math.max(0, Math.floor(R[1])), w = Math.min(1920 - x, Math.ceil(R[2]) + 2), h = Math.min(1080 - y, Math.ceil(R[3]) + 2);
  if (w <= 0 || h <= 0) return;
  sg.clearRect(x, y, w, h);
  sg.setTransform(T.s, 0, 0, T.s, T.ox, T.oy); sg.fillStyle = color; sg.strokeStyle = color; shapes(sg); sg.setTransform(1, 0, 0, 1, 0, 0);
  let done = 0; const L = len * T.s;
  for (let s = 1; done < L; s *= 2) { const st = Math.min(s, L - done); sg.drawImage(c, x, y, w - st, h - st, x + st, y + st, w - st, h - st); done += st; }
  g.save(); g.setTransform(T.s, 0, 0, T.s, T.ox, T.oy); g.beginPath(); clip(g); g.clip(); g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalAlpha = alpha; g.drawImage(c, x, y, w, h, x, y, w, h); g.restore();
}

// Moovi in flat shapes (units, already transformed to his centre and scale)
export function flatMoovi(g, geo, shade = '#DCEAF6') {
  const body = mooviPath(geo), C = MOOVI.color, h = geo.halo;
  // halo: back knobs in the shade tone, ring, spokes, front knobs white
  g.save();
  g.fillStyle = shade; for (const s of h.spokes) if (s.front < 0) { g.beginPath(); g.arc(s.x, s.y, h.knob, 0, 7); g.fill(); }
  g.lineWidth = h.T * 2; g.strokeStyle = C.iceWhite; g.stroke(haloRing(geo));
  g.fillStyle = C.iceWhite; for (const s of h.spokes) { g.beginPath(); const dx = s.x - h.x, dy = s.y - h.y, l = Math.hypot(dx, dy) || 1, nx = -dy / l * h.spoke / 2, ny = dx / l * h.spoke / 2;
    g.moveTo(h.x + nx, h.y + ny); g.lineTo(s.x + nx, s.y + ny); g.lineTo(s.x - nx, s.y - ny); g.lineTo(h.x - nx, h.y - ny); g.closePath(); g.fill(); }
  // the ring's lower (back-shaded) half, hard edge
  g.save(); g.beginPath(); g.rect(h.x - 60, h.y + 1.5, 120, 40); g.clip(); g.lineWidth = h.T * 2; g.strokeStyle = shade; g.globalAlpha = 0.9; g.stroke(haloRing(geo)); g.restore();
  for (const s of h.spokes) if (s.front >= 0) { g.fillStyle = C.iceWhite; g.beginPath(); g.arc(s.x, s.y, h.knob, 0, 7); g.fill();
    g.fillStyle = shade; g.beginPath(); g.arc(s.x, s.y, h.knob, Math.PI * 0.25, Math.PI * 1.25, false); g.closePath(); g.fill(); }
  g.fillStyle = C.iceWhite; g.beginPath(); g.arc(h.x, h.y, h.hub, 0, 7); g.fill();
  g.restore();
  // body: ice white, hard diagonal two-tone split (light from top-left)
  g.fillStyle = C.iceWhite; g.fill(body);
  g.save(); g.clip(body); g.fillStyle = shade; g.beginPath(); g.moveTo(-200, 262); g.lineTo(262, -200); g.lineTo(300, 300); g.closePath(); g.fill(); g.restore();
  // eyes: flat ink, hard iris band, dot highlights
  for (const e of geo.eyes) {
    g.save(); g.translate(e.x, e.y); g.beginPath(); g.ellipse(0, 0, e.rx, e.ry, 0, 0, 7); g.fillStyle = C.ink; g.fill();
    if (e.ry > 2.5) {
      g.save(); g.clip(); g.fillStyle = C.iris; g.fillRect(-e.rx, e.ry * 0.28, e.rx * 2, e.ry); g.restore();
      g.fillStyle = '#fff'; g.beginPath(); g.arc(e.rx * 0.3, -e.ry * 0.38, e.rx * 0.28, 0, 7); g.fill();
      g.beginPath(); g.arc(-e.rx * 0.32, e.ry * 0.48, e.rx * 0.12, 0, 7); g.fill();
    }
    g.restore();
  }
}
// the silhouette (for his long shadow)
export function flatMooviShape(g, geo) {
  g.fill(mooviPath(geo)); g.fill(haloPath(geo)); g.lineWidth = geo.halo.T * 2; g.stroke(haloRing(geo));
}

// ---------------- geometric long shadows ----------------
// A convex piece swept along (L, L) is the convex hull of the piece and its translate: exact, cheap, crisp.
// Pieces are arrays of points [x0, y0, x1, y1, ...]. Hulls all wind the same way, so one nonzero fill unions them.
const HB = [];
export function hullShadow(q, pts, L) {
  const n = pts.length / 2; HB.length = 0;
  for (let i = 0; i < n; i++) { HB.push([pts[2 * i], pts[2 * i + 1]], [pts[2 * i] + L, pts[2 * i + 1] + L]); }
  HB.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo = [], up = [];
  for (const p of HB) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
  for (let i = HB.length - 1; i >= 0; i--) { const p = HB[i]; while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); }
  const h = lo.slice(0, -1).concat(up.slice(0, -1));
  q.moveTo(h[0][0], h[0][1]); for (let i = 1; i < h.length; i++) q.lineTo(h[i][0], h[i][1]); q.closePath();
}
export const PC = {
  circle: (cx, cy, r, n = 20) => { const o = []; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; o.push(cx + Math.cos(a) * r, cy + Math.sin(a) * r); } return o; },
  ellipse: (cx, cy, a, b, rot = 0, n = 24) => { const o = [], c = Math.cos(rot), s = Math.sin(rot); for (let i = 0; i < n; i++) { const t = i / n * Math.PI * 2, x = Math.cos(t) * a, y = Math.sin(t) * b; o.push(cx + x * c - y * s, cy + x * s + y * c); } return o; },
  rect: (x, y, w, h) => [x, y, x + w, y, x + w, y + h, x, y + h],
  capsule: (ax, ay, bx, by, r) => PC.circle(ax, ay, r, 12).concat(PC.circle(bx, by, r, 12)),
};
// glyph pieces in the 24-grid, mapped to (x, y, size)
const M = (x, y, s, pts) => pts.map((v, i) => (i % 2 ? y : x) + (v - 12) * s / 24);
export const GP = {
  cloud: (x, y, s) => [PC.circle(6.5, 14, 4), PC.circle(11, 9.5, 5.5), PC.circle(17, 12.5, 3.6), PC.rect(6.5, 12, 14, 6)].map(p => M(x, y, s, p)),
  drop: (x, y, s) => [M(x, y, s, [12, 4].concat(PC.circle(12, 15, 5, 14)))],
  sun: (x, y, s, a = 0) => { const o = [M(x, y, s, PC.circle(12, 12, 5))]; for (let i = 0; i < 8; i++) { const q = a + i * Math.PI / 4, c = Math.cos(q), n = Math.sin(q), px = -n * 1.1, py = c * 1.1;
    o.push(M(x, y, s, [12 + c * 7 + px, 12 + n * 7 + py, 12 + c * 10 + px, 12 + n * 10 + py, 12 + c * 10 - px, 12 + n * 10 - py, 12 + c * 7 - px, 12 + n * 7 - py])); } return o; },
  pin: (x, y, s) => [M(x, y, s, [12, 21].concat(PC.circle(12, 9.5, 7, 16)))],
  chevL: (x, y, s) => [M(x, y, s, [14.5, 5.5, 16.2, 7.2, 11.4, 12, 8, 12]), M(x, y, s, [8, 12, 11.4, 12, 16.2, 16.8, 14.5, 18.5])],
  chevR: (x, y, s) => [M(x, y, s, [9.5, 5.5, 7.8, 7.2, 12.6, 12, 16, 12]), M(x, y, s, [16, 12, 12.6, 12, 7.8, 16.8, 9.5, 18.5])],
  steps: (x, y, s) => [PC.ellipse(8.5, 9, 3, 5, -0.15, 12), PC.ellipse(8.2, 17, 2.3, 2, 0, 10), PC.ellipse(15.5, 12, 3, 5, 0.15, 12), PC.ellipse(15.8, 20, 2.3, 2, 0, 10)].map(p => M(x, y, s, p)),
};
// Moovi's pieces (units)
export function mooviPieces(geo) {
  const o = [], b = geo.body, h = geo.halo;
  o.push(PC.ellipse(b.x, b.y, b.rx, b.ry, 0, 32));
  for (const f of geo.feet) o.push(PC.circle(f.x, f.y, f.r, 12));
  for (const a of geo.arms) o.push(PC.capsule(a.a.x, a.a.y, a.b.x, a.b.y, a.r));
  for (const hd of geo.hands) o.push(PC.circle(hd.x, hd.y, hd.r, 14));
  o.push(PC.ellipse(h.x, h.y, h.R + h.T, (h.R + h.T) * h.tilt, h.roll, 24));
  for (const sp of h.spokes) { o.push(PC.capsule(h.x, h.y, sp.x, sp.y, h.spoke / 2)); o.push(PC.circle(sp.x, sp.y, h.knob, 12)); }
  return o;
}
export function shade(hexc, k = 0.8) { const h = hexc.replace('#', ''), v = [0, 2, 4].map(i => Math.round(parseInt(h.slice(i, i + 2), 16) * k)); return `rgb(${v[0]},${v[1]},${v[2]})`; }
