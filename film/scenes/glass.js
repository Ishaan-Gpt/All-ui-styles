// 03 glass: Glassmorphism. t 7.5 -> 10.5 (transition into 04 neumorph in [9.9, 10.5)). Canvas 2D.
// A frosted music/weather desktop floating over a saturated colour field that breathes to the track. Every pane is a
// real backdrop blur of what is behind it (the field, then the panes behind it: four snapshot tiers), saturation
// boosted, with a white wash, baked noise, a 1 px inner light border that follows the moving light, a glass bevel band
// and a soft blue-black shadow. Moovi is a stack of three frosted panes (a milky back pane, the body pane, a face pane)
// with smoked-glass eyes and a frosted halo wheel with glass-bead knobs; the panes separate in depth as the camera slides.
//
// Five ideas (hero): 1 a static frosted dashboard  2 staggered card fly-in  3 Moovi as album art (sticker)
//   4 Moovi as a stack of frosted panes inside a full glass desktop whose colour field breathes to the music (BUILT)
//   5 the light source moves across the glass world and every border and sheen follows it (BUILT, as the light)
// Moovi's action: 1 wave  2 halo spin  3 plays the album  4 taps a frosted play puck by his hand: the puck dips on a
//   spring, a light ripple runs through all the glass, play morphs to pause, EQ + progress start, the field pulses
//   on every beat, his halo ticks on the beat (BUILT)  5 wipes the frost off a pane (kept)
// Transition out: 1 crossfade (banned) 2 shatter (cliche) 3 frost thickens to white (fog frame) 4 panes laminate
//   5 the frost sheet sweeping across (built, dropped: too close to logged frost and glass-rod devices)
//   6 THE GLASS DOORS: the glass world splits behind Moovi into two frosted slabs that slide apart, revealing the soft-UI
//   room; Moovi stays, his panes laminate and the frost fills to opaque soft plastic: his extruded self (BUILT)
import { W, H, TL, NEXT, ANCHOR, clamp, lerp, inv, smooth, E, bez, kf, noise1, rand, grain, layer, rr,
  mooviGeom, mooviLife, mooviPath, haloPath, haloAngle, drawMooviEyes } from '../core.js';
import { icon, sunCloud, txt, W100, W72, W48, W30, bakeArt, bakeNoise, bakeAvatar } from './glass/ui.js';

const T0 = TL.glass[0], T1 = TL.glass[1], TX = T1 - 0.6, TAP = 8.5, NX = NEXT.glass;
const CX = 960, CY = 590;
let A = null; // baked

// ---------------- camera + light ----------------
function cam(t) {
  const k = inv(6.9, T1, t);
  const orbitX = lerp(170, -210, 0.3 * k + 0.7 * smooth(k)), orbitY = lerp(24, -22, smooth(k));
  const zM = t < T0 ? 1 - 0.006 * (T0 - t) : 1 + 0.055 * Math.sin(Math.PI * E.inOut(inv(T0, 9.95, t)));
  const la = lerp(-2.55, -0.75, bez(0.4, 0, 0.3, 1)(inv(6.9, T1, t))); // light direction (from) angle, screen space
  return { orbitX, orbitY, zM, L: [Math.cos(la), Math.sin(la)] };
}
const xf = (c, p, dx = 0, dy = 0, ks = 1) => { const z = (1 + (c.zM - 1) * p) * ks; return [z, 0, 0, z, CX * (1 - z) + (p - 1) * c.orbitX + dx, CY * (1 - z) + (p - 1) * c.orbitY + dy]; };
const mxf = (X, s) => [X[0] * s, 0, 0, X[3] * s, X[4] + X[0] * ANCHOR.x, X[5] + X[3] * ANCHOR.y]; // Moovi units -> screen
const scr = (X, x, y) => [X[0] * x + X[4], X[3] * y + X[5]];
const playing = (t) => smooth(inv(TAP + 0.02, TAP + 0.12, t));
const beatPulse = (t) => t < TAP ? 0 : playing(t) * Math.exp(-(((t - TAP) / 0.5) % 1) * 5);
const PUCK = { x: 1300, y: 532, r: 50 };

// ---------------- panes ----------------
function rrPath(o) { const p = new Path2D(); p.roundRect(o.x, o.y, o.w, o.h, o.r); return p; }
const FAR = [{ x: 560, y: 252, w: 560, h: 640, r: 48 }, { x: 1180, y: 118, w: 560, h: 330, r: 40 }, { x: 70, y: 128, w: 400, h: 230, r: 36 }];
const NAV = { x: 120, y: 38, w: 1680, h: 78, r: 39 }, MUS = { x: 150, y: 226, w: 450, h: 552, r: 40 },
  WEA = { x: 1330, y: 212, w: 440, h: 344, r: 40 }, FOC = { x: 1330, y: 580, w: 440, h: 250, r: 40 }, DOCK = { x: 708, y: 930, w: 504, h: 92, r: 30 };
const CARDS = [NAV, MUS, WEA, FOC, DOCK];
for (const o of [...FAR, ...CARDS]) o.path = rrPath(o);

