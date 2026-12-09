// 11 / 100 Raw HTML brutalism, t 31.5 -> 34.5 (valid from 30.9: swissgrid's louvres turn onto this page). Canvas 2D.
// A master-grade raw HTML home page in a frameset on a period CRT: default serif, link blue, grey bevels, border=1
// tables, groove rules, a hit counter, an under-construction sign, a marquee, a <blink>, an interlaced GIF.
// Moovi IS a table in the page: bgcolor cells (ice tones, lit upper-left) with inset borders and cellspacing gaps,
// eyes as nested tables of tiny navy cells, radio-button hands and feet, his halo a grey bevel ring with bevel spokes,
// eight radio buttons for knobs (one checked, riding the stepped turn) and a checkbox for the hub.
//
// Five ideas (hero): 1 a plain page with a picture / 2 a guestbook / 3 view-source split / 4 a frameset home page on a
// CRT where Moovi is a table in the page (BUILT) / 5 ...the page lives (typing, select, counter, marquee, GIF passes,
// cursor, reflow) while the camera pulls back to the monitor and pushes in again (BUILT).
// Moovi's action: 1 waves / 2 types / 3 clicks a link / 4 presses Submit with his radio-button hand on the beat (32.5):
// the bevel inverts, the form sends, the counter rolls, his guestbook row snaps in (BUILT) / 5 then waves (BUILT).
// Transition out -> y2k [33.9, 34.5): 1 crossfade / 2 reload flash / 3 the stylesheet arrives / 4 history slide /
// 5 INTERLACED LOAD: the y2k frame arrives like an interlaced GIF over a modem: four row passes top to bottom (32 px rows
// replicated, then 16, 8, 4), the raw page below the front, exact at T (BUILT).
import { W, H, TL, ANCHOR, clamp, lerp, inv, smooth, E, kf, mooviGeom, haloAngle, noise1, rand, layer } from '../core.js';
import { L, C, GB, NEWROW, SERIF, SANS, MONO, bevel, field, edge, txt, link, radio, checkbox, button, dotted, bakePage, bakeGif } from './rawweb/page.js';

const [T0, T1] = TL.rawweb, TT = T1 - 0.6;           // 31.5, 34.5, 33.9
const PRESS = 32.5, SNAP = 33.1;
let S = null;
async function setup() { if (S) return; S = { page: bakePage(), gif: bakeGif(), scan: bakeScan() }; }
function bakeScan() { const c = new OffscreenCanvas(4, 3), g = c.getContext('2d'); g.fillStyle = 'rgba(0,0,0,0.07)'; g.fillRect(0, 2, 4, 1); return c; }

// ---------------- camera: ANCHOR -> pull back to the monitor -> push back to ANCHOR by 33.88 ----------------
function cam(t) {
  const z = Math.exp(kf(t, [[31.5, 0], [32.4, Math.log(0.855), E.out], [33.3, Math.log(0.842), E.linear], [33.88, 0, E.inOut]]));
  const k = 1 - z, ox = k * 260, oy = k * -60 + noise1(t * 0.5, 4) * 6 * k / 0.15;
  return { z, ox, oy };
}
const screenM = (c) => [c.z, 0, 0, c.z, 960 - 960 * c.z + c.ox, 590 - 590 * c.z + c.oy];

