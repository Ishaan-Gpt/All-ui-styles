// 20 / 100 Bauhaus UI, t 58.5 -> 61.5 (valid from 57.9: 19 memphis composites us inside its lasso). Canvas 2D.
// A Bauhaus radio app printed on warm paper and built from painted wooden blocks: a constructed lowercase wordmark
// whose pieces drop in on the sixteenths, a station list, a tuning dial arced over a great blue disc, a red square
// and a yellow triangle (Kandinsky's triad), a 16-step motorik pattern, a black stage bar. Sun through a curtain-wall
// window lays mullion shadows over the page; out-of-focus toy blocks pass in front.
// Moovi is built from primary geometry as painted wooden pieces with real thickness and cast shadows: a white disc
// body with a constructed ice-blue half, tall ink eyes, black bar arms, red disc hands, yellow half-disc feet, and his
// halo is a compass-true ring with 8 bar spokes and 8 discs in red, yellow and blue.
//
// Five ideas, hero: 1 a Bauhaus poster with Moovi. 2 primary shapes floating on cream. 3 a UI kit of circle, square,
// triangle buttons. 4 (BUILT) a working Bauhaus radio app whose layout is a constructed composition (dial = the blue
// disc, the stage bar, the triad), printed + wooden pieces in depth. 5 the same app as a kinetic Schlemmer stage.
// Moovi's action: 1 waves. 2 assembles from blocks. 3 rotates like a mobile. 4 (BUILT) presses the red play disc:
// the motorik pattern starts, the dial steps station to station on the beat while the wordmark is built piece by
// piece; 5 (BUILT) then he cheers on the 60.0 beat, a hop, and his halo double-steps like a metronome.
// Transition out -> editorial [60.9, 61.5): 1 the red square slides over. 2 the circle irises. 3 shapes stack up.
// 4 a compass draws the next page. 5 (BUILT) POINT, LINE, PLANE (Kandinsky): a red point lands at the left edge,
// shoots into a full-height line, and the line is dragged across the frame, leaving the next style as the plane
// behind it (lit bevel, a cast shadow on the outgoing page).
import { W, H, TL, NEXT, ANCHOR, clamp, lerp, inv, smooth, E, bez, kf, spring, rand, noise1, grain, vignette, layer, mooviGeom, mooviLife, mooviPath, haloPath, haloAngle } from '../core.js';
import { K, T, M, triPath, DIAL, fAng, STATIONS, ROWY, SEQ, NOTES, PAGE, bakePage, bakeGrain, blockSprite } from './bauhausui/kit.js';

const T0 = TL.bauhausui[0], T1 = TL.bauhausui[1], TX = T1 - 0.6;   // 58.5, 61.5, 60.9
const NX = NEXT.bauhausui;                                          // editorial
const PRESS = 59.0, CHEER = 60.0;
const SWEEP = bez(0.42, 0, 0.3, 1);
let S = null;

export async function setup() {
  if (S) return;
  S = { page: bakePage(), grain: bakeGrain(),
    fg: [{ s: blockSprite('arch', 300, K.blue, 10), x: 1790, y: 1010, r: 0.0, pf: 1.6 },
         { s: blockSprite('cube', 190, K.red, 9), x: 1905, y: 330, r: 0.2, pf: 1.55 },
         { s: blockSprite('cyl', 150, K.yellow, 8), x: 620, y: -30, r: 1.2, pf: 1.7 }] };
}

