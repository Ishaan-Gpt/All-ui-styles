// maximal/kit.js: the pattern bank, palette and drawing helpers for 23 Maximalism (and the swatch fan).
import { rng, FONT } from '../../core.js';

export const C = {
  ox: '#6E1A2A', ox2: '#842437', tomato: '#EE4B2B', tang: '#FF9A1F', lemon: '#FFD23F', emer: '#0F7A57', mint: '#9FE3C3',
  cobalt: '#2340C8', navy: '#14206E', pink: '#FF9EC4', lilac: '#B9A3F0', gold: '#E3B23C', cream: '#FFF1D6', ink: '#17111D',
  plum: '#3B1430', ice: '#F7FAFD', iceb: '#CFE6F7', deep: '#8EBEE3', paper: '#FFFBF2',
};

// ---------------------------------------------------------------- pattern tiles (baked once)
const T = {};
function tile(name, S, fn) { const c = new OffscreenCanvas(S, S), g = c.getContext('2d'); fn(g, S); T[name] = { c, S }; }
function stripes(g, S, bg, fg, n = 4, w = 0.5) {
  g.fillStyle = bg; g.fillRect(0, 0, S, S); g.fillStyle = fg; const p = S / n;
  for (let k = -n - 1; k <= n + 1; k++) { const x = k * p; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + p * w, 0); g.lineTo(x + p * w + S, S); g.lineTo(x + S, S); g.closePath(); g.fill(); }
}
function dots(g, S, bg, fg, r) { g.fillStyle = bg; g.fillRect(0, 0, S, S); g.fillStyle = fg; for (const [x, y] of [[0, 0], [S, 0], [0, S], [S, S], [S / 2, S / 2]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } }
function tiled(g, S, fn) { for (const ox of [-S, 0, S]) for (const oy of [-S, 0, S]) { g.save(); g.translate(ox, oy); fn(); g.restore(); } }
export function bakePatterns() {
  if (T.stripe) return T;
  tile('stripe', 48, (g, S) => stripes(g, S, C.cream, C.tomato, 2, 0.5));
  tile('stripeIce', 40, (g, S) => stripes(g, S, C.ice, C.deep, 2, 0.32));
  tile('pin', 24, (g, S) => { g.fillStyle = C.ice; g.fillRect(0, 0, S, S); g.fillStyle = C.cobalt; g.fillRect(S / 2 - 1, 0, 2, S); g.globalAlpha = 0.35; g.fillRect(0, 0, 1, S); });
  tile('polka', 40, (g, S) => dots(g, S, C.tang, C.cobalt, 6.5));
  tile('polkaIce', 36, (g, S) => dots(g, S, C.iceb, C.ice, 5.2));
  tile('dotsPink', 30, (g, S) => dots(g, S, C.pink, C.cream, 3.8));
  tile('cheq', 32, (g, S) => { g.fillStyle = C.cream; g.fillRect(0, 0, S, S); g.fillStyle = C.ink; g.fillRect(0, 0, S / 2, S / 2); g.fillRect(S / 2, S / 2, S / 2, S / 2); });
  tile('cheqBig', 72, (g, S) => { g.fillStyle = C.cream; g.fillRect(0, 0, S, S); g.fillStyle = C.emer; g.fillRect(0, 0, S / 2, S / 2); g.fillRect(S / 2, S / 2, S / 2, S / 2); });
  tile('zig', 48, (g, S) => { g.fillStyle = C.lemon; g.fillRect(0, 0, S, S); g.strokeStyle = C.emer; g.lineWidth = S * 0.16; g.lineJoin = 'miter';
    for (const y of [S * 0.25, S * 0.75]) { g.beginPath(); g.moveTo(-S / 4, y + S / 8); for (let i = 0; i <= 6; i++) g.lineTo(-S / 4 + i * S / 4, y + (i % 2 ? -S / 8 : S / 8)); g.stroke(); } });
  tile('gingIce', 32, (g, S) => { g.fillStyle = C.ice; g.fillRect(0, 0, S, S); g.fillStyle = 'rgba(110,160,210,0.42)'; g.fillRect(0, 0, S / 2, S); g.fillRect(0, 0, S, S / 2); });
  tile('gingLilac', 32, (g, S) => { g.fillStyle = C.cream; g.fillRect(0, 0, S, S); g.fillStyle = 'rgba(140,110,220,0.45)'; g.fillRect(0, 0, S / 2, S); g.fillRect(0, 0, S, S / 2); });
  tile('quilt', 40, (g, S) => { g.fillStyle = C.ice; g.fillRect(0, 0, S, S); g.strokeStyle = C.deep; g.lineWidth = 1.6;
    g.beginPath(); g.moveTo(0, 0); g.lineTo(S, S); g.moveTo(S, 0); g.lineTo(0, S); g.moveTo(S / 2, -S / 2); g.lineTo(S * 1.5, S / 2); g.stroke();
    g.fillStyle = C.cobalt; for (const [x, y] of [[S / 2, 0], [0, S / 2], [S, S / 2], [S / 2, S]]) { g.beginPath(); g.arc(x, y, 1.8, 0, 7); g.fill(); } });
  tile('scallop', 40, (g, S) => { g.fillStyle = C.emer; g.fillRect(0, 0, S, S); g.fillStyle = C.mint; g.strokeStyle = C.emer; g.lineWidth = 2;
    for (const [x, y] of [[0, 0], [S, 0], [S / 2, S / 2], [0, S], [S, S], [S / 2, -S / 2], [-S / 2, S / 2], [S * 1.5, S / 2], [S / 2, S * 1.5]].sort((a, b) => a[1] - b[1])) { g.beginPath(); g.arc(x, y + S / 2, S / 2, Math.PI, 0); g.closePath(); g.fill(); g.stroke(); } });
  tile('scallopIce', 36, (g, S) => { g.fillStyle = C.deep; g.fillRect(0, 0, S, S); g.fillStyle = C.ice; g.strokeStyle = C.deep; g.lineWidth = 2;
    for (const [x, y] of [[0, 0], [S, 0], [S / 2, S / 2], [0, S], [S, S], [S / 2, -S / 2], [-S / 2, S / 2], [S * 1.5, S / 2], [S / 2, S * 1.5]].sort((a, b) => a[1] - b[1])) { g.beginPath(); g.arc(x, y + S / 2, S / 2, Math.PI, 0); g.closePath(); g.fill(); g.stroke(); } });
  tile('daisy', 64, (g, S) => { g.fillStyle = C.pink; g.fillRect(0, 0, S, S);
    const fl = (x, y, r, pc, cc) => { g.fillStyle = pc; for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; g.beginPath(); g.ellipse(x + Math.cos(a) * r * 0.55, y + Math.sin(a) * r * 0.55, r * 0.42, r * 0.24, a, 0, 7); g.fill(); } g.fillStyle = cc; g.beginPath(); g.arc(x, y, r * 0.26, 0, 7); g.fill(); };
    tiled(g, S, () => { fl(S * 0.25, S * 0.25, 15, C.cream, C.tang); fl(S * 0.75, S * 0.72, 12, '#fff', C.tomato); g.fillStyle = C.emer; g.beginPath(); g.ellipse(S * 0.72, S * 0.2, 5, 2.4, -0.6, 0, 7); g.fill(); g.beginPath(); g.ellipse(S * 0.2, S * 0.75, 5, 2.4, 0.7, 0, 7); g.fill(); }); });
  tile('leo', 96, (g, S) => { g.fillStyle = C.gold; g.fillRect(0, 0, S, S); const r = rng(41);
    const spots = []; for (let i = 0; i < 9; i++) spots.push([r() * S, r() * S, 6 + r() * 6, r() * 3]);
    tiled(g, S, () => { for (const [x, y, s, a] of spots) { g.fillStyle = C.ink; g.beginPath(); for (let k = 0; k < 5; k++) { const an = a + k * 1.25; g.ellipse(x + Math.cos(an) * s * 0.9, y + Math.sin(an) * s * 0.9, s * 0.42, s * 0.28, an, 0, 7); } g.fill(); g.fillStyle = '#B9711F'; g.beginPath(); g.ellipse(x, y, s * 0.55, s * 0.45, a, 0, 7); g.fill(); } }); });
  tile('damask', 120, (g, S) => { g.fillStyle = C.ox; g.fillRect(0, 0, S, S); g.fillStyle = C.ox2;
    const motif = (x, y, s) => { g.save(); g.translate(x, y); g.scale(s, s);
      for (const sx of [-1, 1]) { g.save(); g.scale(sx, 1); g.beginPath(); g.moveTo(0, -40); g.bezierCurveTo(12, -30, 22, -20, 10, -6); g.bezierCurveTo(30, -12, 34, 10, 16, 14); g.bezierCurveTo(26, 24, 12, 36, 0, 40); g.lineTo(0, 30); g.bezierCurveTo(8, 26, 10, 18, 4, 14); g.bezierCurveTo(16, 6, 12, -4, 2, 0); g.bezierCurveTo(8, -12, 6, -24, 0, -28); g.closePath(); g.fill();
        g.beginPath(); g.ellipse(22, -26, 5, 9, 0.6, 0, 7); g.fill(); g.restore(); }
      g.beginPath(); g.arc(0, 6, 4, 0, 7); g.fill(); g.restore(); };
    tiled(g, S, () => { motif(S / 2, S / 2, 1); motif(0, 0, 0.55); });
    g.fillStyle = 'rgba(255,220,180,0.05)'; for (let i = 0; i < S; i += 4) g.fillRect(0, i, S, 1); });
  tile('halftone', 16, (g, S) => { g.fillStyle = 'rgba(0,0,0,0)'; g.clearRect(0, 0, S, S); g.fillStyle = 'rgba(23,17,29,0.22)'; g.beginPath(); g.arc(S / 2, S / 2, 2.6, 0, 7); g.fill(); g.beginPath(); g.arc(0, 0, 1.4, 0, 7); g.arc(S, 0, 1.4, 0, 7); g.fill(); });
  tile('cobaltStar', 56, (g, S) => { g.fillStyle = C.cobalt; g.fillRect(0, 0, S, S); g.fillStyle = C.lemon;
    tiled(g, S, () => { star(g, S * 0.25, S * 0.3, 7, 4, 0.36); g.fill(); star(g, S * 0.75, S * 0.78, 5, 4, 0.36); g.fill(); }); });
  tile('wave', 40, (g, S) => { g.fillStyle = C.cream; g.fillRect(0, 0, S, S); g.strokeStyle = C.cobalt; g.lineWidth = 4;
    for (const y of [S * 0.25, S * 0.75]) { g.beginPath(); for (let x = -2; x <= S + 2; x += 2) g.lineTo(x, y + Math.sin(x / S * Math.PI * 2) * S * 0.1); g.stroke(); } });
  return T;
}
const PAT = {};
let pctx = null;
// a reusable CanvasPattern; scale = tile px per screen px; rotation optional
export function pat(name, sc = 1, ox = 0, oy = 0, rot = 0) {
  if (!pctx) pctx = new OffscreenCanvas(4, 4).getContext('2d');
  let p = PAT[name]; if (!p) p = PAT[name] = pctx.createPattern(T[name].c, 'repeat');
  let m = new DOMMatrix().translate(ox, oy); if (rot) m = m.rotate(rot * 180 / Math.PI); p.setTransform(m.scale(sc));
  return p;
}
export const tileOf = (n) => T[n];

