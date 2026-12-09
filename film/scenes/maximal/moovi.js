// maximal/moovi.js: Moovi as a patchwork quilt sticker (pattern patches, cream stitches, white die-cut border, ink
// line, hard plum shadow, jelly shade) with a candy-ribbon halo and eight sewing-button knobs.
import { mooviGeom, mooviPath, drawMooviEyes, clamp, inv, E } from '../../core.js';
import { C, pat } from './kit.js';

// Voronoi quilt cells in body units (relative to the body centre), clipped to a box: computed once
const SEEDS = [[-40, -30], [4, -40], [40, -22], [-58, 16], [-8, 8], [34, 24], [-16, 46], [82, -30]];
let CELLS = null;
function cells() {
  if (CELLS) return CELLS;
  CELLS = SEEDS.map((s, i) => {
    let poly = [[-110, -80], [110, -80], [110, 80], [-110, 80]];
    SEEDS.forEach((o, j) => {
      if (j === i) return;
      const nx = o[0] - s[0], ny = o[1] - s[1], mx = (o[0] + s[0]) / 2, my = (o[1] + s[1]) / 2;
      const side = (p) => (p[0] - mx) * nx + (p[1] - my) * ny; // <= 0 keeps
      const out = [];
      for (let k = 0; k < poly.length; k++) {
        const a = poly[k], b = poly[(k + 1) % poly.length], da = side(a), db = side(b);
        if (da <= 0) out.push(a);
        if ((da <= 0) !== (db <= 0)) { const u = da / (da - db); out.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]); }
      }
      poly = out;
    });
    return poly;
  });
  return CELLS;
}
// base patterns per cell and the beat swaps [time, cell, new pattern]
const BASE = ['gingIce', 'quilt', 'scallopIce', 'stripe', 'polkaIce', 'zig', 'stripeIce', 'daisy'];
export const SWAPS = [[68.0, 5, 'cobaltStar'], [68.5, 3, 'leo'], [69.0, 7, 'dotsPink'], [69.5, 0, 'pin']];
const BTN = [C.tomato, C.lemon, C.cobalt, C.emer, C.pink, C.tang, C.lilac, C.mint];

function polyPath(g, poly, dy) { g.beginPath(); poly.forEach(([x, y], i) => i ? g.lineTo(x, y + dy) : g.moveTo(x, y + dy)); g.closePath(); }

