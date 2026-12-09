// 01 NEOBRUTAL (scene 1.5 -> 4.5). Opens film 1. Canvas 2D, a page plane seen through one zooming camera, with
// parallax planes (backdrop 0.8, watermark 0.93, page 1, front stickers 1.08, front tape 1.14).
//
// Five ideas, hero (built 4 + 5):
//  1. A flat landing page, Moovi in the middle. 2. A scrolling landing page. 3. A pricing table.
//  4. A live product page in a chunky browser window, opened wide in a room of other windows; every card is a cut
//     card with a real hard ink shadow. 5. ...and the page is used: cursor hovering, a toggle flipping, a counter
//     ticking, a marquee running, stickers turning.
// Moovi's action (built 5): 1 waves. 2 jumps onto a card. 3 drags a slider. 4 presses a button. 5 waves hi on the
//  wide shot, winds up and PUNCHES the giant "PRESS ME" pill on the beat (3.5): it slams into its own shadow, a
//  PLONK! starburst pops, the counter rolls, and the whole layout springs (staggered by distance from the button).
// Transition out into 02 skeuo [3.9, 4.5) (built 5): 1 crossfade. 2 card flip. 3 the page slides away. 4 the button
//  presses through. 5 CARD-STAMP WINDOWS: six neobrutal cards slam down one after another in a bento layout, each
//  a window onto skeuo at its exact place (thick ink border, hard shadow, impact ticks); then the ink gutters close
//  and the shadows fall to zero exactly on T.
import { W, H, TL, NEXT, ANCHOR, clamp, lerp, inv, smooth, E, bez, kf, spring, logScale, noise1, rand, rng,
  mooviGeom, mooviPath, haloPath, haloRing, drawMooviEyes, grain, layer, FONT } from '../core.js';

const T0 = TL.neobrutal[0], T1 = TL.neobrutal[1], TP = T0 + 2.0, TX = T1 - 0.6; // punch on the beat at 3.5
const INK = '#121015', CREAM = '#FFF3DC', LEMON = '#FFE14D', PINK = '#FF8FC7', MINT = '#7DE3B8', SKY = '#8EC2FF',
  PAPER = '#FFFDF6', ORANGE = '#FF7A45', ICE = '#F7FAFD', ICEB = '#CFE6F7', DEEP = '#8EBEE3';
const WIN = { x: -270, y: -120, w: 2460, h: 1400 };
let P = null; // baked patterns

// ---------------------------------------------------------------- camera
const eA = bez(0.3, 0.35, 0.55, 1);
function cam(t) {
  let z, fx, fy;
  if (t < 3.3) { const k = eA(inv(T0, 3.3, t)); z = logScale(0.62, 0.745, k); fy = lerp(196, 328, k); fx = lerp(948, 985, k); }
  else if (t < TP) { const k = E.inOut(inv(3.3, TP, t)); z = logScale(0.745, 0.732, k); fy = lerp(328, 334, k); fx = 985; }
  else { const k = E.out(inv(TP, 3.95, t)); z = logScale(0.732, 1, k); fy = lerp(334, 540, k); fx = lerp(985, 960, k); }
  const d = t - TP, sh = d > 0 ? Math.exp(-d * 13) : 0;
  return { z, fx, fy, sx: 16 * sh * Math.sin(d * 71), sy: 11 * sh * Math.sin(d * 59 + 1), r: 0.010 * sh * Math.sin(d * 47) };
}
function applyCam(g, c, d = 1, t = 0) {
  const zz = Math.pow(c.z, d), dr = (d - 1) * 260;
  g.setTransform(1, 0, 0, 1, 0, 0); g.translate(960 + c.sx * d, 540 + c.sy * d); g.rotate(c.r); g.scale(zz, zz);
  g.translate(-c.fx + dr * Math.sin(t * 0.9), -c.fy + dr * 0.5 * Math.cos(t * 0.7));
}

// ---------------------------------------------------------------- the layout spring
let TT = 0, SH = 10;
function jumpAt(cx, cy) {
  const dt = TT - TP - 0.03 - Math.hypot(cx - 1600, cy - 570) / 2900;
  return dt > 0 ? Math.exp(-dt * 6.5) * Math.sin(dt * 23) : 0;
}
function lift(g, cx, cy, fn, amp = 46) {
  const j = jumpAt(cx, cy); g.save(); g.translate(cx, cy - amp * j); g.rotate(0.03 * j * (cx < 960 ? -1 : 1));
  g.scale(1 + 0.03 * j, 1 + 0.03 * j); g.translate(-cx, -cy); const s0 = SH; SH = 10 + 16 * Math.max(0, j); fn(j); SH = s0; g.restore();
}

