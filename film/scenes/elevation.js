// 09 / 100 Paper and ink elevation, t 25.5 -> 28.5 (valid from 24.9: liquid glass composites us at ANCHOR). Canvas 2D.
// A music app at dusk built as real card stock under one soft key light: every sheet at a measured height (1/2/4/6/
// 8 dp) casting a key + ambient shadow, paper grain, an original 2 px icon set. Moovi is the topmost paper: a stack of
// cut sheets (ice-deep base with feet, ice mid with arms, white body, ink eye cut-outs, a two-ply paper halo wheel).
//
// Five ideas (hero): 1 a card grid with shadows / 2 a dialog over a list / 3 an elevation spec sheet / 4 a touch on
// Moovi's chest sends an ink ripple through his sheets and out across the layout, every card lifting as the wave
// passes (BUILT) / 5 ...under a window light whose soft bands lie across the desk (BUILT).
// Moovi's action: 1 wave / 2 pressed, sinks / 3 peels off / 4 touched: ripple runs down through his stack, the sheets
// lift apart 12 -> 20 dp, he waves while floating, settles (BUILT) / 5 he becomes the FAB (no: kept for the exit).
// Transition out -> swissgrid [27.9, 28.5): 1 crossfade / 2 ripple wipe / 3 a sheet slides over / 4 CONTAINER
// TRANSFORM: the FAB is pressed, rises and grows with its shadow and relaxing corners into the full frame, carrying
// the swiss page inside; Moovi stays topmost, his sheets flatten to 0 dp and swiss grid modules snap onto him (BUILT)
// / 5 shadows collapse into grid lines (unreadable in 0.6 s).
import { W, H, TL, ANCHOR, clamp, lerp, inv, smooth, E, bez, kf, spring, logScale, noise1, layer, mooviGeom, mooviPath, haloPath, haloRing, MOOVI } from '../core.js';
import { C, oc, grainTile, grainFill, txt, bakeShadow, icon, art, avatar, fibreTile, cutPath, INK } from './elevation/ui.js';
import * as SG from './swissgrid.js';

const [T0, T1] = TL.elevation, TT = T1 - 0.6;           // transition out starts 27.9
const TOUCH = 26.0, TOUCH_P = { x: 8, y: 10 };          // touch on his chest (units)
const Ec = bez(0.2, 0, 0, 1);                            // emphasized decelerate (container transform)

// ---------------- layout (world px; at ANCHOR world = screen) ----------------
const CARDS = [
  { id: 'rail', x: -700, y: 88, w: 820, h: 1500, r: 0, e: 1 },
  { id: 'A', x: 168, y: 136, w: 472, h: 316, r: 16, e: 2 },
  { id: 'B', x: 168, y: 476, w: 472, h: 224, r: 16, e: 1 },
  { id: 'C', x: 168, y: 724, w: 472, h: 150, r: 16, e: 1 },
  { id: 'D', x: 1290, y: 136, w: 540, h: 500, r: 16, e: 2 },
  { id: 'E', x: 1290, y: 660, w: 540, h: 214, r: 16, e: 1 },
  { id: 'F', x: 1854, y: 136, w: 506, h: 500, r: 16, e: 2 },
  { id: 'G', x: 1854, y: 660, w: 506, h: 440, r: 16, e: 1 },
  { id: 'bar', x: -700, y: -300, w: 3320, h: 388, r: 0, e: 4 },
];
const FAB = { x: 1774, y: 984, r: 56 };
const SNACK = { x: 720, y: 936, w: 480, h: 64 };
const MENU = { x: 1580, y: 430, w: 230, h: 176 };
const ROWS = [['Lumo Tide', 'Ana Vey', '3:42', '#2F4FA2', 'L'], ['Teska', 'Ruo Kass', '4:05', '#EF6A3E', 'T'], ['Varo Bloom', 'Ola Brenn', '2:58', '#5C8F7B', 'V'],
  ['Nimo Wave', 'Mira Tov', '5:11', '#8A6FB8', 'N'], ['Pell', 'Seb Lune', '3:27', '#C9A24A', 'P']];

let D = null;

// ---------------- camera: a log pull-back with an elevation-parallax orbit, back to ANCHOR by TT ----------------
function cam(t) {
  const u = t - T0;
  const zk = kf(u, [[0, 0], [1.3, 1, E.inOut], [2.4, 0, E.inOut]]);
  return {
    z: logScale(1, 0.8, zk), fx: 90 * zk, fy: -30 * zk,
    dx: kf(u, [[0, 0], [1.1, -1.5, E.inOut], [2.4, 0, E.inOut]]), dy: kf(u, [[0, 0], [1.4, -0.6, E.inOut], [2.4, 0, E.inOut]]),
    r: 0.006 * Math.sin(Math.PI * clamp(u / 2.4)),
  };
}
const pscale = (c, e) => c.z * (1 + (e - 12) * 0.0022);
function plane(ctx, c, e) {
  const s = pscale(c, e);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.translate(960, 540); ctx.rotate(c.r); ctx.translate(-960, -540);
  ctx.transform(s, 0, 0, s, 960 - (960 + c.fx) * s + c.dx * (e - 12), 590 - (590 + c.fy) * s + c.dy * (e - 12));
}
// world point -> screen for elevation e (no roll; used for the low-res shadow layer)
const toScreen = (c, e, x, y) => { const s = pscale(c, e); return [960 + (x - 960 - c.fx) * s + c.dx * (e - 12), 590 + (y - 590 - c.fy) * s + c.dy * (e - 12)]; };