// draw one frosted pane: path in world coords under transform X; bb = world bbox [x,y,w,h]
function pane(M, path, X, bb, o, st) {
  const [sx, sy] = scr(X, bb[0], bb[1]), sw = bb[2] * X[0], sh = bb[3] * X[3], cx = sx + sw / 2, cy = sy + sh / 2, R = Math.hypot(sw, sh) / 2;
  const L = st.L, lx = L[0], ly = L[1];
  M.save(); M.setTransform(...X); M.clip(path); M.setTransform(1, 0, 0, 1, 0, 0);
  { const fw = o.frost.width / W, fh = o.frost.height / H, x0 = Math.max(0, Math.floor(sx - 4)), y0 = Math.max(0, Math.floor(sy - 4)),
      x1 = Math.min(W, Math.ceil(sx + sw + 4)), y1 = Math.min(H, Math.ceil(sy + sh + 4));
    if (x1 > x0 && y1 > y0) M.drawImage(o.frost, x0 * fw, y0 * fh, (x1 - x0) * fw, (y1 - y0) * fh, x0, y0, x1 - x0, y1 - y0); }
  if (o.tint) { M.fillStyle = o.tint; M.fillRect(sx, sy, sw, sh); }
  const wg = M.createLinearGradient(cx + lx * R, cy + ly * R, cx - lx * R, cy - ly * R);
  wg.addColorStop(0, `rgba(255,255,255,${o.wash[0]})`); wg.addColorStop(1, `rgba(255,255,255,${o.wash[1]})`);
  M.fillStyle = wg; M.fillRect(sx, sy, sw, sh);
  M.globalAlpha = o.noise ?? 0.05; M.fillStyle = st.noisePat; M.fillRect(sx, sy, sw, sh); M.globalAlpha = 1;
  // the sheen: a diagonal band of light sliding across all glass once
  if (st.sheen > -500 && st.sheen < 2500) {
    const nx = 0.92, ny = 0.39, b = 170, g = M.createLinearGradient(st.sheen - nx * b, 540 - ny * b, st.sheen + nx * b, 540 + ny * b);
    g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.42, 'rgba(255,255,255,0.10)'); g.addColorStop(0.5, `rgba(255,255,255,${0.26 * (o.sheenK ?? 1)})`);
    g.addColorStop(0.56, 'rgba(255,255,255,0.08)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    M.fillStyle = g; M.fillRect(sx, sy, sw, sh);
  }
  // the tap ripple: a ring of light running through the glass
  if (st.rip) {
    const { x, y, r, a } = st.rip, g = M.createRadialGradient(x, y, Math.max(0, r - 70), x, y, r + 50);
    g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.55, `rgba(225,240,255,${a})`); g.addColorStop(0.62, `rgba(255,255,255,${a * 1.2})`); g.addColorStop(1, 'rgba(255,255,255,0)');
    M.fillStyle = g; M.fillRect(sx, sy, sw, sh);
  }
  if (o.mask) { M.restore(); return; }
  // bevel band + 1 px inner light border (inside the clip: only the inner half of each stroke shows)
  M.setTransform(...X);
  const s = 1 / X[0], wcx = bb[0] + bb[2] / 2, wcy = bb[1] + bb[3] / 2, wr = Math.hypot(bb[2], bb[3]) / 2;
  const bg = M.createLinearGradient(wcx + lx * wr, wcy + ly * wr, wcx - lx * wr, wcy - ly * wr);
  bg.addColorStop(0, 'rgba(255,255,255,0.20)'); bg.addColorStop(0.4, 'rgba(255,255,255,0.03)'); bg.addColorStop(0.75, 'rgba(255,255,255,0.0)'); bg.addColorStop(1, 'rgba(255,255,255,0.10)');
  M.lineWidth = (o.bevel ?? 14) * s; M.strokeStyle = bg; M.stroke(path);
  const lg = M.createLinearGradient(wcx + lx * wr, wcy + ly * wr, wcx - lx * wr, wcy - ly * wr), ba = o.border ?? 1;
  lg.addColorStop(0, `rgba(255,255,255,${0.95 * ba})`); lg.addColorStop(0.16, `rgba(255,255,255,${0.6 * ba})`); lg.addColorStop(0.45, `rgba(255,255,255,${0.14 * ba})`);
  lg.addColorStop(0.75, `rgba(255,255,255,${0.07 * ba})`); lg.addColorStop(1, `rgba(255,255,255,${0.34 * ba})`);
  M.lineWidth = 2.2 * s; M.strokeStyle = lg; M.stroke(path);
  M.restore();
}
// soft drop shadows for a tier (1/4-res mask, blurred, tinted), drawn before the tier's snapshot
function shadows(M, items, blur, dx, dy, alpha) {
  const [sc, sg] = layer('glass-sh', 480, 270); sg.clearRect(0, 0, 480, 270); sg.fillStyle = '#000';
  for (const [p, X] of items) { sg.setTransform(X[0] / 4, 0, 0, X[3] / 4, X[4] / 4, X[5] / 4); sg.fill(p); }
  const [s2, g2] = layer('glass-sh2', 480, 270); g2.clearRect(0, 0, 480, 270); g2.filter = `blur(${blur}px)`; g2.drawImage(sc, 0, 0);
  g2.filter = 'none'; g2.globalCompositeOperation = 'source-in'; g2.fillStyle = 'rgb(8,8,44)'; g2.fillRect(0, 0, 480, 270);
  M.save(); M.globalAlpha = alpha; M.drawImage(s2, dx, dy, W, H); M.restore();
}
// seamless edges for compound shapes (Moovi, halo): band = mask minus the mask shifted toward the light
const RW = 860, RH = 840;
function rims(M, path, X, L, list) {
  const ox = Math.floor(X[4] - X[0] * 116), oy = Math.floor(X[5] - X[3] * 150);
  const [a, ag] = layer('glass-rA', RW, RH); ag.clearRect(0, 0, RW, RH); ag.setTransform(X[0], 0, 0, X[3], X[4] - ox, X[5] - oy); ag.fillStyle = '#fff'; ag.fill(path);
  const [b, bg] = layer('glass-rB', RW, RH);
  for (const [d, al, dx, dy, col] of list) {
    bg.globalCompositeOperation = 'source-over'; bg.clearRect(0, 0, RW, RH); bg.drawImage(a, 0, 0);
    bg.globalCompositeOperation = 'destination-out'; bg.drawImage(a, -dx * d, -dy * d);
    if (col) { bg.globalCompositeOperation = 'source-in'; bg.fillStyle = col; bg.fillRect(0, 0, RW, RH); }
    M.save(); M.setTransform(1, 0, 0, 1, 0, 0); M.globalAlpha = al; M.drawImage(b, ox, oy); M.restore();
  }
}
const rimSpec = (L, k = 1, bev = 1) => [[2.4, 1.0 * k, L[0], L[1]], [1.2, 0.7 * k, L[0], L[1]], [1.7, 0.42 * k, -L[0], -L[1]],
  [8, 0.1 * bev, L[0], L[1]], [18, 0.07 * bev, L[0], L[1]], [2.5, 0.2 * k, 0, 1, 'rgb(20,24,80)']];
