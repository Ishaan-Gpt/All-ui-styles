// 02 SKEUO (scene 4.5 -> 7.5). Canvas 2D desk (baked walnut, leather, brushed aluminium, paper) + Moovi as a real
// raymarched hand-blown glass dome (moovigl, custom glass shade, brass halo) refracting the desk behind him.
//
// Five ideas, hero (built 5):
//  1. A notes app with a leather header. 2. A flip clock. 3. A turntable music app.
//  4. A desk app that IS a desk: stitched leather header, a walnut desktop, a legal pad on a leather folio, a brushed
//     aluminium control plate with a glass-covered dial, VU meter and bat toggles, all under one real lamp.
//  5. ...and it is Moovi's desk: he stands under his own glass, on a stitched leather base with a brass plaque, and
//     the brass halo wheel is geared to the WARMTH dial (every halo step clicks the dial one detent, odometer rolls).
// Moovi's action (built 5): 1 waves. 2 taps the glass. 3 the dome lifts off. 4 he flips a toggle. 5 he waves hi,
//  breathes on his own glass and writes "hi" in the fog with a fingertip; the TAPE toggle clicks on with the beat
//  and the VU starts dancing.
// Transition out into 03 glass [6.9, 7.5) (built 5): 1 crossfade. 2 the lamp goes out. 3 a notepad page tears.
//  4 the dial lens grows. 5 CONDENSATION BLOOM: his breath fog leaves the dome and spreads over the whole frame
//  as a condensation front (beaded droplets on its edge); behind the front the world is already frosted glass.
import { W, H, TL, NEXT, ANCHOR, clamp, lerp, inv, smooth, E, bez, kf, spring, logScale, noise1, rand, rng, fbm,
  mooviGeom, mooviLife, mooviPath, haloAngle, grain, layer, FONT } from '../core.js';
import { mooviGL } from '../moovigl.js';
import { bakeAll, DESK, PAD, PANEL, DIAL, VU, TOG, BASE, ODO } from './skeuo/bake.js';

const T0 = TL.skeuo[0], T1 = TL.skeuo[1], TX = T1 - 0.6;
let B = null;

// ---------------------------------------------------------------- glass material for Moovi
const GLASS = `
vec4 shade(vec3 p, vec3 n, vec3 rd, float thick, float id, vec3 eyeCol, vec3 jelly){
  vec3 v = -rd; float ndv = clamp(dot(n, v), 0., 1.);
  float fr = 0.04 + 0.96*pow(1. - ndv, 4.);
  vec3 r = reflect(rd, n);
  vec3 Ld = normalize(vec3(-0.62, 0.62, 0.48));
  float rl = max(dot(r, Ld), 0.);
  float lamp = pow(rl, 110.)*4.5 + pow(rl, 14.)*0.26;
  float wb = min(min(r.x - 0.58, 0.72 - r.x), min(r.y - 0.02, 0.50 - r.y));
  float win = smoothstep(0., 0.03, wb) * 0.85;
  vec3 sb = normalize(vec3(-0.25, 0.45, 0.86)); float soft = smoothstep(0.955, 0.975, dot(r, sb)) * (0.75 + 0.25*step(0.12, abs(r.x + 0.25)));
  win += soft*0.55;
  vec3 env = mix(vec3(0.24, 0.13, 0.07), vec3(0.62, 0.50, 0.38), smoothstep(-0.35, 0.55, r.y));
  float dh = haloWheel(haloSpace(p), .4, .074, uHaloA), db = sdEllipsoid(bodySpace(p), vec3(1., .93, .95));
  if (dh < db - 0.004 && id < 0.5) {
    vec3 brass = vec3(0.86, 0.62, 0.27);
    float dif = clamp(dot(n, Ld)*0.55 + 0.45, 0., 1.);
    vec3 c = brass*(0.16 + 0.72*dif) + brass*env*0.5*fr + vec3(1.0, 0.88, 0.62)*(pow(rl, 36.)*1.3 + pow(rl, 6.)*0.18) + brass*win*0.6;
    return vec4(c, 1.);
  }
  if (id > 0.5) return vec4(eyeCol*0.92 + vec3(1., .94, .8)*lamp*0.4, 1.);
  vec3 refl = env*fr*1.25 + vec3(1., .93, .78)*lamp + vec3(.86, .93, 1.)*win*0.85;
  float body = 0.13 + 0.20*smoothstep(0.2, 1.6, thick);
  vec3 tint = vec3(0.83, 0.92, 0.99);
  float rim = pow(1. - ndv, 2.2);
  vec3 pre = tint*body + refl + vec3(0.55, 0.75, 0.88)*rim*0.18;
  float a = clamp(body + fr*0.75 + rim*0.16 + max(max(refl.r, refl.g), refl.b)*0.55, 0., 1.);
  return vec4(min(pre/max(a, 0.001), vec3(1.)), a);
}`;

