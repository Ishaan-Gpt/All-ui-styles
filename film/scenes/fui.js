// 15 / 100 Sci-fi FUI, t 43.5 -> 46.5 (valid from 42.9 for cyberhud's transition in, Moovi at ANCHOR front-on). Canvas 2D.
// A film-grade specimen-analysis console: Moovi is a hologram wireframe schematic standing on an emitter table, read
// by a whole interface (specimen ID, gauges, oscilloscope, spoke-load histogram, telemetry table, radar, terrain,
// header clock and ruler, a bottom timeline whose clips are this shot's own beats). Amber primary, teal secondary,
// white only at the hottest points, one red REC. Hairlines, chamfers, condensed caps, mono numbers, stepped 12 Hz data.
//
// Five ideas (hero): 1 a wireframe Moovi on black / 2 a radar round him / 3 a medical scan bay / 4 a specimen
// analysis console with the hologram on an emitter table (BUILT) / 5 ...and the interface reacts to him: the clips
// read SCAN TURN WAVE, the halo callout's angle steps with his halo, the spoke histogram lights the active spoke (BUILT).
// Moovi's action: 1 waves / 2 spins / 3 is scanned / 4 a scan plane slices him top to bottom, each callout locks as the
// plane passes its part, then a full turntable revolution (BUILT) / 5 then he waves and the system records the wave as
// a time-ticked mocap trail with a GESTURE callout (BUILT).
// Transition out [45.9, 46.5) into 16 terminal: 1 glitch / 2 scanline wipe / 3 zoom into a screen / 4 vectors rasterise
// to a character grid / 5 (BUILT) RADIAL GAUGE IRIS: the gauge rings lock and spin up, then a segmented,
// counter-rotating gauge ring opens from his chest out past the corners; inside it is the terminal.
import { W, H, TL, NEXT, clamp, lerp, inv, smooth, E, bez, kf, noise1, rand, grain, layer, mooviGeom, mooviLife } from '../core.js';
import { OR, HOT, TEAL, WHITE, RED, c, font, mono, label, S, bakePanels, bakeBars, bakeBack, bakeFloor, bakeFore, livePanels, liveBars } from './fui/ui.js';
import { drawWire, makeProj, callout } from './fui/wire.js';

const T0 = TL.fui[0], T1 = TL.fui[1], TX = T1 - 0.6, NX = NEXT.fui; // 43.5, 46.5, 45.9, 'terminal'
let B = null;

// ---------------- camera + planes ----------------
function cam(t) {
  const z = kf(t, [[43.5, 1], [44.9, 1.065, bez(0.45, 0, 0.25, 1)], [45.86, 1, bez(0.55, 0, 0.3, 1)], [46.5, 1.02, E.linear]]);
  const fx = 960 + kf(t, [[43.5, 0], [44.9, 18, bez(0.45, 0, 0.25, 1)], [45.86, 0, bez(0.55, 0, 0.3, 1)]]);
  const fy = 590 + kf(t, [[43.5, 0], [44.9, -10, bez(0.45, 0, 0.25, 1)], [45.86, 0, bez(0.55, 0, 0.3, 1)]]);
  const r = kf(t, [[43.5, 0], [44.7, -0.014], [45.86, 0]]);
  return { z, fx, fy, r };
}
function plane(g, cm, k) {
  const s = 1 + (cm.z - 1) * k, ax = 960 + (cm.fx - 960) * k, ay = 590 + (cm.fy - 590) * k;
  g.setTransform(1, 0, 0, 1, 0, 0); g.translate(960, 590); g.rotate(cm.r * k); g.scale(s, s); g.translate(-ax, -ay);
}
// ---------------- story ----------------
const theta = (t) => kf(t, [[44.0, 0], [45.0, Math.PI * 2, bez(0.55, 0, 0.3, 1)]]);
const waveW = (t) => smooth(inv(45.02, 45.16, t)) * (1 - smooth(inv(45.68, 45.84, t)));
const scanY = (t) => (t < 43.55 || t > 44.4) ? null : lerp(-150, 72, E.inOut(inv(43.55, 44.35, t)));
const geoAt = (t) => mooviGeom(t, { pose: { wave: waveW(t) } });

async function setup() {
  const back = bakeBack(), fore = bakeFore();
  const sl = new OffscreenCanvas(4, 4), sg = sl.getContext('2d'); sg.fillStyle = 'rgba(0,0,0,0.22)'; sg.fillRect(0, 0, 4, 1);
  B = { back, floor: bakeFloor(), panels: bakePanels(), bars: bakeBars(), fore, scan: sl };
}

