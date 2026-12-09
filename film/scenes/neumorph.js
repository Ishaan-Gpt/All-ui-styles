// 04 neumorph: Soft UI. t 10.5 -> 13.5 (transition into 05 liquidmetal in [12.9, 13.5)). Canvas 2D.
// A soft-touch home controller: one off-white plastic, everything extruded or pressed in by paired shadows from one
// window light (with mullion and leaf shadows drifting across). Moovi is extruded from the same plastic (domed, seamless
// rims, ink-bead eyes in debossed sockets, a raised halo wheel floating higher). He presses the big Boost button beside
// him: it sinks in, and the room wakes control by control (knob detents and a number roll, the segmented pill slides,
// a toggle flips, the humidity slider glides, a mode button presses in).
//
// Five ideas (hero): 1 a panel of toggles  2 a dial turning alone  3 Moovi rising out of a flat surface
//   4 a full soft-UI home controller, Moovi of the same plastic, his press driving the panel (BUILT)
//   5 window daylight moving across the soft plastic (BUILT, as the light)
// Moovi's action: 1 wave 2 turns the dial 3 a toggle 4 presses the big Boost button: it sinks, the room wakes (BUILT)
//   5 presses himself into the surface (BUILT, as the transition)
// Transition out: 1 crossfade (banned) 2 iris (generic) 3 the light swings round 4 everything flattens
//   5 THE MOULD: Moovi presses himself into the surface, his extrusion inverts into a Moovi-shaped debossed mould,
//   liquid metal pours in and fills it from the bottom (the next scene's Moovi in his exact place), then the debossed
//   rim widens outward with its inner shadow until the frame is the metal world (BUILT)
import { W, H, TL, NEXT, ANCHOR, clamp, lerp, inv, smooth, E, bez, kf, noise1, rng, grain, layer, rr,
  mooviGeom, mooviLife, mooviPath, haloPath, haloAngle, drawMooviEyes } from '../core.js';
import { icon } from './glass/ui.js';
import { SURF, DARK, INK, INK2, WELL, raised, inset, insetSmall, convex, flat, rims, etxt, knob } from './neumorph/soft.js';

const T0 = TL.neumorph[0], T1 = TL.neumorph[1], TX = T1 - 0.6, TP = 11.5, NX = NEXT.neumorph;
const ACC = '#6FAEE0', ACC2 = '#8ED0F5';
let A = null;

// ---------------- camera ----------------
function cam(t) {
  const bump = kf(t, [[10.2, 0], [11.55, 1, bez(0.42, 0, 0.25, 1)], [12.86, 0, bez(0.5, 0, 0.3, 1)]]);
  const z = Math.exp(Math.log(1.065) * bump) * (t < T0 ? 1 - 0.004 * (T0 - t) : 1);
  const r = -0.007 * bump, px = -70 * bump, sh = t > TP ? 3 * Math.exp(-(t - TP) * 12) * Math.sin((t - TP) * 62) : 0;
  return { z, r, px, py: 8 * bump + sh, bump };
}
function xf(c, p = 1) {
  const z = 1 + (c.z - 1) * p, cr = Math.cos(c.r * p), sr = Math.sin(c.r * p), P = [960, 590];
  const a = z * cr, b = z * sr, cc = -z * sr, d = z * cr;
  return [a, b, cc, d, P[0] - (a * P[0] + cc * P[1]) + c.px * p, P[1] - (b * P[0] + d * P[1]) + c.py * p];
}
const mul = (X, s, tx, ty) => [X[0] * s, X[1] * s, X[2] * s, X[3] * s, X[0] * tx + X[2] * ty + X[4], X[1] * tx + X[3] * ty + X[5]];

