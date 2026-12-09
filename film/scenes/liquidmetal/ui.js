// liquidmetal/ui.js: the static parts of the mercury control app, baked once (smoked panels, labels, icons, grooves),
// the chrome height textures (type plate), and the drawn icon set (24 px grid, 1.6 px round strokes).
import { FONT, rng } from '../../core.js';

export const LEFT = { x: 120, y: 236, w: 470, h: 500 };
export const RIGHT = { x: 1330, y: 236, w: 470, h: 500 };
export const NAV = { x: 636, y: 46, w: 648, h: 62, tabs: [['Flow', 704], ['Cast', 832], ['Pour', 960], ['Kelo', 1088], ['Brisk', 1216]] };
export const COVER = { x: 150, y: 306, w: 410, h: 222 };
export const PROG = { x0: 152, x1: 558, y: 640 };
export const TRANS = { y: 702, shuffle: 172, prev: 262, play: 355, next: 448, repeat: 538 };
export const FADERS = { xs: [1424, 1524, 1624, 1724], y0: 334, y1: 562, names: ['LOW', 'BODY', 'AIR', 'GLOSS'] };
export const TOGG = [{ y: 652, x0: 1712, x1: 1748, name: 'Pour', sub: 'auto glide' }, { y: 704, x0: 1712, x1: 1748, name: 'Chill', sub: 'cold set' }];

export function silver(g, y0, y1) {
  const gr = g.createLinearGradient(0, y0, 0, y1);
  gr.addColorStop(0, '#F6F9FF'); gr.addColorStop(0.44, '#B5C2D6'); gr.addColorStop(0.5, '#3E4859'); gr.addColorStop(0.56, '#7E8BA0'); gr.addColorStop(1, '#E6EDF8');
  return gr;
}
// ---------- icons: centred at (x, y), 24-unit grid ----------
function ic(g, x, y, s, col, fn) { g.save(); g.translate(x, y); g.scale(s / 24, s / 24); g.translate(-12, -12); g.lineWidth = 1.6; g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = col; g.fillStyle = col; g.beginPath(); fn(g); g.restore(); }
export const ICON = {
  drop: (g, x, y, s, c) => ic(g, x, y, s, c, g => { g.moveTo(12, 3.5); g.bezierCurveTo(16, 9, 18.5, 12, 18.5, 14.5); g.arc(12, 14.5, 6.5, 0, Math.PI); g.bezierCurveTo(5.5, 12, 8, 9, 12, 3.5); g.stroke(); g.beginPath(); g.arc(12, 14.5, 3.6, Math.PI * 0.55, Math.PI * 0.95); g.stroke(); }),
  dots: (g, x, y, s, c) => ic(g, x, y, s, c, g => { for (const d of [6, 12, 18]) { g.moveTo(d + 1.4, 12); g.arc(d, 12, 1.4, 0, 7); } g.fill(); }),
  heart: (g, x, y, s, c) => ic(g, x, y, s, c, g => { g.moveTo(12, 19.5); g.bezierCurveTo(4, 14, 3.5, 9.5, 5.5, 7); g.bezierCurveTo(7.5, 4.6, 10.8, 5.2, 12, 8); g.bezierCurveTo(13.2, 5.2, 16.5, 4.6, 18.5, 7); g.bezierCurveTo(20.5, 9.5, 20, 14, 12, 19.5); g.closePath(); g.stroke(); }),
  shuffle: (g, x, y, s, c) => ic(g, x, y, s, c, g => { g.moveTo(4, 7.5); g.bezierCurveTo(10, 7.5, 13, 16.5, 19.5, 16.5); g.moveTo(4, 16.5); g.bezierCurveTo(10, 16.5, 13, 7.5, 19.5, 7.5); g.moveTo(17, 5); g.lineTo(19.5, 7.5); g.lineTo(17, 10); g.moveTo(17, 14); g.lineTo(19.5, 16.5); g.lineTo(17, 19); g.stroke(); }),
  prev: (g, x, y, s, c) => ic(g, x, y, s, c, g => { g.moveTo(18, 6.5); g.lineTo(9.5, 12); g.lineTo(18, 17.5); g.closePath(); g.moveTo(6.5, 6.5); g.lineTo(6.5, 17.5); g.stroke(); }),
  next: (g, x, y, s, c) => ic(g, x, y, s, c, g => { g.moveTo(6, 6.5); g.lineTo(14.5, 12); g.lineTo(6, 17.5); g.closePath(); g.moveTo(17.5, 6.5); g.lineTo(17.5, 17.5); g.stroke(); }),
  repeat: (g, x, y, s, c) => ic(g, x, y, s, c, g => { g.moveTo(5, 11); g.lineTo(5, 9.5); g.quadraticCurveTo(5, 7, 7.5, 7); g.lineTo(18.5, 7); g.moveTo(16, 4.5); g.lineTo(18.5, 7); g.lineTo(16, 9.5); g.moveTo(19, 13); g.lineTo(19, 14.5); g.quadraticCurveTo(19, 17, 16.5, 17); g.lineTo(5.5, 17); g.moveTo(8, 14.5); g.lineTo(5.5, 17); g.lineTo(8, 19.5); g.stroke(); }),
  sliders: (g, x, y, s, c) => ic(g, x, y, s, c, g => { for (const [xx, k] of [[6, 9], [12, 15], [18, 7]]) { g.moveTo(xx, 4); g.lineTo(xx, k - 2.2); g.moveTo(xx, k + 2.2); g.lineTo(xx, 20); g.moveTo(xx + 2.2, k); g.arc(xx, k, 2.2, 0, 7); } g.stroke(); }),
  wave: (g, x, y, s, c) => ic(g, x, y, s, c, g => { g.moveTo(3, 12); for (let i = 0; i <= 18; i++) g.lineTo(3 + i, 12 - Math.sin(i / 18 * Math.PI * 3) * 5 * Math.sin(i / 18 * Math.PI)); g.stroke(); }),
  search: (g, x, y, s, c) => ic(g, x, y, s, c, g => { g.arc(10.5, 10.5, 5.5, 0, 7); g.moveTo(14.6, 14.6); g.lineTo(19.5, 19.5); g.stroke(); }),
};

