// rawweb/page.js: the raw HTML kit (browser default look) + the baked static page. Page px = screen px at z = 1.
import { W, H, clamp, rng } from '../../core.js';

export const SERIF = '"Times New Roman", "Liberation Serif", Tinos, Times, serif';
export const SANS = 'Arial, "Liberation Sans", Arimo, sans-serif';
export const MONO = '"Courier New", "Liberation Mono", Cousine, monospace';
export const C = { grey: '#C0C0C0', lt: '#FFFFFF', lt2: '#DFDFDF', dk: '#808080', dk2: '#404040', link: '#0000EE',
  visited: '#551A8B', active: '#FF0000', navy: '#000080', text: '#000000', tip: '#FFFFE1' };

// ---------- primitives (integer rects, crisp) ----------
export function bevel(g, x, y, w, h, up = true, fill = C.grey) {
  x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
  if (fill) { g.fillStyle = fill; g.fillRect(x, y, w, h); }
  const [a, b, c, d] = up ? [C.lt, C.dk2, C.lt2, C.dk] : [C.dk, C.lt, C.dk2, C.lt2];
  g.fillStyle = a; g.fillRect(x, y, w - 1, 1); g.fillRect(x, y, 1, h - 1);
  g.fillStyle = b; g.fillRect(x, y + h - 1, w, 1); g.fillRect(x + w - 1, y, 1, h);
  g.fillStyle = c; g.fillRect(x + 1, y + 1, w - 3, 1); g.fillRect(x + 1, y + 1, 1, h - 3);
  g.fillStyle = d; g.fillRect(x + 1, y + h - 2, w - 2, 1); g.fillRect(x + w - 2, y + 1, 1, h - 2);
}
export const field = (g, x, y, w, h, fill = '#FFFFFF') => bevel(g, x, y, w, h, false, fill);
// a 1 px table edge: outset (frame) or inset (cell)
export function edge(g, x, y, w, h, out = true) {
  x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
  g.fillStyle = out ? '#E8E8E8' : C.dk; g.fillRect(x, y, w, 1); g.fillRect(x, y, 1, h);
  g.fillStyle = out ? C.dk : '#E8E8E8'; g.fillRect(x, y + h - 1, w, 1); g.fillRect(x + w - 1, y, 1, h);
}
export function hr(g, x, y, w) { x = Math.round(x); y = Math.round(y); g.fillStyle = C.dk; g.fillRect(x, y, w, 1); g.fillRect(x, y, 1, 2); g.fillStyle = C.lt; g.fillRect(x + 1, y + 1, w - 1, 1); g.fillRect(x + w - 1, y, 1, 2); }
export function txt(g, s, x, y, size = 24, o = {}) {
  g.font = `${o.italic ? 'italic ' : ''}${o.bold ? 'bold ' : ''}${size}px ${o.font || SERIF}`;
  g.fillStyle = o.color || C.text; g.textAlign = o.align || 'left'; g.textBaseline = 'alphabetic';
  g.fillText(s, x, y);
  const w = g.measureText(s).width;
  if (o.u) { const x0 = o.align === 'center' ? x - w / 2 : o.align === 'right' ? x - w : x; g.fillRect(Math.round(x0), Math.round(y + size * 0.12), Math.round(w), Math.max(1, Math.round(size / 18))); }
  g.textAlign = 'left';
  return w;
}
export const link = (g, s, x, y, size = 24, o = {}) => txt(g, s, x, y, size, { u: 1, color: o.visited ? C.visited : C.link, ...o });
export function radio(g, cx, cy, r, on = false, fill = '#FFFFFF') {
  g.save(); g.lineWidth = Math.max(1, r * 0.09);
  g.fillStyle = fill; g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.fill();
  const arc = (rr, a0, a1, col, lw) => { g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); g.arc(cx, cy, rr, a0, a1); g.stroke(); };
  const lw = Math.max(1, r * 0.1);
  arc(r - lw * 0.5, Math.PI * 0.75, Math.PI * 1.75, C.dk, lw); arc(r - lw * 1.5, Math.PI * 0.75, Math.PI * 1.75, C.dk2, lw);
  arc(r - lw * 0.5, -Math.PI * 0.25, Math.PI * 0.75, C.lt, lw); arc(r - lw * 1.5, -Math.PI * 0.25, Math.PI * 0.75, C.lt2, lw);
  if (on) { g.fillStyle = '#000'; g.beginPath(); g.arc(cx, cy, r * 0.34, 0, Math.PI * 2); g.fill(); }
  g.restore();
}
export function checkbox(g, x, y, s, on = true) {
  field(g, x, y, s, s);
  if (on) { g.save(); g.strokeStyle = '#000'; g.lineWidth = Math.max(2, s * 0.14); g.lineJoin = 'miter'; g.beginPath();
    g.moveTo(x + s * 0.22, y + s * 0.5); g.lineTo(x + s * 0.42, y + s * 0.72); g.lineTo(x + s * 0.8, y + s * 0.26); g.stroke(); g.restore(); }
}
export function button(g, label, x, y, w, h, pressed = false, size = 22) {
  bevel(g, x, y, w, h, !pressed);
  txt(g, label, x + w / 2 + (pressed ? 1 : 0), y + h / 2 + size * 0.36 + (pressed ? 1 : 0), size, { font: SANS, align: 'center' });
  if (pressed) dotted(g, x + 5, y + 5, w - 10, h - 10);
}
export function dotted(g, x, y, w, h) { g.fillStyle = '#000'; x = Math.round(x); y = Math.round(y);
  for (let i = 0; i < w; i += 2) { g.fillRect(x + i, y, 1, 1); g.fillRect(x + i, y + h - 1, 1, 1); }
  for (let i = 0; i < h; i += 2) { g.fillRect(x, y + i, 1, 1); g.fillRect(x + w - 1, y + i, 1, 1); } }