// ---------------- camera ----------------
function cam(t) {
  if (t <= T0) return { z: 1, ox: 0, oy: 0, r: 0 };
  const e = TX - 0.05;
  const z = Math.exp(kf(t, [[T0, 0], [59.05, 0.03, E.out], [60.25, 0.085, E.inOut], [e, 0, E.inOut]]));
  const ox = kf(t, [[T0, 0], [59.05, 34, E.out], [60.25, -26, E.inOut], [e, 0, E.inOut]]);
  const oy = kf(t, [[T0, 0], [59.6, -16, E.inOut], [e, 0, E.inOut]]);
  const r = kf(t, [[T0, 0], [59.4, -0.007, E.inOut], [60.3, 0.006, E.inOut], [e, 0, E.inOut]]);
  return { z, ox, oy, r };
}
function plane(g, c, pf) {
  const s = Math.pow(c.z, pf);
  g.setTransform(1, 0, 0, 1, 0, 0); g.translate(960, 590); g.rotate(c.r * pf); g.scale(s, s); g.translate(-960 - c.ox * pf, -590 - c.oy * pf);
}

// ---------------- wooden pieces: thickness (side toward lower-right), face, lit edge, paint grain ----------------
const SUN = [0.72, 0.6];                                  // light from the upper-left: sides + shadows fall lower-right
function shade(hex, k) { const n = parseInt(hex.slice(1), 16); return `rgb(${Math.min(255, ((n >> 16) & 255) * k) | 0},${Math.min(255, ((n >> 8) & 255) * k) | 0},${Math.min(255, (n & 255) * k) | 0})`; }
function piece(g, path, col, depth = 6, o = {}) {
  // side
  g.fillStyle = shade(col, 0.62);
  for (let k = depth; k > 0; k -= 1.5) { g.save(); g.translate(SUN[0] * k, SUN[1] * k); g.fill(path); g.restore(); }
  g.fillStyle = col; g.fill(path);
  // paint grain + a lit upper-left edge
  g.save(); g.clip(path);
  if (o.grain !== false) {
    const p = g.createPattern(S.grain, 'repeat'); p.setTransform(new DOMMatrix().translate(o.gx || 0, o.gy || 0).rotate(o.ga || 0));
    g.globalCompositeOperation = 'overlay'; g.globalAlpha = 0.55; g.fillStyle = p; g.fill(path);
  }
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = 0.5; g.lineWidth = 2.4; g.strokeStyle = 'rgba(255,250,235,0.85)';
  g.save(); g.translate(1.1, 1.1); g.stroke(path); g.restore();
  g.restore();
}
function castShadow(g, path, dist, a = 0.2, blur = 6) {
  // hard sun: an umbra plus two penumbra steps (no blur filter: SwiftShader-cheap)
  g.save(); g.fillStyle = `rgba(48,34,18,${a * 0.42})`;
  for (const k of [1 - blur / 60, 1 + blur / 60]) { g.save(); g.translate(SUN[0] * dist * k, SUN[1] * dist * k); g.fill(path); g.restore(); }
  g.translate(SUN[0] * dist, SUN[1] * dist); g.fillStyle = `rgba(48,34,18,${a * 0.5})`; g.fill(path); g.restore();
}
const circ = (x, y, r) => { const p = new Path2D(); p.arc(x, y, r, 0, Math.PI * 2); return p; };
const rect = (x, y, w, h) => { const p = new Path2D(); p.rect(x, y, w, h); return p; };
const tri3 = (a, b, c) => { const p = new Path2D(); p.moveTo(...a); p.lineTo(...b); p.lineTo(...c); p.closePath(); return p; };
const ring = (x, y, R, r) => { const p = new Path2D(); p.arc(x, y, R, 0, Math.PI * 2); p.moveTo(x + r, y); p.arc(x, y, r, 0, Math.PI * 2, true); return p; };
const arch = (x, y, R, r) => { const p = new Path2D(); p.arc(x, y, R, Math.PI, 0); p.lineTo(x + r, y); p.arc(x, y, r, 0, Math.PI, true); p.closePath(); return p; };