function panelBody(g, P) {
  g.save();
  g.filter = 'blur(26px)'; g.fillStyle = 'rgba(0,0,0,0.75)'; g.beginPath(); g.roundRect(P.x + 18, P.y + 40, P.w - 36, P.h - 10, 30); g.fill(); g.filter = 'none';
  g.beginPath(); g.roundRect(P.x, P.y, P.w, P.h, 28);
  const bg = g.createLinearGradient(0, P.y, 0, P.y + P.h); bg.addColorStop(0, 'rgba(30,37,50,0.94)'); bg.addColorStop(0.35, 'rgba(18,23,32,0.95)'); bg.addColorStop(1, 'rgba(10,13,19,0.96)');
  g.fillStyle = bg; g.fill();
  g.save(); g.clip();
  const sh = g.createLinearGradient(P.x, P.y, P.x + P.w * 0.7, P.y + P.h * 0.5); sh.addColorStop(0, 'rgba(200,220,255,0.10)'); sh.addColorStop(0.45, 'rgba(200,220,255,0.025)'); sh.addColorStop(0.46, 'rgba(200,220,255,0)');
  g.fillStyle = sh; g.fillRect(P.x, P.y, P.w, P.h);
  const r = rng(P.x | 0); g.fillStyle = 'rgba(255,255,255,0.025)'; for (let i = 0; i < 2600; i++) g.fillRect(P.x + r() * P.w, P.y + r() * P.h, 1, 1);
  g.restore();
  const bd = g.createLinearGradient(0, P.y, 0, P.y + P.h); bd.addColorStop(0, 'rgba(225,236,255,0.55)'); bd.addColorStop(0.12, 'rgba(160,180,210,0.18)'); bd.addColorStop(1, 'rgba(120,140,170,0.10)');
  g.lineWidth = 1; g.strokeStyle = bd; g.beginPath(); g.roundRect(P.x + 0.5, P.y + 0.5, P.w - 1, P.h - 1, 28); g.stroke();
  g.strokeStyle = 'rgba(255,255,255,0.10)'; g.beginPath(); g.moveTo(P.x + 30, P.y + 2.5); g.lineTo(P.x + P.w - 30, P.y + 2.5); g.stroke();
  g.restore();
}
function groove(g, x0, y0, x1, y1, w) { // an inset slot
  g.save(); g.lineCap = 'round';
  g.strokeStyle = 'rgba(0,0,0,0.85)'; g.lineWidth = w; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
  g.strokeStyle = 'rgba(190,210,240,0.16)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x0 + (x1 === x0 ? w / 2 : 0), y0 + (y1 === y0 ? w / 2 : 0)); g.lineTo(x1 + (x1 === x0 ? w / 2 : 0), y1 + (y1 === y0 ? w / 2 : 0)); g.stroke();
  g.restore();
}
const txt = (g, s, x, y, font, col, ls = 0, align = 'left') => { g.font = font; g.letterSpacing = ls + 'px'; g.textAlign = align; g.fillStyle = col; g.fillText(s, x, y); g.letterSpacing = '0px'; g.textAlign = 'left'; };
const DIM = '#7E8CA3', FAINT = '#4D5A6E';