function soften(src, name, w, h, blur, sat = 1, br = 1) {
  const [s, sg] = layer(name, w, h); sg.fillStyle = '#1a1450'; sg.fillRect(0, 0, w, h);
  sg.filter = `blur(${blur}px) saturate(${sat}) brightness(${br})`; sg.drawImage(src, 0, 0, w, h); sg.filter = 'none'; return s;
}
// backdrop snapshot: the composite so far, downsampled, blurred and saturation-boosted
function snap(src, name, w, h, blur, sat = 1.6, br = 1.04) {
  const [q, qg] = layer('glass-q', 480, 270); qg.imageSmoothingQuality = 'low'; qg.drawImage(src, 0, 0, 480, 270);
  const [s, sg] = layer(name, w, h); sg.fillStyle = '#1a1450'; sg.fillRect(0, 0, w, h);
  sg.filter = `blur(${blur}px) saturate(${sat}) brightness(${br})`; sg.drawImage(q, 0, 0, w, h); sg.filter = 'none';
  return s;
}

// ---------------- the colour field ----------------
const BLOBS = [[300, 250, 560, '112,64,255'], [1530, 290, 600, '47,107,255'], [1130, 860, 520, '255,61,154'], [410, 880, 440, '255,128,86'],
  [1760, 880, 450, '25,195,201'], [940, 190, 330, '150,206,255'], [760, 570, 470, '70,30,170'], [1350, 600, 300, '255,90,190']];
function field(t, c) {
  const [b, g] = layer('glass-bg', 480, 270);
  const X = xf(c, 0.3); g.setTransform(X[0] / 4, 0, 0, X[3] / 4, X[4] / 4, X[5] / 4);
  const bgr = g.createLinearGradient(0, 0, 0, H); bgr.addColorStop(0, '#121848'); bgr.addColorStop(1, '#080A24');
  g.fillStyle = bgr; g.fillRect(-400, -300, W + 800, H + 600);
  const pulse = beatPulse(t);
  BLOBS.forEach(([x, y, r, col], i) => {
    const px = x + noise1(t * 0.22, i) * 110, py = y + noise1(t * 0.2, i + 20) * 80;
    const pr = r * (1 + 0.07 * noise1(t * 0.45, i + 40) + 0.09 * pulse * (i % 2 ? 1 : 0.6));
    const gr = g.createRadialGradient(px, py, 0, px, py, pr);
    gr.addColorStop(0, `rgba(${col},0.95)`); gr.addColorStop(0.45, `rgba(${col},0.55)`); gr.addColorStop(1, `rgba(${col},0)`);
    g.fillStyle = gr; g.fillRect(px - pr, py - pr, pr * 2, pr * 2);
  });
  return b;
}