// ---------------- events ----------------
const waveR = (t) => (t - TOUCH - 0.02) * 1700;
const waveLift = (t, x, y) => { if (t < TOUCH) return 0; const d = Math.hypot(x - 987, y - 624), r = waveR(t); return 3.2 * Math.exp(-(((d - r) / 260) ** 2)) * clamp(1 - r / 3200); };
function mooviState(t) {
  const up = spring(t - TOUCH - 0.04, 1.6, 0.5), down = E.inOut(inv(27.3, 27.8, t));
  const lift = 8 * up * (1 - down);                       // 12 -> 20 dp
  const flat = smooth(inv(TT + 0.05, TT + 0.3, t));        // flatten onto the swiss page
  const red = smooth(inv(TT + 0.08, TT + 0.34, t));
  const wave = smooth(inv(26.3, 26.55, t)) * (1 - smooth(inv(27.15, 27.4, t)));
  return { e: 12 + lift * (1 - flat), sep: (3.2 + lift * 0.45) * (1 - flat), flat, wave, lift, red };
}

// ---------------- setup: bake every sheet ----------------
function bakeCard(cd) {
  const big = cd.id === 'rail' || cd.id === 'bar', [c, g] = oc(cd.w + 3, cd.h + 3);
  const cp = big ? null : cutPath(cd.w, cd.h, cd.r, cd.w * 7 + cd.h, 0.75);
  if (cp) { g.save(); g.translate(0.9, 1.8); g.fillStyle = '#C9D2DD'; g.fill(cp); g.restore();     // the stock's cut thickness
            g.save(); g.translate(0.5, 0.9); g.fillStyle = '#E4E9EF'; g.fill(cp); g.restore(); }
  g.save(); if (cp) g.clip(cp); else { g.beginPath(); g.rect(0, 0, cd.w, cd.h); g.clip(); }
  g.fillStyle = cd.id === 'rail' ? C.rail : C.card; g.fillRect(0, 0, cd.w, cd.h);
  grainFill(g, D.grain, 0, 0, cd.w, cd.h, 0.55); grainFill(g, D.fibre, 0, 0, cd.w, cd.h, 0.6);
  // light top edge (paper catches the key)
  g.fillStyle = 'rgba(255,255,255,0.9)'; g.fillRect(0, 0, cd.w, 1.2);
  g.restore();
  if (cp) { g.save(); g.clip(cp); g.translate(0.8, 1.0); g.lineWidth = 1.2; g.strokeStyle = 'rgba(255,255,255,0.95)'; g.stroke(cp); g.restore(); }
  INK.bleed = true;
  const X = cd.id === 'rail' ? 700 : cd.id === 'bar' ? 700 : 0, Y = cd.id === 'bar' ? 300 : cd.id === 'rail' ? -88 : 0; // world->local helpers
  g.save(); g.translate(X, Y);
  if (cd.id === 'bar') {
    txt(g, 'Solvi', 156, -84, 32, 700, C.ink, { ls: -0.8 });
    g.fillStyle = C.acc; g.beginPath(); g.arc(250, -104, 5, 0, Math.PI * 2); g.fill();
    ['For you', 'Mixes', 'Radio', 'Saved', 'Live'].forEach((s, i) => txt(g, s, 680 + i * 150, -78, 17, 600, i === 0 ? C.ink : C.ink2, { align: 'center' }));
    txt(g, 'Tue 18:40', 1840, -84, 15, 500, C.ink3, { align: 'right' });
    g.fillStyle = C.line; g.fillRect(-700, -40, 3320, 1);
    icon(g, 'menu', 72, 44, 26, C.ink);
    g.fillStyle = '#EDF1F5'; g.beginPath(); g.roundRect(136, 16, 470, 56, 28); g.fill();
    g.strokeStyle = 'rgba(16,30,52,0.06)'; g.lineWidth = 1; g.stroke();
    icon(g, 'search', 172, 44, 22, C.ink2); txt(g, 'Search mixes, moods', 200, 50, 16, 400, C.ink3);
    txt(g, '⌘K', 576, 50, 13, 600, C.ink3, { align: 'right' });
    icon(g, 'bell', 1696, 44, 24, C.ink2); g.fillStyle = C.acc; g.beginPath(); g.arc(1706, 33, 4.5, 0, Math.PI * 2); g.fill();
    avatar(g, 1790, 44, 22, C.pri, 'M'); g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.arc(1790, 44, 22, 0, Math.PI * 2); g.stroke();
    // far right / far left bits revealed by the pull-back
    icon(g, 'heart', 1890, 44, 22, C.ink2); icon(g, 'more', 1960, 44, 22, C.ink2);
  } else if (cd.id === 'rail') {
    const items = [['home', 'Home', 176], ['explore', 'Discover', 268], ['library', 'Library', 360], ['radio', 'Radio', 452], ['heart', 'Liked', 544]];
    for (const [ic, lb, y] of items) {
      if (ic === 'home') { g.fillStyle = C.priT; g.beginPath(); g.roundRect(60 - 30, y - 16, 60, 32, 16); g.fill(); }
      icon(g, ic, 60, y, 22, ic === 'home' ? C.pri : C.ink2); txt(g, lb, 60, y + 36, 12, 600, ic === 'home' ? C.ink : C.ink2, { align: 'center' });
    }
    icon(g, 'sliders', 60, 790, 22, C.ink2); txt(g, 'Tune', 60, 826, 12, 600, C.ink2, { align: 'center' });
    g.fillStyle = 'rgba(16,30,52,0.08)'; g.fillRect(119, 0, 1, 1500);
  }
  g.restore();
  if (cd.id === 'A') {
    art(g, 24, 24, 132, 1);
    txt(g, 'NOW PLAYING', 178, 46, 12, 700, C.pri, { ls: 1.6 });
    txt(g, 'Siva Noon', 178, 84, 30, 650, C.ink, { ls: -0.6 });
    txt(g, 'Ola Brenn · Tarde set', 178, 112, 16, 400, C.ink2);
    icon(g, 'heart', 438, 80, 22, C.acc);
    icon(g, 'shuffle', 64, 272, 22, C.ink2); icon(g, 'prev', 152, 272, 24, C.ink); icon(g, 'next', 320, 272, 24, C.ink); icon(g, 'repeat', 408, 272, 22, C.pri);
    g.fillStyle = C.pri; g.beginPath(); g.arc(408, 292, 2, 0, Math.PI * 2); g.fill();
  } else if (cd.id === 'B') {
    txt(g, 'Mood', 24, 44, 19, 650, C.ink); txt(g, '2 selected', 448, 44, 14, 500, C.ink3, { align: 'right' });
    const chips = [['Calm', 24, 66, true], ['Nylon', 0, 66], ['Brush', 0, 66], ['Late', 24, 120, 'dyn'], ['Rain', 0, 120], ['Slow', 0, 120]];
    let x = 24, lastY = 66; D.chipLate = null;
    for (const [s, x0, y, sel] of chips) {
      if (y !== lastY) { x = 24; lastY = y; }
      g.font = `600 15px ${'"Inter Tight"'}`; const w = g.measureText(s).width + (sel === true ? 62 : 36);
      if (sel === 'dyn') D.chipLate = { x, y, w: w + 26, s };
      else chip(g, x, y, w, s, sel === true ? 1 : 0);
      x += (sel === 'dyn' ? w + 26 : w) + 10;
    }
    txt(g, '42 tracks · 2 h 36 m', 24, 200, 14, 500, C.ink3);
    txt(g, 'MIX', 448, 200, 14, 700, C.pri, { align: 'right', ls: 1.2 });
  } else if (cd.id === 'C') {
    icon(g, 'moon', 44, 46, 24, C.pri); txt(g, 'Sleep fade', 76, 53, 19, 650, C.ink); txt(g, 'Ends with the record', 76, 78, 14, 400, C.ink2);
    g.fillStyle = 'rgba(47,79,162,0.18)'; g.beginPath(); g.roundRect(24, 112, 330, 4, 2); g.fill();
    g.fillStyle = C.pri; g.beginPath(); g.roundRect(24, 112, 132, 4, 2); g.fill();
    for (let i = 0; i <= 6; i++) { g.fillStyle = i <= 2 ? 'rgba(255,255,255,0.8)' : 'rgba(47,79,162,0.45)'; g.beginPath(); g.arc(24 + i * 55, 114, 1.3, 0, Math.PI * 2); g.fill(); }
    g.fillStyle = C.pri; g.beginPath(); g.arc(156, 114, 9, 0, Math.PI * 2); g.fill();
    txt(g, '20 min', 448, 120, 15, 600, C.ink, { align: 'right' });
  } else if (cd.id === 'D') {
    txt(g, 'Up next', 24, 48, 21, 650, C.ink, { ls: -0.3 }); txt(g, 'See all', 516, 48, 15, 650, C.pri, { align: 'right' });
    ROWS.forEach(([a, b, d, col, l], i) => {
      const y = 76 + i * 80;
      if (i === 0) { g.fillStyle = 'rgba(47,79,162,0.06)'; g.fillRect(0, y, cd.w, 80); g.fillStyle = C.pri; g.fillRect(0, y + 14, 3, 52); }
      avatar(g, 48, y + 40, 22, col, l);
      txt(g, a, 88, y + 36, 17, 650, C.ink); txt(g, b, 88, y + 60, 14, 400, C.ink2);
      txt(g, d, 470, y + 46, 14, 500, C.ink3, { align: 'right' }); icon(g, 'more', 508, y + 40, 20, C.ink3);
      if (i < 4) { g.fillStyle = C.line; g.fillRect(88, y + 79, cd.w - 88, 1); }
    });
  } else if (cd.id === 'E') {
    txt(g, 'This week', 24, 46, 19, 650, C.ink); txt(g, '4 h 12 m', 516, 46, 19, 650, C.ink, { align: 'right' });
    txt(g, '+18% on last week', 516, 70, 13, 500, '#3E8A63', { align: 'right' });
    const v = [0.42, 0.66, 0.38, 0.8, 0.55, 0.92, 0.3];
    v.forEach((k, i) => { const x = 40 + i * 70, hh = k * 90; if (i !== 5) { g.fillStyle = 'rgba(47,79,162,0.22)'; g.beginPath(); g.roundRect(x, 180 - hh, 34, hh, [6, 6, 2, 2]); g.fill(); }
      txt(g, 'MTWTFSS'[i], x + 17, 204, 12, 600, i === 5 ? C.ink : C.ink3, { align: 'center' }); });
  } else if (cd.id === 'F') {
    txt(g, 'Stations', 24, 48, 21, 650, C.ink); icon(g, 'more', 486, 42, 20, C.ink3);
    [['Brisa FM', 0], ['Low Tide', 1], ['Kelo', 2], ['Nightbus', 3]].forEach(([s, i]) => {
      const x = 24 + (i % 2) * 236, y = 76 + Math.floor(i / 2) * 208;
      g.save(); g.translate(x, y); art(g, 0, 0, 222, i); g.restore();
      g.fillStyle = 'rgba(10,16,26,0.35)'; g.beginPath(); g.roundRect(x, y + 150, 222, 72, [0, 0, 10, 10]); g.fill();
      txt(g, s, x + 14, y + 188, 17, 650, '#fff'); txt(g, (i * 7 + 12) + 'k live', x + 14, y + 208, 12, 500, 'rgba(255,255,255,0.8)');
    });
  } else if (cd.id === 'G') {
    txt(g, 'Friends', 24, 48, 21, 650, C.ink);
    [['Ana Vey', 'Lumo Tide', '#2F4FA2', 'A'], ['Ruo Kass', 'Teska', '#EF6A3E', 'R'], ['Mira Tov', 'Kelo radio', '#8A6FB8', 'M'], ['Seb Lune', 'offline', '#9AA4B1', 'S']].forEach(([a, b, col, l], i) => {
      const y = 76 + i * 86; avatar(g, 48, y + 40, 24, col, l);
      if (i < 3) { g.fillStyle = '#3E8A63'; g.beginPath(); g.arc(66, y + 58, 6, 0, Math.PI * 2); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 2; g.stroke(); }
      txt(g, a, 88, y + 36, 17, 650, C.ink); txt(g, b, 88, y + 60, 14, 400, C.ink2);
      g.fillStyle = C.line; if (i < 3) g.fillRect(88, y + 85, cd.w - 88, 1);
    });
  }
  INK.bleed = false;
  return c;
}
function chip(g, x, y, w, s, sel) {
  g.save();
  g.beginPath(); g.roundRect(x + 0.5, y + 0.5, w - 1, 38, 10);
  if (sel > 0) { g.fillStyle = `rgba(47,79,162,${0.13 * sel})`; g.fill(); }
  g.strokeStyle = sel > 0.5 ? 'rgba(47,79,162,0.0)' : '#C7D0DA'; g.lineWidth = 1; g.stroke();
  const off = sel * 26;
  if (sel > 0) { g.globalAlpha = sel; icon(g, 'check', x + 22, y + 19.5, 18, C.pri, 2.4); g.globalAlpha = 1; }
  txt(g, s, x + 18 + off, y + 25, 15, 600, sel > 0.5 ? C.pri : C.ink);
  g.restore();
}
async function setup() {
  if (D) return;
  D = {};
  D.grain = grainTile(256, 5, 1); D.grainM = grainTile(256, 9, 1.6); D.fibre = fibreTile(512, 17, 1100);
  D.cards = {};
  for (const cd of CARDS) {
    D.cards[cd.id] = { img: bakeCard(cd), lo: bakeShadow(cd.w, cd.h, cd.r, cd.e), hi: bakeShadow(cd.w, cd.h, cd.r, cd.e + 4) };
  }
  D.snack = { lo: bakeShadow(SNACK.w, SNACK.h, 8, 6) };
  D.menu = { lo: bakeShadow(MENU.w, MENU.h, 10, 8) };
  D.fab = { lo: bakeShadow(112, 112, 56, 6), hi: bakeShadow(112, 112, 56, 12) };
  // surface (0 dp): cool paper with grain, baked at half res over the whole world
  const SW = 3320, SH = 1900, [s, sg] = oc(SW / 2, SH / 2);
  sg.fillStyle = C.surf; sg.fillRect(0, 0, SW / 2, SH / 2); grainFill(sg, D.grain, 0, 0, SW / 2, SH / 2, 0.8);
  D.surf = s;
  // light map (multiply): soft key from the upper left, window bands, cool falloff to the lower right
  const [lm, lg] = oc(SW / 8, SH / 8);
  lg.scale(1 / 8, 1 / 8); lg.translate(700, 400);
  const lr = lg.createRadialGradient(200, -200, 100, 200, -200, 2900);
  lr.addColorStop(0, '#FFFFFF'); lr.addColorStop(0.45, '#F6F7F9'); lr.addColorStop(1, '#C9D2DE'); lg.fillStyle = lr; lg.fillRect(-700, -400, SW, SH);
  lg.save(); lg.filter = 'blur(60px)'; lg.globalCompositeOperation = 'multiply'; lg.fillStyle = '#CDD5E0';
  for (let i = 0; i < 5; i++) { lg.save(); lg.translate(300 + i * 430, 0); lg.transform(1, 0, -0.55, 1, 0, 0); lg.fillRect(0, -500, 150, 2600); lg.restore(); }
  lg.restore();
  D.light = lm;
  // foreground sheet at 64 dp, defocused
  const [fs, fg] = oc(1100, 800), [fc, fcg] = oc(1100, 800);
  fcg.fillStyle = '#FDFEFF'; fcg.beginPath(); fcg.roundRect(60, 60, 900, 600, 30); fcg.fill();
  art(fcg, 100, 300, 240, 2); fcg.fillStyle = '#C9D1DB'; fcg.fillRect(380, 330, 300, 30); fcg.fillStyle = '#DDE3EA'; fcg.fillRect(380, 384, 200, 20);
  fcg.fillStyle = '#E3E8EE'; fcg.fillRect(100, 600, 760, 8); fcg.fillStyle = '#EF6A3E'; fcg.fillRect(100, 600, 300, 8);
  fg.filter = 'blur(18px)'; fg.fillStyle = 'rgba(16,30,52,0.22)'; fg.beginPath(); fg.roundRect(90, 120, 900, 600, 30); fg.fill();
  fg.filter = 'blur(11px)'; fg.drawImage(fc, 0, 0);
  D.fg = fs;
  // the swiss page (for the container transform)
  if (SG.prepare) await SG.prepare();
}

