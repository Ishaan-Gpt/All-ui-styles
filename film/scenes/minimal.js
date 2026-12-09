// 22 / 100 Minimalism, t 64.5 -> 67.5 (valid from 63.9: editorial's edit hands over onto this frame). Canvas 2D.
// A white gallery room used as an interface: lit whitespace (warm plaster, window daylight with a mullion drifting
// across, the wall/floor junction on his ground hairline), one line of type set like wall text, corner chrome so small
// it whispers, and exactly one accent, used once. Moovi is a few perfect strokes (a gapped ink ellipse, single-stroke
// arms, ring hands, arc feet, filled ink eyes, a hairline halo wheel with ink-dot knobs) and ONE soft shadow on the wall.
//
// Five ideas (hero): 1 a white page with a centred word / 2 a product shot on white / 3 a calm portfolio index /
// 4 a white gallery room as a UI: wall text as the type line, daylight on the wall, chrome in the corners (BUILT) /
// 5 one long scroll of whitespace the camera rides.
// Moovi's action: 1 waves / 2 bows / 3 draws himself / 4 SETS THE FULL STOP: the one accent dot rides his raised hand,
// he tosses it on the beat (65.5) and it lands on the beat (66.0) as the period of the type line (BUILT) / 5 erases his
// own extra strokes.
// Transition out -> maximal [66.9, 67.5): 1 crossfade / 2 the dot grows (container: banned) / 3 pattern floods in /
// 4 the hairline splits open (doors: banned) / 5 THE WEIGHT BLOOM: every hairline, the type line, the chrome and Moovi's
// strokes gain weight (300 -> 900 and on); the swelling strokes are windows onto maximal until they cover the frame (BUILT).
import { W, H, TL, NEXT, ANCHOR, clamp, lerp, inv, smooth, E, bez, kf, noise1, rand, rng, fbm, mooviGeom, mooviLife,
  mooviPath, haloAngle, layer, FONT } from '../core.js';

const [T0, T1] = TL.minimal, TX = T1 - 0.6;            // 64.5, 67.5, 66.9
export const K = {
  wall: '#F2F0EB', light: [251, 250, 246], floor: '#ECEAE4', ink: '#16181D', grey: '#6B6B6B', grey2: '#A6A39D',
  hair: 'rgba(22,24,29,0.38)', accent: '#FF4F1F', fill: '#FDFDFB',
};
const SANS = FONT.sans;
let S = null;

// ---------------------------------------------------------------- copy + layout (content plane, px at rest)
const LINE = { x: 1296, y: 612, size: 56, text: 'Room to breathe', words: ['Room', 'to', 'breathe'] };
const GROUND = { x0: 640, x1: 1280, y: 803.5 };
const NAV = ['Work', 'Notes', 'Studio', 'Contact'];

// ---------------------------------------------------------------- timing
const WORD_T = 64.62, WORD_DT = 0.14;
const DOT_IN = 65.18, TOSS = 65.5, LAND = 66.0, NAV_T = 66.5;

