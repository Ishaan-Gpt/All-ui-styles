// maximal/world.js: the baked wallpaper, the two drawn "photos", and the collage UI pieces of 23 Maximalism.
import { clamp, inv, E, spring, rand, rng, noise1, FONT } from '../../core.js';
import { C, pat, star, scallopCircle, tx, F, card, icon, tileOf } from './kit.js';

export const WALL = { x: -260, y: -200, w: 2440, h: 1480 };
export const B = {};
// ---------------------------------------------------------------- bake
export function bakeWorld() {
  if (B.wall) return B;
  // wallpaper room: three papered panels, gold mouldings, a dado rail, a panelled wainscot
  const c = new OffscreenCanvas(WALL.w, WALL.h), g = c.getContext('2d');
  g.translate(-WALL.x, -WALL.y);
  const P1 = 640, P2 = 1290, DADO = 880;
  g.fillStyle = pat('damask', 1); g.fillRect(WALL.x, WALL.y, P1 - WALL.x, DADO - WALL.y);
  g.fillStyle = pat('wave', 1.2); g.fillRect(P1, WALL.y, P2 - P1, DADO - WALL.y);
  g.fillStyle = pat('cheqBig', 1); g.fillRect(P2, WALL.y, WALL.x + WALL.w - P2, DADO - WALL.y);
  // wainscot: deep oxblood panels with a faint damask
  g.fillStyle = '#4E1220'; g.fillRect(WALL.x, DADO, WALL.w, WALL.y + WALL.h - DADO);
  g.globalAlpha = 0.35; g.fillStyle = pat('damask', 0.8); g.fillRect(WALL.x, DADO, WALL.w, WALL.y + WALL.h - DADO); g.globalAlpha = 1;
  for (let x = WALL.x + 40; x < WALL.x + WALL.w; x += 300) {
    g.strokeStyle = 'rgba(0,0,0,0.35)'; g.lineWidth = 3; g.strokeRect(x + 2, DADO + 42, 256, 260);
    g.strokeStyle = 'rgba(255,190,150,0.16)'; g.lineWidth = 2; g.strokeRect(x, DADO + 40, 256, 260);
  }
  // gold mouldings
  const gold = (x0, y0, w, h, vert) => { const gr = vert ? g.createLinearGradient(x0, 0, x0 + w, 0) : g.createLinearGradient(0, y0, 0, y0 + h);
    gr.addColorStop(0, '#8A5A14'); gr.addColorStop(0.3, '#F4D27A'); gr.addColorStop(0.55, '#C9932E'); gr.addColorStop(0.8, '#F8E2A0'); gr.addColorStop(1, '#7A4C10');
    g.fillStyle = gr; g.fillRect(x0, y0, w, h); g.fillStyle = 'rgba(0,0,0,0.3)'; if (vert) g.fillRect(x0 + w, y0, 6, h); else g.fillRect(x0, y0 + h, w, 7); };
  gold(P1 - 9, WALL.y, 18, DADO - WALL.y, true); gold(P2 - 9, WALL.y, 18, DADO - WALL.y, true); gold(WALL.x, DADO - 14, WALL.w, 26, false);
  for (let x = WALL.x; x < WALL.x + WALL.w; x += 22) { g.fillStyle = 'rgba(110,70,10,0.5)'; g.fillRect(x, DADO - 6, 10, 3); }
  B.wall = c;
  // photo 1: a riso sunset
  { const w = 220, h = 210, p = new OffscreenCanvas(w, h), q = p.getContext('2d');
    const sky = q.createLinearGradient(0, 0, 0, h * 0.62); sky.addColorStop(0, '#5B2A86'); sky.addColorStop(0.5, '#FF5E7E'); sky.addColorStop(1, '#FFB347'); q.fillStyle = sky; q.fillRect(0, 0, w, h);
    q.fillStyle = '#FFE066'; q.beginPath(); q.arc(w * 0.5, h * 0.58, 52, Math.PI, 0); q.fill();
    q.fillStyle = '#FF7A59'; for (let i = 0; i < 5; i++) q.fillRect(w * 0.5 - 56, h * 0.58 - 8 - i * 9, 112, 2 + i * 0.8);
    const sea = q.createLinearGradient(0, h * 0.58, 0, h); sea.addColorStop(0, '#2A3FA8'); sea.addColorStop(1, '#141E5C'); q.fillStyle = sea; q.fillRect(0, h * 0.58, w, h);
    q.fillStyle = 'rgba(255,224,102,0.8)'; for (let i = 0; i < 9; i++) { const yy = h * 0.6 + i * 9, ww = 70 - i * 6; q.fillRect(w * 0.5 - ww / 2 + Math.sin(i * 2.1) * 6, yy, ww, 2.4); }
    // palm
    q.fillStyle = '#1A0F2A'; q.beginPath(); q.moveTo(172, h); q.quadraticCurveTo(160, 120, 178, 60); q.lineTo(184, 62); q.quadraticCurveTo(168, 120, 182, h); q.fill();
    for (let i = 0; i < 6; i++) { const a = -Math.PI + i * 0.55 - 0.2; q.beginPath(); q.moveTo(180, 60); q.quadraticCurveTo(180 + Math.cos(a) * 30, 60 + Math.sin(a) * 30 - 12, 180 + Math.cos(a) * 58, 60 + Math.sin(a) * 50 + 14); q.quadraticCurveTo(180 + Math.cos(a) * 30, 60 + Math.sin(a) * 30 - 2, 180, 64); q.fill(); }
    q.fillStyle = pat('halftone', 0.8); q.fillRect(0, 0, w, h);
    q.globalCompositeOperation = 'multiply'; q.fillStyle = 'rgba(255,230,200,0.25)'; q.fillRect(0, 0, w, h); B.sunset = p; }
  // photo 2: still life, a cobalt dotted vase with daisies
  { const w = 300, h = 200, p = new OffscreenCanvas(w, h), q = p.getContext('2d');
    q.fillStyle = C.lilac; q.fillRect(0, 0, w, h); q.fillStyle = pat('gingLilac', 1.4); q.fillRect(0, 128, w, 80);
    q.fillStyle = 'rgba(60,20,90,0.25)'; q.beginPath(); q.ellipse(160, 166, 70, 12, 0, 0, 7); q.fill();
    q.fillStyle = C.emer; for (const [x1, y1, x2, y2] of [[150, 90, 112, 34], [150, 90, 150, 20], [152, 90, 196, 38], [150, 90, 92, 70], [152, 90, 214, 76]]) { q.strokeStyle = C.emer; q.lineWidth = 3.5; q.beginPath(); q.moveTo(x1, y1); q.quadraticCurveTo((x1 + x2) / 2 + 8, (y1 + y2) / 2, x2, y2); q.stroke(); }
    const fl = (x, y, r, pc, cc) => { q.fillStyle = pc; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; q.beginPath(); q.ellipse(x + Math.cos(a) * r * 0.6, y + Math.sin(a) * r * 0.6, r * 0.45, r * 0.22, a, 0, 7); q.fill(); } q.fillStyle = cc; q.beginPath(); q.arc(x, y, r * 0.3, 0, 7); q.fill(); };
    fl(112, 34, 22, C.cream, C.tang); fl(150, 20, 18, C.tomato, C.lemon); fl(196, 38, 24, C.pink, C.tomato); fl(92, 70, 16, C.lemon, C.emer); fl(214, 76, 18, '#fff', C.cobalt);
    q.fillStyle = pat('polka', 0.55); q.beginPath(); q.moveTo(128, 88); q.bezierCurveTo(110, 120, 112, 160, 130, 170); q.lineTo(190, 170); q.bezierCurveTo(208, 160, 210, 120, 192, 88); q.closePath(); q.fill();
    q.strokeStyle = C.ink; q.lineWidth = 2; q.stroke(); q.fillStyle = 'rgba(255,255,255,0.45)'; q.beginPath(); q.ellipse(140, 120, 5, 22, 0.1, 0, 7); q.fill();
    q.fillStyle = pat('halftone', 0.7); q.fillRect(0, 0, w, h); B.vase = p; }
  return B;
}

