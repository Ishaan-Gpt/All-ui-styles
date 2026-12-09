// 10 / 100 Swiss grid UI, t 28.5 -> 31.5 (valid from 27.9: elevation's container transform carries this page). Canvas 2D.
// A printed swiss page on a pasteboard, a red-ruled acetate grid laid over it: 12 columns (122 / gutter 24), a 24 pt
// baseline, flush-left grotesk, numerals as structure (a giant 12, a departure board, a column ruler), one red.
// Moovi is drawn the modernist way, from modules: four quadrant plates of an ellipse in stepped ice tones, bars for
// arms, discs for hands, half-discs for feet, black eyes, and his halo is THE red circle (ring, 8 spokes, 8 discs).
//
// Five ideas (hero): 1 a grid overlay on a web page / 2 a poster with big type / 3 a type specimen / 4 a construction
// drawing of Moovi on a black field: on the beat he is exploded into his modules along the grid axes (x then y, never
// diagonal), dimensioned, and on the next beat snapped back with a click; the camera steps exactly one column (BUILT)
// / 5 ...while the acetate overlay drifts with parallax and re-registers on the snap, and the columns pulse in two
// phase-shifted patterns like the mallets (BUILT).
// Moovi's action: 1 slides into place / 2 assembles from nothing / 3 grows / 4 explodes into modules and snaps back
// into the grid (BUILT) / 5 then waves, the red circle stepping twice as fast (BUILT).
// Transition out -> rawweb [30.9, 31.5): 1 crossfade / 2 columns slide apart / 3 the stylesheet unloads / 4 LOUVRES:
// the twelve grid columns turn on their vertical axes left to right in phase, each blade's back face is the next page;
// the slot behind a turning blade is swiss red (BUILT) / 5 a red rule sweeps (a wipe).
import { W, H, TL, ANCHOR, clamp, lerp, inv, smooth, E, bez, kf, logScale, mooviGeom, haloAngle, noise1, layer, MOOVI } from '../core.js';
import { G, K, SC, colX, colR, ROWS, INDEX, T, TN, bakePage, bakeBoard, bakeAcetate } from './swissgrid/page.js';

const [T0, T1] = TL.swissgrid, TT = T1 - 0.6;
let S = null;
export async function prepare() { if (S) return; S = { page: bakePage(), board: bakeBoard(), acet: bakeAcetate() }; }

// ---------------- camera: precise, stepped on beats (one column), back to ANCHOR by TT ----------------
function cam(t) {
  const u = t - T0;
  const zk = kf(u, [[0, 0], [0.5, 0.04, E.inOut], [0.8, -0.14, E.hard], [1.5, -0.12, E.linear], [1.8, -0.035, E.hard], [2.4, 0, E.inOut]]);
  const ox = kf(u, [[0, 0], [0.5, 0], [0.8, 146, E.hard], [1.5, 152, E.linear], [1.8, 0, E.hard]]);
  const oy = kf(u, [[0, 0], [0.5, 0], [0.8, 24, E.hard], [1.5, 26], [1.8, 0, E.hard]]);
  return { z: Math.exp(zk), ox, oy };
}
// plane with parallax factor pf: at rest every plane registers exactly (z = 1, offsets 0)
function plane(g, c, pf) {
  const s = Math.pow(c.z, pf);
  g.setTransform(s, 0, 0, s, 960 - (960 + c.ox * pf) * s, 590 - (590 + c.oy * pf) * s);
}