export function scrollbarV(g, x, y, w, h, th0, th1) {
  // track (dither), arrow buttons, thumb
  g.fillStyle = '#E0E0E0'; g.fillRect(x, y, w, h);
  g.fillStyle = '#C8C8C8'; for (let j = 0; j < h; j += 2) for (let i = (j / 2) % 2; i < w; i += 2) g.fillRect(x + i, y + j, 1, 1);
  bevel(g, x, y, w, w); bevel(g, x, y + h - w, w, w);
  const tri = (cx, cy, d) => { g.fillStyle = '#000'; g.beginPath(); g.moveTo(cx - 5, cy - 3 * d); g.lineTo(cx + 5, cy - 3 * d); g.lineTo(cx, cy + 3 * d); g.closePath(); g.fill(); };
  tri(x + w / 2, y + w / 2, -1); tri(x + w / 2, y + h - w / 2, 1);
  bevel(g, x, y + w + th0, w, th1 - th0);
}
// drawn 16-grid icons, one stroke weight (2 px at 1x), pixel style
export function icon(g, kind, x, y, s = 2) {
  const P = (cx, cy, w, h, c) => { g.fillStyle = c; g.fillRect(x + cx * s, y + cy * s, w * s, h * s); };
  if (kind === 'file') { P(2, 0, 9, 1, '#000'); P(2, 0, 1, 14, '#000'); P(2, 13, 11, 1, '#000'); P(12, 3, 1, 11, '#000'); P(3, 1, 8, 12, '#FFF'); P(10, 0, 1, 3, '#000'); P(10, 3, 3, 1, '#000'); P(4, 5, 6, 1, '#808080'); P(4, 7, 6, 1, '#808080'); P(4, 9, 5, 1, '#808080'); }
  if (kind === 'movie') { P(1, 2, 13, 10, '#000'); P(2, 3, 11, 8, '#406080'); for (let i = 0; i < 6; i++) { P(1 + i * 2 + 1, 2, 1, 1, '#FFF'); P(1 + i * 2 + 1, 11, 1, 1, '#FFF'); } P(6, 5, 1, 4, '#FFF'); P(7, 6, 1, 2, '#FFF'); }
  if (kind === 'image') { P(1, 2, 13, 11, '#000'); P(2, 3, 11, 9, '#80C0FF'); P(2, 9, 11, 3, '#408040'); P(9, 4, 2, 2, '#FFFF00'); P(4, 7, 3, 2, '#408040'); }
  if (kind === 'folder') { P(1, 3, 5, 2, '#000'); P(1, 4, 13, 9, '#000'); P(2, 5, 11, 7, '#FFE080'); P(2, 4, 3, 1, '#FFE080'); }
  if (kind === 'sound') { P(2, 5, 3, 5, '#000'); P(5, 3, 1, 9, '#000'); P(6, 2, 1, 11, '#000'); P(9, 5, 1, 5, '#000'); P(11, 3, 1, 9, '#000'); }
  if (kind === 'text') { P(2, 0, 11, 14, '#000'); P(3, 1, 9, 12, '#FFF'); for (let i = 0; i < 5; i++) P(4, 3 + i * 2, 7 - (i % 2) * 2, 1, '#000'); }
}

