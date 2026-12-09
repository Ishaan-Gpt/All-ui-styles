// 18 / 100 90s bevelled desktop, t 52.5 -> 55.5 (valid from 51.9: 17 pixelui's room scroll brings this desktop in).
// A full working mid-90s desktop at desktop resolution (960 x 540, 1 desktop px = 2 screen px, nearest-neighbour):
// teal field with icons, the taskbar on top (menu button, four task buttons, tray + clock), an explorer window (menus,
// toolbar, tree view, list view, status bar), a doodle-paint window (tool palette, canvas with marching ants, colour
// box), a CD player (LCD, level meter), the setup dialog copying files, and the "Moovi is ready" message box that
// zooms open. Moovi IS bevelled controls: a round skinned window (two-step bevel rim, a title-bar band across his
// crown, sunken eye wells, a sunken progress bar in his belly that fills with the install), scroll-bar arms, round
// button hands (sunken while pressing), raised feet, a raised halo ring with spoke bars and round knobs, and a
// dithered drop shadow. A faint CRT glass sits on top (scan lines, top-left glare, edge falloff).
//
// Five ideas (hero): 1 one grey window on teal / 2 a file-copy dialog / 3 an installer wizard / 4 a full working
// desktop with the taskbar on top and Moovi as a skinned round window installing himself (BUILT) / 5 the install is the
// story: his belly bar and the setup dialog fill together, then the message box (BUILT).
// Moovi's action: 1 waves / 2 drags a window / 3 double-clicks an icon / 4 presses OK on the beat (53.5) with his
// round-button hand: focus rect, inverted bevels (BUILT) / 5 then waves while the halo ticks double time (BUILT).
// Transition out -> memphis [54.9, 55.5): 1 minimise / 2 an error screen / 3 the solitaire bounce (cards: banned) /
// 4 a wallpaper change / 5 THE SCREENSAVER: the desktop goes idle and the pipes screensaver starts; shaded pipes grow
// in 90-degree runs with ball joints from the edges and thicken until they fill the frame; inside every pipe is the
// Memphis world; Moovi stays in front until a last ball joint swells through him (BUILT).
import { TL, ANCHOR, clamp, lerp, inv, smooth, E, kf, mooviGeom, haloAngle, noise1, layer } from '../core.js';
import { DW, DH, C, px, ants } from './bevel90s/ui.js';
import { R, bakeDesk, bakeClips, bakeDoodle, drawSetup, drawBox, drawDisc, drawTaskbar, zoomRect, cursor, tooltip, progress } from './bevel90s/desk.js';
import { drawMooviBevel, MV } from './bevel90s/moovi.js';

const [T0, T1] = TL.bevel90s, TS = T1 - 0.6;              // 52.5, 55.5, 54.9
const DONE = 53.2, OPEN0 = 53.22, OPEN1 = 53.34, PRESS = 53.5, REL = 53.62, CLOSE0 = 53.66, CLOSE1 = 53.8, WAVE0 = 53.85, WAVE1 = 54.55;
let B = null, DC = null, DG = null;
export async function prepare() {
  if (B) return;
  B = { desk: bakeDesk(), clips: bakeClips(), doodle: bakeDoodle(), glass: bakeGlass() };
  DC = new OffscreenCanvas(DW, DH); DG = DC.getContext('2d'); DG.imageSmoothingEnabled = false;
}
function bakeGlass() {
  const c = new OffscreenCanvas(1920, 1080), g = c.getContext('2d');
  for (let y = 1; y < 1080; y += 2) { g.fillStyle = 'rgba(0,0,0,0.055)'; g.fillRect(0, y, 1920, 1); }
  const v = g.createRadialGradient(960, 540, 420, 960, 540, 1150); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,10,20,0.30)');
  g.fillStyle = v; g.fillRect(0, 0, 1920, 1080);
  const gl = g.createLinearGradient(0, 0, 900, 700); gl.addColorStop(0, 'rgba(255,255,255,0.10)'); gl.addColorStop(0.45, 'rgba(255,255,255,0.03)'); gl.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gl; g.beginPath(); g.ellipse(380, 180, 900, 420, -0.35, 0, Math.PI * 2); g.fill();
  return c;
}