// ---------------------------------------------------------------- camera
function cam(t) {
  const z = Math.exp(kf(t, [[T0, 0], [5.75, Math.log(1.12), bez(0.45, 0, 0.3, 1)], [6.86, 0, bez(0.5, 0, 0.25, 1)]]));
  const fx = kf(t, [[T0, 960], [5.75, 1030, bez(0.45, 0, 0.3, 1)], [6.86, 960, bez(0.5, 0, 0.25, 1)]]);
  const fy = kf(t, [[T0, 540], [5.75, 556, bez(0.45, 0, 0.3, 1)], [6.86, 540, bez(0.5, 0, 0.25, 1)]]);
  return { z, fx, fy };
}
function applyCam(g, c, d = 1, t = 0) {
  const zz = Math.pow(c.z, d), dr = (d - 1) * 50;
  g.setTransform(1, 0, 0, 1, 0, 0); g.translate(960, 540); g.scale(zz, zz);
  g.translate(-c.fx + dr * Math.sin(t * 0.8 + 1), -c.fy + dr * 0.6 * Math.cos(t * 0.6));
}
const toScreen = (c, x, y) => [(x - c.fx) * c.z + 960, (y - c.fy) * c.z + 540];

// ---------------------------------------------------------------- timeline
const TAPE_ON = 5.0;
const fogK = (t) => smooth(inv(5.5, 5.9, t));
const writeK = (t) => inv(6.0, 6.55, t);
// "hi" in body units, around the belly
const HI = [[[-15, 6], [-15, 40]], [[-15, 27], [-12, 21], [-6, 20], [-2, 24], [-2, 40]], [[9, 22], [9, 40]], [[9, 11], [9.5, 12.5]]];
const HIL = HI.map(s => { let L = 0; for (let i = 1; i < s.length; i++) L += Math.hypot(s[i][0] - s[i - 1][0], s[i][1] - s[i - 1][1]); return L; });
const HITOT = HIL.reduce((a, b) => a + b, 0);
function hiPoint(k) {
  let d = k * HITOT;
  for (let j = 0; j < HI.length; j++) {
    const s = HI[j]; if (d > HIL[j] && j < HI.length - 1) { d -= HIL[j]; continue; }
    for (let i = 1; i < s.length; i++) { const l = Math.hypot(s[i][0] - s[i - 1][0], s[i][1] - s[i - 1][1]); if (d <= l || i === s.length - 1) { const q = clamp(d / l); return [lerp(s[i - 1][0], s[i][0], q), lerp(s[i - 1][1], s[i][1], q)]; } d -= l; }
  }
  return HI[3][1];
}

function mooviPoseAt(t) {
  const life = mooviLife(t);
  const wave = smooth(inv(4.62, 4.8, t)) * (1 - smooth(inv(5.3, 5.5, t)));
  const geo = mooviGeom(t, { life, pose: { wave } });
  const app = E.inOut(inv(5.82, 6.0, t)), ret = E.inOut(inv(6.56, 6.8, t)), wk = writeK(t);
  const w8 = app * (1 - ret);
  let handZ = 0;
  if (w8 > 0) {
    const [px, py] = wk <= 0 ? hiPoint(0) : hiPoint(wk);
    const hx = px + 3, hy = py + 3 + geo.body.y;
    geo.hands[1].x = lerp(geo.hands[1].x, hx, w8); geo.hands[1].y = lerp(geo.hands[1].y, hy, w8); geo.arms[1].b = geo.hands[1];
    handZ = 0.62 * w8;
  }
  return { life, geo, handZ };
}

// ---------------------------------------------------------------- setup
let NF = null; const NW = 240, NHh = 135;
async function setup() {
  B = await bakeAll();
  NF = new Float32Array(NW * NHh);
  for (let j = 0; j < NHh; j++) for (let i = 0; i < NW; i++) NF[j * NW + i] = fbm(i * 0.045, j * 0.045, 31, 4) + 0.35 * fbm(i * 0.16, j * 0.16, 7, 2);
  MAXF = 0; for (let j = 0; j < NHh; j++) for (let i = 0; i < NW; i++) MAXF = Math.max(MAXF, fieldAt(i * 8 + 4, j * 8 + 4));
  const r = rng(909); DROPS.length = 0;
  for (let i = 0; i < 900; i++) { const x = r() * W, y = r() * H; DROPS.push({ x, y, r: 1.6 + Math.pow(r(), 3) * 7, v: fieldAt(x, y) }); }
}
const DROPS = []; let MAXF = 1e9;
const MC = { x: 960, y: 580 };
function fieldAt(x, y) {
  const i = clamp(Math.round(x / 8), 0, NW - 1), j = clamp(Math.round(y / 8), 0, NHh - 1);
  return Math.hypot(x - MC.x, (y - MC.y) * 0.68) + NF[j * NW + i] * 210;
}