// ---------------------------------------------------------------- the collage pieces (drawn per frame in world px)
export function nav(g, t) {
  // striped awning under the bar
  g.save(); g.beginPath(); const y0 = 108, n = 44, w = 1800 / n;
  g.moveTo(60, y0); for (let i = 0; i < n; i++) { g.lineTo(60 + i * w, y0 + 22); g.arc(60 + i * w + w / 2, y0 + 22, w / 2, Math.PI, 0, true); } g.lineTo(1860, y0); g.closePath();
  g.fillStyle = 'rgba(40,10,30,0.45)'; g.save(); g.translate(6, 9); g.fill(); g.restore();
  g.fillStyle = C.cream; g.fill(); g.clip();
  g.fillStyle = C.tomato; for (let i = 0; i < n; i += 2) g.fillRect(60 + i * w, y0, w, 60);
  g.fillStyle = 'rgba(0,0,0,0.12)'; g.fillRect(60, y0, 1800, 6); g.restore();
  g.lineWidth = 2.5; g.strokeStyle = C.ink; g.beginPath(); g.moveTo(60, y0); for (let i = 0; i < n; i++) { g.lineTo(60 + i * w, y0 + 22); g.arc(60 + i * w + w / 2, y0 + 22, w / 2, Math.PI, 0, true); } g.lineTo(1860, y0); g.stroke();
  // the bar
  card(g, 50, 28, 1820, 84, 16, C.lemon, { sh: 8 });
  g.save(); g.beginPath(); g.roundRect(50, 28, 1820, 84, 16); g.clip(); g.globalAlpha = 0.18; g.fillStyle = pat('zig', 0.6); g.fillRect(50, 28, 1820, 84); g.restore();
  g.lineWidth = 3; g.strokeStyle = C.ink; g.beginPath(); g.roundRect(50, 28, 1820, 84, 16); g.stroke();
  // logo: MOOVI with stacked shadows + "max" italic
  for (const [dx, col] of [[6, C.cobalt], [3, C.pink]]) tx(g, 'MOOVI', 84 + dx, 92 + dx, F.anton(54), col);
  tx(g, 'MOOVI', 84, 92, F.anton(54), C.tomato); g.lineWidth = 1.6; g.strokeStyle = C.ink; g.font = F.anton(54); g.strokeText('MOOVI', 84, 92);
  tx(g, 'max', 228, 92, F.fr(44, 700), C.cobalt);
  tx(g, 'EST. 23', 316, 62, F.mono(11, 700), C.ink, 'left', 2); tx(g, 'LOUD GOODS', 316, 80, F.mono(11, 700), C.ink, 'left', 2);
  // links
  const L = ['SHOP', 'ZINE', 'BANDSTAND', 'SWAP', 'CLUB']; let x = 520;
  g.font = F.wide(17); g.letterSpacing = '3px';
  for (const s of L) { const w2 = g.measureText(s).width;
    if (s === 'BANDSTAND') { g.fillStyle = C.ink; g.beginPath(); g.roundRect(x - 16 + 3, 50 + 3, w2 + 32, 40, 20); g.fill(); g.fillStyle = C.pink; g.beginPath(); g.roundRect(x - 16, 50, w2 + 32, 40, 20); g.fill(); g.lineWidth = 2.5; g.strokeStyle = C.ink; g.stroke(); }
    g.fillStyle = C.ink; g.fillText(s, x, 77); if (s === 'ZINE') { g.fillStyle = C.tomato; g.beginPath(); g.arc(x + w2 + 8, 58, 5, 0, 7); g.fill(); }
    x += w2 + 62; }
  g.letterSpacing = '0px';
  // search pill
  g.fillStyle = '#FFFDF6'; g.beginPath(); g.roundRect(1300, 48, 300, 44, 22); g.fill(); g.lineWidth = 2.5; g.strokeStyle = C.ink; g.stroke();
  icon(g, 'search', 1330, 71, 0.9); tx(g, 'find something loud', 1352, 77, F.fr(19, 500), '#6B5A6E');
  const cur = (Math.floor(t * 2) % 2 === 0) ? 1 : 0; if (cur) { g.fillStyle = C.ink; g.fillRect(1528, 60, 2, 22); }
  // heart, bag + badge rolling 3 -> 4 on 68.5, avatar
  icon(g, 'heart', 1648, 71, 1.15, C.tomato);
  icon(g, 'bag', 1712, 71, 1.15);
  const r = E.outBack(inv(68.5, 68.75, t)), bs = 1 + 0.35 * Math.sin(Math.PI * clamp(inv(68.5, 68.8, t)));
  g.save(); g.translate(1728, 56); g.scale(bs, bs); g.fillStyle = C.tomato; g.beginPath(); g.arc(0, 0, 12, 0, 7); g.fill(); g.lineWidth = 2; g.strokeStyle = C.ink; g.stroke();
  g.beginPath(); g.arc(0, 0, 12, 0, 7); g.clip(); tx(g, '3', 0, 5 - r * 20, F.sans(15, 800), '#fff', 'center'); tx(g, '4', 0, 25 - r * 20, F.sans(15, 800), '#fff', 'center'); g.restore();
  g.fillStyle = pat('leo', 0.5); g.beginPath(); g.arc(1810, 70, 26, 0, 7); g.fill(); g.lineWidth = 3; g.strokeStyle = C.ink; g.stroke();
  tx(g, 'NK', 1810, 78, F.anton(22), C.cream, 'center');
}

