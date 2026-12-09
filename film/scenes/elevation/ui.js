// elevation/ui.js: bake-time helpers for the paper-and-ink elevation scene (deterministic, seeded).
import { rng, FONT } from '../../core.js';

export const C = {
  surf: '#E7ECF1', card: '#FFFFFF', ink: '#17212E', ink2: '#5A6675', ink3: '#8A95A3', line: '#E3E8EE',
  pri: '#2F4FA2', priT: 'rgba(47,79,162,0.12)', acc: '#EF6A3E', accT: 'rgba(239,106,62,0.14)', dark: '#26303C',
  rail: '#EEF2F6',
};
export const oc = (w, h) => { const c = new OffscreenCanvas(Math.max(1, Math.ceil(w)), Math.max(1, Math.ceil(h))); return [c, c.getContext('2d')]; };

// paper grain tile: near-white with soft mottling and fine fibres (use with multiply)
export function grainTile(size = 256, seed = 3, strength = 1) {
  const [c, g] = oc(size, size), r = rng(seed), im = g.createImageData(size, size), d = im.data;
  for (let i = 0; i < size * size; i++) { const v = 255 - (r() * 10 + r() * 6) * strength; d[i * 4] = v; d[i * 4 + 1] = v + 1; d[i * 4 + 2] = Math.min(255, v + 3); d[i * 4 + 3] = 255; }
  g.putImageData(im, 0, 0);
  g.lineCap = 'round';
  for (let i = 0; i < 260; i++) {
    const x = r() * size, y = r() * size, a = r() * Math.PI * 2, l = 4 + r() * 16;
    for (const ox of [-size, 0, size]) for (const oy of [-size, 0, size]) {
      g.beginPath(); g.moveTo(x + ox, y + oy); g.quadraticCurveTo(x + ox + Math.cos(a) * l * 0.5 + (r() - 0.5) * 3, y + oy + Math.sin(a) * l * 0.5, x + ox + Math.cos(a + 0.4) * l, y + oy + Math.sin(a + 0.4) * l);
      g.lineWidth = 0.6; g.strokeStyle = `rgba(150,160,175,${0.05 + r() * 0.08 * strength})`; g.stroke();
    }
  }
  return c;
}
export function grainFill(g, tile, x, y, w, h, alpha = 1) {
  g.save(); g.globalCompositeOperation = 'multiply'; g.globalAlpha = alpha;
  for (let yy = Math.floor(y / tile.height) * tile.height; yy < y + h; yy += tile.height)
    for (let xx = Math.floor(x / tile.width) * tile.width; xx < x + w; xx += tile.width) g.drawImage(tile, xx, yy);
  g.restore();
}
export const INK = { bleed: false };
export function txt(g, s, x, y, size, weight = 400, col = C.ink, o = {}) {
  g.save(); if (INK.bleed) { g.shadowColor = col; g.shadowBlur = 1.1; } g.font = `${o.italic ? 'italic ' : ''}${weight} ${size}px ${o.font || FONT.sans}`; g.letterSpacing = (o.ls || 0) + 'px';
  g.textAlign = o.align || 'left'; g.textBaseline = o.base || 'alphabetic'; g.fillStyle = col; g.fillText(s, x, y); g.restore();
}
// visible paper fibres: long thin curved strands, light and dark (tileable), for multiply/overlay on card stock
export function fibreTile(size = 512, seed = 17, n = 900) {
  const [c, g] = oc(size, size), r = rng(seed); g.fillStyle = '#fff'; g.fillRect(0, 0, size, size); g.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const x = r() * size, y = r() * size, a = r() * Math.PI * 2, l = 10 + Math.pow(r(), 2) * 60, b = (r() - 0.5) * 1.4, dark = r() < 0.7;
    const col = dark ? `rgba(120,135,155,${0.10 + r() * 0.16})` : `rgba(255,255,255,0.9)`;
    for (const ox of [-size, 0, size]) for (const oy of [-size, 0, size]) {
      const sx = x + ox, sy = y + oy; if (sx < -80 || sx > size + 80 || sy < -80 || sy > size + 80) continue;
      g.beginPath(); g.moveTo(sx, sy); g.quadraticCurveTo(sx + Math.cos(a) * l * 0.5, sy + Math.sin(a) * l * 0.5, sx + Math.cos(a + b) * l, sy + Math.sin(a + b) * l);
      g.lineWidth = 0.5 + r() * 0.7; g.strokeStyle = col; g.stroke();
    }
  }
  return c;
}
// a cut card edge: rounded rect whose outline wanders a fraction of a pixel (hand-cut stock), as a Path2D
export function cutPath(w, h, r, seed = 1, amp = 0.7) {
  const p = new Path2D(), R = rng(seed), pts = [], per = 2 * (w + h), n = Math.max(24, Math.round(per / 6));
  const at = (d) => { // point on the rounded rect perimeter at distance d, with its outward normal
    const base = new Path2D(); return d; };
  const box = (k) => { // param k 0..1 along perimeter (rectangle approx, corners rounded after)
    let d = k * per; if (d < w) return [d, 0, 0, -1]; d -= w; if (d < h) return [w, d, 1, 0]; d -= h; if (d < w) return [w - d, h, 0, 1]; d -= w; return [0, h - d, -1, 0]; };
  let ph = R() * 10;
  for (let i = 0; i < n; i++) {
    let [x, y, nx, ny] = box(i / n);
    // round the corners
    const cx = Math.min(Math.max(x, r), w - r), cy = Math.min(Math.max(y, r), h - r), dx = x - cx, dy = y - cy, dl = Math.hypot(dx, dy);
    if (dl > r) { x = cx + dx / dl * r; y = cy + dy / dl * r; nx = dx / dl; ny = dy / dl; }
    const j = amp * (Math.sin(i * 0.9 + ph) * 0.5 + (R() - 0.5));
    pts.push([x + nx * j, y + ny * j]);
  }
  p.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) p.lineTo(pts[i][0], pts[i][1]); p.closePath();
  return p;
}
// shadow sprite of a rounded rect at elevation e (key + ambient), offsets baked in. returns {c, pad}
export function bakeShadow(w, h, r, e, k = 1) {
  const pad = Math.ceil(e * 3.2 + 16), [c, g] = oc(w + pad * 2, h + pad * 2), FAR = 4000;
  g.fillStyle = '#000';
  const sh = (col, blur, ox, oy) => { g.shadowColor = col; g.shadowBlur = blur; g.shadowOffsetX = ox + FAR; g.shadowOffsetY = oy; g.beginPath(); g.roundRect(pad - FAR, pad, w, h, r); g.fill(); };
  sh(`rgba(16,30,52,${0.13 * k})`, e * 1.0 + 2, 0, e * 0.22 + 0.5);
  sh(`rgba(16,30,52,${0.20 * k})`, e * 1.9 + 1, e * 0.28, e * 1.0 + 0.5);
  if (e < 3) sh(`rgba(16,30,52,${0.10 * k})`, 1.5, 0, 0.6);
  return { c, pad };
}
// ---------- icons: 24 grid, 2 px stroke, round caps (scaled by s = size/24) ----------
export function icon(g, name, x, y, size = 24, col = C.ink, lw = 2) {
  const s = size / 24; g.save(); g.translate(x - size / 2, y - size / 2); g.scale(s, s);
  g.strokeStyle = col; g.fillStyle = col; g.lineWidth = lw; g.lineCap = 'round'; g.lineJoin = 'round';
  const L = (pts) => { g.beginPath(); g.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]); g.stroke(); };
  const O = (cx, cy, r, fill) => { g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); fill ? g.fill() : g.stroke(); };
  switch (name) {
    case 'menu': L([4, 7, 20, 7]); L([4, 12, 20, 12]); L([4, 17, 14, 17]); break;
    case 'search': O(10.5, 10.5, 6); L([15, 15, 20, 20]); break;
    case 'bell': g.beginPath(); g.moveTo(6, 17); g.lineTo(6, 11); g.arc(12, 11, 6, Math.PI, 0); g.lineTo(18, 17); g.closePath(); g.stroke(); L([10.5, 20, 13.5, 20]); break;
    case 'home': L([4, 11, 12, 4.5, 20, 11]); L([6.5, 9.5, 6.5, 19.5, 17.5, 19.5, 17.5, 9.5]); L([10.5, 19.5, 10.5, 15, 13.5, 15, 13.5, 19.5]); break;
    case 'explore': O(12, 12, 8.5); g.beginPath(); g.moveTo(15.5, 8.5); g.lineTo(13.2, 13.2); g.lineTo(8.5, 15.5); g.lineTo(10.8, 10.8); g.closePath(); g.stroke(); break;
    case 'library': L([5, 5, 5, 19]); L([9, 5, 9, 19]); g.beginPath(); g.moveTo(13, 6.2); g.lineTo(16.8, 5); g.lineTo(20.5, 18.2); g.lineTo(16.7, 19.4); g.closePath(); g.stroke(); break;
    case 'radio': O(12, 12, 2.2, true); g.beginPath(); g.arc(12, 12, 6, -0.8, 0.8); g.stroke(); g.beginPath(); g.arc(12, 12, 6, Math.PI - 0.8, Math.PI + 0.8); g.stroke(); g.beginPath(); g.arc(12, 12, 9.5, -0.8, 0.8); g.stroke(); g.beginPath(); g.arc(12, 12, 9.5, Math.PI - 0.8, Math.PI + 0.8); g.stroke(); break;
    case 'sliders': L([4, 8, 20, 8]); L([4, 16, 20, 16]); O(9, 8, 2.4, true); O(15, 16, 2.4, true); break;
    case 'play': g.beginPath(); g.moveTo(8.5, 6); g.lineTo(18, 12); g.lineTo(8.5, 18); g.closePath(); g.fill(); break;
    case 'pause': g.fillRect(7.5, 6, 3, 12); g.fillRect(13.5, 6, 3, 12); break;
    case 'prev': g.beginPath(); g.moveTo(18, 6.5); g.lineTo(9.5, 12); g.lineTo(18, 17.5); g.closePath(); g.fill(); g.fillRect(6, 6.5, 2.4, 11); break;
    case 'next': g.beginPath(); g.moveTo(6, 6.5); g.lineTo(14.5, 12); g.lineTo(6, 17.5); g.closePath(); g.fill(); g.fillRect(15.6, 6.5, 2.4, 11); break;
    case 'shuffle': L([4, 7, 8, 7, 16, 17, 20, 17]); L([4, 17, 8, 17, 10.5, 13.8]); L([13.5, 10.2, 16, 7, 20, 7]); L([17.5, 4.5, 20, 7, 17.5, 9.5]); L([17.5, 14.5, 20, 17, 17.5, 19.5]); break;
    case 'repeat': L([5, 12, 5, 9, 7, 7, 19, 7]); L([16.5, 4.5, 19, 7, 16.5, 9.5]); L([19, 12, 19, 15, 17, 17, 5, 17]); L([7.5, 14.5, 5, 17, 7.5, 19.5]); break;
    case 'plus': L([12, 5, 12, 19]); L([5, 12, 19, 12]); break;
    case 'check': L([5, 12.5, 10, 17, 19, 7.5]); break;
    case 'more': O(12, 5.5, 1.7, true); O(12, 12, 1.7, true); O(12, 18.5, 1.7, true); break;
    case 'heart': g.beginPath(); g.moveTo(12, 19.5); g.bezierCurveTo(4, 14, 3, 9.5, 5.5, 7); g.bezierCurveTo(8, 4.6, 11, 5.8, 12, 8.2); g.bezierCurveTo(13, 5.8, 16, 4.6, 18.5, 7); g.bezierCurveTo(21, 9.5, 20, 14, 12, 19.5); g.closePath(); g.stroke(); break;
    case 'moon': g.beginPath(); g.arc(12, 12, 8, -2.3, 2.0, false); g.arc(15.5, 9.5, 6.6, 1.75, -2.05, true); g.closePath(); g.stroke(); break;
    case 'queue': L([4, 7, 15, 7]); L([4, 12, 15, 12]); L([4, 17, 11, 17]); g.beginPath(); g.moveTo(15, 14); g.lineTo(20, 17); g.lineTo(15, 20); g.closePath(); g.fill(); break;
    case 'share': O(7, 12, 2.6); O(17, 6.5, 2.6); O(17, 17.5, 2.6); L([9.3, 10.8, 14.7, 7.7]); L([9.3, 13.2, 14.7, 16.3]); break;
    case 'addmix': L([4, 7, 14, 7]); L([4, 12, 14, 12]); L([4, 17, 10, 17]); L([17, 12, 17, 20]); L([13, 16, 21, 16]); break;
  }
  g.restore();
}
// album art: a cut-paper composition (sun, hills) in the palette, with paper ply edges
export function art(g, x, y, s, seed = 1) {
  g.save(); g.beginPath(); g.roundRect(x, y, s, s, 10); g.clip();
  const sky = g.createLinearGradient(0, y, 0, y + s); sky.addColorStop(0, '#F6D9C4'); sky.addColorStop(1, '#F2B796'); g.fillStyle = sky; g.fillRect(x, y, s, s);
  const ply = (col, f) => { g.save(); g.shadowColor = 'rgba(60,30,20,0.28)'; g.shadowBlur = s * 0.035; g.shadowOffsetY = s * 0.015; g.fillStyle = col; f(); g.fill(); g.restore(); };
  ply('#EF6A3E', () => { g.beginPath(); g.arc(x + s * 0.62, y + s * 0.5, s * 0.2, 0, Math.PI * 2); });
  ply('#2F4FA2', () => { g.beginPath(); g.moveTo(x, y + s * 0.72); g.bezierCurveTo(x + s * 0.3, y + s * 0.52, x + s * 0.55, y + s * 0.7, x + s, y + s * 0.6); g.lineTo(x + s, y + s); g.lineTo(x, y + s); g.closePath(); });
  ply('#17212E', () => { g.beginPath(); g.moveTo(x, y + s * 0.86); g.bezierCurveTo(x + s * 0.35, y + s * 0.74, x + s * 0.7, y + s * 0.9, x + s, y + s * 0.8); g.lineTo(x + s, y + s); g.lineTo(x, y + s); g.closePath(); });
  ply('#F7FAFD', () => { g.beginPath(); g.ellipse(x + s * 0.25, y + s * 0.3, s * 0.13, s * 0.045, 0, 0, Math.PI * 2); });
  g.restore();
}
export function avatar(g, x, y, r, col, letter, ink = '#fff') {
  g.save(); g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
  txt(g, letter, x, y + r * 0.36, r, 600, ink, { align: 'center' }); g.restore();
}
