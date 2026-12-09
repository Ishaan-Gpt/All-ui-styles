// 18 bevel90s: the desktop toolkit at desktop resolution (960 x 540, 1 desktop px = 2 screen px). Two-step bevels,
// window chrome, 16-colour icons on one 16 grid, the bitmap system font (shared with 17 pixelui), the static bakes.
import { text, textW } from '../pixelui/font.js';
export { text, textW };
export const DW = 960, DH = 540;
export const C = { teal: '#008080', teal2: '#007070', face: '#C0C0C0', light: '#DFDFDF', white: '#FFFFFF', shadow: '#808080', dark: '#000000',
  navy: '#000080', blue: '#1084D0', inA: '#808080', inB: '#B5B5B5', tip: '#FFFFE1', sel: '#000080', text: '#000000', grey: '#808080' };
export const px = (g, x, y, c, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
// kind: 'window' | 'button' | 'raised' (thin) | 'sunken' | 'field' | 'pressed' | 'groove'
export function bevel(g, x, y, w, h, kind = 'button', face = C.face) {
  if (face) px(g, x, y, face, w, h);
  const L = (c1, c2, c3, c4, i) => { // top-left outer c1, bottom-right outer c2 (ring i)
    px(g, x + i, y + i, c1, w - 2 * i - 1, 1); px(g, x + i, y + i, c1, 1, h - 2 * i - 1);
    px(g, x + i, y + h - 1 - i, c2, w - 2 * i, 1); px(g, x + w - 1 - i, y + i, c2, 1, h - 2 * i);
  };
  if (kind === 'window') { L(C.light, C.dark, 0, 0, 0); L(C.white, C.shadow, 0, 0, 1); }
  else if (kind === 'button') { L(C.white, C.dark, 0, 0, 0); L(C.light, C.shadow, 0, 0, 1); }
  else if (kind === 'raised') { L(C.white, C.shadow, 0, 0, 0); }
  else if (kind === 'sunken') { L(C.shadow, C.white, 0, 0, 0); }
  else if (kind === 'field') { L(C.shadow, C.white, 0, 0, 0); L(C.dark, C.light, 0, 0, 1); }
  else if (kind === 'pressed') { L(C.dark, C.white, 0, 0, 0); L(C.shadow, C.light, 0, 0, 1); }
  else if (kind === 'default') { px(g, x, y, C.dark, w, 1); px(g, x, y + h - 1, C.dark, w, 1); px(g, x, y, C.dark, 1, h); px(g, x + w - 1, y, C.dark, 1, h); bevel(g, x + 1, y + 1, w - 2, h - 2, 'button', null); }
  else if (kind === 'groove') { px(g, x, y, C.shadow, w, 1); px(g, x, y + 1, C.white, w, 1); }
}
export function dither(g, x, y, w, h, c1, c2) { px(g, x, y, c1, w, h); g.fillStyle = c2; for (let j = 0; j < h; j++) for (let i = (j & 1); i < w; i += 2) g.fillRect(x + i, y + j, 1, 1); }
export function dotted(g, x, y, w, h, c = C.dark, ph = 0) { g.fillStyle = c; for (let i = 0; i < w; i++) if (((i + ph) & 1) === 0) { g.fillRect(x + i, y, 1, 1); g.fillRect(x + i, y + h - 1, 1, 1); } for (let j = 0; j < h; j++) if (((j + ph) & 1) === 0) { g.fillRect(x, y + j, 1, 1); g.fillRect(x + w - 1, y + j, 1, 1); } }
// marching ants (selection marquee): 4 on, 4 off, phase moves
export function ants(g, x, y, w, h, ph) {
  const seg = (i) => ((i + ph) >> 2) & 1;
  for (let i = 0; i < w; i++) { px(g, x + i, y, seg(i) ? C.white : C.dark); px(g, x + w - 1 - i, y + h - 1, seg(i) ? C.white : C.dark); }
  for (let j = 0; j < h; j++) { px(g, x + w - 1, y + j, seg(j + w) ? C.white : C.dark); px(g, x, y + h - 1 - j, seg(j + w) ? C.white : C.dark); }
}
// ---------------- 16-colour icons (one 16 grid) ----------------
const PAL = { k: '#000000', w: '#FFFFFF', l: '#C0C0C0', d: '#808080', y: '#FFFF00', Y: '#808000', b: '#0000FF', B: '#000080', c: '#00FFFF', C: '#008080',
  r: '#FF0000', R: '#800000', g: '#00FF00', G: '#008000', m: '#FF00FF', i: '#CFE6F7', I: '#6FA0D8' };
const IC = {
  folder: ['................', '..kkkkk.........', '.kwyyyyk........', 'kwyyyyyykkkkkkk.', 'kyyyyyyyyyyyyyyk', 'kywwwwwwwwwwwwYk', 'kywyyyyyyyyyyyYk', 'kywyyyyyyyyyyyYk', 'kywyyyyyyyyyyyYk', 'kywyyyyyyyyyyyYk', 'kywyyyyyyyyyyyYk', 'kywyyyyyyyyyyyYk', 'kyYYYYYYYYYYYYYk', 'kkkkkkkkkkkkkkkk', '................', '................'],
  doc: ['..kkkkkkkk......', '..kwwwwwwkk.....', '..kwwwwwwkwk....', '..kwddddwkkkk...', '..kwwwwwwwwwk...', '..kwdddddddwk...', '..kwwwwwwwwwk...', '..kwdddddddwk...', '..kwwwwwwwwwk...', '..kwddddddwwk...', '..kwwwwwwwwwk...', '..kwdddddddwk...', '..kwwwwwwwwwk...', '..kkkkkkkkkkk...', '................', '................'],
  pc: ['................', '.kkkkkkkkkkkkk..', '.klllllllllllkd.', '.klkkkkkkkkklkd.', '.klkCCCCCCCklkd.', '.klkCcCCCCCklkd.', '.klkCCCCCCCklkd.', '.klkCCCCCCCklkd.', '.klwwwwwwwwwlkd.', '.kllllllllgllkd.', '.kkkkkkkkkkkkkd.', '...kllllllllk...', '..kllllllllllk..', '.kwwwwwwwwwwwwk.', '.kddddddddddddk.', '..kkkkkkkkkkkk..'],
  bin: ['....kkkkkk......', '...kllllllk.....', '.kkkkkkkkkkkk...', '.kwwwwwwwwwwk...', '.kkkkkkkkkkkk...', '..kwldldldlk....', '..kwldldldlk....', '..kwldldldlk....', '..kwldldldlk....', '..kwldldldlk....', '..kwldldldlk....', '..kwldldldlk....', '..kwldldldlk....', '..kkkkkkkkkk....', '................', '................'],
  globe: ['.....kkkkk......', '...kkbbGbbkk....', '..kbbGGGbbbbk...', '.kbGGGGbbbGGbk..', '.kbbGGbbbGGGbk..', 'kbbbGGbbbbGGbbk.', 'kbbbbGbbbbbGbbk.', 'kbbbbbbbGGbbbbk.', 'kbbbbbbGGGGbbbk.', 'kbcbbbbGGGGbbbk.', '.kbcbbbbGGbbbk..', '.kbbcbbbGbbbbk..', '..kbbbbbbbbbk...', '...kkbbbbbkk....', '.....kkkkk......', '................'],
  mail: ['................', '................', '................', '.kkkkkkkkkkkkkk.', '.kwkwwwwwwwwkwk.', '.kwwkwwwwwwkwwk.', '.kwwwkwwwwkwwwk.', '.kwwwwkwwkwwwwk.', '.kwwwwwkkwwwwwk.', '.kwwwwwwwwwwwwk.', '.kwwwwwwwwwwwwk.', '.kddddddddddddk.', '.kkkkkkkkkkkkkk.', '................', '................', '................'],
  disk: ['.kkkkkkkkkkkkk..', '.kBBklllllkBBBk.', '.kBBklkkllkBBBk.', '.kBBklkkllkBBBk.', '.kBBklllllkBBBk.', '.kBBBkkkkkBBBBk.', '.kBBBBBBBBBBBBk.', '.kBBwwwwwwwwBBk.', '.kBBwddddddwBBk.', '.kBBwwwwwwwwBBk.', '.kBBwddddddwBBk.', '.kBBwwwwwwwwBBk.', '.kBBwwwwwwwwBBk.', '.kkkkkkkkkkkkkk.', '................', '................'],
  setup: ['................', '....kkkkkkkk....', '...kIiiiiiiIk...', '..kIiwwiiwwiIk..', '..kiiwkiiwkiik..', '..kiiwwiiwwiik..', '..kIiiiiiiiiIk..', '.kkkkkkkkkkkkkk.', '.kBBklllllkBBBk.', '.kBBklkkllkBBBk.', '.kBBBkkkkkBBBBk.', '.kBBwwwwwwwwBBk.', '.kBBwddddddwBBk.', '.kBBwwwwwwwwBBk.', '.kkkkkkkkkkkkkk.', '................'],
  paint: ['..........kk....', '.........kRRk...', '........kRRk....', '...kkkkkRRkk....', '..kwwwwkRkwwk...', '.kwrrwwkkwbbwk..', '.kwrrwwwwwbbwk..', '.kwwwwwwwwwwwk..', '.kwyywwwwwggwk..', '.kwyywwkkwggwk..', '.kwwwwkllkwwwk..', '..kwwwwkkwwwk...', '...kkkkkkkkk....', '................', '................', '................'],
  speaker: ['................', '......kk........', '.....kdk..k.....', '....kldk...k....', 'kkkkklldk.k.k...', 'kwwwkllldk.k.k..', 'kwllkllldk.k.k..', 'kwllkllldk.k.k..', 'kdddklllldk.k...', 'kkkkkllldk.k....', '....kldk...k....', '.....kdk..k.....', '......kk........', '................', '................', '................'],
  wheel: ['.......kk.......', '...kk..ki..kk...', '...kik.ki.kik...', '....kik..kik....', '.....kkkkkk.....', '....kiiiiiik....', 'kkk.kiikkiik.kkk', 'kiikkikIIkikkiik', 'kiikkikIIkikkiik', 'kkk.kiikkiik.kkk', '....kiiiiiik....', '.....kkkkkk.....', '....kik..kik....', '...kik.ki.kik...', '...kk..ki..kk...', '.......kk.......'],
  arrow: ['k...........', 'kk..........', 'kwk.........', 'kwwk........', 'kwwwk.......', 'kwwwwk......', 'kwwwwwk.....', 'kwwwwwwk....', 'kwwwwwwwk...', 'kwwwwwwwwk..', 'kwwwwwkkkkk.', 'kwwkwwk.....', 'kwk.kwwk....', 'kk..kwwk....', 'k....kwwk...', '.....kwwk...', '......kk....'],
  glass0: ['kkkkkkkkkkk', 'kwwwwwwwwwk', '.kwyyyyywk.', '.kwwyyywwk.', '..kwwywwk..', '...kwywk...', '....kwk....', '....kwk....', '...kwwwk...', '..kwwwwwk..', '.kwwwywwwk.', '.kwwyyywwk.', 'kwwyyyyywwk', 'kkkkkkkkkkk'],
  glass1: ['kkkkkkkkkkk', 'kwwwwwwwwwk', '.kwwwwwwwk.', '.kwwyyywwk.', '..kwyyywk..', '...kwywk...', '....kyk....', '....kyk....', '...kwywk...', '..kwwywwk..', '.kwwyyywwk.', '.kwyyyyywk.', 'kwyyyyyyywk', 'kkkkkkkkkkk'],
};
const ICC = {};
export function icon(name, s = 1) {
  const key = name + s; if (ICC[key]) return ICC[key];
  const rows = IC[name], c = new OffscreenCanvas(rows[0].length * s, rows.length * s), g = c.getContext('2d');
  rows.forEach((r, y) => [...r].forEach((ch, x) => { if (ch !== '.') px(g, x * s, y * s, PAL[ch], s, s); }));
  return (ICC[key] = c);
}
// ---------------- window chrome ----------------
export function titleBar(g, x, y, w, title, active, ic, btns = 3) {
  const h = 18;
  const gr = g.createLinearGradient(x, 0, x + w, 0);
  gr.addColorStop(0, active ? C.navy : C.inA); gr.addColorStop(1, active ? C.blue : C.inB);
  // stepped gradient (16 bands), the way the period hardware dithered it
  for (let i = 0; i < 16; i++) { const k = i / 15; px(g, x + Math.round(i * w / 16), y, mixHex(active ? C.navy : C.inA, active ? C.blue : C.inB, k), Math.ceil(w / 16) + 1, h); }
  if (ic) g.drawImage(icon(ic), x + 2, y + 1);
  text(g, title, x + (ic ? 21 : 5), y + 6, active ? C.white : C.face, null, 1, true);
  const bx = x + w - 2;
  const b = (ox, glyph) => { bevel(g, bx - ox, y + 2, 16, 14, 'button'); glyph(bx - ox + 4, y + 5); };
  if (btns >= 1) b(16, (u, v) => { for (let i = 0; i < 6; i++) { px(g, u + 1 + i, v + 1 + i, C.dark, 2, 1); px(g, u + 7 - i, v + 1 + i, C.dark, 2, 1); } });
  if (btns >= 3) {
    b(34, (u, v) => { px(g, u, v, C.dark, 9, 2); px(g, u, v, C.dark, 1, 8); px(g, u + 8, v, C.dark, 1, 8); px(g, u, v + 7, C.dark, 9, 1); });
    b(50, (u, v) => { px(g, u + 1, v + 6, C.dark, 6, 2); });
  }
}
function mixHex(a, b, k) { const A = [1, 3, 5].map(i => parseInt(a.slice(i, i + 2), 16)), B = [1, 3, 5].map(i => parseInt(b.slice(i, i + 2), 16)); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, '0')).join(''); }
export function win(g, x, y, w, h, title, active, ic, btns = 3) {
  bevel(g, x, y, w, h, 'window'); titleBar(g, x + 3, y + 3, w - 6, title, active, ic, btns);
}
export function menu(g, x, y, items) {
  let cx = x;
  for (const it of items) { text(g, it, cx + 6, y + 4, C.text); const u = textW(it[0]); px(g, cx + 6, y + 13, C.text, u, 1); cx += textW(it) + 14; }
}
// a 32 x 32 desktop icon with its label (selected: dithered navy over the icon, navy label, dotted focus)
export function deskIcon(g, x, y, ic, label, sel = false) {
  g.drawImage(icon(ic, 2), x, y);
  if (sel) { g.fillStyle = C.navy; for (let j = 0; j < 32; j++) for (let i = (j & 1); i < 32; i += 2) { g.fillRect(x + i, y + j, 1, 1); } }
  const w = textW(label), lx = x + 16 - Math.round(w / 2) - 2;
  if (sel) { px(g, lx, y + 36, C.navy, w + 4, 12); dotted(g, lx, y + 36, w + 4, 12, C.tip); }
  text(g, label, lx + 2, y + 38, C.white, sel ? null : null);
}
