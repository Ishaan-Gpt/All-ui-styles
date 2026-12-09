// cyberhud/hud.js: the visor HUD, drawn in screen space into its own layer. Two inks (cyan structure, magenta alerts,
// one yellow warning accent), cut-corner thin-stroke panels with translucent dark fills, mono micro-labels.
import { FONT, clamp, lerp, inv, smooth, E, spring, rand, noise1, haloAngle } from '../../core.js';
import { CY, MG, YL } from './city.js';

const a = (hex, al) => { const h = hex.replace('#', ''); return `rgba(${parseInt(h.slice(0, 2), 16)},${parseInt(h.slice(2, 4), 16)},${parseInt(h.slice(4, 6), 16)},${al})`; };
export function txt(g, s, x, y, size, col, { w = 500, al = 'left', ls = 1, font = FONT.mono } = {}) {
  g.font = `${w} ${size}px ${font}`; g.textAlign = al; g.textBaseline = 'alphabetic'; g.letterSpacing = ls + 'px'; g.fillStyle = col; g.fillText(s, x, y); g.letterSpacing = '0px';
}
function cutPath(g, x, y, w, h, c) {
  g.beginPath(); g.moveTo(x + c, y); g.lineTo(x + w, y); g.lineTo(x + w, y + h - c); g.lineTo(x + w - c, y + h); g.lineTo(x, y + h); g.lineTo(x, y + c); g.closePath();
}
export function panel(g, x, y, w, h, title, col = CY, { tag = null, tagCol = MG, k = 1 } = {}) {
  if (k <= 0) return;
  g.save(); g.globalAlpha *= k;
  cutPath(g, x, y, w, h, 16);
  const gr = g.createLinearGradient(x, y, x, y + h); gr.addColorStop(0, 'rgba(6,16,32,0.62)'); gr.addColorStop(1, 'rgba(10,6,26,0.42)');
  g.fillStyle = gr; g.fill(); g.strokeStyle = a(col, 0.75); g.lineWidth = 1.2; g.stroke();
  // header strip
  g.fillStyle = a(col, 0.14); g.fillRect(x + 16, y + 1, w - 17, 26); g.fillStyle = a(col, 0.9); g.fillRect(x + 16, y + 27, 54, 2);
  txt(g, title, x + 24, y + 19, 13, col, { w: 700, ls: 3 });
  if (tag) { g.font = `700 12px ${FONT.mono}`; g.letterSpacing = '2px'; const tw = g.measureText(tag).width + 16; g.letterSpacing = '0px'; g.fillStyle = tagCol; g.fillRect(x + w - tw - 10, y + 6, tw, 17); txt(g, tag, x + w - tw - 2, y + 19, 12, '#050510', { w: 700, ls: 2 }); }
  // corner ticks + edge notches
  g.fillStyle = col; g.fillRect(x - 3, y + h - 12, 2, 12); g.fillRect(x - 3, y + h - 2, 12, 2); g.fillRect(x + w + 1, y, 2, 12); g.fillRect(x + w - 10, y - 3, 12, 2);
  g.fillStyle = a(col, 0.5); for (let i = 0; i < 4; i++) g.fillRect(x + w + 4, y + 40 + i * 7, 4, 2);
  g.restore();
}
function bars(g, x, y, n, on, col) { for (let i = 0; i < n; i++) { g.fillStyle = i < on ? col : a(col, 0.2); g.fillRect(x + i * 7, y - 4 - i * 3, 5, 4 + i * 3); } }