// ---------------- content ----------------
function farContent(M, X, t) {
  M.save(); M.setTransform(...X);
  const f2 = FAR[1]; txt(M, 'WEEK 12', f2.x + 30, f2.y + 44, 13, 600, W48, { ls: 3 });
  for (let r = 0; r < 4; r++) for (let q = 0; q < 7; q++) {
    M.fillStyle = (r * 7 + q) === 16 ? 'rgba(255,255,255,0.55)' : 'rgba(255,255,255,0.16)';
    M.beginPath(); M.arc(f2.x + 50 + q * 70, f2.y + 90 + r * 56, (r * 7 + q) === 16 ? 15 : 4, 0, 7); M.fill();
  }
  const f3 = FAR[2]; txt(M, 'Kelo', f3.x + 30, f3.y + 50, 20, 600, W48); txt(M, '2 new notes', f3.x + 30, f3.y + 78, 15, 500, W30);
  M.fillStyle = 'rgba(255,255,255,0.12)'; rr(M, f3.x + 30, f3.y + 104, 260, 10, 5); M.fill(); rr(M, f3.x + 30, f3.y + 126, 180, 10, 5); M.fill();
  const f1 = FAR[0];
  txt(M, 'ROOMS \u00b7 4 LIVE', f1.x + 34, f1.y + 586, 12, 650, W30, { ls: 2.4 });
  for (let i = 0; i < 5; i++) { M.fillStyle = `rgba(255,255,255,${0.12 + 0.04 * (i % 2)})`; M.beginPath(); M.arc(f1.x + 50 + i * 30, f1.y + 616, 13, 0, 7); M.fill(); M.strokeStyle = 'rgba(255,255,255,0.25)'; M.lineWidth = 1; M.stroke(); }
  M.fillStyle = 'rgba(255,255,255,0.12)'; rr(M, f1.x + f1.w - 150, f1.y + 600, 116, 30, 15); M.fill(); txt(M, 'Join', f1.x + f1.w - 92, f1.y + 620, 14, 600, W48, { align: 'center' });
  M.restore();
}
function navContent(M, X, t) {
  const o = NAV; M.save(); M.setTransform(...X);
  icon(M, 'mark', o.x + 46, o.y + 39, 26, W100, 2);
  txt(M, 'Plaza', o.x + 72, o.y + 48, 25, 650, W100, { ls: -0.3 });
  const tabs = ['Home', 'Mixes', 'Rooms', 'Live']; let x = o.x + 236;
  tabs.forEach((s, i) => {
    M.font = `500 18px ${'"Inter Tight"'}`; const w = M.measureText(s).width;
    if (i === 0) { M.fillStyle = 'rgba(255,255,255,0.17)'; rr(M, x - 20, o.y + 17, w + 40, 44, 22); M.fill(); M.strokeStyle = 'rgba(255,255,255,0.42)'; M.lineWidth = 1; M.stroke(); }
    txt(M, s, x, o.y + 45, 18, i === 0 ? 600 : 500, i === 0 ? W100 : W72);
    if (s === 'Live') { const a = 0.55 + 0.45 * Math.sin(t * 6); M.fillStyle = `rgba(255,112,92,${a})`; M.beginPath(); M.arc(x + w + 12, o.y + 33, 4.5, 0, 7); M.fill(); }
    x += w + 64;
  });
  M.fillStyle = 'rgba(255,255,255,0.10)'; rr(M, o.x + 1030, o.y + 17, 320, 44, 22); M.fill(); M.strokeStyle = 'rgba(255,255,255,0.32)'; M.lineWidth = 1; M.stroke();
  icon(M, 'search', o.x + 1058, o.y + 39, 20, W72, 2); txt(M, 'Search mixes, rooms', o.x + 1080, o.y + 45, 17, 500, W48);
  txt(M, '⌘K', o.x + 1328, o.y + 45, 14, 600, W30, { align: 'right' });
  icon(M, 'bell', o.x + 1404, o.y + 39, 24, W100, 2);
  M.fillStyle = '#FF6F5B'; M.beginPath(); M.arc(o.x + 1415, o.y + 28, 9, 0, 7); M.fill(); txt(M, '3', o.x + 1415, o.y + 32.5, 12, 700, '#fff', { align: 'center' });
  txt(M, '10:24', o.x + 1462, o.y + 46, 18, 600, W72);
  M.drawImage(A.avatar, o.x + 1600, o.y + 17, 44, 44); M.strokeStyle = 'rgba(255,255,255,0.7)'; M.lineWidth = 1.5; M.beginPath(); M.arc(o.x + 1622, o.y + 39, 23, 0, 7); M.stroke();
  M.fillStyle = '#4BE3A0'; M.beginPath(); M.arc(o.x + 1638, o.y + 56, 5, 0, 7); M.fill(); M.strokeStyle = 'rgba(20,20,60,0.5)'; M.lineWidth = 1.5; M.stroke();
  M.restore();
}
const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
function musicContent(M, X, t) {
  const o = MUS, x0 = o.x, y0 = o.y, pl = playing(t); M.save(); M.setTransform(...X);
  txt(M, 'NOW PLAYING', x0 + 28, y0 + 44, 13, 650, W48, { ls: 2.6 });
  for (let i = 0; i < 4; i++) { // live EQ
    const h = 4 + (pl * (0.5 + 0.5 * Math.sin(t * (9 + i * 2.3) + i * 1.7)) * (0.6 + 0.4 * beatPulse(t))) * 12;
    M.fillStyle = pl > 0.1 ? '#9FE6FF' : W30; rr(M, x0 + 160 + i * 6, y0 + 44 - h, 3.2, h, 1.6); M.fill();
  }
  icon(M, 'more', x0 + o.w - 40, y0 + 39, 24, W72, 2);
  // album art (opaque content sitting on the glass) with its own light edge
  const ax = x0 + 28, ay = y0 + 62, aw = o.w - 56, ah = 272, bs = 1 + 0.012 * beatPulse(t);
  M.save(); M.translate(ax + aw / 2, ay + ah / 2); M.scale(bs, bs); M.translate(-(ax + aw / 2), -(ay + ah / 2));
  rr(M, ax, ay, aw, ah, 24); M.save(); M.clip(); M.drawImage(A.art, ax, ay, aw, ah);
  const rg = M.createLinearGradient(ax, ay, ax + aw * 0.6, ay + ah); rg.addColorStop(0, 'rgba(255,255,255,0.22)'); rg.addColorStop(0.35, 'rgba(255,255,255,0)'); M.fillStyle = rg; M.fillRect(ax, ay, aw, ah);
  M.restore(); M.strokeStyle = 'rgba(255,255,255,0.3)'; M.lineWidth = 1; M.stroke(); M.restore();
  M.fillStyle = 'rgba(10,8,40,0.35)'; rr(M, ax + aw - 74, ay + 14, 60, 24, 12); M.fill(); txt(M, 'HI-FI', ax + aw - 44, ay + 31, 11, 700, W100, { align: 'center', ls: 1.5 });
  txt(M, 'Tovel Nights', x0 + 28, y0 + 376, 30, 650, W100, { ls: -0.4 });
  icon(M, 'heart', x0 + o.w - 44, y0 + 366, 26, pl > 0.5 ? '#FF7DB0' : W72, 2, pl > 0.5 ? 1 : 0);
  txt(M, 'Brisk & Kelo · Plaza Sessions', x0 + 28, y0 + 405, 18, 500, W72);
  const el = 72 + Math.max(0, t - TAP) * pl, tot = 220, pw = o.w - 56, fx = x0 + 28 + pw * (el / tot);
  M.fillStyle = 'rgba(255,255,255,0.22)'; rr(M, x0 + 28, y0 + 432, pw, 5, 2.5); M.fill();
  M.fillStyle = 'rgba(255,255,255,0.95)'; rr(M, x0 + 28, y0 + 432, fx - x0 - 28, 5, 2.5); M.fill();
  M.save(); M.shadowColor = 'rgba(160,220,255,0.9)'; M.shadowBlur = 10; M.beginPath(); M.arc(fx, y0 + 434.5, 7, 0, 7); M.fill(); M.restore();
  txt(M, fmt(el), x0 + 28, y0 + 462, 14, 600, W48); txt(M, '-' + fmt(tot - el), x0 + o.w - 28, y0 + 462, 14, 600, W48, { align: 'right' });
  const cy = y0 + 506;
  icon(M, 'shuffle', x0 + 62, cy, 22, W48, 2); icon(M, 'prev', x0 + 142, cy, 28, W100); icon(M, 'next', x0 + 308, cy, 28, W100); icon(M, 'plus', x0 + 388, cy, 22, W48, 2);
  M.fillStyle = 'rgba(255,255,255,0.20)'; M.beginPath(); M.arc(x0 + 225, cy, 32, 0, 7); M.fill(); M.strokeStyle = 'rgba(255,255,255,0.55)'; M.lineWidth = 1.2; M.stroke();
  M.globalAlpha = 1 - pl; icon(M, 'play', x0 + 227, cy, 26, W100); M.globalAlpha = pl; icon(M, 'pause', x0 + 225, cy, 26, W100); M.globalAlpha = 1;
  M.restore();
}
function weatherContent(M, X, t) {
  const o = WEA, x0 = o.x, y0 = o.y; M.save(); M.setTransform(...X);
  icon(M, 'pin', x0 + 38, y0 + 42, 18, W100, 2); txt(M, 'Nimo Bay', x0 + 56, y0 + 50, 25, 650, W100, { ls: -0.3 });
  txt(M, 'Tue · 10:24 · Updated now', x0 + 28, y0 + 78, 15, 500, W48);
  // temperature rolls 22 -> 23 as the light crosses
  const rk = E.outBack(inv(9.3, 9.5, t));
  M.save(); M.beginPath(); M.rect(x0 + 14, y0 + 92, 220, 104); M.clip();
  txt(M, '22°', x0 + 22, y0 + 180 - rk * 104, 104, 300, W100, { ls: -4 }); txt(M, '23°', x0 + 22, y0 + 284 - rk * 104, 104, 300, W100, { ls: -4 });
  M.restore();
  sunCloud(M, x0 + 336, y0 + 132, 118, t);
  txt(M, 'Mostly clear', x0 + 28, y0 + 218, 18, 500, W72); txt(M, 'H 24°   L 16°', x0 + o.w - 28, y0 + 218, 16, 600, W48, { align: 'right' });
  M.fillStyle = 'rgba(255,255,255,0.22)'; M.fillRect(x0 + 28, Math.round(y0 + 238) + 0.5 - 0.5, o.w - 56, 1);
  const L = ['Now', '11', '12', '13', '14'], I = ['sun', 'sun', 'cloud', 'rain', 'cloud'], T = ['22°', '23°', '21°', '19°', '18°'];
  for (let i = 0; i < 5; i++) {
    const cx = x0 + 28 + (o.w - 56) * (i + 0.5) / 5;
    if (i === 0) { M.fillStyle = 'rgba(255,255,255,0.14)'; rr(M, cx - 34, y0 + 248, 68, 86, 18); M.fill(); }
    txt(M, L[i], cx, y0 + 270, 13, 600, i ? W48 : W100, { align: 'center', ls: 0.5 });
    icon(M, I[i], cx, y0 + 293, 22, i === 0 ? '#FFE08A' : W100, 1.8);
    txt(M, T[i], cx, y0 + 324, 16, 650, W100, { align: 'center' });
  }
  M.restore();
}
function focusContent(M, X, t) {
  const o = FOC, x0 = o.x, y0 = o.y; M.save(); M.setTransform(...X);
  const ck = E.outBack(inv(9.0, 9.22, t));
  txt(M, 'Today', x0 + 28, y0 + 46, 22, 650, W100); txt(M, ck > 0.5 ? '2 left' : '3 left', x0 + 108, y0 + 46, 15, 500, W48);
  // a glass toggle, on
  const tx = x0 + o.w - 92; const tg = M.createLinearGradient(tx, 0, tx + 60, 0); tg.addColorStop(0, '#7CE0FF'); tg.addColorStop(1, '#9B8CFF');
  M.fillStyle = tg; rr(M, tx, y0 + 24, 62, 32, 16); M.fill(); M.strokeStyle = 'rgba(255,255,255,0.6)'; M.lineWidth = 1; M.stroke();
  M.fillStyle = '#fff'; M.save(); M.shadowColor = 'rgba(20,20,80,0.4)'; M.shadowBlur = 6; M.shadowOffsetY = 2; M.beginPath(); M.arc(tx + 46, y0 + 40, 12.5, 0, 7); M.fill(); M.restore();
  const rows = [['Studio session', '11:00'], ['Call Kelo', '12:30'], ['Plaza walk', '17:45']];
  rows.forEach(([a, b], i) => {
    const y = y0 + 98 + i * 50;
    if (i) { M.fillStyle = 'rgba(255,255,255,0.12)'; M.fillRect(x0 + 64, y - 27, o.w - 92, 1); }
    const done = i === 0 ? ck : 0;
    M.strokeStyle = 'rgba(255,255,255,0.6)'; M.lineWidth = 1.5; M.beginPath(); M.arc(x0 + 40, y - 6, 11, 0, 7); M.stroke();
    if (done > 0) { M.save(); M.translate(x0 + 40, y - 6); M.scale(done, done); M.fillStyle = 'rgba(255,255,255,0.95)'; M.beginPath(); M.arc(0, 0, 11, 0, 7); M.fill(); icon(M, 'check', 0, 0, 18, '#3A2A9A', 2.6); M.restore(); }
    txt(M, a, x0 + 64, y, 17, 550, done > 0.5 ? W48 : W100); txt(M, b, x0 + o.w - 28, y, 15, 600, W48, { align: 'right' });
    if (done > 0.5) { M.fillStyle = W48; M.fillRect(x0 + 64, y - 6, 122 * clamp((done - 0.5) * 2), 1.5); }
  });
  M.restore();
}
function dockContent(M, X, t) {
  const o = DOCK; M.save(); M.setTransform(...X);
  const ic = ['home', 'grid', 'note', 'chat', 'gear'];
  ic.forEach((n, i) => {
    const cx = o.x + 52 + i * 100, cy = o.y + 44, act = i === 2;
    M.fillStyle = act ? 'rgba(255,255,255,0.26)' : 'rgba(255,255,255,0.09)'; rr(M, cx - 31, cy - 31, 62, 62, 20); M.fill();
    M.strokeStyle = act ? 'rgba(255,255,255,0.6)' : 'rgba(255,255,255,0.2)'; M.lineWidth = 1; M.stroke();
    icon(M, n, cx, cy, 28, act ? W100 : W72, 2);
    if (act) { M.fillStyle = '#9FE6FF'; M.beginPath(); M.arc(cx, o.y + 84, 3, 0, 7); M.fill(); }
  });
  M.restore();
}