function rings(g, t, spin) {
  const cx = 960, cy = 590, sp = (r) => t * r + spin * r * 6;
  g.lineCap = 'butt';
  // A: three amber arcs (gap at the top for the halo)
  g.lineWidth = 2; g.strokeStyle = c(OR, 0.55);
  for (let i = 0; i < 3; i++) { const a = sp(0.25) + i * 2.094; g.beginPath(); g.arc(cx, cy, 300, a, a + 1.5); g.stroke(); }
  // B: tick ring
  g.lineWidth = 1; g.strokeStyle = c(TEAL, 0.38); g.beginPath();
  for (let i = 0; i < 120; i++) { const a = -sp(0.1) + i / 120 * Math.PI * 2, l = i % 10 === 0 ? 12 : 5; g.moveTo(cx + Math.cos(a) * 318, cy + Math.sin(a) * 318); g.lineTo(cx + Math.cos(a) * (318 + l), cy + Math.sin(a) * (318 + l)); }
  g.stroke();
  // C: thick segmented teal band
  g.lineWidth = 9; g.strokeStyle = c(TEAL, 0.16);
  for (let i = 0; i < 6; i++) { const a = -sp(0.3) + i * 1.047; g.beginPath(); g.arc(cx, cy, 356, a, a + 0.78); g.stroke(); }
  g.lineWidth = 1; g.strokeStyle = c(TEAL, 0.45);
  for (let i = 0; i < 6; i++) { const a = -sp(0.3) + i * 1.047; g.beginPath(); g.arc(cx, cy, 351, a, a + 0.78); g.stroke(); }
  // D: dashed amber with degree labels
  g.setLineDash([2, 6]); g.strokeStyle = c(OR, 0.35); g.beginPath(); g.arc(cx, cy, 398, 0, Math.PI * 2); g.stroke(); g.setLineDash([]);
  font(g, 400, 9, 'mono', 1); g.fillStyle = c(TEAL, 0.5); g.textAlign = 'center';
  for (let i = 0; i < 12; i++) { const a = sp(0.05) + i * Math.PI / 6; if (Math.sin(a) > 0.78) continue; g.fillText(String(i * 30).padStart(3, '0'), cx + Math.cos(a) * 414, cy + Math.sin(a) * 414 + 3); }
  g.textAlign = 'left';
}
function emitter(g, t) {
  const cx = 960, cy = 828;
  g.save(); g.globalCompositeOperation = 'lighter';
  // volumetric cone
  const cone = g.createLinearGradient(0, cy, 0, 120); cone.addColorStop(0, c(OR, 0.13)); cone.addColorStop(0.5, c(OR, 0.04)); cone.addColorStop(1, c(OR, 0));
  g.fillStyle = cone; g.beginPath(); g.moveTo(cx - 230, cy); g.lineTo(cx - 330, 120); g.lineTo(cx + 330, 120); g.lineTo(cx + 230, cy); g.closePath(); g.fill();
  // floor glow pool
  g.save(); g.translate(cx, cy); g.scale(1, 0.2); const pool = g.createRadialGradient(0, 0, 10, 0, 0, 560); pool.addColorStop(0, c(OR, 0.32)); pool.addColorStop(1, c(OR, 0));
  g.fillStyle = pool; g.fillRect(-560, -560, 1120, 1120); g.restore();
  // platform rings
  g.lineWidth = 2; g.strokeStyle = c(HOT, 0.8); g.beginPath(); g.ellipse(cx, cy, 236, 40, 0, 0, 7); g.stroke();
  g.lineWidth = 1; g.strokeStyle = c(TEAL, 0.5); g.beginPath(); g.ellipse(cx, cy + 6, 270, 48, 0, 0, 7); g.stroke();
  g.setLineDash([10, 8]); g.lineDashOffset = -t * 60; g.strokeStyle = c(OR, 0.7); g.lineWidth = 3; g.beginPath(); g.ellipse(cx, cy, 206, 34, 0, 0, 7); g.stroke(); g.setLineDash([]); g.lineDashOffset = 0;
  for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2 + t * 0.4, x = cx + Math.cos(a) * 252, y = cy + 3 + Math.sin(a) * 44; g.fillStyle = c(Math.sin(a) > 0 ? HOT : TEAL, Math.sin(a) > 0 ? 0.9 : 0.35); g.fillRect(x - 2, y - 1.5, 4, 3); }
  g.restore();
}
function scanLine(g, t) {
  const y0 = scanY(t); if (y0 == null) return;
  const y = Math.round(590 + y0 * 3.4) + 0.5, a = Math.sin(Math.PI * inv(43.55, 44.4, t));
  g.save(); g.globalCompositeOperation = 'lighter';
  const gr = g.createLinearGradient(0, y - 40, 0, y); gr.addColorStop(0, c(OR, 0)); gr.addColorStop(1, c(OR, 0.16 * a)); g.fillStyle = gr; g.fillRect(560, y - 40, 800, 40);
  g.strokeStyle = c(HOT, 0.9 * a); g.lineWidth = 1; g.beginPath(); g.moveTo(560, y); g.lineTo(1360, y); g.stroke();
  g.strokeStyle = c(OR, a); g.lineWidth = 2; g.beginPath(); g.moveTo(560, y - 10); g.lineTo(560, y + 10); g.moveTo(1360, y - 10); g.lineTo(1360, y + 10); g.stroke();
  mono(g, 'SLICE ' + ((y0 + 150) / 222).toFixed(3), 1368, y + 4, 11, HOT, a, 600); mono(g, 'Y ' + (y0 >= 0 ? '+' : '-') + Math.abs(y0).toFixed(1), 470, y + 4, 11, TEAL, a, 500);
  g.restore();
}