// ---------------- Moovi as a table ----------------
const TONES = ['#FFFFFF', '#EEF6FC', '#D6E9F7', '#B9D7EF', '#97C3E8', '#7AAFDC'];
const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
function pose(t) {
  const wave = smooth(inv(33.3, 33.45, t)) * (1 - smooth(inv(33.7, 33.86, t)));
  return { wave };
}
function reachK(t) { return E.inOut(inv(32.15, 32.45, t)) * (1 - E.inOut(inv(33.05, 33.35, t))); }
function geom(t) {
  const sending = inv(PRESS, 33.1, t) > 0 && t < 33.1;
  const g = mooviGeom(t, { pose: pose(t), halo: haloAngle(t, 1) + (sending ? 0 : 0) });
  const k = reachK(t);
  if (k > 0) { // his right hand travels to Submit and pushes it on the beat
    const push = t > PRESS - 0.03 && t < PRESS + 0.14 ? 3 * Math.sin(Math.PI * inv(PRESS - 0.03, PRESS + 0.14, t)) : 0;
    const tx = (L.submit.x + 22 - 960) / ANCHOR.s + push * 0.3, ty = (L.submit.y + 22 - 590) / ANCHOR.s;
    const h = g.hands[1]; h.x = lerp(h.x, tx, k); h.y = lerp(h.y, ty, k) - 6 * Math.sin(Math.PI * k) * (t < PRESS ? 1 : 0);
  }
  return g;
}
function drawMooviTable(g, t) {
  const G = geom(t), s = ANCHOR.s;
  g.save(); g.translate(960, 590);
  const U = (v) => v * s;
  // ---- halo: grey bevel ring, bevel spokes, radio knobs, checkbox hub ----
  const h = G.halo, hx = U(h.x), hy = U(h.y);
  const sending = t >= PRESS && t < SNAP;
  const checked = sending ? Math.floor((t - PRESS) * 16) % 8 : 0;
  const spokes = h.spokes.map((sp, i) => ({ ...sp, i })).sort((a, b) => a.front - b.front);
  const spoke = (sp) => {
    const x1 = U(sp.x), y1 = U(sp.y), dx = x1 - hx, dy = y1 - hy, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
    g.lineCap = 'butt'; g.strokeStyle = C.grey; g.lineWidth = 10; g.beginPath(); g.moveTo(hx, hy); g.lineTo(x1, y1); g.stroke();
    const up = ny < 0 ? 1 : -1;
    g.lineWidth = 1.6; g.strokeStyle = '#FFFFFF'; g.beginPath(); g.moveTo(hx + nx * 5 * up, hy + ny * 5 * up); g.lineTo(x1 + nx * 5 * up, y1 + ny * 5 * up); g.stroke();
    g.strokeStyle = C.dk2; g.beginPath(); g.moveTo(hx - nx * 5 * up, hy - ny * 5 * up); g.lineTo(x1 - nx * 5 * up, y1 - ny * 5 * up); g.stroke();
  };
  const knob = (sp) => radio(g, U(sp.x), U(sp.y), U(h.knob) * (0.92 + 0.08 * (sp.front + 1) / 2), sp.i === checked, sp.front >= 0 ? '#FFFFFF' : '#DCEBF7');
  for (const sp of spokes) if (sp.front < 0) { spoke(sp); knob(sp); }
  // ring: a grey tube with a raised bevel (light top-left, dark bottom-right on the outside; reversed inside)
  const R = U(h.R), ry = R * h.tilt, T = U(h.T);
  g.save(); g.translate(hx, hy); g.rotate(h.roll);
  g.strokeStyle = C.grey; g.lineWidth = T * 2; g.beginPath(); g.ellipse(0, 0, R, ry, 0, 0, Math.PI * 2); g.stroke();
  const arc = (rx, ryy, a0, a1, col, lw) => { g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); g.ellipse(0, 0, rx, ryy, 0, a0, a1); g.stroke(); };
  arc(R + T - 1, ry + T - 1, Math.PI * 0.8, Math.PI * 1.85, '#FFFFFF', 2); arc(R + T - 1, ry + T - 1, -0.15 * Math.PI, 0.8 * Math.PI, C.dk2, 2);
  arc(R - T + 1, ry - T + 1, Math.PI * 0.8, Math.PI * 1.85, C.dk, 2); arc(R - T + 1, ry - T + 1, -0.15 * Math.PI, 0.8 * Math.PI, '#FFFFFF', 2);
  arc(R, ry, Math.PI * 0.9, Math.PI * 1.6, 'rgba(255,255,255,0.7)', 1.5);
  g.restore();
  for (const sp of spokes) if (sp.front >= 0) { spoke(sp); }
  for (const sp of spokes) if (sp.front >= 0) knob(sp);
  checkbox(g, hx - 12, hy - 12, 24, true);
  // ---- feet (radio buttons, behind the body) ----
  for (const f of G.feet) radio(g, U(f.x), U(f.y + 1), U(f.r) * 0.9, false, '#CFE3F4');
  // ---- arms: chains of small inset cells ----
  for (const a of G.arms) {
    const ax = U(a.a.x), ay = U(a.a.y), bx = U(a.b.x), by = U(a.b.y), r = U(a.r) + 1, cs = 13;
    const x0 = Math.min(ax, bx) - r, x1 = Math.max(ax, bx) + r, y0 = Math.min(ay, by) - r, y1 = Math.max(ay, by) + r;
    const dx = bx - ax, dy = by - ay, dd = dx * dx + dy * dy || 1;
    for (let y = Math.floor(y0 / cs) * cs; y < y1; y += cs) for (let x = Math.floor(x0 / cs) * cs; x < x1; x += cs) {
      const px = x + cs / 2, py = y + cs / 2, k = clamp(((px - ax) * dx + (py - ay) * dy) / dd);
      if (Math.hypot(px - ax - dx * k, py - ay - dy * k) > r) continue;
      if (((px - U(G.body.x)) / U(G.body.rx)) ** 2 + ((py - U(G.body.y)) / U(G.body.ry)) ** 2 < 0.9) continue;
      g.fillStyle = k > 0.6 ? TONES[3] : TONES[2]; g.fillRect(x + 1, y + 1, cs - 2, cs - 2); edge(g, x + 1, y + 1, cs - 2, cs - 2, false);
    }
  }
  // ---- body: rows of bgcolor cells (runs of one tone merged = colspan) ----
  const b = G.body, bx = U(b.x), by = U(b.y), brx = U(b.rx), bry = U(b.ry), CW = 22, CH = 16, SP = 2;
  const nr = Math.ceil(bry * 2 / CH) + 1;
  const top = by - (nr * CH) / 2;
  for (let r = 0; r < nr; r++) {
    const y = top + r * CH, cy = y + CH / 2, ny = (cy - by) / bry;
    if (Math.abs(ny) >= 0.985) continue;
    const half = brx * Math.sqrt(1 - ny * ny), nc = Math.max(1, Math.round(half * 2 / CW));
    const x0 = bx - nc * CW / 2;
    // row band (table bg) + outer frame ends
    g.fillStyle = '#F6F9FC'; g.fillRect(Math.round(x0 - SP), Math.round(y), Math.round(nc * CW + SP * 2), CH + 0);
    g.fillStyle = '#FFFFFF'; g.fillRect(Math.round(x0 - SP), Math.round(y), 1, CH);
    g.fillStyle = C.dk2; g.fillRect(Math.round(x0 + nc * CW + SP - 1), Math.round(y), 1, CH);
    if (r === 0 || Math.abs((top + (r - 1) * CH + CH / 2 - by) / bry) >= 0.985) { g.fillStyle = '#FFFFFF'; g.fillRect(Math.round(x0 - SP), Math.round(y), Math.round(nc * CW + SP * 2), 1); }
    // tones per cell
    let run = -1, rs = 0;
    const tone = (c) => {
      const cx = x0 + c * CW + CW / 2, nx = (cx - bx) / brx, d = Math.hypot(nx, ny);
      const lit = -0.62 * nx - 0.72 * ny + 0.25 - d * d * 0.9;
      const th = (BAY[(r % 4) * 4 + (c % 4)] / 16 - 0.5) * 0.22;
      let i = lit + th > 0.42 ? 0 : lit + th > 0.12 ? 1 : lit + th > -0.22 ? 2 : lit + th > -0.62 ? 3 : 4;
      if (d > 0.9 && ny > -0.2) i = Math.max(i, 4);
      return i;
    };
    const flush = (c1) => {
      const x = Math.round(x0 + rs * CW + SP / 2), w = Math.round((c1 - rs) * CW - SP);
      g.fillStyle = TONES[run]; g.fillRect(x, Math.round(y + SP / 2), w, CH - SP);
      edge(g, x, Math.round(y + SP / 2), w, CH - SP, false);
    };
    for (let c = 0; c < nc; c++) { const tn = tone(c); if (tn !== run || c - rs >= 4) { if (run >= 0) flush(c); run = tn; rs = c; } }
    flush(nc);
  }
  // ---- eyes: nested tables of tiny navy cells ----
  for (const e of G.eyes) {
    const ex = U(e.x), ey = U(e.y), erx = U(e.rx), ery = U(e.ry), cs = 6;
    const bw = Math.ceil((erx + 6) / cs) * cs, bh = Math.ceil((ery + 6) / cs) * cs;
    g.fillStyle = '#FFFFFF'; g.fillRect(Math.round(ex - bw - 2), Math.round(ey - bh - 2), bw * 2 + 4, bh * 2 + 4); edge(g, ex - bw - 2, ey - bh - 2, bw * 2 + 4, bh * 2 + 4, true);
    for (let y = -bh; y < bh; y += cs) for (let x = -bw; x < bw; x += cs) {
      const nx = (x + cs / 2) / erx, nyy = (y + cs / 2) / Math.max(1, ery);
      if (nx * nx + nyy * nyy > 1) continue;
      const hl = ((nx - 0.32) / 0.3) ** 2 + ((nyy + 0.42) / 0.26) ** 2 < 1 && ery > 10;
      const gl = ((nx + 0.3) / 0.16) ** 2 + ((nyy - 0.36) / 0.13) ** 2 < 1 && ery > 10;
      g.fillStyle = hl || gl ? '#FFFFFF' : nyy > 0.25 ? '#2A4F9A' : '#000080';
      g.fillRect(Math.round(ex + x + 0.5), Math.round(ey + y + 0.5), cs - 1, cs - 1);
    }
  }
  // ---- hands: radio buttons (the right one is checked once he has pressed Submit) ----
  G.hands.forEach((hd, i) => radio(g, U(hd.x), U(hd.y), U(hd.r), i === 1 && t >= PRESS && t < 33.4, '#F4F9FD'));
  // caption
  g.restore();
  txt(g, 'fig. 1: me, in 24 rows', 960, 846, 20, { italic: 1, align: 'center' });
}

