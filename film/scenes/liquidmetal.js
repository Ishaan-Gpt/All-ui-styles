// 05 / 100 Liquid metal, t 13.5 -> 16.5 (valid from 12.9 for neumorph's transition in). Canvas 2D + WebGL2.
// A mercury control app in a dark graphite studio: one overhead softbox and two strip lights, reflected by EVERY
// metal thing (one procedural environment shared by the 2D heightfield chrome and by Moovi's moovigl shade). Every
// control is liquid chrome obeying surface tension (smooth-unioned beads that neck, stretch and merge). A chrome type
// plate on the back wall, a glossy black floor that mirrors everything, out-of-focus droplets in front of the lens.
//
// Five ideas (hero):
//  1. Chrome blobs floating round Moovi. (a screensaver)
//  2. A chrome dashboard with metal buttons. (static, a render not a UI)
//  3. Moovi melts and reforms. (loses his silhouette)
//  4. A mercury control app (player + mixer + nav) where every control is liquid chrome. (BUILT)
//  5. ...the interface feeds him: the nav's selection pill slides to "Pour", swells and drips a drop of mercury onto
//     his halo. (BUILT)
// Moovi's action, five ideas: waves / spins / melts / catches a drop / (BUILT) the drop hits the halo hub on the beat,
// the wheel goes liquid and sinks into his head, then necks back out on a spring, ticks two spokes, and he waves.
// Transition out [15.9, 16.5) into 06 flat, five ideas: crossfade (banned) / chrome melts down / the reflection
// becomes the next world / a sheen wipe / (BUILT) THE POOL GOES FLAT: the mercury floor surges up the frame as a
// liquid sheet with a rounded chrome lip; the sheet is a rippled mirror of the flat world, and as it rises its
// ripples settle until the mirror is perfectly still and simply IS the flat frame.
import { W, H, TL, NEXT, clamp, lerp, inv, smooth, E, bez, kf, spring, noise1, rand, rnd, grain, layer, mooviGeom, mooviLife, FONT } from '../core.js';
import { mooviGL } from '../moovigl.js';
import { makeGL, MOOVI_SHADE } from './liquidmetal/gl.js';
import { LEFT, RIGHT, NAV, COVER, PROG, TRANS, FADERS, TOGG, bakePanels, bakeNav, bakeTypeHeight, silver } from './liquidmetal/ui.js';

const T0 = TL.liquidmetal[0], T1 = TL.liquidmetal[1], TX = T1 - 0.6, TI = 14.5, NX = NEXT.liquidmetal;
const C = { x: 960, y: 590 };
let B = null;

// ---------------- camera: screen = s * P + o for a plane at depth factor k ----------------
function cam(t) {
  const z = kf(t, [[12.9, 0.982], [T0, 1, E.linear], [TI - 0.02, 1.11, bez(0.25, 0.1, 0.3, 1)], [15.55, 1.02, bez(0.5, 0, 0.35, 1)], [T1, 0.996, E.linear]]);
  const fx = 960 + kf(t, [[12.9, -14], [T0, 0, E.linear], [TI, 34, bez(0.3, 0.1, 0.3, 1)], [15.25, -30], [15.75, 6], [T1, -8, E.linear]]);
  const fy = 590 + kf(t, [[12.9, 6], [T0, 0, E.linear], [TI, -58, bez(0.3, 0.1, 0.3, 1)], [15.6, -4], [T1, 0, E.linear]]);
  return { z, fx, fy };
}
function plane(c, k) {
  const s = 1 + (c.z - 1) * k, ax = C.x + (c.fx - C.x) * k, ay = C.y + (c.fy - C.y) * k;
  return { s, ox: C.x - s * ax, oy: C.y - s * ay, k };
}
const P = (pl, x, y) => [pl.s * x + pl.ox, pl.s * y + pl.oy];