// ---------------- the composition blocks (pf 0.96) ----------------
function composition(g, t, c) {
  plane(g, c, 0.96);
  const disc = circ(DIAL.x, DIAL.y, 300), sq = rect(556, 612, 214, 214), tr = tri3([1270, 168], [1392, 392], [1148, 392]);
  const bar = rect(548, 800, 820, 26);
  for (const [p, d] of [[disc, 16], [sq, 14], [tr, 14], [bar, 10]]) castShadow(g, p, d, 0.22, 7);
  piece(g, sq, K.red, 8, { gx: 20, ga: 90 });
  piece(g, disc, K.blue, 9, { gx: 3 });
  // the disc's turning quarter-ring (a slow motorik rotation, one detent per beat)
  const qa = -Math.PI / 2 + (Math.floor((t - 58) / 0.5) + E.outBack(clamp(((t - 58) % 0.5) / 0.2))) * Math.PI / 8;
  const qr = new Path2D(); qr.arc(DIAL.x, DIAL.y, 282, qa, qa + Math.PI / 2); qr.arc(DIAL.x, DIAL.y, 262, qa + Math.PI / 2, qa, true); qr.closePath();
  g.fillStyle = 'rgba(247,244,236,0.92)'; g.fill(qr);
  // inner concentric rule
  g.strokeStyle = 'rgba(247,244,236,0.35)'; g.lineWidth = 1.5; g.beginPath(); g.arc(DIAL.x, DIAL.y, 230, 0, 7); g.stroke();
  piece(g, tr, K.yellow, 8, { gy: 30 });
  piece(g, bar, K.ink, 7);
  // the dial pointer: a red wedge riding outside the ticks, stepping station to station on the beat
  const f = tunedF(t), a = fAng(f);
  g.save(); g.translate(DIAL.x + Math.cos(a) * (DIAL.r0 - 22), DIAL.y + Math.sin(a) * (DIAL.r0 - 22)); g.rotate(a);
  const wedge = tri3([16, 0], [-12, -11], [-12, 11]); castShadow(g, wedge, 5, 0.25, 3); piece(g, wedge, K.red, 4, { grain: false });
  g.restore();
  // hairline from the hub to the pointer (printed construction line)
  g.strokeStyle = 'rgba(247,244,236,0.5)'; g.lineWidth = 1; g.setLineDash([6, 6]); g.beginPath(); g.moveTo(DIAL.x, DIAL.y); g.lineTo(DIAL.x + Math.cos(a) * 296, DIAL.y + Math.sin(a) * 296); g.stroke(); g.setLineDash([]);
}
function stationIdx(t) { return t < PRESS ? 2 : (2 + Math.floor((t - PRESS) / 0.5) + 1) % 6; }
function tunedF(t) {
  if (t < PRESS) return STATIONS[2][1] - 0.4 + 0.4 * smooth(inv(58.2, 58.9, t));
  const n = Math.floor((t - PRESS) / 0.5), i0 = (2 + n) % 6, i1 = (3 + n) % 6, k = spring(((t - PRESS) % 0.5), 3.2, 0.5);
  return lerp(STATIONS[i0][1], STATIONS[i1][1], k);
}

// ---------------- the wordmark: built piece by piece on the sixteenths ----------------
const WM = [
  ['arch', 119, 72, 23, 9, K.ink], ['arch', 151, 72, 23, 9, K.ink], ['rect', 96, 72, 14, 36, K.ink], ['rect', 128, 72, 14, 36, K.ink], ['rect', 160, 72, 14, 36, K.ink],
  ['ring', 214, 79, 29, 15, K.red], ['ring', 282, 79, 29, 15, K.blue], ['tri', 324, 50, 386, 50, 355, 108, K.yellow], ['rect', 398, 66, 14, 42, K.ink], ['rect', 398, 48, 14, 14, K.red],
];
const wmPath = (p) => p[0] === 'arch' ? arch(p[1], p[2], p[3], p[4]) : p[0] === 'rect' ? rect(p[1], p[2], p[3], p[4]) : p[0] === 'ring' ? ring(p[1], p[2], p[3], p[4]) : tri3([p[1], p[2]], [p[3], p[4]], [p[5], p[6]]);
const wmCol = (p) => p[p.length - 1];
function wordmark(g, t, c) {
  plane(g, c, 0.98);
  WM.forEach((p, i) => {
    const td = 58.62 + i * 0.125, d = t - td, path = wmPath(p);
    if (d < 0) { g.save(); g.setLineDash([4, 4]); g.lineWidth = 1.2; g.strokeStyle = 'rgba(21,20,18,0.45)'; g.stroke(path); g.restore(); return; }
    const fall = d < 0.09 ? -70 * (1 - E.in(d / 0.09)) : 0, bounce = d >= 0.09 ? -6 * Math.exp(-(d - 0.09) * 18) * Math.abs(Math.sin((d - 0.09) * 30)) : 0;
    g.save(); g.translate(0, fall + bounce);
    castShadow(g, path, 6 + Math.max(0, -fall) * 0.25, 0.25 * (1 - Math.min(0.6, -fall / 100)), 3);
    piece(g, path, wmCol(p), 4, { grain: false });
    g.restore();
  });
}