// --- the compass tape ---
function compass(g, t, head) {
  const x0 = 660, x1 = 1260, y = 46, cx = 960;
  g.save(); g.beginPath(); g.rect(x0, y - 30, x1 - x0, 64); g.clip();
  const ppd = 9, names = { 0: 'N', 45: 'NE', 90: 'E', 135: 'SE', 180: 'S', 225: 'SW', 270: 'W', 315: 'NW' };
  const d0 = Math.floor(head - (cx - x0) / ppd) - 1;
  for (let d = d0; d < head + (x1 - cx) / ppd + 1; d++) {
    const x = cx + (d - head) * ppd, dd = ((d % 360) + 360) % 360, fade = clamp(1 - Math.abs(x - cx) / 320);
    g.fillStyle = a(CY, 0.25 + 0.6 * fade);
    if (dd % 5 === 0) g.fillRect(Math.round(x), y + (dd % 15 ? 8 : 0), 1.5, dd % 15 ? 8 : 16);
    if (dd % 15 === 0) txt(g, names[dd] || String(dd).padStart(3, '0'), x, y + 32, names[dd] ? 15 : 12, a(names[dd] ? '#FFFFFF' : CY, 0.4 + 0.6 * fade), { al: 'center', w: names[dd] ? 800 : 500 });
  }
  g.restore();
  g.fillStyle = a(CY, 0.6); g.fillRect(x0, y + 17, x1 - x0, 1);
  g.fillStyle = MG; g.beginPath(); g.moveTo(cx, y + 18); g.lineTo(cx - 7, y + 6); g.lineTo(cx + 7, y + 6); g.fill();
  g.strokeStyle = CY; g.lineWidth = 1.2; g.strokeRect(cx - 34.5, y - 30.5, 69, 22); txt(g, `${String(Math.round(((head % 360) + 360) % 360)).padStart(3, '0')}°`, cx, y - 14, 15, '#FFFFFF', { al: 'center', w: 700 });
  // bracket ends
  g.fillStyle = CY; g.fillRect(x0 - 10, y - 4, 2, 30); g.fillRect(x1 + 8, y - 4, 2, 30);
}
// --- visor frame: corner brackets + edge rulers ---
function visor(g, t, alt) {
  g.strokeStyle = a(CY, 0.8); g.lineWidth = 2;
  const L = 64, m = 26;
  for (const [x, y, sx, sy] of [[m, m, 1, 1], [1920 - m, m, -1, 1], [1920 - m, 1080 - m, -1, -1]]) { g.beginPath(); g.moveTo(x, y + sy * L); g.lineTo(x, y); g.lineTo(x + sx * L, y); g.stroke(); }
  // right ruler: altitude ticks scrolling
  const rx = 1884; g.fillStyle = a(CY, 0.55);
  for (let i = -2; i < 34; i++) { const v = Math.floor(alt / 10) * 10 + (i - 16) * 10, y = 540 - (v - alt) * 2.2; if (y < 300 || y > 780) continue; g.fillRect(rx - (v % 50 ? 8 : 16), Math.round(y), v % 50 ? 8 : 16, 1.5); if (v % 50 === 0) txt(g, String(v), rx - 22, y + 4, 11, a(CY, 0.8), { al: 'right' }); }
  g.fillStyle = MG; g.beginPath(); g.moveTo(rx + 4, 540); g.lineTo(rx + 14, 533); g.lineTo(rx + 14, 547); g.fill();
  txt(g, `ALT ${alt.toFixed(1)}`, rx - 30, 290, 12, CY, { al: 'right', w: 700, ls: 2 });
}
// --- status block (top-left) ---
function status(g, t) {
  txt(g, 'KITE // VISOR 4.2', 64, 60, 17, CY, { w: 800, font: FONT.wide, ls: 4 });
  const s = 2 * 3600 + 47 * 60 + 13 + (t - 40.5), hh = Math.floor(s / 3600), mm = Math.floor(s / 60) % 60, ss = Math.floor(s) % 60, cs = Math.floor((s % 1) * 100);
  txt(g, `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}`, 64, 96, 28, '#FFFFFF', { w: 700, ls: 1 });
  txt(g, `.${String(cs).padStart(2, '0')}`, 214, 96, 16, a(CY, 0.8), { w: 600 });
  bars(g, 268, 96, 5, 4, CY); txt(g, 'LINK 98%', 312, 94, 12, CY, { w: 700, ls: 2 });
  txt(g, 'PRECIP 7.2 MM/H   VIS 0.8 KM   NIGHT', 64, 120, 11, a(CY, 0.7), { ls: 2 });
}
// --- scan feed (left) ---
const FEED = [
  ['PING', '7F2A.11', 'OK'], ['HANDSHAKE', 'KITE>NODE 9', 'OK'], ['SWEEP', 'SECTOR 9 / KELO', 'RUN'], ['RAIN COMP', '+0.42', 'ON'],
  ['MOTION', 'ROOF 41 / B', 'HIT'], ['SIG', 'HOLO 2.4 GHZ', '?'], ['LOCK', 'TGT 01', 'SET'], ['SCAN', 'SHAPE / HALO', 'RUN'],
  ['MATCH', 'MOOVI-01', '0.982'], ['CLASS', 'GUIDE', 'OK'], ['ID', 'FRIENDLY', 'OK'], ['RELAY', 'VEX', 'SENT'], ['TRUST', '98%', 'OK'], ['LOG', 'SAVE 0x7F2A', 'OK'],
];
const FEED_T = [39.0, 39.3, 39.7, 40.1, 40.45, 40.75, 41.0, 41.08, 41.55, 41.68, 41.72, 41.95, 42.25, 42.6];
function feed(g, t) {
  const x = 64, y = 150, w = 410, h = 356;
  panel(g, x, y, w, h, 'SCAN FEED', CY, { tag: 'LIVE', tagCol: MG });
  g.save(); g.beginPath(); g.rect(x + 8, y + 36, w - 16, 206); g.clip();
  const n = FEED_T.filter(v => v <= t).length, lh = 22;
  const scroll = FEED_T.reduce((s, v) => s + E.out(clamp((t - v) / 0.16)), 0);
  for (let i = 0; i < n; i++) {
    const yy = y + 56 + (i - scroll + 9) * lh; if (yy < y + 30 || yy > y + 250) continue;
    const age = t - FEED_T[i], typed = clamp(age / 0.22), [k, v, st] = FEED[i];
    const line = `${k.padEnd(10, ' ')} ${v}`, shown = line.slice(0, Math.ceil(line.length * typed));
    const hot = k === 'MATCH' || k === 'ID' || k === 'LOCK';
    txt(g, String(40 + i * 3).padStart(4, '0'), x + 16, yy, 11, a(CY, 0.45));
    txt(g, '>', x + 56, yy, 13, hot ? MG : CY, { w: 700 });
    txt(g, shown, x + 72, yy, 13, hot ? '#FFFFFF' : a(CY, 0.9), { w: hot ? 700 : 500, ls: 0.5 });
    if (typed >= 1) txt(g, st, x + w - 18, yy, 12, st === '?' ? YL : hot ? MG : CY, { al: 'right', w: 700, ls: 1 });
    if (typed < 1 && Math.floor(t * 12) % 2) { g.fillStyle = CY; g.fillRect(x + 72 + g.measureText(shown).width + 3, yy - 12, 8, 14); }
  }
  g.restore();
  // sparkline: signal strength with a grid
  const sx = x + 16, sy = y + 262, sw = w - 32, sh = 70;
  g.strokeStyle = a(CY, 0.15); g.lineWidth = 1; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(sx, sy + i * sh / 4 + 0.5); g.lineTo(sx + sw, sy + i * sh / 4 + 0.5); g.stroke(); }
  for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(sx + i * sw / 8 + 0.5, sy); g.lineTo(sx + i * sw / 8 + 0.5, sy + sh); g.stroke(); }
  g.beginPath(); for (let i = 0; i <= 80; i++) { const u = i / 80, v = 0.5 + 0.32 * noise1(u * 9 + t * 3, 22) + 0.15 * Math.sin(u * 40 + t * 9) * Math.exp(-((u - 0.7) ** 2) * 30); const px = sx + u * sw, py = sy + sh * (1 - v); i ? g.lineTo(px, py) : g.moveTo(px, py); }
  g.strokeStyle = CY; g.lineWidth = 1.6; g.stroke(); g.lineTo(sx + sw, sy + sh); g.lineTo(sx, sy + sh); g.closePath(); g.fillStyle = a(CY, 0.1); g.fill();
  txt(g, 'SIG  -42 DBM', sx, sy + sh + 18, 11, a(CY, 0.8), { ls: 2 }); txt(g, '2.4 GHZ', sx + sw, sy + sh + 18, 11, MG, { al: 'right', ls: 2, w: 700 });
}
// --- target card (right) ---
function target(g, t, st) {
  const x = 1448, y = 150, w = 410, h = 420;
  const tag = st.resolved > 0.5 ? 'FRIENDLY' : st.locked > 0.5 ? 'SCANNING' : 'SEARCH';
  panel(g, x, y, w, h, 'TARGET 01', st.resolved > 0.5 ? CY : MG, { tag, tagCol: st.resolved > 0.5 ? CY : MG });
  // schematic box
  const bx = x + 16, by = y + 42, bs = 156;
  g.strokeStyle = a(CY, 0.35); g.lineWidth = 1; g.strokeRect(bx + 0.5, by + 0.5, bs, bs);
  g.fillStyle = a(CY, 0.06); g.fillRect(bx, by, bs, bs);
  for (let i = 1; i < 6; i++) { g.fillStyle = a(CY, 0.08); g.fillRect(bx + i * bs / 6, by, 1, bs); g.fillRect(bx, by + i * bs / 6, bs, 1); }
  const cx = bx + bs / 2, cy = by + bs * 0.62;
  g.strokeStyle = CY; g.lineWidth = 1.5; g.beginPath(); g.ellipse(cx, cy, 44, 41, 0, 0, 7); g.stroke();
  g.beginPath(); g.ellipse(cx, cy, 44, 41 * 0.35, 0, 0, 7); g.globalAlpha = 0.4; g.stroke(); g.globalAlpha = 1;
  g.fillStyle = CY; g.beginPath(); g.ellipse(cx - 13, cy - 2, 6, 8, 0, 0, 7); g.ellipse(cx + 13, cy - 2, 6, 8, 0, 0, 7); g.fill();
  const hy = cy - 66, ang = haloAngle(t, st.scanning ? 3 : 1);
  g.strokeStyle = MG; g.beginPath(); g.ellipse(cx, hy, 18, 18 * 0.75 * 0.5, 0, 0, 7); g.stroke();
  for (let i = 0; i < 8; i++) { const an = ang + i * Math.PI / 4, kx = cx + Math.cos(an) * 30, ky = hy + Math.sin(an) * 30 * 0.38; g.beginPath(); g.moveTo(cx, hy); g.lineTo(kx, ky); g.stroke(); g.fillStyle = MG; g.beginPath(); g.arc(kx, ky, 3.2, 0, 7); g.fill(); }
  if (st.scanning) { const sy = by + bs * ((t * 1.6) % 1); g.fillStyle = a(CY, 0.9); g.fillRect(bx, sy, bs, 2); const sg = g.createLinearGradient(0, sy - 30, 0, sy); sg.addColorStop(0, a(CY, 0)); sg.addColorStop(1, a(CY, 0.25)); g.fillStyle = sg; g.fillRect(bx, sy - 30, bs, 30); }
  txt(g, 'FIG.01', bx + 6, by + bs - 6, 10, a(CY, 0.6), { ls: 2 });
  // fields
  const fx = bx + bs + 18, rows = [['NAME', st.resolved > 0 ? 'MOOVI-01' : '--------'], ['CLASS', st.resolved > 0 ? 'GUIDE' : '?'], ['ORIGIN', 'ICE-7'], ['RANGE', `${(12.4 + 0.3 * Math.sin(t * 1.3)).toFixed(1)} M`], ['HEIGHT', '0.42 M']];
  rows.forEach(([k, v], i) => {
    const yy = by + 16 + i * 30; txt(g, k, fx, yy, 10, a(CY, 0.6), { ls: 2 });
    let vv = v; if (i < 2 && st.resolved > 0 && st.resolved < 1) { const n = Math.floor(v.length * st.resolved); vv = v.slice(0, n) + '#%&@*'.slice(0, Math.max(0, v.length - n)).padEnd(v.length - n, '#'); }
    txt(g, vv, fx, yy + 15, 15, i < 2 && st.resolved > 0.5 ? '#FFFFFF' : CY, { w: 700, ls: 1 });
  });
  // bars
  const barY = by + bs + 26;
  const bar = (label, val, col, y0) => {
    txt(g, label, bx, y0, 11, a(CY, 0.75), { ls: 2, w: 700 }); txt(g, `${Math.round(val * 100)}%`, x + w - 18, y0, 12, col, { al: 'right', w: 700 });
    const n = 30; for (let i = 0; i < n; i++) { g.fillStyle = i / n < val ? col : a(col, 0.15); g.fillRect(bx + i * ((w - 34) / n), y0 + 7, (w - 34) / n - 3, 9); }
  };
  bar('TRUST', 0.12 + 0.86 * st.resolved, CY, barY);
  bar('THREAT', lerp(0.64, 0.02, st.resolved), st.resolved > 0.5 ? CY : MG, barY + 40);
  // barcode + hex
  const yb = barY + 82; let xx = bx;
  for (let i = 0; i < 64; i++) { const ww = 1 + Math.floor(rand(i, 91) * 3); if (rand(i, 92) > 0.4) { g.fillStyle = a(CY, 0.8); g.fillRect(xx, yb, ww, 30); } xx += ww + 1.5; if (xx > bx + 230) break; }
  txt(g, '0x7F2A-01', x + w - 18, yb + 12, 11, a(CY, 0.8), { al: 'right', ls: 2 }); txt(g, 'ICE/7 · B41', x + w - 18, yb + 28, 11, a(MG, 0.9), { al: 'right', ls: 2 });
}
// --- minimap (bottom-right) ---
function minimap(g, t, head) {
  const cx = 1720, cy = 874, R = 116;
  g.save(); g.beginPath(); g.arc(cx, cy, R, 0, 7); g.fillStyle = 'rgba(6,14,28,0.62)'; g.fill(); g.clip();
  g.translate(cx, cy); g.rotate(-head * Math.PI / 180);
  g.strokeStyle = a(CY, 0.22); g.lineWidth = 7; for (let i = -4; i <= 4; i++) { g.beginPath(); g.moveTo(i * 52 + 10, -200); g.lineTo(i * 52 + 10, 200); g.stroke(); g.beginPath(); g.moveTo(-200, i * 46); g.lineTo(200, i * 46); g.stroke(); }
  g.fillStyle = a(CY, 0.1); for (let i = -4; i < 4; i++) for (let j = -4; j < 4; j++) if (rand(i * 9 + j, 5) < 0.5) g.fillRect(i * 52 + 16, j * 46 + 6, 40, 34);
  g.rotate(head * Math.PI / 180);
  // sweep
  const sa = t * 2.6; const sw = g.createConicGradient(sa - 0.9, 0, 0); sw.addColorStop(0, a(CY, 0)); sw.addColorStop(0.14, a(CY, 0.35)); sw.addColorStop(0.145, a(CY, 0)); g.fillStyle = sw; g.fillRect(-R, -R, 2 * R, 2 * R);
  for (const [bx, by, col] of [[44, -60, MG], [-70, 30, MG], [20, 64, YL], [0, -22, CY]]) { const dA = ((Math.atan2(by, bx) - sa) % 6.283 + 6.283) % 6.283, f = Math.exp(-(6.283 - dA) * 0.9); g.fillStyle = a(col, 0.35 + 0.65 * f); g.beginPath(); g.arc(bx, by, 4 + 3 * f, 0, 7); g.fill(); }
  g.restore();
  g.strokeStyle = CY; g.lineWidth = 1.5; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.stroke(); g.strokeStyle = a(CY, 0.3); g.beginPath(); g.arc(cx, cy, R * 0.55, 0, 7); g.stroke();
  for (let i = 0; i < 36; i++) { const an = i * Math.PI / 18; g.strokeStyle = a(CY, i % 9 ? 0.4 : 1); g.beginPath(); g.moveTo(cx + Math.cos(an) * (R + 4), cy + Math.sin(an) * (R + 4)); g.lineTo(cx + Math.cos(an) * (R + (i % 9 ? 9 : 15)), cy + Math.sin(an) * (R + (i % 9 ? 9 : 15))); g.stroke(); }
  g.fillStyle = '#FFFFFF'; g.beginPath(); g.moveTo(cx, cy - 9); g.lineTo(cx + 6, cy + 6); g.lineTo(cx, cy + 3); g.lineTo(cx - 6, cy + 6); g.closePath(); g.fill();
  txt(g, 'SEC 9 · KELO WARD', cx - R - 18, cy + R + 4, 11, CY, { al: 'right', ls: 2, w: 700 });
  txt(g, '3 CONTACTS', cx - R - 18, cy + R - 14, 11, MG, { al: 'right', ls: 2, w: 700 });
}
// --- comm line (bottom centre) ---
function comm(g, t) {
  const msg = "he's a friend. let him through.", t0 = 41.8, x = 640, y = 962, w = 640;
  const k = clamp((t - t0) / 0.9), shown = msg.slice(0, Math.ceil(msg.length * k));
  cutPath(g, x, y, w, 46, 12); g.fillStyle = 'rgba(6,14,28,0.6)'; g.fill(); g.strokeStyle = a(CY, 0.5); g.lineWidth = 1; g.stroke();
  g.fillStyle = MG; g.fillRect(x + 12, y + 12, 58, 22); txt(g, 'VEX', x + 41, y + 29, 14, '#050510', { al: 'center', w: 800, ls: 3 });
  for (let i = 0; i < 18; i++) { const hh = 3 + 16 * Math.abs(noise1(t * 14 + i * 0.7, 61)) * (t > t0 && t < t0 + 1.2 ? 1 : 0.2); g.fillStyle = a(CY, 0.8); g.fillRect(x + 82 + i * 5, y + 23 - hh / 2, 3, hh); }
  txt(g, t < t0 ? 'listening...' : shown, x + 188, y + 29, 17, t < t0 ? a(CY, 0.5) : '#FFFFFF', { w: 600, ls: 0.5 });
  if (Math.floor(t * 3) % 2 && k < 1) { g.fillStyle = CY; g.fillRect(x + 192 + g.measureText(shown).width, y + 14, 9, 18); }
  txt(g, 'CH 07', x + w - 14, y + 29, 12, a(CY, 0.7), { al: 'right', ls: 2 });
}
// --- target brackets on Moovi (screen-space box given) ---
export function brackets(g, t, box, st) {
  const [x0, y0, x1, y1] = box, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
  const col = st.resolved > 0.5 ? CY : MG;
  // hunting: wide, jittering; lock: spring onto the box
  const hunt = 1 - st.lockK, j = hunt * 26;
  const e = 1 + hunt * 0.42;
  const hx = (x1 - x0) / 2 * e + noise1(t * 7, 71) * j, hy = (y1 - y0) / 2 * e + noise1(t * 7, 72) * j, ox = noise1(t * 3, 73) * j * 2, oy = noise1(t * 3, 74) * j;
  const L = 46;
  g.save(); g.strokeStyle = col; g.lineWidth = 3; g.lineCap = 'square';
  for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const px = cx + ox + sx * hx, py = cy + oy + sy * hy; g.beginPath(); g.moveTo(px, py - sy * L); g.lineTo(px, py); g.lineTo(px - sx * L, py); g.stroke(); }
  // centre reticle + dashed rotating ring (when locked)
  if (st.lockK > 0.05) {
    g.globalAlpha = st.lockK; g.lineWidth = 1.5; g.setLineDash([14, 8]); g.lineDashOffset = -t * 60;
    g.beginPath(); g.ellipse(cx, cy + 60, 250, 250 * 0.95, 0, 0, 7); g.stroke(); g.setLineDash([]);
    g.lineWidth = 1.2; g.beginPath(); g.moveTo(cx - 14, cy + 60); g.lineTo(cx - 5, cy + 60); g.moveTo(cx + 5, cy + 60); g.lineTo(cx + 14, cy + 60); g.stroke();
    // tag with a leader line
    const tx = x1 + 30, ty = y0 + 60;
    g.beginPath(); g.moveTo(x1 - 10, y0 + 130); g.lineTo(tx, ty); g.lineTo(tx + 150, ty); g.stroke();
    txt(g, st.resolved > 0.5 ? 'MOOVI-01' : 'TGT 01', tx + 4, ty - 8, 15, '#FFFFFF', { w: 700, ls: 2 });
    txt(g, `${(12.4 + 0.3 * Math.sin(t * 1.3)).toFixed(1)} M  ·  ${st.resolved > 0.5 ? 'FRIENDLY' : 'SCANNING'}`, tx + 4, ty + 18, 11, col, { w: 700, ls: 2 });
    // lock flash ring on the beat
    const fl = clamp(1 - (t - st.LOCK) / 0.35); if (t >= st.LOCK && fl > 0) { g.globalAlpha = fl; g.lineWidth = 3; g.beginPath(); g.ellipse(cx, cy + 60, 250 + (1 - fl) * 90, (250 + (1 - fl) * 90) * 0.95, 0, 0, 7); g.stroke(); txt(g, 'LOCK', cx, y0 - 12, 18, col, { al: 'center', w: 800, ls: 6 }); }
  }
  g.restore();
}
export function drawHUD(g, t, st, head, alt) {
  visor(g, t, alt); compass(g, t, head); status(g, t); feed(g, t); target(g, t, st); minimap(g, t, head); comm(g, t);
}
