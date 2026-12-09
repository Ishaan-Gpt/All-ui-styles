// skeuo/bake.js: every static surface of the skeuomorphic desk, painted once (pure, seeded).
import { rng, clamp, lerp, noise2, fbm, smooth, FONT } from '../../core.js';

export const DESK = { x: -120, y: -120, w: 2160, h: 1320, s: 0.5 };
export const PAD = { x: 92, y: 176, w: 548, h: 730, rot: -0.035 };        // leather folio + legal pad
export const PANEL = { x: 1318, y: 186, w: 520, h: 704 };                 // brushed aluminium control plate
export const DIAL = { x: 1578, y: 420, r: 168 };
export const VU = { x: 1352, y: 652, w: 236, h: 160 };
export const TOG = [{ x: 1668, y: 742, label: 'LAMP' }, { x: 1772, y: 742, label: 'TAPE' }];
export const BASE = { x: 960, y: 808, rx: 196, ry: 36, h: 46 };           // Moovi's stitched leather base
const pad = 60; // shadow margin of baked objects

const oc = (w, h) => { const c = new OffscreenCanvas(Math.ceil(w), Math.ceil(h)); return [c, c.getContext('2d')]; };
const rgbS = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;

// ---------------- walnut desk (half res + a full-res pore tile) ----------------
function bakeDesk() {
  const D = DESK, cw = Math.ceil(D.w * D.s), ch = Math.ceil(D.h * D.s), [c, g] = oc(cw, ch), im = g.createImageData(cw, ch), d = im.data;
  for (let j = 0; j < ch; j++) for (let i = 0; i < cw; i++) {
    const X = D.x + i / D.s, Y = D.y + j / D.s;
    const plank = Math.floor((Y + 40) / 360), py = (Y + 40) - plank * 360;
    const w = fbm(X * 0.0011 + plank * 7.3, Y * 0.005, 3 + plank, 3);
    const gph = Y * 0.12 + w * 11 + 1.8 * fbm(X * 0.0042, Y * 0.03 + plank, 5, 2);
    let ring = 0.5 + 0.5 * Math.sin(gph); ring = ring * ring * ring;
    const fig = fbm(X * 0.0022, Y * 0.012, 9 + plank, 3), cat = 0.5 + 0.5 * Math.sin(X * 0.05 + fig * 6); // a touch of figure
    let col = [lerp(70, 128, 0.32 + 0.45 * fig), lerp(38, 76, 0.32 + 0.45 * fig), lerp(22, 44, 0.32 + 0.45 * fig)];
    const dk = 1 - 0.36 * ring - 0.05 * cat;
    let r = col[0] * dk, gg = col[1] * dk, b = col[2] * dk;
    if (py < 4) { const s = py < 2 ? 0.35 : 0.8; r *= s; gg *= s; b *= s; } // plank seam
    const k = (j * cw + i) * 4; d[k] = r; d[k + 1] = gg; d[k + 2] = b; d[k + 3] = 255;
  }
  g.putImageData(im, 0, 0);
  // pores: a full-res tile of thin dark streaks along the grain
  const [p, pg] = oc(512, 256), r = rng(41);
  for (let i = 0; i < 1300; i++) { const x = r() * 512, y = r() * 256, l = 4 + r() * 36; pg.fillStyle = `rgba(20,9,4,${0.05 + r() * 0.16})`; pg.fillRect(x, y, l, r() < 0.7 ? 1 : 2); if (x + l > 512) pg.fillRect(x - 512, y, l, 1); }
  for (let i = 0; i < 260; i++) { pg.fillStyle = `rgba(255,214,170,${0.03 + r() * 0.05})`; pg.fillRect(r() * 512, r() * 256, 10 + r() * 50, 1); }
  return { desk: c, pores: p };
}

// ---------------- leather tile (pebble grain) ----------------
function bakeLeather(base, seed) {
  const [c, g] = oc(256, 256), r = rng(seed);
  g.fillStyle = rgbS(base); g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 4200; i++) {
    const x = r() * 256, y = r() * 256, rr = 1 + r() * 2.6, dark = r() < 0.55;
    g.fillStyle = dark ? `rgba(20,8,2,${0.05 + r() * 0.08})` : `rgba(255,220,180,${0.03 + r() * 0.05})`;
    for (const [ox, oy] of [[0, 0], [256, 0], [-256, 0], [0, 256], [0, -256]]) { g.beginPath(); g.ellipse(x + ox, y + oy, rr, rr * (0.7 + r() * 0.4), r() * 3, 0, 7); g.fill(); }
  }
  // creases
  g.strokeStyle = 'rgba(20,8,2,0.10)'; g.lineWidth = 1;
  for (let i = 0; i < 26; i++) { let x = r() * 256, y = r() * 256; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (r() - 0.5) * 22; y += (r() - 0.5) * 22; g.lineTo(x, y); } g.stroke(); }
  return c;
}