function render(ctx, t, api) {
  if (!B) return;
  const [fc, F] = layer('fui-F');
  const cm = cam(t), spin = smooth(inv(45.7, 45.92, t)) * (t - 45.7);
  // back plane
  plane(F, cm, 0.35); F.drawImage(B.back.cv, -B.back.ox, -B.back.oy);
  // floor + emitter + rings (k ~1)
  plane(F, cm, 0.92); F.drawImage(B.floor, 0, 720);
  plane(F, cm, 0.97); rings(F, t, spin);
  plane(F, cm, 1); emitter(F, t);
  // Moovi
  const geo = geoAt(t), th = theta(t);
  const W1 = drawWire(F, t, geo, th, { scanY: scanY(t) });
  scanLine(F, t);
  // mocap trail of the wave
  const ww = waveW(t);
  if (ww > 0.01 || (t > 45.0 && t < 45.95)) {
    const fade = clamp(inv(45.02, 45.12, t)) * (1 - clamp(inv(45.8, 45.92, t)));
    F.save(); F.globalCompositeOperation = 'lighter';
    let prev = null;
    for (let k = 0; k < 30; k++) {
      const tt = t - k * 0.022; if (tt < 45.0) break;
      const gk = geoAt(tt), pk = makeProj(theta(tt)).P(gk.hands[1].x, gk.hands[1].y, 16);
      const al = fade * (1 - k / 30);
      if (prev) { F.strokeStyle = c(HOT, al); F.lineWidth = 2.5; F.beginPath(); F.moveTo(prev[0], prev[1]); F.lineTo(pk[0], pk[1]); F.stroke(); }
      if (k % 4 === 0) { F.fillStyle = c(WHITE, al); F.fillRect(pk[0] - 3, pk[1] - 3, 6, 6); F.strokeStyle = c(OR, al); F.lineWidth = 1; F.strokeRect(pk[0] - 6.5, pk[1] - 6.5, 13, 13); if (k % 8 === 0 && k) mono(F, '-' + (k * 22) + 'ms', pk[0] + 10, pk[1] - 8, 9, TEAL, al); }
      prev = pk;
    }
    F.restore();
  }
  // callouts (track the 3D anchors)
  const out = 1 - smooth(inv(45.86, 46.0, t));
  const deg = Math.round(((geo.halo.angle * 180 / Math.PI) % 360 + 360) % 360);
  callout(F, t, 43.68, W1.hub[0], W1.hub[1], 132, 1, 'HALO ASSY', `8 SPK  ${String(deg).padStart(3, '0')} DEG  STEP ${Math.floor(t + 0.08) % 8 + 1}/8`, OR, out);
  const le = geo.eyes[0], leP = makeProj(th).P(le.x, le.y, W1.surfZ(le.x, le.y));
  callout(F, t, 43.94, leP[0], leP[1], 420, -1, 'OPTIC L / R', `10.0 x ${(12.4 * Math.max(0.07, mooviLife(t).open)).toFixed(1)}  TRACK ON`, OR, out * (th > 1.2 && th < 5.1 ? 0.35 : 1));
  const hR = W1.limbs[1];
  callout(F, t, 43.88, hR[0], hR[1], 470, 1, ww > 0.3 ? 'GESTURE  HI' : 'MANIP R', ww > 0.3 ? `WAVE ${(t - 45.02).toFixed(2)}s  9.0 Hz` : `X ${(geo.hands[1].x).toFixed(1)}  Y ${(geo.hands[1].y).toFixed(1)}`, ww > 0.3 ? HOT : OR, out);
  if (ww > 0.3) { // gesture strip chart under the callout: hand height over the last 0.6 s
    const ebx = hR[0] + Math.abs(470 - hR[1]) + 10, cy0 = 500, cw = 180, al = clamp((ww - 0.3) / 0.3) * out;
    F.save(); F.globalAlpha = al; F.strokeStyle = c(TEAL, 0.35); F.lineWidth = 1; F.strokeRect(S(ebx), S(cy0), cw, 36);
    for (let i = 1; i < 6; i++) { F.beginPath(); F.moveTo(S(ebx + i * cw / 6), cy0 + 30); F.lineTo(S(ebx + i * cw / 6), cy0 + 36); F.stroke(); }
    F.strokeStyle = c(HOT, 1); F.lineWidth = 1.5; F.beginPath();
    for (let i = 0; i <= 60; i++) { const tt = t - (60 - i) * 0.01, y = tt < 45.02 ? 0 : -6 * Math.sin(tt * 9 + 1) * waveW(tt); const px = ebx + i * cw / 60, py = cy0 + 18 + y * 2.2; i ? F.lineTo(px, py) : F.moveTo(px, py); }
    F.stroke(); F.fillStyle = c(WHITE, 1); F.fillRect(ebx + cw - 2, cy0 + 18 - 6 * Math.sin(t * 9 + 1) * ww * 2.2 - 2, 4, 4);
    F.restore();
  }
  const gc = makeProj(th).P(-geo.body.rx * 0.72, geo.body.y + 24, W1.surfZ(-geo.body.rx * 0.72, geo.body.y + 24));
  callout(F, t, 44.08, gc[0], gc[1], 790, -1, 'GEL CORE', 'D 0.97 g/cc  36.6 C', OR, out);
  const ft = makeProj(th).P(geo.feet[1].x, geo.feet[1].y, 22);
  callout(F, t, 44.3, ft[0], ft[1], 926, 1, 'PED R', 'CONTACT  0.4 mm', OR, out);
  // target brackets (lock) round him, breathing; they snap tight before the hand-off
  const lockK = E.outBack(clamp(inv(45.74, 45.9, t))), br = lerp(300, 248, lockK) + 4 * Math.sin(t * 4), bh = lerp(400, 340, lockK);
  F.strokeStyle = c(lockK > 0.5 ? HOT : TEAL, 0.85); F.lineWidth = 2;
  for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const x = 960 + sx * br, y = 470 + sy * bh; F.beginPath(); F.moveTo(x, y - sy * 34); F.lineTo(x, y); F.lineTo(x - sx * 34, y); F.stroke(); }
  // panels (front plane) + bars (screen glass)
  plane(F, cm, 1.12); F.drawImage(B.panels, 0, 0); livePanels(F, t);
  plane(F, cm, 1.2); F.drawImage(B.bars, 0, 0); liveBars(F, t);
  // foreground out-of-focus glass
  plane(F, cm, 1.7); F.globalCompositeOperation = 'lighter'; F.globalAlpha = 0.7;
  F.drawImage(B.fore.arc, 1180 + 40 * Math.sin(t * 0.7), -210); F.drawImage(B.fore.brk, -150, 140);
  F.globalAlpha = 1; F.globalCompositeOperation = 'source-over';
  // finish: bloom (half-res blur, additive), scanlines, vignette
  F.setTransform(1, 0, 0, 1, 0, 0);
  const [bc, bg] = layer('fui-bl', 480, 270); bg.clearRect(0, 0, 480, 270); bg.filter = 'blur(2.5px)'; bg.drawImage(fc, 0, 0, 480, 270); bg.filter = 'none';
  F.globalCompositeOperation = 'lighter'; F.globalAlpha = 0.55; F.drawImage(bc, 0, 0, W, H); F.globalAlpha = 1; F.globalCompositeOperation = 'source-over';
  F.fillStyle = F.createPattern(B.scan, 'repeat'); F.fillRect(0, 0, W, H);
  const vg = F.createRadialGradient(W / 2, H * 0.52, H * 0.4, W / 2, H / 2, H * 1.02); vg.addColorStop(0, 'rgba(0,6,8,0)'); vg.addColorStop(1, 'rgba(0,6,8,0.6)'); F.fillStyle = vg; F.fillRect(0, 0, W, H);
  grain(F, t, 0.05, 15);
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(fc, 0, 0);
  if (t >= TX) iris(ctx, t, api);
  ctx.restore();
}