export function polaroid(g, t) {
  g.save(); g.translate(205, 345); g.rotate(-0.12);
  card(g, -135, -165, 270, 318, 4, '#FFFDF6', { sh: 12, lw: 2 });
  g.drawImage(B.sunset, -110, -140, 220, 210);
  g.lineWidth = 1.5; g.strokeStyle = 'rgba(0,0,0,0.25)'; g.strokeRect(-110, -140, 220, 210);
  tx(g, 'Plaza, summer ’83', -104, 118, F.fr(24, 500), C.ink);
  tx(g, 'No. 07', 104, 118, F.mono(12), '#8A7A80', 'right');
  // washi tape corners
  g.fillStyle = 'rgba(255,158,196,0.78)'; g.save(); g.translate(-112, -168); g.rotate(-0.6); g.fillRect(-40, -12, 80, 24); g.fillStyle = 'rgba(255,255,255,0.35)'; for (let i = -36; i < 40; i += 10) g.fillRect(i, -12, 4, 24); g.restore();
  g.restore();
}

export function product(g, t) {
  g.save(); g.translate(380, 545); g.rotate(0.045);
  card(g, -175, -235, 350, 470, 18, C.cream, { sh: 14 });
  g.save(); g.beginPath(); g.roundRect(-155, -215, 310, 206, 10); g.clip(); g.drawImage(B.vase, -155, -215, 310, 206); g.restore();
  g.lineWidth = 2; g.strokeStyle = C.ink; g.beginPath(); g.roundRect(-155, -215, 310, 206, 10); g.stroke();
  // badge on the photo
  g.fillStyle = C.emer; g.beginPath(); g.roundRect(-143, -203, 96, 28, 14); g.fill(); tx(g, 'NEW IN', -95, -184, F.mono(13, 800), C.cream, 'center', 2);
  tx(g, 'Brisk Rose vase', -155, 30, F.frR(30, 700), C.ink);
  tx(g, 'hand thrown · Kelo Studio', -155, 56, F.mono(13, 500), '#6E5A64');
  for (let i = 0; i < 5; i++) { g.fillStyle = i < 4 ? C.tang : 'rgba(23,17,29,0.18)'; star(g, -145 + i * 24, 84, 10, 5, 0.46); g.fill(); }
  tx(g, '4.8  (212)', -20, 90, F.sans(15, 700), C.ink);
  // colour chips
  [C.cobalt, C.tomato, C.emer, C.lemon].forEach((c2, i) => { g.fillStyle = c2; g.beginPath(); g.arc(-142 + i * 30, 122, 10, 0, 7); g.fill(); g.lineWidth = i === 0 ? 3 : 1.5; g.strokeStyle = C.ink; g.stroke(); });
  tx(g, '4 glazes', -18, 127, F.fr(17, 500), C.ink);
  // add to bag: presses on 68.5
  const pr = Math.exp(-Math.max(0, t - 68.5) * 10) * (t > 68.5 ? 1 : 0), d = 6 - 5 * pr;
  g.fillStyle = C.ink; g.beginPath(); g.roundRect(-155 + 6, 158 + 6, 310, 52, 26); g.fill();
  g.fillStyle = C.tomato; g.beginPath(); g.roundRect(-155 + 6 - d, 158 + 6 - d, 310, 52, 26); g.fill(); g.lineWidth = 2.5; g.strokeStyle = C.ink; g.stroke();
  icon(g, 'bag', -84 + 6 - d, 184 + 6 - d, 0.85, '#fff'); tx(g, 'ADD TO BAG', 14 + 6 - d, 192 + 6 - d, F.wide(17), '#fff', 'center', 2);
  g.restore();
  // price tag on a string (swings)
  const sw = 0.18 * Math.sin(t * 3.1) * Math.exp(-0.2 * (t - 67)) + 0.06 * Math.sin(t * 1.7);
  g.save(); g.translate(545, 330); g.strokeStyle = C.ink; g.lineWidth = 1.6; g.beginPath(); g.moveTo(0, 0); g.rotate(sw); g.lineTo(0, 46); g.stroke();
  g.translate(0, 46); g.rotate(0.25);
  g.fillStyle = 'rgba(40,10,30,0.5)'; tag(g, 6, 8); g.fill(); tag(g, 0, 0); g.fillStyle = C.lemon; g.fill(); g.lineWidth = 2; g.strokeStyle = C.ink; g.stroke();
  g.fillStyle = C.ink; g.beginPath(); g.arc(0, 12, 5, 0, 7); g.fill();
  tx(g, '$48', 0, 70, F.anton(40), C.ink, 'center'); tx(g, 'ONLY', 0, 90, F.mono(11, 800), C.tomato, 'center', 2);
  g.restore();
}
function tag(g, dx, dy) { g.beginPath(); g.moveTo(dx, dy); g.lineTo(dx + 38, dy + 22); g.lineTo(dx + 38, dy + 104); g.lineTo(dx - 38, dy + 104); g.lineTo(dx - 38, dy + 22); g.closePath(); }