// ---------------- camera: ANCHOR -> log push toward the box and his hand -> drift -> ANCHOR by 54.85 ----------------
function cam(t) {
  const z = Math.exp(kf(t, [[52.5, 0], [53.45, Math.log(1.13), E.inOut], [54.15, Math.log(1.11), E.linear], [54.85, 0, E.inOut]]));
  const k = (z - 1) / 0.13;
  return { z, fx: lerp(960, 1190, k), fy: lerp(590, 500, k) + noise1(t * 0.6, 3) * 8 * k };
}
function applyCam(ctx, t) { const c = cam(t); ctx.translate(c.fx, c.fy); ctx.scale(c.z, c.z); ctx.translate(-c.fx, -c.fy); }

// ---------------- Moovi ----------------
function reach(t) { return E.inOut(inv(53.28, 53.46, t)) * (1 - E.inOut(inv(REL + 0.02, 53.84, t))); }
function geom(t) {
  const wave = smooth(inv(WAVE0, WAVE0 + 0.12, t)) * (1 - smooth(inv(WAVE1 - 0.12, WAVE1, t)));
  const rate = t > PRESS && t < 54.5 ? 2 : 1;
  const G = mooviGeom(t, { pose: { wave }, halo: haloAngle(t, rate) });
  const k = reach(t);
  if (k > 0) {
    const [bx, by, bw, bh] = R.ok, tx = (bx + bw / 2 - 480) / 1.7, ty = (by + bh / 2 - 295) / 1.7;
    const h = G.hands[1], push = t > PRESS - 0.02 && t < REL ? 1 : 0;
    h.x = lerp(h.x, tx - push * 1.5, k); h.y = lerp(h.y, ty + push * 1.2, k) - 8 * Math.sin(Math.PI * k) * (t < PRESS ? 1 : 0);
    G.arms[1].b = h;
  }
  return G;
}
function mooviCanvas(t) {
  const p = t < DONE ? progress(t) : 1;
  return drawMooviBevel(geom(t), { progress: p, pressed: t >= PRESS - 0.02 && t < REL });
}

// ---------------- the desktop (desktop px) ----------------
function drawDesk(t) {
  const g = DG; g.setTransform(1, 0, 0, 1, 0, 0);
  g.drawImage(B.desk, 0, 0);
  g.drawImage(B.clips, R.clips[0], R.clips[1]);
  g.drawImage(B.doodle, R.doodle[0], R.doodle[1]);
  // marching ants round the sun in the doodle
  ants(g, R.doodle[0] + 78, R.doodle[1] + 48, 52, 50, Math.floor(t * 16) % 8);
  drawDisc(g, t);
  const boxOn = t >= OPEN1 && t < CLOSE0, done = t >= DONE;
  drawSetup(g, t, !boxOn, done);
  if (t >= OPEN0 && t < OPEN1) zoomRect(g, R.setup, R.box, inv(OPEN0, OPEN1, t));
  if (boxOn) drawBox(g, t, t >= PRESS - 0.02 && t < REL);
  if (t >= CLOSE0 && t < CLOSE1) zoomRect(g, R.box, [344, 3, 128, 23], inv(CLOSE0, CLOSE1, t));
  drawTaskbar(g, t, boxOn ? '' : 'Moovi Setup');
}
function drawCursorTip(ctx, t) {
  // cursor + tooltip, in front of everything (desktop px under the camera)
  const g = DG;
  return (sc) => {
    if (t >= TS + 0.05) return;
    let x, y;
    if (t < DONE) { x = 790; y = 392; }
    else { const k = E.inOut(inv(53.4, 54.3, t)); x = Math.round(lerp(790, 880, k)); y = Math.round(lerp(392, 150, k)); }
    sc.save(); sc.imageSmoothingEnabled = false;
    const [c, lg] = layer('b90tip', 160, 40); lg.clearRect(0, 0, 160, 40);
    if (t > 53.95 && t < TS) { tooltip(lg, 0, 0, 'Moovi 1.0 is ready'); sc.drawImage(c, 0, 0, 160, 40, (800) * 2, 34 * 2, 320, 80); }
    const [cc, cg] = layer('b90cur', 16, 20); cg.clearRect(0, 0, 16, 20); cursor(cg, t, 0, 0, t < DONE);
    sc.drawImage(cc, x * 2, y * 2, 32, 40);
    sc.restore();
  };
}
export function renderWorld(ctx, t, o = {}) {
  drawDesk(t);
  ctx.save(); ctx.imageSmoothingEnabled = false; applyCam(ctx, t);
  ctx.drawImage(DC, 0, 0, DW * 2, DH * 2);
  if (!o.noMoovi) { const mc = mooviCanvas(t); ctx.drawImage(mc, MV.x * 2, MV.y * 2, MV.w * 2, MV.h * 2); }
  drawCursorTip(ctx, t)(ctx);
  ctx.restore();
  if (!o.noGlass) drawGlass(ctx, t);
}
export function drawMoovi(ctx, t) {
  const mc = mooviCanvas(t);
  ctx.save(); ctx.imageSmoothingEnabled = false; applyCam(ctx, t); ctx.drawImage(mc, MV.x * 2, MV.y * 2, MV.w * 2, MV.h * 2); ctx.restore();
}
export function drawGlass(ctx, t) { ctx.drawImage(B.glass, 0, 0); }

