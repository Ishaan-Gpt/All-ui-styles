// soft3d/kit.js: palette, type, panels and the baked 3D icon set for 25 soft3d.
import { FONT } from '../../core.js';
import { bakeIcon } from './icons.js';

export const INK = '#25223F';
export const ink = (a) => `rgba(37,34,63,${a})`;
export const F = { disp: (w, s) => `${w} ${s}px ${FONT.grot}`, sans: (w, s) => `${w} ${s}px ${FONT.sans}`, mono: (w, s) => `${w} ${s}px ${FONT.mono}` };
export function text(g, s, x, y, font, col = INK, o = {}) {
  g.save(); g.font = font; g.fillStyle = col; g.textAlign = o.align || 'left'; g.textBaseline = 'alphabetic'; g.letterSpacing = (o.ls || 0) + 'px';
  g.fillText(s, x, y); g.restore();
}
// icon colour recipes: [shape, col, colB, col2, tile]
export const IC = {
  heart: ['heart', '#FF9CC2', '#EC3F7A', '#fff', null],
  star: ['star', '#FFE680', '#FFA226', '#fff', null],
  cloudsun: ['cloudsun', '#FFFFFF', '#C9D8FF', '#FFC64A', null],
  cloud: ['cloud', '#FFFFFF', '#C9D8FF', '#fff', null],
  bell: ['bell', '#FFD66E', '#F39A1E', '#FF7A59', null],
  chat: ['chat', '#93DAFF', '#3A96F0', '#FFFFFF', null],
  note: ['note', '#BEABFF', '#7350F2', '#fff', null],
  sphere: ['sphere', '#A8F5D6', '#25C08F', '#fff', null],
  torus: ['torus', '#FFC5AE', '#FF7550', '#fff', null],
  capsule: ['capsule', '#D2C4FF', '#8A70F5', '#fff', null],
  bolt: ['bolt', '#FFE680', '#FFA226', '#fff', null],
  lens: ['lens', '#A9BCFF', '#5675F0', '#EAF4FF', null],
  knob: ['sphere', '#FFFFFF', '#D5DAF5', '#fff', null],
  sun: ['sphere', '#FFE27A', '#FF9F2E', '#fff', null],
  tPlay: ['play', '#FFFFFF', '#E9EBFF', '#fff', ['#A898FF', '#6650EE']],
  tStar: ['star', '#FFFFFF', '#FFF1DA', '#fff', ['#FFD86B', '#FF953A']],
  tHeart: ['heart', '#FFFFFF', '#FFE6EF', '#fff', ['#FF9CC2', '#EC3F7A']],
  tChat: ['chat', '#FFFFFF', '#E8F4FF', '#3A96F0', ['#93DAFF', '#3A96F0']],
  tBolt: ['bolt', '#FFE680', '#FFA226', '#fff', ['#FF9FC4', '#EF5089']],
  tBell: ['bell', '#FFFFFF', '#FFF3DA', '#FFB13B', ['#FFE28A', '#F5A92E']],
  tNote: ['note', '#FFFFFF', '#EEE9FF', '#fff', ['#BEABFF', '#7350F2']],
  tCloud: ['cloudsun', '#FFFFFF', '#E3EBFF', '#FFC64A', ['#9FD4FF', '#4C8DF0']],
};
const cache = new Map();
export function icon(name, size, o = {}) {
  const key = name + ':' + size + ':' + (o.yaw ?? '') + (o.pitch ?? '');
  if (cache.has(key)) return cache.get(key);
  const [shape, col, colB, col2, tile] = IC[name];
  const c = bakeIcon({ shape, size, col, colB, col2, tile, ...o });
  cache.set(key, c); return c;
}
export function blurred(src, px, pad = Math.ceil(px * 2.5)) {
  const c = new OffscreenCanvas(src.width + 2 * pad, src.height + 2 * pad), g = c.getContext('2d');
  g.filter = `blur(${px}px)`; g.drawImage(src, pad, pad); return { c, pad };
}
// bake a sprite with margin M: draw(g) in local coords [0..w]x[0..h]
export function bake(w, h, M, draw) {
  const c = new OffscreenCanvas(Math.ceil(w + 2 * M), Math.ceil(h + 2 * M)), g = c.getContext('2d');
  g.translate(M, M); draw(g); return { c, M, w, h };
}
// a frosted, softly lit white panel: lilac floor shadow, white body with a top sheen, 1 px light inner border
export function panel(g, x, y, w, h, r, o = {}) {
  g.save();
  g.shadowColor = 'rgba(112,92,190,0.20)'; g.shadowBlur = 60; g.shadowOffsetY = 30; g.shadowOffsetX = 14;
  g.fillStyle = '#F4F2FC'; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill();
  g.shadowColor = 'rgba(112,92,190,0.16)'; g.shadowBlur = 10; g.shadowOffsetY = 4; g.shadowOffsetX = 2; g.fill();
  g.restore();
  const gr = g.createLinearGradient(x, y, x + w * 0.3, y + h); gr.addColorStop(0, o.top || '#FFFFFF'); gr.addColorStop(1, o.bot || '#F1EEFB');
  g.fillStyle = gr; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill();
  // sheen: the key softbox's broad reflection across the upper left of the panel
  g.save(); g.clip();
  const s = g.createRadialGradient(x + w * 0.2, y - h * 0.1, 10, x + w * 0.2, y, Math.max(w, h) * 0.9);
  s.addColorStop(0, 'rgba(255,255,255,0.9)'); s.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = s; g.fillRect(x, y, w, h);
  // bottom inner shade (thickness)
  const b = g.createLinearGradient(0, y + h - 26, 0, y + h); b.addColorStop(0, 'rgba(150,135,215,0)'); b.addColorStop(1, 'rgba(150,135,215,0.16)');
  g.fillStyle = b; g.fillRect(x, y + h - 26, w, 26);
  g.restore();
  g.save(); g.lineWidth = 1.5; g.strokeStyle = 'rgba(255,255,255,0.95)'; g.beginPath(); g.roundRect(x + 1, y + 1, w - 2, h - 2, r - 1); g.stroke();
  g.lineWidth = 1; g.strokeStyle = 'rgba(140,125,210,0.22)'; g.beginPath(); g.roundRect(x + 0.5, y + 0.5, w - 1, h - 1, r); g.stroke(); g.restore();
}
// recessed track (sliders, progress)
export function track(g, x, y, w, h) {
  g.save(); g.fillStyle = '#E7E3F6'; g.beginPath(); g.roundRect(x, y, w, h, h / 2); g.fill(); g.clip();
  g.shadowColor = 'rgba(90,70,170,0.35)'; g.shadowBlur = 6; g.shadowOffsetY = 2; g.strokeStyle = 'rgba(90,70,170,0.5)'; g.lineWidth = 4;
  g.beginPath(); g.roundRect(x - 2, y - 2, w + 4, h + 4, h / 2 + 2); g.stroke(); g.restore();
}
export function fillBar(g, x, y, w, h, c0, c1) {
  if (w <= 1) return;
  const gr = g.createLinearGradient(x, y, x + w, y); gr.addColorStop(0, c0); gr.addColorStop(1, c1);
  g.save(); g.fillStyle = gr; g.beginPath(); g.roundRect(x, y, w, h, h / 2); g.fill();
  g.fillStyle = 'rgba(255,255,255,0.55)'; g.beginPath(); g.roundRect(x + 4, y + 2, Math.max(0, w - 8), h * 0.28, h * 0.14); g.fill(); g.restore();
}
// glossy 3D toggle (k = 0 off .. 1 on, may overshoot)
export function toggle(g, x, y, k, knob) {
  const w = 76, h = 42;
  track(g, x, y, w, h);
  const on = Math.max(0, Math.min(1, k));
  if (on > 0) { g.save(); g.globalAlpha = on; fillBar(g, x + 2, y + 2, w - 4, h - 4, '#B7A5FF', '#7552F2'); g.restore(); }
  const kx = x + 21 + 34 * k;
  g.save(); g.shadowColor = 'rgba(80,60,160,0.35)'; g.shadowBlur = 8; g.shadowOffsetY = 4; g.drawImage(knob, kx - 22, y + h / 2 - 22, 44, 44); g.restore();
}