export function ticket(g, t) {
  g.save(); g.translate(270, 845); g.rotate(-0.05);
  const w = 400, h = 116;
  const shape = (dx, dy) => { g.beginPath(); g.moveTo(-w / 2 + dx, -h / 2 + dy); g.lineTo(w / 2 + dx, -h / 2 + dy); g.lineTo(w / 2 + dx, h / 2 + dy); g.lineTo(-w / 2 + dx, h / 2 + dy); g.closePath();
    for (const sx of [-1, 1]) { g.moveTo(sx * w / 2 + dx + 14, dy); g.arc(sx * w / 2 + dx, dy, 14, 0, 7); } };
  g.fillStyle = 'rgba(40,10,30,0.55)'; shape(10, 12); g.fill('evenodd');
  shape(0, 0); g.fillStyle = C.emer; g.fill('evenodd'); g.lineWidth = 2.5; g.strokeStyle = C.ink; g.stroke();
  g.save(); shape(0, 0); g.clip('evenodd'); g.globalAlpha = 0.16; g.fillStyle = pat('scallop', 0.6); g.fillRect(-w / 2, -h / 2, w, h); g.restore();
  g.setLineDash([6, 6]); g.strokeStyle = C.cream; g.lineWidth = 2; g.beginPath(); g.moveTo(w / 2 - 110, -h / 2 + 8); g.lineTo(w / 2 - 110, h / 2 - 8); g.stroke(); g.setLineDash([]);
  tx(g, 'ADMIT ONE', -w / 2 + 28, -20, F.mono(13, 800), C.lemon, 'left', 3);
  tx(g, 'Kelo Big Band', -w / 2 + 26, 16, F.fr(32, 700), C.cream);
  tx(g, 'SAT 23 NOV · 8PM · PLAZA HALL', -w / 2 + 28, 42, F.mono(11, 600), C.mint, 'left', 1);
  g.save(); g.translate(w / 2 - 55, 0); g.rotate(-Math.PI / 2); tx(g, 'No. 0423', 0, 6, F.mono(15, 800), C.cream, 'center', 2); g.restore();
  g.restore();
}