function stitches(g, path, len = 9, gap = 6, w = 2.2) {
  g.save(); g.setLineDash([len, gap]); g.lineCap = 'round';
  g.lineWidth = w + 1.6; g.strokeStyle = 'rgba(10,4,0,0.55)'; g.translate(0, 1.4); g.stroke(path); g.translate(0, -1.4); // holes / shadow
  g.lineWidth = w; g.strokeStyle = '#EAD9B6'; g.stroke(path);
  g.lineWidth = w * 0.4; g.strokeStyle = 'rgba(255,255,255,0.55)'; g.translate(-0.5, -0.6); g.stroke(path);
  g.restore();
}

function brushed(g, x, y, w, h, seed, c0 = [206, 210, 214], c1 = [168, 172, 177]) {
  const gr = g.createLinearGradient(x, y, x + w * 0.3, y + h); gr.addColorStop(0, rgbS(c0)); gr.addColorStop(0.55, rgbS(lerpC(c0, c1, 0.5))); gr.addColorStop(1, rgbS(c1));
  g.fillStyle = gr; g.fillRect(x, y, w, h);
  const r = rng(seed);
  for (let i = 0; i < w * h / 90; i++) { const yy = y + r() * h, xx = x + r() * w - 100, l = 30 + r() * 380; g.fillStyle = r() < 0.5 ? `rgba(255,255,255,${0.04 + r() * 0.1})` : `rgba(40,44,50,${0.03 + r() * 0.08})`; g.fillRect(xx, yy, l, 1); }
}
const lerpC = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));

function deboss(g, s, x, y, font, align = 'center', ls = 3, ink = 'rgba(40,44,50,0.85)') {
  g.font = font; g.textAlign = align; g.letterSpacing = ls + 'px';
  g.fillStyle = 'rgba(255,255,255,0.7)'; g.fillText(s, x, y + 1.4);
  g.fillStyle = ink; g.fillText(s, x, y); g.letterSpacing = '0px';
}
function screw(g, x, y, r, a) {
  const gr = g.createRadialGradient(x - r * 0.3, y - r * 0.3, 1, x, y, r); gr.addColorStop(0, '#f2f2f0'); gr.addColorStop(0.7, '#a8a9a8'); gr.addColorStop(1, '#5d5f62');
  g.beginPath(); g.arc(x, y + 1, r + 1.5, 0, 7); g.fillStyle = 'rgba(255,255,255,0.6)'; g.fill();
  g.beginPath(); g.arc(x, y, r + 1.2, 0, 7); g.fillStyle = 'rgba(30,32,36,0.5)'; g.fill();
  g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = gr; g.fill();
  g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = '#3a3c40'; g.fillRect(-r * 0.8, -1.6, r * 1.6, 3.2); g.fillStyle = 'rgba(255,255,255,0.5)'; g.fillRect(-r * 0.8, 1.6, r * 1.6, 1); g.restore();
}

