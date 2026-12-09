// 18 bevel90s: Moovi rasterised as bevelled controls at desktop resolution (1 desktop px = 2 screen px).
// Every part is a control with the period's two-step bevel decided per pixel from its outward normal (lit when the
// normal faces the top-left light): a round skinned window for a body (title-bar band, sunken eye wells, a sunken
// progress bar), raised capsule arms, raised round-button hands (sunken while pressing), raised feet, a raised halo
// ring with raised spoke bars, round bevel knobs and a hub with a sunken centre. A dithered drop shadow sits behind.
import { clamp, mooviGeom } from '../../core.js';
import { text } from '../pixelui/font.js';

export const MV = { x: 300, y: 64, w: 440, h: 350 };   // desktop rect of the raster
const K = 1.7, CX = 480, CY = 295;                     // desktop px per unit, body centre (desktop)
const rgb = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const T = {
  white: rgb('#FFFFFF'), light: rgb('#EEF6FC'), face: rgb('#D4E8F7'), hi: rgb('#E9F3FB'), lo: rgb('#B3D0EA'), shadow: rgb('#7FA3C4'), dark: rgb('#0E1A2B'),
  ink: rgb('#0E1A2B'), iris: rgb('#294D8F'), navy: rgb('#0B2C7A'), blue: rgb('#4A9BE8'), block: rgb('#000080'), field: rgb('#FFFFFF'),
  hface: rgb('#DDEDF9'), knob: rgb('#E6F1FA'),
};
let cv = null, cg = null, im = null, D = null, A = null;
function put(i, c) { const o = i * 4; D[o] = c[0]; D[o + 1] = c[1]; D[o + 2] = c[2]; D[o + 3] = 255; }
// raster one control: sdf(x, y) in desktop px (<0 inside); face(x, y, depth) -> colour; sunken flips the light
function shape(sdf, x0, y0, x1, y1, face, sunken = false, pal = T) {
  x0 = Math.max(0, Math.floor(x0 - MV.x)); y0 = Math.max(0, Math.floor(y0 - MV.y)); x1 = Math.min(MV.w, Math.ceil(x1 - MV.x)); y1 = Math.min(MV.h, Math.ceil(y1 - MV.y));
  for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) {
    const X = MV.x + i + 0.5, Y = MV.y + j + 0.5, d = sdf(X, Y);
    if (d > 0) continue;
    const id = j * MV.w + i, dep = -d;
    if (dep < 2.2) {
      const gx = sdf(X + 0.5, Y) - sdf(X - 0.5, Y), gy = sdf(X, Y + 0.5) - sdf(X, Y - 0.5);
      const tl = gx + gy < 0; // this rim pixel faces the top-left light
      put(id, dep < 1.1 ? (sunken ? (tl ? pal.shadow : pal.white) : (tl ? pal.white : pal.dark)) : (sunken ? (tl ? pal.dark : pal.light) : (tl ? pal.light : pal.shadow)));
    } else put(id, face(X, Y, dep));
    A[id] = 1;
  }
}
const ell = (cx, cy, rx, ry) => (x, y) => { const nx = (x - cx) / rx, ny = (y - cy) / ry, f = nx * nx + ny * ny - 1, gx = 2 * nx / rx, gy = 2 * ny / ry; return f / Math.max(1e-4, Math.hypot(gx, gy)); };
const circ = (cx, cy, r) => (x, y) => Math.hypot(x - cx, y - cy) - r;
const caps = (ax, ay, bx, by, r) => (x, y) => { const dx = bx - ax, dy = by - ay, k = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)); return Math.hypot(x - ax - dx * k, y - ay - dy * k) - r; };
const U = (x, y) => [CX + x * K, CY + y * K];

