// 18 bevel90s: the desktop (static bakes + the live parts), all in desktop px.
import { clamp, lerp, inv, E } from '../../core.js';
import { DW, DH, C, px, bevel, dither, dotted, ants, icon, titleBar, win, menu, deskIcon, text, textW } from './ui.js';

export const R = {
  clips: [92, 44, 310, 294], doodle: [628, 36, 318, 286], setup: [592, 330, 312, 140], box: [598, 184, 196, 106], disc: [292, 432, 268, 98],
  ok: [664, 256, 72, 24], task: { menu: [3, 3, 70, 23], btns: [[80, 'Clips', 'folder'], [212, 'Doodle', 'paint'], [344, 'Moovi Setup', 'setup'], [476, 'Disc Spin', 'disk']], tray: [836, 3, 121, 23] },
};
// ---------------- tool glyphs (drawn on the 16 grid) ----------------
function glyph(g, x, y, k) {
  const d = (xx, yy, w = 1, h = 1, c = C.dark) => px(g, x + xx, y + yy, c, w, h);
  switch (k) {
    case 'up': d(2, 6, 10, 7, '#FFFF00'); d(2, 5, 4, 1, '#FFFF00'); d(2, 13, 11, 1); d(13, 6, 1, 8); d(6, 1, 1, 7); d(4, 3, 5, 1); d(5, 2, 3, 1); break;
    case 'cut': d(4, 1, 1, 7); d(10, 1, 1, 7); d(5, 7, 1, 2); d(9, 7, 1, 2); d(6, 8, 3, 1); d(3, 10, 3, 3, '#000080'); d(9, 10, 3, 3, '#000080'); d(4, 11, 1, 1, C.white); d(10, 11, 1, 1, C.white); break;
    case 'copy': for (const o of [0, 4]) { d(1 + o, 1 + o, 8, 9, C.white); d(1 + o, 1 + o, 8, 1); d(1 + o, 1 + o, 1, 9); d(8 + o, 1 + o, 1, 9); d(1 + o, 9 + o, 8, 1); d(3 + o, 4 + o, 4, 1); d(3 + o, 6 + o, 4, 1); } break;
    case 'paste': d(2, 3, 10, 11, '#808000'); d(5, 1, 4, 3); d(4, 5, 8, 9, C.white); d(4, 5, 8, 1); d(6, 8, 5, 1); d(6, 10, 5, 1); break;
    case 'del': for (let i = 0; i < 9; i++) { d(3 + i, 3 + i, 2, 1, '#FF0000'); d(11 - i, 3 + i, 2, 1, '#FF0000'); } break;
    case 'views': for (const [a, b] of [[2, 2], [8, 2], [2, 8], [8, 8]]) { d(a, b, 5, 5, C.white); d(a, b, 5, 1); d(a, b, 1, 5); d(a + 4, b, 1, 5); d(a, b + 4, 5, 1); d(a + 1, b + 1, 3, 3, '#000080'); } break;
    case 'selr': for (let i = 0; i < 12; i += 2) { d(2 + i, 2); d(2 + i, 12); d(2, 2 + i); d(13, 2 + i); } break;
    case 'self': for (let i = 0; i < 12; i += 2) { d(3 + i * 0.8 | 0, 2 + (i % 4 === 0 ? 1 : 0)); d(2, 3 + i); d(4 + i * 0.8 | 0, 13 - (i % 4 === 0 ? 1 : 0)); } break;
    case 'erase': d(3, 6, 9, 5, '#FFFF00'); d(3, 6, 9, 1); d(3, 10, 9, 1); d(3, 6, 1, 5); d(11, 6, 1, 5); d(9, 6, 1, 5); break;
    case 'fill': d(4, 3, 7, 7, C.face); d(4, 3, 1, 7); d(10, 3, 1, 7); d(4, 9, 7, 1); d(3, 2, 9, 1); d(11, 4, 2, 6, '#0000FF'); d(12, 10, 1, 2, '#0000FF'); break;
    case 'pick': for (let i = 0; i < 8; i++) d(3 + i, 12 - i); d(9, 3, 4, 4); break;
    case 'zoom': d(4, 2, 5, 1); d(4, 8, 5, 1); d(3, 3, 1, 5); d(9, 3, 1, 5); d(5, 4, 2, 2, '#00FFFF'); for (let i = 0; i < 4; i++) d(9 + i, 8 + i, 2, 2); break;
    case 'pencil': for (let i = 0; i < 8; i++) { d(4 + i, 11 - i, 2, 1, '#FFFF00'); d(5 + i, 12 - i); } d(2, 12, 2, 2); break;
    case 'brush': d(8, 2, 3, 6, '#800000'); d(7, 8, 5, 2, C.shadow); d(7, 10, 5, 4, C.dark); break;
    case 'air': d(5, 6, 5, 8, C.shadow); d(6, 3, 3, 3); for (const [a, b] of [[11, 2], [13, 4], [12, 1], [14, 2]]) d(a, b); break;
    case 'txt': d(4, 2, 8, 2); d(7, 2, 2, 11); d(5, 12, 6, 1); break;
    case 'line': for (let i = 0; i < 11; i++) d(2 + i, 12 - i); break;
    case 'curve': for (let i = 0; i < 12; i++) d(2 + i, 8 + Math.round(4 * Math.sin(i * 0.55))); break;
    case 'rect': d(2, 3, 12, 1); d(2, 12, 12, 1); d(2, 3, 1, 10); d(13, 3, 1, 10); break;
    case 'poly': d(2, 6, 1, 7); d(2, 12, 12, 1); d(13, 8, 1, 5); for (let i = 0; i < 6; i++) { d(2 + i, 6 - (i >> 1)); d(8 + i, 3 + (i * 5 >> 3)); } break;
    case 'ellipse': for (let a = 0; a < 40; a++) d(8 + Math.round(6 * Math.cos(a / 40 * 6.283)), 8 + Math.round(4 * Math.sin(a / 40 * 6.283))); break;
    case 'rrect': d(4, 3, 8, 1); d(4, 12, 8, 1); d(2, 5, 1, 6); d(13, 5, 1, 6); d(3, 4); d(12, 4); d(3, 11); d(12, 11); break;
  }
}
// ---------------- static bakes ----------------
function cvs(w, h) { const c = new OffscreenCanvas(w, h), g = c.getContext('2d'); return [c, g]; }
export function bakeDesk() {
  const [c, g] = cvs(DW, DH);
  px(g, 0, 0, DW, DH); px(g, 0, 0, C.teal, DW, DH);
  const ic = [['pc', 'My Jelly'], ['bin', 'Bin'], ['folder', 'Clips'], ['globe', 'Nimo Net'], ['mail', 'Inbox'], ['disk', 'Disk A']];
  ic.forEach(([k, l], i) => deskIcon(g, 26, 44 + i * 64, k, l));
  deskIcon(g, 900, 400, 'doc', 'notes.txt'); deskIcon(g, 900, 470, 'folder', 'Kelo');
  return c;
}
export function bakeClips() {
  const [x0, y0, w, h] = R.clips, [c, g] = cvs(w, h);
  win(g, 0, 0, w, h, 'Clips', false, 'folder');
  menu(g, 3, 22, ['File', 'Edit', 'View', 'Go', 'Help']);
  bevel(g, 3, 39, w - 6, 2, 'groove', null);
  // toolbar: address combo + flat tool buttons
  bevel(g, 6, 44, 138, 22, 'field', C.white); g.drawImage(icon('folder'), 9, 47); text(g, 'Clips', 29, 51, C.text);
  bevel(g, 126, 46, 16, 18, 'button'); px(g, 130, 53, C.dark, 7, 1); px(g, 131, 54, C.dark, 5, 1); px(g, 132, 55, C.dark, 3, 1); px(g, 133, 56, C.dark, 1, 1);
  px(g, 150, 44, C.shadow, 1, 22); px(g, 151, 44, C.white, 1, 22);
  ['up', 'cut', 'copy', 'paste', 'del', 'views'].forEach((k, i) => { const bx = 156 + i * 24; if (i === 5) bevel(g, bx - 2, 45, 22, 21, 'raised', null); glyph(g, bx + 1, 48, k); });
  bevel(g, 3, 69, w - 6, 2, 'groove', null);
  // tree pane
  bevel(g, 6, 74, 110, 192, 'field', C.white);
  const tree = [[0, 'pc', 'My Jelly', 0], [1, 'disk', 'Disk A', 0], [1, 'folder', 'Disk C', 1], [2, 'folder', 'Clips', 2], [3, 'folder', 'Cuts', 0], [3, 'folder', 'Halo', 0], [3, 'folder', 'Kelo', 0], [2, 'folder', 'Nimo', 0], [2, 'folder', 'Plaza', 0], [1, 'globe', 'Nimo Net', 0], [1, 'bin', 'Bin', 0]];
  tree.forEach(([lv, k, l, st], i) => {
    const tx = 12 + lv * 14, ty = 80 + i * 17;
    for (let yy = ty - 9; yy < ty + 8; yy += 2) if (lv > 0) px(g, tx - 7, yy, C.shadow);
    for (let xx = tx - 6; xx < tx; xx += 2) if (lv > 0) px(g, xx, ty + 7, C.shadow);
    if (st === 1) { bevel(g, tx - 11, ty + 3, 9, 9, 'raised', C.white); px(g, tx - 11, ty + 3, C.shadow, 9, 1); px(g, tx - 11, ty + 3, C.shadow, 1, 9); px(g, tx - 11, ty + 11, C.shadow, 9, 1); px(g, tx - 3, ty + 3, C.shadow, 1, 9); px(g, tx - 9, ty + 7, C.dark, 5, 1); }
    g.drawImage(icon(k), tx, ty);
    if (st === 2) { px(g, tx + 18, ty + 2, C.sel, textW(l) + 4, 13); text(g, l, tx + 20, ty + 5, C.white); dotted(g, tx + 18, ty + 2, textW(l) + 4, 13, C.tip); }
    else text(g, l, tx + 20, ty + 5, C.text);
  });
  // list pane with column headers
  const lx = 120;
  bevel(g, lx, 74, w - lx - 6, 192, 'field', C.white);
  const cols = [['Name', 86], ['Size', 46], ['Type', 60]]; let cx = lx + 2;
  for (const [n, cw] of cols) { bevel(g, cx, 76, cw, 17, 'button'); text(g, n, cx + 5, 81, C.text); cx += cw; }
  const files = [['folder', 'Cuts', '', 'Folder'], ['doc', 'brisk.txt', '2KB', 'Text'], ['doc', 'halo.bmp', '12KB', 'Image'], ['doc', 'kelo.avi', '2.1MB', 'Clip'], ['doc', 'nimo.doc', '18KB', 'Doc'], ['doc', 'plaza.bmp', '44KB', 'Image'], ['disk', 'spokes.dat', '1KB', 'Data'], ['doc', 'wave.wav', '310KB', 'Sound'], ['doc', 'tovel.txt', '3KB', 'Text']];
  files.forEach(([k, n, s, ty], i) => {
    const ry = 96 + i * 18; g.drawImage(icon(k), lx + 4, ry);
    if (i === 2) { px(g, lx + 22, ry + 1, C.sel, textW(n) + 4, 13); text(g, n, lx + 24, ry + 4, C.white); dotted(g, lx + 22, ry + 1, textW(n) + 4, 13, C.tip); }
    else text(g, n, lx + 24, ry + 4, C.text);
    text(g, s, lx + 92 + 40 - textW(s), ry + 4, C.text); text(g, ty, lx + 138, ry + 4, C.text);
  });
  // status bar
  bevel(g, 4, h - 24, 140, 19, 'sunken', C.face); text(g, '9 object(s)', 9, h - 18, C.text);
  bevel(g, 147, h - 24, w - 151, 19, 'sunken', C.face); text(g, '4.1MB', 152, h - 18, C.text);
  for (let i = 0; i < 3; i++) for (let j = 0; j <= i; j++) { px(g, w - 6 - j * 4, h - 6 - (i - j) * 4 - 2, C.white, 1, 1); px(g, w - 5 - j * 4, h - 5 - (i - j) * 4 - 2, C.shadow, 2, 2); }
  return c;
}
const PAL16 = ['#000000', '#808080', '#800000', '#808000', '#008000', '#008080', '#000080', '#800080', '#808040', '#004040', '#0080FF', '#004080', '#8000FF', '#804000',
  '#FFFFFF', '#C0C0C0', '#FF0000', '#FFFF00', '#00FF00', '#00FFFF', '#0000FF', '#FF00FF', '#FFFF80', '#00FF80', '#80FFFF', '#8080FF', '#FF0080', '#FF8040'];