// ---------------- Moovi in modules ----------------
const M_ = 15;                                         // one module, in units (explode distance)
function explodeK(t) { const u = t - T0; return kf(u, [[0.5, 0], [0.8, 1, E.hard], [1.5, 1], [1.8, 0, E.hard]]); }
function poseOf(t) { const w = smooth(inv(30.05, 30.3, t)) * (1 - smooth(inv(30.72, 30.92, t))); return { wave: w }; }
// the halo steps twice as fast during the wave: integrate the extra rate so the angle never jumps
const haloW = (t) => smooth(inv(30.05, 30.3, t)) * (1 - smooth(inv(30.7, 30.9, t)));
function haloExtra(t) { if (t <= 30.05) return 0; let s = 0; const t1 = Math.min(t, 30.9), n = Math.ceil((t1 - 30.05) / 0.01); for (let i = 0; i < n; i++) s += haloW(30.05 + (i + 0.5) * (t1 - 30.05) / n) * (t1 - 30.05) / n; return s; }
const quadCol = ['#FFFFFF', '#EEF5FB', '#DCEBF7', '#C6DFF3'];
// Manhattan offset: x first then y (on return, y first then x)
const manh = (k, sx, sy) => [sx * M_ * E.inOut(clamp(k * 2)), sy * M_ * E.inOut(clamp(k * 2 - 1))];