const TRACKS = [['01', 'Brisk Strut', '3:12'], ['02', 'Tovel Swing', '2:47'], ['03', 'Plaza Shout', '3:58'], ['04', 'Nimo Hop', '2:20']];
export function player(g, t) {
  const x = 1330, y = 176, w = 520, h = 450;
  card(g, x, y, w, h, 22, C.navy, { sh: 14 });
  g.save(); g.beginPath(); g.roundRect(x, y, w, h, 22); g.clip();
  g.fillStyle = pat('cobaltStar', 0.8, t * 14, 0); g.fillRect(x, y, w, 150);
  g.fillStyle = 'rgba(20,32,110,0.35)'; g.fillRect(x, y, w, 150);
  g.fillStyle = C.ink; g.fillRect(x, y + 150, w, 3);
  g.restore();
  g.lineWidth = 3; g.strokeStyle = C.ink; g.beginPath(); g.roundRect(x, y, w, h, 22); g.stroke();
  tx(g, 'NOW ON THE BANDSTAND', x + 28, y + 40, F.mono(13, 800), C.cream, 'left', 3);
  for (const [d, col] of [[5, C.tomato], [2.5, C.ink]]) tx(g, 'SHOUT', x + 26 + d, y + 120 + d, F.anton(82), col);
  tx(g, 'SHOUT', x + 26, y + 120, F.anton(82), C.lemon);
  tx(g, 'chorus!', x + 236, y + 118, F.fr(48, 600), C.pink);
  // big play button with a zigzag rim, pulsing on the beat
  const bp = 1 + 0.06 * Math.exp(-((t * 2) % 1) * 6);
  g.save(); g.translate(x + w - 78, y + 82); g.scale(bp, bp); g.rotate(t * 0.8);
  g.fillStyle = C.ink; scallopCircle(g, 4, 5, 50, 14, 7); g.fill(); g.fillStyle = C.lemon; scallopCircle(g, 0, 0, 50, 14, 7); g.fill(); g.lineWidth = 2.5; g.strokeStyle = C.ink; g.stroke();
  g.rotate(-t * 0.8); g.fillStyle = C.tomato; g.beginPath(); g.arc(0, 0, 34, 0, 7); g.fill(); g.stroke(); icon(g, 'pause', 0, 0, 1.3, '#fff'); g.restore();
  tx(g, 'Kelo Big Band · live from Plaza Hall', x + 28, y + 182, F.fr(19, 500), C.cream);
  TRACKS.forEach(([n, name, d], i) => {
    const ry = y + 206 + i * 50, on = i === 2;
    if (on) { g.fillStyle = C.pink; g.beginPath(); g.roundRect(x + 16, ry, w - 32, 42, 21); g.fill(); g.lineWidth = 2; g.strokeStyle = C.ink; g.stroke(); }
    const col = on ? C.ink : C.cream;
    tx(g, n, x + 36, ry + 27, F.mono(14, 700), on ? C.ink : 'rgba(255,241,214,0.55)');
    tx(g, name, x + 76, ry + 28, F.sans(19, on ? 800 : 600), col);
    if (on) for (let k = 0; k < 4; k++) { const hh = 6 + 16 * Math.abs(Math.sin(t * (6 + k * 1.9) + k)); g.fillStyle = C.ink; g.fillRect(x + 300 + k * 8, ry + 31 - hh, 5, hh); }
    else { g.fillStyle = 'rgba(255,241,214,0.4)'; icon(g, 'heart', x + 330, ry + 21, 0.6, i === 0 ? C.tomato : 'rgba(255,241,214,0.4)'); }
    tx(g, d, x + w - 36, ry + 27, F.mono(14, 600), on ? C.ink : 'rgba(255,241,214,0.7)', 'right');
  });
  // progress
  const pr = 0.36 + 0.05 * (t - 67.5), py = y + h - 32;
  g.fillStyle = 'rgba(255,241,214,0.25)'; g.beginPath(); g.roundRect(x + 28, py - 4, w - 160, 8, 4); g.fill();
  g.fillStyle = C.lemon; g.beginPath(); g.roundRect(x + 28, py - 4, (w - 160) * pr, 8, 4); g.fill();
  g.beginPath(); g.arc(x + 28 + (w - 160) * pr, py, 9, 0, 7); g.fill(); g.lineWidth = 2; g.strokeStyle = C.ink; g.stroke();
  const el = 86 + (t - 67.5); tx(g, `${Math.floor(el / 60)}:${String(Math.floor(el % 60)).padStart(2, '0')} / 3:58`, x + w - 28, py + 6, F.mono(14, 600), C.cream, 'right');
}