// ---------------- THE SCREENSAVER: pipes carrying the Memphis world ----------------
const PIPES = [
  { c: [220, 40, 40], t0: 54.92, pts: [[-60, 210], [540, 210], [540, 720], [290, 720], [290, 1140]] },
  { c: [40, 190, 70], t0: 54.97, pts: [[1980, 170], [1530, 170], [1530, 640], [1820, 640], [1820, 1010], [1250, 1010]] },
  { c: [235, 190, 30], t0: 55.03, pts: [[720, -60], [720, 330], [1310, 330], [1310, 870], [700, 870], [700, 1140]] },
  { c: [50, 90, 230], t0: 55.08, pts: [[1700, 1140], [1700, 470], [1980, 470]] },
];
const SPEED = 3000;
function pipePath(p, t) {
  const L = Math.max(0, (t - p.t0) * SPEED), path = new Path2D(), joints = [];
  let left = L; path.moveTo(...p.pts[0]); let head = p.pts[0];
  for (let i = 1; i < p.pts.length && left > 0; i++) {
    const a = p.pts[i - 1], b = p.pts[i], len = Math.hypot(b[0] - a[0], b[1] - a[1]), k = Math.min(1, left / len);
    head = [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; path.lineTo(...head); left -= len;
    if (k === 1 && i < p.pts.length - 1) joints.push(b);
  }
  return { path, joints, head, on: L > 0 };
}
function pipeW(t) { return 74 + 1700 * Math.pow(E.in(inv(55.1, 55.46, t)), 1.3); }
function bloomR(t) { return 640 * E.in(inv(55.26, 55.45, t)); }
function screensaver(ctx, t, api) {
  // 1) the idle desktop with Moovi held off (he is drawn on top)
  renderWorld(ctx, t, { noMoovi: true, noGlass: true });
  const w = pipeW(t), br = bloomR(t);
  const [mc, mg] = layer('b90mask'); mg.clearRect(0, 0, 1920, 1080);
  mg.lineCap = 'round'; mg.lineJoin = 'round'; mg.strokeStyle = '#fff'; mg.fillStyle = '#fff';
  const ps = PIPES.map(p => pipePath(p, t));
  ps.forEach(q => { if (!q.on) return; mg.lineWidth = w; mg.stroke(q.path); for (const j of q.joints) { mg.beginPath(); mg.arc(j[0], j[1], w * 0.62, 0, 7); mg.fill(); } });
  if (br > 0) { mg.beginPath(); mg.arc(960, 590, br, 0, 7); mg.fill(); }
  // 2) Memphis inside the pipes
  const [nc, ng] = layer('b90next'); ng.clearRect(0, 0, 1920, 1080);
  api.renderScene('memphis', ng, t);
  const fade = 1 - smooth(inv(55.22, 55.46, t));
  // tube shading layer: pipe hue wash, dark limbs, a hot highlight line (top-left light), sphere joints
  const [sc, sg] = layer('b90shade'); sg.clearRect(0, 0, 1920, 1080); sg.lineCap = 'round'; sg.lineJoin = 'round';
  ps.forEach((q, i) => {
    if (!q.on) return; const col = PIPES[i].c;
    sg.globalCompositeOperation = 'source-over';
    sg.strokeStyle = `rgba(${col},0.42)`; sg.lineWidth = w; sg.stroke(q.path);
    sg.strokeStyle = 'rgba(0,0,0,0.38)'; sg.lineWidth = w; sg.stroke(q.path);
    sg.globalCompositeOperation = 'destination-out'; sg.strokeStyle = 'rgba(0,0,0,0.75)'; sg.lineWidth = w * 0.7; sg.stroke(q.path);
    sg.strokeStyle = 'rgba(0,0,0,0.6)'; sg.lineWidth = w * 0.4; sg.stroke(q.path);
    sg.globalCompositeOperation = 'source-over';
    sg.save(); sg.translate(-w * 0.14, -w * 0.14); sg.strokeStyle = 'rgba(255,255,255,0.55)'; sg.lineWidth = Math.max(3, w * 0.09); sg.stroke(q.path); sg.restore();
    for (const j of q.joints) {
      const r = w * 0.62, gr = sg.createRadialGradient(j[0] - r * 0.35, j[1] - r * 0.35, r * 0.05, j[0], j[1], r);
      gr.addColorStop(0, 'rgba(255,255,255,0.7)'); gr.addColorStop(0.25, `rgba(${col},0.25)`); gr.addColorStop(0.8, `rgba(${col.map(v => v * 0.5 | 0)},0.45)`); gr.addColorStop(1, 'rgba(0,0,0,0.6)');
      sg.fillStyle = gr; sg.beginPath(); sg.arc(j[0], j[1], r, 0, 7); sg.fill();
    }
  });
  if (br > 0) { // the last ball joint swelling through him: a shaded rim
    const gr = sg.createRadialGradient(960 - br * 0.3, 590 - br * 0.3, br * 0.6, 960, 590, br);
    gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.8, 'rgba(220,40,40,0.15)'); gr.addColorStop(1, 'rgba(60,0,0,0.55)');
    sg.fillStyle = gr; sg.beginPath(); sg.arc(960, 590, br, 0, 7); sg.fill();
  }
  sg.globalCompositeOperation = 'destination-in'; sg.drawImage(mc, 0, 0); sg.globalCompositeOperation = 'source-over';
  ng.globalAlpha = fade; ng.drawImage(sc, 0, 0); ng.globalAlpha = 1;
  ng.globalCompositeOperation = 'destination-in'; ng.drawImage(mc, 0, 0); ng.globalCompositeOperation = 'source-over';
  drawGlass(ctx, t);
  ctx.globalAlpha = 1; ctx.drawImage(nc, 0, 0);
  // 3) Moovi in front of the pipes until the bloom takes him
  const [vc, vg] = layer('b90moovi'); vg.clearRect(0, 0, 1920, 1080); drawMoovi(vg, t);
  if (br > 0) { vg.globalCompositeOperation = 'destination-out'; vg.beginPath(); vg.arc(960, 590, br, 0, 7); vg.fill(); vg.globalCompositeOperation = 'source-over'; }
  ctx.drawImage(vc, 0, 0);
}

function render(ctx, t, api) {
  if (t >= T1 - 0.035) { api.renderScene('memphis', ctx, t); return; }
  if (t >= TS) { screensaver(ctx, t, api); return; }
  renderWorld(ctx, t, { noGlass: true });
  drawGlass(ctx, t);
}
export default { t0: T0, t1: T1, setup: prepare, render };