// ---------------- drawing pieces ----------------
function drawShadowSprite(ctx, sp, x, y, a = 1) { if (a <= 0) return; ctx.globalAlpha = a; ctx.drawImage(sp.c, x - sp.pad, y - sp.pad); ctx.globalAlpha = 1; }
function drawCard(ctx, c, t, cd) {
  const lift = cd.id === 'bar' || cd.id === 'rail' ? 0 : waveLift(t, cd.x + cd.w / 2, cd.y + cd.h / 2), e = cd.e + lift;
  plane(ctx, c, e);
  const S = D.cards[cd.id], k = clamp(lift / 4);
  drawShadowSprite(ctx, S.lo, cd.x, cd.y, 1 - k); drawShadowSprite(ctx, S.hi, cd.x, cd.y, k);
  ctx.drawImage(S.img, cd.x, cd.y);
  ctx.translate(cd.x, cd.y);
  dynamic(ctx, t, cd);
}
function eqIcon(ctx, x, y, t) {
  ctx.fillStyle = C.acc;
  for (let i = 0; i < 3; i++) { const h = 6 + 12 * (0.5 + 0.5 * Math.sin(t * (9 + i * 3.3) + i * 1.7)) * (0.6 + 0.4 * noise1(t * 3 + i, 4)); ctx.beginPath(); ctx.roundRect(x + i * 6, y - h, 4, h, 2); ctx.fill(); }
}
function ripple(ctx, x, y, r, a, col = '41,77,143') {
  if (a <= 0 || r <= 0) return;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(${col},${0.10 * a})`); g.addColorStop(0.9, `rgba(${col},${0.13 * a})`); g.addColorStop(0.97, `rgba(${col},${0.16 * a})`); g.addColorStop(1, `rgba(${col},0)`);
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
}
function dynamic(ctx, t, cd) {
  if (cd.id === 'A') {
    const pos = 72 + (t - 20) * 1.0, dur = 228, k = pos / dur, x0 = 24, x1 = 448, xx = lerp(x0, x1, k);
    ctx.fillStyle = 'rgba(47,79,162,0.18)'; ctx.beginPath(); ctx.roundRect(x0, 194, x1 - x0, 4, 2); ctx.fill();
    ctx.fillStyle = C.pri; ctx.beginPath(); ctx.roundRect(x0, 194, xx - x0, 4, 2); ctx.fill();
    ctx.save(); ctx.shadowColor = 'rgba(16,30,52,0.3)'; ctx.shadowBlur = 4; ctx.shadowOffsetY = 1.5; ctx.fillStyle = C.pri; ctx.beginPath(); ctx.arc(xx, 196, 9, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    const f = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
    txt(ctx, f(pos), x0, 226, 13, 500, C.ink3); txt(ctx, '-' + f(dur - pos), x1, 226, 13, 500, C.ink3, { align: 'right' });
    eqIcon(ctx, 395, 88, t);
    // play button (3 dp)
    ctx.save(); ctx.shadowColor = 'rgba(16,30,52,0.28)'; ctx.shadowBlur = 8; ctx.shadowOffsetY = 3; ctx.fillStyle = C.pri; ctx.beginPath(); ctx.arc(236, 272, 31, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    icon(ctx, 'pause', 236, 272, 26, '#fff');
  } else if (cd.id === 'B' && D.chipLate) {
    const q = D.chipLate, k = E.outBack(inv(27.02, 27.3, t));
    ctx.save(); ctx.beginPath(); ctx.roundRect(q.x, q.y, q.w, 39, 10); ctx.clip();
    chip(ctx, q.x, q.y, q.w, q.s, clamp(k, 0, 1.08));
    const rt = t - 26.96; if (rt > 0) ripple(ctx, q.x + 30, q.y + 20, 20 + rt * 420, clamp(1 - rt / 0.55));
    ctx.restore();
  } else if (cd.id === 'C') {
    const k = E.inOut(inv(27.45, 27.68, t)), x = 404, y = 50;
    ctx.fillStyle = k > 0.5 ? C.acc : '#DCE2E9'; ctx.globalAlpha = 1; ctx.beginPath(); ctx.roundRect(x, y - 16, 52, 32, 16); ctx.fill();
    if (k <= 0.5) { ctx.strokeStyle = '#9AA4B1'; ctx.lineWidth = 2; ctx.beginPath(); ctx.roundRect(x + 1, y - 15, 50, 30, 15); ctx.stroke(); }
    const tx = lerp(x + 16, x + 36, k), tr = lerp(8, 12, k);
    ctx.save(); ctx.shadowColor = 'rgba(16,30,52,0.25)'; ctx.shadowBlur = 3; ctx.shadowOffsetY = 1; ctx.fillStyle = k > 0.5 ? '#fff' : '#7D8794'; ctx.beginPath(); ctx.arc(tx, y, tr, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    if (k > 0.5) icon(ctx, 'check', tx, y, 14, C.acc, 2.6);
  } else if (cd.id === 'D') {
    const rt = t - 26.9; if (rt > 0) {
      ctx.save(); ctx.beginPath(); ctx.rect(0, 156, cd.w, 80); ctx.clip();
      ctx.fillStyle = `rgba(41,77,143,${0.05 * clamp(rt / 0.1) * clamp(1 - (rt - 0.5) / 0.4)})`; ctx.fillRect(0, 156, cd.w, 80);
      ripple(ctx, 300, 196, 30 + rt * 900, clamp(1 - rt / 0.75)); ctx.restore();
    }
  } else if (cd.id === 'E') {
    const k = 0.92 * (0.82 + 0.18 * E.out(inv(25.2, 27.6, t))), hh = k * 90, x = 40 + 5 * 70;
    ctx.fillStyle = C.acc; ctx.beginPath(); ctx.roundRect(x, 180 - hh, 34, hh, [6, 6, 2, 2]); ctx.fill();
    txt(ctx, Math.round(48 + 14 * E.out(inv(25.2, 27.6, t))) + 'm', x + 17, 180 - hh - 8, 12, 650, C.acc, { align: 'center' });
  } else if (cd.id === 'bar') {
    const k = E.inOut(inv(26.45, 26.8, t)), x = lerp(680, 830, k), w = lerp(64, 56, k) + 26 * Math.sin(Math.PI * k);
    ctx.fillStyle = C.acc; ctx.beginPath(); ctx.roundRect(700 + x - w / 2, 300 - 44, w, 3, [3, 3, 0, 0]); ctx.fill();
  }
}
// Moovi's paper body: a stack of cut sheets
const _p = {};
function sheetPaths(g) {
  const P0 = mooviPath(g), b = g.body;
  const P1 = new Path2D(); P1.ellipse(b.x, b.y - 0.8, b.rx * 0.955, b.ry * 0.94, 0, 0, Math.PI * 2);
  for (const h of g.hands) { P1.moveTo(h.x + h.r * 0.74, h.y - 0.6); P1.arc(h.x, h.y - 0.6, h.r * 0.74, 0, Math.PI * 2); }
  const P2 = new Path2D(); P2.ellipse(b.x, b.y - 1.6, b.rx * 0.9, b.ry * 0.875, 0, 0, Math.PI * 2);
  return [P0, P1, P2];
}
function paperSheet(ctx, path, col, edge, pxs, sep, k, t, M, rip) {
  // k = sheet index (0 bottom). sheet offset toward the camera-up; shadow onto the sheet below.
  const ox = -0.5 * sep * k, oy = -0.9 * sep * k;
  ctx.save(); ctx.translate(ox, oy);
  if (k > 0 && sep > 0.02) {
    ctx.save(); ctx.shadowColor = `rgba(16,34,62,${0.34 + 0.06 * sep / 4})`; ctx.shadowBlur = (1.5 + sep * 1.6) * pxs; ctx.shadowOffsetX = sep * 0.5 * pxs; ctx.shadowOffsetY = sep * 0.9 * pxs;
    ctx.fillStyle = edge; ctx.fill(path); ctx.restore();
  }
  ctx.save(); ctx.translate(0.45, 0.85); ctx.fillStyle = edge; ctx.fill(path); ctx.restore(); // the cut edge (paper thickness)
  ctx.fillStyle = col; ctx.fill(path);
  ctx.save(); ctx.clip(path);
  if (k === 2) {
    const gr = ctx.createRadialGradient(-22, -30, 4, -6, -6, 74); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.7, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(176,206,232,0.35)');
    ctx.fillStyle = gr; ctx.fillRect(-70, -70, 140, 140);
  }
  ctx.save(); ctx.scale(1 / pxs * 1.1, 1 / pxs * 1.1); grainFill(ctx, k === 2 ? D.grainM : D.grain, -80 * pxs, -80 * pxs, 160 * pxs, 160 * pxs, k === 2 ? 0.55 : 0.5); ctx.restore();
  if (rip) { const rt = t - TOUCH - (2 - k) * 0.07; if (rt > 0) { const R = 6 + 190 * E.out(clamp(rt / 0.9)) , a = clamp(1 - (rt - 0.3) / 0.6);
    if (a > 0) { const x = TOUCH_P.x - ox, y = TOUCH_P.y - oy; ctx.fillStyle = `rgba(41,77,143,${0.07 * a})`; ctx.beginPath(); ctx.arc(x, y, R, 0, Math.PI * 2); ctx.fill();
      const rg = ctx.createRadialGradient(x, y, R * 0.8, x, y, R); rg.addColorStop(0, 'rgba(41,77,143,0)'); rg.addColorStop(1, `rgba(41,77,143,${0.16 * a})`); ctx.fillStyle = rg; ctx.fill();
      if (k === 2) { ctx.fillStyle = `rgba(41,77,143,${0.025 * clamp(rt / 0.08) * a})`; ctx.fillRect(-80, -80, 160, 160); } } } }
  if (k > 0) { ctx.translate(0.7, 1.0); ctx.lineWidth = 1.4; ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.stroke(path); } // light catches the top-left cut
  ctx.restore();
  ctx.restore();
}
function paperEyes(ctx, g, sep, pxs) {
  const o = -0.9 * sep * 2.6, ox = -0.5 * sep * 2.6;
  for (const e of g.eyes) {
    ctx.save(); ctx.translate(e.x + ox, e.y + o);
    ctx.save(); ctx.shadowColor = 'rgba(10,20,40,0.35)'; ctx.shadowBlur = (1.2 + sep) * pxs; ctx.shadowOffsetY = (0.5 + sep * 0.8) * pxs;
    ctx.fillStyle = MOOVI.color.ink; ctx.beginPath(); ctx.ellipse(0, 0, e.rx, e.ry, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    if (e.ry > 2.5) {
      ctx.save(); ctx.beginPath(); ctx.ellipse(0, 0, e.rx, e.ry, 0, 0, Math.PI * 2); ctx.clip();
      ctx.fillStyle = MOOVI.color.iris; ctx.beginPath(); ctx.ellipse(0, e.ry * 0.9, e.rx * 1.1, e.ry * 0.62, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = MOOVI.color.ink; ctx.beginPath(); ctx.ellipse(0, e.ry * 0.05, e.rx * 0.9, e.ry * 0.82, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.4)'; ctx.shadowBlur = 0.8 * pxs; ctx.shadowOffsetY = 0.4 * pxs; ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.ellipse(e.rx * 0.3, -e.ry * 0.4, e.rx * 0.24, Math.min(e.rx * 0.24, e.ry * 0.26), 0, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 0.9; ctx.beginPath(); ctx.arc(-e.rx * 0.28, e.ry * 0.36, e.rx * 0.1, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    }
    ctx.restore();
  }
}
const mixHex = (a, b, k) => { const A = [1, 3, 5].map(i => parseInt(a.slice(i, i + 2), 16)), B = [1, 3, 5].map(i => parseInt(b.slice(i, i + 2), 16)); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * k)).join(',')})`; };
function paperHalo(ctx, g, sepH, pxs, red = 0) {
  const h = g.halo, ring = haloRing(g), hp = haloPath(g);
  if (red > 0) { // the ink soaks the paper wheel swiss red before the modules land
    ctx.strokeStyle = ctx.fillStyle = mixHex('#FFFFFF', '#E3241B', red);
    ctx.save(); ctx.translate(0.6 * (1 - red), 1.4 * (1 - red)); ctx.fillStyle = ctx.strokeStyle = mixHex('#A9C9E4', '#B81A13', red); ctx.lineWidth = h.T * 2 + 1.2; ctx.stroke(ring); ctx.fill(hp); ctx.restore();
    ctx.strokeStyle = ctx.fillStyle = mixHex('#FFFFFF', '#E3241B', red); ctx.lineWidth = h.T * 2; ctx.stroke(ring); ctx.fill(hp); return;
  }
  // under-ply (ice) offset as thickness, its shadow on the body below is drawn with the world shadow
  ctx.save(); ctx.translate(0.6 + sepH * 0.25, 1.4 + sepH * 0.7);
  ctx.strokeStyle = '#A9C9E4'; ctx.fillStyle = '#A9C9E4'; ctx.lineWidth = h.T * 2 + 1.2; ctx.stroke(ring); ctx.fill(hp); ctx.restore();
  ctx.save(); ctx.translate(0.35, 0.7); ctx.strokeStyle = '#C9DFF1'; ctx.fillStyle = '#C9DFF1'; ctx.lineWidth = h.T * 2; ctx.stroke(ring); ctx.fill(hp); ctx.restore();
  const gr = ctx.createLinearGradient(-30, h.y - 30, 30, h.y + 30); gr.addColorStop(0, '#FFFFFF'); gr.addColorStop(1, '#EAF3FB');
  ctx.strokeStyle = gr; ctx.fillStyle = gr; ctx.lineWidth = h.T * 2; ctx.stroke(ring); ctx.fill(hp);
  // the front spokes' knobs get a crisp punched highlight
  ctx.fillStyle = 'rgba(255,255,255,0.95)';
  for (const s of h.spokes) if (s.front > 0) { ctx.beginPath(); ctx.arc(s.x - 2, s.y - 2.2, 2, 0, Math.PI * 2); ctx.fill(); }
}
function drawMooviShadow(ctx, c, t, g, M, alpha) {
  if (alpha <= 0.01) return;
  const [L, lg] = layer('el-msh', 480, 270), [L2, lg2] = layer('el-msh2', 480, 270);
  lg.clearRect(0, 0, 480, 270); lg2.clearRect(0, 0, 480, 270);
  const s = pscale(c, M.e) * ANCHOR.s;
  const put = (ex, k) => { const [sx, sy] = toScreen(c, M.e, 960, 590); lg.setTransform(s / 4, 0, 0, s / 4, (sx + ex * 0.6 * c.z) / 4, (sy + ex * 1.35 * c.z) / 4); };
  lg.fillStyle = '#000';
  put(M.e - 0); lg.fill(mooviPath(g));
  put(M.e + 10); lg.fill(haloPath(g)); lg.lineWidth = g.halo.T * 2; lg.strokeStyle = '#000'; lg.stroke(haloRing(g));
  lg2.filter = `blur(${(1.2 + M.e * 0.2)}px)`; lg2.drawImage(L, 0, 0);
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.translate(960, 540); ctx.rotate(c.r); ctx.translate(-960, -540);
  ctx.globalAlpha = alpha * (0.46 - M.lift * 0.012); ctx.globalCompositeOperation = 'multiply';
  ctx.drawImage(L2, 0, 0, W, H); ctx.restore();
}
export function drawPaperMoovi(ctx, c, t, M) {
  const g = mooviGeom(t, { pose: { wave: M.wave } });
  drawMooviShadow(ctx, c, t, g, M, 1 - M.flat);
  plane(ctx, c, M.e); ctx.translate(960, 590); ctx.scale(ANCHOR.s, ANCHOR.s);
  const pxs = pscale(c, M.e) * ANCHOR.s, [P0, P1, P2] = sheetPaths(g), sep = M.sep;
  paperSheet(ctx, P0, '#B4D2EC', '#8FB6DA', pxs, sep, 0, t, M, true);
  paperSheet(ctx, P1, '#DCEBF7', '#B9D3EA', pxs, sep, 1, t, M, true);
  paperSheet(ctx, P2, '#FBFDFF', '#D2E3F2', pxs, sep, 2, t, M, true);
  if (M.red > 0) { // the swiss plate cuts score the flattened paper (his axis, a line under the eyes)
    const b = g.body; ctx.save(); ctx.clip(P0); ctx.fillStyle = `rgba(16,16,16,${M.red})`;
    ctx.fillRect(b.x - 0.7, b.y - b.ry, 1.4, b.ry * 2); ctx.fillRect(b.x - b.rx, b.y + 13 - 0.7, b.rx * 2, 1.4);
    ctx.fillStyle = `rgba(198,223,243,${0.6 * M.red})`; ctx.fillRect(b.x - b.rx, b.y + 13.7, b.rx * 2, b.ry); ctx.restore(); }
  paperEyes(ctx, g, sep, pxs);
  ctx.save(); ctx.translate(-0.5 * sep * 3, -0.9 * sep * 3); paperHalo(ctx, g, sep * 2.2, pxs, M.red || 0); ctx.restore();
  return g;
}