// ---------------------------------------------------------------- pieces
function header(g, c, t) {
  g.setTransform(1, 0, 0, 1, 0, 0); // app chrome: fixed to the screen while the desk moves under it
  g.drawImage(B.header, -120, -30);
  // debossed title
  g.font = `italic 500 42px ${FONT.fraunces}`; g.textAlign = 'center';
  g.fillStyle = 'rgba(255,215,170,0.22)'; g.fillText('Tovel Desk', 960, 72); g.fillStyle = 'rgba(14,5,0,0.85)'; g.fillText('Tovel Desk', 960, 70);
  // back button: brushed aluminium, bevelled
  metalButton(g, 380, 30, 156, 50, false); g.font = `600 22px ${FONT.sans}`; g.textAlign = 'left'; g.fillStyle = 'rgba(255,255,255,0.7)'; g.fillText('‹  Notes', 402, 63); g.fillStyle = '#2b2d31'; g.fillText('‹  Notes', 402, 62);
  // segmented control
  const segs = ['Day', 'Week', 'Mood'], x0 = 1490, sw = 130;
  for (let i = 0; i < 3; i++) metalButton(g, x0 + i * sw, 30, sw, 50, i === 1, i === 0 ? [12, 0, 0, 12] : i === 2 ? [0, 12, 12, 0] : 0);
  segs.forEach((s, i) => { g.font = `600 21px ${FONT.sans}`; g.textAlign = 'center'; const on = i === 1; g.fillStyle = on ? 'rgba(0,0,0,0.5)' : 'rgba(255,255,255,0.7)'; g.fillText(s, x0 + i * sw + sw / 2, 63); g.fillStyle = on ? '#F4E9D2' : '#2b2d31'; g.fillText(s, x0 + i * sw + sw / 2, 62); });
}
function metalButton(g, x, y, w, h, pressed, r = 12) {
  g.save(); g.beginPath(); g.roundRect(x, y + 1.5, w, h, r); g.fillStyle = 'rgba(255,220,180,0.18)'; g.fill();
  g.beginPath(); g.roundRect(x, y, w, h, r); g.fillStyle = 'rgba(0,0,0,0.75)'; g.fill();
  g.beginPath(); g.roundRect(x + 1, y + 1, w - 2, h - 2, r);
  const gr = g.createLinearGradient(0, y, 0, y + h);
  if (pressed) { gr.addColorStop(0, '#3d3a37'); gr.addColorStop(1, '#5a5652'); } else { gr.addColorStop(0, '#f1f2f3'); gr.addColorStop(0.5, '#c9ccd0'); gr.addColorStop(1, '#a5a9ae'); }
  g.fillStyle = gr; g.fill(); g.clip();
  if (!pressed) { g.fillStyle = 'rgba(255,255,255,0.5)'; g.fillRect(x, y + 1, w, 1.5); }
  else { const ig = g.createLinearGradient(0, y, 0, y + 12); ig.addColorStop(0, 'rgba(0,0,0,0.5)'); ig.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = ig; g.fillRect(x, y, w, 12); }
  g.restore();
}