// ---------------------------------------------------------------- drawing kit
function card(g, x, y, w, h, r, fill, sh = SH, lw = 4) {
  if (sh > 0) { g.fillStyle = INK; g.beginPath(); g.roundRect(x + sh, y + sh, w, h, r); g.fill(); }
  g.beginPath(); g.roundRect(x, y, w, h, r); g.fillStyle = fill; g.fill(); g.lineWidth = lw; g.strokeStyle = INK; g.stroke();
}
function tx(g, s, x, y, font, color = INK, align = 'left', ls = 0) {
  g.font = font; g.fillStyle = color; g.textAlign = align; g.letterSpacing = ls + 'px'; g.fillText(s, x, y); g.letterSpacing = '0px';
}
function star(g, x, y, r, n = 5, inner = 0.45, rot = -Math.PI / 2) {
  g.beginPath(); for (let i = 0; i < n * 2; i++) { const a = rot + i * Math.PI / n, rr = i % 2 ? r * inner : r; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.closePath();
}
// one icon grid: 24 px box, 3 px stroke, round caps
function icon(g, name, x, y, s = 1, col = INK) {
  g.save(); g.translate(x, y); g.scale(s, s); g.lineWidth = 3; g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = col; g.fillStyle = col;
  g.beginPath();
  if (name === 'arrow') { g.moveTo(-9, 0); g.lineTo(9, 0); g.moveTo(2, -7); g.lineTo(9, 0); g.lineTo(2, 7); g.stroke(); }
  else if (name === 'play') { g.moveTo(-5, -8); g.lineTo(8, 0); g.lineTo(-5, 8); g.closePath(); g.fill(); g.stroke(); }
  else if (name === 'bolt') { g.moveTo(3, -11); g.lineTo(-7, 2); g.lineTo(0, 2); g.lineTo(-3, 11); g.lineTo(7, -2); g.lineTo(0, -2); g.closePath(); g.fill(); g.stroke(); }
  else if (name === 'check') { g.moveTo(-8, 0); g.lineTo(-2, 6); g.lineTo(9, -7); g.stroke(); }
  else if (name === 'up') { g.moveTo(0, 8); g.lineTo(0, -8); g.moveTo(-6, -2); g.lineTo(0, -8); g.lineTo(6, -2); g.stroke(); }
  else if (name === 'bell') { g.moveTo(-8, 5); g.quadraticCurveTo(-7, -9, 0, -9); g.quadraticCurveTo(7, -9, 8, 5); g.closePath(); g.stroke(); g.beginPath(); g.moveTo(-3, 9); g.lineTo(3, 9); g.stroke(); }
  else if (name === 'star') { star(g, 0, 0, 10, 5, 0.48); g.fill(); g.stroke(); }
  g.restore();
}
function pill(g, x, y, w, h, fill, label, font, col = INK, sh = SH) { card(g, x, y, w, h, h / 2, fill, sh); if (label) tx(g, label, x + w / 2, y + h / 2 + parseInt(font.match(/(\d+)px/)[1]) * 0.36, font, col, 'center'); }

// ---------------------------------------------------------------- setup: patterns
async function setup() {
  const dot = new OffscreenCanvas(28, 28), dg = dot.getContext('2d'); dg.fillStyle = 'rgba(18,16,21,0.22)'; dg.beginPath(); dg.arc(14, 14, 1.7, 0, 7); dg.fill();
  const half = new OffscreenCanvas(10, 10), hg = half.getContext('2d'); hg.fillStyle = DEEP; hg.beginPath(); hg.arc(5, 5, 2.1, 0, 7); hg.fill();
  const bd = new OffscreenCanvas(60, 60), bg = bd.getContext('2d'); bg.fillStyle = 'rgba(255,255,255,0.55)'; bg.beginPath(); bg.arc(15, 15, 4, 0, 7); bg.arc(45, 45, 4, 0, 7); bg.fill();
  const stripe = new OffscreenCanvas(40, 40), sg = stripe.getContext('2d'); sg.fillStyle = 'rgba(18,16,21,0.9)'; sg.beginPath(); sg.moveTo(0, 40); sg.lineTo(20, 40); sg.lineTo(40, 20); sg.lineTo(40, 0); sg.closePath(); sg.fill();
  P = { dot, half, bd, stripe };
}

// ---------------------------------------------------------------- Moovi, a die-cut card character
function moovi(g, t, k) {
  // pose: wave hi on the wide shot, wind up, punch on the beat, spring home
  const wave = 1 - smooth(inv(2.7, 3.05, t));
  const geo = mooviGeom(t, { pose: { wave } });
  const wind = E.inOut(inv(3.08, 3.44, t)), pin = E.in(inv(3.44, TP + 0.02, t)), back = spring(t - 3.62, 3.2, 0.5);
  const idleR = [geo.hands[1].x, geo.hands[1].y];
  let hx = idleR[0], hy = idleR[1];
  if (t > 3.08) {
    const wx = lerp(idleR[0], 34, wind), wy = lerp(idleR[1], -4, wind);
    const px = lerp(wx, 121, pin), py = lerp(wy, -7, pin);
    hx = t < 3.62 ? px : lerp(121, idleR[0], back); hy = t < 3.62 ? py : lerp(-7, idleR[1], back);
  }
  geo.hands[1].x = hx; geo.hands[1].y = hy; geo.arms[1].b = geo.hands[1];
  const lean = -0.075 * wind * (1 - pin) + 0.06 * (t > TP ? Math.exp(-(t - TP) * 6) * Math.cos((t - TP) * 14) : pin);
  const sq = 1 - 0.06 * wind * (1 - pin);
  g.save(); g.translate(ANCHOR.x, ANCHOR.y); g.scale(ANCHOR.s, ANCHOR.s);
  g.translate(0, 58); g.rotate(lean); g.scale(1 / Math.sqrt(sq), sq); g.translate(0, -58);
  const u = 1 / ANCHOR.s, body = mooviPath(geo), hp = haloPath(geo), ring = haloRing(geo), h = geo.halo;
  // speed lines behind the fist
  const sl = inv(3.43, TP, t) * (1 - inv(3.56, 3.66, t));
  if (sl > 0) { g.strokeStyle = INK; g.lineCap = 'round'; g.lineWidth = 5 * u; for (let i = 0; i < 3; i++) { const yy = hy - 10 + i * 10; g.globalAlpha = 1; g.beginPath(); g.moveTo(hx - 22 - 28 * sl, yy); g.lineTo(hx - 22 - 8, yy); g.stroke(); } }
  // hard ink drop shadow (one direction for the whole page)
  g.save(); g.translate(17 * u, 17 * u); g.fillStyle = INK; g.lineJoin = 'round'; g.lineWidth = 13 * u; g.strokeStyle = INK; g.stroke(body); g.fill(body); g.lineWidth = h.T * 2 + 13 * u; g.stroke(ring); g.lineWidth = 13 * u; g.stroke(hp); g.fill(hp); g.restore();
  // halo: outline, then flat fill, knobs shaded with a flat ice crescent
  g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = h.T * 2 + 13 * u; g.stroke(ring); g.lineWidth = 13 * u; g.stroke(hp);
  g.strokeStyle = ICE; g.lineWidth = h.T * 2; g.stroke(ring); g.fillStyle = ICE; g.fill(hp);
  for (const s of h.spokes) { g.save(); g.beginPath(); g.arc(s.x, s.y, h.knob, 0, 7); g.clip(); g.fillStyle = ICEB; g.fillRect(s.x - 9, s.y - 9, 18, 18); g.fillStyle = ICE; g.beginPath(); g.arc(s.x - 2.2, s.y - 2.4, h.knob, 0, 7); g.fill(); g.restore(); }
  g.save(); g.beginPath(); g.arc(h.x, h.y, h.hub, 0, 7); g.fillStyle = LEMON; g.fill(); g.lineWidth = 4 * u; g.strokeStyle = INK; g.stroke(); g.restore();
  // body: outline (stroked fat then covered, so seams vanish), ice fill, flat crescent + halftone screen
  g.lineWidth = 13 * u; g.strokeStyle = INK; g.stroke(body); g.fillStyle = ICE; g.fill(body);
  g.save(); g.clip(body);
  g.fillStyle = ICEB; g.fillRect(-140, -80, 300, 160);
  const pat = g.createPattern(P.half, 'repeat'); pat.setTransform(new DOMMatrix().scale(u, u).rotate(20)); g.fillStyle = pat; g.globalAlpha = 0.75; g.fillRect(-140, -80, 300, 160); g.globalAlpha = 1;
  g.translate(-6.5, -7.5); g.fillStyle = ICE; g.fill(body); g.translate(6.5, 7.5);
  // a printed shine: two white ticks, outlined
  g.restore();
  g.save(); g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = 9 * u; g.beginPath(); g.arc(geo.body.x - 4, geo.body.y + 2, 44, 3.55, 3.95); g.stroke();
  g.strokeStyle = PAPER; g.lineWidth = 4.5 * u; g.stroke(); g.restore();
  drawMooviEyes(g, geo);
  g.restore();
  return { hx, hy };
}

// ---------------------------------------------------------------- the page
function marquee(g, t, y, h, words, fill, col, speed, x0, x1, fs) {
  g.save(); g.beginPath(); g.rect(x0, y, x1 - x0, h); g.fillStyle = fill; g.fill(); g.clip();
  g.font = `800 ${fs}px ${FONT.wide}`; g.letterSpacing = '2px';
  const ws = words.map(w => g.measureText(w).width), unit = ws.reduce((a, b) => a + b + 70, 0);
  const off = ((speed * t) % unit + unit) % unit;
  let x = x0 - off; g.fillStyle = col; g.textAlign = 'left';
  while (x < x1) { for (let i = 0; i < words.length; i++) { if (x + ws[i] > x0 - 50) { g.fillText(words[i], x, y + h / 2 + fs * 0.36); star(g, x + ws[i] + 35, y + h / 2, fs * 0.36, 4, 0.38, 0); g.fill(); } x += ws[i] + 70; } }
  g.letterSpacing = '0px'; g.restore();
  g.lineWidth = 4; g.strokeStyle = INK; g.beginPath(); g.moveTo(x0, y); g.lineTo(x1, y); g.moveTo(x0, y + h); g.lineTo(x1, y + h); g.stroke();
}

function backdrop(g, c, t) {
  g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#FF9DCB'; g.fillRect(0, 0, W, H);
  applyCam(g, c, 0.8, t);
  const pat = g.createPattern(P.bd, 'repeat'); g.fillStyle = pat; g.fillRect(-1600, -900, 5200, 3000);
  // other windows in the room, behind
  card(g, -1150, -560, 760, 560, 26, SKY, 16); card(g, -1150, -560, 760, 60, [26, 26, 0, 0], LEMON, 0);
  for (let i = 0; i < 6; i++) { card(g, -1100, -460 + i * 74, 660 - (i % 3) * 120, 46, 10, i % 2 ? PAPER : MINT, 6, 3); }
  card(g, 2280, -420, 640, 460, 26, MINT, 16); g.save(); g.translate(2600, -190); g.rotate(t * 0.6); star(g, 0, 0, 120, 12, 0.72); g.fillStyle = LEMON; g.fill(); g.lineWidth = 4; g.strokeStyle = INK; g.stroke(); g.restore();
  card(g, 2300, 600, 600, 520, 26, PAPER, 16);
  g.save(); g.translate(-760, 820); g.rotate(-t * 0.4); g.beginPath(); g.arc(0, 0, 190, 0, 7); g.fillStyle = LEMON; g.fill(); g.lineWidth = 4; g.strokeStyle = INK; g.stroke();
  g.beginPath(); for (let a = 0; a < 7; a += 0.1) { const r = 120 + 14 * Math.sin(a * 6); g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.lineWidth = 6; g.stroke(); g.restore();
}

function page(g, c, t) {
  applyCam(g, c, 1, t);
  // window shadow + window + chrome
  g.fillStyle = INK; g.beginPath(); g.roundRect(WIN.x + 26, WIN.y + 26, WIN.w, WIN.h, 30); g.fill();
  g.beginPath(); g.roundRect(WIN.x, WIN.y, WIN.w, WIN.h, 30); g.fillStyle = CREAM; g.fill();
  g.save(); g.clip();
  g.fillStyle = g.createPattern(P.dot, 'repeat'); g.fillRect(WIN.x, WIN.y, WIN.w, WIN.h);
  g.fillStyle = LEMON; g.fillRect(WIN.x, WIN.y, WIN.w, 72); g.fillStyle = INK; g.fillRect(WIN.x, WIN.y + 70, WIN.w, 4);
  [PINK, LEMON, MINT].forEach((col, i) => { g.beginPath(); g.arc(WIN.x + 50 + i * 40, WIN.y + 36, 12, 0, 7); g.fillStyle = col === LEMON ? PAPER : col; g.fill(); g.lineWidth = 3.5; g.strokeStyle = INK; g.stroke(); });
  card(g, 700, WIN.y + 14, 520, 44, 22, PAPER, 0, 3.5); tx(g, 'moovi.loud/new', 960, WIN.y + 44, `600 21px ${FONT.mono}`, INK, 'center');
  card(g, 210, WIN.y + 14, 230, 58, [14, 14, 0, 0], CREAM, 0, 3.5); tx(g, 'Moovi · Home', 236, WIN.y + 50, `700 20px ${FONT.sans}`);
  card(g, 450, WIN.y + 20, 200, 52, [14, 14, 0, 0], '#F5D23E', 0, 3); tx(g, 'Kelo docs', 476, WIN.y + 52, `600 20px ${FONT.sans}`, 'rgba(18,16,21,0.6)');
  // watermark word, behind everything on the page (its own parallax plane)
  g.save(); const zz = Math.pow(c.z, 0.93) / c.z; g.translate(960, 900); g.scale(zz, zz); g.translate(-960 + 14 * Math.sin(t * 0.8), -900);
  g.font = `400 470px ${FONT.display}`; g.letterSpacing = '6px'; g.lineWidth = 4; g.strokeStyle = 'rgba(18,16,21,0.16)'; g.textAlign = 'left'; g.strokeText('MOOVI', 560, 1250); g.letterSpacing = '0px'; g.restore();
  // ---- nav ----
  lift(g, 300, 60, () => {
    g.save(); g.translate(92, 60); g.beginPath(); g.arc(0, 0, 25, 0, 7); g.fillStyle = ICE; g.fill(); g.lineWidth = 4; g.strokeStyle = INK; g.stroke();
    g.fillStyle = INK; g.beginPath(); g.ellipse(-8, 1, 4, 6, 0, 0, 7); g.ellipse(8, 1, 4, 6, 0, 0, 7); g.fill();
    g.beginPath(); g.ellipse(0, -36, 16, 6, 0, 0, 7); g.lineWidth = 4; g.stroke(); g.restore();
    tx(g, 'moovi', 130, 74, `800 40px ${FONT.grot}`, INK, 'left', -1.5);
  });
  const links = ['Work', 'Price', 'Kelo', 'Blog'];
  links.forEach((s, i) => lift(g, 600 + i * 150, 60, () => { if (i === 0) { g.fillStyle = LEMON; g.fillRect(588 + i * 150, 66, 84, 14); } tx(g, s, 594 + i * 150, 72, `700 25px ${FONT.sans}`); }));
  lift(g, 1700, 60, () => {
    icon(g, 'bell', 1480, 60); g.beginPath(); g.arc(1493, 47, 11, 0, 7); g.fillStyle = PINK; g.fill(); g.lineWidth = 3; g.strokeStyle = INK; g.stroke(); tx(g, '3', 1493, 53, `800 15px ${FONT.mono}`, INK, 'center');
    tx(g, 'Log in', 1540, 72, `700 25px ${FONT.sans}`);
    pill(g, 1660, 32, 200, 58, LEMON, 'Get Moovi', `800 24px ${FONT.wide}`, INK, 6);
  });
  // ---- marquee under the nav ----
  marquee(g, t + (t > TP ? 0.9 * (1 - Math.exp(-(t - TP) * 5)) : 0), 118, 56, ['MAKE IT LOUD', 'DROP A CLIP', '12,480 MAKERS', 'SHIP IT TODAY', 'MOOVI V2'], INK, LEMON, 150, WIN.x, WIN.x + WIN.w, 28);
  // ---- left column ----
  lift(g, 200, 238, () => { g.save(); g.translate(200, 236); g.rotate(-0.07); card(g, -104, -25, 208, 50, 25, MINT, 6); tx(g, 'NEW · v2.0', 0, 9, `800 22px ${FONT.wide}`, INK, 'center', 1); g.restore(); });
  lift(g, 330, 330, () => tx(g, 'Make it', 88, 382, `800 150px ${FONT.grot}`, INK, 'left', -6));
  lift(g, 330, 480, (j) => {
    g.save(); g.translate(300, 470); g.rotate(-0.035); card(g, -218, -66, 430, 138, 18, PINK, SH); g.restore();
    tx(g, 'loud.', 98, 520, `800 150px ${FONT.grot}`, INK, 'left', -6);
  });
  lift(g, 330, 600, () => {
    tx(g, 'Drop a clip. Moovi cuts, cues and', 94, 596, `500 27px ${FONT.sans}`);
    tx(g, 'captions it into a loud little film.', 94, 632, `500 27px ${FONT.sans}`);
  });
  const hov = smooth(inv(1.5, 1.7, t)) * (1 - smooth(inv(2.2, 2.35, t)));
  lift(g, 220, 700, () => { card(g, 92, 668, 262, 70, 35, LEMON); tx(g, 'Start free', 120, 713, `800 25px ${FONT.wide}`); icon(g, 'arrow', 318, 703); });
  lift(g, 500, 700, () => {
    const lf = 4 * hov; card(g, 382 - lf, 668 - lf, 236, 70, 35, PAPER, SH + lf);
    if (hov > 0.02) { g.save(); g.globalAlpha = hov; g.lineWidth = 3; g.setLineDash([8, 6]); g.lineDashOffset = -t * 30; g.strokeStyle = INK; g.beginPath(); g.roundRect(372 - lf, 658 - lf, 256, 90, 45); g.stroke(); g.restore(); }
    g.beginPath(); g.arc(426 - lf, 703 - lf, 18, 0, 7); g.fillStyle = PINK; g.fill(); g.lineWidth = 3; g.strokeStyle = INK; g.stroke(); icon(g, 'play', 427 - lf, 703 - lf, 0.7);
    tx(g, 'See demo', 456 - lf, 713 - lf, `800 25px ${FONT.wide}`);
  });
  lift(g, 300, 800, () => {
    const av = [[PINK, 'KE'], [SKY, 'NI'], [LEMON, 'TO'], [MINT, 'BO']];
    av.forEach(([col, s], i) => { g.beginPath(); g.arc(118 + i * 36, 806, 25, 0, 7); g.fillStyle = col; g.fill(); g.lineWidth = 3.5; g.strokeStyle = INK; g.stroke(); tx(g, s, 118 + i * 36, 813, `800 16px ${FONT.mono}`, INK, 'center'); });
    const n = 12480 + (t > TP + 0.05 ? 1 : 0);
    tx(g, n.toLocaleString('en-US') + ' makers', 268, 800, `800 27px ${FONT.wide}`);
    for (let i = 0; i < 5; i++) { g.save(); g.translate(280 + i * 26, 824); star(g, 0, 0, 10, 5, 0.48); g.fillStyle = LEMON; g.fill(); g.lineWidth = 2.5; g.strokeStyle = INK; g.stroke(); g.restore(); }
    tx(g, '4.9 / 5', 418, 831, `600 19px ${FONT.mono}`);
  });
  // ---- centre: the disc Moovi stands in front of ----
  lift(g, 960, 560, () => {
    g.fillStyle = INK; g.beginPath(); g.arc(984, 584, 300, 0, 7); g.fill();
    g.beginPath(); g.arc(960, 560, 300, 0, 7); g.fillStyle = SKY; g.fill(); g.lineWidth = 4; g.strokeStyle = INK; g.stroke();
    g.save(); g.clip(); g.fillStyle = g.createPattern(P.stripe, 'repeat'); g.globalAlpha = 0.1; g.fillRect(600, 200, 800, 800); g.restore();
    g.save(); g.setLineDash([14, 12]); g.lineDashOffset = t * 40; g.lineWidth = 3; g.strokeStyle = INK; g.beginPath(); g.arc(960, 560, 344, 0, 7); g.stroke(); g.restore();
    for (let i = 0; i < 3; i++) { const a = t * 0.7 + i * 2.1, x = 960 + Math.cos(a) * 344, y = 560 + Math.sin(a) * 344; g.beginPath(); g.arc(x, y, 9, 0, 7); g.fillStyle = [LEMON, PINK, MINT][i]; g.fill(); g.lineWidth = 3; g.stroke(); }
  }, 22);
  // ---- right column: stats card ----
  lift(g, 1565, 330, () => {
    card(g, 1300, 196, 530, 272, 22, PAPER);
    tx(g, 'PLAYS TODAY', 1330, 244, `700 18px ${FONT.mono}`, INK, 'left', 2);
    card(g, 1586, 218, 222, 40, 20, CREAM, 0, 3); g.fillStyle = INK; g.beginPath(); g.roundRect(1660, 221, 74, 34, 17); g.fill();
    tx(g, 'D', 1623, 245, `700 17px ${FONT.mono}`, INK, 'center'); tx(g, 'W', 1697, 245, `700 17px ${FONT.mono}`, LEMON, 'center'); tx(g, 'M', 1771, 245, `700 17px ${FONT.mono}`, INK, 'center');
    const plays = 48210 + Math.floor((t - T0) * 23) + (t > TP + 0.05 ? 100 : 0);
    // the number rolls: last digit slides
    g.save(); g.beginPath(); g.rect(1320, 262, 260, 74); g.clip();
    const roll = t > TP ? E.outBack(inv(TP + 0.02, TP + 0.22, t)) : 0;
    tx(g, (plays - (roll < 1 && t > TP ? 0 : 0)).toLocaleString('en-US'), 1326, 326 + (1 - roll) * 0, `800 66px ${FONT.grot}`, INK, 'left', -2);
    g.restore();
    card(g, 1588, 284, 134, 40, 20, MINT, 4, 3); icon(g, 'up', 1610, 304, 0.8); tx(g, '+12.4%', 1626, 312, `700 19px ${FONT.mono}`);
    const days = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
    for (let i = 0; i < 7; i++) {
      const grow = t > TP ? 1 + 0.35 * Math.exp(-(t - TP - i * 0.02) * 5) * Math.max(0, Math.sin((t - TP - i * 0.02) * 16)) : 1;
      const hh = (34 + 58 * (0.5 + 0.5 * noise1(i * 1.7 + t * 0.9, 3))) * grow * (i === 6 ? 1.25 : 1);
      card(g, 1334 + i * 68, 432 - hh, 44, hh, [8, 8, 0, 0], i === 6 ? LEMON : (i === 3 ? PINK : SKY), 0, 3.5);
      tx(g, days[i], 1356 + i * 68, 456, `700 14px ${FONT.mono}`, 'rgba(18,16,21,0.6)', 'center');
    }
  });
  // ---- the giant button ----
  const press = t < TP ? 0 : (t < 3.62 ? 1 : 1 - spring(t - 3.62, 2.6, 0.45));
  lift(g, 1605, 570, () => {
    const o = 14 * clamp(press, -0.3, 1.05), x = 1392 + o, y = 506 + o;
    g.fillStyle = INK; g.beginPath(); g.roundRect(1392 + 14, 506 + 14, 430, 130, 65); g.fill();
    g.beginPath(); g.roundRect(x, y, 430, 130, 65); g.fillStyle = press > 0.5 ? '#F5CF2A' : LEMON; g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke();
    g.save(); g.beginPath(); g.roundRect(x + 18, y + 14, 394, 30, 15); g.fillStyle = 'rgba(255,255,255,0.45)'; g.fill(); g.restore();
    tx(g, 'PRESS ME', x + 250, y + 86, `900 56px ${FONT.wide}`, INK, 'center', 1); icon(g, 'bolt', x + 62, y + 65, 1.5);
  }, 30);
  // doodle arrow + note
  lift(g, 1300, 470, () => {
    g.save(); g.lineCap = 'round'; g.lineJoin = 'round'; g.lineWidth = 4; g.strokeStyle = INK; g.beginPath(); g.moveTo(1238, 452); g.bezierCurveTo(1270, 410, 1350, 420, 1380, 488); g.stroke();
    g.beginPath(); g.moveTo(1363, 478); g.lineTo(1382, 492); g.lineTo(1392, 470); g.stroke(); g.restore();
    tx(g, 'press it!', 1180, 436, `italic 400 34px ${FONT.serif}`, INK, 'left');
  });
  // chips
  [['Loud', PINK], ['Fast', MINT], ['Kind', SKY], ['+3', PAPER]].forEach(([s, col], i) => lift(g, 1350 + i * 125, 710, () => { pill(g, 1300 + i * 128, 686, s === '+3' ? 80 : 112, 48, col, s, `800 21px ${FONT.wide}`, INK, 5); }));
  // toggle card
  const on = clamp(spring(t - 2.45, 3.0, 0.42), 0, 1.2);
  lift(g, 1565, 830, () => {
    card(g, 1300, 776, 530, 112, 20, PAPER);
    card(g, 1324, 798, 66, 66, 14, LEMON, 0, 3.5); icon(g, 'bolt', 1357, 831, 1.2);
    tx(g, 'Auto-loud', 1410, 828, `800 28px ${FONT.wide}`); tx(g, 'Boost every cut', 1410, 860, `500 21px ${FONT.sans}`, 'rgba(18,16,21,0.7)');
    const tw0 = 1704, kx = lerp(tw0 + 22, tw0 + 82, on);
    card(g, tw0, 810, 104, 44, 22, on > 0.5 ? MINT : CREAM, 0, 3.5);
    g.beginPath(); g.arc(kx, 832, 15, 0, 7); g.fillStyle = PAPER; g.fill(); g.lineWidth = 3.5; g.strokeStyle = INK; g.stroke();
    if (on > 0.5) icon(g, 'check', tw0 + 30, 832, 0.6);
  });
  g.restore(); // window clip
}

function front(g, c, t, hand) {
  applyCam(g, c, 1.12, t);
  // starburst sticker, turning
  g.save(); g.translate(708, 252); g.scale(0.78, 0.78); g.rotate(0.25 * Math.sin(t * 1.6) + (t > TP ? 0.6 * Math.exp(-(t - TP) * 4) * Math.sin((t - TP) * 18) : 0));
  g.fillStyle = INK; star(g, 8, 8, 86, 14, 0.78); g.fill(); star(g, 0, 0, 86, 14, 0.78); g.fillStyle = LEMON; g.fill(); g.lineWidth = 4; g.strokeStyle = INK; g.stroke();
  tx(g, '100%', 0, -4, `900 34px ${FONT.wide}`, INK, 'center'); tx(g, 'LOUD', 0, 28, `800 22px ${FONT.mono}`, INK, 'center', 3); g.restore();
  // smiley
  g.save(); g.translate(690, 880); g.rotate(-0.2 + 0.15 * Math.sin(t * 2.2)); g.fillStyle = INK; g.beginPath(); g.arc(7, 7, 46, 0, 7); g.fill();
  g.beginPath(); g.arc(0, 0, 46, 0, 7); g.fillStyle = PINK; g.fill(); g.lineWidth = 4; g.stroke();
  g.fillStyle = INK; g.beginPath(); g.ellipse(-14, -9, 5, 9, 0, 0, 7); g.ellipse(14, -9, 5, 9, 0, 0, 7); g.fill();
  g.beginPath(); g.arc(0, 4, 22, 0.35, Math.PI - 0.35); g.lineWidth = 5; g.lineCap = 'round'; g.stroke(); g.restore();
  // PLONK! on impact
  const pk = E.outBack(inv(TP - 0.01, TP + 0.14, t)) * (1 - E.in(inv(3.82, 3.94, t)));
  if (pk > 0.001) {
    g.save(); g.translate(1176, 828); g.rotate(-0.12 + 0.05 * Math.sin(t * 30) * Math.exp(-(t - TP) * 6)); g.scale(pk, pk);
    g.fillStyle = INK; star(g, 9, 9, 92, 16, 0.66); g.fill(); star(g, 0, 0, 92, 16, 0.66); g.fillStyle = ORANGE; g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke();
    star(g, 0, 0, 60, 16, 0.75); g.fillStyle = LEMON; g.fill(); g.stroke();
    tx(g, 'PLONK!', 0, 12, `900 33px ${FONT.wide}`, INK, 'center', 1); g.restore();
  }
  // the cursor
  const cxp = kf(t, [[T0, 520], [2.2, 560], [2.42, 1752, E.inOut], [2.9, 1760], [3.3, 1880, E.inOut]]);
  const cyp = kf(t, [[T0, 724], [2.2, 716], [2.42, 846, E.inOut], [2.9, 850], [3.3, 990, E.inOut]]);
  const clk = Math.exp(-Math.abs(t - 2.45) * 30);
  g.save(); g.translate(cxp, cyp); g.scale(1 - 0.15 * clk, 1 - 0.15 * clk); g.rotate(-0.12);
  const ar = new Path2D('M0 0 L0 44 L11 33 L20 52 L28 48 L19 30 L34 30 Z');
  g.translate(5, 5); g.fillStyle = INK; g.fill(ar); g.translate(-5, -5); g.fillStyle = PAPER; g.fill(ar); g.lineWidth = 3.5; g.lineJoin = 'round'; g.strokeStyle = INK; g.stroke(ar); g.restore();
  if (clk > 0.05) { g.save(); g.strokeStyle = INK; g.lineWidth = 4; g.lineCap = 'round'; g.globalAlpha = clk; for (let i = 0; i < 3; i++) { const a = -2.4 + i * 0.7; g.beginPath(); g.moveTo(cxp + Math.cos(a) * 20, cyp + Math.sin(a) * 20); g.lineTo(cxp + Math.cos(a) * 36, cyp + Math.sin(a) * 36); g.stroke(); } g.restore(); }
  // the foreground tape (faster plane)
  applyCam(g, c, 1.22, t);
  g.save(); g.translate(1300, 985); g.rotate(-0.06); g.fillStyle = INK; g.fillRect(-760 + 8, -32 + 8, 1900, 64);
  g.translate(0, 0); marquee(g, -t, -32, 64, ['NEW', 'LOUD', 'FRESH CUT', 'NEW'], PINK, INK, 170, -760, 1140, 30); g.restore();
  // oversized stickers on the nearest plane, cropped by the frame (the lens is close to them)
  applyCam(g, c, 1.38, t);
  const pop = E.outBack(inv(TP + 0.06, TP + 0.26, t)), pop2 = E.outBack(inv(TP + 0.12, TP + 0.32, t));
  if (pop > 0.001) {
  g.save(); g.translate(1975, -30); g.scale(pop, pop); g.rotate(t * 0.35); g.fillStyle = INK; star(g, 14, 14, 170, 12, 0.74); g.fill(); star(g, 0, 0, 170, 12, 0.74); g.fillStyle = LEMON; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke();
  g.beginPath(); g.arc(0, 0, 96, 0, 7); g.fillStyle = PINK; g.fill(); g.stroke(); g.restore();
  g.save(); g.translate(2010, 1110); g.scale(pop2, pop2); g.fillStyle = INK; g.beginPath(); g.arc(16, 16, 165, 0, 7); g.fill(); g.beginPath(); g.arc(0, 0, 165, 0, 7); g.fillStyle = MINT; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke();
  g.fillStyle = g.createPattern(P.stripe, 'repeat'); g.globalAlpha = 0.14; g.beginPath(); g.arc(0, 0, 160, 0, 7); g.fill(); g.globalAlpha = 1; g.restore();
  }
}

// ---------------------------------------------------------------- transition: card-stamp windows
const CARDS = [ // x, y, w, h, order, locked (content held still: the centre card carries the whole of Moovi)
  [1360, 0, 560, 620, 0, 0], [0, 0, 640, 520, 1, 0], [1360, 620, 560, 460, 2, 0], [0, 520, 640, 560, 3, 0],
  [640, 0, 720, 1080, 4, 1]];
const TILT = [0.06, -0.05, -0.04, 0.05, -0.02];
function stamp(ctx, t, api) {
  const [nc, ng] = layer('nb-next'); ng.clearRect(0, 0, W, H); api.renderScene(NEXT.neobrutal, ng, t);
  const close = E.out(inv(4.235, 4.33, t));
  if (close >= 1) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(nc, 0, 0); return; }
  const gut = 9 * (1 - close), bw = 5 * (1 - close), rad = 20 * (1 - close);
  if (t >= 4.235) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(nc, 0, 0); ctx.restore(); } // all landed: gutters open onto skeuo, never back onto the page
  for (const [x, y, w, h, o, locked] of CARDS) {
    const ti = TX + 0.02 + o * 0.05; if (t < ti) continue;
    const k = E.in(inv(ti, ti + 0.1, t)), post = t - ti - 0.1;
    const bump = post > 0 ? Math.exp(-post * 16) * Math.cos(post * 38) : 0;
    const s = lerp(1.17, 1, k) * (1 - 0.018 * bump), rot = TILT[o] * (1 - k), lx = -40 * (1 - k), ly = -70 * (1 - k);
    const sh = lerp(36, 12, k) * (1 - close);
    const rx = x + gut, ry = y + gut, rw = w - 2 * gut, rh = h - 2 * gut;
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.translate(x + w / 2 + lx, y + h / 2 + ly); ctx.rotate(rot); ctx.scale(s, s); ctx.translate(-(x + w / 2), -(y + h / 2));
    if (sh > 0.3) { ctx.fillStyle = INK; ctx.beginPath(); ctx.roundRect(rx + sh, ry + sh, rw, rh, rad); ctx.fill(); }
    ctx.save(); ctx.beginPath(); ctx.roundRect(rx, ry, rw, rh, rad); ctx.clip();
    if (locked) { ctx.setTransform(1, 0, 0, 1, 0, 0); }
    ctx.drawImage(nc, 0, 0); ctx.restore();
    if (bw > 0.2) { ctx.lineWidth = bw; ctx.strokeStyle = INK; ctx.beginPath(); ctx.roundRect(rx, ry, rw, rh, rad); ctx.stroke(); }
    // impact ticks at two corners just after landing
    const tick = post > 0 ? 1 - inv(0, 0.11, post) : 0;
    if (tick > 0 && bw > 0.5) {
      ctx.lineCap = 'round'; ctx.lineWidth = 5; ctx.strokeStyle = INK;
      for (const [cx2, cy2, sx, sy] of [[rx, ry, -1, -1], [rx + rw, ry + rh, 1, 1]]) {
        if (cx2 < 30 && cy2 > 900) continue;
        for (let i = 0; i < 3; i++) { const a = Math.atan2(sy, sx) + (i - 1) * 0.5, r0 = 14 + 26 * (1 - tick); ctx.beginPath(); ctx.moveTo(cx2 + Math.cos(a) * r0, cy2 + Math.sin(a) * r0); ctx.lineTo(cx2 + Math.cos(a) * (r0 + 22 * tick), cy2 + Math.sin(a) * (r0 + 22 * tick)); ctx.stroke(); }
      }
    }
    ctx.restore();
  }
}

// ---------------------------------------------------------------- render
function render(ctx, t, api) {
  if (!P) return;
  TT = t; SH = 10;
  const c = cam(t);
  ctx.save();
  backdrop(ctx, c, t);
  page(ctx, c, t);
  applyCam(ctx, c, 1, t);
  const hand = moovi(ctx, t);
  front(ctx, c, t, hand);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  grain(ctx, t, 0.05, 11);
  ctx.restore();
  if (t >= TX && api) stamp(ctx, t, api);
}

export default { t0: T0, t1: T1, setup, render };