export function swissMoovi(ctx, t, o = {}) {
  const c = o.cam || cam(t), ex = o.reveal != null ? 0 : explodeK(t);
  const g = mooviGeom(t, { pose: poseOf(t), halo: haloAngle(t + haloExtra(t), 1) });
  plane(ctx, c, 1); ctx.translate(960, 590); ctx.scale(ANCHOR.s, ANCHOR.s);
  const b = g.body, gap = 0.7, mods = [];
  // reveal (elevation's hand-over): module i slides in along one axis and lands opaque
  const rv = (i, n, dir) => { if (o.reveal == null) return [0, 0, true]; const d = i / n * 0.62, p = clamp((o.reveal - d) / 0.38); if (p <= 0) return [0, 0, false]; const k = 1 - E.hard(p); return [dir[0] * 22 * k, dir[1] * 22 * k, true]; };
  // order: quadrants, arms, feet, hands, eyes, halo
  const Q = [[-1, -1], [1, -1], [-1, 1], [1, 1]];
  const qOff = Q.map(([sx, sy]) => manh(ex, sx, sy));
  const N = 12;
  // arms (bars) behind the body
  ctx.lineCap = 'round';
  g.arms.forEach((a, i) => {
    const [rx, ry, on] = rv(4 + i, N, [i ? 1 : -1, 0]); if (!on) return;
    const [qx, qy] = qOff[2 + i];
    ctx.strokeStyle = '#DCEBF7'; ctx.lineWidth = a.r * 2; ctx.beginPath(); ctx.moveTo(a.a.x + qx + rx, a.a.y + qy + ry); ctx.lineTo(a.b.x + qx * 1.4 + rx, a.b.y + qy * 1.4 + ry); ctx.stroke();
  });
  // feet: half-discs
  g.feet.forEach((f, i) => {
    const [rx, ry, on] = rv(6 + i, N, [0, 1]); if (!on) return;
    const [qx, qy] = qOff[2 + i];
    ctx.fillStyle = '#C6DFF3'; ctx.beginPath(); ctx.arc(f.x + qx + rx, f.y + 2 + qy + ry, f.r + 1, 0, Math.PI); ctx.closePath(); ctx.fill();
  });
  // body plates: the ellipse cut on his vertical axis and on a line under the eyes (the eyes sit whole in the top plates)
  const split = b.y + 13;
  Q.forEach(([sx, sy], i) => {
    const [rx, ry, on] = rv(i, N, [sx, 0]); if (!on) return;
    const [qx, qy] = qOff[i], ox = sx * gap + qx + rx, oy = sy * gap + qy + ry;
    ctx.save(); ctx.translate(ox, oy); ctx.beginPath();
    ctx.rect(sx < 0 ? b.x - b.rx - 2 : b.x, sy < 0 ? b.y - b.ry - 2 : split, b.rx + 2, sy < 0 ? split - (b.y - b.ry - 2) : b.y + b.ry + 2 - split); ctx.clip();
    ctx.fillStyle = quadCol[i]; ctx.beginPath(); ctx.ellipse(b.x, b.y, b.rx - gap, b.ry - gap, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  });
  // hands: discs
  g.hands.forEach((h, i) => {
    const [rx, ry, on] = rv(8 + i, N, [i ? 1 : -1, 0]); if (!on) return;
    const [qx, qy] = qOff[2 + i];
    ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(h.x + qx * 1.4 + rx, h.y + qy * 1.4 + ry, h.r, 0, Math.PI * 2); ctx.fill();
  });
  // eyes ride the top quadrants
  g.eyes.forEach((e, i) => {
    const [rx, ry, on] = rv(10, N, [0, -1]); if (!on) return;
    const [qx, qy] = qOff[i], x = e.x + qx + rx, y = e.y + qy + ry;
    ctx.fillStyle = MOOVI.color.ink; ctx.beginPath(); ctx.ellipse(x, y, e.rx, e.ry, 0, 0, Math.PI * 2); ctx.fill();
    if (e.ry > 2.5) {
      ctx.save(); ctx.beginPath(); ctx.ellipse(x, y, e.rx, e.ry, 0, 0, Math.PI * 2); ctx.clip();
      ctx.fillStyle = MOOVI.color.iris; ctx.fillRect(x - e.rx, y + e.ry * 0.45, e.rx * 2, e.ry); ctx.restore();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x + e.rx * 0.3, y - e.ry * 0.4, e.rx * 0.24, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(x - e.rx * 0.3, y + e.ry * 0.35, e.rx * 0.1, 0, Math.PI * 2); ctx.fill();
    }
  });
  // halo: the red circle
  {
    const [rx, ry, on] = rv(11, N, [0, -1]);
    if (on) {
      const hy = -M_ * 1.2 * E.inOut(clamp(ex * 2 - 1)), h = g.halo;
      ctx.save(); ctx.translate(rx, ry + hy);
      ctx.strokeStyle = K.red; ctx.fillStyle = K.red;
      ctx.lineWidth = h.spoke; ctx.lineCap = 'butt';
      for (const s of h.spokes) { ctx.beginPath(); ctx.moveTo(h.x, h.y); ctx.lineTo(s.x, s.y); ctx.stroke(); }
      ctx.lineWidth = h.T * 2; ctx.beginPath(); ctx.ellipse(h.x, h.y, h.R, h.R * h.tilt, h.roll, 0, Math.PI * 2); ctx.stroke();
      for (const s of h.spokes) { ctx.beginPath(); ctx.arc(s.x, s.y, h.knob * (s.front > 0 ? 1 : 0.82), 0, Math.PI * 2); ctx.fill(); }
      ctx.beginPath(); ctx.arc(h.x, h.y, h.hub, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
  }
  // construction annotations while exploded
  if (ex > 0.02 && o.reveal == null) {
    const a = smooth(clamp(ex * 1.5 - 0.3));
    ctx.lineWidth = 1 / ANCHOR.s; ctx.strokeStyle = `rgba(243,241,236,${0.55 * a})`;
    ctx.setLineDash([3 / ANCHOR.s * 2, 3 / ANCHOR.s * 2]);
    ctx.beginPath(); ctx.ellipse(b.x, b.y, b.rx, b.ry, 0, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
    ctx.strokeStyle = `rgba(227,36,27,${0.9 * a})`;
    Q.forEach(([sx, sy], i) => { const [qx, qy] = qOff[i], sp = b.y + 13; ctx.strokeRect((sx < 0 ? b.x - b.rx : b.x) + sx * gap + qx, (sy < 0 ? b.y - b.ry : sp) + sy * gap + qy, b.rx, sy < 0 ? sp - (b.y - b.ry) : b.y + b.ry - sp); });
    // dimension lines
    ctx.strokeStyle = `rgba(243,241,236,${0.8 * a})`; ctx.fillStyle = `rgba(243,241,236,${0.9 * a})`;
    const dy = b.y + 13, x0 = -b.rx - M_, x1 = b.rx + M_, ka = E.out(clamp(ex * 1.4));
    ctx.beginPath(); ctx.moveTo(x0, dy); ctx.lineTo(x0 + (x1 - x0) * ka, dy); ctx.moveTo(x0, dy - 3); ctx.lineTo(x0, dy + 3); ctx.moveTo(x1, dy - 3); ctx.lineTo(x1, dy + 3); ctx.moveTo(0, dy - 3); ctx.lineTo(0, dy + 3); ctx.stroke();
    ctx.save(); ctx.scale(1 / ANCHOR.s, 1 / ANCHOR.s);
    TN(ctx, String(Math.round(60 * ka)), -30 * ANCHOR.s - 8, (dy - 3) * ANCHOR.s, 13, 600, `rgba(243,241,236,${a})`);
    TN(ctx, String(Math.round(60 * ka)), 30 * ANCHOR.s - 8, (dy - 3) * ANCHOR.s, 13, 600, `rgba(243,241,236,${a})`);
    TN(ctx, 'r ' + String(Math.round(24 * ka)), (g.halo.R + 46) * ANCHOR.s, (g.halo.y - M_ * 1.2 + 4) * ANCHOR.s, 13, 600, `rgba(227,36,27,${a})`);
    ctx.restore();
  }
}

// ---------------- the page ----------------
function dynamicPage(g, t, c) {
  const u = t - T0;
  // header clock (seconds tick)
  const sec = Math.floor(t * 1) % 60, mm = 40 + Math.floor((t - 20) / 60);
  TN(g, `18:${mm}:${String(sec).padStart(2, '0')}`, colR(11), 50, 16, 600, K.ink, { align: 'right' });
  // the big red minutes numeral rolls 07 -> 06 on the snap (30.0)
  const rk = E.hard(inv(29.95, 30.2, t));
  g.save(); g.beginPath(); g.rect(colX(9) - 10, 96, 430, 186); g.clip();
  g.font = `800 236px ${'"Inter Tight"'}`; g.letterSpacing = '-12px'; g.fillStyle = K.red;
  g.fillText('07', colX(9) - 12, 270 - rk * 200); g.fillText('06', colX(9) - 12, 470 - rk * 200);
  g.restore();
  // active index row steps down on every beat
  const ai = (Math.floor((t - 25) / 0.5) % 6 + 6) % 6, y = 630 + ai * 48;
  g.fillStyle = K.paper; g.fillRect(colX(0), y - 15, 40, 19);
  TN(g, INDEX[ai][0], colX(0), y, 15, 700, K.red);
  const sw = E.out(clamp(((t - 25) % 0.5) / 0.3));
  g.fillStyle = K.red; g.fillRect(colX(0), y + 15.5, 414 * sw, 2);
  // timetable: the first row's red dot blinks on the beat; "in 7'" ticks
  if (Math.floor(t * 2) % 2 === 0) { g.fillStyle = K.red; g.beginPath(); g.arc(colX(10) + 86, 428, 5, 0, Math.PI * 2); g.fill(); }
  // ruler indicator follows his x (the hand during the wave)
  const gx = 960 + Math.sin(t * 2) * 4 + smooth(inv(30.05, 30.3, t)) * (1 - smooth(inv(30.72, 30.92, t))) * 238;
  g.fillStyle = K.red; g.beginPath(); g.moveTo(gx, 996); g.lineTo(gx - 7, 984); g.lineTo(gx + 7, 984); g.closePath(); g.fill();
  TN(g, String(Math.round((gx - colX(3)) / 6)).padStart(3, '0'), gx + 12, 990, 12, 600, K.red);
}
export function renderWorld(ctx, t, o = {}) {
  if (!S) return;
  const c = o.cam || cam(t);
  ctx.save();
  ctx.fillStyle = K.board; ctx.fillRect(0, 0, W, H);
  plane(ctx, c, 0.88); ctx.drawImage(S.board, -400, -360, 2800, 1800);
  plane(ctx, c, 1);
  // page shadow on the board, then the page
  ctx.fillStyle = 'rgba(0,0,0,0.10)'; ctx.fillRect(6, 10, 1920, 1080); ctx.fillStyle = 'rgba(0,0,0,0.06)'; ctx.fillRect(2, 4, 1920, 1080);
  ctx.drawImage(S.page, 0, 0, 1920, 1080);
  dynamicPage(ctx, t, c);
  if (!o.noMoovi) { swissMoovi(ctx, t, { cam: c }); }
  // acetate overlay (front plane, parallax) with the phasing column pulse
  plane(ctx, c, 1.12);
  ctx.fillStyle = 'rgba(0,0,0,0.035)'; ctx.fillRect(-40 + 8, -40 + 12, 2000, 1160);
  ctx.drawImage(S.acet, -40, -40);
  const pa = Math.floor(t * 8) % 12, pb = Math.floor(t * 8 * 12 / 13) % 12;
  for (const [i, a] of [[pa, 0.075], [pb, 0.06]]) { ctx.fillStyle = `rgba(227,36,27,${a})`; ctx.fillRect(colX(i), -40, G.CW, 1160); }
  // film sheen: a soft diagonal band that slides with the camera
  const sx = 700 + c.ox * 3 + (t - T0) * 120;
  const gr = ctx.createLinearGradient(sx, 0, sx + 500, 300); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.5, 'rgba(255,255,255,0.045)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = gr; ctx.fillRect(-40, -40, 2000, 1160);
  ctx.restore();
}

function render(ctx, t, api) {
  if (!S) return;
  if (t < TT) { renderWorld(ctx, t); return; }
  // LOUVRES: the twelve columns turn on their vertical axes, left to right; each blade's back face is the next page
  const [A, ag] = layer('sg-a'), [B, bg] = layer('sg-b');
  ag.clearRect(0, 0, W, H); renderWorld(ag, t);
  bg.clearRect(0, 0, W, H); api.renderScene(api.has?.('rawweb') ? 'rawweb' : 'rawweb', bg, t);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = K.red; ctx.fillRect(0, 0, W, H);
  const edges = [0]; for (let i = 1; i < 12; i++) edges.push(colX(i) - 12); edges.push(W);
  for (let i = 0; i < 12; i++) {
    const x0 = edges[i], x1 = edges[i + 1], w = x1 - x0, cx = (x0 + x1) / 2;
    const ts = TT + 0.02 + i * 0.026, th = Math.PI * E.inOut(inv(ts, ts + 0.27, t)), co = Math.cos(th), si = Math.sin(th);
    const src = co >= 0 ? A : B, k = Math.abs(co), ww = w * k;
    if (ww < 0.5) continue;
    const vs = 1 + 0.035 * si;                        // the near edge grows a touch as it turns (perspective hint)
    ctx.save(); ctx.translate(cx, 540); ctx.scale(k, vs); ctx.translate(-cx, -540);
    ctx.drawImage(src, x0, 0, w, H, x0, 0, w, H);
    // shading: the blade turns away from the key light
    if (si > 0.01) { const gr = ctx.createLinearGradient(x0, 0, x1, 0); const d = co >= 0 ? 1 : -1;
      gr.addColorStop(0, `rgba(0,0,0,${0.32 * si * (d > 0 ? 0.4 : 1)})`); gr.addColorStop(1, `rgba(0,0,0,${0.32 * si * (d > 0 ? 1 : 0.4)})`); ctx.fillStyle = gr; ctx.fillRect(x0, 0, w, H); }
    ctx.restore();
    // blade thickness edge
    if (si > 0.02) { const ex = co >= 0 ? cx + ww / 2 : cx - ww / 2, tw = 7 * si; ctx.fillStyle = '#111'; ctx.fillRect(co >= 0 ? ex : ex - tw, 540 - 540 * vs, tw, H * vs);
      ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(co >= 0 ? ex : ex - tw, 540 - 540 * vs, 1, H * vs); }
  }
}

export default { t0: T0, t1: T1, setup: prepare, render };