// ---------------- the living page ----------------
const COMMENT = 'hi!! love ur page :) sign mine too, bye';
function cursorPath(t) {
  return {
    x: kf(t, [[30.6, 1560], [31.5, 1540], [31.62, 1610, E.out], [31.95, 1470, E.inOut], [32.2, 1470], [32.7, 640, E.inOut], [33.65, 650, E.linear], [33.95, 520, E.inOut]]),
    y: kf(t, [[30.6, 760], [31.5, 520], [31.62, 404, E.out], [31.95, 487, E.inOut], [32.2, 487], [32.7, 735, E.inOut], [33.65, 742, E.linear], [33.95, 392, E.inOut]]),
  };
}
function drawCursor(g, x, y, hand) {
  g.save(); g.translate(Math.round(x), Math.round(y));
  if (!hand) {
    const p = [[0, 0], [0, 25], [6, 19], [10, 29], [14, 27], [10, 18], [18, 18]];
    g.beginPath(); p.forEach(([a, b], i) => i ? g.lineTo(a, b) : g.moveTo(a, b)); g.closePath();
    g.fillStyle = '#FFFFFF'; g.fill(); g.lineWidth = 1.6; g.strokeStyle = '#000'; g.stroke();
  } else {
    const m = ['....xx......', '...x..x.....', '...x..x.....', '...x..xxx...', '...x..x..xx.', 'xx.x..x..x.x', 'x..x.......x', '.x.........x', '.x........x.', '..x.......x.', '..x......x..', '...xxxxxxx..'];
    m.forEach((r, j) => [...r].forEach((ch, i) => { if (ch === 'x') { g.fillStyle = '#000'; g.fillRect(i * 2.2 - 8, j * 2.2, 2.2, 2.2); } }));
    // fill
    g.fillStyle = '#FFF'; g.fillRect(-0.8, 2.2, 4.4, 22); g.fillRect(-4, 15, 20, 9);
    m.forEach((r, j) => [...r].forEach((ch, i) => { if (ch === 'x') { g.fillStyle = '#000'; g.fillRect(i * 2.2 - 8, j * 2.2, 2.2, 2.2); } }));
  }
  g.restore();
}
function interlaceGif(g, t) {
  const I = L.img, src = S.gif, sw = 96, sh = 54, sy = I.h / sh;
  const k = inv(31.25, 32.6, t), passes = [[0, 8], [4, 8], [2, 4], [1, 2]];
  g.save(); g.imageSmoothingEnabled = false;
  g.fillStyle = '#FFFFFF'; g.fillRect(I.x, I.y, I.w, I.h);
  for (let p = 0; p < 4; p++) {
    const front = clamp(k * 4 - p) * sh; if (front <= 0) break;
    const [st, step] = passes[p], rep = p === 0 ? 8 : p === 1 ? 4 : p === 2 ? 2 : 1;
    for (let r = st; r < sh && r < front; r += step) g.drawImage(src, 0, r, sw, 1, I.x, Math.round(I.y + r * sy), I.w, Math.ceil(rep * sy));
  }
  g.restore();
  const pct = Math.round(k * 100);
  txt(g, k < 1 ? `gel.gif (14K) ... ${pct}%` : 'gel.gif (14K)', I.x, I.y + I.h + 26, 19, { italic: 1 });
}
function dynamicPage(g, t) {
  const F = L.form;
  // under-construction stripes: they march in GIF steps
  const S2 = L.sign, off = (Math.floor(t * 10) % 4) * 8;
  for (const yy of [S2.y + 3, S2.y + S2.h - 27]) {
    g.save(); g.beginPath(); g.rect(S2.x + 3, yy, S2.w - 6, 24); g.clip(); g.fillStyle = '#FFCC00'; g.fillRect(S2.x, yy, S2.w, 24); g.fillStyle = '#000';
    for (let x = S2.x - 40 + off; x < S2.x + S2.w + 40; x += 32) { g.beginPath(); g.moveTo(x, yy + 24); g.lineTo(x + 16, yy + 24); g.lineTo(x + 40, yy); g.lineTo(x + 24, yy); g.closePath(); g.fill(); }
    g.restore();
  }
  // hit counter (odometer): 000411 -> 000412, the last wheel rolls at 32.9
  const cx = L.counter.x, cyy = L.counter.y, roll = E.outBack(inv(32.9, 33.08, t));
  g.fillStyle = '#000'; g.fillRect(cx, cyy, 6 * 36 + 6, 56);
  for (let i = 0; i < 6; i++) {
    const x = cx + 4 + i * 36, d0 = '000411'[i], d1 = '000412'[i];
    g.fillStyle = '#202020'; g.fillRect(x, cyy + 4, 32, 48); g.fillStyle = '#383838'; g.fillRect(x, cyy + 4, 32, 2);
    g.save(); g.beginPath(); g.rect(x, cyy + 4, 32, 48); g.clip();
    g.font = `bold 38px ${MONO}`; g.textAlign = 'center'; g.fillStyle = i === 5 ? '#7CFF7C' : '#E8E8E8';
    if (d0 === d1) g.fillText(d0, x + 16, cyy + 42); else { g.fillText(d0, x + 16, cyy + 42 - roll * 48); g.fillText(d1, x + 16, cyy + 42 + 48 - roll * 48); }
    g.restore(); g.fillStyle = 'rgba(255,255,255,0.12)'; g.fillRect(x, cyy + 27, 32, 1);
  }
  g.textAlign = 'left';
  // Mood select (closed / open list)
  const open = t >= 31.6 && t < 32.15, chosen = t >= 32.15 ? 'jelly' : 'happy';
  field(g, F.fx, 384, 210, 32); txt(g, chosen, F.fx + 8, 407, 21); bevel(g, F.fx + 210 - 26, 386, 24, 28);
  g.fillStyle = '#000'; g.beginPath(); g.moveTo(F.fx + 191, 397); g.lineTo(F.fx + 203, 397); g.lineTo(F.fx + 197, 404); g.fill();
  // Comment: typing + caret; clears when the page has taken the entry
  const n = t < SNAP ? Math.floor(clamp((t - 30.6) * 24, 0, COMMENT.length)) : 0;
  const shown = COMMENT.slice(0, n), lines = [shown.slice(0, 26), shown.slice(26)];
  lines.forEach((s, i) => s && txt(g, s, F.fx + 8, 454 + i * 27, 21));
  if (Math.floor(t * 2) % 2 === 0 && !(t >= PRESS && t < SNAP)) { g.font = `21px ${SERIF}`; const li = lines[1] ? 1 : 0, w = g.measureText(lines[li]).width; g.fillStyle = '#000'; g.fillRect(Math.round(F.fx + 9 + w), 436 + li * 27, 1.5, 23); }
  // Submit: raised -> pressed (bevel inverts) on the beat -> focused
  const pressed = t >= PRESS - 0.02 && t < PRESS + 0.16, focus = t >= PRESS - 0.02 && t < 33.4;
  const Sb = L.submit; button(g, 'Submit', Sb.x, Sb.y, Sb.w, Sb.h, pressed);
  if (focus && !pressed) dotted(g, Sb.x + 5, Sb.y + 5, Sb.w - 10, Sb.h - 10);
  if (t >= SNAP) txt(g, 'Thanks! Entry #42 added.', Sb.x + 280, Sb.y + 30, 21, { color: '#008000', bold: 1 });
  else if (t >= PRESS) txt(g, 'Sending...', Sb.x + 280, Sb.y + 30, 21, { italic: 1, color: '#404040' });
  // guestbook table: the new row snaps in at SNAP (raw reflow: no easing)
  const G = L.gb, rows = t >= SNAP ? [NEWROW, ...GB] : GB, cols = [G.x, G.x + 56, G.x + 186, G.x + 560, G.x + G.w];
  txt(g, 'Guestbook (' + (t >= SNAP ? 42 : 41) + ' entries)', G.x, G.y + 6, 22, { bold: 1 });
  const y0 = G.y + 16, nrow = rows.length + 1;
  edge(g, G.x, y0, G.w, nrow * G.rh + 4, true);
  for (let r = 0; r < nrow; r++) for (let k = 0; k < 4; k++) {
    const x = cols[k] + 2, y = y0 + 2 + r * G.rh, w = cols[k + 1] - cols[k] - 2, h = G.rh - 2;
    if (r === 1 && t >= SNAP) { g.fillStyle = '#FFFFCC'; g.fillRect(x, y, w, h); }
    edge(g, x, y, w, h, false);
    if (r === 0) txt(g, ['#', 'Name', 'Said', 'When'][k], x + 7, y + 22, 19, { bold: 1 });
    else { const row = rows[r - 1]; if (k === 1) link(g, row[1], x + 7, y + 22, 20, { visited: r > 3 }); else txt(g, row[k], x + 7, y + 22, 19, { italic: k === 2 }); }
    if (r === 1 && t >= SNAP && k === 2 && (Math.floor(t * 2) % 2 === 0)) txt(g, 'NEW!', x + w - 56, y + 22, 19, { bold: 1, color: '#FF0000' });
  }
  // marquee
  const M = L.marq; g.fillStyle = C.navy; g.fillRect(M.x, M.y, M.w, M.h); edge(g, M.x, M.y, M.w, M.h, false);
  g.save(); g.beginPath(); g.rect(M.x + 2, M.y + 2, M.w - 4, M.h - 4); g.clip();
  const msg = '*** welcome to moovi.home ***  new clips every friday  ***  sign the guestbook!  ***  join the jelly webring  ';
  g.font = `bold 23px ${SERIF}`; const mw = g.measureText(msg).width, mx = M.x + M.w - ((Math.floor(t * 30) / 30 * 190) % mw);
  g.fillStyle = '#FFFF00'; g.fillText(msg, mx, M.y + 25); g.fillText(msg, mx - mw, M.y + 25); g.fillText(msg, mx + mw, M.y + 25);
  g.restore();
  interlaceGif(g, t);
  // the starfield GIF twinkles (3-frame animation)
  const MC = L.mcell, fr = Math.floor(t * 6) % 3;
  for (let i = 0; i < 14; i++) { const x = MC.x + 8 + Math.floor(rand(i, 71) * 190) * 2, y = MC.y + 8 + Math.floor(rand(i, 72) * 320) * 2, ph = (i + fr) % 3;
    if (ph === 0) continue; g.fillStyle = ph === 1 ? '#FFFFFF' : '#9090FF'; g.fillRect(x, y, 2, 2); if (ph === 1) { g.fillStyle = '#6060C0'; g.fillRect(x - 2, y, 2, 2); g.fillRect(x + 2, y, 2, 2); g.fillRect(x, y - 2, 2, 2); g.fillRect(x, y + 2, 2, 2); } }
  // throbber: Moovi's halo wheel, stepping at rest, racing while the page loads
  const loading = (t >= PRESS && t < SNAP) || t >= TT;
  bevel(g, 1804, 4, 104, 52, false, '#000040');
  const rate = loading ? 6 : 1, a = haloAngle(t, rate);
  g.save(); g.translate(1856, 30); g.strokeStyle = '#C0C0C0'; g.fillStyle = '#FFFFFF'; g.lineWidth = 2;
  g.beginPath(); g.ellipse(0, 0, 11, 8, 0, 0, Math.PI * 2); g.stroke();
  for (let i = 0; i < 8; i++) { const an = a + i * Math.PI / 4, x = Math.cos(an) * 19, y = Math.sin(an) * 14; g.beginPath(); g.moveTo(0, 0); g.lineTo(x, y); g.stroke(); g.beginPath(); g.arc(x, y, 3.4, 0, Math.PI * 2); g.fill(); }
  g.restore();
  for (let i = 0; i < 14; i++) { const on = loading && (i / 14) < ((t * 3) % 1); g.fillStyle = on ? '#FFFFFF' : '#202060'; g.fillRect(1812 + i * 6.5, 50, 4, 2); }
  // status bar text + progress blocks
  const cur = cursorPath(t), overLink = (cur.x > 450 && cur.x < 640 && cur.y > 370 && cur.y < 400) || (t >= 32.6 && t < 33.65);
  let st = 'Document: Done', prog = 0;
  if (t >= TT) { st = 'Loading http://moovi.home/y2k.html ...'; prog = inv(TT, T1 - 0.05, t); }
  else if (t >= PRESS && t < SNAP) { prog = inv(PRESS, SNAP - 0.05, t); st = `Sending form to moovi.home ... (${Math.round(prog * 100)}%)`; }
  else if (overLink) st = t < 33.7 ? 'http://moovi.home/~moovi/clips/gel.gif' : 'http://moovi.home/~moovi/clips/wave.gif';
  else if (open) st = 'Mood: choose one';
  txt(g, st, 552, L.statusY + 24, 16, { font: SANS });
  if (prog > 0) { const nb = Math.floor(prog * 24); g.fillStyle = C.navy; for (let i = 0; i < nb; i++) g.fillRect(1494 + i * 8.6, L.statusY + 10, 7, 16); }
}
function frontPlane(g, t) {
  const F = L.form, open = t >= 31.6 && t < 32.15, cur = cursorPath(t), overLink = (cur.x > 450 && cur.x < 640 && cur.y > 370 && cur.y < 400) || (t >= 32.6 && t < 33.65);
  if (open) {
    const opts = ['happy', 'jelly', 'sleepy', 'wobbly', 'bouncy'], hi = t < 31.86 ? 0 : 1, ox = F.fx, oy = 416;
    g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(ox + 4, oy + 4, 210, opts.length * 28 + 4);
    g.fillStyle = '#FFFFFF'; g.fillRect(ox, oy, 210, opts.length * 28 + 4); g.fillStyle = '#000'; g.strokeStyle = '#000'; g.lineWidth = 1; g.strokeRect(ox + 0.5, oy + 0.5, 209, opts.length * 28 + 3);
    opts.forEach((o, i) => { if (i === hi) { g.fillStyle = C.navy; g.fillRect(ox + 2, oy + 2 + i * 28, 206, 28); } txt(g, o, ox + 8, oy + 23 + i * 28, 21, { color: i === hi ? '#FFFFFF' : '#000' }); });
  }
  if (t >= 32.85 && t < 33.7) {
    const tx = cur.x + 14, ty = cur.y + 30, s = 'gel.gif  96x54, 16 colours';
    g.font = `15px ${SANS}`; const w = g.measureText(s).width + 12;
    g.fillStyle = C.tip; g.fillRect(tx, ty, w, 24); g.strokeStyle = '#000'; g.strokeRect(tx + 0.5, ty + 0.5, w - 1, 23);
    txt(g, s, tx + 6, ty + 17, 15, { font: SANS });
  }
  drawCursor(g, cur.x, cur.y, overLink && !open);
}

