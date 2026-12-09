// cyberhud/city.js: baked megacity planes (sky + smog, far towers in haze, mid towers with window grids and vertical
// neon signs, near flanking buildings with balconies, pipes, AC units and edge neon), the rooftop (parapet + wet
// concrete + puddle mask) and the pre-smeared wet reflections. All seeded; drawn per frame with parallax.
import { FONT, rng, fbm, clamp, lerp } from '../../core.js';

export const CY = '#3FF4FF', MG = '#FF2E9A', YL = '#FFE14D';
export const BW = 2240, BH = 1140, BX = -160, BY = -30;     // bake canvas and where it sits in world px
export const PARA = 700, FLOOR = 735;                        // parapet top, floor start (world y)

function cv(w, h) { const c = new OffscreenCanvas(w, h); return [c, c.getContext('2d')]; }

export function bakeSky() {
  const [c, g] = cv(BW, BH);
  let gr = g.createLinearGradient(0, 0, 0, BH);
  gr.addColorStop(0, '#05041A'); gr.addColorStop(0.35, '#120A34'); gr.addColorStop(0.58, '#3A1248'); gr.addColorStop(0.7, '#5A1A58'); gr.addColorStop(1, '#2A0C34');
  g.fillStyle = gr; g.fillRect(0, 0, BW, BH);
  // smog clouds lit from below by the city (fbm, low-res then scaled)
  const [s, sg] = cv(280, 140), im = sg.createImageData(280, 140);
  for (let y = 0; y < 140; y++) for (let x = 0; x < 280; x++) {
    const f = fbm(x / 38, y / 16, 4, 5), band = clamp(1 - Math.abs(y / 140 - 0.55) * 2.2), a = clamp((f + 0.15) * 1.6) * band;
    const o = (y * 280 + x) * 4; im.data[o] = 200; im.data[o + 1] = 60 + 40 * (y / 140); im.data[o + 2] = 170; im.data[o + 3] = a * 120;
  }
  sg.putImageData(im, 0, 0); g.imageSmoothingQuality = 'high'; g.drawImage(s, 0, 0, BW, BH * 0.85);
  return c;
}
function signLetters(g, word, x, y, size, col, vertical = true) {
  g.save(); g.font = `800 ${size}px ${FONT.wide}`; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.shadowColor = col; g.shadowBlur = size * 0.6;
  for (let pass = 0; pass < 2; pass++) {
    g.fillStyle = pass ? '#FFFFFF' : col; g.globalAlpha = pass ? 0.75 : 1;
    [...word].forEach((ch, i) => vertical ? g.fillText(ch, x, y + i * size * 1.08) : g.fillText(ch, x + i * size * 0.9, y));
  }
  g.restore();
}
function tower(g, R, x, w, top, base, o) {
  // body
  const gr = g.createLinearGradient(x, 0, x + w, 0); gr.addColorStop(0, o.edge); gr.addColorStop(0.15, o.body); gr.addColorStop(1, o.dark);
  g.fillStyle = gr; g.fillRect(x, top, w, base - top);
  // setbacks / crown
  if (R() < 0.5) { g.fillStyle = o.body; g.fillRect(x + w * 0.2, top - o.crown, w * 0.6, o.crown); }
  if (R() < 0.6) { g.fillStyle = o.dark; g.fillRect(x + w * 0.5 - 1, top - o.crown - 30 - R() * 50, 2, 80); }
  // windows: a grid, some lit (warm, cyan, magenta), floors banded
  const ww = o.win[0], wh = o.win[1], gx = o.win[2], gy = o.win[3];
  for (let yy = top + 8; yy < base - 4; yy += wh + gy) {
    const floorOn = R() < 0.85;
    for (let xx = x + 5; xx < x + w - ww - 3; xx += ww + gx) {
      const r = R(); if (!floorOn || r > o.lit) { g.fillStyle = 'rgba(255,255,255,0.03)'; g.fillRect(xx, yy, ww, wh); continue; }
      const k = R(); g.fillStyle = k < 0.55 ? `rgba(255,${190 + 50 * R() | 0},140,${o.wa})` : k < 0.8 ? `rgba(110,240,255,${o.wa})` : `rgba(255,90,190,${o.wa})`;
      g.fillRect(xx, yy, ww, wh);
    }
  }
  // edge neon strip
  if (o.strip && R() < 0.5) { g.save(); const col = R() < 0.5 ? CY : MG; g.shadowColor = col; g.shadowBlur = 12; g.fillStyle = col; g.fillRect(R() < 0.5 ? x : x + w - 3, top, 3, base - top); g.restore(); }
}
export function bakeFar() {
  const [c, g] = cv(BW, BH), R = rng(41), base = PARA + 40 - BY;
  for (let i = 0; i < 70; i++) {
    const w = 30 + R() * 90, x = R() * BW, top = base - (160 + R() * R() * 520);
    tower(g, R, x, w, top, base, { body: '#2A1A52', edge: '#3E2A6E', dark: '#1C1240', crown: 12 + R() * 20, win: [2, 3, 4, 5], lit: 0.25, wa: 0.55, strip: false });
  }
  // haze over the whole far plane (they sit deep in smog)
  const gr = g.createLinearGradient(0, base - 700, 0, base); gr.addColorStop(0, 'rgba(70,24,90,0.15)'); gr.addColorStop(1, 'rgba(150,50,130,0.55)');
  g.globalCompositeOperation = 'source-atop'; g.fillStyle = gr; g.fillRect(0, 0, BW, BH); g.globalCompositeOperation = 'source-over';
  return c;
}
export function bakeMid() {
  const [c, g] = cv(BW, BH), R = rng(52), base = PARA + 40 - BY;
  const xs = []; for (let x = 0; x < BW;) { const w = 90 + R() * 150; xs.push([x, w]); x += w + 20 + R() * 120; }
  for (const [x, w] of xs) {
    const top = base - (260 + R() * 480);
    tower(g, R, x, w, top, base, { body: '#120E2C', edge: '#2A1E50', dark: '#0A0820', crown: 20 + R() * 30, win: [4, 6, 5, 8], lit: 0.3, wa: 0.85, strip: true });
  }
  // vertical neon signs on the mid towers (invented words)
  const signs = [['NIMO', 690, 210, 46, MG], ['VYRA', 1310, 240, 40, CY], ['TOVEL', 450, 300, 34, YL], ['KELO', 1580, 330, 38, MG], ['BRISK', 1880, 200, 30, CY]];
  for (const [w, x, y, s, col] of signs) {
    const X = x - BX, Y = y - BY, hgt = w.length * s * 1.08 + 20;
    g.fillStyle = 'rgba(8,6,20,0.92)'; g.fillRect(X - s * 0.62, Y - s * 0.7, s * 1.24, hgt); g.strokeStyle = col; g.globalAlpha = 0.6; g.lineWidth = 2; g.strokeRect(X - s * 0.62, Y - s * 0.7, s * 1.24, hgt); g.globalAlpha = 1;
    signLetters(g, w, X, Y, s, col);
  }
  // a horizontal sign band
  signLetters(g, 'NOODLE 24', 1000 - BX, 520 - BY, 22, CY, false);
  return c;
}
export function bakeNear() {
  // the two flanking buildings close to camera: big, dark, detailed, edge-lit by neon
  const [c, g] = cv(BW, BH), R = rng(63);
  const side = (x0, x1, flip) => {
    const gr = g.createLinearGradient(x0, 0, x1, 0); gr.addColorStop(0, flip ? '#05040C' : '#0B0918'); gr.addColorStop(1, flip ? '#0B0918' : '#05040C');
    g.fillStyle = gr; g.fillRect(x0, 0, x1 - x0, BH);
    for (let y = 40; y < BH - 200; y += 96) {
      // balcony slab + railing
      g.fillStyle = '#17132A'; g.fillRect(x0, y, x1 - x0, 10); g.fillStyle = 'rgba(255,46,154,0.35)'; g.fillRect(x0, y + 10, x1 - x0, 1);
      g.strokeStyle = 'rgba(120,110,160,0.35)'; g.lineWidth = 1; for (let x = x0 + 6; x < x1; x += 12) { g.beginPath(); g.moveTo(x + 0.5, y - 28); g.lineTo(x + 0.5, y); g.stroke(); }
      g.fillRect(x0, y - 30, x1 - x0, 2);
      // windows behind, a few lit warm with blinds
      for (let x = x0 + 20; x < x1 - 60; x += 90) if (R() < 0.45) {
        const col = R() < 0.6 ? 'rgba(255,176,110,0.55)' : 'rgba(90,230,255,0.45)'; g.fillStyle = col; g.fillRect(x, y + 24, 54, 50);
        g.fillStyle = 'rgba(0,0,0,0.35)'; for (let b = 0; b < 50; b += 6) g.fillRect(x, y + 24 + b, 54, 2);
      }
      // AC units
      if (R() < 0.7) { const ax = x0 + 20 + R() * (x1 - x0 - 90); g.fillStyle = '#22203A'; g.fillRect(ax, y + 50, 56, 36); g.strokeStyle = 'rgba(160,150,200,0.3)'; g.strokeRect(ax + 0.5, y + 50.5, 55, 35); g.beginPath(); g.arc(ax + 28, y + 68, 13, 0, 7); g.stroke(); }
    }
    // pipes
    g.strokeStyle = '#1D1932'; g.lineWidth = 9; const px = flip ? x0 + 30 : x1 - 30; g.beginPath(); g.moveTo(px, 0); g.lineTo(px, BH); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,0.08)'; g.lineWidth = 2; g.beginPath(); g.moveTo(px - 2, 0); g.lineTo(px - 2, BH); g.stroke();
    // edge neon (the inner edge facing the street)
    g.save(); const ex = flip ? x0 : x1 - 4, col = flip ? CY : MG; g.shadowColor = col; g.shadowBlur = 22; g.fillStyle = col; g.fillRect(ex, 0, 4, BH); g.restore();
  };
  side(0, 300 - BX, false); side(1660 - BX, BW, true);
  // big vertical sign on the left building
  const X = 260 - BX, Y = 120 - BY;
  g.fillStyle = 'rgba(10,6,20,0.95)'; g.fillRect(X - 46, Y - 50, 92, 460); g.strokeStyle = MG; g.lineWidth = 3; g.strokeRect(X - 46, Y - 50, 92, 460);
  signLetters(g, 'KELO', X, Y + 20, 66, MG);
  return c;
}
export function bakeRoof() {
  // parapet (front face + coping) and the wet concrete roof floor, plus a puddle mask
  const [c, g] = cv(BW, BH), R = rng(74);
  const py = PARA - BY, fy = FLOOR - BY;
  g.fillStyle = '#16142A'; g.fillRect(0, py, BW, fy - py);
  g.fillStyle = '#2C2846'; g.fillRect(0, py, BW, 6); g.fillStyle = 'rgba(63,244,255,0.55)'; g.fillRect(0, py, BW, 1.5);
  for (let x = 0; x < BW; x += 160) { g.fillStyle = 'rgba(0,0,0,0.4)'; g.fillRect(x, py + 6, 2, fy - py - 6); }
  // the floor: dark concrete with noise, expansion joints receding, a gradient to the camera
  const im = g.createImageData(BW, BH - fy);
  for (let y = 0; y < BH - fy; y++) for (let x = 0; x < BW; x++) {
    const o = (y * BW + x) * 4, n = R() * 10 + 8 * fbm(x / 60, y / 20, 3, 3);
    const v = 14 + n + y * 0.012; im.data[o] = v * 0.9; im.data[o + 1] = v * 0.88; im.data[o + 2] = v * 1.25; im.data[o + 3] = 255;
  }
  g.putImageData(im, 0, fy);
  g.strokeStyle = 'rgba(0,0,0,0.5)'; g.lineWidth = 2;
  for (let i = -10; i <= 10; i++) { g.beginPath(); g.moveTo(960 - BX + i * 120, fy); g.lineTo(960 - BX + i * 520, BH); g.stroke(); }
  for (const y of [fy + 40, fy + 110, fy + 230]) { g.beginPath(); g.moveTo(0, y); g.lineTo(BW, y); g.stroke(); }
  // puddle mask (where the reflections are strong)
  const [m, mg] = cv(BW / 4, (BH - fy) / 4 | 0), mi = mg.createImageData(m.width, m.height);
  for (let y = 0; y < m.height; y++) for (let x = 0; x < m.width; x++) {
    const f = fbm(x / 34, y / 9, 8, 4), a = clamp((f + 0.05) * 4) * clamp(y / 6);
    const o = (y * m.width + x) * 4; mi.data[o] = mi.data[o + 1] = mi.data[o + 2] = 255; mi.data[o + 3] = 60 + a * 195;
  }
  mg.putImageData(mi, 0, 0);
  return { c, mask: m, fy };
}
// reflections: the city planes flipped about the floor line and smeared vertically (wet streaks), half res
export function bakeReflection(layers) {
  const w = BW / 2, h = 420, [c, g] = cv(w, h);
  const ly = (FLOOR - BY) / 2;
  g.save(); g.translate(0, -ly); g.scale(0.5, 0.5);
  g.translate(0, (FLOOR - BY) * 2); g.scale(1, -1);
  for (const L of layers) g.drawImage(L, 0, 0);
  g.restore();
  // vertical smear
  const [s, sg] = cv(w, h); sg.drawImage(c, 0, 0);
  g.clearRect(0, 0, w, h); g.globalAlpha = 0.22; for (let i = 0; i < 9; i++) g.drawImage(s, 0, i * 5);
  g.globalAlpha = 0.6; g.filter = 'blur(2px)'; g.drawImage(s, 0, 0); g.filter = 'none'; g.globalAlpha = 1;
  return c;
}