// ---------------- dynamic printed UI ----------------
function pageDynamic(g, t, c) {
  plane(g, c, 0.9);
  // nav underline: steps on the bars
  const nx = [[820, 74], [940, 52], [1036, 58], [1136, 92]], ni = t < 59.5 ? 0 : t < 60.5 ? 1 : 2, pi = Math.max(0, ni - 1);
  const k = ni === 0 ? 1 : E.hard(clamp((t - (ni === 1 ? 59.5 : 60.5)) / 0.18));
  g.fillStyle = K.red; g.fillRect(lerp(nx[pi][0], nx[ni][0], k), 106, lerp(nx[pi][1], nx[ni][1], k), 6);
  // active station: a yellow block slides to the row on each beat
  const si = stationIdx(t), sp = t < PRESS ? 2 : (si + 5) % 6, sk = t < PRESS ? 1 : E.hard(clamp(((t - PRESS) % 0.5) / 0.14));
  const y = lerp(ROWY(sp), ROWY(si), sp > si ? 1 : sk);
  g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = K.yellow; g.fillRect(96, y + 4, 464, 48); g.restore();
  g.fillStyle = K.ink; g.fillRect(96, y + 4, 6, 48);
  // on-air clock
  const s = 42 + Math.max(0, Math.floor(t - PRESS));
  g.fillStyle = K.blue; g.fillRect(1700, 290, 110, 40);
  M(g, `00:${String(s).padStart(2, '0')}`, 1810, 316, 26, K.white, { align: 'right', w: 700 });
  // live dot blinks on the beat
  if (Math.floor(t * 2) % 2 === 0) { g.fillStyle = K.red; g.beginPath(); g.arc(1460, 216, 6, 0, 7); g.fill(); }
  // sequencer: notes as primary shapes, the playhead on the sixteenths once playing
  const step = t < PRESS ? -1 : Math.floor((t - PRESS) / 0.125) % 16;
  if (step >= 0) { g.fillStyle = 'rgba(210,50,31,0.14)'; g.fillRect(SEQ.x + step * SEQ.cw - 2, SEQ.y, 24, SEQ.ch * 4); g.fillStyle = K.red; g.fillRect(SEQ.x + step * SEQ.cw - 2, SEQ.y - 8, 24, 4); }
  const ph = t < PRESS ? 0 : ((t - PRESS) % 0.125) / 0.125;
  NOTES.forEach((row, rI) => row.forEach((sI) => {
    const x = SEQ.x + sI * SEQ.cw + 10.5, yy = SEQ.y + rI * SEQ.ch + 14.5, hit = sI === step, pop = hit ? 1 + 0.35 * Math.exp(-ph * 5) : 1, on = t < PRESS ? 0.45 : 1;
    g.save(); g.translate(x, yy); g.scale(pop, pop); g.globalAlpha = on;
    if (rI === 0) { g.fillStyle = K.ink; g.beginPath(); g.arc(0, 0, 8, 0, 7); g.fill(); }
    else if (rI === 1) { g.fillStyle = K.red; g.fillRect(-8, -8, 16, 16); }
    else if (rI === 2) { g.fillStyle = K.yellow; triPath(g, 0, -8, 8, 7, -8, 7); g.fill(); }
    else { g.fillStyle = K.blue; g.fillRect(-9, -4, 18, 8); }
    g.restore();
  }));
  // volume knob (square) breathes with the kick
  const kick = t < PRESS ? 0 : Math.exp(-(((t - PRESS) % 0.5) / 0.5) * 6);
  g.fillStyle = K.ink; g.fillRect(1600, 445, 150 + 10 * kick, 5);
  g.fillStyle = K.yellow; g.fillRect(1744 + 10 * kick, 434, 26, 26); g.strokeStyle = K.ink; g.lineWidth = 2; g.strokeRect(1744 + 10 * kick + 1, 435, 24, 24);
  // bottom level meter: 24 squares
  const lv = t < PRESS ? 3 : 8 + 14 * kick * (0.7 + 0.3 * Math.abs(noise1(t * 4, 3)));
  for (let i = 0; i < 24; i++) { g.fillStyle = i < lv ? (i > 19 ? K.red : i > 14 ? K.yellow : K.ink) : 'rgba(21,20,18,0.12)'; g.fillRect(1430 + i * 13, 930, 9, 14); }
}