// ---------------- the CRT around the screen ----------------
function drawBezel(g) {
  // plastic bezel with a rounded screen hole (page coords; drawn with the screen transform)
  g.save();
  const p = new Path2D(); p.rect(-700, -500, 3320, 2080); p.roundRect(-6, -6, 1932, 1092, 40);
  const gr = g.createLinearGradient(-500, -400, 2400, 1500); gr.addColorStop(0, '#E8E1CE'); gr.addColorStop(0.45, '#D8D0BC'); gr.addColorStop(1, '#B9B19C');
  g.fillStyle = gr; g.fill(p, 'evenodd');
  // chamfer into the glass
  g.lineWidth = 22; g.strokeStyle = '#8F8873'; g.beginPath(); g.roundRect(-17, -17, 1954, 1114, 50); g.stroke();
  g.lineWidth = 10; g.strokeStyle = '#2A2722'; g.beginPath(); g.roundRect(-9, -9, 1938, 1098, 44); g.stroke();
  g.lineWidth = 2; g.strokeStyle = 'rgba(255,255,255,0.55)'; g.beginPath(); g.roundRect(-30, -30, 1980, 1140, 62); g.stroke();
  // bottom bezel: LED, vents, two knobs, an embossed model plate
  g.fillStyle = '#3CFF6A'; g.shadowColor = '#3CFF6A'; g.shadowBlur = 16; g.beginPath(); g.arc(1700, 1150, 6, 0, Math.PI * 2); g.fill(); g.shadowBlur = 0;
  for (let i = 0; i < 14; i++) { g.fillStyle = '#9E967F'; g.fillRect(780 + i * 26, 1130, 14, 40); g.fillStyle = '#EFE9D9'; g.fillRect(780 + i * 26, 1170, 14, 2); }
  for (const kx of [1560, 1620]) { g.fillStyle = '#A9A18B'; g.beginPath(); g.arc(kx, 1150, 14, 0, Math.PI * 2); g.fill(); g.fillStyle = '#C8C0AB'; g.beginPath(); g.arc(kx - 2, 1148, 11, 0, Math.PI * 2); g.fill(); }
  g.font = `bold 22px ${SANS}`; g.fillStyle = '#B4AC96'; g.fillText('MV-17', 220, 1158); g.fillStyle = '#F4EFE2'; g.fillText('MV-17', 219, 1157);
  // sticky note on the top-right of the bezel
  g.translate(1745, -150); g.rotate(0.06);
  g.fillStyle = 'rgba(0,0,0,0.18)'; g.fillRect(6, 10, 190, 170);
  const sg = g.createLinearGradient(0, 0, 0, 170); sg.addColorStop(0, '#FFF27A'); sg.addColorStop(1, '#F5E25A'); g.fillStyle = sg; g.fillRect(0, 0, 190, 170);
  g.fillStyle = 'rgba(0,0,0,0.06)'; g.fillRect(0, 0, 190, 26);
  g.font = 'italic 40px "Instrument Serif"'; g.fillStyle = '#1F3B8C'; g.fillText('upload', 20, 82); g.fillText('by 5!!', 34, 128);
  g.restore();
}
function glass(g, t, c) {
  // scanlines, glare, inner vignette, all on the screen glass
  g.save(); g.beginPath(); g.roundRect(0, 0, 1920, 1080, 40); g.clip();
  const pat = g.createPattern(S.scan, 'repeat'); g.fillStyle = pat; g.fillRect(0, 0, 1920, 1080);
  const sx = -300 + (t - 30.9) * 60;
  const gr = g.createLinearGradient(sx, 0, sx + 900, 700); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.45, 'rgba(255,255,255,0.07)'); gr.addColorStop(0.55, 'rgba(255,255,255,0.10)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 1920, 1080);
  const v = g.createRadialGradient(960, 540, 600, 960, 540, 1250); v.addColorStop(0, 'rgba(10,20,30,0)'); v.addColorStop(1, 'rgba(10,20,30,0.22)');
  g.fillStyle = v; g.fillRect(0, 0, 1920, 1080);
  g.restore();
}
function world(g, t) {
  const c = cam(t);
  g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#B9B19C'; g.fillRect(0, 0, W, H);
  g.setTransform(...screenM(c));
  g.drawImage(S.page, 0, 0);
  dynamicPage(g, t);
  drawMooviTable(g, t);
  frontPlane(g, t);
  glass(g, t, c);
  if (c.z < 0.999) drawBezel(g);
  g.setTransform(1, 0, 0, 1, 0, 0);
}