function padArt(g, c, t) {
  applyCam(g, c, 1, t);
  const P = PAD, cx = P.x + P.w / 2, cy = P.y + P.h / 2;
  g.save(); g.translate(cx, cy); g.rotate(P.rot); g.translate(-cx, -cy);
  g.drawImage(B.pad, P.x - B.PADM, P.y - B.PADM);
  // the third box gets its tick on the beat (5.5), then a strike-through
  const k = E.out(inv(5.5, 5.68, t)), k2 = E.inOut(inv(5.68, 5.95, t));
  if (k > 0) {
    const px = P.x + 40, py = P.y + 66, y = py + 156 + 2 * 92;
    g.strokeStyle = '#1D2B58'; g.lineWidth = 3.2; g.lineCap = 'round'; g.lineJoin = 'round';
    const pts = [[px + 99, y - 14], [px + 108, y - 3], [px + 128, y - 36]];
    const L1 = Math.hypot(9, 11), L2 = Math.hypot(20, 33), d = k * (L1 + L2);
    g.beginPath(); g.moveTo(...pts[0]);
    if (d < L1) g.lineTo(lerp(pts[0][0], pts[1][0], d / L1), lerp(pts[0][1], pts[1][1], d / L1));
    else { g.lineTo(...pts[1]); const q = (d - L1) / L2; g.lineTo(lerp(pts[1][0], pts[2][0], q), lerp(pts[1][1], pts[2][1], q)); }
    g.stroke();
    if (k2 > 0) { g.lineWidth = 1.6; g.beginPath(); g.moveTo(px + 140, y - 12); g.lineTo(px + 140 + 200 * k2, y - 13); g.stroke(); }
  }
  // the pencil, lying across the bottom of the pad, rocks a hair when the desk is tapped
  g.save(); g.translate(P.x + 168, P.y + P.h - 58); g.rotate(-0.09); g.scale(0.72, 0.72); g.drawImage(B.pencil, -20, -40); g.restore();
  g.restore();
}

function panelArt(g, c, t) {
  applyCam(g, c, 1.01, t);
  g.drawImage(B.panel, PANEL.x - B.PADM, PANEL.y - B.PADM);
  // knob: geared to the halo (one detent per halo step, same overshoot)
  const ha = haloAngle(t, 1) - haloAngle(T0 - 1, 1);
  const ka = 1.25 * Math.PI + 0.35 + ha * 0.5;
  g.save(); g.translate(DIAL.x, DIAL.y); g.rotate(ka); g.drawImage(B.knob, -B.knobR, -B.knobR); g.restore();
  // pointer on the scale (thin needle beyond the knob)
  const pa = ka - Math.PI / 2;
  g.save(); g.translate(DIAL.x, DIAL.y); g.rotate(pa); g.fillStyle = '#E8603C'; g.beginPath(); g.moveTo(70, -2.5); g.lineTo(DIAL.r - 14, -0.8); g.lineTo(DIAL.r - 14, 0.8); g.lineTo(70, 2.5); g.closePath(); g.fill(); g.restore();
  g.drawImage(B.dialGlass, DIAL.x - DIAL.r - 10, DIAL.y - DIAL.r - 10);
  // odometer: tenths roll continuously with the dial
  const val = 61 + ha / (Math.PI / 4) * 1.0;
  g.save(); g.beginPath(); g.rect(ODO.x, ODO.y, ODO.w, ODO.h); g.clip();
  g.font = `600 30px ${FONT.mono}`; g.textAlign = 'center';
  const digits = [Math.floor(val / 10) % 10, Math.floor(val) % 10], frac = val - Math.floor(val);
  const cxs = [ODO.x + 28, ODO.x + 62];
  for (let i = 0; i < 2; i++) {
    const roll = i === 1 ? frac : (Math.floor(val) % 10 === 9 ? frac : 0);
    for (let k = -1; k <= 1; k++) { g.fillStyle = '#F1E9D8'; g.fillText(String((digits[i] + k + 10) % 10), cxs[i], ODO.y + 32 - (k - roll) * -0 + (k - roll) * -34 * -1); }
  }
  g.fillStyle = '#E8603C'; g.fillText(String(Math.floor(frac * 10)), ODO.x + 98, ODO.y + 32);
  const og = g.createLinearGradient(0, ODO.y, 0, ODO.y + ODO.h); og.addColorStop(0, 'rgba(0,0,0,0.85)'); og.addColorStop(0.3, 'rgba(0,0,0,0)'); og.addColorStop(0.7, 'rgba(0,0,0,0)'); og.addColorStop(1, 'rgba(0,0,0,0.85)');
  g.fillStyle = og; g.fillRect(ODO.x, ODO.y, ODO.w, ODO.h); g.fillStyle = 'rgba(255,255,255,0.12)'; g.fillRect(ODO.x, ODO.y + 4, ODO.w, 2);
  g.restore();
  // VU needle: rests until the tape starts, then rides the music
  const on = smooth(inv(TAPE_ON, TAPE_ON + 0.12, t));
  const beat = Math.exp(-((t - 0.02) % 0.5) * 7);
  const lvl = clamp(0.03 + on * (0.38 + 0.22 * beat + 0.18 * noise1(t * 11, 4) + 0.08 * noise1(t * 31, 5)), 0, 1.02);
  const vc = { x: VU.x + VU.w / 2, y: VU.y + VU.h + 40 }, va = lerp(-Math.PI * 0.73, -Math.PI * 0.27, lvl);
  g.save(); g.beginPath(); g.roundRect(VU.x, VU.y, VU.w, VU.h, 8); g.clip();
  g.strokeStyle = 'rgba(40,20,0,0.25)'; g.lineWidth = 3; g.beginPath(); g.moveTo(vc.x + 4, vc.y + 3); g.lineTo(vc.x + 4 + Math.cos(va) * 160, vc.y + 3 + Math.sin(va) * 160); g.stroke();
  g.strokeStyle = '#1b1612'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(vc.x, vc.y); g.lineTo(vc.x + Math.cos(va) * 160, vc.y + Math.sin(va) * 160); g.stroke();
  const vg = g.createLinearGradient(0, VU.y, 0, VU.y + VU.h); vg.addColorStop(0, 'rgba(255,255,255,0.28)'); vg.addColorStop(0.3, 'rgba(255,255,255,0)'); g.fillStyle = vg; g.fillRect(VU.x, VU.y, VU.w, VU.h);
  g.restore();
  // toggles (bat handles) + jewel lamps
  TOG.forEach((T, i) => {
    const st = i === 0 ? 1 : clamp(spring(t - TAPE_ON, 4, 0.4), -0.2, 1.15);
    const a = lerp(Math.PI * 0.62, -Math.PI * 0.38, st) - Math.PI / 2 + Math.PI / 2;
    const ly = -Math.cos(lerp(0.45, -0.45 + Math.PI, 1 - st)) * 0, dir = lerp(1, -1, st);
    g.save(); g.translate(T.x, T.y);
    g.strokeStyle = 'rgba(0,0,0,0.35)'; g.lineWidth = 12; g.lineCap = 'round'; g.beginPath(); g.moveTo(5, 6); g.lineTo(10, 6 + dir * 52); g.stroke();
    const lg = g.createLinearGradient(-8, 0, 8, 0); lg.addColorStop(0, '#6c7076'); lg.addColorStop(0.4, '#f7f8f9'); lg.addColorStop(1, '#7b7f85');
    g.strokeStyle = lg; g.lineWidth = 11; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, dir * 50); g.stroke();
    g.beginPath(); g.arc(0, dir * 52, 9, 0, 7); const bg = g.createRadialGradient(-3, dir * 52 - 3, 1, 0, dir * 52, 9); bg.addColorStop(0, '#ffffff'); bg.addColorStop(1, '#7d8187'); g.fillStyle = bg; g.fill();
    g.restore();
    // jewel
    const lit = i === 0 ? 1 : smooth(inv(TAPE_ON + 0.02, TAPE_ON + 0.1, t)), col = i === 0 ? [255, 176, 60] : [255, 90, 60];
    const jx = T.x, jy = T.y - 100;
    const jg = g.createRadialGradient(jx - 3, jy - 4, 1, jx, jy, 12); jg.addColorStop(0, `rgba(255,250,230,${0.4 + 0.6 * lit})`); jg.addColorStop(0.4, `rgba(${col},${0.35 + 0.65 * lit})`); jg.addColorStop(1, `rgba(${col.map(v => v * 0.35)},1)`);
    g.beginPath(); g.arc(jx, jy, 12, 0, 7); g.fillStyle = jg; g.fill();
    if (lit > 0.01) { g.save(); g.globalCompositeOperation = 'lighter'; const hg = g.createRadialGradient(jx, jy, 2, jx, jy, 46); hg.addColorStop(0, `rgba(${col},${0.45 * lit})`); hg.addColorStop(1, `rgba(${col},0)`); g.fillStyle = hg; g.fillRect(jx - 46, jy - 46, 92, 92); g.restore(); }
  });
}