// ---------------- render ----------------
function renderWorld(ctx, t, c) {
  ctx.fillStyle = C.surf; ctx.fillRect(0, 0, W, H);
  plane(ctx, c, 0); ctx.drawImage(D.surf, -700, -400, 3320, 1900);
  // printed display type on the surface (0 dp) behind Moovi
  // the touch wave crossing the surface
  if (t > TOUCH) { const r = waveR(t), a = clamp(1 - r / 2600) * clamp((t - TOUCH) / 0.1);
    ctx.lineWidth = 60; ctx.strokeStyle = `rgba(41,77,143,${0.035 * a})`; ctx.beginPath(); ctx.arc(987, 624, Math.max(1, r - 30), 0, Math.PI * 2); ctx.stroke();
    ctx.lineWidth = 2; ctx.strokeStyle = `rgba(41,77,143,${0.07 * a})`; ctx.beginPath(); ctx.arc(987, 624, Math.max(1, r), 0, Math.PI * 2); ctx.stroke(); }
  for (const cd of CARDS) if (cd.id !== 'bar') drawCard(ctx, c, t, cd);
  drawCard(ctx, c, t, CARDS[CARDS.length - 1]);
  // snackbar (6 dp) rises from the bottom edge
  const sk = E.out(inv(26.6, 27.0, t));
  if (sk > 0) {
    plane(ctx, c, 6); const y = SNACK.y + (1 - sk) * 190;
    drawShadowSprite(ctx, D.snack.lo, SNACK.x, y, 1);
    ctx.fillStyle = C.dark; ctx.beginPath(); ctx.roundRect(SNACK.x, y, SNACK.w, SNACK.h, 8); ctx.fill();
    txt(ctx, 'Added to Tarde set', SNACK.x + 24, y + 39, 16, 500, '#F2F5F8');
    txt(ctx, 'UNDO', SNACK.x + SNACK.w - 24, y + 39, 14, 700, '#FFB59C', { align: 'right', ls: 1.4 });
  }
  // overflow menu (8 dp) from row 3's more button
  const mk = E.out(inv(27.25, 27.5, t));
  if (mk > 0) {
    plane(ctx, c, 8 + waveLift(t, 1700, 500)); const ax = MENU.x + MENU.w, ay = MENU.y;
    ctx.translate(ax, ay); ctx.scale(lerp(0.55, 1, mk), lerp(0.3, 1, mk)); ctx.translate(-ax, -ay);
    ctx.globalAlpha = clamp(mk * 2.5); drawShadowSprite(ctx, D.menu.lo, MENU.x, MENU.y, clamp(mk * 2.5));
    ctx.globalAlpha = clamp(mk * 2.5); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.roundRect(MENU.x, MENU.y, MENU.w, MENU.h, 10); ctx.fill(); ctx.globalAlpha = 1;
    [['queue', 'Play next'], ['addmix', 'Add to mix'], ['share', 'Share']].forEach(([ic, s], i) => {
      const k = E.out(inv(27.3 + i * 0.05, 27.55 + i * 0.05, t)); if (k <= 0) return;
      ctx.globalAlpha = k; const y = MENU.y + 16 + i * 50 + (1 - k) * 10;
      if (i === 0) { ctx.fillStyle = 'rgba(47,79,162,0.08)'; ctx.fillRect(MENU.x, y - 2, MENU.w, 48); }
      icon(ctx, ic, MENU.x + 32, y + 22, 20, C.ink2); txt(ctx, s, MENU.x + 60, y + 28, 16, 500, C.ink); ctx.globalAlpha = 1;
    });
  }
}
function drawFab(ctx, c, t) {
  const press = E.out(inv(TT, TT + 0.1, t)), e = 6 + 6 * press;
  plane(ctx, c, e);
  drawShadowSprite(ctx, D.fab.lo, FAB.x - 56, FAB.y - 56, 1 - press); drawShadowSprite(ctx, D.fab.hi, FAB.x - 56, FAB.y - 56, press);
  ctx.fillStyle = C.acc; ctx.beginPath(); ctx.arc(FAB.x, FAB.y, 56, 0, Math.PI * 2); ctx.fill();
  ctx.save(); ctx.clip(); const gr = ctx.createLinearGradient(0, FAB.y - 56, 0, FAB.y + 56); gr.addColorStop(0, 'rgba(255,255,255,0.18)'); gr.addColorStop(1, 'rgba(0,0,0,0.06)'); ctx.fillStyle = gr; ctx.fillRect(FAB.x - 56, FAB.y - 56, 112, 112);
  const rt = t - (TT - 0.02); if (rt > 0) ripple(ctx, FAB.x - 10, FAB.y - 12, 10 + rt * 500, clamp(1 - rt / 0.5), '255,255,255');
  ctx.restore();
  icon(ctx, 'plus', FAB.x, FAB.y, 34, '#fff', 2.4);
}
function render(ctx, t, api) {
  if (!D) return;
  const c = cam(t), M = mooviState(t);
  renderWorld(ctx, t, c);
  // light: soft key + window bands (multiply) over the paper world
  plane(ctx, c, 0); ctx.globalCompositeOperation = 'multiply'; ctx.drawImage(D.light, -700, -400, 3320, 1900);
  ctx.globalCompositeOperation = 'screen'; ctx.setTransform(1, 0, 0, 1, 0, 0);
  const wg = ctx.createRadialGradient(260, -120, 60, 260, -120, 1500); wg.addColorStop(0, 'rgba(255,236,214,0.30)'); wg.addColorStop(1, 'rgba(255,236,214,0)');
  ctx.fillStyle = wg; ctx.fillRect(0, 0, W, H);
  ctx.globalCompositeOperation = 'source-over';
  // container transform (the FAB grows into the swiss page)
  const k = Ec(inv(TT + 0.1, TT + 0.54, t));
  if (k <= 0) drawFab(ctx, c, t);
  else {
    const [sx, sy] = toScreen(c, 12, FAB.x, FAB.y), kw = Ec(inv(TT + 0.1, TT + 0.5, t)), kh = Ec(inv(TT + 0.14, TT + 0.54, t));
    const x0 = lerp(sx - 56, 0, kw), x1 = lerp(sx + 56, W, kw * 0.9 + kh * 0.1), y0 = lerp(sy - 56, 0, kh), y1 = lerp(sy + 56, H, kw * 0.5 + kh * 0.5), r = lerp(56, 0, Math.pow(k, 0.7));
    const [L, lg] = layer('el-swiss'); lg.clearRect(0, 0, W, H); SG.renderWorld(lg, t, { noMoovi: true });
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (k < 0.995) { ctx.shadowColor = `rgba(16,30,52,${0.34 * (1 - k)})`; ctx.shadowBlur = 44 * (1 - k * 0.6); ctx.shadowOffsetY = 20 * (1 - k); }
    ctx.fillStyle = C.acc; ctx.beginPath(); ctx.roundRect(x0, y0, x1 - x0, y1 - y0, r); ctx.fill(); ctx.shadowColor = 'transparent';
    ctx.save(); ctx.clip(); ctx.drawImage(L, 0, 0);
    const fa = 1 - smooth(inv(0, 0.22, k)); if (fa > 0) { ctx.globalAlpha = fa; ctx.fillStyle = C.acc; ctx.fillRect(x0, y0, x1 - x0, y1 - y0); ctx.globalAlpha = 1; icon(ctx, 'plus', (x0 + x1) / 2, (y0 + y1) / 2, 34, `rgba(255,255,255,${fa})`, 2.4); }
    ctx.restore();
    ctx.restore();
  }
  const reveal = inv(TT + 0.24, TT + 0.5, t);
  if (reveal < 1) drawPaperMoovi(ctx, c, t, M);
  // the defocused foreground sheet at 64 dp (off frame at ANCHOR)
  plane(ctx, c, 64); ctx.drawImage(D.fg, 1900, -400, 1100, 800);
  if (reveal > 0) { ctx.setTransform(1, 0, 0, 1, 0, 0); SG.swissMoovi(ctx, t, { reveal }); }
}

export default { t0: T0, t1: T1, setup, render };