// ---------------- Moovi as stacked glass ----------------
function haloA(t) {
  const L1 = haloAngle(t, 1); if (t < TAP) return L1;
  const te = Math.min(t, 9.5);
  return L1 + (haloAngle(te, 2) - haloAngle(TAP, 2)) - (haloAngle(te, 1) - haloAngle(TAP, 1));
}
function mooviG(t) {
  const life = mooviLife(t);
  const pose = { point: kf(t, [[8.02, 0], [8.36, 1, E.outBack], [8.64, 1], [8.98, 0]]), wave: kf(t, [[9.12, 0], [9.36, 1], [9.66, 1], [9.92, 0]]) };
  const g = mooviGeom(t, { life, pose, halo: haloA(t) });
  const dip = kf(t, [[8.4, 0], [8.5, 1, E.in], [8.7, 0, E.out]]);
  g.hands[1].x += dip * 5; g.hands[1].y += dip * 2;
  return g;
}
function ringPath(g) {
  const h = g.halo, p = haloPath(g), R0 = h.R + h.T, R1 = h.R - h.T;
  p.moveTo(h.x + R0 * Math.cos(h.roll), h.y + R0 * Math.sin(h.roll)); p.ellipse(h.x, h.y, R0, R0 * h.tilt, h.roll, 0, Math.PI * 2, false);
  p.moveTo(h.x + R1 * Math.cos(h.roll), h.y + R1 * Math.sin(h.roll)); p.ellipse(h.x, h.y, R1, R1 * h.tilt, h.roll, 0, Math.PI * 2, true);
  return p;
}