function mooviArt(ctx, c, t) {
  const { life, geo, handZ } = mooviPoseAt(t);
  applyCam(ctx, c, 1, t);
  // base, its shadow, the glass's own transmitted shadow + caustic
  ctx.drawImage(B.base, BASE.x - B.baseO[0], BASE.y - B.baseO[1]);
  ctx.save(); ctx.translate(BASE.x + 34, BASE.y + 2); ctx.scale(1, 0.2);
  let sg = ctx.createRadialGradient(0, 0, 10, 0, 0, 130); sg.addColorStop(0, 'rgba(20,8,0,0.42)'); sg.addColorStop(1, 'rgba(20,8,0,0)'); ctx.fillStyle = sg; ctx.fillRect(-140, -140, 280, 280);
  ctx.globalCompositeOperation = 'lighter'; ctx.translate(18, 0);
  sg = ctx.createRadialGradient(0, 0, 2, 0, 0, 70); sg.addColorStop(0, 'rgba(255,232,170,0.55)'); sg.addColorStop(0.4, 'rgba(255,200,120,0.22)'); sg.addColorStop(1, 'rgba(255,190,110,0)'); ctx.fillStyle = sg; ctx.fillRect(-80, -80, 160, 160);
  ctx.restore();
  // contact shadow where his glass feet meet the leather
  ctx.save(); ctx.globalCompositeOperation = 'multiply';
  for (const [fx, rx, a] of [[960, 120, 0.45], [886, 40, 0.75], [1042, 40, 0.75]]) {
    ctx.save(); ctx.translate(fx + 6, 800); ctx.scale(1, 0.2); const cg = ctx.createRadialGradient(0, 0, 2, 0, 0, rx);
    cg.addColorStop(0, `rgba(40,18,6,${a})`); cg.addColorStop(1, 'rgba(40,18,6,0)'); ctx.fillStyle = cg; ctx.fillRect(-rx, -rx, rx * 2, rx * 2); ctx.restore();
  }
  ctx.restore();
  // refraction: what is behind him, magnified and pulled through the dome
  const S = toScreen(c, ANCHOR.x, ANCHOR.y + geo.body.y * ANCHOR.s), mag = 1.13;
  const LW = 660, LH = 920, OX = 330, OY = 560;
  const [rc, rg] = layer('sk-refr', LW, LH);
  rg.drawImage(ctx.canvas, S[0] - OX * c.z / mag, S[1] - OY * c.z / mag, LW * c.z / mag, LH * c.z / mag, 0, 0, LW, LH);
  ctx.save(); ctx.translate(ANCHOR.x, ANCHOR.y); ctx.scale(ANCHOR.s, ANCHOR.s);
  const body = mooviPath(geo);
  ctx.clip(body);
  ctx.setTransform(1, 0, 0, 1, 0, 0); applyCam(ctx, c, 1, t);
  ctx.drawImage(rc, ANCHOR.x - OX, ANCHOR.y + geo.body.y * ANCHOR.s - OY, LW, LH);
  ctx.translate(ANCHOR.x, ANCHOR.y); ctx.scale(ANCHOR.s, ANCHOR.s);
  const tg = ctx.createRadialGradient(-10, -14, 10, 0, 0, 70); tg.addColorStop(0, 'rgba(225,240,252,0.20)'); tg.addColorStop(0.7, 'rgba(200,225,244,0.24)'); tg.addColorStop(1, 'rgba(60,90,120,0.38)');
  ctx.fillStyle = tg; ctx.fillRect(-100, -100, 200, 200);
  // a few seed bubbles in the hand-blown glass
  ctx.fillStyle = 'rgba(255,255,255,0.5)'; for (let i = 0; i < 14; i++) { const bx = rnd2(i, 1) * 90 - 45, by = rnd2(i, 2) * 80 - 40, br = 0.5 + rnd2(i, 3) * 1.1; ctx.beginPath(); ctx.arc(bx, by + geo.body.y, br, 0, 7); ctx.fill(); }
  ctx.restore();
  // the glass itself (raymarched)
  const gl = mooviGL({ t, w: LW, h: LH, ppu: ANCHOR.s, cx: OX, cy: OY, geom: geo, life, shade: GLASS, scale: 0.85, handZ: [0, handZ], key: 'skeuo' });
  applyCam(ctx, c, 1, t);
  ctx.drawImage(gl, ANCHOR.x - OX, ANCHOR.y - OY, LW, LH);
  // breath fog on the glass, "hi" wiped through it by his fingertip
  const f = fogK(t), spread = smooth(inv(6.82, 6.94, t));
  if (f > 0.001) {
    const [fc, fg] = layer('sk-fog', LW, LH); fg.clearRect(0, 0, LW, LH);
    fg.translate(OX, OY); fg.scale(ANCHOR.s, ANCHOR.s);
    const fr = lerp(30, 34, f) + spread * 70;
    const rgF = fg.createRadialGradient(0, 24 + geo.body.y, 4, 0, 24 + geo.body.y, fr); rgF.addColorStop(0, `rgba(240,246,251,${0.86 * f})`); rgF.addColorStop(0.75, `rgba(234,242,249,${0.74 * f})`); rgF.addColorStop(1, 'rgba(230,240,248,0)');
    fg.fillStyle = rgF; fg.fillRect(-110, -120, 220, 220);
    const rr = rng(77); fg.fillStyle = `rgba(255,255,255,${0.55 * f})`;
    for (let i = 0; i < 70; i++) { const a = rr() * 6.283, d = Math.sqrt(rr()) * fr * 0.9; fg.beginPath(); fg.arc(Math.cos(a) * d, 24 + geo.body.y + Math.sin(a) * d * 0.9, 0.35 + rr() * 0.9, 0, 7); fg.fill(); }
    fg.globalCompositeOperation = 'destination-in'; fg.fillStyle = '#fff'; fg.fill(mooviPath(geo));
    const wk = writeK(t);
    if (wk > 0) {
      const hiPath = new Path2D(); for (const st of HI) { hiPath.moveTo(st[0][0], st[0][1] + geo.body.y); for (let i = 1; i < st.length; i++) hiPath.lineTo(st[i][0], st[i][1] + geo.body.y); }
      fg.lineCap = 'round'; fg.lineJoin = 'round'; fg.setLineDash([wk * HITOT, 999]);
      // the water pushed aside by the finger: a beaded bright lip either side of the wipe
      fg.globalCompositeOperation = 'source-atop'; fg.lineWidth = 8.4; fg.strokeStyle = 'rgba(255,255,255,0.95)'; fg.stroke(hiPath);
      fg.globalCompositeOperation = 'destination-out'; fg.lineWidth = 5.6; fg.strokeStyle = '#000'; fg.stroke(hiPath); fg.setLineDash([]);
      // drips run down from the bottoms of the strokes once written
      const dk = smooth(inv(6.5, 6.85, t));
      if (dk > 0) for (const [dx, l] of [[-15, 13], [-2, 9], [9, 15]]) {
        const y0 = 41 + geo.body.y, y1 = y0 + l * dk;
        fg.lineWidth = 1.6; fg.beginPath(); fg.moveTo(dx, y0); fg.lineTo(dx, y1); fg.stroke();
        fg.globalCompositeOperation = 'source-over'; fg.fillStyle = 'rgba(255,255,255,0.9)'; fg.beginPath(); fg.arc(dx, y1 + 0.8, 1.3, 0, 7); fg.fill(); fg.globalCompositeOperation = 'destination-out';
      }
    }
    fg.globalCompositeOperation = 'source-over';
    ctx.drawImage(fc, ANCHOR.x - OX, ANCHOR.y - OY, LW, LH);
  }
}
const rnd2 = (i, s) => rand(i, s + 50);