// ---------------- transition: the radial gauge iris ----------------
const irisR = (t) => kf(t, [[TX, 0], [TX + 0.1, 70, E.out], [T1 - 0.08, 1300, bez(0.55, 0, 0.6, 1)]]);
function iris(ctx, t, api) {
  const R = irisR(t), cx = 960, cy = 590, rot = (t - TX) * 4.2;
  if (R <= 0.5) return;
  const [nc, N] = layer('fui-N'); N.clearRect(0, 0, W, H); api.renderScene(NX, N, t);
  // mask: the disc + counter-rotating teeth (annular sectors) that let the terminal show ahead of the edge
  const mask = new Path2D(); mask.arc(cx, cy, R, 0, Math.PI * 2);
  for (let i = 0; i < 12; i++) { const a = rot + i * Math.PI / 6; mask.moveTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R); mask.arc(cx, cy, R + 46, a, a + 0.3); mask.arc(cx, cy, R, a + 0.3, a, true); mask.closePath(); }
  for (let i = 0; i < 8; i++) { const a = -rot * 1.4 + i * Math.PI / 4; mask.moveTo(cx + Math.cos(a) * (R + 58), cy + Math.sin(a) * (R + 58)); mask.arc(cx, cy, R + 80, a, a + 0.12); mask.arc(cx, cy, R + 58, a + 0.12, a, true); mask.closePath(); }
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clip(mask); ctx.drawImage(nc, 0, 0);
  // inner lens shadow just inside the edge
  const sh = ctx.createRadialGradient(cx, cy, Math.max(0, R - 50), cx, cy, R + 80); sh.addColorStop(0, 'rgba(0,10,14,0)'); sh.addColorStop(0.4, 'rgba(0,10,14,0.35)'); sh.addColorStop(1, 'rgba(0,10,14,0.55)');
  ctx.fillStyle = sh; ctx.fillRect(0, 0, W, H);
  ctx.restore();
  // ring hardware on the edge (FUI strokes with a cheap glow)
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'lighter';
  const arcs = (r, w, col, a, segs, ph, len) => { ctx.lineWidth = w; ctx.strokeStyle = c(col, a); for (let i = 0; i < segs; i++) { const s = ph + i * Math.PI * 2 / segs; ctx.beginPath(); ctx.arc(cx, cy, r, s, s + len); ctx.stroke(); } };
  arcs(R, 8, OR, 0.25, 1, 0, Math.PI * 2); arcs(R, 2.2, HOT, 0.95, 1, 0, Math.PI * 2);
  arcs(R + 46, 1.5, TEAL, 0.8, 12, rot, 0.3); arcs(R + 23, 14, OR, 0.18, 6, -rot * 0.7, 0.6);
  arcs(R + 80, 1.2, OR, 0.7, 8, -rot * 1.4, 0.12);
  ctx.lineWidth = 1; ctx.strokeStyle = c(TEAL, 0.6); ctx.beginPath();
  for (let i = 0; i < 90; i++) { const a = rot * 0.5 + i / 90 * Math.PI * 2, l = i % 5 ? 6 : 14; ctx.moveTo(cx + Math.cos(a) * (R + 4), cy + Math.sin(a) * (R + 4)); ctx.lineTo(cx + Math.cos(a) * (R + 4 + l), cy + Math.sin(a) * (R + 4 + l)); }
  ctx.stroke();
  font(ctx, 500, 10, 'mono', 1); ctx.fillStyle = c(HOT, 0.85);
  for (let i = 0; i < 8; i++) { const a = -rot * 0.5 + i * Math.PI / 4, x = cx + Math.cos(a) * (R + 100), y = cy + Math.sin(a) * (R + 100); if (x < 560 && y > 880) continue; ctx.fillText(String(Math.round(R)).padStart(4, '0') + ' R', x - 18, y); }
  ctx.restore();
}

export default { t0: T0, t1: T1, setup, render };