// ---------------- the folio with the legal pad ----------------
function bakePad() {
  const P = PAD, [c, g] = oc(P.w + pad * 2, P.h + pad * 2), r = rng(77);
  g.translate(pad, pad);
  // soft contact shadow (lamp upper-left: shadow falls down-right)
  g.save(); g.filter = 'blur(14px)'; g.fillStyle = 'rgba(12,5,0,0.55)'; g.beginPath(); g.roundRect(16, 22, P.w, P.h, 18); g.fill(); g.restore();
  // leather folio
  const lt = bakeLeather([104, 52, 28], 5);
  g.save(); g.beginPath(); g.roundRect(0, 0, P.w, P.h, 18); g.clip(); g.fillStyle = g.createPattern(lt, 'repeat'); g.fillRect(0, 0, P.w, P.h);
  const sh = g.createLinearGradient(0, 0, P.w, P.h); sh.addColorStop(0, 'rgba(255,200,150,0.16)'); sh.addColorStop(1, 'rgba(0,0,0,0.25)'); g.fillStyle = sh; g.fillRect(0, 0, P.w, P.h);
  g.restore();
  g.lineWidth = 2; g.strokeStyle = 'rgba(30,12,4,0.8)'; g.beginPath(); g.roundRect(1, 1, P.w - 2, P.h - 2, 17); g.stroke();
  g.strokeStyle = 'rgba(255,210,170,0.25)'; g.beginPath(); g.roundRect(3, 3, P.w - 6, P.h - 6, 15); g.stroke();
  const sp = new Path2D(); sp.roundRect(13, 13, P.w - 26, P.h - 26, 10); stitches(g, sp, 8, 6, 2);
  // a brass clip bar at the top
  // paper stack edges
  const px = 40, py = 66, pw = P.w - 80, ph = P.h - 104;
  for (let i = 3; i >= 1; i--) { g.fillStyle = i % 2 ? '#E9D88F' : '#F1E3A0'; g.beginPath(); g.moveTo(px + i * 2.5, py + 4); g.lineTo(px + pw + i * 1.5, py + 6); g.lineTo(px + pw + i * 2, py + ph + i * 3); g.lineTo(px + i * 1.2, py + ph + i * 2.6); g.closePath(); g.fill(); g.strokeStyle = 'rgba(90,70,20,0.35)'; g.lineWidth = 1; g.stroke(); }
  // top sheet, torn top edge
  const top = new Path2D(); top.moveTo(px, py + ph);
  top.lineTo(px, py + 10);
  for (let x = px; x <= px + pw; x += 5) top.lineTo(x, py + 6 + (r() - 0.5) * 7 + Math.sin(x * 0.07) * 2);
  top.lineTo(px + pw, py + ph); top.closePath();
  g.save(); g.shadowColor = 'rgba(40,20,0,0.35)'; g.shadowBlur = 6; g.shadowOffsetX = 2; g.shadowOffsetY = 3; g.fillStyle = '#F7E9A6'; g.fill(top); g.restore();
  g.save(); g.clip(top);
  const pap = g.createLinearGradient(px, py, px + pw, py + ph); pap.addColorStop(0, '#FBF0B4'); pap.addColorStop(1, '#EEDB8E'); g.fillStyle = pap; g.fillRect(px, py, pw, ph);
  for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(120,90,20,${r() * 0.06})`; g.fillRect(px + r() * pw, py + r() * ph, 1, 1); }
  // rules + double red margin
  g.fillStyle = 'rgba(80,120,190,0.42)'; for (let y = py + 120; y < py + ph - 10; y += 46) g.fillRect(px, Math.round(y) + 0.5, pw, 1.3);
  g.fillStyle = 'rgba(205,60,60,0.55)'; g.fillRect(px + 70, py, 1.4, ph); g.fillRect(px + 75, py, 1.4, ph);
  // coffee ring
  g.save(); g.translate(px + pw - 120, py + ph - 150); g.lineWidth = 7; g.strokeStyle = 'rgba(140,90,30,0.13)'; g.beginPath(); g.ellipse(0, 0, 70, 66, 0.2, 0.3, 5.9); g.stroke(); g.lineWidth = 2; g.strokeStyle = 'rgba(120,70,20,0.18)'; g.beginPath(); g.ellipse(0, 0, 73, 69, 0.2, 0.2, 5.7); g.stroke(); g.restore();
  // handwriting (italic serif, fountain-pen blue-black), pen pressure via slight alpha
  const ink = '#1D2B58';
  g.fillStyle = ink; g.font = `italic 400 54px ${FONT.serif}`; g.textAlign = 'left'; g.fillText('Saturday', px + 92, py + 98);
  g.strokeStyle = ink; g.lineWidth = 2.2; g.beginPath(); g.moveTo(px + 92, py + 108); g.bezierCurveTo(px + 150, py + 104, px + 220, py + 112, px + 270, py + 104); g.stroke();
  const items = ['oil the latch', 'call Nimo · 4 pm', 'tune the dial', 'brass for the halo', 'say hi to Kelo'];
  items.forEach((s, i) => { const y = py + 156 + i * 92; g.font = `italic 400 40px ${FONT.serif}`; g.globalAlpha = 0.92; g.fillText(s, px + 140, y); g.globalAlpha = 1;
    g.lineWidth = 2; g.strokeStyle = ink; g.beginPath(); g.roundRect(px + 96, y - 26, 26, 26, 4); g.stroke();
    if (i < 2) { g.lineWidth = 3.2; g.beginPath(); g.moveTo(px + 99, y - 14); g.lineTo(px + 108, y - 3); g.lineTo(px + 128, y - 36); g.stroke(); g.lineWidth = 1.6; g.beginPath(); g.moveTo(px + 140, y - 12); g.lineTo(px + 140 + g.measureText(s).width, y - 14); g.stroke(); }
  });
  // margin doodle: a little halo wheel
  g.save(); g.translate(px + 300, py + ph - 70); g.strokeStyle = ink; g.lineWidth = 1.8; g.globalAlpha = 0.8; g.beginPath(); g.ellipse(0, 0, 26, 10, -0.1, 0, 7); g.stroke();
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, x = Math.cos(a) * 44, y = Math.sin(a) * 17; g.beginPath(); g.moveTo(0, 0); g.lineTo(x, y); g.stroke(); g.beginPath(); g.arc(x, y, 5, 0, 7); g.stroke(); }
  g.font = `italic 400 30px ${FONT.serif}`; g.fillStyle = ink; g.fillText('brass?', 64, 8); g.restore();
  g.restore();
  // paper clip, top-right
  g.save(); g.translate(px + pw - 70, py - 18); g.rotate(0.12); g.lineWidth = 4.5; g.strokeStyle = '#9fa3a8'; g.lineCap = 'round'; g.beginPath();
  g.moveTo(0, 90); g.lineTo(0, 10); g.arc(12, 10, 12, Math.PI, 0); g.lineTo(24, 76); g.arc(14, 76, 10, 0, Math.PI); g.lineTo(4, 20); g.stroke();
  g.lineWidth = 1.4; g.strokeStyle = 'rgba(255,255,255,0.8)'; g.stroke(); g.restore();
  return c;
}

// ---------------- pencil (lies across the pad) ----------------
function bakePencil() {
  const [c, g] = oc(620, 90);
  g.translate(20, 40);
  g.save(); g.filter = 'blur(5px)'; g.fillStyle = 'rgba(15,6,0,0.5)'; g.fillRect(14, 12, 560, 20); g.restore();
  const body = g.createLinearGradient(0, -13, 0, 13); body.addColorStop(0, '#F7C744'); body.addColorStop(0.35, '#FFE07A'); body.addColorStop(0.5, '#E5A91F'); body.addColorStop(0.85, '#C98E12'); body.addColorStop(1, '#8a5e0a');
  g.fillStyle = body; g.fillRect(70, -13, 400, 26);
  g.fillStyle = 'rgba(0,0,0,0.12)'; g.fillRect(70, -1, 400, 2); g.fillRect(70, 7, 400, 1);
  // ferrule + eraser
  const fe = g.createLinearGradient(0, -14, 0, 14); fe.addColorStop(0, '#e9e2c8'); fe.addColorStop(0.4, '#c5b27a'); fe.addColorStop(1, '#6d5a2a');
  g.fillStyle = fe; g.fillRect(470, -14, 46, 28); g.fillStyle = 'rgba(60,40,10,0.5)'; for (let i = 0; i < 4; i++) g.fillRect(476 + i * 11, -14, 2, 28);
  const er = g.createLinearGradient(0, -13, 0, 13); er.addColorStop(0, '#f5a3a0'); er.addColorStop(0.5, '#e57d7a'); er.addColorStop(1, '#a24c4a'); g.fillStyle = er; g.beginPath(); g.roundRect(516, -13, 46, 26, [0, 8, 8, 0]); g.fill();
  // sharpened wood + lead
  g.beginPath(); g.moveTo(70, -13); g.lineTo(10, -2); g.lineTo(10, 2); g.lineTo(70, 13); g.closePath(); const wd = g.createLinearGradient(0, -13, 0, 13); wd.addColorStop(0, '#f0d3a8'); wd.addColorStop(1, '#b8875a'); g.fillStyle = wd; g.fill();
  g.beginPath(); g.moveTo(26, -5); g.lineTo(0, 0); g.lineTo(26, 5); g.closePath(); g.fillStyle = '#2b2b2e'; g.fill();
  g.font = `600 12px ${FONT.sans}`; g.fillStyle = 'rgba(40,30,0,0.6)'; g.letterSpacing = '2px'; g.fillText('TOVEL  HB  No.2', 210, 4); g.letterSpacing = '0px';
  return c;
}

// ---------------- the aluminium control panel ----------------
function bakePanel() {
  const P = PANEL, [c, g] = oc(P.w + pad * 2, P.h + pad * 2);
  g.translate(pad, pad);
  g.save(); g.filter = 'blur(18px)'; g.fillStyle = 'rgba(10,4,0,0.62)'; g.beginPath(); g.roundRect(18, 26, P.w, P.h, 26); g.fill(); g.restore();
  g.save(); g.beginPath(); g.roundRect(0, 0, P.w, P.h, 26); g.clip(); brushed(g, 0, 0, P.w, P.h, 3); g.restore();
  // bevel
  g.lineWidth = 3; g.strokeStyle = 'rgba(255,255,255,0.85)'; g.beginPath(); g.roundRect(1.5, 1.5, P.w - 3, P.h - 3, 25); g.stroke();
  g.lineWidth = 2; g.strokeStyle = 'rgba(40,42,48,0.6)'; g.beginPath(); g.roundRect(0, 0, P.w, P.h, 26); g.stroke();
  for (const [x, y] of [[24, 24], [P.w - 24, 24], [24, P.h - 24], [P.w - 24, P.h - 24]]) screw(g, x, y, 9, x * 0.37 + y);
  const ox = -P.x, oy = -P.y;
  // engraved groove around the dial area
  g.lineWidth = 1.5; g.strokeStyle = 'rgba(60,62,66,0.5)'; g.beginPath(); g.roundRect(26, 60, P.w - 52, 420, 18); g.stroke();
  g.strokeStyle = 'rgba(255,255,255,0.7)'; g.beginPath(); g.roundRect(27.5, 61.5, P.w - 52, 420, 18); g.stroke();
  deboss(g, 'WARMTH', DIAL.x + ox, 50 + 3, `600 21px ${FONT.fraunces}`, 'center', 6);
  // dial: recessed well, scale, numbers
  const dx = DIAL.x + ox, dy = DIAL.y + oy, R = DIAL.r;
  g.beginPath(); g.arc(dx, dy, R + 14, 0, 7); const well = g.createLinearGradient(dx - R, dy - R, dx + R, dy + R); well.addColorStop(0, 'rgba(50,52,58,0.7)'); well.addColorStop(1, 'rgba(255,255,255,0.9)'); g.fillStyle = well; g.fill();
  g.beginPath(); g.arc(dx, dy, R + 8, 0, 7); g.fillStyle = g.createConicGradient(0.3, dx, dy);
  const cg = g.createConicGradient(0.3, dx, dy); [0, 0.12, 0.25, 0.4, 0.55, 0.7, 0.85, 1].forEach((k, i) => cg.addColorStop(k, i % 2 ? '#8d9196' : '#eef0f2')); g.fillStyle = cg; g.fill();
  g.beginPath(); g.arc(dx, dy, R - 2, 0, 7); const face = g.createRadialGradient(dx - 30, dy - 40, 10, dx, dy, R); face.addColorStop(0, '#2c2a28'); face.addColorStop(1, '#0e0d0c'); g.fillStyle = face; g.fill();
  // scale: 0..10 over 270 degrees
  const a0 = Math.PI * 0.75, a1 = Math.PI * 2.25;
  for (let i = 0; i <= 50; i++) {
    const a = lerp(a0, a1, i / 50), maj = i % 5 === 0, r0 = R - 16, r1 = R - (maj ? 40 : 28);
    g.strokeStyle = i > 40 ? '#E8603C' : '#F1E9D8'; g.lineWidth = maj ? 3 : 1.4; g.beginPath(); g.moveTo(dx + Math.cos(a) * r0, dy + Math.sin(a) * r0); g.lineTo(dx + Math.cos(a) * r1, dy + Math.sin(a) * r1); g.stroke();
    if (maj) { g.font = `600 19px ${FONT.sans}`; g.fillStyle = '#F1E9D8'; g.textAlign = 'center'; g.fillText(String(i / 5), dx + Math.cos(a) * (R - 60), dy + Math.sin(a) * (R - 60) + 7); }
  }
  g.font = `italic 400 22px ${FONT.serif}`; g.fillStyle = 'rgba(241,233,216,0.75)'; g.textAlign = 'center'; g.fillText('cool', dx - 70, dy + 120); g.fillText('ember', dx + 70, dy + 120);
  // VU meter: recessed cream face
  const v = { x: VU.x + ox, y: VU.y + oy, w: VU.w, h: VU.h };
  g.beginPath(); g.roundRect(v.x - 8, v.y - 8, v.w + 16, v.h + 16, 12); const vw = g.createLinearGradient(v.x, v.y, v.x + v.w, v.y + v.h); vw.addColorStop(0, 'rgba(40,42,48,0.75)'); vw.addColorStop(1, 'rgba(255,255,255,0.9)'); g.fillStyle = vw; g.fill();
  g.beginPath(); g.roundRect(v.x, v.y, v.w, v.h, 8); const vf = g.createLinearGradient(0, v.y, 0, v.y + v.h); vf.addColorStop(0, '#FBEFC9'); vf.addColorStop(1, '#EBD8A4'); g.fillStyle = vf; g.fill();
  const vc = { x: v.x + v.w / 2, y: v.y + v.h + 40 };
  g.lineWidth = 2; g.strokeStyle = '#2a2420'; g.beginPath(); g.arc(vc.x, vc.y, 150, -Math.PI * 0.73, -Math.PI * 0.27); g.stroke();
  g.lineWidth = 5; g.strokeStyle = '#C8402C'; g.beginPath(); g.arc(vc.x, vc.y, 147, -Math.PI * 0.36, -Math.PI * 0.27); g.stroke();
  for (let i = 0; i <= 10; i++) { const a = lerp(-Math.PI * 0.73, -Math.PI * 0.27, i / 10); g.strokeStyle = i > 7 ? '#C8402C' : '#2a2420'; g.lineWidth = i % 5 ? 1.5 : 2.5; g.beginPath(); g.moveTo(vc.x + Math.cos(a) * 150, vc.y + Math.sin(a) * 150); g.lineTo(vc.x + Math.cos(a) * (i % 5 ? 140 : 134), vc.y + Math.sin(a) * (i % 5 ? 140 : 134)); g.stroke(); }
  g.font = `600 13px ${FONT.mono}`; g.fillStyle = '#2a2420'; g.textAlign = 'center'; ['-20', '-10', '-5', '0', '+3'].forEach((s, i) => { const a = lerp(-Math.PI * 0.73, -Math.PI * 0.27, [0, 0.3, 0.55, 0.8, 1][i]); g.fillText(s, vc.x + Math.cos(a) * 168, vc.y + Math.sin(a) * 168 + 5); });
  g.font = `italic 600 26px ${FONT.fraunces}`; g.fillStyle = '#2a2420'; g.fillText('VU', v.x + v.w / 2, v.y + v.h - 24);
  // toggles: nut plates + labels
  for (const T of TOG) {
    const x = T.x + ox, y = T.y + oy;
    deboss(g, T.label, x, y + 84, `600 15px ${FONT.fraunces}`, 'center', 5);
    deboss(g, 'ON', x, y - 64, `600 11px ${FONT.mono}`, 'center', 2); deboss(g, 'OFF', x, y + 60, `600 11px ${FONT.mono}`, 'center', 2);
    g.beginPath(); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + 0.5; g.lineTo(x + Math.cos(a) * 26, y + Math.sin(a) * 26); } g.closePath();
    const ng = g.createLinearGradient(x - 26, y - 26, x + 26, y + 26); ng.addColorStop(0, '#f4f5f6'); ng.addColorStop(1, '#7c8086'); g.fillStyle = ng; g.fill(); g.strokeStyle = 'rgba(30,32,36,0.6)'; g.lineWidth = 1.5; g.stroke();
    g.beginPath(); g.arc(x, y, 15, 0, 7); const ig = g.createRadialGradient(x, y, 2, x, y, 15); ig.addColorStop(0, '#202226'); ig.addColorStop(1, '#5a5e64'); g.fillStyle = ig; g.fill();
    // jewel lamp socket
    g.beginPath(); g.arc(x, y - 100, 17, 0, 7); const js = g.createLinearGradient(x - 17, y - 117, x + 17, y - 83); js.addColorStop(0, '#f0f1f2'); js.addColorStop(1, '#6f7378'); g.fillStyle = js; g.fill();
  }
  // odometer window for the readout
  const ow = { x: DIAL.x + ox - 62, y: DIAL.y + oy + 196 - 0, w: 124, h: 42 };
  g.beginPath(); g.roundRect(ow.x - 5, ow.y - 5, ow.w + 10, ow.h + 10, 8); const og = g.createLinearGradient(0, ow.y, 0, ow.y + ow.h); og.addColorStop(0, 'rgba(40,42,48,0.8)'); og.addColorStop(1, 'rgba(255,255,255,0.9)'); g.fillStyle = og; g.fill();
  g.fillStyle = '#121110'; g.beginPath(); g.roundRect(ow.x, ow.y, ow.w, ow.h, 5); g.fill();
  // maker's plate
  deboss(g, 'TOVEL · MODEL 2', P.w / 2, P.h - 30, `600 14px ${FONT.fraunces}`, 'center', 6, 'rgba(60,62,66,0.75)');
  return c;
}
export const ODO = { x: DIAL.x - 62, y: DIAL.y + 196, w: 124, h: 42 };

// knob: ribbed aluminium, with an orange index line (drawn rotated per frame)
function bakeKnob() {
  const R = 84, [c, g] = oc(R * 2 + 40, R * 2 + 40), x = R + 20, y = R + 20;
  g.save(); g.filter = 'blur(8px)'; g.fillStyle = 'rgba(0,0,0,0.6)'; g.beginPath(); g.arc(x + 8, y + 12, R, 0, 7); g.fill(); g.restore();
  g.beginPath(); for (let i = 0; i < 72; i++) { const a = i * Math.PI / 36, rr = i % 2 ? R : R - 3.5; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.closePath();
  const sg = g.createLinearGradient(x - R, y - R, x + R, y + R); sg.addColorStop(0, '#e9ebed'); sg.addColorStop(1, '#5c6066'); g.fillStyle = sg; g.fill();
  g.beginPath(); g.arc(x, y, R - 12, 0, 7); const cg = g.createConicGradient(0, x, y);
  [0, 0.1, 0.22, 0.35, 0.5, 0.62, 0.75, 0.88, 1].forEach((k, i) => cg.addColorStop(k, ['#f6f7f8', '#a9adb2', '#e2e4e6', '#8c9095', '#f1f2f3', '#9a9ea3', '#dcdee0', '#8f9398', '#f6f7f8'][i])); g.fillStyle = cg; g.fill();
  g.lineWidth = 1.5; g.strokeStyle = 'rgba(255,255,255,0.8)'; g.stroke();
  // index
  g.fillStyle = '#E8603C'; g.beginPath(); g.roundRect(x - 3.5, y - R + 16, 7, 36, 3.5); g.fill();
  return { c, R: R + 20 };
}

// dial glass: a convex cover with a soft specular arc and a window reflection
function bakeDialGlass() {
  const R = DIAL.r, [c, g] = oc(R * 2 + 20, R * 2 + 20), x = R + 10, y = R + 10;
  g.save(); g.beginPath(); g.arc(x, y, R - 2, 0, 7); g.clip();
  const sp = g.createLinearGradient(x - R, y - R, x + R * 0.2, y + R * 0.2); sp.addColorStop(0, 'rgba(255,248,235,0.34)'); sp.addColorStop(0.45, 'rgba(255,248,235,0.06)'); sp.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = sp; g.beginPath(); g.ellipse(x - 30, y - 40, R * 0.95, R * 0.8, -0.6, 0, 7); g.fill();
  g.strokeStyle = 'rgba(255,255,255,0.5)'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.arc(x, y, R - 14, Math.PI * 1.05, Math.PI * 1.42); g.stroke();
  g.strokeStyle = 'rgba(255,255,255,0.18)'; g.lineWidth = 16; g.beginPath(); g.arc(x, y, R - 30, Math.PI * 1.1, Math.PI * 1.36); g.stroke();
  g.restore();
  g.lineWidth = 2; g.strokeStyle = 'rgba(0,0,0,0.6)'; g.beginPath(); g.arc(x, y, R - 1, 0, 7); g.stroke();
  return c;
}

// ---------------- the stitched leather app header ----------------
function bakeHeader() {
  const w = 2160, h = 140, [c, g] = oc(w, h + 40), lt = bakeLeather([58, 30, 18], 9);
  g.save(); g.filter = 'blur(10px)'; g.fillStyle = 'rgba(0,0,0,0.6)'; g.fillRect(0, h - 10, w, 24); g.restore();
  g.fillStyle = g.createPattern(lt, 'repeat'); g.fillRect(0, 0, w, h);
  const sh = g.createLinearGradient(0, 0, 0, h); sh.addColorStop(0, 'rgba(255,210,160,0.12)'); sh.addColorStop(0.7, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(0,0,0,0.35)'); g.fillStyle = sh; g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(255,220,180,0.25)'; g.fillRect(0, h - 3, w, 1); g.fillStyle = 'rgba(0,0,0,0.7)'; g.fillRect(0, h - 2, w, 2);
  const s = new Path2D(); s.moveTo(0, h - 16); s.lineTo(w, h - 16); stitches(g, s, 10, 7, 2.4);
  const s2 = new Path2D(); s2.moveTo(0, 12); s2.lineTo(w, 12); stitches(g, s2, 10, 7, 2.4);
  return c;
}

// ---------------- Moovi's stitched leather base with a brass bezel ----------------
function bakeBase() {
  const B = BASE, w = B.rx * 2 + 160, hh = B.ry * 2 + B.h + 120, [c, g] = oc(w, hh), x = w / 2 - 20, y = 60, lt = bakeLeather([112, 56, 30], 13);
  g.save(); g.filter = 'blur(16px)'; g.fillStyle = 'rgba(10,4,0,0.7)'; g.beginPath(); g.ellipse(x + 30, y + B.h + 26, B.rx + 10, B.ry + 12, 0, 0, 7); g.fill(); g.restore();
  // side band
  g.save(); g.beginPath(); g.ellipse(x, y + B.h, B.rx, B.ry, 0, 0, Math.PI); g.lineTo(x - B.rx, y); g.ellipse(x, y, B.rx, B.ry, 0, Math.PI, 0, true); g.closePath(); g.clip();
  g.fillStyle = g.createPattern(lt, 'repeat'); g.fillRect(0, 0, w, hh);
  const sd = g.createLinearGradient(x - B.rx, 0, x + B.rx, 0); sd.addColorStop(0, 'rgba(255,200,150,0.18)'); sd.addColorStop(0.4, 'rgba(0,0,0,0.05)'); sd.addColorStop(1, 'rgba(0,0,0,0.5)'); g.fillStyle = sd; g.fillRect(0, 0, w, hh);
  const sp = new Path2D(); sp.ellipse(x, y + B.h - 9, B.rx - 1, B.ry, 0, 0.05, Math.PI - 0.05); stitches(g, sp, 7, 5, 1.8);
  g.restore();
  // brass plaque on the front
  g.save(); g.translate(x, y + B.ry + B.h * 0.52); const pg = g.createLinearGradient(0, -13, 0, 13); pg.addColorStop(0, '#f4d98c'); pg.addColorStop(0.5, '#c89a40'); pg.addColorStop(1, '#7a5718');
  g.beginPath(); g.roundRect(-62, -14, 124, 28, 5); g.fillStyle = pg; g.fill(); g.lineWidth = 1; g.strokeStyle = 'rgba(60,35,5,0.8)'; g.stroke();
  g.font = `600 15px ${FONT.fraunces}`; g.textAlign = 'center'; g.letterSpacing = '5px'; g.fillStyle = 'rgba(255,240,200,0.6)'; g.fillText('MOOVI', 2, 7); g.fillStyle = '#3e2a08'; g.fillText('MOOVI', 2, 6); g.letterSpacing = '0px';
  for (const sx of [-52, 52]) { g.beginPath(); g.arc(sx, 0, 3, 0, 7); g.fillStyle = '#5a3f10'; g.fill(); }
  g.restore();
  // top: brass bezel ring + leather inlay with saddle stitching
  g.beginPath(); g.ellipse(x, y, B.rx, B.ry, 0, 0, 7); const bz = g.createLinearGradient(x - B.rx, y - B.ry, x + B.rx, y + B.ry); bz.addColorStop(0, '#f6dd94'); bz.addColorStop(0.45, '#b8862e'); bz.addColorStop(0.7, '#e8c778'); bz.addColorStop(1, '#6e4c12'); g.fillStyle = bz; g.fill();
  g.save(); g.beginPath(); g.ellipse(x, y, B.rx - 10, B.ry - 6, 0, 0, 7); g.clip(); g.fillStyle = g.createPattern(lt, 'repeat'); g.fillRect(0, 0, w, hh);
  const tg = g.createRadialGradient(x - 60, y - 20, 10, x, y, B.rx); tg.addColorStop(0, 'rgba(255,210,160,0.2)'); tg.addColorStop(1, 'rgba(0,0,0,0.35)'); g.fillStyle = tg; g.fillRect(0, 0, w, hh);
  g.restore();
  const st = new Path2D(); st.ellipse(x, y, B.rx - 22, B.ry - 11, 0, 0, 7); stitches(g, st, 6, 4.5, 1.6);
  return { c, ox: x, oy: y };
}

// ---------------- the brass desk lamp shade (foreground) ----------------
function bakeLamp() {
  const [c, g] = oc(560, 360);
  g.translate(250, 120); g.rotate(0.42);
  // arm
  g.save(); g.strokeStyle = '#6f4f1c'; g.lineWidth = 16; g.lineCap = 'round'; g.beginPath(); g.moveTo(-20, -160); g.lineTo(-10, -40); g.stroke();
  g.strokeStyle = '#d8b25e'; g.lineWidth = 5; g.beginPath(); g.moveTo(-25, -160); g.lineTo(-15, -40); g.stroke(); g.restore();
  // shade: a cone, mouth facing down
  const sh = new Path2D(); sh.moveTo(-40, -50); sh.lineTo(40, -50); sh.lineTo(150, 90); sh.ellipse(0, 90, 150, 34, 0, 0, Math.PI); sh.closePath();
  const gr = g.createLinearGradient(-150, 0, 150, 0); gr.addColorStop(0, '#4b3210'); gr.addColorStop(0.25, '#e6c271'); gr.addColorStop(0.42, '#fff0c0'); gr.addColorStop(0.6, '#b98a34'); gr.addColorStop(1, '#3d2708');
  g.fillStyle = gr; g.fill(sh);
  g.strokeStyle = 'rgba(255,240,200,0.5)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(-36, -46); g.lineTo(36, -46); g.stroke();
  // rolled rim
  g.lineWidth = 9; const rim = g.createLinearGradient(-150, 0, 150, 0); rim.addColorStop(0, '#5a3d10'); rim.addColorStop(0.35, '#fff1c4'); rim.addColorStop(1, '#4a3008'); g.strokeStyle = rim; g.beginPath(); g.ellipse(0, 90, 150, 34, 0, 0, Math.PI); g.stroke();
  // glowing mouth
  g.beginPath(); g.ellipse(0, 90, 146, 30, 0, Math.PI, 0); g.lineTo(146, 90); g.ellipse(0, 90, 146, 30, 0, 0, Math.PI); g.closePath();
  const gl = g.createRadialGradient(0, 96, 4, 0, 90, 150); gl.addColorStop(0, '#fffbe8'); gl.addColorStop(0.35, '#ffe7a8'); gl.addColorStop(1, '#e8a64a'); g.fillStyle = gl; g.fill();
  g.beginPath(); g.ellipse(0, 92, 40, 12, 0, 0, 7); g.fillStyle = '#ffffff'; g.fill();
  return c;
}

// ---------------- foreground fountain pen (defocused) ----------------
function bakePen() {
  const [c, g] = oc(760, 140);
  g.translate(30, 70);
  const bd = g.createLinearGradient(0, -22, 0, 22); bd.addColorStop(0, '#1a1716'); bd.addColorStop(0.25, '#6d6560'); bd.addColorStop(0.4, '#221e1c'); bd.addColorStop(1, '#050404');
  g.fillStyle = bd; g.beginPath(); g.roundRect(90, -22, 560, 44, 22); g.fill();
  const gd = g.createLinearGradient(0, -24, 0, 24); gd.addColorStop(0, '#f7e2a0'); gd.addColorStop(0.4, '#c8952e'); gd.addColorStop(1, '#5d3d08');
  g.fillStyle = gd; g.fillRect(300, -23, 14, 46); g.fillRect(326, -23, 5, 46); g.beginPath(); g.roundRect(380, -30, 230, 10, 5); g.fill();
  g.beginPath(); g.moveTo(90, -16); g.lineTo(0, -4); g.lineTo(0, 4); g.lineTo(90, 16); g.closePath(); g.fill();
  const [b, bg] = oc(760, 140); bg.filter = 'blur(5px)'; bg.drawImage(c, 0, 0);
  return b;
}

export async function bakeAll() {
  const bm = (c) => createImageBitmap(c);
  const { desk, pores } = bakeDesk();
  const knob = bakeKnob(), base = bakeBase();
  return {
    desk: await bm(desk), pores, pad: await bm(bakePad()), pencil: await bm(bakePencil()), panel: await bm(bakePanel()),
    knob: await bm(knob.c), knobR: knob.R, dialGlass: await bm(bakeDialGlass()), header: await bm(bakeHeader()),
    base: await bm(base.c), baseO: [base.ox, base.oy], lamp: await bm(bakeLamp()), pen: await bm(bakePen()), PADM: pad,
  };
}
