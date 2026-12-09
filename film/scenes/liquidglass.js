// 08 / 100 Liquid glass, t 22.5 -> 25.5 (out to 09 elevation in [24.9, 25.5)). Canvas 2D content + one WebGL2 lens pass.
// A travel-photo app over a dusk lagoon. Every control (back button, action capsule, segmented control, mini player,
// tide widget, tab bar, search orb, floating beads) is thick liquid glass: a slab with a flat top and a round bevel
// that bends the photo and the scrolling content under it, with dispersion, a specular rim, an inner border and a
// soft shadow; neighbours merge like liquid (smooth union). Moovi is the thickest lens in the UI: a glass dome that
// magnifies the sunset at his centre and wraps the world round his rim; his halo wheel is glass; his ink eyes float in.
//
// Five ideas, hero: 1 a lock screen with glass widgets. 2 a glass music player. 3 Moovi behind a glass pane. 4 a travel
//  photo app with glass controls over a dusk lagoon. 5 (BUILT) 4, and Moovi is the thickest lens in the UI, standing in
//  the photo, everything bending through him while the content scrolls beneath.
// Moovi's action: 1 waves. 2 taps a button. 3 swims. 4 presses play. 5 (BUILT) reaches out: his ball hand merges into the
//  mini player like two drops; he pulls back, a liquid neck stretches and snaps, the pill wobbles; then he flexes (his
//  lens swells, the halo ticks fast, a glint sweeps every pane).
// Transition out: 1 shatter (cliche). 2 zoom through his lens. 3 frost to paper. 4 a capsule expands to fill. 5 (BUILT)
//  a solid glass rod rolls across the frame left to right: behind it the paper world, inside it the seam refracted
//  (flipped and squeezed), its shadow and specular lines riding along.
import { W, H, TL, NEXT, ANCHOR, clamp, lerp, inv, smooth, E, bez, kf, spring, rand, noise1, grain, layer, mooviGeom, mooviLife, haloAngle, drawMooviEyes, logScale, FONT } from '../core.js';
import { bakePhoto, PW, PH } from './liquidglass/photo.js';
import { initLens, drawLens } from './liquidglass/lens.js';

const T0 = TL.liquidglass[0], T1 = TL.liquidglass[1], TX = T1 - 0.6;   // 22.5, 25.5, 24.9
const MERGE = 23.25, SNAP = 23.86, FLEX = 24.0;
const NX = NEXT.liquidglass;
let S = null;
const AX = ANCHOR.x, AY = ANCHOR.y, PPU = ANCHOR.s;