// ---------- layout (shared with the scene) ----------
export const L = {
  chromeH: 60, statusY: 1046, frameX: 392, mainX: 400, sbX: 1894,
  idx: { x: 424, y: 296, w: 304, rh: 31, rows: [['folder', 'cuts/', '-', 'Dec 02'], ['movie', 'hi.mov', '2.1M', 'Dec 08'], ['image', 'wave.gif', '88K', 'Dec 08'], ['movie', 'jelly.mov', '4.4M', 'Nov 30'], ['image', 'halo.gif', '12K', 'Nov 29'], ['movie', 'kelo.mov', '1.9M', 'Nov 21'], ['sound', 'brisk.wav', '310K', 'Nov 14'], ['text', 'notes.txt', '2K', 'Nov 02']] },
  img: { x: 428, y: 640, w: 296, h: 166 },
  form: { lx: 1192, fx: 1318, fw: 548 },
  submit: { x: 1196, y: 606, w: 132, h: 44 }, reset: { x: 1342, y: 606, w: 112, h: 44 },
  gb: { x: 1192, y: 712, w: 674, rh: 32 },
  counter: { x: 26, y: 520 },
  sign: { x: 24, y: 610, w: 344, h: 150 },
  mcell: { x: 744, y: 156, w: 436, h: 658 },
  marq: { x: 560, y: 996, w: 1314, h: 34 },
};
export const GB = [['41', 'Kelo', 'cool page!!', '12/08'], ['40', 'Nimo', 'nice jelly :)', '12/07'], ['39', 'Brisk', 'join my ring?', '12/05'], ['38', 'Tovel', 'hi from Plaza', '12/01']];
export const NEWROW = ['42', 'Moovi', 'hi!! sign mine too', '12/09'];

