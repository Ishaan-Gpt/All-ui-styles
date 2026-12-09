// y2k/kit.js: the gel + chrome kit (gel capsules, chrome gradients, plastic panels, bubbles) and the baked layers.
import { W, H, rng, FONT } from '../../core.js';

export const GEL = {
  aqua: ['#0A5FC4', '#2FA6F2', '#A8EDFF'], lime: ['#3A8E08', '#7DD321', '#E6FFA6'], tang: ['#C45000', '#FF9A1F', '#FFE3A6'],
  grape: ['#4E26A8', '#9B6BF2', '#E6D8FF'], pink: ['#B51F66', '#FF6FB0', '#FFD6EA'], graph: ['#4D5B6B', '#A3B2C2', '#F2F8FC'],
};
export const SANS = FONT.sans, WIDE = FONT.wide, MONO = FONT.mono;
const rgba = (h, a) => { const n = parseInt(h.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; };

// a gel capsule / circle (r = h/2 for capsules). The canonical boiled-sweet button.
export function gel(g, x, y, w, h, col, o = {}) {
  const [dk, md, lt] = col, r = o.r ?? h / 2;
  g.save();
  if (o.shadow !== false) { g.shadowColor = rgba(dk, 0.45); g.shadowBlur = h * 0.45; g.shadowOffsetY = h * 0.16; }
  const b = g.createLinearGradient(0, y, 0, y + h); b.addColorStop(0, dk); b.addColorStop(0.42, md); b.addColorStop(1, lt);
  g.fillStyle = b; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill();
  g.shadowColor = 'transparent';
  // inner bottom glow
  g.save(); g.beginPath(); g.roundRect(x, y, w, h, r); g.clip();
  const gl = g.createRadialGradient(x + w / 2, y + h * 1.05, 0, x + w / 2, y + h * 1.05, Math.max(w, h) * 0.6);
  gl.addColorStop(0, rgba(lt, 0.95)); gl.addColorStop(1, rgba(lt, 0)); g.fillStyle = gl; g.fillRect(x, y, w, h);
  g.restore();
  g.lineWidth = 1.2; g.strokeStyle = rgba(dk, 0.85); g.beginPath(); g.roundRect(x + 0.5, y + 0.5, w - 1, h - 1, r); g.stroke();
  // gloss lens
  const ix = x + Math.min(h, w) * 0.16, iw = w - Math.min(h, w) * 0.32, ih = h * 0.46, iy = y + h * 0.05;
  const hl = g.createLinearGradient(0, iy, 0, iy + ih); hl.addColorStop(0, 'rgba(255,255,255,0.95)'); hl.addColorStop(1, 'rgba(255,255,255,0.12)');
  g.fillStyle = hl; g.beginPath(); g.roundRect(ix, iy, iw, ih, Math.min(r, ih / 2 + 4)); g.fill();
  g.restore();
}
export function gelBall(g, cx, cy, r, col, o = {}) { gel(g, cx - r, cy - r, r * 2, r * 2, col, { r, ...o }); }
// chrome: sky over a dark horizon over a bright ground, as a vertical gradient between y0 and y1
export function chromeGrad(g, y0, y1, x0 = 0, x1 = 0) {
  const c = g.createLinearGradient(x0, y0, x1, y1);
  c.addColorStop(0, '#FFFFFF'); c.addColorStop(0.22, '#D9ECF8'); c.addColorStop(0.47, '#7FA4C0'); c.addColorStop(0.5, '#1D3550');
  c.addColorStop(0.53, '#5E7F98'); c.addColorStop(0.7, '#CFE6F2'); c.addColorStop(0.86, '#FFFFFF'); c.addColorStop(1, '#9CC0D8');
  return c;
}
export function chromeText(g, s, x, y, size, o = {}) {
  g.save(); g.font = `${o.italic === false ? '' : 'italic '}900 ${size}px ${o.font || WIDE}`; g.fontStretch = o.stretch || 'expanded';
  g.textAlign = o.align || 'left'; g.lineJoin = 'round';
  g.strokeStyle = '#123050'; g.lineWidth = size * 0.09; g.strokeText(s, x, y + size * 0.03);
  g.fillStyle = chromeGrad(g, y - size * 0.78, y + size * 0.05); g.fillText(s, x, y);
  g.globalCompositeOperation = 'source-atop';
  g.restore();
}
// translucent plastic panel (baked once): frosted aqua fill + pinstripes + inner highlight + chrome rim + tinted shadow
export function plastic(g, x, y, w, h, r = 36) {
  g.save();
  g.shadowColor = 'rgba(10,70,150,0.35)'; g.shadowBlur = 44; g.shadowOffsetY = 22;
  const f = g.createLinearGradient(0, y, 0, y + h); f.addColorStop(0, 'rgba(235,250,255,0.78)'); f.addColorStop(0.5, 'rgba(190,232,252,0.62)'); f.addColorStop(1, 'rgba(150,214,246,0.7)');
  g.fillStyle = f; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); g.shadowColor = 'transparent';
  g.save(); g.beginPath(); g.roundRect(x, y, w, h, r); g.clip();
  g.fillStyle = 'rgba(255,255,255,0.32)'; for (let yy = y; yy < y + h; yy += 4) g.fillRect(x, yy, w, 1.5);
  const gl = g.createLinearGradient(0, y, 0, y + h * 0.35); gl.addColorStop(0, 'rgba(255,255,255,0.75)'); gl.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gl; g.beginPath(); g.roundRect(x + 10, y + 6, w - 20, h * 0.3, [r - 8, r - 8, 60, 60]); g.fill();
  const bg = g.createRadialGradient(x + w / 2, y + h * 1.1, 0, x + w / 2, y + h * 1.1, w * 0.7); bg.addColorStop(0, 'rgba(160,240,255,0.55)'); bg.addColorStop(1, 'rgba(160,240,255,0)');
  g.fillStyle = bg; g.fillRect(x, y, w, h);
  g.restore();
  g.lineWidth = 5; g.strokeStyle = chromeGrad(g, y, y + h); g.beginPath(); g.roundRect(x, y, w, h, r); g.stroke();
  g.lineWidth = 1.5; g.strokeStyle = 'rgba(255,255,255,0.9)'; g.beginPath(); g.roundRect(x + 4, y + 4, w - 8, h - 8, r - 4); g.stroke();
  g.lineWidth = 1; g.strokeStyle = 'rgba(20,60,110,0.55)'; g.beginPath(); g.roundRect(x - 2.5, y - 2.5, w + 5, h + 5, r + 2); g.stroke();
  g.restore();
}
// recessed well (LCD bezel, list well)
export function well(g, x, y, w, h, r, fill) {
  g.save();
  g.fillStyle = 'rgba(8,40,80,0.35)'; g.beginPath(); g.roundRect(x - 2, y - 2, w + 4, h + 4, r + 2); g.fill();
  g.fillStyle = fill; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill();
  g.save(); g.clip();
  const s = g.createLinearGradient(0, y, 0, y + 22); s.addColorStop(0, 'rgba(0,30,70,0.35)'); s.addColorStop(1, 'rgba(0,30,70,0)'); g.fillStyle = s; g.fillRect(x, y, w, 22);
  g.restore();
  g.lineWidth = 1.5; g.strokeStyle = 'rgba(255,255,255,0.85)'; g.beginPath(); g.roundRect(x - 2.5, y - 2.5, w + 5, h + 5, r + 3); g.stroke();
  g.restore();
}
// sprites
export function bakeBubble(S = 256) {
  const c = new OffscreenCanvas(S, S), g = c.getContext('2d'), r = S / 2 - 2, cx = S / 2;
  const body = g.createRadialGradient(cx, cx, r * 0.55, cx, cx, r);
  body.addColorStop(0, 'rgba(255,255,255,0.02)'); body.addColorStop(0.8, 'rgba(200,245,255,0.16)'); body.addColorStop(0.93, 'rgba(255,255,255,0.55)'); body.addColorStop(1, 'rgba(120,200,255,0.0)');
  g.fillStyle = body; g.beginPath(); g.arc(cx, cx, r, 0, Math.PI * 2); g.fill();
  // iridescent rim
  const cols = ['rgba(255,120,220,0.45)', 'rgba(120,255,230,0.45)', 'rgba(255,240,120,0.4)', 'rgba(120,170,255,0.45)'];
  for (let i = 0; i < 4; i++) { g.strokeStyle = cols[i]; g.lineWidth = S * 0.012; g.beginPath(); g.arc(cx, cx, r * 0.965, i * Math.PI / 2 + 0.3, i * Math.PI / 2 + 1.5); g.stroke(); }
  // glints
  const hl = g.createRadialGradient(cx - r * 0.42, cx - r * 0.45, 0, cx - r * 0.42, cx - r * 0.45, r * 0.32);
  hl.addColorStop(0, 'rgba(255,255,255,0.95)'); hl.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = hl; g.beginPath(); g.ellipse(cx - r * 0.4, cx - r * 0.44, r * 0.3, r * 0.18, -0.7, 0, Math.PI * 2); g.fill();
  g.fillStyle = 'rgba(255,255,255,0.8)'; g.beginPath(); g.ellipse(cx + r * 0.5, cx + r * 0.52, r * 0.1, r * 0.05, -0.7, 0, Math.PI * 2); g.fill();
  return c;
}
export function bakeBokeh(S = 128) {
  const c = new OffscreenCanvas(S, S), g = c.getContext('2d'), r = S / 2;
  const gr = g.createRadialGradient(r, r, 0, r, r, r); gr.addColorStop(0, 'rgba(255,255,255,0.10)'); gr.addColorStop(0.78, 'rgba(255,255,255,0.20)'); gr.addColorStop(0.9, 'rgba(255,255,255,0.42)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, S, S); return c;
}
export function bakeSky() {
  const w = 2400, h = 1500, c = new OffscreenCanvas(w, h), g = c.getContext('2d');
  const s = g.createLinearGradient(0, 0, 0, h); s.addColorStop(0, '#1374CF'); s.addColorStop(0.42, '#64C2F2'); s.addColorStop(0.75, '#B8E9FB'); s.addColorStop(1, '#EAF9FF');
  g.fillStyle = s; g.fillRect(0, 0, w, h);
  // light from the top-left: soft beams
  g.save(); g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 6; i++) { g.save(); g.translate(260, -120); g.rotate(0.35 + i * 0.13); const b = g.createLinearGradient(0, -60, 0, 60); b.addColorStop(0, 'rgba(255,255,255,0)'); b.addColorStop(0.5, `rgba(255,255,255,${0.05 + 0.03 * (i % 2)})`); b.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = b; g.fillRect(0, -40 - i * 6, 2600, 80 + i * 12); g.restore(); }
  const sun = g.createRadialGradient(300, 80, 0, 300, 80, 700); sun.addColorStop(0, 'rgba(255,255,255,0.55)'); sun.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = sun; g.fillRect(0, 0, w, h);
  g.restore();
  // pinstripes
  g.fillStyle = 'rgba(255,255,255,0.24)'; for (let y = 0; y < h; y += 4) g.fillRect(0, y, w, 2);
  // a far horizon of soft swoosh curves
  g.lineWidth = 3; for (let i = 0; i < 5; i++) { g.strokeStyle = `rgba(255,255,255,${0.18 - i * 0.025})`; g.beginPath(); g.ellipse(1200, 1650 + i * 40, 1900 - i * 60, 700, 0, Math.PI * 1.05, Math.PI * 1.95); g.stroke(); }
  return c;
}
export function sparkle(g, x, y, s, a = 1) {
  g.save(); g.globalAlpha = a; g.translate(x, y); g.fillStyle = '#FFFFFF';
  g.beginPath(); for (let i = 0; i < 4; i++) { const an = i * Math.PI / 2; g.lineTo(Math.cos(an) * s, Math.sin(an) * s); g.lineTo(Math.cos(an + Math.PI / 4) * s * 0.16, Math.sin(an + Math.PI / 4) * s * 0.16); } g.closePath(); g.fill();
  const gr = g.createRadialGradient(0, 0, 0, 0, 0, s * 0.5); gr.addColorStop(0, 'rgba(255,255,255,0.9)'); gr.addColorStop(1, 'rgba(160,230,255,0)'); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, s * 0.5, 0, Math.PI * 2); g.fill();
  g.restore();
}
// drawn icons (one 2.6 px stroke, round caps, a 24 grid)
export function ico(g, k, x, y, s = 1, col = '#FFFFFF') {
  g.save(); g.translate(x, y); g.scale(s, s); g.strokeStyle = col; g.fillStyle = col; g.lineWidth = 2.6; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath();
  if (k === 'play') { g.moveTo(-6, -9); g.lineTo(10, 0); g.lineTo(-6, 9); g.closePath(); g.fill(); }
  if (k === 'prev') { g.moveTo(8, -8); g.lineTo(-3, 0); g.lineTo(8, 8); g.closePath(); g.fill(); g.fillRect(-9, -8, 3.5, 16); }
  if (k === 'next') { g.moveTo(-8, -8); g.lineTo(3, 0); g.lineTo(-8, 8); g.closePath(); g.fill(); g.fillRect(5.5, -8, 3.5, 16); }
  if (k === 'search') { g.arc(-2, -2, 7, 0, Math.PI * 2); g.stroke(); g.beginPath(); g.moveTo(3, 3); g.lineTo(9, 9); g.stroke(); }
  if (k === 'heart') { g.moveTo(0, 8); g.bezierCurveTo(-12, -1, -7, -11, 0, -4); g.bezierCurveTo(7, -11, 12, -1, 0, 8); g.fill(); }
  if (k === 'note') { g.moveTo(-3, 6); g.lineTo(-3, -9); g.lineTo(8, -11); g.lineTo(8, 4); g.stroke(); g.beginPath(); g.arc(-6, 6, 3.4, 0, Math.PI * 2); g.arc(5, 4, 3.4, 0, Math.PI * 2); g.fill(); }
  if (k === 'shuffle') { g.moveTo(-9, -5); g.lineTo(-3, -5); g.lineTo(3, 5); g.lineTo(9, 5); g.moveTo(-9, 5); g.lineTo(-3, 5); g.lineTo(3, -5); g.lineTo(9, -5); g.stroke(); }
  if (k === 'repeat') { g.moveTo(-8, 2); g.lineTo(-8, -4); g.lineTo(8, -4); g.moveTo(8, -2); g.lineTo(8, 4); g.lineTo(-8, 4); g.stroke(); }
  if (k === 'close') { g.moveTo(-5, -5); g.lineTo(5, 5); g.moveTo(5, -5); g.lineTo(-5, 5); g.stroke(); }
  if (k === 'min') { g.moveTo(-5, 3); g.lineTo(5, 3); g.stroke(); }
  if (k === 'buddy') { g.arc(0, -4, 4.5, 0, Math.PI * 2); g.stroke(); g.beginPath(); g.arc(0, 10, 9, Math.PI * 1.15, Math.PI * 1.85); g.stroke(); }
  g.restore();
}
export { rng };