// ---------------- state over time ----------------
const pressK = (t) => kf(t, [[11.46, 0], [11.54, 1, E.in], [11.62, 0.86, E.out], [11.7, 0.92]]);   // the big button: 0 raised, 1 pressed (latched)
const steps = [11.6, 11.76, 11.92, 12.08];
const setT = (t) => 21 + 0.5 * steps.reduce((s, ti) => s + E.outBack(inv(ti, ti + 0.13, t)), 0);
const tempAng = (v) => (135 + (v - 16) / 12 * 270) * Math.PI / 180;
const segPos = (t) => 1 + (t > 11.62 ? 1 - Math.exp(-(t - 11.62) * 9) * Math.cos((t - 11.62) * 26) : 0);
const studyOn = (t) => { const d = t - 11.72; return d <= 0 ? 0 : 1 - Math.exp(-d * 11) * Math.cos(d * 24); };
const humid = (t) => 46 + 6 * E.inOut(inv(11.78, 12.3, t));
const modeHeat = (t) => smooth(inv(11.86, 11.96, t));
const mooviH = (t) => kf(t, [[12.9, 1], [13.03, -0.85, E.in]]);         // height: 1 raised -> -0.85 debossed (the mould)
const liquid = (t) => E.inOut(inv(12.99, 13.14, t));                      // the mould fills from the bottom
const wellR = (t) => 1500 * Math.pow(inv(13.08, T1 - 0.04, t), 2.0);       // the mould's rim widens outward

// ---------------- static layout (world px at ANCHOR) ----------------
const D = { x: 420, y: 515 };
const circ = (x, y, r) => { const p = new Path2D(); p.arc(x, y, r, 0, Math.PI * 2); return p; };
const rrp = (x, y, w, h, r) => { const p = new Path2D(); p.roundRect(x, y, w, h, r); return p; };
const ring = (x, y, r0, r1) => { const p = new Path2D(); p.arc(x, y, r1, 0, Math.PI * 2, false); p.moveTo(x + r0, y); p.arc(x, y, r0, 0, Math.PI * 2, true); return p; };
const DISC = circ(D.x, D.y, 236), GROOVE = ring(D.x, D.y, 156, 192), KNOB = circ(D.x, D.y, 140);
const RC = { x: 1370, y: 206, w: 430, h: 300 }, HC = { x: 1370, y: 534, w: 430, h: 150 };
const RCp = rrp(RC.x, RC.y, RC.w, RC.h, 34), HCp = rrp(HC.x, HC.y, HC.w, HC.h, 34);
const BTN = { x: 1298, y: 556, r: 54 }, BTNp = circ(BTN.x, BTN.y, BTN.r);
const HDR = [[196, 94, 30], [1600, 94, 28], [1680, 94, 28], [1760, 94, 28]].map(([x, y, r]) => ({ x, y, r, p: circ(x, y, r) }));
const MODES = [0, 1, 2, 3].map(i => { const x = 1370 + i * 116.67, y = 716; return { x, y, p: rrp(x, y, 80, 80, 24) }; });
const SEG = { x: 740, y: 868, w: 440, h: 58 }, SEGp = rrp(SEG.x, SEG.y, SEG.w, SEG.h, 29);
const SCHED = rrp(292, 792, 256, 46, 23);
const ROWS = [['Lounge', '21° · 38%', 'home', 1], ['Study', '19° · 41%', 'grid', 0], ['Loft', '20° · 44%', 'moon', 1]];
const rowY = (i) => RC.y + 112 + i * 66;
const TRK = ROWS.map((r, i) => rrp(RC.x + 330, rowY(i) - 17, 70, 34, 17));
const WELLS = ROWS.map((r, i) => circ(RC.x + 54, rowY(i), 23));
const SLD = rrp(HC.x + 30, HC.y + 86, 370, 16, 8);

// ---------------- Moovi ----------------
function haloA(t) {
  const L1 = haloAngle(t, 1); if (t < TP) return L1;
  const te = Math.min(t, 12.5);
  return L1 + (haloAngle(te, 2) - haloAngle(TP, 2)) - (haloAngle(te, 1) - haloAngle(TP, 1));
}
function mooviG(t) {
  const life = mooviLife(t, 1);
  const sq = kf(t, [[12.78, 0], [12.9, 1, E.out], [13.0, 0.2]]);      // anticipation before he presses himself in
  life.squash *= 1 - 0.05 * sq;
  const pose = { point: kf(t, [[11.06, 0], [11.4, 1, E.outBack], [11.64, 1], [11.98, 0]]), down: sq * 0.6 };
  const g = mooviGeom(t, { life, pose, halo: haloA(t) });
  const dip = kf(t, [[11.42, 0], [11.52, 1, E.in], [11.7, 0, E.out]]);
  g.hands[1].x += dip * 4; g.hands[1].y += dip * 1.5;
  const look = kf(t, [[10.85, 0], [11.1, 1], [11.9, 1], [12.2, 0]]);
  for (const e of g.eyes) { e.x += 2.6 * look; e.y += 0.6 * look; }
  return g;
}
const MOOVI_X = (X) => mul(X, ANCHOR.s, ANCHOR.x, ANCHOR.y);