// ---------------- setup ----------------
async function setup() {
  const photo = bakePhoto();
  // thumbnails: crops of the lagoon in other lights, each a rounded photo with a caption
  const thumbs = [];
  const looks = [['Pier', 0, 0.0], ['Reef', 0.5, 0.25], ['Dune', -0.3, 0.1], ['Kelp', 0.8, 0.35], ['Isle', 0.2, 0.05], ['Cove', -0.6, 0.2], ['Mira', 0.35, 0.15], ['Tolo', -0.1, 0.3]];
  looks.forEach(([name, hue, dark], i) => {
    const w = 172, h = 214, c = new OffscreenCanvas(w, h), g = c.getContext('2d');
    g.save(); g.beginPath(); g.roundRect(0, 0, w, h, 30); g.clip();
    const sx = 200 + i * 240, sy = 480 + (i % 3) * 60;
    g.drawImage(photo, sx, sy, 300, 373, 0, 0, w, h);
    g.globalCompositeOperation = 'color'; g.fillStyle = `hsla(${200 + hue * 120},60%,50%,${0.25 + 0.2 * Math.abs(hue)})`; g.fillRect(0, 0, w, h);
    g.globalCompositeOperation = 'source-over';
    const sh = g.createLinearGradient(0, h * 0.5, 0, h); sh.addColorStop(0, 'rgba(10,8,30,0)'); sh.addColorStop(1, `rgba(10,8,30,${0.55 + dark})`); g.fillStyle = sh; g.fillRect(0, 0, w, h);
    g.font = `600 22px ${FONT.sans}`; g.fillStyle = '#fff'; g.fillText(name, 16, h - 20);
    g.font = `500 15px ${FONT.sans}`; g.fillStyle = 'rgba(255,255,255,0.7)'; g.fillText(`${3 + i * 2} photos`, 16, h - 46 + 4);
    g.restore();
    g.strokeStyle = 'rgba(255,255,255,0.22)'; g.lineWidth = 1; g.beginPath(); g.roundRect(0.5, 0.5, w - 1, h - 1, 30); g.stroke();
    thumbs.push(c);
  });
  const vig = new OffscreenCanvas(W, H), vg = vig.getContext('2d'), vr = vg.createRadialGradient(W / 2, H * 0.5, H * 0.38, W / 2, H / 2, H * 1.05);
  vr.addColorStop(0, 'rgba(8,6,24,0)'); vr.addColorStop(1, 'rgba(8,6,24,0.38)'); vg.fillStyle = vr; vg.fillRect(0, 0, W, H);
  S = { photo: await createImageBitmap(photo), thumbs: await Promise.all(thumbs.map(c => createImageBitmap(c))), vig };
  initLens(1.25);
  { const [, wg] = layer('lg-warm'); renderLG(wg, T0); renderLG(wg, TX + 0.1); } // first-use costs (texture alloc, shader) paid here
}

// ---------------- motion ----------------
const camK = (t) => bez(0.4, 0.05, 0.3, 1)(inv(T0 - 0.6, T1, t));
const tabX = (i) => 915 - 315 + 157.5 * (i + 0.5);
function dropX(t) { return kf(t, [[22.7, tabX(0)], [23.08, tabX(1), bez(0.5, 0, 0.2, 1)], [24.45, tabX(1)], [24.82, tabX(2), bez(0.5, 0, 0.2, 1)]]); }
function mooviState(t) {
  const reachIn = bez(0.4, 0, 0.2, 1)(inv(22.88, MERGE + 0.05, t)), pullBack = bez(0.5, 0, 0.3, 1)(inv(23.45, 23.98, t));
  const point = reachIn * (1 - pullBack);
  const reach = point;                                     // extra hand travel (units) into the pill at full point
  const flex = Math.sin(Math.PI * clamp((t - FLEX) / 0.45)) ** 2;
  let halo = haloAngle(t, 1);
  for (const s of [24.04, 24.16, 24.28, 24.4]) halo += (Math.PI / 4) * E.outBack(inv(s, s + 0.11, t));
  return { pose: { point }, reach, flex, halo };
}
function mooviPx(t, st) {
  const g = mooviGeom(t, { pose: st.pose, halo: st.halo, life: mooviLife(t, 8) }), s = PPU, sw = 1 + 0.035 * st.flex;
  const P = (q) => ({ x: AX + q.x * s, y: AY + q.y * s });
  g.hands[1].x += 12 * st.reach; g.hands[1].y += 2 * st.reach;
  const h = g.halo;
  return {
    g,
    body: { ...P(g.body), rx: g.body.rx * s * sw, ry: g.body.ry * s * sw }, feet: g.feet.map(P),
    arms: g.arms.map((a, i) => ({ a: P(a.a), b: P(g.hands[i]) })), footR: 10 * s, armR: 7.2 * s, handR: 10 * s, ppu: s,
    halo: { ...P(h), R: h.R * s, T: h.T * s, tilt: h.tilt, roll: h.roll, knob: h.knob * s, spoke: h.spoke * 0.5 * s, hub: h.hub * s, spokes: h.spokes.map(P) },
  };
}