function render(ctx, t, api) {
  if (!S) return;
  if (t < TT) { world(ctx, t); return; }
  // INTERLACED LOAD: the y2k frame arrives in four row passes (GIF interlace: rows 0/8, 4/8, 2/4, 1/2 of 4 px units),
  // each row replicated down until a later pass replaces it; the raw page stays below the pass-1 front.
  const [A, ag] = layer('rw-a'), [B, bg] = layer('rw-b');
  world(ag, t);
  bg.clearRect(0, 0, W, H); api.renderScene('y2k', bg, t);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(A, 0, 0);
  if (t >= T1 - 0.025) { ctx.drawImage(B, 0, 0); return; }
  const u = 4, rowsN = Math.ceil(H / u);
  const fronts = [[TT + 0.0, TT + 0.24], [TT + 0.2, TT + 0.36], [TT + 0.32, TT + 0.47], [TT + 0.42, T1 - 0.03]];
  const passes = [[0, 8, 8], [4, 8, 4], [2, 4, 2], [1, 2, 1]];
  ctx.imageSmoothingEnabled = false;
  for (let p = 0; p < 4; p++) {
    const f = inv(fronts[p][0], fronts[p][1], t) * rowsN; if (f <= 0) break;
    const [st, step, rep] = passes[p];
    for (let r = st; r < rowsN && r < f; r += step) {
      const y = r * u; ctx.drawImage(B, 0, y, W, u, 0, y, W, u);
      if (rep > 1) ctx.drawImage(B, 0, y + u - 1, W, 1, 0, y + u, W, (rep - 1) * u);
    }
    if (p === 0 && f < rowsN) { const fy = Math.floor(f / 8) * 8 * u + 8 * u; ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.fillRect(0, fy, W, 2); }
  }
  ctx.imageSmoothingEnabled = true;
}

export default { t0: T0, t1: T1, setup, render };
