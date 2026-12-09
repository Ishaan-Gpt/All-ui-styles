// neumorph/soft.js: the soft-UI material for 04 neumorph: paired raised shadows, inner (pressed) shadows, convex fills,
// seamless rims for compound shapes, embossed type. All masks are low-res layers (one blur per elevation level).
import { W, H, layer, FONT } from '../../core.js';

export const SURF = '#E4E9F0', DARK = '163,177,198', INK = '#4F5B6E', INK2 = '#8A96A8', WELL = 'rgb(221,227,235)';
const sc = (X, s) => [X[0] * s, X[1] * s, X[2] * s, X[3] * s, X[4] * s, X[5] * s];

// raised: items = [[path, X, k]] ; d = shadow distance (screen px), blur in quarter-res px
export function raised(M, name, items, d, blur, aD = 0.78, aL = 0.95, bb = null) {
  const w = 480, h = 270, [m, mg] = layer(name + '-m', w, h); mg.clearRect(0, 0, w, h); mg.fillStyle = '#fff';
  for (const [p, X, k = 1] of items) { if (k <= 0) continue; mg.globalAlpha = k; mg.setTransform(...sc(X, 0.25)); mg.fill(p); }
  const [b, bg] = layer(name + '-b', w, h); bg.clearRect(0, 0, w, h); bg.filter = `blur(${blur}px)`; bg.drawImage(m, 0, 0); bg.filter = 'none';
  const [dk, dg] = layer(name + '-d', w, h); dg.clearRect(0, 0, w, h); dg.drawImage(b, 0, 0); dg.globalCompositeOperation = 'source-in'; dg.fillStyle = `rgb(${DARK})`; dg.fillRect(0, 0, w, h);
  const [lt, lg] = layer(name + '-l', w, h); lg.clearRect(0, 0, w, h); lg.drawImage(b, 0, 0); lg.globalCompositeOperation = 'source-in'; lg.fillStyle = '#fff'; lg.fillRect(0, 0, w, h);
  const o = d * 0.72;
  M.save(); M.setTransform(1, 0, 0, 1, 0, 0);
  if (bb) { // only the region that can hold shadow: source rect in quarter-res px
    const x0 = Math.max(0, Math.floor((bb[0] - o - 4) / 4)), y0 = Math.max(0, Math.floor((bb[1] - o - 4) / 4)), x1 = Math.min(w, Math.ceil((bb[0] + bb[2] + o + 4) / 4)), y1 = Math.min(h, Math.ceil((bb[1] + bb[3] + o + 4) / 4));
    M.globalAlpha = aD; M.drawImage(dk, x0, y0, x1 - x0, y1 - y0, x0 * 4 + o, y0 * 4 + o, (x1 - x0) * 4, (y1 - y0) * 4);
    M.globalAlpha = aL; M.drawImage(lt, x0, y0, x1 - x0, y1 - y0, x0 * 4 - o, y0 * 4 - o, (x1 - x0) * 4, (y1 - y0) * 4);
  } else {
    M.globalAlpha = aD; M.drawImage(dk, o, o, W, H);
    M.globalAlpha = aL; M.drawImage(lt, -o, -o, W, H);
  }
  M.restore();
}
// inset (pressed): items = [[path, X, k, strokeW]] ; inner shadows dark top-left inside, light bottom-right inside
export function inset(M, name, items, d, blur, aD = 0.85, aL = 1) {
  const w = 960, h = 540, [m1, g1] = layer(name + '-m1', w, h), [m2, g2] = layer(name + '-m2', w, h);
  g1.clearRect(0, 0, w, h); g2.clearRect(0, 0, w, h); g1.fillStyle = g1.strokeStyle = '#fff'; g2.fillStyle = g2.strokeStyle = '#fff';
  for (const [p, X, k = 1, lw = 0] of items) {
    if (k <= 0) continue;
    for (const [g, a] of [[g1, 1], [g2, k]]) {
      g.globalAlpha = a; g.setTransform(...sc(X, 0.5)); g.fill(p);
      if (lw > 0) { g.lineWidth = lw; g.lineJoin = 'round'; g.lineCap = 'round'; g.stroke(p); }
    }
  }
  const [o, og] = layer(name + '-o', w, h); og.clearRect(0, 0, w, h); og.fillStyle = '#fff'; og.fillRect(0, 0, w, h); og.globalCompositeOperation = 'destination-out'; og.drawImage(m1, 0, 0);
  const [b, bg] = layer(name + '-b', w, h); bg.clearRect(0, 0, w, h); bg.filter = `blur(${blur}px)`; bg.drawImage(o, 0, 0); bg.filter = 'none';
  const s = d * 0.72 * 0.5;
  const [r, rg] = layer(name + '-r', w, h);
  M.save(); M.setTransform(1, 0, 0, 1, 0, 0);
  for (const [dx, col, a] of [[s, `rgb(${DARK})`, aD], [-s, '#fff', aL]]) {
    rg.globalCompositeOperation = 'source-over'; rg.clearRect(0, 0, w, h); rg.drawImage(b, dx, dx);
    rg.globalCompositeOperation = 'source-in'; rg.fillStyle = col; rg.fillRect(0, 0, w, h);
    rg.globalCompositeOperation = 'destination-in'; rg.drawImage(m2, 0, 0);
    M.globalAlpha = a; M.drawImage(r, 0, 0, W, H);
  }
  M.restore();
}
// convex fill (a gentle dome: light top-left -> darker bottom-right) over a world bbox
export function convex(M, path, X, bb, k = 1, a = '#EFF3F8', b = '#D9E0E9') {
  M.save(); M.setTransform(...X);
  const g = M.createLinearGradient(bb[0], bb[1], bb[0] + bb[2], bb[1] + bb[3]);
  g.addColorStop(0, k >= 0 ? a : b); g.addColorStop(0.5, SURF); g.addColorStop(1, k >= 0 ? b : a);
  M.fillStyle = g; M.fill(path); M.restore();
}
export function flat(M, path, X, col = SURF) { M.save(); M.setTransform(...X); M.fillStyle = col; M.fill(path); M.restore(); }
// seamless rims for compound shapes: band = mask minus the mask shifted (light rim top-left, dark rim bottom-right)
export function rims(M, path, X, box, list) {
  const [bx, by, bw, bh] = box, w = Math.ceil(bw), h = Math.ceil(bh);
  const [a, ag] = layer('neu-rimA', w, h); ag.clearRect(0, 0, w, h); ag.setTransform(X[0], X[1], X[2], X[3], X[4] - bx, X[5] - by); ag.fillStyle = '#fff'; ag.fill(path);
  const [b, bg] = layer('neu-rimB', w, h);
  M.save(); M.setTransform(1, 0, 0, 1, 0, 0);
  for (const [d, al, dx, dy, col, blur] of list) {
    bg.globalCompositeOperation = 'source-over'; bg.clearRect(0, 0, w, h); bg.filter = 'none'; bg.drawImage(a, 0, 0);
    bg.globalCompositeOperation = 'destination-out'; if (blur) bg.filter = `blur(${blur}px)`; bg.drawImage(a, -dx * d, -dy * d); bg.filter = 'none';
    bg.globalCompositeOperation = 'source-in'; bg.fillStyle = col; bg.fillRect(0, 0, w, h);
    M.globalAlpha = al; M.drawImage(b, bx, by);
  }
  M.restore();
}
// embossed type: a 1 px white under-shadow, then the ink
export function etxt(M, s, x, y, size, weight = 500, col = INK, o = {}) {
  M.font = `${weight} ${size}px ${o.font || FONT.sans}`; M.letterSpacing = (o.ls || 0) + 'px'; M.textAlign = o.align || 'left'; M.textBaseline = 'alphabetic';
  M.fillStyle = 'rgba(255,255,255,0.9)'; M.fillText(s, x + 1, y + 1.2); M.fillStyle = col; M.fillText(s, x, y);
  M.letterSpacing = '0px'; M.textAlign = 'left';
}
// a small raised knob (direct canvas shadows: cheap for small shapes)
export function knob(M, x, y, r, d = 4, a = '#F3F6FA', b = '#DCE2EA') {
  M.save();
  M.shadowColor = `rgba(${DARK},0.85)`; M.shadowBlur = d * 2.2; M.shadowOffsetX = M.shadowOffsetY = d * 0.75;
  M.fillStyle = SURF; M.beginPath(); M.arc(x, y, r, 0, 7); M.fill();
  M.shadowColor = 'rgba(255,255,255,0.95)'; M.shadowOffsetX = M.shadowOffsetY = -d * 0.75; M.fill();
  M.shadowColor = 'transparent';
  const g = M.createLinearGradient(x - r, y - r, x + r, y + r); g.addColorStop(0, a); g.addColorStop(1, b); M.fillStyle = g; M.fill();
  M.restore();
}
// small inset (eye sockets, an indicator dot): inner shadows by canvas shadows of the ring outside the shape
export function insetSmall(M, path, X, bb, d, blur, aD = 0.9, aL = 1) {
  M.save(); M.setTransform(...X); M.clip(path);
  const ring = new Path2D(); ring.rect(bb[0] - 60, bb[1] - 60, bb[2] + 120, bb[3] + 120); ring.addPath(path);
  const o = d * 0.72;
  for (const [dx, col] of [[o, `rgba(${DARK},${aD})`], [-o, `rgba(255,255,255,${aL})`]]) {
    M.shadowColor = col; M.shadowBlur = blur; M.shadowOffsetX = M.shadowOffsetY = dx; M.fillStyle = WELL; M.fill(ring, 'evenodd');
  }
  M.restore();
}
