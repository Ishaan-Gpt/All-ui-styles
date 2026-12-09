// arui/ui.js: the AR app layer. White on frosted dark, one yellow accent, drawn icons on a 24 px grid, 2 px strokes.
import { W, H, clamp, lerp, inv, E, spring, rand, FONT } from '../../core.js';
export const YEL = '#FFD34E', PILL = 'rgba(16,18,24,0.62)', LINE = 'rgba(255,255,255,0.2)';

export function txt(g, s, x, y, size, color, { w = 500, f = FONT.sans, align = 'left', ls = 0, base = 'alphabetic' } = {}) {
  g.font = `${w} ${size}px ${f}`; g.letterSpacing = ls + 'px'; g.textAlign = align; g.textBaseline = base; g.fillStyle = color; g.fillText(s, x, y);
  g.letterSpacing = '0px'; g.textAlign = 'left'; g.textBaseline = 'alphabetic';
}
const tw = (g, s, size, w = 500, f = FONT.sans) => { g.font = `${w} ${size}px ${f}`; return g.measureText(s).width; };

// ---------- icons (centre x,y, 24 px grid scaled by s) ----------
export function icon(g, name, x, y, s = 1, col = '#fff', lw = 2) {
  g.save(); g.translate(x, y); g.scale(s, s); g.strokeStyle = col; g.fillStyle = col; g.lineWidth = lw / s; g.lineCap = 'round'; g.lineJoin = 'round';
  g.beginPath();
  switch (name) {
    case 'drop': g.moveTo(0, -9); g.bezierCurveTo(6, -2, 7, 2, 7, 4); g.arc(0, 4, 7, 0, Math.PI); g.bezierCurveTo(-7, 2, -6, -2, 0, -9); break;
    case 'cup': g.moveTo(-8, -4); g.lineTo(-7, 6); g.quadraticCurveTo(-6, 8, -3, 8); g.lineTo(3, 8); g.quadraticCurveTo(6, 8, 6, 6); g.lineTo(7, -4); g.closePath();
      g.moveTo(7, -1); g.arc(8.5, 1.5, 3, -1.3, 1.6); g.moveTo(-3, -8); g.lineTo(-3, -10); g.moveTo(1, -8); g.lineTo(1, -11); break;
    case 'pin': g.moveTo(0, 10); g.bezierCurveTo(-8, 1, -8, -2, -8, -3); g.arc(0, -3, 8, Math.PI, 0); g.bezierCurveTo(8, -2, 8, 1, 0, 10); g.moveTo(3, -3); g.arc(0, -3, 3, 0, 7); break;
    case 'anchor': g.moveTo(0, -6); g.lineTo(0, 9); g.moveTo(-5, -2); g.lineTo(5, -2); g.moveTo(-8, 3); g.quadraticCurveTo(-7, 9, 0, 9); g.quadraticCurveTo(7, 9, 8, 3); g.moveTo(2, -8); g.arc(0, -8, 2, 0, 7); break;
    case 'cube': g.moveTo(0, -9); g.lineTo(8, -4.5); g.lineTo(8, 4.5); g.lineTo(0, 9); g.lineTo(-8, 4.5); g.lineTo(-8, -4.5); g.closePath(); g.moveTo(-8, -4.5); g.lineTo(0, 0); g.lineTo(8, -4.5); g.moveTo(0, 0); g.lineTo(0, 9); break;
    case 'ruler': g.save(); g.rotate(-0.785); g.rect(-10, -4, 20, 8); for (let k = -6; k <= 6; k += 4) { g.moveTo(k, -4); g.lineTo(k, k % 8 ? -1 : 0); } g.restore(); break;
    case 'sun': g.moveTo(4, 0); g.arc(0, 0, 4, 0, 7); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; g.moveTo(Math.cos(a) * 7, Math.sin(a) * 7); g.lineTo(Math.cos(a) * 9.5, Math.sin(a) * 9.5); } break;
    case 'eye': g.moveTo(-10, 0); g.quadraticCurveTo(0, -9, 10, 0); g.quadraticCurveTo(0, 9, -10, 0); g.moveTo(3, 0); g.arc(0, 0, 3, 0, 7); break;
    case 'bolt': g.moveTo(2, -10); g.lineTo(-5, 1); g.lineTo(0, 1); g.lineTo(-2, 10); g.lineTo(5, -1); g.lineTo(0, -1); g.closePath(); break;
    case 'layers': g.moveTo(0, -8); g.lineTo(9, -3); g.lineTo(0, 2); g.lineTo(-9, -3); g.closePath(); g.moveTo(-9, 2); g.lineTo(0, 7); g.lineTo(9, 2); break;
    case 'dots': for (const k of [-6, 0, 6]) { g.moveTo(k + 1.6, 0); g.arc(k, 0, 1.6, 0, 7); } g.fill(); break;
    case 'check': g.moveTo(-6, 0); g.lineTo(-2, 4); g.lineTo(6, -5); break;
    case 'street': g.moveTo(-9, 9); g.lineTo(-3, -9); g.moveTo(9, 9); g.lineTo(3, -9); g.moveTo(0, 7); g.lineTo(0, 4); g.moveTo(0, 0); g.lineTo(0, -3); break;
    case 'flame': g.moveTo(0, -10); g.bezierCurveTo(7, -2, 7, 4, 0, 9); g.bezierCurveTo(-7, 4, -7, -2, 0, -10); g.moveTo(0, 2); g.quadraticCurveTo(3, 5, 0, 7); break;
  }
  if (name !== 'dots') g.stroke();
  g.restore();
}