// ---------------- setup ----------------
async function setup() {
  // the window gobo: mullions + leaves, soft, baked at quarter res
  const gb = new OffscreenCanvas(560, 340), g = gb.getContext('2d');
  g.filter = 'blur(2.5px)'; g.fillStyle = '#000';
  g.save(); g.translate(280, 170); g.rotate(-0.42);
  for (const x of [-330, -40, 250]) g.fillRect(x, -400, 26, 800);
  g.fillRect(-500, -60, 1000, 22);
  g.restore();
  const r = rng(9);
  for (let i = 0; i < 26; i++) { // a leafy branch from the top-right
    const a = 2.3 + r() * 1.3, d = 40 + r() * 150, x = 520 + Math.cos(a) * d, y = 10 + Math.sin(a) * d * 0.7;
    g.save(); g.translate(x, y); g.rotate(r() * 6.28); g.beginPath(); g.ellipse(0, 0, 18 + r() * 12, 7 + r() * 4, 0, 0, 7); g.fill(); g.restore();
  }
  g.lineWidth = 4; g.strokeStyle = '#000'; g.beginPath(); g.moveTo(560, 0); g.quadraticCurveTo(470, 60, 380, 90); g.stroke();
  const vg = new OffscreenCanvas(480, 270), vgc = vg.getContext('2d');
  const sun = vgc.createRadialGradient(80, 30, 10, 120, 60, 420); sun.addColorStop(0, 'rgba(255,247,232,0.55)'); sun.addColorStop(1, 'rgba(255,247,232,0)');
  vgc.fillStyle = sun; vgc.fillRect(0, 0, 480, 270);
  const sh = vgc.createRadialGradient(260, 130, 120, 260, 150, 340); sh.addColorStop(0, 'rgba(120,135,160,0)'); sh.addColorStop(1, 'rgba(120,135,160,0.22)');
  vgc.fillStyle = sh; vgc.fillRect(0, 0, 480, 270);
  A = { gobo: gb, light: vg };
}