// ---------------- the red play disc (wooden, raised), pressed on the 59.0 beat ----------------
const PD = { x: 1362, y: 452, r: 52 };
function playDisc(g, t, c) {
  plane(g, c, 0.97);
  const pk = clamp(1 - Math.abs(t - PRESS) / 0.07) + (t > PRESS ? Math.exp(-(t - PRESS) * 12) * 0.3 : 0), dz = 9 - 7 * clamp(pk);
  const disc = circ(PD.x, PD.y, PD.r);
  castShadow(g, disc, dz * 1.6, 0.25, 5);
  g.save(); g.translate(-SUN[0] * (dz - 9) * 0.3, -SUN[1] * (dz - 9) * 0.3); piece(g, disc, K.red, dz, { gx: 10 });
  const playing = t >= PRESS;
  g.fillStyle = K.white;
  if (!playing) { g.beginPath(); g.moveTo(PD.x - 14, PD.y - 22); g.lineTo(PD.x + 24, PD.y); g.lineTo(PD.x - 14, PD.y + 22); g.closePath(); g.fill(); }
  else { g.fillRect(PD.x - 17, PD.y - 20, 12, 40); g.fillRect(PD.x + 5, PD.y - 20, 12, 40); }
  g.restore();
  // a ripple of concentric construction circles from the press
  const d = t - PRESS;
  if (d > 0 && d < 0.6) for (let i = 0; i < 3; i++) { const k = clamp((d - i * 0.08) / 0.45); if (k <= 0) continue; g.strokeStyle = `rgba(210,50,31,${0.7 * (1 - k)})`; g.lineWidth = 2.5; g.beginPath(); g.arc(PD.x, PD.y, PD.r + 10 + 90 * E.out(k), 0, 7); g.stroke(); }
}

