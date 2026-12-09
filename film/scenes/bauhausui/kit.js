// bauhausui/kit.js: palette, primitives and the baked printed page for 20 bauhausui.
import { rng, FONT } from '../../core.js';

export const K = {
  paper: '#EEE7D8', paper2: '#E6DECD', ink: '#151412', red: '#D2321F', yellow: '#F2B417', blue: '#1D4B9B',
  grey: '#8F8A80', ice: '#BFD8EC', white: '#F7F4EC', rule: '#2A2723',
};
export function T(g, s, x, y, size, weight, color, o = {}) {
  g.font = `${weight} ${size}px ${o.font || FONT.wide}`;
  g.letterSpacing = (o.ls || 0) + 'px'; g.textAlign = o.align || 'left'; g.textBaseline = 'alphabetic';
  g.fillStyle = color; g.fillText(s, x, y); g.letterSpacing = '0px'; g.textAlign = 'left';
}
export const M = (g, s, x, y, size, color, o = {}) => T(g, s, x, y, size, o.w || 500, color, { ...o, font: FONT.mono });
export function triPath(g, x0, y0, x1, y1, x2, y2) { g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.lineTo(x2, y2); g.closePath(); }

// the dial: frequencies 86..108 map onto an arc over the top of the blue disc
export const DIAL = { x: 960, y: 520, r0: 324, r1: 340, a0: -205, a1: 25, f0: 86, f1: 108 };
export const fAng = (f) => (DIAL.a0 + (f - DIAL.f0) / (DIAL.f1 - DIAL.f0) * (DIAL.a1 - DIAL.a0)) * Math.PI / 180;
export const STATIONS = [['kelo', 87.5], ['brisk', 89.2], ['nimo', 91.0], ['plaza', 94.6], ['tovel', 98.3], ['haven', 101.7]];
export const ROWY = (i) => 516 + i * 60;
export const SEQ = { x: 1430, y: 590, cw: 24.4, ch: 40, rows: ['kick', 'snare', 'hat', 'bass'] };
export const NOTES = [
  [0, 4, 8, 12], [4, 12], [1, 3, 5, 7, 9, 11, 13, 15], [0, 3, 6, 8, 11, 14],
];