// ---------- the clip-of-the-week GIF (dithered, 16 colours, foreshadows the gel world) ----------
export function bakeGif() {
  const w = 96, h = 54, c = new OffscreenCanvas(w, h), g = c.getContext('2d'), im = g.createImageData(w, h);
  const pal = [[0, 0, 128], [0, 102, 204], [51, 153, 255], [102, 204, 255], [153, 204, 255], [204, 255, 255], [255, 255, 255], [0, 153, 153], [51, 204, 204], [255, 204, 0], [255, 153, 51], [0, 51, 102], [153, 255, 204], [204, 204, 255], [255, 102, 153], [102, 102, 153]];
  const bay = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let col = [lerp3(40, 230, y / h), lerp3(150, 245, y / h), 255];
    if (y % 4 === 0) col = col.map(v => v * 0.93 + 18);
    const dx = (x - 50) / 17, dy = (y - 27) / 17, d = dx * dx + dy * dy;
    if (d < 1) { const hl = Math.max(0, 1 - ((x - 44) ** 2 / 60 + (y - 18) ** 2 / 14)); const bot = Math.max(0, (dy + 0.2)) * 0.9;
      col = [30 + 120 * bot + 200 * hl, 170 + 80 * bot + 85 * hl, 230 + 25 * hl]; }
    const fl = 7 - Math.min(7, Math.abs(y - 46) * 2);
    if (y > 44) col = [col[0] * 0.8, col[1] * 0.9 + fl * 4, col[2] * 0.9];
    const th = (bay[y % 4][x % 4] / 16 - 0.5) * 48;
    let best = 0, bd = 1e9; for (let i = 0; i < pal.length; i++) { const p = pal[i], dd = (p[0] - col[0] - th) ** 2 + (p[1] - col[1] - th) ** 2 + (p[2] - col[2] - th) ** 2; if (dd < bd) { bd = dd; best = i; } }
    const o = (y * w + x) * 4; im.data[o] = pal[best][0]; im.data[o + 1] = pal[best][1]; im.data[o + 2] = pal[best][2]; im.data[o + 3] = 255;
  }
  g.putImageData(im, 0, 0); return c;
}
// the tiled starfield GIF (64x64, navy, pixel stars)
export function bakeStars() {
  const c = new OffscreenCanvas(64, 64), g = c.getContext('2d'), r = rng(11);
  g.fillStyle = '#000060'; g.fillRect(0, 0, 64, 64);
  for (let i = 0; i < 64; i += 2) { g.fillStyle = 'rgba(0,0,40,0.5)'; g.fillRect(0, i, 64, 1); }
  for (let i = 0; i < 16; i++) { const x = (r() * 32 | 0) * 2, y = (r() * 32 | 0) * 2, b = r(); g.fillStyle = b > 0.7 ? '#FFFFFF' : b > 0.35 ? '#8080FF' : '#4040A0'; g.fillRect(x, y, 2, 2); }
  g.fillStyle = '#FFFFFF'; g.fillRect(40, 20, 2, 2); g.fillStyle = '#C0C0FF'; g.fillRect(38, 20, 2, 2); g.fillRect(42, 20, 2, 2); g.fillRect(40, 18, 2, 2); g.fillRect(40, 22, 2, 2);
  return c;
}
const lerp3 = (a, b, k) => a + (b - a) * clamp(k);