// The two panels (static parts), baked at `sc` px per world px into a canvas covering [x0,y0,x1,y1].
export function bakePanels(sc = 1.25) {
  const B = { x0: 60, y0: 180, x1: 1860, y1: 820 };
  const c = new OffscreenCanvas(Math.ceil((B.x1 - B.x0) * sc), Math.ceil((B.y1 - B.y0) * sc)), g = c.getContext('2d');
  g.setTransform(sc, 0, 0, sc, -B.x0 * sc, -B.y0 * sc); g.textBaseline = 'alphabetic';
  // ---- left: the player ----
  const L = LEFT; panelBody(g, L);
  ICON.drop(g, L.x + 38, L.y + 40, 20, '#C9D5E8');
  txt(g, 'NOW POURING', L.x + 58, L.y + 45, `500 13px ${FONT.mono}`, DIM, 3);
  ICON.dots(g, L.x + L.w - 38, L.y + 40, 22, DIM);
  // cover well
  const C = COVER;
  g.save(); g.beginPath(); g.roundRect(C.x, C.y, C.w, C.h, 16);
  const cg = g.createLinearGradient(0, C.y, 0, C.y + C.h); cg.addColorStop(0, '#1A2333'); cg.addColorStop(0.55, '#0B1019'); cg.addColorStop(1, '#121A27'); g.fillStyle = cg; g.fill(); g.clip();
  const rg = g.createRadialGradient(C.x + C.w * 0.62, C.y + C.h * 0.1, 10, C.x + C.w * 0.62, C.y + C.h * 0.1, 260); rg.addColorStop(0, 'rgba(150,185,235,0.30)'); rg.addColorStop(1, 'rgba(150,185,235,0)');
  g.fillStyle = rg; g.fillRect(C.x, C.y, C.w, C.h);
  g.strokeStyle = 'rgba(160,190,230,0.07)'; g.lineWidth = 1; for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(C.x + C.w * 0.5, C.y + C.h * 0.55, 30 + i * 26, 0, 7); g.stroke(); }
  g.restore();
  g.strokeStyle = 'rgba(210,225,250,0.22)'; g.lineWidth = 1; g.beginPath(); g.roundRect(C.x + 0.5, C.y + 0.5, C.w - 1, C.h - 1, 16); g.stroke();
  txt(g, 'VOL. 03', C.x + 16, C.y + 26, `600 11px ${FONT.mono}`, 'rgba(200,215,240,0.55)', 2.5);
  txt(g, 'CAST IN 4K', C.x + C.w - 16, C.y + 26, `600 11px ${FONT.mono}`, 'rgba(200,215,240,0.4)', 2.5, 'right');
  // title, artist, like
  g.font = `600 31px ${FONT.fraunces}`; g.fillStyle = silver(g, 548, 580); g.fillText('Quicksilver Hours', L.x + 30, 578);
  txt(g, 'Nimo & the Tovels  ·  Side B', L.x + 31, 606, `500 16px ${FONT.sans}`, DIM);
  ICON.heart(g, L.x + L.w - 40, 570, 26, '#C9D5E8');
  groove(g, PROG.x0, PROG.y, PROG.x1, PROG.y, 7);
  ICON.shuffle(g, TRANS.shuffle, TRANS.y, 22, DIM); ICON.repeat(g, TRANS.repeat, TRANS.y, 22, DIM);
  ICON.prev(g, TRANS.prev, TRANS.y, 28, silver(g, TRANS.y - 14, TRANS.y + 14)); ICON.next(g, TRANS.next, TRANS.y, 28, silver(g, TRANS.y - 14, TRANS.y + 14));
  g.fillStyle = 'rgba(0,0,0,0.6)'; g.beginPath(); g.arc(TRANS.play, TRANS.y + 2, 34, 0, 7); g.fill();
  g.strokeStyle = 'rgba(190,210,240,0.18)'; g.beginPath(); g.arc(TRANS.play, TRANS.y, 36.5, 0, 7); g.stroke();
  // ---- right: the mixer ----
  const R = RIGHT; panelBody(g, R);
  ICON.sliders(g, R.x + 38, R.y + 40, 20, '#C9D5E8');
  txt(g, 'CAST  ·  MIX 04', R.x + 58, R.y + 45, `500 13px ${FONT.mono}`, DIM, 3);
  g.beginPath(); g.roundRect(R.x + R.w - 92, R.y + 26, 62, 26, 13); g.fillStyle = 'rgba(120,170,235,0.12)'; g.fill(); g.strokeStyle = 'rgba(150,195,250,0.35)'; g.stroke();
  txt(g, 'LIVE', R.x + R.w - 50, R.y + 44, `700 11px ${FONT.mono}`, '#A9CBF5', 2, 'center');
  const F = FADERS, dbs = ['+6', '0', '-6', '-12', '-24', '-48'];
  for (let i = 0; i < dbs.length; i++) { const y = F.y0 + (F.y1 - F.y0) * i / (dbs.length - 1); txt(g, dbs[i], R.x + 50, y + 4, `500 11px ${FONT.mono}`, FAINT, 0, 'right'); }
  for (let f = 0; f < 4; f++) {
    const x = F.xs[f];
    groove(g, x, F.y0, x, F.y1, 8);
    g.strokeStyle = 'rgba(170,190,220,0.25)'; g.lineWidth = 1;
    for (let i = 0; i <= 20; i++) { const y = Math.round(F.y0 + (F.y1 - F.y0) * i / 20) + 0.5, l = i % 4 === 0 ? 10 : 5; g.beginPath(); g.moveTo(x - 22, y); g.lineTo(x - 22 + l, y); g.stroke(); }
    txt(g, F.names[f], x, 598, `600 12px ${FONT.sans}`, DIM, 2, 'center');
  }
  g.fillStyle = 'rgba(190,210,240,0.12)'; g.fillRect(R.x + 28, 618, R.w - 56, 1);
  for (const T of TOGG) {
    txt(g, T.name, R.x + 32, T.y + 2, `600 19px ${FONT.sans}`, '#D3DDEC');
    txt(g, T.sub, R.x + 32 + (T.name === 'Pour' ? 56 : 60), T.y + 2, `400 14px ${FONT.sans}`, FAINT);
    g.beginPath(); g.roundRect(T.x0 - 26, T.y - 19, T.x1 - T.x0 + 52, 38, 19); g.fillStyle = 'rgba(0,0,0,0.7)'; g.fill();
    g.strokeStyle = 'rgba(190,210,240,0.2)'; g.stroke();
  }
  return { c, B, sc };
}