export function crowd(g, t) {
  const x = 1388, y = 652, w = 440, h = 132;
  card(g, x, y, w, h, 66, C.pink, { sh: 12 });
  g.save(); g.beginPath(); g.roundRect(x, y, w, h, 66); g.clip(); g.fillStyle = pat('dotsPink', 0.9); g.fillRect(x, y, w, h); g.restore();
  g.lineWidth = 3; g.strokeStyle = C.ink; g.beginPath(); g.roundRect(x, y, w, h, 66); g.stroke();
  // avatar stack
  const AV = ['gingLilac', 'zig', 'leo', 'stripe', 'polka'];
  AV.forEach((p, i) => { const ax = x + 60 + i * 36, ay = y + h / 2, b = Math.max(0, Math.sin(t * 6 - i * 0.9)) * 4;
    g.fillStyle = pat(p, 0.5); g.beginPath(); g.arc(ax, ay - b, 26, 0, 7); g.fill(); g.lineWidth = 3; g.strokeStyle = C.ink; g.stroke(); });
  g.fillStyle = C.cream; g.beginPath(); g.roundRect(x + 236, y + 24, 182, 84, 18); g.fill(); g.lineWidth = 2.5; g.strokeStyle = C.ink; g.stroke();
  const n = 1284 + Math.floor((t - 66.9) * 23);
  tx(g, n.toLocaleString('en-US'), x + 252, y + 70, F.anton(42), C.cobalt);
  tx(g, 'dancing now', x + 254, y + 96, F.fr(18, 600), C.ink);
  g.fillStyle = C.tomato; g.beginPath(); g.arc(x + 400, y + 44, 6 + Math.sin(t * 8), 0, 7); g.fill();
}