// ---------- the static page (everything that never changes) ----------
export function bakePage() {
  const c = new OffscreenCanvas(W, H), g = c.getContext('2d');
  // main frame
  g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, W, H);
  // ---- chrome (toolbar) ----
  g.fillStyle = C.grey; g.fillRect(0, 0, W, L.chromeH);
  g.fillStyle = C.lt; g.fillRect(0, 0, W, 1); g.fillStyle = C.dk; g.fillRect(0, L.chromeH - 2, W, 1); g.fillStyle = C.lt; g.fillRect(0, L.chromeH - 1, W, 1);
  // grip
  for (let i = 0; i < 2; i++) { g.fillStyle = C.lt; g.fillRect(6 + i * 4, 6, 1, 46); g.fillStyle = C.dk; g.fillRect(7 + i * 4, 6, 1, 46); }
  const tools = ['Back', 'Fwd', 'Reload', 'Home', 'Find', 'Print'];
  tools.forEach((s, i) => {
    const x = 18 + i * 70;
    toolIcon(g, i, x + 35, 22, i === 1);
    txt(g, s, x + 35, 50, 14, { font: SANS, align: 'center', color: i === 1 ? C.dk : '#000' });
    if (i === 1) txt(g, s, x + 36, 51, 14, { font: SANS, align: 'center', color: C.lt });
  });
  g.fillStyle = C.dk; g.fillRect(452, 8, 1, 44); g.fillStyle = C.lt; g.fillRect(453, 8, 1, 44);
  txt(g, 'Location:', 466, 37, 17, { font: SANS });
  field(g, 546, 14, 1210, 32);
  icon(g, 'file', 554, 20, 1.4);
  txt(g, 'http://moovi.home/~moovi/index.html', 580, 37, 18, { font: SANS });
  bevel(g, 1762, 14, 26, 32); g.fillStyle = '#000'; g.beginPath(); g.moveTo(1769, 27); g.lineTo(1781, 27); g.lineTo(1775, 34); g.fill();
  // ---- left nav frame ----
  g.fillStyle = C.grey; g.fillRect(0, L.chromeH, L.frameX, L.statusY - L.chromeH);
  // frame border (bevel)
  g.fillStyle = C.lt; g.fillRect(L.frameX, L.chromeH, 1, L.statusY - L.chromeH); g.fillStyle = C.lt2; g.fillRect(L.frameX + 1, L.chromeH, 1, L.statusY - L.chromeH);
  g.fillStyle = C.grey; g.fillRect(L.frameX + 2, L.chromeH, 3, L.statusY - L.chromeH);
  g.fillStyle = C.dk; g.fillRect(L.frameX + 5, L.chromeH, 1, L.statusY - L.chromeH); g.fillStyle = C.dk2; g.fillRect(L.frameX + 6, L.chromeH, 1, L.statusY - L.chromeH);
  g.fillStyle = '#000'; g.fillRect(L.frameX + 7, L.chromeH, 1, L.statusY - L.chromeH);
  txt(g, 'moovi.home', 26, 112, 34, { bold: 1 });
  txt(g, 'est. Nov 1998 · v1.4', 26, 140, 19, { italic: 1 });
  hr(g, 24, 158, 344);
  const nav = [['Home', 0], ['Clips (41)', 1], ['Cuts', 0], ['Guestbook', 1], ['Webring', 0], ['Links', 0], ['Mail me', 0]];
  nav.forEach(([s, v], i) => {
    const y = 198 + i * 36; g.fillStyle = '#000'; g.beginPath(); g.arc(36, y - 8, 4, 0, Math.PI * 2); g.fill();
    if (i === 0) txt(g, s, 50, y, 24, { bold: 1 }); else link(g, s, 50, y, 24, { visited: v });
  });
  hr(g, 24, 458, 344);
  txt(g, 'You are visitor no.', 26, 498, 21);
  hr(g, 24, 588, 344);
  // under construction sign frame (stripes animate per frame)
  const S = L.sign;
  g.fillStyle = '#000'; g.fillRect(S.x, S.y, S.w, S.h); g.fillStyle = '#FFCC00'; g.fillRect(S.x + 3, S.y + 30, S.w - 6, S.h - 60);
  txt(g, 'UNDER', S.x + 114, S.y + 68, 28, { bold: 1 }); txt(g, 'CONSTRUCTION', S.x + 114, S.y + 98, 21, { bold: 1 });
  txt(g, 'pardon my dust', S.x + 114, S.y + 116, 14, { italic: 1 });
  cone(g, S.x + 22, S.y + 36);
  txt(g, 'Best viewed at 800x600', 26, 806, 19, { italic: 1 });
  txt(g, '256 colours · no frames? ', 26, 830, 19, { italic: 1 }); link(g, 'click', 232, 830, 19);
  txt(g, '[', 26, 868, 21); link(g, '<< prev', 36, 868, 21); txt(g, '|', 108, 868, 21); link(g, 'ring', 120, 868, 21, { visited: 1 }); txt(g, '|', 160, 868, 21); link(g, 'next >>', 172, 868, 21); txt(g, ']', 246, 868, 21);
  // ---- main frame ----
  const MX = 424;
  txt(g, "Moovi's Home Page", MX, 136, 58, { bold: 1 });
  txt(g, 'Last updated: Dec 9, 1998', 1866, 104, 19, { italic: 1, align: 'right' });
  link(g, '[edit]', 1866, 130, 19, { align: 'right' });
  txt(g, 'Hi! I am Moovi, a jelly.', MX, 180, 24); txt(g, 'This is my ', MX, 208, 24); const wl = g.measureText('This is my ').width; link(g, 'page', MX + wl, 208, 24, { visited: 1 }); txt(g, '. Sign my', MX + wl + g.measureText('page').width, 208, 24);
  link(g, 'guestbook', MX, 236, 24); txt(g, '!', MX + g.measureText('guestbook').width, 236, 24);
  hr(g, MX, 252, 304); hr(g, 1190, 252, 676);
  // index table
  txt(g, 'Index of /clips', MX, 284, 26, { bold: 1 });
  const I = L.idx, cols = [I.x, I.x + 152, I.x + 222, I.x + I.w], n = I.rows.length + 1;
  edge(g, I.x, I.y, I.w, n * I.rh + 4, true);
  for (let r = 0; r < n; r++) for (let k = 0; k < 3; k++) {
    const x = cols[k] + 2, y = I.y + 2 + r * I.rh, w = cols[k + 1] - cols[k] - 2, h = I.rh - 2;
    edge(g, x, y, w, h, false);
    if (r === 0) txt(g, ['Name', 'Size', 'Date'][k], x + 6, y + 21, 19, { bold: 1 });
    else { const row = I.rows[r - 1];
      if (k === 0) { icon(g, row[0], x + 4, y + 6, 1.25); link(g, row[1], x + 28, y + 21, 19, { visited: r === 2 || r === 5 }); }
      else txt(g, row[k + 1], x + 6, y + 21, 18); }
  }
  txt(g, 'Clip of the week:', MX, 626, 24, { bold: 1 });
  // image frame (border=2)
  edge(g, L.img.x - 3, L.img.y - 3, L.img.w + 6, L.img.h + 6, false); edge(g, L.img.x - 2, L.img.y - 2, L.img.w + 4, L.img.h + 4, false);
  link(g, '[Back to top]', MX, 902, 20);
  // Moovi's cell: <td background="stars.gif"> with a border=2 inset frame
  const MC = L.mcell; edge(g, MC.x - 2, MC.y - 2, MC.w + 4, MC.h + 4, false); edge(g, MC.x - 1, MC.y - 1, MC.w + 2, MC.h + 2, false);
  const tile = bakeStars(); g.fillStyle = g.createPattern(tile, 'repeat'); g.save(); g.translate(MC.x, MC.y); g.fillRect(0, 0, MC.w, MC.h); g.restore();
  // right column: the form
  const F = L.form;
  txt(g, 'Sign my Guestbook', F.lx, 284, 26, { bold: 1 });
  txt(g, 'Name:', F.lx, 322, 22); field(g, F.fx, 300, 300, 32); txt(g, 'Moovi', F.fx + 8, 323, 21);
  txt(g, 'E-mail:', F.lx, 364, 22); field(g, F.fx, 342, 300, 32); txt(g, 'moovi@home', F.fx + 8, 365, 21);
  txt(g, 'Mood:', F.lx, 406, 22);
  txt(g, 'Comment:', F.lx, 448, 22); field(g, F.fx, 428, F.fw, 104); scrollbarV(g, F.fx + F.fw - 22, 430, 20, 100, 4, 30);
  checkbox(g, F.lx + 4, 546, 20, true); txt(g, 'add me to the webring', F.lx + 34, 564, 21);
  radio(g, F.lx + 256 + 10 + 60, 556, 10, false); txt(g, 'public', F.lx + 340, 564, 21);
  radio(g, F.lx + 420 + 10, 556, 10, true); txt(g, 'friends', F.lx + 444, 564, 21);
  button(g, 'Reset', L.reset.x, L.reset.y, L.reset.w, L.reset.h);
  hr(g, 1190, 692, 676);
  // stamp
  txt(g, 'Made with a text editor. No plug-ins needed.', 1866, 962, 17, { italic: 1, align: 'right', color: '#404040' });
  // main scrollbar
  scrollbarV(g, L.sbX, L.chromeH, 26, L.statusY - L.chromeH, 0, 240);
  // ---- status bar ----
  g.fillStyle = C.grey; g.fillRect(0, L.statusY, W, H - L.statusY); g.fillStyle = C.lt; g.fillRect(0, L.statusY, W, 1);
  bevel(g, 4, L.statusY + 5, 528, 26, false, C.grey);
  bevel(g, 540, L.statusY + 5, 940, 26, false, C.grey); bevel(g, 1488, L.statusY + 5, 220, 26, false, C.grey);
  bevel(g, 1716, L.statusY + 5, 60, 26, false, C.grey); bevel(g, 1784, L.statusY + 5, 130, 26, false, C.grey);
  txt(g, 'Internet zone', 1796, L.statusY + 24, 15, { font: SANS });
  // a small padlock-free "globe" glyph (drawn)
  g.strokeStyle = '#000'; g.lineWidth = 1.5; g.beginPath(); g.arc(1746, L.statusY + 18, 8, 0, Math.PI * 2); g.ellipse(1746, L.statusY + 18, 3.5, 8, 0, 0, Math.PI * 2); g.moveTo(1738, L.statusY + 18); g.lineTo(1754, L.statusY + 18); g.stroke();
  return c;
}
function cone(g, x, y) { // pixel traffic cone, 4 px pixels
  const p = 4, rows = ['....oo....', '....oo....', '...oooo...', '...wwww...', '..oooooo..', '..oooooo..', '.wwwwwwww.', '.oooooooo.', 'kkkkkkkkkk'];
  rows.forEach((r, j) => [...r].forEach((ch, i) => { if (ch === '.') return; g.fillStyle = ch === 'o' ? '#FF6600' : ch === 'w' ? '#FFFFFF' : '#000'; g.fillRect(x + i * p, y + 8 + j * p * 1.6, p, p * 1.6); }));
}
function toolIcon(g, i, cx, cy, dis) {
  g.save(); g.strokeStyle = dis ? C.dk : '#000'; g.fillStyle = dis ? C.dk : '#000'; g.lineWidth = 2.5; g.lineJoin = 'round'; g.lineCap = 'round';
  g.beginPath();
  if (i === 0 || i === 1) { const d = i === 0 ? -1 : 1; g.moveTo(cx - 9 * d, cy); g.lineTo(cx + 9 * d, cy); g.stroke(); g.beginPath(); g.moveTo(cx + 9 * d, cy); g.lineTo(cx + 2 * d, cy - 7); g.lineTo(cx + 2 * d, cy + 7); g.closePath(); g.fill(); }
  if (i === 2) { g.arc(cx, cy, 8, -0.4, Math.PI * 1.5); g.stroke(); g.beginPath(); g.moveTo(cx + 2, cy - 12); g.lineTo(cx + 7, cy - 8); g.lineTo(cx + 1, cy - 4); g.fill(); }
  if (i === 3) { g.moveTo(cx - 10, cy); g.lineTo(cx, cy - 9); g.lineTo(cx + 10, cy); g.stroke(); g.strokeRect(cx - 6, cy, 12, 9); }
  if (i === 4) { g.arc(cx - 2, cy - 2, 6, 0, Math.PI * 2); g.stroke(); g.beginPath(); g.moveTo(cx + 3, cy + 3); g.lineTo(cx + 9, cy + 9); g.stroke(); }
  if (i === 5) { g.strokeRect(cx - 9, cy - 3, 18, 9); g.strokeRect(cx - 5, cy - 10, 10, 7); g.fillRect(cx - 5, cy + 4, 10, 4); }
  g.restore();
}
export { rng };