// ---------------- the printed page (paper) 2200 x 1320, world origin (-140, -120) ----------------
export const PAGE = { ox: -140, oy: -120, w: 2200, h: 1320 };
export function bakePage() {
  const c = new OffscreenCanvas(PAGE.w, PAGE.h), g = c.getContext('2d'), r = rng(20);
  g.fillStyle = K.paper; g.fillRect(0, 0, PAGE.w, PAGE.h);
  // paper fibre + mottling (stops banding, holds at 100 %)
  const im = g.getImageData(0, 0, PAGE.w, PAGE.h), d = im.data;
  for (let i = 0; i < d.length; i += 4) { const n = (r() - 0.5) * 9; d[i] += n; d[i + 1] += n; d[i + 2] += n * 0.9; }
  g.putImageData(im, 0, 0);
  g.globalAlpha = 0.05; g.strokeStyle = '#6b5a40'; g.lineWidth = 1;
  for (let i = 0; i < 900; i++) { const x = r() * PAGE.w, y = r() * PAGE.h, a = r() * 6.28, l = 4 + r() * 14; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * l * 0.5 + 3, y + Math.sin(a) * l * 0.5, x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
  g.globalAlpha = 1;
  g.translate(-PAGE.ox, -PAGE.oy);
  // construction grid (faint, 12 columns, 40 px baseline) + registration crosses
  g.strokeStyle = 'rgba(40,36,30,0.07)'; g.lineWidth = 1;
  for (let x = 96; x <= 1824; x += 48) { g.beginPath(); g.moveTo(x + 0.5, -120); g.lineTo(x + 0.5, 1200); g.stroke(); }
  for (let y = 40; y <= 1080; y += 40) { g.beginPath(); g.moveTo(-140, y + 0.5); g.lineTo(2060, y + 0.5); g.stroke(); }
  g.strokeStyle = 'rgba(21,20,18,0.5)';
  for (const [x, y] of [[40, 24], [1880, 24], [1880, 1050]]) { g.beginPath(); g.moveTo(x - 10, y + 0.5); g.lineTo(x + 10, y + 0.5); g.moveTo(x + 0.5, y - 10); g.lineTo(x + 0.5, y + 10); g.stroke(); g.beginPath(); g.arc(x + 0.5, y + 0.5, 5, 0, 7); g.stroke(); }
  // ---- header ----
  T(g, 'radio  ·  kanal 4', 452, 96, 18, 600, K.grey, { ls: 1 });
  const nav = [['listen', 820], ['plan', 940], ['form', 1036], ['archive', 1136]];
  for (const [s, x] of nav) T(g, s, x, 96, 24, 700, K.ink, { ls: 0.2 });
  M(g, 'ch 04', 1556, 94, 16, K.ink, { w: 600, ls: 1 });
  // icon tiles: circle / square / triangle (one 3 px stroke)
  const tiles = [1640, 1700, 1760];
  g.lineWidth = 3; g.strokeStyle = K.ink;
  tiles.forEach((x, i) => { g.strokeRect(x + 0.5, 60.5, 44, 44);
    g.beginPath(); if (i === 0) g.arc(x + 22, 82, 11, 0, 7); else if (i === 1) g.rect(x + 12, 72, 20, 20); else { g.moveTo(x + 22, 70); g.lineTo(x + 34, 92); g.lineTo(x + 10, 92); g.closePath(); } g.stroke(); });
  g.fillStyle = K.ink; g.fillRect(96, 132, 1728, 10); g.fillRect(96, 150, 1728, 2);
  // ---- left column ----
  T(g, 'kanal', 98, 200, 20, 700, K.grey, { ls: 1 });
  g.fillStyle = K.red; g.fillRect(292, 214, 150, 150);
  g.save(); g.globalCompositeOperation = 'multiply'; T(g, '04', 84, 392, 236, 900, K.ink, { ls: -10 }); g.restore();
  T(g, 'motor hour', 98, 440, 30, 800, K.ink, { ls: -0.5 });
  T(g, 'with nimo  —  live from the werkraum', 98, 470, 17, 500, K.grey);
  g.fillStyle = K.ink; g.fillRect(96, 486, 464, 4);
  STATIONS.forEach(([name, f], i) => {
    const y = ROWY(i);
    g.fillStyle = [K.blue, K.red, K.yellow][i % 3];
    if (i % 3 === 0) { g.beginPath(); g.arc(118, y + 26, 11, 0, 7); g.fill(); }
    else if (i % 3 === 1) g.fillRect(107, y + 15, 22, 22);
    else triPath(g, 118, y + 13, 130, y + 37, 106, y + 37), g.fill();
    T(g, name, 150, y + 37, 30, 700, K.ink, { ls: -0.3 });
    M(g, f.toFixed(1), 556, y + 36, 20, K.ink, { align: 'right', w: 600 });
    g.fillStyle = 'rgba(21,20,18,0.35)'; g.fillRect(96, y + 55, 464, 1);
  });
  // ---- dial ticks over the arc ----
  g.save(); g.translate(DIAL.x, DIAL.y);
  for (let f = DIAL.f0; f <= DIAL.f1 + 1e-6; f += 0.5) {
    const a = fAng(f), major = Math.abs(f % 2) < 1e-6, mid = Math.abs(f % 1) < 1e-6, r1 = major ? DIAL.r1 + 14 : mid ? DIAL.r1 + 5 : DIAL.r1;
    g.strokeStyle = K.ink; g.lineWidth = major ? 3 : 1.5; g.beginPath(); g.moveTo(Math.cos(a) * DIAL.r0, Math.sin(a) * DIAL.r0); g.lineTo(Math.cos(a) * r1, Math.sin(a) * r1); g.stroke();
    if (major) { M(g, String(f), Math.cos(a) * (DIAL.r1 + 36), Math.sin(a) * (DIAL.r1 + 36) + 6, 15, K.ink, { align: 'center', w: 600 }); }
  }
  g.lineWidth = 1.5; g.beginPath(); g.arc(0, 0, DIAL.r0, fAng(DIAL.f0), fAng(DIAL.f1)); g.stroke();
  g.restore();
  M(g, 'mhz', DIAL.x + 254, DIAL.y - 300, 13, K.grey, { w: 600, ls: 2 });
  // ---- right column ----
  g.fillStyle = K.blue; g.fillRect(1352, 190, 472, 176);
  T(g, 'on air', 1376, 222, 15, 700, 'rgba(247,244,236,0.75)', { ls: 3 });
  T(g, 'motor hour', 1374, 280, 50, 800, K.white, { ls: -1.5 });
  T(g, 'nimo & kelo  ·  120 bpm', 1376, 314, 18, 500, 'rgba(247,244,236,0.8)');
  g.fillStyle = K.yellow; g.beginPath(); g.arc(1790, 222, 18, 0, 7); g.fill();
  // transport labels + volume track
  T(g, 'play', 1426, 442, 22, 700, K.ink); M(g, 'side a  ·  track 3', 1426, 470, 14, K.grey, { w: 600 });
  g.fillStyle = K.ink; g.fillRect(1600, 446, 224, 3);
  for (let i = 0; i <= 8; i++) g.fillRect(1600 + i * 28, 452, 1.5, i % 4 ? 6 : 12);
  M(g, 'vol', 1600, 430, 13, K.grey, { w: 600, ls: 2 });
  // sequencer frame
  T(g, 'pattern', 1352, 566, 15, 700, K.ink, { ls: 2 }); M(g, '16 steps', 1824, 566, 13, K.grey, { align: 'right', w: 600 });
  g.fillStyle = K.ink; g.fillRect(1352, 574, 472, 2);
  SEQ.rows.forEach((lab, rI) => {
    const y = SEQ.y + rI * SEQ.ch;
    M(g, lab, 1352, y + 22, 13, K.ink, { w: 600 });
    for (let s = 0; s < 16; s++) { const x = SEQ.x + s * SEQ.cw; g.strokeStyle = s % 4 === 0 ? 'rgba(21,20,18,0.55)' : 'rgba(21,20,18,0.22)'; g.lineWidth = 1; g.strokeRect(x + 0.5, y + 4.5, 20, 20); }
  });
  g.fillStyle = K.ink; g.fillRect(1352, 760, 472, 2);
  // ---- bottom strip ----
  g.fillStyle = K.ink; g.fillRect(600, 900, 1224, 3);
  const foot = ['kanal 4', 'stereo', '120 bpm', 'side a', 'motor'];
  foot.forEach((s, i) => M(g, s, 600 + i * 150, 944, 15, K.ink, { w: 600, ls: 1 }));
  T(g, 'werk', 1824, 948, 26, 800, K.ink, { align: 'right', ls: -0.5 });
  return c;
}

// wood/paint texture for the cut blocks (tile)
export function bakeGrain() {
  const c = new OffscreenCanvas(256, 256), g = c.getContext('2d'), r = rng(9);
  g.fillStyle = '#808080'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 140; i++) { const y = r() * 256, a = 0.03 + r() * 0.06; g.strokeStyle = r() < 0.5 ? `rgba(0,0,0,${a})` : `rgba(255,255,255,${a})`; g.lineWidth = 0.6 + r() * 1.6;
    g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= 256; x += 16) g.lineTo(x, y + Math.sin(x * 0.03 + i) * 2.5); g.stroke(); }
  const im = g.getImageData(0, 0, 256, 256), d = im.data; for (let i = 0; i < d.length; i += 4) { const n = (r() - 0.5) * 18; d[i] += n; d[i + 1] += n; d[i + 2] += n; } g.putImageData(im, 0, 0);
  return c;
}
// out-of-focus foreground blocks
export function blockSprite(kind, size, col, blur) {
  const pad = blur * 3 + 10, S = size + pad * 2, c = new OffscreenCanvas(S, S), g = c.getContext('2d');
  g.filter = `blur(${blur}px)`; g.translate(S / 2, S / 2); const r = size / 2;
  const dark = (hx, k) => { const n = parseInt(hx.slice(1), 16); return `rgb(${((n >> 16) & 255) * k | 0},${((n >> 8) & 255) * k | 0},${(n & 255) * k | 0})`; };
  if (kind === 'arch') { g.fillStyle = dark(col, 0.7); g.beginPath(); g.arc(14, 14, r, Math.PI, 0); g.lineTo(r + 14, r + 14); g.lineTo(-r + 14, r + 14); g.closePath(); g.fill();
    g.fillStyle = col; g.beginPath(); g.arc(0, 0, r, Math.PI, 0); g.lineTo(r, r); g.lineTo(r * 0.45, r); g.arc(0, r, r * 0.45, 0, Math.PI, true); g.lineTo(-r, r); g.closePath(); g.fill(); }
  else if (kind === 'cube') { g.fillStyle = col; g.fillRect(-r * 0.7, -r * 0.4, r * 1.1, r * 1.1); g.fillStyle = dark(col, 0.72); g.beginPath(); g.moveTo(r * 0.4, -r * 0.4); g.lineTo(r * 0.8, -r * 0.7); g.lineTo(r * 0.8, r * 0.4); g.lineTo(r * 0.4, r * 0.7); g.closePath(); g.fill();
    g.fillStyle = dark(col, 1.15 > 1 ? 1 : 1); g.globalAlpha = 0.85; g.beginPath(); g.moveTo(-r * 0.7, -r * 0.4); g.lineTo(-r * 0.3, -r * 0.7); g.lineTo(r * 0.8, -r * 0.7); g.lineTo(r * 0.4, -r * 0.4); g.closePath(); g.fillStyle = '#ffffff'; g.globalAlpha = 0.25; g.fill(); }
  else if (kind === 'cyl') { g.fillStyle = col; g.fillRect(-r * 0.35, -r, r * 0.7, r * 2); g.fillStyle = dark(col, 0.6); g.fillRect(r * 0.12, -r, r * 0.23, r * 2); }
  return c;
}
