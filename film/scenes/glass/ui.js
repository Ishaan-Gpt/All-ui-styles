// glass/ui.js: drawn icons (one 24 px grid, 2 px round strokes), card content and baked art for 03 glass.
import { FONT, rr, rng, clamp, lerp } from '../../core.js';

// ---------- icons: (ctx, x, y) is the icon's centre; s = size in px (24 = 1:1) ----------
export function icon(g, name, x, y, s = 24, col = '#fff', lw = 2, k = 0) {
  g.save(); g.translate(x, y); g.scale(s / 24, s / 24); g.translate(-12, -12);
  g.strokeStyle = col; g.fillStyle = col; g.lineWidth = lw * 24 / s * (s / 24); g.lineCap = 'round'; g.lineJoin = 'round';
  g.lineWidth = lw;
  const P = () => g.beginPath(), S = () => g.stroke(), F = () => g.fill();
  switch (name) {
    case 'play': P(); g.moveTo(8, 5.5); g.lineTo(18.5, 12); g.lineTo(8, 18.5); g.closePath(); g.lineWidth = 2.4; S(); F(); break;
    case 'pause': rr(g, 6.5, 5, 3.8, 14, 1.6); F(); rr(g, 13.7, 5, 3.8, 14, 1.6); F(); break;
    case 'next': P(); g.moveTo(6, 6.5); g.lineTo(15, 12); g.lineTo(6, 17.5); g.closePath(); g.lineWidth = 2; S(); F(); rr(g, 16.6, 6, 2.4, 12, 1.2); F(); break;
    case 'prev': P(); g.moveTo(18, 6.5); g.lineTo(9, 12); g.lineTo(18, 17.5); g.closePath(); g.lineWidth = 2; S(); F(); rr(g, 5, 6, 2.4, 12, 1.2); F(); break;
    case 'heart': P(); g.moveTo(12, 19); g.bezierCurveTo(4, 13.5, 3.5, 8.5, 6.5, 6.6); g.bezierCurveTo(9, 5, 11, 6.2, 12, 8);
      g.bezierCurveTo(13, 6.2, 15, 5, 17.5, 6.6); g.bezierCurveTo(20.5, 8.5, 20, 13.5, 12, 19); g.closePath(); if (k) F(); else S(); break;
    case 'shuffle': P(); g.moveTo(4, 7.5); g.lineTo(8, 7.5); g.bezierCurveTo(12, 7.5, 12, 16.5, 16, 16.5); g.lineTo(20, 16.5);
      g.moveTo(4, 16.5); g.lineTo(8, 16.5); g.bezierCurveTo(12, 16.5, 12, 7.5, 16, 7.5); g.lineTo(20, 7.5);
      g.moveTo(17.5, 5); g.lineTo(20, 7.5); g.lineTo(17.5, 10); g.moveTo(17.5, 14); g.lineTo(20, 16.5); g.lineTo(17.5, 19); S(); break;
    case 'more': for (const cx of [6, 12, 18]) { P(); g.arc(cx, 12, 1.7, 0, 7); F(); } break;
    case 'search': P(); g.arc(10.5, 10.5, 5.5, 0, 7); S(); P(); g.moveTo(14.6, 14.6); g.lineTo(19.5, 19.5); S(); break;
    case 'bell': P(); g.moveTo(6, 16.5); g.lineTo(6, 11); g.bezierCurveTo(6, 7.2, 8.6, 5, 12, 5); g.bezierCurveTo(15.4, 5, 18, 7.2, 18, 11);
      g.lineTo(18, 16.5); g.lineTo(19.5, 17.5); g.lineTo(4.5, 17.5); g.closePath(); S(); P(); g.moveTo(10, 20); g.quadraticCurveTo(12, 21.8, 14, 20); S(); break;
    case 'home': P(); g.moveTo(4.5, 11); g.lineTo(12, 4.8); g.lineTo(19.5, 11); g.moveTo(6.5, 9.5); g.lineTo(6.5, 19); g.lineTo(17.5, 19); g.lineTo(17.5, 9.5);
      g.moveTo(10, 19); g.lineTo(10, 14.5); g.lineTo(14, 14.5); g.lineTo(14, 19); S(); break;
    case 'grid': for (const [a, b] of [[5, 5], [13, 5], [5, 13], [13, 13]]) { rr(g, a, b, 6, 6, 1.8); S(); } break;
    case 'note': P(); g.moveTo(9.5, 17); g.lineTo(9.5, 6); g.lineTo(18, 4.5); g.lineTo(18, 15.5); S();
      P(); g.ellipse(7.3, 17.2, 2.4, 2, 0, 0, 7); F(); P(); g.ellipse(15.8, 15.7, 2.4, 2, 0, 0, 7); F(); break;
    case 'chat': P(); g.moveTo(5, 6.5); g.quadraticCurveTo(5, 5, 6.5, 5); g.lineTo(17.5, 5); g.quadraticCurveTo(19, 5, 19, 6.5); g.lineTo(19, 14);
      g.quadraticCurveTo(19, 15.5, 17.5, 15.5); g.lineTo(10, 15.5); g.lineTo(6.5, 19); g.lineTo(6.5, 15.5); g.quadraticCurveTo(5, 15.5, 5, 14); g.closePath(); S(); break;
    case 'gear': P(); g.arc(12, 12, 3, 0, 7); S(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; P(); g.moveTo(12 + Math.cos(a) * 6.2, 12 + Math.sin(a) * 6.2); g.lineTo(12 + Math.cos(a) * 8.6, 12 + Math.sin(a) * 8.6); S(); } P(); g.arc(12, 12, 6.2, 0, 7); S(); break;
    case 'sun': P(); g.arc(12, 12, 4, 0, 7); S(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; P(); g.moveTo(12 + Math.cos(a) * 6.8, 12 + Math.sin(a) * 6.8); g.lineTo(12 + Math.cos(a) * 9, 12 + Math.sin(a) * 9); S(); } break;
    case 'cloud': cloud(g); S(); break;
    case 'rain': cloud(g, -2); S(); for (const cx of [9, 13, 17]) { P(); g.moveTo(cx, 18); g.lineTo(cx - 1.2, 21); S(); } break;
    case 'moon': P(); g.arc(12, 12, 7, -2.2, 2.0); g.arc(15.2, 9.6, 6, 2.0, -2.2, true); S(); break;
    case 'pin': P(); g.moveTo(5, 11.5); g.lineTo(19, 5); g.lineTo(12.5, 19); g.lineTo(11.4, 12.6); g.closePath(); S(); break;
    case 'check': P(); g.moveTo(7, 12.4); g.lineTo(10.4, 15.6); g.lineTo(17, 8.6); S(); break;
    case 'drop': P(); g.moveTo(12, 4.5); g.bezierCurveTo(16, 9.5, 17.5, 12, 17.5, 14.2); g.arc(12, 14.2, 5.5, 0, Math.PI); g.bezierCurveTo(6.5, 12, 8, 9.5, 12, 4.5); g.closePath(); S(); break;
    case 'wind': P(); g.moveTo(4, 9); g.lineTo(14, 9); g.arc(14, 6.5, 2.5, Math.PI / 2, -Math.PI * 0.9, true); g.moveTo(4, 13); g.lineTo(18, 13); g.arc(18, 15.5, 2.5, -Math.PI / 2, Math.PI * 0.9); g.moveTo(4, 17); g.lineTo(11, 17); S(); break;
    case 'plus': P(); g.moveTo(12, 6); g.lineTo(12, 18); g.moveTo(6, 12); g.lineTo(18, 12); S(); break;
    case 'mark': for (let i = 0; i < 3; i++) { rr(g, 4 + i * 2, 5 + i * 5, 16 - i * 4, 4, 2); i === 0 ? F() : S(); } break;
  }
  g.restore();
}
function cloud(g, dy = 0) {
  g.beginPath(); g.moveTo(7, 17 + dy); g.arc(7.5, 13.5 + dy, 3.5, Math.PI / 2, Math.PI * 1.45); g.arc(12, 10 + dy, 4.8, Math.PI * 1.1, Math.PI * 1.9);
  g.arc(17, 13.2 + dy, 3.8, -Math.PI * 0.6, Math.PI / 2); g.closePath();
}
// sun partly behind a cloud (weather hero icon), drawn as a little glass object
export function sunCloud(g, x, y, s, k) {
  g.save(); g.translate(x, y); g.scale(s / 100, s / 100);
  const sg = g.createRadialGradient(-14, -18, 2, -10, -12, 34); sg.addColorStop(0, '#FFF6D8'); sg.addColorStop(0.55, '#FFD36B'); sg.addColorStop(1, '#FF9F45');
  g.fillStyle = sg; g.beginPath(); g.arc(-10, -12, 30, 0, 7); g.fill();
  g.globalAlpha = 0.55; g.strokeStyle = '#FFE7A8'; g.lineWidth = 3; g.lineCap = 'round';
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + k * 0.4; g.beginPath(); g.moveTo(-10 + Math.cos(a) * 38, -12 + Math.sin(a) * 38); g.lineTo(-10 + Math.cos(a) * 46, -12 + Math.sin(a) * 46); g.stroke(); }
  g.globalAlpha = 1;
  // the cloud: a frosted puff with a lit top edge
  g.beginPath(); g.moveTo(-28, 34); g.arc(-22, 18, 16, Math.PI / 2, Math.PI * 1.5); g.arc(2, 6, 22, Math.PI * 1.08, Math.PI * 1.9); g.arc(26, 18, 16, -Math.PI / 2, Math.PI / 2); g.closePath();
  const cg = g.createLinearGradient(0, -16, 0, 34); cg.addColorStop(0, 'rgba(255,255,255,0.92)'); cg.addColorStop(1, 'rgba(220,232,255,0.55)');
  g.fillStyle = cg; g.fill(); g.strokeStyle = 'rgba(255,255,255,0.95)'; g.lineWidth = 1.5; g.stroke();
  g.restore();
}