// the nav capsule (static)
export function bakeNav(sc = 1.25) {
  const N = NAV, m = 40, c = new OffscreenCanvas(Math.ceil((N.w + 2 * m) * sc), Math.ceil((N.h + 2 * m) * sc)), g = c.getContext('2d');
  g.setTransform(sc, 0, 0, sc, (m - N.x) * sc, (m - N.y) * sc);
  g.filter = 'blur(16px)'; g.fillStyle = 'rgba(0,0,0,0.7)'; g.beginPath(); g.roundRect(N.x + 20, N.y + 18, N.w - 40, N.h, 31); g.fill(); g.filter = 'none';
  g.beginPath(); g.roundRect(N.x, N.y, N.w, N.h, 31);
  const bg = g.createLinearGradient(0, N.y, 0, N.y + N.h); bg.addColorStop(0, 'rgba(34,42,56,0.95)'); bg.addColorStop(1, 'rgba(12,15,22,0.96)'); g.fillStyle = bg; g.fill();
  g.strokeStyle = 'rgba(220,232,255,0.38)'; g.lineWidth = 1; g.beginPath(); g.roundRect(N.x + 0.5, N.y + 0.5, N.w - 1, N.h - 1, 31); g.stroke();
  ICON.search(g, N.x + 30, N.y + N.h / 2, 20, '#8D9BB2');
  return { c, x: N.x - m, y: N.y - m, w: N.w + 2 * m, h: N.h + 2 * m, sc };
}