// opts: { progress 0..1, pressed (right hand sunken), title }
export function drawMooviBevel(G, o = {}) {
  if (!cv) { cv = new OffscreenCanvas(MV.w, MV.h); cg = cv.getContext('2d'); im = cg.createImageData(MV.w, MV.h); D = im.data; A = new Uint8Array(MV.w * MV.h); }
  D.fill(0); A.fill(0);
  const flat = (c) => () => c;
  const b = G.body, h = G.halo;
  const [bx, by] = U(b.x, b.y), brx = b.rx * K, bry = b.ry * K;
  // ---- halo, back half first ----
  const [hx, hy] = U(h.x, h.y), R = h.R * K, TT = h.T * K * 1.1, tilt = h.tilt, cr = Math.cos(-h.roll), sr = Math.sin(-h.roll);
  const ring = (x, y) => { const dx = x - hx, dy = y - hy, rx = dx * cr - dy * sr, ry = dx * sr + dy * cr, q = Math.hypot(rx, ry / tilt); return (Math.abs(q - R) - TT) * (0.55 + 0.45 * Math.abs(rx) / Math.max(1, q)); };
  const spokes = h.spokes.map((s, i) => ({ s, i, p: U(s.x, s.y) }));
  const kr = h.knob * K, sw = h.spoke * K * 0.62;
  const knob = (sp) => { const r = kr * (0.9 + 0.1 * (sp.s.front + 1) / 2), [x, y] = sp.p;
    shape(circ(x, y, r), x - r - 1, y - r - 1, x + r + 1, y + r + 1, (X, Y) => { const nx = (X - x) / r, ny = (Y - y) / r; return nx + ny > 0.6 ? ((X + Y) & 1 ? T.lo : T.knob) : nx + ny < -0.7 && ((X + Y) & 1) ? T.white : T.knob; }); };
  const spoke = (sp) => { const [x, y] = sp.p; shape(caps(hx, hy, x, y, sw), Math.min(hx, x) - sw - 1, Math.min(hy, y) - sw - 1, Math.max(hx, x) + sw + 1, Math.max(hy, y) + sw + 1, flat(T.hface)); };
  for (const sp of spokes) if (sp.s.front < 0) { spoke(sp); }
  for (const sp of spokes) if (sp.s.front < 0) knob(sp);
  shape(ring, hx - R - TT - 4, hy - (R + TT) * tilt - 6, hx + R + TT + 4, hy + (R + TT) * tilt + 6, (X, Y) => (Y < hy - R * tilt * 0.4 ? T.hi : T.hface));
  for (const sp of spokes) if (sp.s.front >= 0) spoke(sp);
  { const r = h.hub * K; shape(circ(hx, hy, r), hx - r - 1, hy - r - 1, hx + r + 1, hy + r + 1, flat(T.hface)); shape(circ(hx, hy, r * 0.4), hx - r, hy - r, hx + r, hy + r, flat(T.block), true); }
  for (const sp of spokes) if (sp.s.front >= 0) knob(sp);
  // ---- feet and arms behind the body ----
  for (const f of G.feet) { const [x, y] = U(f.x, f.y + b.y * 0.0), r = f.r * K; shape(circ(x, y + 2, r), x - r - 1, y - r, x + r + 1, y + r + 3, flat(T.face)); }
  for (const a of G.arms) { const [ax, ay] = U(a.a.x, a.a.y), [cx2, cy2] = U(a.b.x, a.b.y), r = a.r * K;
    shape(caps(ax, ay, cx2, cy2, r), Math.min(ax, cx2) - r - 1, Math.min(ay, cy2) - r - 1, Math.max(ax, cx2) + r + 1, Math.max(ay, cy2) + r + 1,
      (X, Y) => { // a scroll-bar track: 50 % dither between face and white along the tube
        return ((X + Y) & 1) ? T.white : T.face; }); }
  // ---- the body: a round skinned window ----
  const bodyF = ell(bx, by, brx, bry);
  shape(bodyF, bx - brx - 1, by - bry - 1, bx + brx + 1, by + bry + 1, (X, Y, dep) => {
    const nx = (X - bx) / brx, ny = (Y - by) / bry, s = nx * 0.62 + ny * 0.78, chk = (Math.floor(X) + Math.floor(Y)) & 1;
    if (s > 0.78) return T.lo; if (s > 0.55) return chk ? T.lo : T.face; if (s < -0.62 && chk) return T.hi; if (s < -0.78) return T.hi; return T.face;
  });
  // the title-bar band across his crown (stepped navy -> blue), the name and three tiny buttons
  const t0 = by - bry * 0.84, t1 = t0 + 17;
  for (let j = Math.floor(t0 - MV.y); j < t1 - MV.y; j++) for (let i = 0; i < MV.w; i++) {
    const X = MV.x + i + 0.5, Y = MV.y + j + 0.5; if (bodyF(X, Y) > -3.2) continue;
    const k = clamp((X - (bx - brx * 0.6)) / (brx * 1.2)), st = Math.floor(k * 10) / 9;
    put(j * MV.w + i, [0, 1, 2].map(c => T.navy[c] + (T.blue[c] - T.navy[c]) * st));
  }
  cg.putImageData(im, 0, 0);
  // text + buttons on the band (drawn with the bitmap font in desktop px)
  const g = cg, ox = -MV.x, oy = -MV.y, tb = Math.round(t0 + oy);
  // wheel glyph + name
  g.fillStyle = '#FFFFFF';
  const wx = Math.round(bx - 52 + ox), wy = tb + 4;
  g.fillRect(wx + 3, wy, 3, 1); g.fillRect(wx + 1, wy + 1, 2, 1); g.fillRect(wx + 6, wy + 1, 2, 1); g.fillRect(wx, wy + 2, 1, 5); g.fillRect(wx + 8, wy + 2, 1, 5); g.fillRect(wx + 1, wy + 7, 2, 1); g.fillRect(wx + 6, wy + 7, 2, 1); g.fillRect(wx + 3, wy + 8, 3, 1); g.fillRect(wx + 4, wy + 2, 1, 5); g.fillRect(wx + 2, wy + 4, 5, 1);
  text(g, 'moovi', wx + 13, tb + 5, '#FFFFFF', null, 1, true);
  const bb = (x, glyph) => { const X = Math.round(x + ox), Y = tb + 3; bev(g, X, Y, 12, 11); glyph(X + 3, Y + 3); };
  bb(bx + 46, (u, v) => { for (let i = 0; i < 5; i++) { g.fillStyle = '#000'; g.fillRect(u + i, v + i, 2, 1); g.fillRect(u + 4 - i, v + i, 2, 1); } });
  bb(bx + 33, (u, v) => { g.fillStyle = '#000'; g.fillRect(u, v, 6, 2); g.fillRect(u, v, 1, 5); g.fillRect(u + 5, v, 1, 5); g.fillRect(u, v + 4, 6, 1); });
  bb(bx + 20, (u, v) => { g.fillStyle = '#000'; g.fillRect(u, v + 3, 5, 2); });
  im = g.getImageData(0, 0, MV.w, MV.h); D = im.data;
  // ---- sunken eye wells ----
  for (const e of G.eyes) {
    const [ex, ey] = U(e.x, e.y), rx = e.rx * K + 2.5, ry = Math.max(3.2, e.ry * K + 2.5);
    const f = ell(ex, ey, rx, ry);
    shape(f, ex - rx - 1, ey - ry - 1, ex + rx + 1, ey + ry + 1, (X, Y) => {
      const nx = (X - ex) / rx, ny = (Y - ey) / ry;
      if (ry < 6) return T.ink;
      if ((nx - 0.3) ** 2 / 0.05 + (ny + 0.42) ** 2 / 0.045 < 1) return T.white;
      if ((nx + 0.32) ** 2 / 0.012 + (ny - 0.45) ** 2 / 0.012 < 1) return T.white;
      return ny > 0.25 ? ((ny < 0.38 && ((Math.floor(X) + Math.floor(Y)) & 1)) ? T.ink : T.iris) : T.ink;
    }, true);
  }
  // ---- the belly progress bar (a sunken field with navy blocks) ----
  { const w = 96, hh = 15, x = bx - w / 2, y = by + bry * 0.42;
    shape((X, Y) => Math.max(x - X, X - (x + w), y - Y, Y - (y + hh)), x - 1, y - 1, x + w + 1, y + hh + 1, (X) => {
      const p = clamp(o.progress ?? 1), cell = Math.floor((X - x - 3) / 8), n = Math.floor(p * 11.999), inCell = ((X - x - 3) % 8) < 6;
      return cell < n && inCell && X > x + 3 && X < x + w - 3 ? T.block : T.field; }, true); }
  // ---- hands in front: round buttons (sunken while pressing) ----
  G.hands.forEach((hd, i) => { const [x, y] = U(hd.x, hd.y), r = hd.r * K + 1, pr = i === 1 && o.pressed;
    shape(circ(x, y, r), x - r - 1, y - r - 1, x + r + 1, y + r + 1, (X, Y) => { const s = (X - x + Y - y) / r; return s > 0.7 ? ((Math.floor(X + Y) & 1) ? T.lo : T.face) : T.face; }, pr); });
  // ---- dithered drop shadow behind everything (4 px down-right) ----
  for (let j = MV.h - 1; j >= 5; j--) for (let i = MV.w - 1; i >= 5; i--) {
    const id = j * MV.w + i; if (A[id] || !A[id - 5 * MV.w - 5] || ((i + j) & 1)) continue;
    const o4 = id * 4; D[o4] = 0; D[o4 + 1] = 0; D[o4 + 2] = 0; D[o4 + 3] = 150;
  }
  cg.putImageData(im, 0, 0);
  return cv;
}
function bev(g, x, y, w, h) {
  g.fillStyle = '#C0C0C0'; g.fillRect(x, y, w, h);
  g.fillStyle = '#FFFFFF'; g.fillRect(x, y, w - 1, 1); g.fillRect(x, y, 1, h - 1);
  g.fillStyle = '#000000'; g.fillRect(x, y + h - 1, w, 1); g.fillRect(x + w - 1, y, 1, h);
  g.fillStyle = '#808080'; g.fillRect(x + 1, y + h - 2, w - 2, 1); g.fillRect(x + w - 2, y + 1, 1, h - 2);
}
