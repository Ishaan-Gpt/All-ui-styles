// OVERLAY (integrator): one type system on top of every frame.
// 1) Title lockup "100 UI STYLES with Moovi" on the first 1.75 s of each film (styles 01 and 51), upper third.
// 2) Chapter mark, bottom-left (inside x 96..520, y 920..1040): "NN / 100" (the number rolls up on each cut; never shows
//    the previous number when a film opens) + the style's name in serif italic.
// Ink is chosen from the frame underneath: the region's mean luminance blends the type between dark ink and bone,
// continuously (no flicker), with a soft scrim only when the type is light.
import { W, H, TL, STYLES, VIDEOS, E, clamp, inv, logScale, lerp, FONT } from '../core.js';
const BONE = [246, 250, 253], INK = [14, 26, 43], ACCENT_L = '#8EC5EA', ACCENT_D = '#2E6FAE';
const FILM_STARTS = VIDEOS.map(v => v[0]);
let probe = null;
function lum(ctx, x, y, w, h) {
  // mean luminance (0..1) of a region, sampled on a coarse grid via a tiny downscale
  if (!probe) probe = new OffscreenCanvas(16, 8);
  const g = probe.getContext('2d', { willReadFrequently: true }); g.clearRect(0, 0, 16, 8);
  g.drawImage(ctx.canvas, x, y, w, h, 0, 0, 16, 8);
  const d = g.getImageData(0, 0, 16, 8).data; let s = 0;
  for (let i = 0; i < d.length; i += 4) s += (0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]) / 255;
  return s / (d.length / 4);
}
const mix = (a, b, k, al = 1) => `rgba(${a.map((v, i) => Math.round(lerp(v, b[i], k))).join(',')},${al})`;
function txt(ctx, s, font, color, x, y, k, out, ls = 0, shadow = 0) {
  if (k <= 0 || out >= 1) return;
  ctx.save(); ctx.font = font; ctx.letterSpacing = ls + 'px'; ctx.textBaseline = 'alphabetic';
  ctx.globalAlpha = clamp(k) * (1 - out); ctx.filter = `blur(${((1 - clamp(k)) * 8 + out * 10).toFixed(1)}px)`;
  if (shadow > 0) { ctx.shadowColor = `rgba(0,0,0,${0.5 * shadow})`; ctx.shadowBlur = 18; ctx.shadowOffsetY = 3; }
  ctx.fillStyle = color; ctx.fillText(s, x, y + (1 - clamp(k)) * 22 - out * 18); ctx.restore();
}
export default {
  t0: 0, t1: 0,
  render(ctx, t) {
    // ---- title (film openings) ----
    const fs = FILM_STARTS.find(s => t >= s && t < s + 1.75);
    if (fs != null) {
      const tt = t - fs, L = lum(ctx, 560, 90, 800, 240), dark = clamp((L - 0.42) / 0.2); // dark=1 -> ink type on a light sky
      const C = mix(BONE, INK, dark), SOFT = mix(BONE, INK, dark, 0.78), CL = dark > 0.5 ? ACCENT_D : ACCENT_L;
      const k1 = inv(0, 0.24, tt), s = logScale(1.32, 1, E.out(k1)), o = (d) => E.in(inv(1.42 + d, 1.72 + d, tt));
      ctx.save(); ctx.font = `400 200px ${FONT.display}`; const w100 = ctx.measureText('100').width;
      ctx.font = `600 50px ${FONT.wide}`; ctx.letterSpacing = '14px'; const wSt = ctx.measureText('UI STYLES').width; ctx.restore();
      const total = w100 + 30 + Math.max(wSt, 300), x0 = W / 2 - total / 2, base = 280, sh = 1 - dark;
      ctx.save(); ctx.translate(x0 + w100 / 2, base - 60); ctx.scale(s, s); ctx.translate(-(x0 + w100 / 2), -(base - 60));
      txt(ctx, '100', `400 200px ${FONT.display}`, C, x0, base, clamp(k1 * 3), o(0), 0, sh); ctx.restore();
      txt(ctx, 'UI STYLES', `600 50px ${FONT.wide}`, C, x0 + w100 + 30, base - 104, E.out(inv(0.12, 0.45, tt)), o(0.05), 14, sh);
      ctx.save(); ctx.font = `italic 400 66px ${FONT.serif}`; const ww = ctx.measureText('with ').width; ctx.restore();
      txt(ctx, 'with', `italic 400 66px ${FONT.serif}`, SOFT, x0 + w100 + 30, base - 4, E.out(inv(0.24, 0.56, tt)), o(0.09), 0, sh);
      txt(ctx, 'Moovi', `italic 400 66px ${FONT.serif}`, CL, x0 + w100 + 30 + ww, base - 4, E.out(inv(0.32, 0.64, tt)), o(0.12), 0, sh);
    }
    // ---- chapter mark ----
    const i = STYLES.findIndex(([id]) => t >= TL[id][0] && t < TL[id][1]); if (i < 0) return;
    const [id, name] = STYLES[i], [a0, b] = TL[id], opening = FILM_STARTS.includes(a0);
    const a = opening ? a0 + 1.6 : a0, k = E.out(inv(a + 0.12, a + 0.5, t)), out = E.in(inv(b - 0.62, b - 0.44, t)); // gone before the outgoing transition (judge wave 1: captions lingered over the new world)
    const L = lum(ctx, 80, 920, 440, 120), dark = clamp((L - 0.45) / 0.18);
    const C = mix(BONE, INK, dark), C2 = mix(BONE, INK, dark, 0.7), sh = 1 - dark;
    if (sh > 0.02) { // soft scrim behind light type
      ctx.save(); ctx.translate(250, 990); ctx.scale(380, 120);
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, `rgba(8,12,20,${0.42 * sh * k})`); g.addColorStop(1, 'rgba(8,12,20,0)');
      ctx.fillStyle = g; ctx.fillRect(-1, -1, 2, 2); ctx.restore();
    }
    txt(ctx, name, `italic 400 56px ${FONT.serif}`, C, 96, 962, k, out, 0, sh);
    ctx.save(); ctx.beginPath(); ctx.rect(90, 980, 200, 44); ctx.clip();
    const r = E.out(inv(a, a + 0.35, t));
    if (!opening) txt(ctx, String(i).padStart(2, '0'), `500 26px ${FONT.mono}`, C, 98, 1012 - r * 34, 1, r, 2, sh);
    txt(ctx, String(i + 1).padStart(2, '0'), `500 26px ${FONT.mono}`, C, 98, 1012 + (1 - r) * 34, opening ? k : 1, 0, 2, sh);
    ctx.restore();
    txt(ctx, '/ 100', `500 26px ${FONT.mono}`, C2, 146, 1012, opening ? k : 1, 0, 2, sh);
    const ul = E.inOut(inv(a + 0.05, a + 0.6, t)) * (1 - out);
    ctx.save(); ctx.fillStyle = dark > 0.5 ? ACCENT_D : ACCENT_L; ctx.globalAlpha = 0.95; ctx.fillRect(98, 1026, 34 * ul, 3); ctx.restore();
  },
};