// ---------------- the story ----------------
const navX = (t) => { // the selection pill: lead and trail ends ease differently, so it stretches
  const a = bez(0.6, 0, 0.2, 1)(inv(13.72, 13.98, t)), b = bez(0.7, 0, 0.3, 1)(inv(13.76, 14.08, t));
  return [lerp(832, 960, a), lerp(832, 960, b)];
};
const PINCH = 14.27;
function drop(t) { // y of the falling drop's centre (world), and its stretch
  if (t < PINCH) return null;
  const dt = t - PINCH, g = 5200, y = 112 + 60 * dt + 0.5 * g * dt * dt;
  return { y, v: 60 + g * dt };
}
function haloDip(t) { // units the halo sinks into his head after the hit
  const d = t - TI; if (d <= 0) return 0;
  if (d < 0.09) return 26 * Math.sin(d / 0.09 * Math.PI / 2);
  return 26 * (1 - spring(d - 0.09, 2.1, 0.42));
}
function fader(i, t) {
  const base = [0.62, 0.48, 0.70, 0.40][i];
  const hit = Math.exp(-Math.max(0, t - TI) * 3.2) * (t > TI ? 1 : 0) * [0.22, 0.3, 0.18, 0.26][i] * (0.5 + 0.5 * Math.sin((t - TI) * 9 + i));
  const beat = 0.05 * Math.max(0, Math.cos((t - 13.5) * Math.PI * 2)) ** 6;
  return clamp(base + 0.08 * noise1(t * 2.2, 40 + i) + hit + beat, 0.08, 0.98);
}
function togg(i, t) { return i === 0 ? 1 : E.outBack(inv(15.48, 15.72, t)); }

// ---------------- setup ----------------
async function setup() {
  const G = makeGL();
  // the chrome type plate for the back wall
  // the back wall: a poured chrome arch rising out of the floor (Moovi's halo, writ large), a thin inner ring, studs
  const TW = 900, TH = 600;
  const th = bakeTypeHeight((g) => {
    g.beginPath(); g.arc(450, 440, 420, 0, 7); g.arc(450, 440, 374, 0, 7, true); g.fill();
    g.beginPath(); g.arc(450, 440, 336, 0, 7); g.arc(450, 440, 326, 0, 7, true); g.fill();
    for (let i = 0; i < 7; i++) { const a = Math.PI * (1.08 + i * 0.14); g.beginPath(); g.arc(450 + Math.cos(a) * 397, 440 + Math.sin(a) * 397, 13, 0, 7); g.fill(); }
    g.clearRect(0, 588, TW, TH);
  }, `10px ${FONT.sans}`, TW, TH, 15, 0);
  const tt = G.nearest(G.upload(th, G.tex()));
  G.begin(1, [0, 0], [TW, TH]); G.texImg(tt, [0, 0, TW, TH], { hmax: 30, tilt: 0.9, tint: [0.78, 0.84, 0.94] });
  const wall = new OffscreenCanvas(TW, TH); wall.getContext('2d').drawImage(G.cv, 0, 0);
  // a chrome bead sprite (for splash droplets and lens drops)
  const BR = 64; G.begin(1, [0, 0], [BR * 2, BR * 2]); G.prims([[BR, BR, BR, BR, BR - 4, 1]], [0, 0, BR * 2, BR * 2], { r0: BR - 4, shade: 0, cy: BR, tilt: 0.004 });
  const bead = new OffscreenCanvas(BR * 2, BR * 2); bead.getContext('2d').drawImage(G.cv, 0, 0);
  const blurBead = new OffscreenCanvas(BR * 2 + 80, BR * 2 + 80); { const g = blurBead.getContext('2d'); g.filter = 'blur(9px)'; g.drawImage(bead, 40, 40); }
  G.begin(1);
  // the studio wall: graphite with a light pool and acoustic seams, baked
  const studio = new OffscreenCanvas(W, H); {
    const g = studio.getContext('2d');
    const bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#0B0F16'); bg.addColorStop(0.55, '#121823'); bg.addColorStop(0.66, '#0A0D13'); bg.addColorStop(1, '#030407');
    g.fillStyle = bg; g.fillRect(0, 0, W, H);
    const pool = g.createRadialGradient(960, 420, 40, 960, 420, 760); pool.addColorStop(0, 'rgba(120,160,215,0.20)'); pool.addColorStop(1, 'rgba(120,160,215,0)');
    g.fillStyle = pool; g.fillRect(0, 0, W, H);
    g.fillStyle = 'rgba(160,190,230,0.035)'; for (let x = 40; x < W; x += 120) g.fillRect(x, 0, 1, 700);
    g.fillStyle = 'rgba(0,0,0,0.25)'; for (let x = 41; x < W; x += 120) g.fillRect(x, 0, 1, 700);
    const im = g.getImageData(0, 0, W, H), d = im.data; let s = 7;
    for (let i = 0; i < d.length; i += 4) { s = (s * 1103515245 + 12345) & 0x7fffffff; const n = ((s >> 16) & 7) - 3.5; d[i] += n; d[i + 1] += n; d[i + 2] += n; }
    g.putImageData(im, 0, 0);
  }
  const vig = new OffscreenCanvas(W, H); { const g = vig.getContext('2d'), r = g.createRadialGradient(960, 560, 380, 960, 540, 1180); r.addColorStop(0, 'rgba(2,4,8,0)'); r.addColorStop(1, 'rgba(2,4,8,0.72)'); g.fillStyle = r; g.fillRect(0, 0, W, H); }
  B = { G, T: makeGL(960, 540), wall, TW, TH, bead, BR, blurBead, studio, vig, panels: bakePanels(1.25), nav: bakeNav(1.4), nextTex: null };
  B.nextTex = B.T.tex();
  render(layer('lmWarm')[1], TI + 0.05, null); // warm shaders
}