// ---------- text ----------
export function txt(g, s, x, y, size, weight = 500, col = '#fff', o = {}) {
  g.font = `${o.italic ? 'italic ' : ''}${weight} ${size}px ${o.font || FONT.sans}`; g.letterSpacing = (o.ls || 0) + 'px';
  g.textAlign = o.align || 'left'; g.textBaseline = o.base || 'alphabetic'; g.fillStyle = col; g.fillText(s, x, y);
  g.letterSpacing = '0px'; g.textAlign = 'left';
}
export const W100 = 'rgba(255,255,255,0.97)', W72 = 'rgba(255,255,255,0.74)', W48 = 'rgba(255,255,255,0.5)', W30 = 'rgba(255,255,255,0.3)';

// ---------- baked art ----------
export function bakeArt(w, h) {
  const c = new OffscreenCanvas(w, h), g = c.getContext('2d');
  const bg = g.createLinearGradient(0, 0, w, h); bg.addColorStop(0, '#2A0F6B'); bg.addColorStop(0.5, '#7A2BD9'); bg.addColorStop(1, '#FF6A6A');
  g.fillStyle = bg; g.fillRect(0, 0, w, h);
  // a low sun with bands, sound-wave contour lines over it, a horizon of soft hills: an invented record sleeve
  const sx = w * 0.62, sy = h * 0.56, sr = h * 0.34;
  const sg = g.createRadialGradient(sx, sy - sr * 0.3, sr * 0.1, sx, sy, sr); sg.addColorStop(0, '#FFF1C9'); sg.addColorStop(0.6, '#FFB36B'); sg.addColorStop(1, '#FF5E7A');
  g.save(); g.beginPath(); g.arc(sx, sy, sr, 0, 7); g.clip(); g.fillStyle = sg; g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(122,43,217,0.55)'; for (let i = 0; i < 6; i++) g.fillRect(0, sy + i * sr * 0.16 + i * i * 1.2, w, 2 + i * 1.6); g.restore();
  g.strokeStyle = 'rgba(255,240,220,0.55)'; g.lineWidth = 1.4;
  for (let j = 0; j < 9; j++) {
    g.beginPath();
    for (let x = 0; x <= w; x += 4) { const y = h * 0.3 + j * 7 + Math.sin(x * 0.045 + j * 0.7) * (10 + j * 1.5) * Math.exp(-((x - w * 0.45) ** 2) / (w * w * 0.08)); x ? g.lineTo(x, y) : g.moveTo(x, y); }
    g.stroke();
  }
  g.fillStyle = '#1A0A45'; g.beginPath(); g.moveTo(0, h); g.lineTo(0, h * 0.78);
  for (let x = 0; x <= w; x += 8) g.lineTo(x, h * 0.8 - Math.sin(x * 0.012 + 1) * 14 - Math.sin(x * 0.031) * 6); g.lineTo(w, h); g.fill();
  g.font = `700 15px ${FONT.wide}`; g.letterSpacing = '5px'; g.fillStyle = 'rgba(255,246,230,0.9)'; g.fillText('TOVEL', 18, 30);
  g.font = `italic 400 22px ${FONT.serif}`; g.letterSpacing = '0px'; g.fillText('nights', 18, 54);
  const r = rng(11), im = g.getImageData(0, 0, w, h), d = im.data;
  for (let i = 0; i < d.length; i += 4) { const n = (r() - 0.5) * 22; d[i] += n; d[i + 1] += n; d[i + 2] += n; }
  g.putImageData(im, 0, 0);
  return c;
}
export function bakeNoise(n = 256, seed = 5) {
  const c = new OffscreenCanvas(n, n), g = c.getContext('2d'), im = g.createImageData(n, n), r = rng(seed);
  for (let i = 0; i < im.data.length; i += 4) { const v = r() > 0.5 ? 255 : 0; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = (r() * 255) | 0; }
  g.putImageData(im, 0, 0); return c;
}
export function bakeAvatar(s) {
  const c = new OffscreenCanvas(s, s), g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, s, s);
  gr.addColorStop(0, '#FFB36B'); gr.addColorStop(1, '#FF3D9A'); g.fillStyle = gr; g.beginPath(); g.arc(s / 2, s / 2, s / 2, 0, 7); g.fill();
  g.font = `700 ${s * 0.36}px ${FONT.sans}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.fillText('NK', s / 2, s / 2 + 1);
  return c;
}
export { clamp, lerp };