// draw at screen (x, y) with px-per-unit s
export function patchMoovi(g, t, x, y, s, o = {}) {
  const geo = mooviGeom(t, { pose: o.pose, spin: o.spin });
  const body = mooviPath(geo), by = geo.body.y, cs = cells();
  g.save(); g.translate(x, y); g.scale(s, s);
  g.lineJoin = 'round'; g.lineCap = 'round';
  // hard plum shadow (sticker lifted off the page)
  g.save(); g.translate(3.2, 4.2); g.fillStyle = 'rgba(42,10,32,0.62)'; g.lineWidth = 6; g.strokeStyle = 'rgba(42,10,32,0.62)';
  g.stroke(body); g.fill(body); haloShape(g, geo, true); g.restore();
  // white die-cut border
  g.fillStyle = '#FFFDF8'; g.strokeStyle = '#FFFDF8'; g.lineWidth = 6; g.stroke(body); g.fill(body);
  // patches
  g.save(); g.clip(body);
  cs.forEach((poly, i) => {
    let name = BASE[i], prev = null, k = 1, cx = 0, cy = 0;
    for (const [ts, ci, nn] of SWAPS) if (ci === i && t >= ts - 0.001) { prev = name; name = nn; k = clamp((t - ts) / 0.16); }
    if (prev && k < 1) {
      g.save(); polyPath(g, poly, by); g.fillStyle = pat(prev, 1.15 / s); g.fill(); g.clip();
      for (const p of poly) { cx += p[0] / poly.length; cy += p[1] / poly.length; }
      g.beginPath(); g.arc(cx, cy + by, 70 * E.out(k), 0, 7); g.fillStyle = pat(name, 1.15 / s); g.fill(); g.restore();
    } else { polyPath(g, poly, by); g.fillStyle = pat(name, 1.15 / s, i * 7, i * 11); g.fill(); }
  });
  // jelly volume: rim shade + a vinyl sheen
  const rg = g.createRadialGradient(-16, by - 24, 8, 0, by, 92);
  rg.addColorStop(0, 'rgba(255,255,255,0.10)'); rg.addColorStop(0.55, 'rgba(40,30,80,0)'); rg.addColorStop(1, 'rgba(30,14,50,0.42)');
  g.fillStyle = rg; g.fillRect(-120, -90, 240, 180);
  g.globalAlpha = 0.5; g.fillStyle = '#fff'; g.beginPath(); g.ellipse(-26, by - 34, 18, 8, -0.5, 0, 7); g.fill();
  g.globalAlpha = 0.85; g.beginPath(); g.ellipse(-40, by - 22, 4, 2.4, -0.9, 0, 7); g.fill(); g.globalAlpha = 1;
  // seams: ink hairline + cream running stitch
  g.lineWidth = 0.9; g.strokeStyle = 'rgba(23,17,29,0.55)';
  cs.forEach(poly => { polyPath(g, poly, by); g.stroke(); });
  g.setLineDash([2.6, 2.2]); g.lineWidth = 1.1; g.strokeStyle = C.cream;
  cs.forEach(poly => { g.save(); g.translate(0.9, 0.9); polyPath(g, poly, by); g.stroke(); g.restore(); });
  g.setLineDash([]);
  g.restore();
  // ink edge
  g.lineWidth = 1.3; g.strokeStyle = C.ink; g.stroke(body);
  // eyes: white sticker rings, then the canonical ink eyes
  for (const e of geo.eyes) { g.fillStyle = '#FFFDF8'; g.beginPath(); g.ellipse(e.x, e.y, e.rx + 3, e.ry + 3, 0, 0, 7); g.fill(); g.lineWidth = 0.9; g.strokeStyle = C.ink; g.stroke(); }
  drawMooviEyes(g, geo);
  // cheeks: tiny pink felt dots
  g.fillStyle = 'rgba(255,120,160,0.75)'; for (const sx of [-1, 1]) { g.beginPath(); g.ellipse(sx * 31 + geo.eyes[0].x * 0 , by + 12, 5, 3, 0, 0, 7); g.fill(); }
  haloShape(g, geo, false, t);
  g.restore();
  return geo;
}
function haloShape(g, geo, shadow, t = 0) {
  const h = geo.halo;
  const ring = new Path2D(); ring.ellipse(h.x, h.y, h.R, h.R * h.tilt, h.roll, 0, Math.PI * 2);
  const sp = geo.halo.spokes.slice().sort((a, b) => a.front - b.front);
  if (shadow) {
    g.lineWidth = h.T * 2 + 6; g.stroke(ring);
    g.lineWidth = 7; for (const k of sp) { g.beginPath(); g.moveTo(h.x, h.y); g.lineTo(k.x, k.y); g.stroke(); g.beginPath(); g.arc(k.x, k.y, h.knob + 2.6, 0, 7); g.fill(); }
    return;
  }
  // die-cut white under everything
  g.strokeStyle = '#FFFDF8'; g.fillStyle = '#FFFDF8';
  g.lineWidth = h.T * 2 + 5.5; g.stroke(ring); g.lineWidth = 6.4;
  for (const k of sp) { g.beginPath(); g.moveTo(h.x, h.y); g.lineTo(k.x, k.y); g.stroke(); g.beginPath(); g.arc(k.x, k.y, h.knob + 2.6, 0, 7); g.fill(); }
  g.beginPath(); g.arc(h.x, h.y, h.hub + 2.6, 0, 7); g.fill();
  const btn = (k, i) => {
    const col = BTN[(i + 8) % 8], r = h.knob;
    g.fillStyle = col; g.beginPath(); g.arc(k.x, k.y, r, 0, 7); g.fill(); g.lineWidth = 0.9; g.strokeStyle = C.ink; g.stroke();
    g.strokeStyle = 'rgba(23,17,29,0.35)'; g.lineWidth = 0.8; g.beginPath(); g.arc(k.x, k.y, r * 0.68, 0, 7); g.stroke();
    g.fillStyle = 'rgba(23,17,29,0.75)'; const a = k.angle * 0.5; for (const sgn of [-1, 1]) { g.beginPath(); g.arc(k.x + Math.cos(a) * 2.1 * sgn, k.y + Math.sin(a) * 2.1 * sgn, 1.05, 0, 7); g.fill(); }
    g.strokeStyle = C.cream; g.lineWidth = 0.7; g.beginPath(); g.moveTo(k.x - Math.cos(a) * 2.1, k.y - Math.sin(a) * 2.1); g.lineTo(k.x + Math.cos(a) * 2.1, k.y + Math.sin(a) * 2.1); g.stroke();
    g.fillStyle = 'rgba(255,255,255,0.6)'; g.beginPath(); g.arc(k.x - r * 0.38, k.y - r * 0.4, r * 0.2, 0, 7); g.fill();
  };
  const idx = (k) => geo.halo.spokes.indexOf(k);
  // back spokes + buttons
  g.lineCap = 'round';
  for (const k of sp) if (k.front < 0) { g.strokeStyle = C.ink; g.lineWidth = 2.6; g.beginPath(); g.moveTo(h.x, h.y); g.lineTo(k.x, k.y); g.stroke(); btn(k, idx(k)); }
  // ribbon ring: ink edge + candy stripe ribbon
  g.strokeStyle = C.ink; g.lineWidth = h.T * 2 + 1.6; g.stroke(ring);
  g.strokeStyle = pat('stripe', 0.42, t * 6, 0); g.lineWidth = h.T * 2 - 0.4; g.stroke(ring);
  g.strokeStyle = 'rgba(255,255,255,0.55)'; g.lineWidth = 0.8; g.save(); g.translate(0, -1.6); g.stroke(ring); g.restore();
  // hub: a big button
  g.fillStyle = C.lemon; g.beginPath(); g.arc(h.x, h.y, h.hub, 0, 7); g.fill(); g.lineWidth = 0.9; g.strokeStyle = C.ink; g.stroke();
  g.fillStyle = C.ink; for (const [dx, dy] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) { g.beginPath(); g.arc(h.x + dx, h.y + dy, 0.95, 0, 7); g.fill(); }
  for (const k of sp) if (k.front >= 0) { g.strokeStyle = C.ink; g.lineWidth = 2.6; g.beginPath(); g.moveTo(h.x + (k.x - h.x) * 0.25, h.y + (k.y - h.y) * 0.25); g.lineTo(k.x, k.y); g.stroke(); btn(k, idx(k)); }
}