// ---------------- content (under the glass) ----------------
function drawContent(g, t) {
  const k = camK(t);
  // photo plane: slow log push + pan
  const zp = logScale(1, 1.06, k), px = 30 * k;
  g.save(); g.translate(AX, AY); g.scale(zp, zp); g.translate(-AX + px, -AY);
  g.drawImage(S.photo, (W - PW) / 2, (H - PH) / 2 - 10, PW, PH); g.restore();
  // content plane
  const zc = logScale(1, 1.1, k), cx = -24 * k;
  g.save(); g.translate(AX, AY); g.scale(zc, zc); g.translate(-AX + cx, -AY);
  g.save(); g.shadowColor = 'rgba(20,10,40,0.35)'; g.shadowBlur = 24; g.shadowOffsetY = 4;
  g.font = `700 150px ${FONT.sans}`; g.letterSpacing = '-5px'; g.fillStyle = 'rgba(255,255,255,0.96)'; g.fillText('Lumo Bay', 104, 346);
  g.font = `500 30px ${FONT.sans}`; g.letterSpacing = '0px'; g.fillStyle = 'rgba(255,255,255,0.82)'; g.fillText('Sat 14   ·   7:42 PM   ·   21°', 112, 398);
  g.font = `650 28px ${FONT.sans}`; g.fillStyle = 'rgba(255,255,255,0.95)'; g.fillText('Moments', 112, 612);
  g.font = `500 22px ${FONT.sans}`; g.fillStyle = 'rgba(255,255,255,0.6)'; g.fillText('24 new', 242, 612);
  g.restore();
  // moments row scrolling left beneath everything
  const scroll = 192 * (E.inOut(inv(22.95, 23.45, t)) + E.inOut(inv(24.3, 24.8, t)));
  // (a clipped carousel: it fades out at its right edge before reaching Moovi)
  const [rc, rg] = layer('lg-row', 640, 300); rg.clearRect(0, 0, 640, 300);
  for (let i = 0; i < 8; i++) {
    let x = 16 + i * 192 - scroll; const L = 8 * 192; x = ((x + 400) % L + L) % L - 400;
    if (x > 640 || x < -200) continue;
    const out = clamp((16 - x) / 192), sc = 1 - 0.18 * out, xd = 16 + Math.max(0, x - 16) - 26 * out;
    if (out >= 0.98) continue;
    rg.save(); rg.globalAlpha = 1 - out; rg.shadowColor = 'rgba(10,6,30,0.45)'; rg.shadowBlur = 24; rg.shadowOffsetY = 10;
    rg.translate(xd + 86, 137); rg.scale(sc, sc); rg.drawImage(S.thumbs[i], -86, -107); rg.restore();
  }
  rg.globalCompositeOperation = 'destination-out';
  const fo = rg.createLinearGradient(500, 0, 640, 0); fo.addColorStop(0, 'rgba(0,0,0,0)'); fo.addColorStop(1, 'rgba(0,0,0,1)'); rg.fillStyle = fo; rg.fillRect(500, 0, 140, 300);
    rg.globalCompositeOperation = 'source-over';
  g.drawImage(rc, 96, 610);
  // page dots under the carousel
  for (let i = 0; i < 5; i++) { g.fillStyle = i === Math.round(scroll / 192) % 5 ? 'rgba(255,255,255,0.95)' : 'rgba(255,255,255,0.4)'; g.beginPath(); g.arc(112 + i * 18, 884, 4, 0, Math.PI * 2); g.fill(); }
  g.restore();
}