// ---------------- drawing ----------------
function drawBead(g, x, y, r, a = 1) {
  if (r < 0.5) return; g.globalAlpha = a; const k = B.BR / (B.BR - 4);
  g.drawImage(B.bead, x - r * k, y - r * k, 2 * r * k, 2 * r * k);
  g.fillStyle = 'rgba(245,250,255,0.95)'; g.beginPath(); g.ellipse(x + r * 0.28, y - r * 0.42, r * 0.3, r * 0.2, 0, 0, 7); g.fill(); g.globalAlpha = 1;
}

function world(ctx, t, c) {
  const pw = plane(c, 0.55), pp = plane(c, 0.92), p1 = plane(c, 1);
  ctx.drawImage(B.studio, 0, 0);
  // softbox overhead (just in frame) and its spill
  ctx.save(); ctx.setTransform(pw.s, 0, 0, pw.s, pw.ox, pw.oy);
  let gr = ctx.createRadialGradient(960, -60, 20, 960, -60, 620); gr.addColorStop(0, 'rgba(210,228,255,0.55)'); gr.addColorStop(1, 'rgba(210,228,255,0)');
  ctx.fillStyle = gr; ctx.fillRect(200, -300, 1520, 900);
  // the chrome type plate on the back wall and its reflection on the floor
  const wx = 960 - B.TW / 2, wy = 120;
  ctx.globalAlpha = 0.9; ctx.drawImage(B.wall, wx, wy);
  const sweep = (t - 12.6) * 300 - 200; // a slow sheen crossing the letters
  ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 1;
  const [lc, lg] = layer('lmSheen', B.TW, B.TH); lg.drawImage(B.wall, 0, 0); lg.globalCompositeOperation = 'source-atop';
  const sg = lg.createLinearGradient(sweep - 120, 0, sweep + 120, B.TH * 0.3); sg.addColorStop(0, 'rgba(180,210,255,0)'); sg.addColorStop(0.5, 'rgba(200,225,255,0.55)'); sg.addColorStop(1, 'rgba(180,210,255,0)');
  lg.fillStyle = sg; lg.fillRect(0, 0, B.TW, B.TH); lg.globalCompositeOperation = 'destination-in'; lg.drawImage(B.wall, 0, 0);
  ctx.drawImage(lc, wx, wy); ctx.globalCompositeOperation = 'source-over';
  // floor: from the wall base down, glossy black
  const fy = 708;
  const fg = ctx.createLinearGradient(0, fy, 0, 1400); fg.addColorStop(0, '#05070B'); fg.addColorStop(0.25, '#090C12'); fg.addColorStop(1, '#020305');
  ctx.fillStyle = fg; ctx.fillRect(-400, fy, 2800, 900);
  ctx.save(); ctx.translate(0, 2 * fy); ctx.scale(1, -1); ctx.globalAlpha = 0.22; ctx.drawImage(B.wall, wx, wy); ctx.restore();
  const hl = ctx.createLinearGradient(0, fy - 2, 0, fy + 3); hl.addColorStop(0, 'rgba(150,185,235,0)'); hl.addColorStop(0.5, 'rgba(170,200,245,0.55)'); hl.addColorStop(1, 'rgba(150,185,235,0)');
  ctx.fillStyle = hl; ctx.fillRect(-400, fy - 2, 2800, 5);
  ctx.restore();
  // floor fade over the reflection + the softbox smear on the floor
  const ff = ctx.createLinearGradient(0, pw.s * fy + pw.oy, 0, H); ff.addColorStop(0, 'rgba(3,4,7,0)'); ff.addColorStop(0.35, 'rgba(3,4,7,0.6)'); ff.addColorStop(1, 'rgba(3,4,7,0.95)');
  ctx.fillStyle = ff; ctx.fillRect(0, pw.s * fy + pw.oy, W, H);
  const smY = pp.s * 860 + pp.oy; gr = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
  ctx.save(); ctx.translate(pp.s * 960 + pp.ox, smY); ctx.scale(780 * pp.s, 26 * pp.s); gr.addColorStop(0, 'rgba(170,200,240,0.16)'); gr.addColorStop(1, 'rgba(170,200,240,0)'); ctx.fillStyle = gr; ctx.fillRect(-1, -1, 2, 2); ctx.restore();
  return { pw, pp, p1 };
}