// ---------------------------------------------------------------- bake
function bakeWall() {
  // oversized plaster wall + floor (2200 x 1300, origin at -140,-110 in content px)
  const w = 2200, h = 1300, c = new OffscreenCanvas(w, h), g = c.getContext('2d');
  const fy = GROUND.y + 110;
  // wall: warm white, light falling off to the right and down
  let gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, '#F4F2ED'); gr.addColorStop(0.55, '#F2F0EB'); gr.addColorStop(1, '#E9E6E0');
  g.fillStyle = gr; g.fillRect(0, 0, w, fy);
  gr = g.createLinearGradient(0, 0, 0, fy); gr.addColorStop(0, 'rgba(0,0,0,0.035)'); gr.addColorStop(0.5, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(40,30,20,0.03)');
  g.fillStyle = gr; g.fillRect(0, 0, w, fy);
  // floor: a touch cooler, brighter toward camera, with a soft occlusion line at the junction
  gr = g.createLinearGradient(0, fy, 0, h); gr.addColorStop(0, '#E4E2DC'); gr.addColorStop(0.12, '#ECEAE5'); gr.addColorStop(1, '#F3F2EE');
  g.fillStyle = gr; g.fillRect(0, fy, w, h - fy);
  gr = g.createLinearGradient(0, fy - 30, 0, fy + 4); gr.addColorStop(0, 'rgba(60,50,40,0)'); gr.addColorStop(1, 'rgba(60,50,40,0.05)');
  g.fillStyle = gr; g.fillRect(0, fy - 30, w, 34);
  // plaster: broad mottling (low-res fbm, upscaled) + fine per-pixel grain (holds at 100 %)
  const mw = 275, mh = 163, mc = new OffscreenCanvas(mw, mh), mg = mc.getContext('2d'), mi = mg.createImageData(mw, mh);
  for (let y = 0; y < mh; y++) for (let x = 0; x < mw; x++) {
    const v = 128 + fbm(x * 0.05, y * 0.05, 3, 4) * 60, i = (y * mw + x) * 4; mi.data[i] = mi.data[i + 1] = mi.data[i + 2] = v; mi.data[i + 3] = 255;
  }
  mg.putImageData(mi, 0, 0);
  g.save(); g.globalCompositeOperation = 'overlay'; g.globalAlpha = 0.09; g.imageSmoothingQuality = 'high'; g.drawImage(mc, 0, 0, w, h); g.restore();
  const im = g.getImageData(0, 0, w, h), d = im.data, r = rng(22);
  for (let i = 0; i < d.length; i += 4) { const n = (r() - 0.5) * 4.2; d[i] += n; d[i + 1] += n; d[i + 2] += n * 0.94; }
  g.putImageData(im, 0, 0);
  return c;
}
function bakeGobo() {
  // window daylight: two tall panes split by a mullion and a transom, soft edges (one sprite, drawn skewed per frame)
  const w = 900, h = 1100, c = new OffscreenCanvas(w, h), g = c.getContext('2d');
  g.filter = 'blur(22px)'; g.fillStyle = '#fff';
  const pane = (x, y, pw, ph) => g.fillRect(x, y, pw, ph);
  pane(80, 90, 340, 430); pane(460, 90, 340, 430); pane(80, 556, 340, 450); pane(460, 556, 340, 450);
  g.filter = 'none';
  return c;
}
export async function prepare() {
  if (S) return;
  S = { wall: bakeWall(), gobo: bakeGobo() };
  const g = new OffscreenCanvas(8, 8).getContext('2d');
  g.font = `300 ${LINE.size}px ${SANS}`; g.letterSpacing = '-1.5px';
  S.wordX = []; let acc = '';
  for (const wd of LINE.words) { S.wordX.push(LINE.x + (acc ? g.measureText(acc + ' ').width : 0)); acc += (acc ? ' ' : '') + wd; }
  S.wordW = LINE.words.map((wd) => g.measureText(wd).width);
  S.lineW = g.measureText(LINE.text).width;
  g.font = `500 14px ${SANS}`; g.letterSpacing = '0.3px';
  S.navW = NAV.map((n) => g.measureText(n).width);
  let x = 1824; S.navX = []; for (let i = NAV.length - 1; i >= 0; i--) { x -= S.navW[i]; S.navX[i] = x; x -= 38; }
  S.dot = { x: LINE.x + S.lineW + 10, y: LINE.y - 5.6 };   // the full stop, sitting on the baseline
}