function lampArt(g, c, t) {
  // beam + dust first (behind the shade), then the shade in the foreground plane
  applyCam(g, c, 1.1, t);
  const fl = 1 + 0.012 * noise1(t * 14, 2);
  g.save(); g.globalCompositeOperation = 'lighter';
  const bm = g.createLinearGradient(240, 170, 620, 760); bm.addColorStop(0, `rgba(255,214,150,${0.16 * fl})`); bm.addColorStop(1, 'rgba(255,214,150,0)');
  g.fillStyle = bm; g.beginPath(); g.moveTo(130, 140); g.lineTo(380, 230); g.lineTo(980, 900); g.lineTo(80, 1020); g.closePath(); g.fill();
  for (let i = 0; i < 40; i++) {
    const x0 = rand(i, 3) * 700 + 120, y0 = rand(i, 4) * 800 + 160, ph = rand(i, 5) * 6.28;
    const x = x0 + 18 * Math.sin(t * 0.5 + ph), y = y0 - 12 * t + 8 * Math.cos(t * 0.7 + ph);
    const inB = clamp(1 - Math.abs((x - 130) / (y - 120 + 1e-3) - 0.75) * 1.4); if (inB <= 0) continue;
    g.fillStyle = `rgba(255,236,200,${0.5 * inB * (0.4 + 0.6 * rand(i, 6))})`; g.beginPath(); g.arc(x, y, 1 + rand(i, 7) * 1.8, 0, 7); g.fill();
  }
  g.restore();
  applyCam(g, c, 1.16, t);
  g.drawImage(B.lamp, -140, -128);
  g.save(); g.globalCompositeOperation = 'lighter'; const lg = g.createRadialGradient(190, 137, 10, 190, 137, 260); lg.addColorStop(0, `rgba(255,230,170,${0.5 * fl})`); lg.addColorStop(1, 'rgba(255,200,120,0)'); g.fillStyle = lg; g.fillRect(-140, -190, 540, 540); g.restore();
}