// ---------------------------------------------------------------- shapes + type
export function star(g, x, y, r, n = 5, inner = 0.45, rot = -Math.PI / 2) {
  g.beginPath(); for (let i = 0; i < n * 2; i++) { const a = rot + i * Math.PI / n, q = i % 2 ? r * inner : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath();
}
export function scallopCircle(g, x, y, r, n, d) {
  g.beginPath(); for (let i = 0; i <= n * 8; i++) { const a = i / (n * 8) * Math.PI * 2, q = r + d * Math.abs(Math.sin(a * n / 2)); g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath();
}
export function tx(g, s, x, y, font, col, al = 'left', ls = 0) { g.font = font; g.fillStyle = col; g.textAlign = al; g.letterSpacing = ls + 'px'; g.fillText(s, x, y); g.letterSpacing = '0px'; g.textAlign = 'left'; }
export const F = {
  anton: (s) => `400 ${s}px ${FONT.display}`, fr: (s, w = 600) => `italic ${w} ${s}px ${FONT.fraunces}`, frR: (s, w = 700) => `${w} ${s}px ${FONT.fraunces}`,
  wide: (s, w = 800) => `${w} ${s}px ${FONT.wide}`, mono: (s, w = 600) => `${w} ${s}px ${FONT.mono}`, sans: (s, w = 600) => `${w} ${s}px ${FONT.sans}`,
  grot: (s, w = 800) => `${w} ${s}px ${FONT.grot}`,
};
// a collage card: hard plum shadow, fill (colour or pattern), thin ink line
export function card(g, x, y, w, h, r, fill, o = {}) {
  const sh = o.sh ?? 10;
  if (sh) { g.fillStyle = o.shc || 'rgba(40,10,30,0.55)'; g.beginPath(); g.roundRect(x + sh, y + sh * 1.15, w, h, r); g.fill(); }
  g.beginPath(); g.roundRect(x, y, w, h, r); g.fillStyle = fill; g.fill();
  if (o.lw !== 0) { g.lineWidth = o.lw || 3; g.strokeStyle = o.line || C.ink; g.stroke(); }
}
// one icon grid: 24 box, 2.6 stroke, round caps
export function icon(g, name, x, y, s = 1, col = C.ink) {
  g.save(); g.translate(x, y); g.scale(s, s); g.lineWidth = 2.6; g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = col; g.fillStyle = col; g.beginPath();
  if (name === 'search') { g.arc(-2, -2, 7, 0, 7); g.moveTo(3, 3); g.lineTo(9, 9); g.stroke(); }
  else if (name === 'bag') { g.roundRect(-9, -5, 18, 15, 3); g.moveTo(-5, -5); g.arc(0, -5, 5, Math.PI, 0); g.stroke(); }
  else if (name === 'heart') { g.moveTo(0, 8); g.bezierCurveTo(-14, -1, -7, -13, 0, -5); g.bezierCurveTo(7, -13, 14, -1, 0, 8); g.fill(); }
  else if (name === 'play') { g.moveTo(-5, -8); g.lineTo(8, 0); g.lineTo(-5, 8); g.closePath(); g.fill(); g.stroke(); }
  else if (name === 'pause') { g.fillRect(-7, -8, 5, 16); g.fillRect(2, -8, 5, 16); }
  else if (name === 'next') { g.moveTo(-7, -7); g.lineTo(3, 0); g.lineTo(-7, 7); g.closePath(); g.fill(); g.fillRect(4, -7, 3, 14); }
  else if (name === 'prev') { g.moveTo(7, -7); g.lineTo(-3, 0); g.lineTo(7, 7); g.closePath(); g.fill(); g.fillRect(-7, -7, 3, 14); }
  else if (name === 'menu') { for (const y of [-6, 0, 6]) { g.moveTo(-8, y); g.lineTo(8, y); } g.stroke(); }
  else if (name === 'bolt') { g.moveTo(3, -11); g.lineTo(-7, 2); g.lineTo(0, 2); g.lineTo(-3, 11); g.lineTo(7, -2); g.lineTo(0, -2); g.closePath(); g.fill(); }
  else if (name === 'starS') { star(g, 0, 0, 9, 5, 0.46); g.fill(); }
  else if (name === 'note') { g.arc(-4, 6, 4, 0, 7); g.fill(); g.beginPath(); g.moveTo(0, 6); g.lineTo(0, -9); g.lineTo(8, -6); g.stroke(); }
  g.restore();
}