function chromeUI(ctx, t, c, pl) {
  const { pp, p1 } = pl, G = B.G;
  G.begin(1);
  const pt = (q, x, y) => P(q, x, y), opt = { cy: pp.s * 540 + pp.oy, tint: [0.82, 0.87, 0.96] };
  // ---- nav pill + the drop it makes ----
  const [na, nb] = navX(t), ny = 97, nr = 5.5, half = 26;
  const lo = Math.min(na, nb) - half, hi = Math.max(na, nb) + half;
  const prims = [];
  const sw = smooth(inv(14.02, PINCH, t)) * (1 - smooth(inv(PINCH, PINCH + 0.08, t))); // the swell before it drips
  const p1a = pt(p1, lo, ny), p1b = pt(p1, hi, ny);
  prims.push([p1a[0], p1a[1], p1b[0], p1b[1], nr * p1.s, 1]);
  if (t > 14.0 && t < PINCH + 0.12) {
    const by = ny + 6 + 16 * sw, br = 4 + 8.5 * sw, q = pt(p1, 960, by);
    if (t < PINCH) prims.push([q[0], q[1], q[0], q[1], br * p1.s, 1.4]);
  }
  const dr = drop(t);
  if (dr && dr.y < 330) {
    const st = clamp(dr.v / 2200, 0, 0.9), r = 12 * (1 - st * 0.25), len = 14 * st;
    const a = pt(p1, 960, dr.y - len), b = pt(p1, 960, dr.y + len * 0.4);
    prims.push([a[0], a[1], b[0], b[1], r * p1.s, 0.4]);
    // the neck left behind, retracting into the pill
    const nk = 1 - smooth(inv(PINCH, PINCH + 0.1, t)), q = pt(p1, 960, ny + 8 + 12 * nk);
    if (nk > 0.02) prims.push([q[0], q[1], q[0], q[1], 5 * nk * p1.s, 1]);
  }
  const navBox = [pt(p1, NAV.x, 0)[0], pt(p1, 0, NAV.y - 10)[1], pt(p1, NAV.x + NAV.w, 0)[0], pt(p1, 0, 340)[1]];
  G.prims(prims, navBox, { ...opt, k: 12, r0: 12 * p1.s, cy: p1.s * 97 + p1.oy, tilt: 0.012, shade: 0.55 });
  // ---- player: progress bead, play dome ----
  const pr = 0.355 + 0.035 * (t - 13.5), px = lerp(PROG.x0, PROG.x1, pr);
  const a0 = pt(pp, PROG.x0, PROG.y), a1 = pt(pp, px, PROG.y), bb = pt(pp, px, PROG.y);
  G.prims([[a0[0], a0[1], a1[0], a1[1], 3.2 * pp.s, 1], [bb[0], bb[1], bb[0], bb[1], 10.5 * pp.s, 1]],
    [pt(pp, PROG.x0 - 20, 0)[0], pt(pp, 0, PROG.y - 24)[1], pt(pp, PROG.x1 + 20, 0)[0], pt(pp, 0, PROG.y + 30)[1]], { ...opt, k: 9, r0: 10 * pp.s, cy: pp.s * PROG.y + pp.oy, tilt: 0.02 });
  const press = Math.exp(-Math.max(0, t - 15.0) * 7) * (t > 15.0 ? 1 : 0);
  const pc = pt(pp, TRANS.play, TRANS.y);
  G.prims([[pc[0], pc[1], pc[0], pc[1], (31 - 3 * press) * pp.s, 1]], [pc[0] - 50, pc[1] - 50, pc[0] + 50, pc[1] + 55], { ...opt, r0: 31 * pp.s, cy: pc[1], tilt: 0.006 });
  // ---- cover art: mercury blobs orbiting and merging ----
  const cb = [];
  for (let i = 0; i < 6; i++) {
    const a = (t - 12) * (0.6 + 0.17 * i) + i * 1.9, rx = 70 + 40 * rand(i, 3), ry = 40 + 30 * rand(i, 4);
    const q = pt(pp, COVER.x + COVER.w * 0.5 + Math.cos(a) * rx, COVER.y + COVER.h * 0.56 + Math.sin(a * 1.3) * ry);
    cb.push([q[0], q[1], q[0], q[1], (16 + 18 * rand(i, 5)) * pp.s, 1]);
  }
  const cc = pt(pp, COVER.x + COVER.w * 0.5, COVER.y + COVER.h * 0.56); cb.push([cc[0] - 40 * pp.s, cc[1], cc[0] + 40 * pp.s, cc[1], 22 * pp.s, 1]);
  const ca = pt(pp, COVER.x + 2, COVER.y + 2), cz = pt(pp, COVER.x + COVER.w - 2, COVER.y + COVER.h - 2);
  G.prims(cb, [ca[0], ca[1], cz[0], cz[1]], { ...opt, k: 26, r0: 22 * pp.s, cy: cc[1], tilt: 0.004, shade: 0.7 });
  // ---- mixer: four faders (track, level column, knob) ----
  for (let f = 0; f < 4; f++) {
    const x = FADERS.xs[f], lv = fader(f, t), ly = lerp(FADERS.y1, FADERS.y0, lv);
    const tA = pt(pp, x, FADERS.y0), tB = pt(pp, x, FADERS.y1), k1 = pt(pp, x, ly);
    G.prims([[tA[0], tA[1], tB[0], tB[1], 2.2 * pp.s, 0.6], [k1[0], k1[1] + 14 * pp.s, tB[0], tB[1], 5.5 * pp.s, 1], [k1[0] - 9 * pp.s, k1[1], k1[0] + 9 * pp.s, k1[1], 9 * pp.s, 1]],
      [tA[0] - 26, tA[1] - 30, tA[0] + 26, tB[1] + 14], { ...opt, k: 8, r0: 9 * pp.s, cy: k1[1], tilt: 0.01 });
  }
  // ---- toggles: the bead stretches across its track when it flips ----
  for (let i = 0; i < 2; i++) {
    const T = TOGG[i], v = togg(i, t), lead = clamp(v * 1.25), trail = clamp(v * 1.25 - 0.25);
    const xa = lerp(T.x0, T.x1, Math.min(lead, trail)), xb = lerp(T.x0, T.x1, Math.max(lead, trail));
    const qa = pt(pp, xa, T.y), qb = pt(pp, xb, T.y), r = (14 - 2.5 * Math.sin(Math.PI * clamp(v))) * pp.s;
    G.prims([[qa[0], qa[1], qb[0], qb[1], r, 1]], [pt(pp, T.x0 - 30, 0)[0], pt(pp, 0, T.y - 24)[1], pt(pp, T.x1 + 30, 0)[0], pt(pp, 0, T.y + 28)[1]], { ...opt, r0: 14 * pp.s, cy: qa[1], tilt: 0.01 });
  }
  // ---- poured chrome rims: panel edges, nav capsule, toggle tracks (box shells, only the edge bands are shaded) ----
  const rim = (q, R, rad, sh) => {
    const a = P(q, R.x, R.y), b = P(q, R.x + R.w, R.y + R.h), cx = (a[0] + b[0]) / 2, cy = (a[1] + b[1]) / 2, hw = (b[0] - a[0]) / 2, hh = (b[1] - a[1]) / 2, m = 12;
    const pr = [[cx, cy, hw, hh, rad * q.s, 1, sh * q.s, 1]], o2 = { ...opt, k: 2, r0: 3.5 * q.s, cy, tilt: 0.0015, shade: 0.35 };
    G.prims(pr, [a[0] - m, a[1] - m, b[0] + m, a[1] + rad * q.s + m], o2); G.prims(pr, [a[0] - m, b[1] - rad * q.s - m, b[0] + m, b[1] + m], o2);
    G.prims(pr, [a[0] - m, a[1] + rad * q.s + m, a[0] + m, b[1] - rad * q.s - m], o2); G.prims(pr, [b[0] - m, a[1] + rad * q.s + m, b[0] + m, b[1] - rad * q.s - m], o2);
  };
  rim(pp, LEFT, 28, 2.2); rim(pp, RIGHT, 28, 2.2); rim(p1, NAV, 31, 2);
  for (const T of TOGG) { const a = pt(pp, T.x0 - 7, T.y), b = pt(pp, T.x1 + 7, T.y);
    G.prims([[a[0], a[1], b[0], b[1], 19 * pp.s, 1, 1.8 * pp.s, 0]], [a[0] - 30, a[1] - 26, b[0] + 30, a[1] + 28], { ...opt, k: 2, r0: 3.5 * pp.s, cy: a[1], tilt: 0.01, shade: 0.3 }); }
  ctx.drawImage(G.cv, 0, 0);
}

