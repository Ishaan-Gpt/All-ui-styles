// fui/wire.js: Moovi as a 3D wireframe schematic (turntable), projected orthographically onto the canon units.
import { clamp, lerp, inv, smooth, E, MOOVI } from '../../core.js';
import { OR, HOT, TEAL, WHITE, c, font, mono, label, S } from './ui.js';

const ALPHA = 0.16; // view tilt (we look a little down on him)
export function makeProj(theta, cx = 960, cy = 590, s = 3.4) {
  const ct = Math.cos(theta), st = Math.sin(theta), ca = Math.cos(ALPHA), sa = Math.sin(ALPHA);
  const rot = (x, y, z) => { const x1 = x * ct + z * st, z1 = -x * st + z * ct; return [x1, y * ca + z1 * sa, z1 * ca - y * sa]; };
  return { rot, P: (x, y, z) => { const [a, b, d] = rot(x, y, z); return [cx + a * s, cy + b * s, d]; }, s, cx, cy };
}
// halo local -> body space (tipped ring like the canon: screen y = z * 0.75, rolled -0.1)
function haloPt(h, a, r, dy = 0) {
  const be = 0.848, ro = -0.10;
  let x = Math.cos(a) * r, z = Math.sin(a) * r, y = dy;
  const y1 = y * Math.cos(be) + z * Math.sin(be), z1 = -y * Math.sin(be) + z * Math.cos(be);
  const x2 = x * Math.cos(ro) - y1 * Math.sin(ro), y2 = x * Math.sin(ro) + y1 * Math.cos(ro);
  return [h.x + x2, h.y + y2, z1 - 3];
}
// draw a polyline split into visible (front) and hidden (back) paths
function split(pts, vis, front, back) {
  for (let i = 1; i < pts.length; i++) {
    const p = (vis[i] && vis[i - 1]) ? front : back;
    p.moveTo(pts[i - 1][0], pts[i - 1][1]); p.lineTo(pts[i][0], pts[i][1]);
  }
}
export function drawWire(g, t, geo, theta, opt = {}) {
  const pr = makeProj(theta), { P, rot, s } = pr;
  const b = geo.body, rx = b.rx, ry = b.ry, rz = 57, by = b.y;
  const nvis = (x, y, z) => rot(x / (rx * rx), (y - by) / (ry * ry), z / (rz * rz))[2] > 0;
  const surfZ = (x, y) => rz * Math.sqrt(Math.max(0, 1 - (x / rx) ** 2 - ((y - by) / ry) ** 2));
  const fLat = new Path2D(), bLat = new Path2D(), fMer = new Path2D(), bMer = new Path2D();
  const pts = [], vis = [];
  // latitude rings
  for (let i = 1; i < 12; i++) {
    const ph = i / 12 * Math.PI; pts.length = 0; vis.length = 0;
    for (let k = 0; k <= 56; k++) { const l = k / 56 * Math.PI * 2, x = rx * Math.sin(ph) * Math.cos(l), y = by - ry * Math.cos(ph), z = rz * Math.sin(ph) * Math.sin(l); pts.push(P(x, y, z)); vis.push(nvis(x, y, z)); }
    split(pts, vis, fLat, bLat);
  }
  // meridians (body-fixed, so they show the turn)
  for (let j = 0; j < 12; j++) {
    const l = j / 12 * Math.PI * 2; pts.length = 0; vis.length = 0;
    for (let k = 0; k <= 30; k++) { const ph = k / 30 * Math.PI, x = rx * Math.sin(ph) * Math.cos(l), y = by - ry * Math.cos(ph), z = rz * Math.sin(ph) * Math.sin(l); pts.push(P(x, y, z)); vis.push(nvis(x, y, z)); }
    split(pts, vis, fMer, bMer);
  }
  // silhouette (approx: projected ellipse of the turned, tipped ellipsoid)
  const [ox, oy] = P(0, by, 0);
  const sRx = s * Math.hypot(rx * Math.cos(theta), rz * Math.sin(theta)), sRy = s * ry * 1.005;
  // ---- the hologram body light (additive) ----
  g.save(); g.globalCompositeOperation = 'lighter';
  const fill = g.createRadialGradient(ox - sRx * 0.25, oy - sRy * 0.3, 10, ox, oy, sRx * 1.05);
  fill.addColorStop(0, c(OR, 0.20)); fill.addColorStop(0.7, c(OR, 0.08)); fill.addColorStop(1, c(OR, 0.22));
  g.fillStyle = fill; g.beginPath(); g.ellipse(ox, oy, sRx, sRy, 0, 0, Math.PI * 2); g.fill();
  // holo scanlines inside the body
  g.save(); g.clip(); g.fillStyle = c(HOT, 0.07);
  const off = (t * 60) % 6; for (let y = oy - sRy - 6 + off; y < oy + sRy; y += 6) g.fillRect(ox - sRx, Math.round(y), sRx * 2, 1.5);
  g.restore();
  // hidden lines
  g.setLineDash([3, 5]); g.lineWidth = 1;
  g.strokeStyle = c(OR, 0.22); g.stroke(bLat); g.strokeStyle = c(TEAL, 0.2); g.stroke(bMer);
  g.setLineDash([]);
  // limbs behind the body first
  const limbs = drawLimbs(g, geo, pr, false, sRx, sRy, ox, oy);
  // front lines
  g.lineWidth = 1.3; g.strokeStyle = c(OR, 0.78); g.stroke(fLat);
  g.lineWidth = 1.1; g.strokeStyle = c(TEAL, 0.7); g.stroke(fMer);
  // rim (fresnel)
  g.lineWidth = 2.4; g.strokeStyle = c(HOT, 0.75); g.beginPath(); g.ellipse(ox, oy, sRx, sRy, 0, 0, Math.PI * 2); g.stroke();
  g.lineWidth = 7; g.strokeStyle = c(OR, 0.16); g.stroke();
  // the scan slice
  if (opt.scanY != null && opt.scanY > by - ry && opt.scanY < by + ry) {
    const yy = opt.scanY, kr = Math.sqrt(1 - ((yy - by) / ry) ** 2);
    const sp = new Path2D(); for (let k = 0; k <= 48; k++) { const l = k / 48 * Math.PI * 2, [px, py] = P(rx * kr * Math.cos(l), yy, rz * kr * Math.sin(l)); k ? sp.lineTo(px, py) : sp.moveTo(px, py); }
    g.fillStyle = c(OR, 0.22); g.fill(sp); g.lineWidth = 2.2; g.strokeStyle = c(WHITE, 0.95); g.stroke(sp);
    g.save(); g.clip(sp); g.strokeStyle = c(OR, 0.5); g.lineWidth = 1; g.beginPath(); const [qx, qy] = P(0, yy, 0);
    for (let k = -30; k <= 30; k++) { g.moveTo(qx + k * 9 - 60, qy - 60); g.lineTo(qx + k * 9 + 60, qy + 60); } g.stroke(); g.restore();
  }
  // eyes: filled amber shapes on the surface
  for (const e of geo.eyes) {
    const ex = e.x, ey = e.y, ep = new Path2D(); let v = 0;
    for (let k = 0; k <= 28; k++) { const a = k / 28 * Math.PI * 2, x = ex + e.rx * Math.cos(a), y = ey + e.ry * Math.sin(a), [px, py, d] = P(x, y, surfZ(x, y) + 0.6); k ? ep.lineTo(px, py) : ep.moveTo(px, py); }
    v = nvis(ex, ey, surfZ(ex, ey));
    if (v) {
      g.globalCompositeOperation = 'source-over';
      g.fillStyle = 'rgba(40,14,4,0.85)'; g.fill(ep);
      g.globalCompositeOperation = 'lighter';
      g.fillStyle = c(OR, 0.55); g.fill(ep);
      g.save(); g.clip(ep); g.strokeStyle = c(HOT, 0.5); g.lineWidth = 1; g.beginPath();
      const [qx, qy] = P(ex, ey, surfZ(ex, ey)); for (let k = -8; k <= 8; k++) { g.moveTo(qx - 40, qy + k * 6 - 20); g.lineTo(qx + 40, qy + k * 6 + 20); } g.stroke(); g.restore();
      g.lineWidth = 2; g.strokeStyle = c(HOT, 1); g.stroke(ep);
      if (e.ry > 3) { const hx = ex + e.rx * 0.3, hy = ey - e.ry * 0.4, [px, py] = P(hx, hy, surfZ(hx, hy) + 1); g.fillStyle = c(WHITE, 1); g.beginPath(); g.arc(px, py, 5.5, 0, 7); g.fill();
        const gx2 = ex - e.rx * 0.28, gy2 = ey + e.ry * 0.34, [qx2, qy2] = P(gx2, gy2, surfZ(gx2, gy2) + 1); g.beginPath(); g.arc(qx2, qy2, 2.4, 0, 7); g.fill(); }
    } else { g.setLineDash([3, 4]); g.lineWidth = 1.2; g.strokeStyle = c(OR, 0.35); g.stroke(ep); g.setLineDash([]); }
  }
  drawLimbs(g, geo, pr, true, sRx, sRy, ox, oy);
  // halo wheel
  const h = geo.halo, segF = new Path2D(), segB = new Path2D(), rings = [new Path2D(), new Path2D(), new Path2D()];
  const hc = haloPt(h, 0, 0), hcP = P(...hc);
  for (const [i, r] of [[0, h.R - h.T], [1, h.R + h.T], [2, h.R]]) {
    pts.length = 0; vis.length = 0;
    for (let k = 0; k <= 48; k++) { const a = k / 48 * Math.PI * 2, q = haloPt(h, a, r), p = P(...q); pts.push(p); vis.push(p[2] > hcP[2] - 6); }
    split(pts, vis, i < 2 ? segF : rings[2], i < 2 ? segB : rings[1]);
  }
  g.setLineDash([3, 4]); g.lineWidth = 1; g.strokeStyle = c(OR, 0.3); g.stroke(segB); g.setLineDash([]);
  g.lineWidth = 1.6; g.strokeStyle = c(HOT, 0.95); g.stroke(segF);
  g.lineWidth = 1; g.strokeStyle = c(TEAL, 0.5); g.stroke(rings[2]);
  const knobs = [];
  for (let i = 0; i < 8; i++) {
    const a = h.angle + i * Math.PI / 4, q = haloPt(h, a, 40.8), p = P(...q), front = p[2] > hcP[2] - 2;
    g.lineWidth = front ? 1.6 : 1; g.strokeStyle = c(front ? TEAL : TEAL, front ? 0.9 : 0.35); g.setLineDash(front ? [] : [3, 3]);
    g.beginPath(); g.moveTo(hcP[0], hcP[1]); g.lineTo(p[0], p[1]); g.stroke(); g.setLineDash([]);
    const kr = 7.4 * s;
    g.fillStyle = c(OR, front ? 0.35 : 0.12); g.beginPath(); g.arc(p[0], p[1], kr, 0, 7); g.fill();
    g.lineWidth = front ? 1.8 : 1; g.strokeStyle = c(i === 0 ? WHITE : HOT, front ? 0.95 : 0.4); g.stroke();
    g.lineWidth = 1; g.strokeStyle = c(TEAL, front ? 0.6 : 0.25); g.beginPath(); g.ellipse(p[0], p[1], kr, kr * 0.35, 0, 0, 7); g.stroke();
    knobs.push(p);
  }
  g.fillStyle = c(OR, 0.5); g.beginPath(); g.arc(hcP[0], hcP[1], 7.7 * s, 0, 7); g.fill(); g.lineWidth = 2; g.strokeStyle = c(WHITE, 0.95); g.stroke();
  g.restore();
  return { P, ox, oy, sRx, sRy, hub: hcP, knobs, limbs, surfZ };
}
function drawLimbs(g, geo, pr, frontPass, sRx, sRy, ox, oy) {
  const { P, s } = pr, out = [];
  const zA = [11, 9], zH = [20, 16];
  const behind = (p) => p[2] < 0 && ((p[0] - ox) / sRx) ** 2 + ((p[1] - oy) / sRy) ** 2 < 1;
  geo.arms.forEach((a, i) => {
    const A = P(a.a.x, a.a.y, zA[i]), Bp = P(a.b.x, a.b.y, zH[i]); const hid = behind(Bp);
    out.push(Bp);
    if (hid === frontPass) return;
    const dx = Bp[0] - A[0], dy = Bp[1] - A[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l * a.r * s, ny = dx / l * a.r * s;
    g.setLineDash(hid ? [3, 4] : []); g.lineWidth = 1.3; g.strokeStyle = c(TEAL, hid ? 0.3 : 0.85);
    g.beginPath(); g.moveTo(A[0] + nx, A[1] + ny); g.lineTo(Bp[0] + nx, Bp[1] + ny); g.moveTo(A[0] - nx, A[1] - ny); g.lineTo(Bp[0] - nx, Bp[1] - ny); g.stroke();
    g.strokeStyle = c(OR, hid ? 0.25 : 0.7); g.beginPath();
    for (const k of [0.3, 0.55, 0.8]) { const x = lerp(A[0], Bp[0], k), y = lerp(A[1], Bp[1], k); g.ellipse(x, y, Math.hypot(nx, ny), Math.hypot(nx, ny) * 0.35, Math.atan2(ny, nx), 0, Math.PI * 2); }
    g.stroke(); g.setLineDash([]);
    sphere(g, Bp[0], Bp[1], 10 * s, hid, i);
  });
  if (frontPass) geo.feet.forEach((f, i) => { const p = P(f.x, f.y + geo.body.y * 0, [25, 22][i]); sphere(g, p[0], p[1], f.r * s, false, i + 2); });
  return out;
}
function sphere(g, x, y, r, hid, seed) {
  g.setLineDash(hid ? [3, 4] : []);
  g.fillStyle = c(OR, hid ? 0.06 : 0.16); g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
  g.lineWidth = 1.6; g.strokeStyle = c(HOT, hid ? 0.3 : 0.9); g.stroke();
  g.lineWidth = 1; g.strokeStyle = c(TEAL, hid ? 0.25 : 0.7); g.beginPath(); g.ellipse(x, y, r, r * 0.32, 0, 0, 7); g.moveTo(x + r * 0.45, y); g.ellipse(x, y, r * 0.45, r, 0, 0, 7); g.stroke();
  g.setLineDash([]);
}

// callouts: dot on the anchor, a 45 deg elbow leader to the label row, a rule, then the label types on
export function callout(g, t, t0, ax, ay, ly, side, title, value, col = OR, alpha = 1) {
  const k = t - t0; if (k <= 0 || alpha <= 0) return;
  g.save(); g.globalAlpha = alpha;
  const kl = E.out(clamp(k / 0.24));
  g.strokeStyle = c(col, 0.95); g.lineWidth = 1.4; g.beginPath(); g.arc(ax, ay, 6 + 12 * (1 - kl), 0, 7); g.stroke();
  g.fillStyle = c(HOT, 1); g.fillRect(ax - 2, ay - 2, 4, 4);
  const dy = ly - ay, ebx = ax + side * Math.abs(dy), eby = ly, L1 = Math.hypot(ebx - ax, dy), L2 = 190, d = kl * (L1 + L2);
  g.lineWidth = 1.2; g.strokeStyle = c(col, 0.9); g.beginPath(); g.moveTo(ax, ay);
  if (d <= L1) g.lineTo(lerp(ax, ebx, d / L1), lerp(ay, eby, d / L1)); else { g.lineTo(ebx, eby); g.lineTo(ebx + side * (d - L1), eby); }
  g.stroke();
  if (d > L1 + L2 * 0.98) { g.fillStyle = c(col, 1); g.fillRect(ebx + side * L2 - (side > 0 ? 0 : 6), eby - 2, 6, 4); }
  if (k > 0.12) {
    const n1 = Math.ceil(clamp((k - 0.12) / 0.22) * title.length), n2 = Math.ceil(clamp((k - 0.2) / 0.3) * value.length);
    const tx = ebx + side * 10;
    g.textAlign = side > 0 ? 'left' : 'right';
    font(g, 700, 18, 'cond', 3); g.fillStyle = c(HOT, 1); g.fillText(title.slice(0, n1), tx, eby - 8);
    mono(g, value.slice(0, n2), tx, eby + 18, 11, TEAL, 0.95, 500, 0.5);
    if (n2 < value.length && Math.floor(t * 20) % 2) { const w = g.measureText(value.slice(0, n2)).width; g.fillStyle = c(OR, 1); g.fillRect(tx + side * (w + 2) - (side > 0 ? 0 : 7), eby + 8, 7, 12); }
    g.textAlign = 'left';
  }
  g.restore();
}