// ---------------- glass state ----------------
function glassEls(t, st) {
  const k = camK(t), zg = logScale(1, 1.025, k);
  const X = (x) => AX + (x - AX) * zg, Y = (y) => AY + (y - AY) * zg;
  // droplet: stretches with speed
  const dx = dropX(t), v = (dropX(t + 0.01) - dropX(t - 0.01)) / 0.02;
  const dhx = 72 + Math.min(80, Math.abs(v) * 0.05), dhy = 42 - Math.min(9, Math.abs(v) * 0.006);
  // player pill: pulled toward the hand while merged, wobbles after the snap
  const pull = smooth(inv(MERGE - 0.1, MERGE + 0.15, t)) * (1 - smooth(inv(23.6, SNAP, t)));
  const wob = t > SNAP ? Math.exp(-(t - SNAP) * 5) * Math.sin((t - SNAP) * 2 * Math.PI * 3.2) : 0;
  const ppx = 1545 - 14 * pull - 8 * wob, phx = 255 + 14 * pull + 10 * wob, phy = 70 - 6 * wob;
  // search orb merges into the bar and splits
  const ox = kf(t, [[24.3, 1334], [24.52, 1294, bez(0.5, 0, 0.3, 1)], [24.62, 1294], [24.9, 1336, E.outBack]]);
  const fl = (i, a = 10, f = 0.5) => [noise1(t * f, 50 + i) * a, noise1(t * f, 70 + i) * a];
  const b1 = fl(1), b2 = fl(2, 8), b3 = fl(3, 12), b4 = fl(4, 6);
  const el = (cx, cy, hx, hy, r, bev, fr, tn) => [X(cx), Y(cy), hx * zg, hy * zg, r * zg, bev * zg, fr, tn];
  return { zg, X, Y, ox, dx, pull, wob, ppx, els: [
    el(dx, 980, dhx, dhy, dhy, 22, 0, 0),                  // 0 selection droplet (lens over the bar)
    el(118, 104, 50, 50, 50, 30, 0.35, 0.05),              // 1 back
    el(1695, 104, 138, 50, 50, 30, 0.35, 0.05),            // 2 actions
    el(335, 470, 225, 38, 38, 26, 0.25, 0.04),             // 3 segmented
    el(ppx, 540, phx, phy, phy, 36, 0.05, 0.05),           // 4 player
    el(1565, 760, 235, 104, 50, 34, 0.75, 0.08),           // 5 tide widget (frosted)
    el(915, 980, 315, 52, 52, 30, 0.3, 0.05),              // 6 tab bar
    el(ox, 980, 52, 52, 52, 30, 0.3, 0.05),                // 7 search orb
    el(652 + b1[0], 548 + b1[1], 22, 22, 22, 22, 0, 0.02), // 8.. beads
    el(1236 + b2[0], 318 + b2[1], 15, 15, 15, 15, 0, 0.02),
    el(1268 + b3[0], 846 + b3[1], 19, 19, 19, 19, 0, 0.02),
    el(668 + b4[0], 140 + b4[1], 11, 11, 11, 11, 0, 0.02),
  ] };
}