// ---------------- render ----------------
function drawDial(M, X, t) {
  const v = setT(t), ang = tempAng(v), heat = smooth(inv(11.56, 11.7, t));
  M.save(); M.setTransform(...X);
  // embossed ticks
  for (let i = 0; i <= 54; i++) {
    const a = (135 + i * 5) * Math.PI / 180, maj = i % 9 === 0, r0 = maj ? 202 : 207, r1 = 222, c = Math.cos(a), s = Math.sin(a);
    const on = a <= ang + 1e-3;
    M.lineCap = 'round'; M.lineWidth = maj ? 2.6 : 1.8;
    M.strokeStyle = 'rgba(255,255,255,0.95)'; M.beginPath(); M.moveTo(D.x + c * r0 + 1, D.y + s * r0 + 1); M.lineTo(D.x + c * r1 + 1, D.y + s * r1 + 1); M.stroke();
    M.strokeStyle = on ? ACC : `rgba(${DARK},0.95)`; M.beginPath(); M.moveTo(D.x + c * r0, D.y + s * r0); M.lineTo(D.x + c * r1, D.y + s * r1); M.stroke();
  }
  etxt(M, '16°', D.x - 186, D.y + 214, 15, 600, INK2, { align: 'center' }); etxt(M, '28°', D.x + 186, D.y + 214, 15, 600, INK2, { align: 'center' });
  M.restore();
}
function drawDialTop(M, X, t) {
  const v = setT(t), ang = tempAng(v), heat = smooth(inv(11.56, 11.7, t));
  M.save(); M.setTransform(...X);
  // the glowing arc in the groove
  const a0 = 135 * Math.PI / 180;
  M.save(); M.lineCap = 'round'; M.lineWidth = 15;
  const cg = M.createConicGradient(a0 - 0.2, D.x, D.y); cg.addColorStop(0, '#5E9FE0'); cg.addColorStop(0.75, ACC2); cg.addColorStop(1, '#5E9FE0');
  M.shadowColor = `rgba(111,174,224,${0.45 + 0.35 * heat})`; M.shadowBlur = 16 + 10 * heat;
  M.strokeStyle = cg; M.beginPath(); M.arc(D.x, D.y, 174, a0, ang); M.stroke(); M.restore();
  // the number, rolling in 0.5 detents
  let roll = null;
  steps.forEach((ti, i) => { const k = inv(ti, ti + 0.13, t); if (k > 0 && k < 1) roll = { i, k: E.outBack(k) }; });
  const f = (x) => x.toFixed(1);
  M.save(); M.beginPath(); M.rect(D.x - 130, D.y - 50, 260, 84); M.clip();
  const num = (s, dy) => { etxt(M, s, D.x - 8, D.y + 24 + dy, 88, 300, INK, { align: 'center', ls: -3 }); };
  if (roll) { num(f(21 + 0.5 * roll.i), -roll.k * 86); num(f(21 + 0.5 * (roll.i + 1)), (1 - roll.k) * 86); }
  else num(f(Math.round(v * 2) / 2), 0);
  M.restore();
  etxt(M, '°C', D.x + 98, D.y - 22, 22, 500, INK2);
  const lbl = heat > 0.5 ? 'HEATING TO 23°' : 'ECO · HOLD';
  etxt(M, lbl, D.x, D.y + 72, 13, 650, heat > 0.5 ? '#4C8CC8' : INK2, { align: 'center', ls: 2.6 });
  icon(M, 'sun', D.x, D.y - 88, 24, heat > 0.5 ? ACC : INK2, 2);
  M.restore();
}
function drawRooms(M, X, t) {
  M.save(); M.setTransform(...X);
  etxt(M, 'Rooms', RC.x + 30, RC.y + 52, 24, 650, INK); etxt(M, studyOn(t) > 0.5 ? '3 of 3 on' : '2 of 3 on', RC.x + RC.w - 30, RC.y + 52, 15, 600, INK2, { align: 'right' });
  ROWS.forEach(([n, sub, ic, on0], i) => {
    const y = rowY(i), on = i === 1 ? clamp(studyOn(t), 0, 1.15) : on0;
    icon(M, ic, RC.x + 54, y, 22, on > 0.5 ? '#4C8CC8' : INK2, 2);
    etxt(M, n, RC.x + 94, y - 3, 19, 650, INK); etxt(M, sub, RC.x + 94, y + 19, 14, 500, INK2);
    // the track's accent fill when on (inside the inset)
    if (on > 0.02) { M.save(); M.globalAlpha = clamp(on); const g = M.createLinearGradient(RC.x + 330, 0, RC.x + 400, 0); g.addColorStop(0, ACC2); g.addColorStop(1, ACC);
      M.fillStyle = g; rr(M, RC.x + 333, y - 14, 64, 28, 14); M.fill(); M.restore(); }
  });
  M.restore();
}
function drawRoomKnobs(M, X, t) {
  M.save(); M.setTransform(...X);
  ROWS.forEach(([n, sub, ic, on0], i) => { const on = i === 1 ? studyOn(t) : on0; knob(M, RC.x + 347 + 36 * on, rowY(i), 13, 3.2); });
  M.restore();
}
function drawHumid(M, X, t) {
  const v = humid(t), k = (v - 20) / 60, x0 = HC.x + 30, w = 370;
  M.save(); M.setTransform(...X);
  etxt(M, 'Humidity', HC.x + 30, HC.y + 50, 20, 650, INK); etxt(M, `${Math.round(v)}%`, HC.x + HC.w - 30, HC.y + 50, 20, 600, INK, { align: 'right' });
  const g = M.createLinearGradient(x0, 0, x0 + w * k, 0); g.addColorStop(0, ACC2); g.addColorStop(1, ACC);
  M.fillStyle = g; rr(M, x0 + 3, HC.y + 89, w * k - 3, 10, 5); M.fill();
  knob(M, x0 + w * k, HC.y + 94, 17, 4);
  M.fillStyle = `rgba(${DARK},0.9)`; M.beginPath(); M.arc(x0 + w * k, HC.y + 94, 4, 0, 7); M.fill();
  etxt(M, 'DRY', x0, HC.y + 132, 11, 650, INK2, { ls: 2 }); etxt(M, 'HUMID', x0 + w, HC.y + 132, 11, 650, INK2, { ls: 2, align: 'right' });
  M.restore();
}
function drawModes(M, X, t) {
  const h = modeHeat(t), N = ['Fan', 'Heat', 'Dry', 'Night'], I = ['wind', 'sun', 'drop', 'moon'];
  M.save(); M.setTransform(...X);
  MODES.forEach((m, i) => {
    const act = i === 0 ? 1 - h : i === 1 ? h : 0;
    icon(M, I[i], m.x + 40, m.y + 40, 28, act > 0.5 ? '#4C8CC8' : INK2, 2);
    etxt(M, N[i], m.x + 40, m.y + 112, 13, 600, act > 0.5 ? INK : INK2, { align: 'center', ls: 0.5 });
  });
  M.restore();
}
function drawSeg(M, X, t) {
  const p = segPos(t), sw = SEG.w / 3, L = ['Auto', 'Eco', 'Boost'];
  M.save(); M.setTransform(...X);
  const x = SEG.x + 6 + p * sw;
  M.save(); M.shadowColor = `rgba(${DARK},0.8)`; M.shadowBlur = 9; M.shadowOffsetX = M.shadowOffsetY = 3;
  M.fillStyle = SURF; rr(M, x, SEG.y + 6, sw - 12, SEG.h - 12, 23); M.fill();
  M.shadowColor = 'rgba(255,255,255,0.95)'; M.shadowOffsetX = M.shadowOffsetY = -3; M.fill(); M.restore();
  const g = M.createLinearGradient(x, SEG.y, x + sw, SEG.y + SEG.h); g.addColorStop(0, '#EEF2F7'); g.addColorStop(1, '#DCE2EA'); M.fillStyle = g; rr(M, x, SEG.y + 6, sw - 12, SEG.h - 12, 23); M.fill();
  L.forEach((s, i) => { const sel = 1 - clamp(Math.abs(p - i)); etxt(M, s, SEG.x + sw * (i + 0.5), SEG.y + 35, 17, sel > 0.5 ? 650 : 500, sel > 0.5 ? INK : INK2, { align: 'center' }); });
  if (p > 1.5) { M.fillStyle = ACC; M.save(); M.shadowColor = ACC; M.shadowBlur = 8; M.beginPath(); M.arc(SEG.x + sw * 2.5 + 38, SEG.y + 22, 3.5, 0, 7); M.fill(); M.restore(); }
  M.restore();
}
function drawHeader(M, X, t) {
  M.save(); M.setTransform(...X);
  M.strokeStyle = INK2; M.lineWidth = 2.2; M.lineCap = 'round';
  for (const dy of [-7, 0, 7]) { M.beginPath(); M.moveTo(186, 94 + dy); M.lineTo(206 - (dy === 7 ? 6 : 0), 94 + dy); M.stroke(); }
  etxt(M, 'Good evening, Nimo', 250, 92, 30, 650, INK, { ls: -0.4 }); etxt(M, 'Haven · 3 rooms · 21.4° inside', 250, 120, 16, 500, INK2);
  icon(M, 'search', 1600, 94, 22, INK2, 2); icon(M, 'bell', 1680, 94, 22, INK2, 2); icon(M, 'gear', 1760, 94, 22, INK2, 2);
  M.fillStyle = ACC; M.save(); M.shadowColor = ACC; M.shadowBlur = 6; M.beginPath(); M.arc(1691, 82, 4, 0, 7); M.fill(); M.restore();
  etxt(M, '22:00 → 19° night', 420, 821, 15, 600, INK2, { align: 'center' });
  M.restore();
}
function drawButtonFace(M, X, t) {
  const p = pressK(t), on = smooth(inv(11.5, 11.6, t));
  M.save(); M.setTransform(...X);
  const s = 1 - 0.03 * p, x = BTN.x, y = BTN.y;
  // power glyph
  M.strokeStyle = on > 0.5 ? '#4C8CC8' : INK2; M.lineWidth = 3; M.lineCap = 'round';
  if (on > 0.5) { M.shadowColor = 'rgba(111,174,224,0.8)'; M.shadowBlur = 10; }
  M.beginPath(); M.arc(x, y + 2, 15 * s, -Math.PI * 0.32, Math.PI * 1.32, false); M.stroke(); M.beginPath(); M.moveTo(x, y - 18 * s); M.lineTo(x, y - 2); M.stroke();
  M.shadowColor = 'transparent';
  if (on > 0) { M.globalAlpha = on * (0.7 + 0.3 * Math.sin(t * 5)); M.strokeStyle = ACC2; M.lineWidth = 2.5; M.beginPath(); M.arc(x, y, BTN.r + 12, 0, 7); M.stroke(); M.globalAlpha = 1; }
  etxt(M, 'BOOST', x, y + BTN.r + 40, 12, 700, on > 0.5 ? '#4C8CC8' : INK2, { align: 'center', ls: 2.4 });
  M.restore();
}
function moovi(M, X, t, h) {
  const g = mooviG(t), XM = MOOVI_X(X), body = mooviPath(g), both = new Path2D(body); both.addPath(haloPath(g));
  const rg = new Path2D(); { const hh = g.halo; rg.ellipse(hh.x, hh.y, hh.R + hh.T, (hh.R + hh.T) * hh.tilt, hh.roll, 0, Math.PI * 2, false); rg.moveTo(hh.x + (hh.R - hh.T), hh.y); rg.ellipse(hh.x, hh.y, hh.R - hh.T, (hh.R - hh.T) * hh.tilt, hh.roll, 0, Math.PI * 2, true); }
  const halo = haloPath(g); halo.addPath(rg); both.addPath(rg);
  return { g, XM, body, halo, both };
}
function drawMoovi(M, X, t, mv, h, liq) {
  const { g, XM, body, halo, both } = mv;
  const box = [XM[4] - 125 * XM[0], XM[5] - 152 * XM[0], 250 * XM[0] * 1.02, 232 * XM[0] * 1.02];
  if (h > 0) {
    raised(M, 'neu-B', [[body, XM, h]], 18 * h, 5.5, 0.85, 1, box);
    raised(M, 'neu-C', [[halo, XM, h]], 30 * h, 8, 0.6, 0.9, [box[0], box[1], box[2], box[3] * 0.5]);
    M.save(); M.setTransform(...XM); { const rg2 = M.createRadialGradient(-20, g.body.y - 26, 4, 4, g.body.y + 6, 82);
      rg2.addColorStop(0, '#F8FBFD'); rg2.addColorStop(0.45, '#E9EEF4'); rg2.addColorStop(0.8, '#D9E1EB'); rg2.addColorStop(1, '#CCD9E8'); M.fillStyle = rg2; M.fill(body); } M.restore();
    convex(M, halo, XM, [-42, g.halo.y - 32, 84, 64], 1, '#F4F7FB', '#D6DDE7');
    const k = clamp(h);
    rims(M, both, XM, box, [[3, 0.9 * k, -0.7, -0.7, '#fff', 1.5], [10, 0.3 * k, -0.7, -0.7, '#fff', 0], [3, 0.5 * k, 0.7, 0.7, `rgb(${DARK})`, 1.5], [12, 0.16 * k, 0.7, 0.7, `rgb(${DARK})`, 0]]);
    // knob domes on the halo: a soft specular on each bead
    M.save(); M.setTransform(...XM);
    for (const s of g.halo.spokes) { const kk = g.halo.knob, gr = M.createRadialGradient(s.x - kk * 0.4, s.y - kk * 0.45, 0, s.x, s.y, kk);
      gr.addColorStop(0, `rgba(255,255,255,${0.9 * k})`); gr.addColorStop(0.5, 'rgba(255,255,255,0)'); gr.addColorStop(1, `rgba(${DARK},${0.25 * k})`); M.fillStyle = gr; M.beginPath(); M.arc(s.x, s.y, kk, 0, 7); M.fill(); }
    M.restore();
  } else {
    flat(M, both, XM, WELL);
    inset(M, 'neu-I2', [[both, XM, -h]], 20, 6, 0.95, 1);
  }
  // eye sockets (debossed) and ink-bead eyes
  const sock = new Path2D(); for (const e of g.eyes) { sock.moveTo(e.x + e.rx + 3.4, e.y); sock.ellipse(e.x, e.y, e.rx + 3.4, Math.max(2, e.ry + 3.4), 0, 0, Math.PI * 2); }
  if (h > 0) { flat(M, sock, XM, WELL); insetSmall(M, sock, XM, [-35, g.body.y - 20, 70, 40], 6 * clamp(h), 9, 0.7 * clamp(h), clamp(h)); }
  M.save(); M.setTransform(...XM); drawMooviEyes(M, g); M.restore();
}
function renderNeu(M, t, api) {
  const c = cam(t), X = xf(c), h = mooviH(t);
  // the surface
  M.setTransform(1, 0, 0, 1, 0, 0); M.fillStyle = SURF; M.fillRect(0, 0, W, H);
  M.drawImage(A.light, 0, 0, W, H);
  const p = pressK(t), mh = modeHeat(t);
  // level A: raised cards, the dial disc, the buttons
  const RA = [[DISC, X], [RCp, X], [HCp, X], [BTNp, X, 1 - p], ...HDR.map(o => [o.p, X]), ...MODES.map((m, i) => [m.p, X, i === 0 ? mh : i === 1 ? 1 - mh : 1])];
  raised(M, 'neu-A', RA, 14, 4.5);
  convex(M, DISC, X, [D.x - 236, D.y - 236, 472, 472], 1, '#EBEFF5', '#DDE3EB');
  flat(M, RCp, X); flat(M, HCp, X);
  for (const o of HDR) convex(M, o.p, X, [o.x - o.r, o.y - o.r, o.r * 2, o.r * 2]);
  MODES.forEach((m, i) => convex(M, m.p, X, [m.x, m.y, 80, 80], 1));
  convex(M, BTNp, X, [BTN.x - BTN.r, BTN.y - BTN.r, BTN.r * 2, BTN.r * 2], 1 - 2 * p);
  // insets: the groove, the toggle tracks, slider, segmented control, schedule pill, icon wells, pressed buttons
  const IN = [[GROOVE, X], ...TRK.map(p2 => [p2, X]), [SLD, X], [SEGp, X], [SCHED, X], ...WELLS.map(p2 => [p2, X]), [BTNp, X, p],
    ...MODES.map((m, i) => [m.p, X, i === 0 ? 1 - mh : i === 1 ? mh : 0])];
  for (const [pp, XX, k = 1] of IN) if (k > 0.01) flat(M, pp, XX, WELL);
  inset(M, 'neu-I1', IN, 9, 3.2);
  drawDial(M, X, t); drawRooms(M, X, t); drawHumid(M, X, t); drawModes(M, X, t); drawHeader(M, X, t); drawButtonFace(M, X, t);
  // level B: the domed knob of the thermostat
  { const [kx, ky] = [X[0] * D.x + X[2] * D.y + X[4], X[1] * D.x + X[3] * D.y + X[5]], kr = 140 * X[0] + 40; raised(M, 'neu-K', [[KNOB, X]], 16, 5, 0.78, 0.95, [kx - kr, ky - kr, kr * 2, kr * 2]); }
  convex(M, KNOB, X, [D.x - 140, D.y - 140, 280, 280], 1, '#F1F5F9', '#D8DFE8');
  { const a = tempAng(setT(t)), ix = D.x + Math.cos(a) * 112, iy = D.y + Math.sin(a) * 112, dot = circ(ix, iy, 9);
    flat(M, dot, X, WELL); insetSmall(M, dot, X, [ix - 9, iy - 9, 18, 18], 3, 4, 0.55, 1);
    M.save(); M.setTransform(...X); M.fillStyle = ACC; M.shadowColor = ACC; M.shadowBlur = 10; M.beginPath(); M.arc(ix, iy, 4.5, 0, 7); M.fill(); M.restore(); }
  drawDialTop(M, X, t);
  drawSeg(M, X, t); drawRoomKnobs(M, X, t);
  // Moovi
  const mv = moovi(M, X, t, h);
  const lq = liquid(t), R = wellR(t);
  if (R <= 0) drawMoovi(M, X, t, mv, h, lq);
  // the room's light: window mullions and leaves drifting across the plastic
  const gx = -120 + 60 * Math.sin(t * 0.35) + (t - 10.5) * 22, gy = -60 + (t - 10.5) * 8;
  M.save(); M.setTransform(1, 0, 0, 1, 0, 0); M.globalAlpha = 0.06;
  M.drawImage(A.gobo, gx, gy, W * 1.17, H * 1.26); M.restore();
  // foreground: a big defocused dial right by the lens (bottom-right), parallax 1.6
  fg(M, c, t);
  // the mould: liquid metal fills Moovi's debossed shape, then the rim widens
  if (lq > 0) {
    const [nc, N] = layer('neu-N'); N.clearRect(0, 0, W, H); api.renderScene(NX, N, t);
    const [wm, wg] = layer('neu-wm'); wg.clearRect(0, 0, W, H); wg.setTransform(...mv.XM); wg.fillStyle = wg.strokeStyle = '#fff'; wg.fill(mv.both);
    if (R > 0) { wg.lineWidth = R * 2 / mv.XM[0]; wg.lineJoin = 'round'; wg.lineCap = 'round'; wg.stroke(mv.both); }
    wg.setTransform(1, 0, 0, 1, 0, 0);
    const top = mv.XM[5] - 150 * mv.XM[0], bot = mv.XM[5] + 75 * mv.XM[0], level = lerp(bot, top, lq);
    if (lq < 1) { wg.globalCompositeOperation = 'destination-out'; wg.fillRect(0, 0, W, level - (R > 0 ? R : 0)); }
    const [wc, wl] = layer('neu-wl'); wl.clearRect(0, 0, W, H); wl.drawImage(nc, 0, 0); wl.globalCompositeOperation = 'destination-in'; wl.drawImage(wm, 0, 0);
    if (lq < 1) { // the meniscus: a bright rolling edge on the rising metal
      wl.globalCompositeOperation = 'source-atop'; const mg = wl.createLinearGradient(0, level - 2, 0, level + 26);
      mg.addColorStop(0, 'rgba(255,255,255,0.95)'); mg.addColorStop(0.25, 'rgba(210,225,245,0.5)'); mg.addColorStop(1, 'rgba(120,140,170,0)'); wl.fillStyle = mg; wl.fillRect(0, level - 2, W, 30);
    }
    M.save(); M.setTransform(1, 0, 0, 1, 0, 0); M.drawImage(wc, 0, 0); M.restore();
    // the debossed rim keeps its inner shadow as it widens
    const fade = 1 - smooth(inv(T1 - 0.12, T1 - 0.04, t));
    if (fade > 0) inset(M, 'neu-I5', [[mv.both, mv.XM, fade, R > 0 ? R * 2 / mv.XM[0] : 0]], 22, 6, 0.9, 0.85);
  }
}
function fg(M, c, t) {
  const Xf = xf(c, 1.7), [f, g] = layer('neu-fg', 480, 270); g.clearRect(0, 0, 480, 270);
  g.setTransform(Xf[0] / 4, Xf[1] / 4, Xf[2] / 4, Xf[3] / 4, Xf[4] / 4, Xf[5] / 4);
  const x = 1975, y = 1160, r = 330;
  g.save(); g.shadowColor = `rgba(${DARK},0.9)`; g.shadowBlur = 20; g.shadowOffsetX = g.shadowOffsetY = 8;
  g.fillStyle = SURF; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.shadowColor = 'rgba(255,255,255,1)'; g.shadowOffsetX = g.shadowOffsetY = -8; g.fill(); g.restore();
  const gr = g.createRadialGradient(x + 60, y + 60, 20, x, y, r); gr.addColorStop(0, '#D9E0EA'); gr.addColorStop(0.8, '#E3E8EF'); gr.addColorStop(0.92, '#F8FAFC'); gr.addColorStop(1, '#CBD3DF');
  g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
  g.strokeStyle = '#8EC3EA'; g.lineWidth = 16; g.lineCap = 'round'; g.beginPath(); g.arc(x, y, r - 70, Math.PI * 1.05 + t * 0.2, Math.PI * 1.45 + t * 0.2); g.stroke();
  g.strokeStyle = `rgba(${DARK},0.95)`; g.lineWidth = 9;
  for (let i = 0; i < 40; i++) { const a = i / 40 * 6.283 + t * 0.15; g.beginPath(); g.moveTo(x + Math.cos(a) * (r - 30), y + Math.sin(a) * (r - 30)); g.lineTo(x + Math.cos(a) * (r - 14), y + Math.sin(a) * (r - 14)); g.stroke(); }
  const [f2, g2] = layer('neu-fg2', 480, 270); g2.clearRect(0, 0, 480, 270); g2.filter = 'blur(2.6px)'; g2.drawImage(f, 0, 0); g2.filter = 'none';
  M.save(); M.setTransform(1, 0, 0, 1, 0, 0); M.drawImage(f2, 0, 0, W, H); M.restore();
}
function render(ctx, t, api) {
  if (!A) return;
  const [mc, M] = layer('neu-M');
  renderNeu(M, t, api);
  M.setTransform(1, 0, 0, 1, 0, 0);
  const gk = 1 - smooth(inv(13.15, T1, t)); if (gk > 0) grain(M, t, 0.035 * gk, 41);
  ctx.drawImage(mc, 0, 0);
}
export default { t0: T0, t1: T1, setup, render };