// ---------- an anchored label: anchor dot + leader + pill ----------
// k = entrance 0..1 (spring), (ax, ay) anchor on the object, (lx, ly) pill's left-middle
export function label(g, t, k, ax, ay, lx, ly, ic, title, sub, { accent = false, seed = 0 } = {}) {
  if (k <= 0.001) return;
  const a = clamp(k);
  // anchor dot with a pulse ring
  const pu = ((t * 0.9 + rand(seed, 3)) % 1);
  g.save(); g.globalAlpha = a;
  g.strokeStyle = `rgba(255,255,255,${0.7 * (1 - pu)})`; g.lineWidth = 1.5; g.beginPath(); g.arc(ax, ay, 6 + 16 * pu, 0, 7); g.stroke();
  g.fillStyle = 'rgba(0,0,0,0.35)'; g.beginPath(); g.arc(ax, ay + 1, 7.5, 0, 7); g.fill();
  g.fillStyle = '#fff'; g.beginPath(); g.arc(ax, ay, 6, 0, 7); g.fill(); g.fillStyle = accent ? YEL : '#9FD8FF'; g.beginPath(); g.arc(ax, ay, 3, 0, 7); g.fill();
  // leader (draws out)
  const lk = clamp(k * 1.6), ex = lerp(ax, lx, lk), ey = lerp(ay, ly, lk);
  g.strokeStyle = 'rgba(0,0,0,0.25)'; g.lineWidth = 3; g.beginPath(); g.moveTo(ax, ay); g.lineTo(ex, ey); g.stroke();
  g.strokeStyle = 'rgba(255,255,255,0.92)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(ax, ay); g.lineTo(ex, ey); g.stroke();
  g.restore();
  // pill (springs from the leader end)
  const pk = clamp((k - 0.25) / 0.75), sc = 0.6 + 0.4 * pk; if (pk <= 0) return;
  const w1 = Math.max(tw(g, title, 23, 600), tw(g, sub, 17, 500)) + 92, h1 = 66;
  const right = lx < ax, x0 = right ? lx - w1 : lx;
  g.save(); g.globalAlpha = Math.min(1, pk * 1.5); g.translate(lx, ly); g.scale(sc, sc); g.translate(-lx, -ly);
  g.shadowColor = 'rgba(0,0,0,0.35)'; g.shadowBlur = 24; g.shadowOffsetY = 8;
  g.fillStyle = PILL; g.beginPath(); g.roundRect(x0, ly - h1 / 2, w1, h1, 33); g.fill(); g.shadowColor = 'transparent';
  g.strokeStyle = LINE; g.lineWidth = 1; g.beginPath(); g.roundRect(x0 + 0.5, ly - h1 / 2 + 0.5, w1 - 1, h1 - 1, 32.5); g.stroke();
  // top sheen (frosted)
  const sh = g.createLinearGradient(0, ly - h1 / 2, 0, ly); sh.addColorStop(0, 'rgba(255,255,255,0.12)'); sh.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = sh; g.beginPath(); g.roundRect(x0 + 1, ly - h1 / 2 + 1, w1 - 2, h1 / 2, [32, 32, 0, 0]); g.fill();
  g.fillStyle = accent ? YEL : 'rgba(255,255,255,0.95)'; g.beginPath(); g.arc(x0 + 33, ly, 22, 0, 7); g.fill();
  icon(g, ic, x0 + 33, ly, 1, '#14161C', 2.2);
  txt(g, title, x0 + 66, ly - 4, 23, '#fff', { w: 600 });
  txt(g, sub, x0 + 66, ly + 20, 17, 'rgba(255,255,255,0.72)', { w: 500 });
  g.restore();
}