// ---------------- 2D chrome on top of the glass (labels, icons) ----------------
function ui(g, t, G) {
  const { X, Y, zg } = G;
  g.save(); g.translate(AX, AY); g.scale(zg, zg); g.translate(-AX, -AY);
  g.shadowColor = 'rgba(15,8,35,0.35)'; g.shadowBlur = 10; g.shadowOffsetY = 2;
  const W1 = 'rgba(255,255,255,0.97)', W2 = 'rgba(255,255,255,0.72)';
  const stroke = (w = 3.2, c = W1) => { g.lineWidth = w; g.strokeStyle = c; g.lineCap = 'round'; g.lineJoin = 'round'; };
  const txt = (s, x, y, f, c = W1, al = 'left') => { g.font = f; g.fillStyle = c; g.textAlign = al; g.fillText(s, x, y); };
  // back chevron
  stroke(4); g.beginPath(); g.moveTo(128, 84); g.lineTo(106, 104); g.lineTo(128, 124); g.stroke();
  // actions: share, heart, more
  stroke(3.2); g.beginPath(); g.roundRect(1597, 96, 30, 28, 7); g.moveTo(1612, 112); g.lineTo(1612, 80); g.moveTo(1602, 89); g.lineTo(1612, 79); g.lineTo(1622, 89); g.stroke();
  g.beginPath(); g.moveTo(1695, 122); g.bezierCurveTo(1672, 106, 1676, 84, 1690, 88); g.quadraticCurveTo(1694, 89, 1695, 95); g.quadraticCurveTo(1696, 89, 1700, 88); g.bezierCurveTo(1714, 84, 1718, 106, 1695, 122); g.closePath();
  const lk = smooth(inv(24.1, 24.25, t)); if (lk > 0) { g.fillStyle = `rgba(255,120,150,${lk})`; g.fill(); } g.stroke();
  g.fillStyle = W1; for (const dx of [-11, 0, 11]) { g.beginPath(); g.arc(1780 + dx, 104, 3.6, 0, Math.PI * 2); g.fill(); }
  // segmented control
  g.save(); g.shadowColor = 'transparent'; g.fillStyle = 'rgba(255,255,255,0.2)'; g.beginPath(); g.roundRect(266, 440, 140, 60, 30); g.fill(); g.restore();
  txt('Day', 185, 479, `600 24px ${FONT.sans}`, W2, 'center'); txt('Dusk', 336, 479, `700 24px ${FONT.sans}`, W1, 'center'); txt('Night', 487, 479, `600 24px ${FONT.sans}`, W2, 'center');
  // player
  const pp = G.ppx - 1545;
  g.save(); g.translate(pp, 0);
  g.save(); const ag = g.createLinearGradient(1300, 495, 1390, 585); ag.addColorStop(0, '#FFB38A'); ag.addColorStop(0.5, '#D9607E'); ag.addColorStop(1, '#3B2C6E');
  g.fillStyle = ag; g.beginPath(); g.arc(1346, 540, 46, 0, Math.PI * 2); g.fill(); g.shadowColor = 'transparent';
  g.translate(1346, 540); g.rotate((t - T0) * 1.6); g.fillStyle = 'rgba(255,255,255,0.85)'; g.beginPath(); g.arc(0, 0, 7, 0, Math.PI * 2); g.fill();
  g.strokeStyle = 'rgba(255,255,255,0.35)'; g.lineWidth = 2; g.beginPath(); g.arc(0, 0, 30, -0.6, 0.9); g.stroke(); g.restore();
  txt('Drift Lines', 1414, 530, `650 29px ${FONT.sans}`); txt('Ovi Sol', 1414, 563, `500 23px ${FONT.sans}`, W2);
  const pr = 0.42 + 0.03 * (t - T0);
  g.save(); g.shadowColor = 'transparent'; g.fillStyle = 'rgba(255,255,255,0.28)'; g.fillRect(1414, 584, 230, 4); g.fillStyle = W1; g.fillRect(1414, 584, 230 * pr, 4); g.restore();
  g.fillStyle = W1; g.beginPath(); g.roundRect(1688, 522, 9, 36, 4); g.roundRect(1706, 522, 9, 36, 4); g.fill();
  g.beginPath(); g.moveTo(1752, 524); g.lineTo(1774, 540); g.lineTo(1752, 556); g.closePath(); g.fill(); g.beginPath(); g.roundRect(1776, 524, 6, 32, 3); g.fill();
  g.restore();
  // tide widget
  txt('TIDE', 1362, 706, `700 19px ${FONT.sans}`, W2); g.letterSpacing = '0px';
  txt('0.8', 1360, 784, `700 70px ${FONT.sans}`); g.font = `700 70px ${FONT.sans}`; txt('m', 1360 + g.measureText('0.8').width + 8, 784, `600 34px ${FONT.sans}`, W2);
  txt('High 9:14 PM', 1362, 836, `600 21px ${FONT.sans}`, W2); txt('Wind 12 km/h', 1770, 836, `600 21px ${FONT.sans}`, W2, 'right');
  stroke(3.4); g.beginPath();
  for (let i = 0; i <= 40; i++) { const x = 1560 + i * 5.2, y = 742 - 26 * Math.sin(i / 40 * Math.PI * 1.6 + 0.6); i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
  const nk = 0.55 + 0.02 * (t - T0), nx = 1560 + nk * 208, ny = 742 - 26 * Math.sin(nk * Math.PI * 1.6 + 0.6);
  g.fillStyle = '#fff'; g.beginPath(); g.arc(nx, ny, 7 + 1.5 * Math.sin((t - T0) * 6), 0, Math.PI * 2); g.fill();
  g.save(); g.shadowColor = 'transparent'; g.strokeStyle = 'rgba(255,255,255,0.3)'; g.lineWidth = 1; g.setLineDash([3, 5]); g.beginPath(); g.moveTo(nx + 0.5, 700); g.lineTo(nx + 0.5, 800); g.stroke(); g.restore();
  // tab bar
  const sel = (i) => clamp(1 - Math.abs(G.dx - tabX(i)) / 157.5);
  const icons = [
    (x, y) => { g.beginPath(); g.moveTo(x - 15, y - 2); g.lineTo(x, y - 16); g.lineTo(x + 15, y - 2); g.moveTo(x - 11, y - 5); g.lineTo(x - 11, y + 14); g.lineTo(x + 11, y + 14); g.lineTo(x + 11, y - 5); g.stroke(); },
    (x, y) => { g.beginPath(); g.arc(x, y, 16, 0, Math.PI * 2); g.stroke(); g.beginPath(); g.moveTo(x + 7, y - 7); g.lineTo(x + 2.5, y + 2.5); g.lineTo(x - 7, y + 7); g.lineTo(x - 2.5, y - 2.5); g.closePath(); g.stroke(); },
    (x, y) => { g.beginPath(); g.moveTo(x - 11, y + 16); g.lineTo(x - 11, y - 12); g.quadraticCurveTo(x - 11, y - 16, x - 7, y - 16); g.lineTo(x + 7, y - 16); g.quadraticCurveTo(x + 11, y - 16, x + 11, y - 12); g.lineTo(x + 11, y + 16); g.lineTo(x, y + 7); g.closePath(); g.stroke(); },
    (x, y) => { g.beginPath(); g.arc(x, y - 6, 8, 0, Math.PI * 2); g.stroke(); g.beginPath(); g.moveTo(x - 15, y + 16); g.quadraticCurveTo(x - 14, y + 3, x, y + 3); g.quadraticCurveTo(x + 14, y + 3, x + 15, y + 16); g.stroke(); },
  ];
  ['Home', 'Explore', 'Saved', 'You'].forEach((lb, i) => {
    const s = sel(i), x = tabX(i), c = `rgba(${lerp(255, 160, s) | 0},${lerp(255, 214, s) | 0},255,${lerp(0.78, 1, s)})`;
    stroke(3, c); g.save(); g.translate(x, 964); g.scale(1 + 0.1 * s, 1 + 0.1 * s); g.translate(-x, -964); icons[i](x, 964); g.restore();
    txt(lb, x, 1012, `${s > 0.5 ? 700 : 600} 17px ${FONT.sans}`, c, 'center');
  });
  // search orb
  g.save(); g.translate(G.ox - 1334, 0); stroke(3.4); g.beginPath(); g.arc(1328, 974, 13, 0, Math.PI * 2); g.moveTo(1338, 984); g.lineTo(1348, 994); g.stroke(); g.restore();
  g.restore();
}

// ---------------- the frame ----------------
function renderLG(ctx, t) {
  const st = mooviState(t), m = mooviPx(t, st), G = glassEls(t, st);
  const [bc, bg] = layer('lg-bg'); drawContent(bg, t);
  const [lc, lgc] = layer('lg-bl', 320, 180); lgc.filter = 'blur(2.5px)'; lgc.drawImage(bc, -8, -6, 336, 192);
  // gooey bridge between his hand and the player: grows on contact, stretches, then snaps
  const mk = 56 * smooth(inv(MERGE - 0.25, MERGE, t)) * (1 - smooth(inv(SNAP - 0.04, SNAP + 0.02, t)));
  const sweep = lerp(-300, 2600, E.inOut(inv(FLEX + 0.02, FLEX + 0.5, t)));
  const la = -2.2 + 0.25 * Math.sin((t - T0) * 0.8);
  const cv = drawLens({ bg: bc, bl: lc, els: G.els, m, mk, uk: 22, mag: 1.24 + 0.22 * st.flex, light: [Math.cos(la), Math.sin(la), sweep, 0.9 * Math.sin(Math.PI * inv(FLEX, FLEX + 0.55, t))], drop: [1, 1.22] });
  ctx.drawImage(cv, 0, 0, W, H);
  // his ink eyes, suspended inside the lens
  ctx.save(); ctx.translate(AX, AY); ctx.scale(PPU, PPU); drawMooviEyes(ctx, m.g); ctx.restore();
  ui(ctx, t, G);
  ctx.drawImage(S.vig, 0, 0);
  grain(ctx, t, 0.04, 81);
}

// ---------------- transition: a solid glass rod rolls across ----------------
function rod(ctx, t, api) {
  const [ac, ag] = layer('lg-A'); renderLG(ag, t);
  const [bc, bg] = layer('lg-B'); api.renderScene(NX, bg, t);
  const R = 130, k = E.inOut(inv(TX, T1 - 0.04, t)), X = lerp(-R - 40, W + R + 40, k);
  const L = Math.max(0, Math.min(W, X - R)), Rt = Math.max(0, Math.min(W, X + R));
  if (L > 0) ctx.drawImage(bc, 0, 0, L, H, 0, 0, L, H);
  if (Rt < W) ctx.drawImage(ac, Rt, 0, W - Rt, H, Rt, 0, W - Rt, H);
  // the rod's shadow falls on the outgoing world to its right (key light top-left)
  if (Rt < W) { const sg = ctx.createLinearGradient(Rt, 0, Rt + 120, 0); sg.addColorStop(0, 'rgba(10,8,30,0.35)'); sg.addColorStop(1, 'rgba(10,8,30,0)'); ctx.fillStyle = sg; ctx.fillRect(Rt, 0, 120, H); }
  // inside: a cylinder lens magnifies what lies under each half (paper under the trailing half, glass under the
  // leading half): two crisp scaled blits, no strips
  const M = 0.72, half = (src, x0, sx0) => { const dl = Math.max(0, -x0), dr = Math.max(0, x0 + R - W), w = R - dl - dr; if (w <= 0) return;
    ctx.drawImage(src, sx0 + dl * M, 0, w * M, H, x0 + dl, 0, w, H); };
  half(bc, X - R, X - R * M);
  half(ac, X, X);
  // glass shading: dark limbs, a hot specular line, a softer counter line, chromatic edges
  const g = ctx.createLinearGradient(X - R, 0, X + R, 0);
  g.addColorStop(0, 'rgba(20,24,50,0.4)'); g.addColorStop(0.06, 'rgba(120,200,255,0.12)'); g.addColorStop(0.2, 'rgba(255,255,255,0.0)');
  g.addColorStop(0.27, 'rgba(255,255,255,0.75)'); g.addColorStop(0.31, 'rgba(255,255,255,0.0)'); g.addColorStop(0.7, 'rgba(255,255,255,0.0)');
  g.addColorStop(0.8, 'rgba(255,255,255,0.28)'); g.addColorStop(0.9, 'rgba(255,170,200,0.12)'); g.addColorStop(1, 'rgba(20,24,50,0.4)');
  ctx.fillStyle = g; ctx.fillRect(X - R, 0, 2 * R, H);
  ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(Math.round(X) - 0.5, 0, 1, H);
  ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.fillRect(Math.round(X - R) + 0.5, 0, 1, H); ctx.fillRect(Math.round(X + R) - 1.5, 0, 1, H);
}

function render(ctx, t, api) {
  if (!S) return;
  if (t >= TX && t < T1) rod(ctx, t, api); else renderLG(ctx, t);
}
export default { t0: T0, t1: T1, setup, render };