// ---------------- Moovi, built from painted wooden geometry ----------------
function mState(t) {
  const L = mooviLife(t, 20);
  const pw = smooth(inv(58.72, 58.98, t)) * (1 - smooth(inv(59.22, 59.48, t)));
  const cw = smooth(inv(59.86, 60.0, t)) * (1 - smooth(inv(60.42, 60.66, t)));
  const hop = t > CHEER - 0.04 && t < CHEER + 0.42 ? Math.sin(Math.PI * clamp((t - CHEER + 0.04) / 0.46)) : 0;
  L.lift -= 13 * hop;
  const land = t > CHEER + 0.42 ? Math.exp(-(t - CHEER - 0.42) * 10) * Math.cos((t - CHEER - 0.42) * 22) : 0;
  L.squash *= 1 - 0.09 * land - 0.06 * Math.exp(-Math.abs(t - (CHEER - 0.06)) * 30) + 0.05 * hop;
  // halo: two extra metronome steps during the cheer (integrated, never jumps)
  const ex = [60.0, 60.2, 60.4].reduce((s, st) => s + E.outBack(clamp((t - st) / 0.16)), 0) * Math.PI / 4;
  const g = mooviGeom(t, { life: L, pose: { cheer: cw }, halo: haloAngle(t, 1) + ex });
  if (pw > 0) {
    const tx = (PD.x - PD.r - 12 - 960) / ANCHOR.s, ty = (PD.y - 590) / ANCHOR.s, push = 3 * Math.exp(-Math.max(0, t - PRESS) * 10) * smooth(inv(PRESS - 0.05, PRESS, t));
    g.hands[1].x = lerp(g.hands[1].x, tx + push, pw); g.hands[1].y = lerp(g.hands[1].y, ty, pw);
  }
  return { g, L };
}
function bauMoovi(gx, t, c) {
  const { g } = mState(t), s = ANCHOR.s;
  plane(gx, c, 1); gx.translate(960, 590);
  // geometry in px
  const P = (x, y) => [x * s, y * s];
  const b = g.body, bx = b.x * s, by = b.y * s, brx = b.rx * s, bry = b.ry * s;
  const body = new Path2D(); body.ellipse(bx, by, brx, bry, 0, 0, Math.PI * 2);
  const feet = g.feet.map(f => { const p = new Path2D(); p.arc(f.x * s, f.y * s + 6, f.r * s + 4, 0, Math.PI * 2); return p; });
  const hands = g.hands.map(h => circ(h.x * s, h.y * s, h.r * s));
  const arms = g.arms.map(a => { const [x0, y0] = P(a.a.x, a.a.y), [x1, y1] = P(a.b.x, a.b.y), dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1, nx = -dy / l * a.r * s * 0.82, ny = dx / l * a.r * s * 0.82;
    const p = new Path2D(); p.moveTo(x0 + nx, y0 + ny); p.lineTo(x1 + nx, y1 + ny); p.lineTo(x1 - nx, y1 - ny); p.lineTo(x0 - nx, y0 - ny); p.closePath(); return p; });
  const h = g.halo, hx = h.x * s, hy = h.y * s;
  const hring = new Path2D(); hring.ellipse(hx, hy, (h.R + h.T) * s, (h.R + h.T) * s * h.tilt, h.roll, 0, Math.PI * 2); hring.ellipse(hx, hy, (h.R - h.T) * s, (h.R - h.T) * s * h.tilt, h.roll, Math.PI * 2, 0, true);
  const spokes = h.spokes.map(sp => { const x1 = sp.x * s, y1 = sp.y * s, dx = x1 - hx, dy = y1 - hy, l = Math.hypot(dx, dy) || 1, w = h.spoke * s * 0.55, nx = -dy / l * w, ny = dx / l * w;
    const p = new Path2D(); p.moveTo(hx + nx, hy + ny); p.lineTo(x1 + nx, y1 + ny); p.lineTo(x1 - nx, y1 - ny); p.lineTo(hx - nx, hy - ny); p.closePath(); return p; });
  // cast shadow of the whole figure on the page / disc behind
  const all = new Path2D(); all.addPath(body); feet.forEach(p => all.addPath(p)); hands.forEach(p => all.addPath(p)); arms.forEach(p => all.addPath(p)); all.addPath(hring); spokes.forEach(p => all.addPath(p));
  h.spokes.forEach(sp => all.addPath(circ(sp.x * s, sp.y * s, h.knob * s)));
  castShadow(gx, all, 30, 0.24, 9);
  // halo: back knobs, ring + spokes, front knobs, hub
  const KC = [K.red, K.yellow, K.blue];
  const knob = (sp, i) => { const r = h.knob * s * (0.86 + 0.14 * (sp.front + 1) / 2); piece(gx, circ(sp.x * s, sp.y * s, r), KC[i % 3], 4, { grain: false }); };
  h.spokes.forEach((sp, i) => { if (sp.front < 0) knob(sp, i); });
  spokes.forEach((p, i) => piece(gx, p, K.ink, 3, { grain: false }));
  piece(gx, hring, K.ink, 4);
  h.spokes.forEach((sp, i) => { if (sp.front >= 0) knob(sp, i); });
  piece(gx, circ(hx, hy, h.hub * s), K.white, 3, { grain: false }); gx.fillStyle = K.ink; gx.beginPath(); gx.arc(hx, hy, h.hub * s * 0.38, 0, 7); gx.fill();
  // arms (black bars) behind the body, feet, body, hands
  arms.forEach(p => piece(gx, p, K.ink, 5));
  feet.forEach((p, i) => piece(gx, p, K.yellow, 6, { gx: i * 60 }));
  piece(gx, body, K.white, 10, { gx: 7, ga: 12 });
  // the constructed shading: the lower-right half of the disc in ice blue, cut on the 45-degree diameter
  gx.save(); gx.clip(body);
  const ca = Math.cos(-Math.PI / 4), sa = Math.sin(-Math.PI / 4);
  gx.beginPath(); gx.moveTo(bx - ca * 400, by - sa * 400); gx.lineTo(bx + ca * 400, by + sa * 400); gx.lineTo(bx + 400, by + 400); gx.closePath();
  gx.fillStyle = K.ice; gx.fill();
  gx.globalCompositeOperation = 'overlay'; gx.globalAlpha = 0.4; const gp = gx.createPattern(S.grain, 'repeat'); gp.setTransform(new DOMMatrix().rotate(20)); gx.fillStyle = gp; gx.fill(); gx.globalCompositeOperation = 'source-over'; gx.globalAlpha = 1;
  // a compass-drawn inner circle (construction line) + the quarter-arc of blue on the shaded side
  gx.strokeStyle = 'rgba(29,75,155,0.55)'; gx.lineWidth = 2; gx.beginPath(); gx.ellipse(bx, by, brx * 0.78, bry * 0.78, 0, 0, Math.PI * 2); gx.stroke();
  gx.restore();
  gx.strokeStyle = K.ink; gx.lineWidth = 2.5; gx.stroke(body);
  hands.forEach((p, i) => piece(gx, p, K.red, 6, { gx: i * 33 }));
  // eyes: tall ink ellipses with constructed highlights (a disc and a small square)
  for (const e of g.eyes) {
    const ex = e.x * s, ey = e.y * s, rx = e.rx * s, ry = e.ry * s;
    gx.fillStyle = K.ink; gx.beginPath(); gx.ellipse(ex, ey, rx, ry, 0, 0, 7); gx.fill();
    if (ry > 8) {
      gx.save(); gx.beginPath(); gx.ellipse(ex, ey, rx, ry, 0, 0, 7); gx.clip(); gx.fillStyle = K.blue; gx.fillRect(ex - rx, ey + ry * 0.38, rx * 2, ry); gx.restore();
      gx.fillStyle = K.white; gx.beginPath(); gx.arc(ex + rx * 0.3, ey - ry * 0.4, rx * 0.26, 0, 7); gx.fill();
      gx.fillRect(ex - rx * 0.4, ey + ry * 0.22, rx * 0.2, rx * 0.2);
    }
  }
}