export function coupon(g, t) {
  g.save(); g.translate(1680, 880); g.rotate(0.07);
  const w = 330, h = 128;
  g.fillStyle = 'rgba(40,10,30,0.55)'; g.beginPath(); g.roundRect(-w / 2 + 10, -h / 2 + 12, w, h, 8); g.fill();
  g.fillStyle = C.lemon; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 8); g.fill(); g.lineWidth = 2.5; g.strokeStyle = C.ink; g.stroke();
  g.setLineDash([8, 6]); g.lineWidth = 2; g.beginPath(); g.roundRect(-w / 2 + 10, -h / 2 + 10, w - 20, h - 20, 4); g.stroke(); g.setLineDash([]);
  for (const [d, col] of [[4, C.tomato]]) tx(g, '-40%', -w / 2 + 28 + d, 26 + d, F.anton(76), col);
  tx(g, '-40%', -w / 2 + 28, 26, F.anton(76), C.ink);
  tx(g, 'code', 50, -10, F.fr(22, 600), C.ink); tx(g, 'LOUD', 50, 26, F.mono(30, 800), C.cobalt, 'left', 3);
  g.restore();
}

// the type stack under Moovi: "more is" + MOOVI with three stacked offset shadows
export function typeStack(g, t) {
  const k = 1 + 0.02 * Math.exp(-((t * 2) % 1) * 5);
  g.save(); g.translate(960, 980); g.scale(k, k);
  g.font = F.anton(168); g.textAlign = 'center';
  const lay = [[18, C.cobalt], [12, C.tomato], [6, C.lemon]];
  for (const [d, col] of lay) { g.fillStyle = col; g.fillText('MOOVI', d, 60 + d); }
  g.fillStyle = C.cream; g.fillText('MOOVI', 0, 60); g.lineWidth = 3; g.strokeStyle = C.ink; g.strokeText('MOOVI', 0, 60);
  g.save(); g.beginPath(); g.rect(-260, -80, 520, 150); g.clip(); g.globalAlpha = 0.9; g.fillStyle = pat('stripe', 0.5, t * 20, 0); g.globalCompositeOperation = 'source-atop'; g.restore();
  g.textAlign = 'left';
  g.save(); g.translate(-300, -70); g.rotate(-0.09); tx(g, 'more is', 0, 0, F.fr(76, 700), C.ink); tx(g, 'more is', -3, -3, F.fr(76, 700), C.pink); g.restore();
  g.restore();
}

// stickers: [time, x, y, rot, kind]
export const STICK = [[68.0, 700, 262, -0.22, 'new'], [68.5, 610, 650, 0.18, 'heart'], [69.0, 1286, 360, 0.12, 'hi'], [69.5, 1250, 770, -0.16, 'loud']];
export function sticker(g, t, [ts, x, y, rot, kind]) {
  if (t < ts - 0.08) return;
  const k = clamp((t - ts + 0.08) / 0.26), s = kind === 'heart' ? 1 : 1, sc = (1.9 - 0.9 * E.outBack(k)) * s, a = clamp(k * 4);
  g.save(); g.translate(x, y); g.rotate(rot + (1 - E.out(k)) * 0.5); g.scale(sc, sc); g.globalAlpha = a;
  const sh = 9 * E.out(k);
  const body = (dx, dy, fill, border) => {
    g.save(); g.translate(dx, dy);
    if (kind === 'new') star(g, 0, 0, 92, 14, 0.78);
    else if (kind === 'heart') { g.beginPath(); g.moveTo(0, 60); g.bezierCurveTo(-110, -10, -60, -100, 0, -40); g.bezierCurveTo(60, -100, 110, -10, 0, 60); g.closePath(); }
    else if (kind === 'hi') { g.beginPath(); g.ellipse(0, 0, 84, 62, 0, 0, 7); g.moveTo(-40, 50); g.lineTo(-70, 96); g.lineTo(-6, 58); }
    else { scallopCircle(g, 0, 0, 76, 18, 7); }
    if (border) { g.lineWidth = 16; g.strokeStyle = border; g.lineJoin = 'round'; g.stroke(); }
    g.fillStyle = fill; g.fill(); g.restore();
  };
  body(sh, sh * 1.2, 'rgba(40,10,30,0.55)', 'rgba(40,10,30,0.55)');
  body(0, 0, '#FFFDF8', '#FFFDF8');
  const fills = { new: C.tomato, heart: C.pink, hi: C.mint, loud: C.cobalt };
  body(0, 0, kind === 'heart' ? pat('daisy', 0.7) : fills[kind]);
  g.lineWidth = 2.5; g.strokeStyle = C.ink;
  if (kind === 'new') { star(g, 0, 0, 92, 14, 0.78); g.stroke(); tx(g, 'NEW!', 0, 22, F.anton(64), C.lemon, 'center'); g.lineWidth = 1.5; g.font = F.anton(64); g.textAlign = 'center'; g.strokeText('NEW!', 0, 22); g.textAlign = 'left'; }
  else if (kind === 'heart') { g.beginPath(); g.moveTo(0, 60); g.bezierCurveTo(-110, -10, -60, -100, 0, -40); g.bezierCurveTo(60, -100, 110, -10, 0, 60); g.stroke(); }
  else if (kind === 'hi') { g.beginPath(); g.ellipse(0, 0, 84, 62, 0, 0, 7); g.stroke(); tx(g, 'Hi!', 0, 26, F.fr(76, 800), C.ink, 'center'); }
  else { scallopCircle(g, 0, 0, 76, 18, 7); g.stroke(); g.strokeStyle = C.lemon; g.lineWidth = 2; g.setLineDash([4, 5]); g.beginPath(); g.arc(0, 0, 58, 0, 7); g.stroke(); g.setLineDash([]);
    tx(g, '100%', 0, -8, F.mono(18, 800), C.lemon, 'center', 2); tx(g, 'LOUD', 0, 36, F.anton(48), C.cream, 'center', 1); }
  g.restore();
  // impact ring
  const ir = inv(ts, ts + 0.3, t);
  if (ir > 0 && ir < 1) { g.save(); g.translate(x, y); g.strokeStyle = C.cream; g.lineWidth = 6 * (1 - ir); g.globalAlpha = 1 - ir;
    for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 + 0.2, r0 = 110 + 60 * E.out(ir), r1 = r0 + 26; g.beginPath(); g.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); g.lineTo(Math.cos(a) * r1, Math.sin(a) * r1); g.stroke(); } g.restore(); }
}