export function bakeDoodle() {
  const [x0, y0, w, h] = R.doodle, [c, g] = cvs(w, h);
  win(g, 0, 0, w, h, 'Doodle - sun.bmp', false, 'paint');
  menu(g, 3, 22, ['File', 'Edit', 'View', 'Image', 'Colors', 'Help']);
  // tool palette
  const tools = ['self', 'selr', 'erase', 'fill', 'pick', 'zoom', 'pencil', 'brush', 'air', 'txt', 'line', 'curve', 'rect', 'poly', 'ellipse', 'rrect'];
  tools.forEach((k, i) => { const bx = 6 + (i % 2) * 22, by = 42 + (i >> 1) * 22; bevel(g, bx, by, 22, 22, k === 'pencil' ? 'pressed' : 'button', k === 'pencil' ? null : C.face); if (k === 'pencil') dither(g, bx + 2, by + 2, 18, 18, C.face, C.white); glyph(g, bx + 3 + (k === 'pencil' ? 1 : 0), by + 3 + (k === 'pencil' ? 1 : 0), k); });
  bevel(g, 6, 222, 44, 30, 'sunken', C.face); for (let i = 0; i < 3; i++) px(g, 12 + i * 12, 228, C.dark, 1 + i * 2, 1 + i * 2);
  // canvas area
  bevel(g, 54, 42, w - 60, 196, 'field', C.shadow);
  const cx0 = 58, cy0 = 46, cw = 230, ch = 150;
  px(g, cx0, cy0, C.white, cw, ch);
  // the doodle: sky dither, sun, hills, a house, a path, clouds, "hi!"
  dither(g, cx0, cy0, cw, 70, '#FFFFFF', '#80FFFF');
  for (let y = 0; y < 40; y++) for (let x = 0; x < 40; x++) { const d = Math.hypot(x - 20, y - 20); if (d < 13) px(g, cx0 + 24 + x, cy0 + 6 + y, d < 11 ? '#FFFF00' : '#FF8040'); }
  for (let a = 0; a < 12; a++) { const an = a * Math.PI / 6; for (let r = 16; r < 22; r++) px(g, cx0 + 44 + Math.round(Math.cos(an) * r), cy0 + 26 + Math.round(Math.sin(an) * r), '#FFFF00'); }
  for (let x = 0; x < cw; x++) { const hy = 92 + Math.round(10 * Math.sin(x * 0.035) + 6 * Math.sin(x * 0.09 + 1)); for (let y = hy; y < ch; y++) px(g, cx0 + x, cy0 + y, y < hy + 2 ? '#00FF00' : (y + x) & 1 && y > 120 ? '#008000' : '#00C000'); }
  px(g, cx0 + 150, cy0 + 70, '#FF0000', 34, 3); for (let i = 0; i < 17; i++) px(g, cx0 + 150 + i, cy0 + 70 - i * 0.9 | 0, '#FF0000', 34 - i * 2, 1);
  px(g, cx0 + 154, cy0 + 73, '#FFFF80', 26, 22); px(g, cx0 + 162, cy0 + 82, '#804000', 8, 13); px(g, cx0 + 156, cy0 + 77, '#0080FF', 5, 5); px(g, cx0 + 173, cy0 + 77, '#0080FF', 5, 5);
  for (const [a, b] of [[110, 18], [190, 30]]) for (let y = 0; y < 12; y++) for (let x = 0; x < 30; x++) if ((x - 15) ** 2 / 225 + (y - 8) ** 2 / 25 < 1 || (x - 10) ** 2 / 36 + (y - 4) ** 2 / 16 < 1) px(g, cx0 + a + x, cy0 + b + y, '#FFFFFF');
  text(g, 'hi!', cx0 + 100, cy0 + 112, '#FF00FF', null, 1, true);
  // colour box
  bevel(g, 4, h - 52, w - 8, 28, null, null);
  bevel(g, 6, h - 50, 26, 26, 'field', C.white); px(g, 10, h - 46, '#0000FF', 12, 12); px(g, 16, h - 40, C.white, 12, 12); px(g, 10, h - 46, '#0000FF', 12, 12);
  PAL16.forEach((col, i) => { const bx = 38 + (i % 14) * 14, by = h - 50 + (i >= 14 ? 13 : 0); bevel(g, bx, by, 13, 13, 'field', col); });
  bevel(g, 4, h - 22, 200, 18, 'sunken', C.face); text(g, 'Pick a tool, draw away.', 9, h - 16, C.text);
  bevel(g, 207, h - 22, w - 211, 18, 'sunken', C.face);
  return c;
}
export function bakeSetup() {
  const [x0, y0, w, h] = R.setup, [c, g] = cvs(w, h);
  win(g, 0, 0, w, h, 'Moovi Setup', true, 'setup', 1);
  return c;
}
// ---------------- the live parts ----------------
export const FILES = ['halo.dll', 'spokes.dat', 'jelly.ini', 'eyes.bmp', 'wave.wav', 'hello.txt', 'ring.drv', 'kelo.fon', 'moovi.exe'];
export function progress(t) { const p = clamp((t - 51.6) / (53.2 - 51.6)); return clamp(0.42 + 0.58 * (p + 0.04 * Math.sin(p * 17))); }
export function drawSetup(g, t, active, done) {
  const [x0, y0, w, h] = R.setup;
  bevel(g, x0, y0, w, h, 'window'); titleBar(g, x0 + 3, y0 + 3, w - 6, 'Moovi Setup', active, 'setup', 1);
  const p = done ? 1 : progress(t);
  // copying animation: folder -> folder with a page flying in 8 steps
  g.drawImage(icon('folder', 2), x0 + 16, y0 + 28); g.drawImage(icon('folder', 2), x0 + 102, y0 + 28);
  if (!done) { const k = Math.floor(t * 8) % 8, fx = x0 + 34 + k * 9, fy = y0 + 34 - Math.round(16 * Math.sin(Math.PI * k / 7)); g.drawImage(icon('doc'), fx, fy); }
  text(g, done ? 'Setup is complete.' : 'Copying files...', x0 + 150, y0 + 32, C.text);
  text(g, done ? 'Moovi 1.0 is on your desk.' : FILES[Math.floor(t * 7) % FILES.length], x0 + 150, y0 + 46, C.text, null, 1, !done);
  if (!done) text(g, 'to Disk C / moovi', x0 + 150, y0 + 60, C.shadow);
  bevel(g, x0 + 12, y0 + 82, w - 24, 20, 'sunken', C.face);
  const n = Math.floor(p * 31.99); for (let i = 0; i < n; i++) px(g, x0 + 15 + i * 9, y0 + 85, C.navy, 7, 14);
  text(g, Math.round(p * 100) + '%', x0 + 14, y0 + 112, C.text);
  // Cancel (embossed when disabled)
  const bx = x0 + w - 92, by = y0 + h - 32;
  bevel(g, bx, by, 80, 24, 'button');
  if (done) { text(g, 'Cancel', bx + 22, by + 9, C.white); text(g, 'Cancel', bx + 21, by + 8, C.shadow); }
  else text(g, 'Cancel', bx + 21, by + 8, C.text);
}
export function infoIcon(g, x, y) {
  for (let j = 0; j < 32; j++) for (let i = 0; i < 32; i++) {
    const d = Math.hypot(i - 15.5, j - 15.5), sd = Math.hypot(i - 17.5, j - 17.5);
    if (d < 14.5) px(g, x + i, y + j, d > 13.4 ? C.dark : (i + j < 22 && d > 9 ? '#4080FF' : '#0000FF'));
    else if (sd < 14.5 && (i + j) & 1) px(g, x + i, y + j, C.dark);
  }
  px(g, x + 14, y + 7, C.white, 4, 4); px(g, x + 14, y + 13, C.white, 4, 11); px(g, x + 12, y + 13, C.white, 2, 2); px(g, x + 12, y + 23, C.white, 8, 2);
}
export function drawBox(g, t, pressed) {
  const [x0, y0, w, h] = R.box;
  bevel(g, x0, y0, w, h, 'window'); titleBar(g, x0 + 3, y0 + 3, w - 6, 'Moovi Setup', true, null, 1);
  infoIcon(g, x0 + 12, y0 + 32);
  text(g, 'Moovi 1.0 is ready.', x0 + 54, y0 + 34, C.text);
  text(g, 'Say hi to your desk!', x0 + 54, y0 + 48, C.text);
  const [bx, by, bw, bh] = R.ok;
  if (pressed) { px(g, bx, by, C.dark, bw, bh); bevel(g, bx + 1, by + 1, bw - 2, bh - 2, 'pressed'); text(g, 'OK', bx + 31, by + 9, C.text); dotted(g, bx + 5, by + 5, bw - 9, bh - 9, C.dark, 1); }
  else { bevel(g, bx, by, bw, bh, 'default'); text(g, 'OK', bx + 30, by + 8, C.text); dotted(g, bx + 4, by + 4, bw - 8, bh - 8, C.dark); }
}
export function drawDisc(g, t) {
  const [x0, y0, w, h] = R.disc;
  bevel(g, x0, y0, w, h, 'window'); titleBar(g, x0 + 3, y0 + 3, w - 6, 'Disc Spin', false, 'disk', 3);
  bevel(g, x0 + 8, y0 + 26, 132, 34, 'field', '#000000');
  const s = Math.floor(t - 10), mm = Math.floor(s / 60) % 60, ss = s % 60;
  const lcd = '[03] ' + String(mm % 10).padStart(2, '0') + ':' + String(ss).padStart(2, '0');
  text(g, lcd, x0 + 16, y0 + 36, '#00FF00', '#004000', 1, true);
  // level meter, 12 steps
  for (let i = 0; i < 10; i++) { const lv = 4 + Math.round(5 * Math.abs(Math.sin(Math.floor(t * 10) * 0.7 + i))); px(g, x0 + 150 + i * 10, y0 + 56 - lv * 3, i > 7 ? '#FF0000' : '#00FF00', 7, lv * 3); }
  px(g, x0 + 148, y0 + 57, C.shadow, 100, 1);
  const gl = [(u, v) => { for (let i = 0; i < 5; i++) px(g, u + i, v + i, C.dark, 1, 10 - 2 * i); }, (u, v) => { px(g, u, v, C.dark, 3, 9); px(g, u + 5, v, C.dark, 3, 9); }, (u, v) => px(g, u, v, C.dark, 8, 8),
    (u, v) => { px(g, u, v, C.dark, 2, 8); for (let i = 0; i < 4; i++) px(g, u + 6 - i, v + i, C.dark, 1, 8 - 2 * i); }, (u, v) => { for (let i = 0; i < 4; i++) px(g, u + i, v + i, C.dark, 1, 8 - 2 * i); px(g, u + 6, v, C.dark, 2, 8); }, (u, v) => { for (let i = 0; i < 4; i++) px(g, u + 3 - i, v + i, C.dark, 2 * i + 2, 1); px(g, u, v + 6, C.dark, 8, 2); }];
  gl.forEach((f, i) => { const bx = x0 + 8 + i * 28, by = y0 + 66, on = i === 0; bevel(g, bx, by, 26, 22, on ? 'pressed' : 'button'); f(bx + 9 + (on ? 1 : 0), by + 6 + (on ? 1 : 0)); });
  bevel(g, x0 + 180, y0 + 75, 76, 4, 'sunken', C.face); bevel(g, x0 + 222, y0 + 68, 10, 18, 'button');
}
export function drawTaskbar(g, t, act) {
  px(g, 0, 0, C.face, DW, 30); px(g, 0, 28, C.white, DW, 1); px(g, 0, 29, C.light, DW, 1);
  const [mx, my, mw, mh] = R.task.menu; bevel(g, mx, my, mw, mh, 'button'); g.drawImage(icon('wheel'), mx + 4, my + 3); text(g, 'Moovi', mx + 24, my + 8, C.text, null, 1, true);
  px(g, 77, 3, C.shadow, 1, 23); px(g, 78, 3, C.white, 1, 23);
  for (const [bx, l, k] of R.task.btns) {
    const on = l === act;
    if (on) { bevel(g, bx, 3, 128, 23, 'pressed', null); dither(g, bx + 2, 5, 124, 19, C.face, C.white); } else bevel(g, bx, 3, 128, 23, 'button');
    g.drawImage(icon(k), bx + 4 + (on ? 1 : 0), 6 + (on ? 1 : 0)); text(g, l, bx + 24 + (on ? 1 : 0), 11 + (on ? 1 : 0), C.text, null, 1, on);
  }
  const [tx, ty, tw, th] = R.task.tray; bevel(g, tx, ty, tw, th, 'sunken', C.face);
  g.drawImage(icon('speaker'), tx + 4, ty + 4); g.drawImage(icon('globe'), tx + 22, ty + 4);
  const clk = t < 54.0 ? '4:01 PM' : '4:02 PM'; text(g, clk, tx + tw - 8 - textW(clk), ty + 8, C.text);
}
export function zoomRect(g, a, b, k) {
  // the period's outline "zoom" animation: four trailing rectangles between rect a and rect b
  for (let i = 0; i < 4; i++) {
    const kk = clamp(k - i * 0.12); if (kk <= 0 || kk >= 1) continue;
    const e = E.inOut(kk), r = a.map((v, j) => Math.round(lerp(v, b[j], e)));
    dotted(g, r[0], r[1], r[2], r[3], C.dark, 0); dotted(g, r[0] + 1, r[1] + 1, r[2] - 2, r[3] - 2, C.white, 1);
  }
}
export function cursor(g, t, x, y, busy) { g.drawImage(icon(busy ? (Math.floor(t * 3) & 1 ? 'glass1' : 'glass0') : 'arrow'), x, y); }
export function tooltip(g, x, y, s) { const w = textW(s) + 10; px(g, x, y, C.dark, w, 16); px(g, x + 1, y + 1, C.tip, w - 2, 14); text(g, s, x + 5, y + 5, C.text); }
export { ants };