// ---------- app chrome (screen space) ----------
export function chrome(g, t, st, alpha) {
  if (alpha <= 0) return;
  g.save(); g.globalAlpha = alpha;
  const pill = (x, y, w, h, r = h / 2) => { g.shadowColor = 'rgba(0,0,0,0.3)'; g.shadowBlur = 18; g.shadowOffsetY = 4; g.fillStyle = PILL; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); g.shadowColor = 'transparent'; g.strokeStyle = LINE; g.lineWidth = 1; g.beginPath(); g.roundRect(x + 0.5, y + 0.5, w - 1, h - 1, r); g.stroke(); };
  // tracking pill (top-left)
  pill(56, 44, 318, 52);
  const pulse = 0.5 + 0.5 * Math.sin(t * 6);
  g.fillStyle = `rgba(95,230,150,${0.25 + 0.25 * pulse})`; g.beginPath(); g.arc(84, 70, 11, 0, 7); g.fill(); g.fillStyle = '#5FE696'; g.beginPath(); g.arc(84, 70, 6, 0, 7); g.fill();
  txt(g, 'Tracking', 104, 77, 21, '#fff', { w: 600 }); txt(g, `· ${st.planes} planes · ${st.pts} pts`, 196, 77, 19, 'rgba(255,255,255,0.66)', { w: 500 });
  // coaching toast (top centre), cross-fading states
  const toasts = st.toast;
  for (const [s, k, ic] of toasts) {
    if (k <= 0) continue;
    g.save(); g.globalAlpha = alpha * clamp(k); const w = tw(g, s, 22, 600) + 84, x = 960 - w / 2, y = 44 + (1 - E.out(clamp(k))) * -18;
    pill(x, y, w, 52); g.fillStyle = ic === 'check' ? YEL : 'rgba(255,255,255,0.9)'; g.beginPath(); g.arc(x + 30, y + 26, 13, 0, 7); g.fill();
    icon(g, ic, x + 30, y + 26, 0.75, '#14161C', 2.4); txt(g, s, x + 54, y + 34, 22, '#fff', { w: 600 }); g.restore();
  }
  // top-right round buttons
  ['bolt', 'layers', 'dots'].forEach((n, i) => { const x = 1724 + i * 66, y = 70; g.shadowColor = 'rgba(0,0,0,0.3)'; g.shadowBlur = 14; g.fillStyle = PILL; g.beginPath(); g.arc(x, y, 26, 0, 7); g.fill(); g.shadowColor = 'transparent'; g.strokeStyle = LINE; g.lineWidth = 1; g.stroke(); icon(g, n, x, y, 0.9, '#fff', 2); });
  // right tool rail
  pill(1828, 330, 64, 300, 32);
  ['cube', 'ruler', 'sun', 'eye'].forEach((n, i) => {
    const y = 370 + i * 74, on = i === 0 || (i === 3);
    if (i === 0) { g.fillStyle = YEL; g.beginPath(); g.arc(1860, y, 25, 0, 7); g.fill(); }
    icon(g, n, 1860, y, 1, i === 0 ? '#14161C' : on ? '#fff' : 'rgba(255,255,255,0.6)', 2);
    if (i === 3) { g.fillStyle = '#5FE696'; g.beginPath(); g.arc(1874, y - 14, 4, 0, 7); g.fill(); }
  });
  txt(g, 'DEPTH', 1860, 662, 13, 'rgba(255,255,255,0.75)', { w: 700, align: 'center', ls: 2, f: FONT.mono });
  // mode carousel + shutter + gallery
  const modes = ['SCAN', 'PLACE', 'MEASURE'], mx = [826, 960, 1112];
  pill(744, 884, 432, 44);
  modes.forEach((m, i) => txt(g, m, mx[i], 913, 17, i === 1 ? YEL : 'rgba(255,255,255,0.7)', { w: 700, align: 'center', ls: 2.5, f: FONT.wide }));
  g.fillStyle = YEL; g.beginPath(); g.arc(960, 924, 2.5, 0, 7); g.fill();
  const press = st.shutter;
  g.shadowColor = 'rgba(0,0,0,0.35)'; g.shadowBlur = 20; g.strokeStyle = '#fff'; g.lineWidth = 6; g.beginPath(); g.arc(960, 1000, 42, 0, 7); g.stroke(); g.shadowColor = 'transparent';
  g.fillStyle = 'rgba(255,255,255,0.95)'; g.beginPath(); g.arc(960, 1000, 33 - 3 * press, 0, 7); g.fill();
  icon(g, 'cube', 960, 1000, 0.95, '#14161C', 2.2);
  // gallery thumb (bottom right)
  g.save(); g.shadowColor = 'rgba(0,0,0,0.35)'; g.shadowBlur = 14; g.fillStyle = '#2A2018'; g.beginPath(); g.roundRect(1128, 972, 58, 58, 14); g.fill(); g.restore();
  if (st.thumb) { g.save(); g.beginPath(); g.roundRect(1128, 972, 58, 58, 14); g.clip(); g.drawImage(st.thumb, 1128, 972, 58, 58); g.restore(); }
  g.strokeStyle = 'rgba(255,255,255,0.85)'; g.lineWidth = 2; g.beginPath(); g.roundRect(1128, 972, 58, 58, 14); g.stroke();
  // undo / flip at right of the bar
  g.fillStyle = PILL; g.beginPath(); g.arc(1772, 1000, 30, 0, 7); g.fill(); g.strokeStyle = LINE; g.lineWidth = 1; g.stroke();
  g.strokeStyle = '#fff'; g.lineWidth = 2; g.lineCap = 'round'; g.beginPath(); g.arc(1772, 1002, 10, -2.6, 1.2); g.stroke(); g.beginPath(); g.moveTo(1760, 990); g.lineTo(1762, 997); g.lineTo(1769, 995); g.stroke();
  g.restore();
}