// ---------------- light + foreground ----------------
function window_(g, t, c) {
  // curtain-wall mullion shadows, drifting with the sun
  plane(g, c, 0.9);
  g.save(); g.globalCompositeOperation = 'multiply';
  const dx = (t - 57) * 18;
  g.transform(1, 0, -0.32, 1, 0, 0);
  g.fillStyle = 'rgba(120,96,70,0.09)';
  for (let i = -2; i < 8; i++) { const x = -260 + i * 330 + dx; g.fillRect(x, -200, 30, 1500); g.fillRect(x + 165, -200, 10, 1500); }
  for (let j = 0; j < 4; j++) g.fillRect(-1000, 300 + j * 360 - 160, 4000, 22);
  g.restore();
  // warm light pooling from the upper-left
  g.setTransform(1, 0, 0, 1, 0, 0);
  const lg = g.createRadialGradient(300, 80, 50, 300, 80, 1500); lg.addColorStop(0, 'rgba(255,236,200,0.16)'); lg.addColorStop(1, 'rgba(255,236,200,0)');
  g.save(); g.globalCompositeOperation = 'screen'; g.fillStyle = lg; g.fillRect(0, 0, W, H); g.restore();
}
function foreground(g, t, c) {
  for (const f of S.fg) { plane(g, c, f.pf); const s = f.s.width; g.save(); g.translate(f.x + noise1(t * 0.5, f.x) * 6, f.y + noise1(t * 0.4, f.y) * 5); g.rotate(f.r); g.drawImage(f.s, -s / 2, -s / 2); g.restore(); }
}