// a marquee tape: from (x0,y0) at angle a, length L, height h, text scrolling
export function tape(g, t, x0, y0, a, L, h, fill, ink, words, speed, ptn) {
  g.save(); g.translate(x0, y0); g.rotate(a);
  g.fillStyle = 'rgba(40,10,30,0.5)'; g.fillRect(0, 10, L, h);
  g.fillStyle = fill; g.fillRect(0, 0, L, h);
  if (ptn) { g.globalAlpha = 0.22; g.fillStyle = pat(ptn, 0.5, t * speed, 0); g.fillRect(0, 0, L, h); g.globalAlpha = 1; }
  g.fillStyle = C.ink; g.fillRect(0, 0, L, 3); g.fillRect(0, h - 3, L, 3);
  g.beginPath(); g.rect(0, 0, L, h); g.clip();
  g.font = F.anton(h * 0.62); g.letterSpacing = '2px';
  const unit = words.map(w => [w, g.measureText(w).width]); const tot = unit.reduce((s, [, w]) => s + w + h * 0.9, 0);
  let x = -((t * speed) % tot);
  while (x < L) { for (const [w, ww] of unit) { g.fillStyle = ink; g.fillText(w, x, h * 0.73); x += ww + h * 0.25; g.fillStyle = ink; star(g, x + h * 0.2, h / 2, h * 0.2, 4, 0.4); g.fill(); x += h * 0.65; } }
  g.letterSpacing = '0px';
  g.restore();
}

// confetti in the front plane (seeded), avoids the caption corner
const CONF = []; { const r = rng(2323); for (let i = 0; i < 46; i++) CONF.push({ x: r() * 2100 - 90, y: r() * 1200 - 60, s: 6 + r() * 12, k: Math.floor(r() * 4), c: [C.tomato, C.lemon, C.cobalt, C.pink, C.emer, C.tang, C.cream][Math.floor(r() * 7)], ph: r() * 6, v: 40 + r() * 70 }); }
export function confetti(g, t) {
  for (const p of CONF) {
    const y = ((p.y + t * p.v) % 1240) - 80, x = p.x + Math.sin(t * 1.3 + p.ph) * 24;
    if (x < 560 && y > 880) continue;
    if (x > 700 && x < 1220 && y > 120 && y < 820) continue; // keep Moovi clean
    g.save(); g.translate(x, y); g.rotate(t * 2 + p.ph); g.scale(1, Math.cos(t * 3 + p.ph));
    g.fillStyle = p.c;
    if (p.k === 0) g.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2);
    else if (p.k === 1) { g.beginPath(); g.arc(0, 0, p.s / 2.4, 0, 7); g.fill(); }
    else if (p.k === 2) { star(g, 0, 0, p.s / 1.6, 4, 0.4); g.fill(); }
    else { g.strokeStyle = p.c; g.lineWidth = 3.4; g.lineCap = 'round'; g.beginPath(); for (let i = 0; i <= 8; i++) g.lineTo(-p.s + i * p.s / 4, Math.sin(i * 1.6) * 4); g.stroke(); }
    g.restore();
  }
}