function lighting(g, c, t) {
  g.setTransform(1, 0, 0, 1, 0, 0);
  const [lx, ly] = toScreen(c, 560, 430);
  g.save(); g.globalCompositeOperation = 'multiply';
  const rg = g.createRadialGradient(lx, ly, 120 * c.z, lx, ly, 1500 * c.z); rg.addColorStop(0, 'rgb(255,250,240)'); rg.addColorStop(0.5, 'rgb(225,205,185)'); rg.addColorStop(1, 'rgb(110,88,74)');
  g.fillStyle = rg; g.fillRect(0, 0, W, H);
  g.globalCompositeOperation = 'soft-light';
  const cg = g.createLinearGradient(900, 0, 1920, 0); cg.addColorStop(0, 'rgba(120,170,230,0)'); cg.addColorStop(1, 'rgba(120,170,230,0.35)'); g.fillStyle = cg; g.fillRect(0, 0, W, H);
  g.restore();
}

// ---------------------------------------------------------------- transition: condensation bloom into glass
function bloom(ctx, t, api) {
  const k = inv(TX, T1 - 0.015, t), R = lerp(30, 1560, Math.pow(k, 2.0));
  const [nc, ng] = layer('sk-next'); ng.clearRect(0, 0, W, H); api.renderScene(NEXT.skeuo, ng, t);
  if (k >= 1 || R - 24 > MAXF + 160) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(nc, 0, 0); return; }
  const [mc, mg] = layer('sk-mask', NW, NHh), [bc, bg] = layer('sk-band', NW, NHh);
  const mi = mg.createImageData(NW, NHh), bi = bg.createImageData(NW, NHh), md = mi.data, bd = bi.data;
  for (let j = 0; j < NHh; j++) for (let i = 0; i < NW; i++) {
    const x = i * 8 + 4, y = j * 8 + 4, v = Math.hypot(x - MC.x, (y - MC.y) * 0.68) + NF[j * NW + i] * 210 - R, p = (j * NW + i) * 4;
    md[p] = md[p + 1] = md[p + 2] = 255; md[p + 3] = clamp(-v / 22) * 255;
    const band = v > -24 && v < 120 ? (v < 0 ? 1 + v / 24 : 1 - v / 120) : 0;
    bd[p] = 236; bd[p + 1] = 242; bd[p + 2] = 247; bd[p + 3] = band * band * 0.55 * 255;
  }
  mg.putImageData(mi, 0, 0); bg.putImageData(bi, 0, 0);
  const [xc, xg] = layer('sk-x'); xg.drawImage(nc, 0, 0); xg.globalCompositeOperation = 'destination-in'; xg.imageSmoothingQuality = 'high'; xg.drawImage(mc, 0, 0, W, H); xg.globalCompositeOperation = 'source-over';
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.imageSmoothingQuality = 'high'; ctx.drawImage(bc, 0, 0, W, H);
  ctx.drawImage(xc, 0, 0);
  // beaded droplets riding the condensation front
  for (const d of DROPS) {
    const v = d.v - R; if (v < -40 || v > 150) continue;
    const a = v < 0 ? 1 + v / 40 : 1 - v / 150;
    ctx.globalAlpha = a; ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, 7); ctx.fillStyle = 'rgba(240,246,250,0.35)'; ctx.fill();
    ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(30,40,50,0.35)'; ctx.beginPath(); ctx.arc(d.x, d.y + 0.6, d.r, 0.2, Math.PI - 0.2); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.beginPath(); ctx.arc(d.x - d.r * 0.35, d.y - d.r * 0.4, Math.max(0.6, d.r * 0.28), 0, 7); ctx.fill();
  }
  ctx.globalAlpha = 1; ctx.restore();
}