export function renderWorld(ctx, t) {
  const c = cam(t);
  ctx.save();
  ctx.fillStyle = K.paper2; ctx.fillRect(0, 0, W, H);
  plane(ctx, c, 0.9); ctx.drawImage(S.page, PAGE.ox, PAGE.oy);
  pageDynamic(ctx, t, c);
  composition(ctx, t, c);
  wordmark(ctx, t, c);
  playDisc(ctx, t, c);
  bauMoovi(ctx, t, c);
  window_(ctx, t, c);
  foreground(ctx, t, c);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  vignette(ctx, 0.2, '60,40,20');
  grain(ctx, t, 0.045, 20);
  ctx.restore();
}

// ---------------- transition: POINT, LINE, PLANE ----------------
function render(ctx, t, api) {
  if (!S) return;
  if (t < TX) { renderWorld(ctx, t); return; }
  const PX = 46, PY = 590;
  const kp = t - TX, pr = spring(kp, 4, 0.42) * 24;                       // the point lands
  const kl = E.out(clamp((t - (TX + 0.1)) / 0.1));                        // shoots into a line
  const km = SWEEP(clamp((t - (TX + 0.19)) / 0.38));                     // dragged into a plane
  const lx = lerp(PX, W + 40, km), lw = lerp(16, 26, kl);
  renderWorld(ctx, t);
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (km > 0) {
    const [B, bg] = layer('bh-next'); bg.clearRect(0, 0, W, H); api.renderScene(NX, bg, t);
    // the line's cast shadow on the outgoing page
    const sg = ctx.createLinearGradient(lx, 0, lx + 90, 0); sg.addColorStop(0, 'rgba(48,34,18,0.32)'); sg.addColorStop(1, 'rgba(48,34,18,0)');
    ctx.fillStyle = sg; ctx.fillRect(lx, 0, 90, H);
    ctx.drawImage(B, 0, 0, lx, H, 0, 0, lx, H);
  }
  if (kl <= 0) { // the point
    ctx.fillStyle = 'rgba(48,34,18,0.25)'; ctx.beginPath(); ctx.arc(PX + 5, PY + 5, pr, 0, 7); ctx.fill();
    ctx.fillStyle = K.red; ctx.beginPath(); ctx.arc(PX, PY, pr, 0, 7); ctx.fill();
  } else {
    const top = lerp(PY - lw / 2, -20, kl), bot = lerp(PY + lw / 2, H + 20, kl);
    ctx.fillStyle = shade(K.red, 0.62); ctx.fillRect(lx - lw / 2 + 4, top, lw, bot - top);
    ctx.fillStyle = K.red; ctx.beginPath(); ctx.roundRect(lx - lw / 2, top, lw, bot - top, lw / 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,240,220,0.55)'; ctx.fillRect(lx - lw / 2 + 2, top + lw / 2, 2, bot - top - lw);
  }
  ctx.restore();
}

export default { t0: T0, t1: T1, setup, render };