function uiText(ctx, t, pl) {
  const { pp, p1 } = pl;
  // nav labels (dark ink on the chrome pill, light on the glass)
  ctx.save(); ctx.setTransform(p1.s, 0, 0, p1.s, p1.ox, p1.oy); ctx.textAlign = 'center'; ctx.font = `600 17px ${FONT.sans}`; ctx.letterSpacing = '0.5px';
  const [na, nb] = navX(t), sel = (na + nb) / 2;
  for (const [s, x] of NAV.tabs) {
    const on = clamp(1 - Math.abs(x - sel) / 70);
    ctx.fillStyle = `rgb(${lerp(140, 246, on) | 0},${lerp(154, 250, on) | 0},${lerp(178, 255, on) | 0})`;
    ctx.fillText(s, x, 82);
  }
  ctx.fillStyle = 'rgba(120,170,235,0.9)'; ctx.beginPath(); ctx.arc(1258, 70, 3, 0, 7); ctx.fill();
  ctx.restore();
  ctx.save(); ctx.setTransform(pp.s, 0, 0, pp.s, pp.ox, pp.oy); ctx.font = `500 13px ${FONT.mono}`; ctx.fillStyle = '#8C9AB0';
  const el = 84 + (t - 13.5) * 1.0, rem = 238 - el, fm = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  ctx.fillText(fm(el), PROG.x0, PROG.y + 28); ctx.textAlign = 'right'; ctx.fillText('-' + fm(rem), PROG.x1, PROG.y + 28);
  // play glyph inset in the dome
  const press = Math.exp(-Math.max(0, t - 15.0) * 7) * (t > 15.0 ? 1 : 0);
  ctx.save(); ctx.translate(TRANS.play + 3, TRANS.y); ctx.scale(1 - 0.08 * press, 1 - 0.08 * press);
  ctx.fillStyle = 'rgba(8,12,20,0.86)'; ctx.beginPath(); ctx.moveTo(-9, -12); ctx.lineTo(13, 0); ctx.lineTo(-9, 12); ctx.closePath(); ctx.fill(); ctx.restore();
  // fader values
  ctx.textAlign = 'center'; ctx.font = `500 13px ${FONT.mono}`;
  for (let f = 0; f < 4; f++) { const db = lerp(-48, 6, fader(f, t)); ctx.fillStyle = '#C3CFE2'; ctx.fillText((db > 0 ? '+' : '') + db.toFixed(1), FADERS.xs[f], FADERS.y0 - 16); }
  // live dot blink and toggle state
  ctx.fillStyle = `rgba(140,195,255,${0.45 + 0.55 * (Math.sin(t * Math.PI * 2) > 0 ? 1 : 0.3)})`; ctx.beginPath(); ctx.arc(RIGHT.x + RIGHT.w - 80, RIGHT.y + 39, 3, 0, 7); ctx.fill();
  ctx.textAlign = 'right'; ctx.font = `500 12px ${FONT.mono}`;
  for (let i = 0; i < 2; i++) { const v = togg(i, t); ctx.fillStyle = v > 0.5 ? '#A9CBF5' : '#4D5A6E'; ctx.fillText(v > 0.5 ? 'ON' : 'OFF', TOGG[i].x0 - 42, TOGG[i].y + 5); }
  ctx.restore();
}