// ---------------------------------------------------------------- render
const bloomR = (t) => lerp(30, 1560, Math.pow(inv(TX, T1 - 0.015, t), 2.0));
function render(ctx, t, api) {
  if (!B) return;
  if (t >= TX && api && bloomR(t) - 24 > MAXF + 160) { bloom(ctx, t, api); return; } // front has passed every pixel and droplet
  const c = cam(t);
  ctx.save();
  ctx.fillStyle = '#2a170c'; ctx.fillRect(0, 0, W, H);
  applyCam(ctx, c, 0.985, t);
  ctx.drawImage(B.desk, DESK.x, DESK.y, DESK.w, DESK.h);
  ctx.fillStyle = ctx.createPattern(B.pores, 'repeat'); ctx.fillRect(DESK.x, DESK.y, DESK.w, DESK.h);
  padArt(ctx, c, t);
  panelArt(ctx, c, t);
  header(ctx, c, t);
  lighting(ctx, c, t);
  mooviArt(ctx, c, t);
  lampArt(ctx, c, t);
  applyCam(ctx, c, 1.2, t);
  ctx.drawImage(B.pen, 1330, 880);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  grain(ctx, t, 0.05, 5);
  ctx.restore();
  if (t >= TX && api) bloom(ctx, t, api);
}

export default { t0: T0, t1: T1, setup, render };