// 1D squared-distance transform (Felzenszwalb)
function edt1(f, n, d, v, z) {
  let k = 0; v[0] = 0; z[0] = -1e20; z[1] = 1e20;
  for (let q = 1; q < n; q++) {
    let s = ((f[q] + q * q) - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]);
    while (s <= z[k]) { k--; s = ((f[q] + q * q) - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]); }
    k++; v[k] = q; z[k] = s; z[k + 1] = 1e20;
  }
  k = 0; for (let q = 0; q < n; q++) { while (z[k + 1] < q) k++; d[q] = (q - v[k]) ** 2 + f[v[k]]; }
}
function insideDist(mask, w, h) { // distance (px) from each inside pixel to the outside
  const INF = 1e20, g = new Float64Array(w * h), n = Math.max(w, h), f = new Float64Array(n), d = new Float64Array(n), v = new Int32Array(n), z = new Float64Array(n + 1);
  for (let i = 0; i < w * h; i++) g[i] = mask[i] ? INF : 0;
  for (let x = 0; x < w; x++) { for (let y = 0; y < h; y++) f[y] = g[y * w + x]; edt1(f, h, d, v, z); for (let y = 0; y < h; y++) g[y * w + x] = d[y]; }
  for (let y = 0; y < h; y++) { for (let x = 0; x < w; x++) f[x] = g[y * w + x]; edt1(f, w, d, v, z); for (let x = 0; x < w; x++) g[y * w + x] = Math.sqrt(d[x]); }
  return g;
}
// a chrome height texture from text: R/B = 16-bit rounded-bevel height, G = coverage (sample it NEAREST at 1:1)
export function bakeTypeHeight(text, font, w, h, bevel, ls = 0, SS = 3) {
  // supersampled mask -> exact distance -> rounded bevel -> box-downsampled: no stair steps on curves or slants
  const W3 = w * SS, H3 = h * SS, c3 = new OffscreenCanvas(W3, H3), g3 = c3.getContext('2d');
  g3.fillStyle = '#000'; g3.fillRect(0, 0, W3, H3); g3.scale(SS, SS);
  g3.font = font; g3.letterSpacing = ls + 'px'; g3.textAlign = 'center'; g3.textBaseline = 'alphabetic'; g3.fillStyle = '#fff';
  const m = g3.measureText(text), asc = m.actualBoundingBoxAscent, des = m.actualBoundingBoxDescent;
  if (typeof text === 'function') text(g3); else { g3.translate(w / 2 + 20, h / 2 + (asc - des) / 2); g3.transform(1, 0, -0.1, 1, 0, 0); g3.fillText(text, 0, 0); }
  const d3 = g3.getImageData(0, 0, W3, H3).data, mask = new Uint8Array(W3 * H3);
  for (let i = 0; i < W3 * H3; i++) mask[i] = d3[i * 4] > 127 ? 1 : 0;
  const dist = insideDist(mask, W3, H3), B3 = bevel * SS;
  const out = new OffscreenCanvas(w, h), g = out.getContext('2d'), im = g.createImageData(w, h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let hs = 0, cv = 0;
    for (let j = 0; j < SS; j++) for (let i = 0; i < SS; i++) { const k = (y * SS + j) * W3 + x * SS + i, q = Math.min(1, Math.max(0, dist[k] / B3)); hs += Math.sqrt(1 - (1 - q) ** 2); cv += mask[k]; }
    hs /= SS * SS; cv /= SS * SS; const q = Math.round(hs * 65535), o = (y * w + x) * 4;
    im.data[o] = q >> 8; im.data[o + 2] = q & 255; im.data[o + 1] = Math.round(cv * 255); im.data[o + 3] = 255;
  }
  g.putImageData(im, 0, 0); return out;
}