// ---------------------------------------------------------------- camera
const easeA = bez(0.45, 0, 0.25, 1), easeB = bez(0.55, 0, 0.3, 1);
export function cam(t) {
  if (t <= T0 || t >= TX) return { z: 1, fx: 960, fy: 590 };
  const z = Math.exp(kf(t, [[T0, 0], [65.95, Math.log(1.06), easeA], [66.88, 0, easeB]]));
  const fx = kf(t, [[T0, 960], [65.95, 1075, easeA], [66.88, 960, easeB]]);
  const fy = kf(t, [[T0, 590], [65.95, 578, easeA], [66.88, 590, easeB]]);
  return { z, fx, fy };
}
function plane(g, c, pf = 1) {
  const z = Math.pow(c.z, pf), fx = 960 + (c.fx - 960) * pf, fy = 590 + (c.fy - 590) * pf;
  g.setTransform(z, 0, 0, z, 960 - fx * z, 590 - fy * z);
}

// ---------------------------------------------------------------- Moovi: strokes
function moovi(t) {
  const L = mooviLife(t, 22);
  // the throw: hand rises with the dot (65.18-65.45), flicks forward on the beat, follows through, settles
  const up = smooth(inv(65.12, 65.42, t)), fl = E.out(inv(TOSS - 0.04, TOSS + 0.14, t)), back = smooth(inv(65.68, 66.15, t));
  // a small anticipation dip and a lift on the release
  L.squash *= 1 + 0.035 * Math.sin(Math.PI * inv(65.36, 65.62, t));
  const extra = kf(t, [[LAND, 0], [LAND + 0.16, 1, bez(0.3, 1.6, 0.6, 1)]]) * Math.PI / 4; // an extra halo step on the landing
  const g = mooviGeom(t, { life: L, halo: haloAngle(t, 1) + extra });
  const h = g.hands[1], k = up * (1 - back);
  const hx = lerp(h.x, lerp(60, 84, fl), k), hy = lerp(h.y, lerp(-58, -44, fl), k);
  h.x = hx; h.y = hy;
  return g;
}
const U = ANCHOR.s;
function ellArc(c, x, y, rx, ry, a0, a1) { c.beginPath(); c.ellipse(x, y, rx, ry, 0, a0, a1); }
// draw: 0..1 pen progress (editorial's clipping path traces him in this order); fill / strokes / eyes switches
export function minimalMoovi(ctx, t, o = {}) {
  const c = o.cam || cam(t), g = o.geom || moovi(t), dk = o.draw ?? 1;
  const seg = (a, b) => clamp((dk - a) / (b - a));
  plane(ctx, c, 1); ctx.translate(960, 590); ctx.scale(U, U);
  ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = K.ink;
  const b = g.body, lw = (px) => px / U;
  // fill pass: the white of his body/hands/feet (occludes his own shadow on the wall)
  if (o.fill !== false) {
    ctx.fillStyle = K.fill;
    ctx.fill(mooviPath(g));
  }
  if (o.strokes === false) return g;
  // arms: one stroke each, from the body edge to the hand ring
  g.arms.forEach((a, i) => {
    const k = seg(0.38 + i * 0.08, 0.5 + i * 0.08); if (k <= 0) return;
    const hx = a.b.x, hy = a.b.y, dx = hx - a.a.x, dy = hy - a.a.y, l = Math.hypot(dx, dy) || 1;
    const ex = hx - dx / l * g.hands[i].r, ey = hy - dy / l * g.hands[i].r;
    const mx = (a.a.x + ex) / 2 - dy / l * 4 * (i ? -1 : 1), my = (a.a.y + ey) / 2 + 3;
    ctx.lineWidth = lw(2.6); ctx.beginPath(); ctx.moveTo(a.a.x, a.a.y);
    if (k >= 1) ctx.quadraticCurveTo(mx, my, ex, ey);
    else { const q = (s) => [(1 - s) ** 2 * a.a.x + 2 * (1 - s) * s * mx + s * s * ex, (1 - s) ** 2 * a.a.y + 2 * (1 - s) * s * my + s * s * ey];
      for (let s = 0.05; s <= k + 1e-6; s += 0.05) { const [x, y] = q(Math.min(s, k)); ctx.lineTo(x, y); } }
    ctx.stroke();
  });
  // feet: two arcs under the body
  g.feet.forEach((f, i) => {
    const k = seg(0.56 + i * 0.04, 0.64 + i * 0.04); if (k <= 0) return;
    ctx.lineWidth = lw(2.6); ellArc(ctx, f.x, f.y, f.r, f.r, 0.08 * Math.PI, (0.08 + 0.84 * k) * Math.PI); ctx.stroke();
  });
  // body: a perfect ellipse with a deliberate gap where the highlight would be
  {
    const k = seg(0, 0.36); if (k > 0) {
      const gap = 0.3, a0 = -0.86 + gap / 2, span = (Math.PI * 2 - gap) * k;
      ctx.lineWidth = lw(3.4); ellArc(ctx, b.x, b.y, b.rx, b.ry, a0, a0 + span); ctx.stroke();
    }
  }
  // hands: rings
  g.hands.forEach((h, i) => {
    const k = seg(0.5 + i * 0.08, 0.56 + i * 0.08); if (k <= 0) return;
    ctx.fillStyle = K.fill; ctx.beginPath(); ctx.arc(h.x, h.y, h.r * 0.82, 0, Math.PI * 2); if (o.fill !== false) ctx.fill();
    ctx.lineWidth = lw(2.4); ctx.beginPath(); ctx.arc(h.x, h.y, h.r * 0.82, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * k); ctx.stroke();
  });
  // eyes: filled ink, knocked-out glints
  if (o.eyes !== false && dk >= 0.66) {
    for (const e of g.eyes) {
      ctx.fillStyle = K.ink; ctx.beginPath(); ctx.ellipse(e.x, e.y, e.rx * 0.86, e.ry * 0.9, 0, 0, Math.PI * 2); ctx.fill();
      if (e.ry > 3) {
        ctx.fillStyle = K.fill; ctx.beginPath(); ctx.arc(e.x + e.rx * 0.28, e.y - e.ry * 0.38, e.rx * 0.2, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(e.x - e.rx * 0.26, e.y + e.ry * 0.36, e.rx * 0.08, 0, Math.PI * 2); ctx.fill();
      }
    }
  }
  // halo: hairline ring, hairline spokes, ink-dot knobs (back half first)
  {
    const k = seg(0.7, 1); if (k > 0) {
      const h = g.halo;
      const sp = [...h.spokes].sort((p, q) => p.front - q.front);
      ctx.save(); ctx.translate(h.x, h.y); ctx.rotate(h.roll); ctx.translate(-h.x, -h.y);
      ctx.lineWidth = lw(2); ellArc(ctx, h.x, h.y, h.R, h.R * h.tilt, 0, Math.PI * 2 * clamp(k * 1.6)); ctx.stroke();
      ctx.restore();
      sp.forEach((s, i) => {
        const kk = clamp(k * 8 - i * 0.7); if (kk <= 0) return;
        ctx.lineWidth = lw(s.front > 0 ? 1.4 : 1.1); ctx.strokeStyle = s.front > 0 ? K.ink : 'rgba(22,24,29,0.55)';
        ctx.beginPath(); ctx.moveTo(h.x, h.y); ctx.lineTo(lerp(h.x, s.x, kk), lerp(h.y, s.y, kk)); ctx.stroke();
        if (kk >= 1) { ctx.fillStyle = s.front > 0 ? K.ink : 'rgba(22,24,29,0.6)'; ctx.beginPath(); ctx.arc(s.x, s.y, s.front > 0 ? 2.5 + s.front * 0.5 : 1.9, 0, Math.PI * 2); ctx.fill(); }
      });
      ctx.strokeStyle = K.ink; ctx.fillStyle = K.fill; ctx.lineWidth = lw(1.6);
      ctx.beginPath(); ctx.arc(h.x, h.y, 3.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
  }
  return g;
}
// the one shadow: his silhouette, soft, ice-grey, on the wall behind him (cast by the window light from the left)
export function mooviShadow(ctx, t, o = {}) {
  const c = o.cam || cam(t), g = o.geom || moovi(t), a = o.alpha ?? 1;
  if (a <= 0) return;
  const [sc, sg] = layer('mn-shadow', 480, 270);
  sg.clearRect(0, 0, 480, 270);
  sg.setTransform(0.25, 0, 0, 0.25, 0, 0);
  // wall plane (parallax 0.93), offset right/up a little, sheared by the light angle
  const pf = 0.93, z = Math.pow(c.z, pf), fx = 960 + (c.fx - 960) * pf, fy = 590 + (c.fy - 590) * pf;
  sg.transform(z, 0, 0, z, 960 - fx * z, 590 - fy * z);
  sg.translate(960 + 52, 590 - 6); sg.transform(1, 0, -0.16, 1, 0, 0); sg.scale(U * 1.02, U * 1.02);
  sg.fillStyle = '#000'; sg.fill(mooviPath(g));
  const h = g.halo; sg.lineWidth = h.T * 2; sg.strokeStyle = '#000';
  sg.beginPath(); sg.ellipse(h.x, h.y, h.R, h.R * h.tilt, h.roll, 0, Math.PI * 2); sg.stroke();
  sg.lineWidth = 2; for (const s of h.spokes) { sg.beginPath(); sg.moveTo(h.x, h.y); sg.lineTo(s.x, s.y); sg.stroke(); sg.beginPath(); sg.arc(s.x, s.y, 3, 0, Math.PI * 2); sg.fill(); }
  sg.setTransform(1, 0, 0, 1, 0, 0); sg.filter = 'blur(3px)'; sg.globalCompositeOperation = 'copy'; sg.drawImage(sc, 0, 0); sg.filter = 'none'; sg.globalCompositeOperation = 'source-over';
  sg.globalCompositeOperation = 'source-in'; sg.fillStyle = 'rgb(84,112,142)'; sg.fillRect(0, 0, 480, 270); sg.globalCompositeOperation = 'source-over';
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 0.2 * a; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(sc, 0, 0, W, H); ctx.restore();
}

// ---------------------------------------------------------------- the room + UI
function txt(g, s, x, y, font, col, ls = 0, align = 'left') { g.font = font; g.letterSpacing = ls + 'px'; g.fillStyle = col; g.textAlign = align; g.fillText(s, x, y); g.textAlign = 'left'; g.letterSpacing = '0px'; }
function hline(g, x0, x1, y, col, w = 1) { g.fillStyle = col; g.fillRect(Math.round(x0), Math.round(y - w / 2), Math.round(x1 - x0), w); }
function room(ctx, t, c) {
  plane(ctx, c, 0.9);
  ctx.drawImage(S.wall, -140, -110);
  // window daylight: the sprite skewed and drifting (the sun moving), with a stretched patch on the floor
  const dx = (t - 63.5) * 26;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = 0.055; ctx.setTransform(ctx.getTransform().multiply(new DOMMatrix([1, 0, -0.32, 1, 0, 0])));
  ctx.drawImage(S.gobo, 1150 + dx, -120, 760, 930);
  ctx.globalAlpha = 0.035; ctx.drawImage(S.gobo, 260 + dx * 0.6, -60, 520, 640);
  ctx.restore();
}
function content(ctx, t, c, o = {}) {
  plane(ctx, c, 1);
  // ground hairline with end ticks + caption
  hline(ctx, GROUND.x0, GROUND.x1, GROUND.y, K.hair, 1);
  ctx.fillStyle = K.hair; ctx.fillRect(GROUND.x0, GROUND.y - 6.5, 1, 6); ctx.fillRect(GROUND.x1 - 1, GROUND.y - 6.5, 1, 6);
  txt(ctx, 'Fig. 1', GROUND.x1, 834, `500 12px ${SANS}`, K.grey2, 0.4, 'right');
  txt(ctx, 'Standing still', GROUND.x1 - 44, 834, `400 12px ${SANS}`, K.grey, 0.2, 'right');
  // label
  txt(ctx, 'A NOTE ON SPACE', LINE.x + 2, 542, `600 11px ${SANS}`, K.grey2, 3);
  // the type line, word by word through a mask, with a caret
  let caretX = LINE.x;
  ctx.font = `300 ${LINE.size}px ${SANS}`; ctx.letterSpacing = '-1.5px';
  LINE.words.forEach((wd, i) => {
    const k = E.out(inv(WORD_T + i * WORD_DT, WORD_T + i * WORD_DT + 0.42, t)); if (k <= 0) return;
    const x = S.wordX[i];
    ctx.save(); ctx.beginPath(); ctx.rect(x - 4, LINE.y - 60, S.wordW[i] + 10, 76); ctx.clip();
    ctx.fillStyle = K.ink; ctx.fillText(wd, x, LINE.y + (1 - k) * 58); ctx.restore();
    caretX = x + S.wordW[i] * clamp(k * 1.4);
  });
  ctx.letterSpacing = '0px';
  if (t >= WORD_T - 0.1 && t < LAND) {
    const on = Math.floor((t - 64.0) * 4) % 2 === 0 || t < 65.25;
    if (on) ctx.fillStyle = K.ink, ctx.fillRect(Math.round(caretX + 8), LINE.y - 44, 1.5, 54);
  }
  // sentence + link
  const sk = E.out(inv(65.08, 65.5, t));
  if (sk > 0) { ctx.save(); ctx.globalAlpha = sk; txt(ctx, 'Fewer things, placed well.', LINE.x + 2, 690 + (1 - sk) * 10, `400 17px ${SANS}`, K.grey, 0); ctx.restore(); }
  const lk = E.out(inv(65.25, 65.65, t));
  if (lk > 0) {
    ctx.save(); ctx.globalAlpha = lk;
    txt(ctx, 'Read the note', LINE.x + 2, 742, `500 13px ${SANS}`, K.ink, 0.3);
    const ax = LINE.x + 104, ay = 737.5; ctx.strokeStyle = K.ink; ctx.lineWidth = 1.25; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(ax + 16 * lk, ay); ctx.moveTo(ax + 16 * lk - 4.5, ay - 4.5); ctx.lineTo(ax + 16 * lk, ay); ctx.lineTo(ax + 16 * lk - 4.5, ay + 4.5); ctx.stroke();
    hline(ctx, LINE.x + 2, LINE.x + 2 + 100 * lk, 752.5, 'rgba(22,24,29,0.22)');
    ctx.restore();
  }
  // the underline draws itself from the landed dot, leftward
  const uk = E.inOut(inv(LAND + 0.04, LAND + 0.5, t));
  if (uk > 0) hline(ctx, lerp(S.dot.x, LINE.x + 2, uk), S.dot.x, 640.5, K.hair, 1);
}
function chrome(ctx, t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  txt(ctx, 'moovi', 96, 74, `600 20px ${SANS}`, K.ink, -0.4);
  NAV.forEach((n, i) => txt(ctx, n, S.navX[i], 72, `500 14px ${SANS}`, i === 1 || i === 2 ? K.ink : '#55575C', 0.3));
  const k = E.inOut(inv(NAV_T, NAV_T + 0.36, t)), x = lerp(S.navX[2], S.navX[1], k), w = lerp(S.navW[2], S.navW[1], k);
  hline(ctx, x, x + w, 84.5, K.ink, 1);
  // scroll rule with a moving thumb
  ctx.fillStyle = 'rgba(22,24,29,0.16)'; ctx.fillRect(1855, 440, 1, 200);
  const th = 440 + 60 * smooth(inv(T0 - 0.6, T1, t)); ctx.fillStyle = K.ink; ctx.fillRect(1854.5, th, 2, 46);
  // studio time, seconds ticking
  const sec = 7 + Math.floor(t - 60), s = String(sec % 60).padStart(2, '0');
  txt(ctx, `10:42:${s}`, 1824, 1016, `500 12px ${SANS}`, K.grey, 0.6, 'right');
  txt(ctx, 'Studio time', 1748, 1016, `400 12px ${SANS}`, K.grey2, 0.3, 'right');
}
function dot(ctx, t, c, g) {
  if (t < DOT_IN) return;
  plane(ctx, c, 1);
  const hd = g.hands[1], hx = 960 + hd.x * U, hy = 590 + hd.y * U;
  let x, y, sx = 1, sy = 1, r = 5.6 * E.outBack(inv(DOT_IN, DOT_IN + 0.24, t));
  const p0 = [hx + 4, hy - 42];
  if (t < TOSS) { x = p0[0]; y = p0[1]; }
  else if (t < LAND) {
    // a perfect arc from the hand to the end of the line
    const u = (t - TOSS) / (LAND - TOSS), e = bez(0.3, 0.15, 0.6, 0.95)(u);
    const g0 = moovi(TOSS), h0 = g0.hands[1], a = [960 + h0.x * U + 4, 590 + h0.y * U - 42];
    x = lerp(a[0], S.dot.x, e); y = lerp(a[1], S.dot.y, e) - 210 * 4 * e * (1 - e);
    const st = 0.1 * Math.sin(Math.PI * u); sx = 1 - st * 0.4; sy = 1 + st;
  } else {
    x = S.dot.x; y = S.dot.y; const d = t - LAND, q = 0.22 * Math.exp(-d * 14) * Math.cos(d * 34);
    sx = 1 + q; sy = 1 - q; y += 5.6 * q;
    // the one ring (one soft tap)
    const rk = inv(LAND, LAND + 0.7, t); if (rk < 1) {
      ctx.strokeStyle = `rgba(255,79,31,${0.55 * (1 - rk)})`; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.ellipse(S.dot.x, LINE.y + 0.5, 6 + 70 * E.out(rk), (6 + 70 * E.out(rk)) * 0.28, 0, 0, Math.PI * 2); ctx.stroke();
    }
  }
  ctx.fillStyle = K.accent; ctx.beginPath(); ctx.ellipse(x, y, r * sx, r * sy, 0, 0, Math.PI * 2); ctx.fill();
}

// the whole minimal frame (o.noMoovi: the room and UI without him, o.noChrome, o.mooviDraw for the pen hand-over)
export function renderWorld(ctx, t, o = {}) {
  if (!S) return;
  const c = cam(t), g = moovi(t);
  ctx.save();
  ctx.fillStyle = K.wall; ctx.fillRect(0, 0, W, H);
  room(ctx, t, c);
  if (!o.noMoovi) mooviShadow(ctx, t, { cam: c, geom: g });
  content(ctx, t, c, o);
  if (!o.noMoovi) minimalMoovi(ctx, t, { cam: c, geom: g });
  dot(ctx, t, c, g);
  chrome(ctx, t);
  ctx.restore();
  return g;
}

// ---------------------------------------------------------------- THE WEIGHT BLOOM (out to maximal)
function bloomMask(m, t, k) {
  const c = cam(t), g = moovi(t), grow = Math.pow(k, 2.1) * 1500;     // px added to every stroke
  const wt = Math.round(lerp(300, 900, clamp(k * 3)));
  m.clearRect(0, 0, W, H); m.fillStyle = '#fff'; m.strokeStyle = '#fff'; m.lineCap = 'round'; m.lineJoin = 'round';
  // content plane
  plane(m, c, 1);
  const L = (x0, y0, x1, y1, w0) => { m.lineWidth = w0 + grow; m.beginPath(); m.moveTo(x0, y0); m.lineTo(x1, y1); m.stroke(); };
  L(GROUND.x0, GROUND.y, GROUND.x1, GROUND.y, 1);
  L(LINE.x + 2, 640.5, S.dot.x, 640.5, 1);
  L(LINE.x + 2, 752.5, LINE.x + 102, 752.5, 1);
  const T = (s, x, y, size, w0, ls = 0, align = 'left') => {
    m.font = `${Math.max(w0, wt)} ${size}px ${SANS}`; m.letterSpacing = ls + 'px'; m.textAlign = align;
    m.fillText(s, x, y); if (grow > 0.5) { m.lineWidth = grow * 0.9; m.strokeText(s, x, y); } m.textAlign = 'left';
  };
  T(LINE.text, LINE.x, LINE.y, LINE.size, 300, -1.5);
  T('A NOTE ON SPACE', LINE.x + 2, 542, 11, 600, 3);
  T('Fewer things, placed well.', LINE.x + 2, 690, 17, 400);
  T('Read the note', LINE.x + 2, 742, 13, 500, 0.3);
  T('Standing still', GROUND.x1 - 44, 834, 12, 400, 0.2, 'right');
  m.beginPath(); m.arc(S.dot.x, S.dot.y, 5.6 + grow * 0.5, 0, Math.PI * 2); m.fill();
  // Moovi's strokes
  m.save(); m.translate(960, 590); m.scale(U, U);
  const lu = (px) => (px + grow) / U, b = g.body;
  m.lineWidth = lu(3.4); m.beginPath(); m.ellipse(b.x, b.y, b.rx, b.ry, 0, 0, Math.PI * 2); m.stroke();
  m.lineWidth = lu(2.6); for (const a of g.arms) { m.beginPath(); m.moveTo(a.a.x, a.a.y); m.lineTo(a.b.x, a.b.y); m.stroke(); }
  for (const hd of g.hands) { m.beginPath(); m.arc(hd.x, hd.y, hd.r * 0.82, 0, Math.PI * 2); m.stroke(); }
  for (const f of g.feet) { m.beginPath(); m.arc(f.x, f.y, f.r, 0.08 * Math.PI, 0.92 * Math.PI); m.stroke(); }
  for (const e of g.eyes) { m.beginPath(); m.ellipse(e.x, e.y, e.rx * 0.86, e.ry * 0.9, 0, 0, Math.PI * 2); m.fill(); m.stroke(); }
  const h = g.halo; m.lineWidth = lu(2); m.beginPath(); m.ellipse(h.x, h.y, h.R, h.R * h.tilt, h.roll, 0, Math.PI * 2); m.stroke();
  m.lineWidth = lu(1.4); for (const s of h.spokes) { m.beginPath(); m.moveTo(h.x, h.y); m.lineTo(s.x, s.y); m.stroke(); }
  m.restore();
  // viewport chrome
  m.setTransform(1, 0, 0, 1, 0, 0);
  T('moovi', 96, 74, 20, 600, -0.4);
  NAV.forEach((n, i) => T(n, S.navX[i], 72, 14, 500, 0.3));
  L(S.navX[1], 84.5, S.navX[1] + S.navW[1], 84.5, 1);
  L(1855.5, 440, 1855.5, 640, 1);
  T('10:42:', 1790, 1016, 12, 500, 0.6, 'right');
}

function render(ctx, t, api) {
  if (!S) return;
  if (t < TX) { renderWorld(ctx, t); return; }
  const k = inv(TX, T1 - 0.06, t);
  const nx = NEXT.minimal;
  if (k >= 1) { api.renderScene(nx, ctx, t); return; }
  renderWorld(ctx, t);
  const [mc, mg] = layer('mn-mask'); bloomMask(mg, t, k);
  const [nc, ng] = layer('mn-next'); ng.clearRect(0, 0, W, H); api.renderScene(nx, ng, t);
  ng.setTransform(1, 0, 0, 1, 0, 0); ng.globalCompositeOperation = 'destination-in'; ng.drawImage(mc, 0, 0); ng.globalCompositeOperation = 'source-over';
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(nc, 0, 0);
}

export default { t0: T0, t1: T1, setup: prepare, render };