// ---------------- render ----------------
async function setup() {
  A = { art: bakeArt(394, 272), noise: bakeNoise(256, 5), avatar: bakeAvatar(88) };
  const bok = new OffscreenCanvas(128, 128), bg = bok.getContext('2d'), r = bg.createRadialGradient(64, 64, 0, 64, 64, 62);
  r.addColorStop(0, 'rgba(235,245,255,0.16)'); r.addColorStop(0.7, 'rgba(235,245,255,0.10)'); r.addColorStop(1, 'rgba(235,245,255,0)');
  bg.fillStyle = r; bg.fillRect(0, 0, 128, 128); A.bok = bok;
}
function renderWorld(M, t, o = {}) {
  const c = cam(t), mc = M.canvas;
  const st = { L: c.L, noisePat: M.createPattern(A.noise, 'repeat'), sheen: lerp(-500, 2600, E.inOut(inv(8.95, 9.75, t))), rip: null };
  // tap ripple (screen space, from the puck)
  const XM = xf(c, 1), pk = scr(XM, PUCK.x, PUCK.y);
  if (t > TAP && t < TAP + 1.1) { const k = inv(TAP, TAP + 1.1, t); st.rip = { x: pk[0], y: pk[1], r: 40 + 1200 * E.out(k), a: 0.34 * Math.pow(1 - k, 1.4) }; }
  // 1) the colour field
  M.drawImage(field(t, c), 0, 0, W, H);
  // 2) far panes (milkiest)
  const XF = xf(c, 0.55);
  shadows(M, FAR.map(o => [o.path, XF]), 7, 0, 10, 0.35);
  const S1 = snap(mc, 'glass-s1', 120, 68, 1.6, 1.5, 1.08);
  for (const o of FAR) pane(M, o.path, XF, [o.x, o.y, o.w, o.h], { frost: S1, wash: [0.16, 0.06], border: 0.55, noise: 0.04, sheenK: 0.5, bevel: 10 }, st);
  farContent(M, XF, t);
  // 3) cards
  const XC = xf(c, 0.82);
  shadows(M, CARDS.map(o => [o.path, XC]), 8, 0, 18, 0.42);
  const S2 = snap(mc, 'glass-s2', 240, 135, 2.6, 1.7);
  for (const o of CARDS) pane(M, o.path, XC, [o.x, o.y, o.w, o.h], { frost: S2, wash: [0.2, 0.07] }, st);
  navContent(M, XC, t); musicContent(M, XC, t); weatherContent(M, XC, t); focusContent(M, XC, t); dockContent(M, XC, t);
  // 4) the play puck (in Moovi's plane)
  const dip = kf(t, [[8.42, 0], [8.5, 1, E.in], [8.78, 0, E.outBack]]);
  const pr = PUCK.r * (1 - 0.1 * dip), puck = new Path2D(); puck.arc(PUCK.x, PUCK.y, pr, 0, 7);
  shadows(M, [[puck, XM]], 7, 8, 18, 0.35);
  const S3p = snap(mc, 'glass-s3', 240, 135, 2.2, 1.7);
  pane(M, puck, XM, [PUCK.x - pr, PUCK.y - pr, pr * 2, pr * 2], { frost: S3p, wash: [0.32 + 0.25 * dip, 0.1], tint: `rgba(190,225,255,${0.1 + 0.2 * dip})`, bevel: 10 }, st);
  { // puck icon: play -> pause
    const pl = playing(t); M.save(); M.setTransform(...XM);
    M.globalAlpha = 1 - pl; icon(M, 'play', PUCK.x + 3, PUCK.y, 40 * (1 - 0.1 * dip), W100); M.globalAlpha = pl; icon(M, 'pause', PUCK.x, PUCK.y, 40 * (1 - 0.1 * dip), W100); M.restore();
  }
  if (!o.noMoovi) mooviGlass(M, mc, t, c, st, 0, 0);
  A.S5 = soften(o.noMoovi ? S3p : A.S4, 'glass-s5', 120, 68, 1.8, 0.9, 1.08);
  return { c, st };
}
// Moovi as stacked glass panes. T = target, src = the canvas whose content is behind him (for his frost).
// lam: the panes laminate into one (0..1); milk: the frost turns to opaque soft plastic (0..1), for the hand-over.
function mooviGlass(T, src, t, c, st, lam, milk) {
  const XM = xf(c, 1), g = mooviG(t), body = mooviPath(g), halo = ringPath(g), XMs = mxf(XM, ANCHOR.s), l = 1 - lam;
  const XB = mxf(xf(c, 1, (-0.11 * c.orbitX + 10) * l, (-0.11 * c.orbitY + 14) * l, 1 - 0.01 * l), ANCHOR.s);
  const XFc = mxf(xf(c, 1, (0.07 * c.orbitX - 3) * l, (0.07 * c.orbitY - 5) * l, 1.0), ANCHOR.s);
  const both = new Path2D(body); both.addPath(halo);
  shadows(T, [[body, XB], [halo, XB]], 9, 10, 26, 0.4 * (1 - milk));
  const S3 = snap(src, 'glass-s3', 240, 135, 2.2, 1.7);
  const S3m = soften(S3, 'glass-s3m', 120, 68, 1.6, 0.85, 1.06);
  if (lam < 1) {
    pane(T, both, XB, [-100, -140, 200, 215], { frost: S3m, wash: [0.26, 0.1], tint: 'rgba(90,150,255,0.36)', mask: 1 }, st);
    rims(T, both, XB, c.L, rimSpec(c.L, 0.7 * l, 0.8 * l).slice(0, 3));
  }
  const S4 = src === T.canvas ? snap(src, 'glass-s4', 240, 135, 2.0, 0.85, 1.14) : soften(S3, 'glass-s4', 240, 135, 0.5, 0.85, 1.14);
  A.S4 = S4;
  const m = milk;
  pane(T, both, XMs, [-100, -140, 200, 215], { frost: S4, wash: [0.4 + 0.5 * m, 0.1 + 0.8 * m],
    tint: `rgba(${Math.round(lerp(196, 228, m))},${Math.round(lerp(226, 233, m))},${Math.round(lerp(255, 240, m))},${0.3 + 0.7 * m})`, sheenK: 1.3, mask: 1, noise: 0.05 * (1 - m) }, st);
  rims(T, both, XMs, c.L, rimSpec(c.L, 1 - 0.75 * m, 1.2 * (1 - m)));
  // the face pane: a smaller lens in front, holding the smoked-glass eyes
  if (m < 1) {
    const fp = new Path2D(); fp.ellipse(0, g.body.y - 5, 42, 33, 0, 0, Math.PI * 2);
    T.save(); T.globalAlpha = 1 - m; pane(T, fp, XFc, [-42, g.body.y - 38, 84, 66], { frost: S4, wash: [0.3, 0.06], tint: 'rgba(225,242,255,0.16)', bevel: 8, sheenK: 1.6 }, st); T.restore();
  }
  T.save(); T.setTransform(...(m > 0 ? XMs : XFc));
  drawMooviEyes(T, g);
  for (const e of g.eyes) { T.strokeStyle = `rgba(200,230,255,${0.55 * (1 - m)})`; T.lineWidth = 0.5; T.beginPath(); T.ellipse(e.x, e.y, e.rx, e.ry, 0, Math.PI * 1.05, Math.PI * 1.75); T.stroke(); }
  T.restore();
  // halo beads: specular dots, front beads brighter
  T.save(); T.setTransform(...XMs);
  for (const s of g.halo.spokes) {
    const k = g.halo.knob, a = (0.55 + 0.4 * (s.front * 0.5 + 0.5)) * (1 - 0.5 * m);
    const gr = T.createRadialGradient(s.x - k * 0.35, s.y - k * 0.4, 0, s.x, s.y, k); gr.addColorStop(0, `rgba(255,255,255,${a})`); gr.addColorStop(0.35, 'rgba(255,255,255,0.12)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    T.fillStyle = gr; T.beginPath(); T.arc(s.x, s.y, k, 0, 7); T.fill();
  }
  // a hot specular glint on his crown that follows the light
  const gx = c.L[0] * 40, gy = g.body.y + c.L[1] * 42; const gg = T.createRadialGradient(gx, gy, 0, gx, gy, 22);
  gg.addColorStop(0, `rgba(255,255,255,${0.55 * (1 - m)})`); gg.addColorStop(1, 'rgba(255,255,255,0)'); T.save(); T.clip(body); T.fillStyle = gg; T.fillRect(gx - 22, gy - 22, 44, 44); T.restore();
  T.restore();
}
function sliverEdge(c) { const X = xf(c, 1.75); return scr(X, 1800, 540)[0]; }
// the foreground pane: a band between its leading edge ex and trailing edge ex + PW (screen px), tilted
const PW = 620;
function band(x0, x1, tn) { const p = new Path2D(); p.moveTo(x0 - 540 * tn, 0); p.lineTo(x1 - 540 * tn, 0); p.lineTo(x1 + 540 * tn, H); p.lineTo(x0 + 540 * tn, H); p.closePath(); return p; }
function edgeLine(M, x, tn, a, dark) {
  M.strokeStyle = `rgba(255,255,255,${0.95 * a})`; M.lineWidth = 2; M.beginPath(); M.moveTo(x - 540 * tn, 0); M.lineTo(x + 540 * tn, H); M.stroke();
  M.strokeStyle = `rgba(20,24,70,${0.3 * a})`; M.beginPath(); M.moveTo(x - 540 * tn + dark, 0); M.lineTo(x + 540 * tn + dark, H); M.stroke();
}
function sheet(M, ex, tn, frost, N, k, ph) {
  const tx = ex + PW;
  // beyond the trailing edge: the next world, sharp
  if (N && tx < W + 300) { M.save(); M.clip(band(tx, W + 400, tn)); M.drawImage(N, 0, 0); M.restore(); }
  // the pane itself: frosted (what is behind it, blurred, washed, noised), a lens strip at both edges
  M.save(); M.clip(band(ex, tx, tn));
  M.drawImage(frost, 0, 0, W, H);
  const wg = M.createLinearGradient(ex, 0, tx, H * 0.3); wg.addColorStop(0, 'rgba(235,245,255,0.26)'); wg.addColorStop(0.5, 'rgba(255,255,255,0.10)'); wg.addColorStop(1, 'rgba(235,245,255,0.18)');
  M.fillStyle = wg; M.fillRect(0, 0, W, H);
  M.globalAlpha = 0.05; M.fillStyle = M.createPattern(A.noise, 'repeat'); M.fillRect(0, 0, W, H); M.globalAlpha = 1;
  const gl = M.createLinearGradient(ex, 0, ex + 110, 0); gl.addColorStop(0, 'rgba(255,255,255,0.45)'); gl.addColorStop(1, 'rgba(255,255,255,0)');
  M.fillStyle = gl; M.fillRect(ex - 120, 0, 360, H);
  const g2 = M.createLinearGradient(tx - 80, 0, tx, 0); g2.addColorStop(0, 'rgba(255,255,255,0)'); g2.addColorStop(1, 'rgba(255,255,255,0.3)');
  M.fillStyle = g2; M.fillRect(tx - 120, 0, 240, H);
  // a slow caustic sheen inside the pane
  const sx = ex + PW * (0.3 + 0.4 * ph), sg = M.createLinearGradient(sx - 120, 0, sx + 120, 0);
  sg.addColorStop(0, 'rgba(255,255,255,0)'); sg.addColorStop(0.5, 'rgba(255,255,255,0.16)'); sg.addColorStop(1, 'rgba(255,255,255,0)'); M.fillStyle = sg; M.fillRect(sx - 140, 0, 280, H);
  M.restore();
  M.save(); edgeLine(M, ex, tn, 1, -3); if (tx < W + 60) edgeLine(M, tx, tn, 0.8, 3);
  // glints running down the leading edge
  for (let i = 0; i < 3; i++) {
    const y = ((i * 420 + (k + i * 0.37) * 1300) % (H + 200)) - 100, x = ex + (y - 540) * tn, gr = M.createRadialGradient(x, y, 0, x, y, 70);
    gr.addColorStop(0, 'rgba(255,255,255,0.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); M.fillStyle = gr; M.fillRect(x - 70, y - 70, 140, 140);
  }
  M.restore();
}
function bokeh(M, c, t, fade) {
  const X = xf(c, 1.9);
  const pts = [[1590, 150, 80], [1250, 1010, 100], [1860, 760, 130], [620, 60, 50]];
  M.save(); M.globalCompositeOperation = 'lighter';
  pts.forEach(([x, y, r], i) => {
    const [sx, sy] = scr(X, x + noise1(t * 0.3, i + 70) * 30, y + noise1(t * 0.3, i + 90) * 20), rs = r * X[0];
    M.globalAlpha = fade * (0.6 + 0.4 * Math.sin(t * 1.3 + i * 2.1)); M.drawImage(A.bok, sx - rs, sy - rs, rs * 2, rs * 2);
  });
  M.restore();
}
// transition (9.9 -> 10.5): THE GLASS DOORS. The glass world splits behind Moovi into two frosted slabs that slide apart
// (lit slab edges, a soft cast shadow on the room behind); the soft-UI room is revealed sharp between them. Moovi stays:
// his panes laminate into one, the frost fills to opaque soft plastic (glass at 100 % frost IS the neumorphic surface),
// and he settles into his extruded self.
const doorK = (t) => E.inOut(inv(TX + 0.02, T1 - 0.1, t));
function doorEdge(O, x, side) {
  // side -1: left door (edge faces right), +1: right door (edge faces left)
  const sh = O.createLinearGradient(x, 0, x - side * 46, 0); sh.addColorStop(0, 'rgba(40,52,80,0.26)'); sh.addColorStop(1, 'rgba(40,52,80,0)');
  O.fillStyle = sh; O.fillRect(Math.min(x, x - side * 46), 0, 46, H);              // shadow on the room
  const sl = O.createLinearGradient(x, 0, x + side * 16, 0); sl.addColorStop(0, 'rgba(225,240,255,0.85)'); sl.addColorStop(0.4, 'rgba(170,205,255,0.4)'); sl.addColorStop(1, 'rgba(255,255,255,0.0)');
  O.fillStyle = sl; O.fillRect(Math.min(x, x + side * 16), 0, 16, H);              // the slab's lit side
  O.fillStyle = 'rgba(255,255,255,0.95)'; O.fillRect(x + (side < 0 ? -2 : 0), 0, 2, H);
  const gl = O.createLinearGradient(x, 0, x + side * 120, 0); gl.addColorStop(0, 'rgba(255,255,255,0.3)'); gl.addColorStop(1, 'rgba(255,255,255,0)');
  O.fillStyle = gl; O.fillRect(Math.min(x, x + side * 120), 0, 120, H);           // light caught inside the slab
}
function render(ctx, t, api) {
  if (!A) return;
  const [mc, M] = layer('glass-M');
  const ex = sliverEdge(cam(t)), tn = Math.tan(-0.07);
  if (t < TX) {
    renderWorld(M, t);
    sheet(M, ex, tn, A.S5, null, 0, inv(6.9, T1, t));
    bokeh(M, cam(t), t, 1); grain(M, t, 0.05, 31);
    ctx.drawImage(mc, 0, 0); return;
  }
  const op = doorK(t), off = op * 1010, c = cam(t);
  let st = { L: c.L, noisePat: M.createPattern(A.noise, 'repeat'), sheen: -9999, rip: null };
  if (off < 1000) {
    ({ st } = renderWorld(M, t, { noMoovi: true }));
    sheet(M, ex, tn, A.S5, null, 0, inv(6.9, T1, t)); bokeh(M, c, t, 1 - op); grain(M, t, 0.05, 31);
  }
  const [oc, O] = layer('glass-O'); O.clearRect(0, 0, W, H); api.renderScene(NX, O, t);
  O.setTransform(1, 0, 0, 1, 0, 0); O.globalAlpha = 1; O.globalCompositeOperation = 'source-over'; O.filter = 'none';
  if (off < 1000) {
    O.drawImage(mc, 0, 0, 960, H, -off, 0, 960, H); O.drawImage(mc, 960, 0, 960, H, 960 + off, 0, 960, H);
    if (off > 0.5) { doorEdge(O, 960 - off, -1); doorEdge(O, 960 + off, 1); }
  }
  const fade = smooth(inv(10.3, T1 - 0.03, t));
  if (fade < 1) {
    const [vc, V] = layer('glass-mv'); V.clearRect(0, 0, W, H);
    mooviGlass(V, oc, t, c, st, E.inOut(inv(TX, TX + 0.22, t)), E.inOut(inv(10.06, 10.36, t)));
    O.globalAlpha = 1 - fade; O.drawImage(vc, 0, 0); O.globalAlpha = 1;
  }
  ctx.drawImage(oc, 0, 0);
}
export default { t0: T0, t1: T1, setup, render };