function moovi(t) {
  const L = mooviLife(t, 5);
  const up = smooth(inv(14.1, 14.32, t)) * (1 - smooth(inv(TI + 0.05, TI + 0.35, t)));
  L.look = { x: L.look.x * (1 - up), y: lerp(L.look.y, -1.5, up) };
  const d = t - TI; if (d > 0) L.squash *= 1 - 0.075 * Math.exp(-d * 6) * Math.cos(d * 22);
  const wave = smooth(inv(14.85, 15.05, t)) * (1 - smooth(inv(15.66, 15.9, t)));
  const extra = (Math.PI / 4) * 2 * E.outBack(inv(TI + 0.12, TI + 0.62, t));
  const g = mooviGeom(t, { life: L, pose: { wave }, halo: L.halo + extra });
  const dip = haloDip(t); g.halo.y += dip;
  const bridge = 0.03 + 0.05 * Math.pow(clamp(dip / 26), 1.4);
  return { L, g, bridge };
}

function render(ctx, t, api) {
  if (!B) return;
  const c = cam(t);
  const [fc, f] = layer('lmFrame');
  const pl = world(f, t, c), { pp, p1 } = pl;
  // panels and nav (baked), their chrome, their text
  const PB = B.panels; f.save(); f.setTransform(pp.s / PB.sc, 0, 0, pp.s / PB.sc, pp.ox + pp.s * PB.B.x0, pp.oy + pp.s * PB.B.y0); f.drawImage(PB.c, 0, 0); f.restore();
  const NB = B.nav; f.save(); f.setTransform(p1.s / NB.sc, 0, 0, p1.s / NB.sc, p1.ox + p1.s * NB.x, p1.oy + p1.s * NB.y); f.drawImage(NB.c, 0, 0); f.restore();
  chromeUI(f, t, c, pl);
  uiText(f, t, pl);
  // Moovi in mercury, and his reflection in the floor
  const M = moovi(t), mx = p1.s * 960 + p1.ox, my = p1.s * 590 + p1.oy, z = p1.s;
  const cvM = mooviGL({ t, w: 720, h: 880, ppu: 3.4 * z, cx: 360, cy: 510, shade: MOOVI_SHADE, scale: 0.75, life: M.L, geom: M.g, bridge: M.bridge, key: 'lm' });
  const yf = my + 61 * 3.4 * z;
  const [rc, rg] = layer('lmRefl');
  rg.clearRect(0, 0, W, H); rg.save(); rg.translate(0, 2 * yf); rg.scale(1, -1); rg.drawImage(cvM, mx - 360, my - 510, 720, 880); rg.restore();
  rg.globalCompositeOperation = 'destination-in'; const rf = rg.createLinearGradient(0, yf, 0, yf + 260); rf.addColorStop(0, 'rgba(0,0,0,0.42)'); rf.addColorStop(1, 'rgba(0,0,0,0)'); rg.fillStyle = rf; rg.fillRect(0, yf, W, 270);
  f.drawImage(rc, 0, 0);
  // contact shadow
  f.save(); f.translate(mx, yf - 4); f.scale(150 * z, 16 * z); const cs = f.createRadialGradient(0, 0, 0, 0, 0, 1); cs.addColorStop(0, 'rgba(0,0,0,0.75)'); cs.addColorStop(1, 'rgba(0,0,0,0)'); f.fillStyle = cs; f.fillRect(-1, -1, 2, 2); f.restore();
  f.drawImage(cvM, mx - 360, my - 510, 720, 880);
  // splash: droplets thrown from the hub at the hit, they land on the floor and stop
  const d = t - TI;
  if (d > 0 && d < 1.6) { // they fly, land on the mirror floor and ring it
    const hx = mx, hy = my + M.g.halo.y * 3.4 * z;
    for (let i = 0; i < 9; i++) {
      const ang = -Math.PI / 2 + rnd(i, 7, -1.25, 1.25), sp = rnd(i, 8, 520, 980), r0 = rnd(i, 9, 5, 10);
      const a = 1300 * z, b = Math.sin(ang) * sp * z, cc = hy - (yf + rnd(i, 10, -10, 40));
      const dl = (-b + Math.sqrt(b * b - 4 * a * cc)) / (2 * a), xl = hx + Math.cos(ang) * sp * dl * z;
      if (d < dl) { drawBead(f, hx + Math.cos(ang) * sp * d * z, hy + b * d + a * d * d, r0 * z); continue; }
      const k = (d - dl) / 0.45; if (k > 1) continue;
      f.save(); f.translate(xl, yf + rnd(i, 10, -10, 40)); f.scale(1, 0.2); f.strokeStyle = `rgba(190,215,255,${0.7 * (1 - k)})`; f.lineWidth = 3 * (1 - k) + 0.5;
      f.beginPath(); f.arc(0, 0, (6 + 70 * E.out(k)) * z, 0, 7); f.stroke(); f.beginPath(); f.arc(0, 0, (3 + 38 * E.out(k)) * z, 0, 7); f.stroke(); f.restore();
      drawBead(f, xl, yf + rnd(i, 10, -10, 40) - 3, r0 * z * 0.6 * (1 - k), 1);
    }
  }
  f.drawImage(B.vig, 0, 0);
  grain(f, t, 0.05, 55);
  ctx.drawImage(fc, 0, 0);
  // ---- transition: the pool goes flat ----
  if (api && t >= TX && t < T1) {
    const [nc, ng] = layer('lmNext'); ng.clearRect(0, 0, W, H); api.renderScene(NX, ng, t);
    const k = bez(0.5, 0, 0.3, 1)(inv(TX, T1 - 0.1, t)), calm = smooth(inv(TX + 0.18, T1 - 0.04, t));
    if (k >= 0.999 && calm >= 0.999) { ctx.drawImage(nc, 0, 0); return; }
    const G = B.T, [hc, hg] = layer('lmNextHalf', 960, 540); hg.drawImage(nc, 0, 0, 960, 540);
    G.begin(0.5); G.upload(hc, B.nextTex); G.tide(B.nextTex, k, calm, t - TX);
    // the crisp next frame sits under the sheet (a few px below the lip) so it never goes muddy; the shader adds the
    // lip, the cold mirror and the ripples only in a band behind the front
    const time = t - TX, fr = (x) => lerp(1180, -150, k) + 22 * Math.sin(x * 0.0062 + time * 6) + 11 * Math.sin(x * 0.017 - time * 9) + 5 * Math.sin(x * 0.041 + time * 13) + 6;
    ctx.save(); ctx.beginPath(); ctx.moveTo(0, H + 10); for (let x = 0; x <= W + 32; x += 24) ctx.lineTo(x, fr(x)); ctx.lineTo(W, H + 10); ctx.closePath(); ctx.clip();
    ctx.drawImage(nc, 0, 0); ctx.restore();
    ctx.drawImage(G.cv, 0, 0, W, H);
  }
}

export default { t0: T0, t1: T1, setup, render };
