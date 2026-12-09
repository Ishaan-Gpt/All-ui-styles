// 12 / 100 Y2K glossy gel, t 34.5 -> 37.5 (valid from 33.9: rawweb's interlaced load carries this frame). Canvas 2D +
// moovigl (gel-candy shade with a chrome halo). A gel-and-chrome media-player skin floating in an aqua pinstriped sky:
// playlist, LCD with ghost segments, gel equaliser, buddy list, a chrome wordmark, a chrome orbit ring round the play
// pedestal, bubbles in three depths. Moovi is a translucent aqua gel candy with a chrome halo wheel.
//
// Five ideas (hero): 1 a page of glossy buttons / 2 a gel desktop with a dock / 3 a translucent computer / 4 a media
// player skin floating in an aqua sky, Moovi on its play pedestal (BUILT) / 5 ...a chrome orbit ring round the
// pedestal and bubbles at three depths (BUILT).
// Moovi's action: 1 waves / 2 presses play / 3 bounces / 4 crouches, hops (cheer, halo racing 8 steps) and lands on the
// beat (36.0) like jelly: the pedestal squishes, ripples run, the EQ spikes, bubbles burst, the playlist springs to his
// track (BUILT) / 5 blows a bubble.
// Transition out -> vaporui [36.9, 37.5): 1 crossfade / 2 chrome sheen wipe / 3 the gel melts / 4 a giant bubble lens /
// 5 BUBBLE FOAM: gel bubbles rush up from the pedestal and the bottom edge; the foam front climbs the frame with the next
// style inside every bubble (lone bubbles ahead of the front magnify it like lenses); rims fade at T (BUILT).
import { W, H, TL, ANCHOR, clamp, lerp, inv, smooth, E, bez, kf, spring, rand, noise1, mooviLife, mooviGeom, haloAngle, layer, grain } from '../core.js';
import { mooviGL } from '../moovigl.js';
import { GEL, SANS, WIDE, MONO, gel, gelBall, chromeGrad, chromeText, plastic, well, bakeBubble, bakeBokeh, bakeSky, sparkle, ico } from './y2k/kit.js';

const [T0, T1] = TL.y2k, TX = T1 - 0.6;             // 34.5, 37.5, 36.9
const LAND = 36.0;
let S = null;

const GEL_GLSL = `
vec3 envChrome(vec3 r){
  float y = r.y;
  vec3 sky = mix(vec3(0.80, 0.93, 1.0), vec3(0.20, 0.55, 0.90), smoothstep(0.0, 0.9, y));
  vec3 gnd = mix(vec3(0.10, 0.18, 0.30), vec3(0.85, 0.95, 1.0), smoothstep(-0.05, -0.8, y));
  vec3 c = y > 0. ? sky : gnd;
  c = mix(c, vec3(0.05, 0.10, 0.18), (1. - smoothstep(0.0, 0.06, abs(y))) * 0.8);
  return c;
}
vec4 shade(vec3 p, vec3 n, vec3 rd, float thick, float id, vec3 eyeCol, vec3 jelly){
  vec3 v = -rd; float ndv = clamp(dot(n, v), 0., 1.);
  float fr = 0.04 + 0.96*pow(1. - ndv, 4.);
  vec3 r = reflect(rd, n);
  vec3 Ld = normalize(vec3(-0.55, 0.75, 0.6));
  float sp = pow(max(dot(r, Ld), 0.), 90.)*2.2 + pow(max(dot(r, Ld), 0.), 12.)*0.18;
  float dh = haloWheel(haloSpace(p), .4, .074, uHaloA), db = sdEllipsoid(bodySpace(p), vec3(1., .93, .95));
  if (dh < 0.012 && dh < db - 0.004 && id < 0.5) {
    vec3 c = envChrome(r)*0.95 + vec3(1.)*sp*1.2 + vec3(0.6, 0.85, 1.0)*fr*0.4;
    return vec4(c, 1.);
  }
  if (id > 0.5) return vec4(eyeCol*0.95 + vec3(1.)*sp*0.5, 1.);
  vec3 bp = bodySpace(p);
  float k = smoothstep(0.15, 1.5, thick);
  vec3 deep = vec3(0.08, 0.48, 0.90), lite = vec3(0.62, 0.90, 1.0);
  vec3 body = mix(lite, deep, k);
  float glow = smoothstep(0.1, -0.85, bp.y) * smoothstep(0.0, 0.6, ndv);
  body += vec3(0.55, 0.95, 1.0) * glow * 0.75;
  float lens = smoothstep(0.30, 0.62, bp.y) * smoothstep(0.62, 0.30, abs(bp.x)*0.9 + (bp.y - 0.45)*0.4) * step(0.2, n.z);
  vec3 col = body + vec3(1.)*lens*0.75 + vec3(1.)*sp + envChrome(r)*fr*0.55;
  float a = clamp(0.72 + 0.26*k + fr*0.6 + lens*0.5 + glow*0.2, 0., 1.);
  return vec4(min(col, vec3(1.)), a);
}`;

async function setup() {
  if (S) return;
  S = { sky: bakeSky(), bub: bakeBubble(256), bok: bakeBokeh(128), ui: bakeUI(), ped: bakePedestal() };
}

// ---------------- baked UI (panels, nav, static labels) ----------------
const NAVY = '#0B3A66', MID = '#2F6E9E';
const TRACKS = [['Gel Sky 2000', 'Kelo', '3:41'], ['Bubble Tide', 'Nimo & Brisk', '4:02'], ['Aqua Kiss', 'Plaza Club', '3:18'], ['Chrome Heart', 'Tovel', '5:07'],
  ['Jelly Jump', 'Moovi', '2:59'], ['Blip Blip', 'Kelo', '3:33'], ['Neon Soda', 'Brisk', '4:20'], ['Orbit Pop', 'Nimo', '3:55']];
const BUDDIES = [['Kelo', 'typing', GEL.tang, 1], ['Nimo', 'brb, soda run', GEL.lime, 0], ['Brisk', 'mixing tapes 4 u', GEL.grape, 1], ['Plaza', 'away :: sleepin', GEL.pink, 0]];
const PL = { x: 120, y: 160, w: 540, h: 720 }, NP = { x: 1260, y: 160, w: 540, h: 420 }, BD = { x: 1260, y: 610, w: 540, h: 270 };
const ROW0 = 312, RH = 64;
function T(g, s, x, y, size, o = {}) { g.font = `${o.italic ? 'italic ' : ''}${o.w || 600} ${size}px ${o.font || SANS}`; g.fontStretch = o.stretch || 'normal'; g.letterSpacing = (o.ls || 0) + 'px'; g.textAlign = o.align || 'left'; g.fillStyle = o.color || NAVY; g.fillText(s, x, y); g.letterSpacing = '0px'; g.textAlign = 'left'; }
function bakeUI() {
  const c = new OffscreenCanvas(W, H), g = c.getContext('2d');
  // nav capsule
  plastic(g, 140, 30, 1640, 84, 42);
  chromeText(g, 'moovi', 196, 94, 54);
  T(g, 'JELLY PLAYER', 452, 66, 15, { w: 800, font: WIDE, stretch: 'expanded', ls: 3, color: MID });
  T(g, '2000 edition', 452, 92, 17, { italic: 1, w: 500, color: MID });
  const menu = ['Home', 'Mixes', 'Skins', 'Buddies', 'Help'];
  menu.forEach((m, i) => { const x = 690 + i * 128; if (i === 1) gel(g, x - 20, 50, 122, 44, GEL.aqua); T(g, m, x + 41, 80, 23, { align: 'center', color: i === 1 ? '#FFFFFF' : NAVY, w: 650 }); });
  well(g, 1356, 50, 320, 44, 22, 'rgba(255,255,255,0.88)');
  T(g, 'search tunes...', 1382, 80, 20, { italic: 1, w: 450, color: '#7FA2BF' });
  gelBall(g, 1716, 72, 24, GEL.aqua); ico(g, 'search', 1716, 72, 0.95);
  // playlist panel
  plastic(g, PL.x, PL.y, PL.w, PL.h, 40);
  T(g, 'PLAYLIST', 160, 216, 28, { w: 900, font: WIDE, stretch: 'expanded', italic: 1, ls: 1 });
  T(g, '8 tracks · 31:35', 624, 214, 17, { align: 'right', color: MID, w: 500 });
  [['All', GEL.aqua, 88], ['Faves', GEL.graph, 104], ['New', GEL.graph, 88]].forEach(([s, col, w], i, a) => {
    const x = 160 + a.slice(0, i).reduce((q, v) => q + v[2] + 12, 0); gel(g, x, 236, w, 38, col); T(g, s, x + w / 2, 262, 19, { align: 'center', color: i ? NAVY : '#FFFFFF', w: 700 });
  });
  gelBall(g, 604, 255, 19, GEL.pink); ico(g, 'heart', 604, 256, 0.8);
  well(g, 150, 296, 480, 548, 22, 'rgba(236,250,255,0.62)');
  // gel scrollbar
  g.fillStyle = 'rgba(11,58,102,0.12)'; g.beginPath(); g.roundRect(612, 312, 10, 516, 5); g.fill(); gel(g, 609, 330, 16, 150, GEL.aqua, { shadow: false });
  // now playing panel
  plastic(g, NP.x, NP.y, NP.w, NP.h, 40);
  T(g, 'NOW PLAYING', 1300, 214, 24, { w: 900, font: WIDE, stretch: 'expanded', italic: 1, ls: 1 });
  [['shuffle', GEL.graph], ['repeat', GEL.aqua]].forEach(([k, col], i) => { gelBall(g, 1700 + i * 52, 206, 20, col); ico(g, k, 1700 + i * 52, 206, 0.7, i ? '#FFFFFF' : NAVY); });
  const lcd = g.createLinearGradient(0, 232, 0, 362); lcd.addColorStop(0, '#D6FAFF'); lcd.addColorStop(1, '#7FD6F0');
  well(g, 1292, 232, 476, 130, 18, lcd);
  well(g, 1292, 384, 476, 118, 18, 'rgba(10,50,100,0.5)');
  g.fillStyle = 'rgba(255,255,255,0.08)'; for (let i = 0; i < 6; i++) g.fillRect(1300, 392 + i * 18, 460, 1);
  // buddies panel
  plastic(g, BD.x, BD.y, BD.w, BD.h, 36);
  gelBall(g, 1310, 652, 18, GEL.lime); ico(g, 'buddy', 1310, 653, 0.8);
  T(g, 'BUDDIES', 1342, 662, 23, { w: 900, font: WIDE, stretch: 'expanded', italic: 1, ls: 1 });
  T(g, '4 online', 1762, 660, 17, { align: 'right', color: MID, w: 500 });
  BUDDIES.forEach(([n, m, col, on], i) => {
    const y = 708 + i * 44; gelBall(g, 1310, y, 16, col);
    T(g, n, 1340, y + 7, 21, { w: 700 }); if (i) T(g, m, 1440, y + 7, 17, { italic: 1, w: 450, color: MID });
    gelBall(g, 1760, y, 7, on ? GEL.lime : GEL.tang, { shadow: false });
  });
  return c;
}
function bakePedestal() {
  const w = 620, h = 220, c = new OffscreenCanvas(w, h), g = c.getContext('2d'), cx = w / 2, top = 70, rx = 262, ry = 50, side = 46;
  g.save(); g.shadowColor = 'rgba(10,80,170,0.45)'; g.shadowBlur = 40; g.shadowOffsetY = 26;
  // side band
  const sb = g.createLinearGradient(0, top, 0, top + side + ry); sb.addColorStop(0, '#0A5FC4'); sb.addColorStop(0.5, '#2FA6F2'); sb.addColorStop(1, '#A8EDFF');
  g.fillStyle = sb; g.beginPath(); g.ellipse(cx, top + side, rx, ry, 0, 0, Math.PI); g.lineTo(cx - rx, top); g.ellipse(cx, top, rx, ry, 0, Math.PI, 0, true); g.closePath(); g.fill();
  g.restore();
  // side gloss + bottom glow
  const sg = g.createLinearGradient(cx - rx, 0, cx + rx, 0); sg.addColorStop(0, 'rgba(255,255,255,0.0)'); sg.addColorStop(0.25, 'rgba(255,255,255,0.55)'); sg.addColorStop(0.32, 'rgba(255,255,255,0.05)'); sg.addColorStop(0.8, 'rgba(255,255,255,0.0)'); sg.addColorStop(0.92, 'rgba(255,255,255,0.3)'); sg.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = sg; g.beginPath(); g.ellipse(cx, top + side, rx, ry, 0, 0, Math.PI); g.lineTo(cx - rx, top); g.ellipse(cx, top, rx, ry, 0, Math.PI, 0, true); g.closePath(); g.fill();
  // top surface
  const ts = g.createRadialGradient(cx - 60, top - 20, 10, cx, top, rx); ts.addColorStop(0, '#CFF6FF'); ts.addColorStop(0.6, '#56C4F7'); ts.addColorStop(1, '#1580DA');
  g.fillStyle = ts; g.beginPath(); g.ellipse(cx, top, rx, ry, 0, 0, Math.PI * 2); g.fill();
  g.strokeStyle = 'rgba(255,255,255,0.9)'; g.lineWidth = 2; g.beginPath(); g.ellipse(cx, top, rx - 3, ry - 2, 0, Math.PI * 1.05, Math.PI * 1.95); g.stroke();
  g.strokeStyle = 'rgba(5,60,140,0.6)'; g.lineWidth = 1.5; g.beginPath(); g.ellipse(cx, top, rx, ry, 0, 0, Math.PI * 2); g.stroke();
  // inner ring (button rim)
  g.strokeStyle = 'rgba(255,255,255,0.45)'; g.lineWidth = 6; g.beginPath(); g.ellipse(cx, top, rx * 0.78, ry * 0.74, 0, 0, Math.PI * 2); g.stroke();
  // embossed play glyph on the front of the side band
  g.save(); g.translate(cx, top + side + ry * 0.62); g.fillStyle = 'rgba(255,255,255,0.9)'; g.beginPath(); g.moveTo(-9, -10); g.lineTo(12, 0); g.lineTo(-9, 10); g.closePath(); g.fill(); g.restore();
  g.font = `800 13px ${WIDE}`; g.fontStretch = 'expanded'; g.fillStyle = 'rgba(255,255,255,0.75)'; g.textAlign = 'center'; g.letterSpacing = '4px'; g.fillText('PLAY', cx + 70, top + side + ry * 0.62 + 5); g.fillText('JUMP', cx - 74, top + side + ry * 0.62 + 5);
  return c;
}

// ---------------- motion ----------------
function cam(t) {
  const d = t - LAND, shake = d > 0 ? Math.exp(-d * 9) * Math.sin(d * 60) * 7 : 0;
  const zk = kf(t, [[34.5, 0], [35.35, 0.05, E.inOut], [35.75, 0.075, E.out], [36.0, 0.06, E.in], [36.86, 0, E.inOut]]);
  const oy = kf(t, [[34.5, 0], [35.35, 10], [35.75, -34, E.out], [36.0, 6, E.in], [36.86, 0, E.inOut]]) + shake;
  const ox = kf(t, [[34.5, 0], [35.35, -14], [36.0, 10], [36.86, 0, E.inOut]]);
  const r = kf(t, [[34.5, 0], [35.35, -0.008], [36.0, 0.006], [36.86, 0, E.inOut]]);
  return { z: Math.exp(zk), ox, oy, r };
}
function plane(g, c, pf) { const s = Math.pow(c.z, pf); g.setTransform(1, 0, 0, 1, 0, 0); g.translate(960 + c.ox * pf, 590 + c.oy * pf); g.rotate(c.r * pf); g.scale(s, s); g.translate(-960, -590); }
function hop(t) {
  const y = t < 35.5 || t > LAND ? 0 : -150 * Math.sin(Math.PI * inv(35.5, LAND, t)) ** 0.8;
  let sq = 1;
  sq *= 1 - 0.13 * smooth(inv(35.2, 35.46, t)) * (1 - smooth(inv(35.46, 35.54, t)));
  if (t > 35.5 && t < LAND) sq *= 1 + 0.09 * Math.sin(Math.PI * inv(35.5, LAND, t) * 2) ** 2;
  const d = t - LAND; if (d > 0) sq *= 1 - 0.17 * Math.exp(-d * 6.5) * Math.cos(d * 23);
  return { y, sq };
}
function haloA(t) { const u = clamp(t - 35.45, 0, 0.64); return haloAngle(t, 1) + haloAngle(u, 12.5) - haloAngle(0, 12.5); }
function moovi(t) {
  const L = mooviLife(t), h = hop(t);
  const cheer = smooth(inv(35.42, 35.62, t)) * (1 - smooth(inv(36.08, 36.4, t)));
  const life = { ...L, squash: L.squash * h.sq };
  const g = mooviGeom(t, { life, pose: { cheer }, halo: haloA(t) });
  return { L: life, g, h, cheer };
}

// ---------------- dynamic UI ----------------
function seg(t) { return Math.floor(t * 10); }
function dynUI(g, t) {
  const d = t - LAND;
  // playlist: the selected capsule springs from Chrome Heart to Jelly Jump on the landing
  const sel = 3 + (d > 0 ? spring(d, 3.2, 0.42) : 0);
  const sy = ROW0 + sel * RH;
  gel(g, 160, sy, 446, RH - 8, GEL.aqua);
  TRACKS.forEach(([ti, ar, tm], i) => {
    const y = ROW0 + i * RH, on = Math.abs(sel - i) < 0.5;
    T(g, String(i + 1).padStart(2, '0'), 178, y + 35, 17, { font: MONO, w: 600, color: on ? '#E8FBFF' : '#5F8DB3' });
    T(g, ti, 222, y + 28, 22, { w: 700, color: on ? '#FFFFFF' : NAVY });
    T(g, ar, 222, y + 49, 16, { w: 500, color: on ? '#D8F6FF' : MID });
    T(g, tm, 590, y + 37, 18, { font: MONO, w: 600, align: 'right', color: on ? '#FFFFFF' : MID });
    const playing = (d > 0 ? 4 : 3) === i;
    if (playing) for (let k = 0; k < 4; k++) { const hh = 6 + 12 * (0.5 + 0.5 * noise1(t * 6 + k * 3.1, 50 + k)); g.fillStyle = '#FFFFFF'; g.fillRect(520 + k * 6, y + 40 - hh, 4, hh); }
  });
  // LCD
  const trk = d > 0 ? 4 : 3, el = d > 0 ? d : 137 + (t - 33.9);
  const mm = Math.floor(el / 60), ss = Math.floor(el % 60);
  g.save(); g.beginPath(); g.roundRect(1292, 232, 476, 130, 18); g.clip();
  g.font = `800 86px ${MONO}`; g.fillStyle = 'rgba(11,58,102,0.10)'; g.fillText('88:88', 1314, 336);
  g.fillStyle = '#0B3A66'; g.fillText(`${String(mm).padStart(2, '0')}${Math.floor(t * 2) % 2 || d < 0.6 ? ':' : ' '}${String(ss).padStart(2, '0')}`, 1314, 336);
  const title = `${TRACKS[trk][0]}  ::  ${TRACKS[trk][1]}  ::  `;
  g.font = `700 20px ${MONO}`; const tw = g.measureText(title).width, sx = 1580 - ((t * 70) % tw);
  g.save(); g.beginPath(); g.rect(1580, 250, 176, 30); g.clip(); g.fillStyle = '#0B3A66'; g.fillText(title, sx, 272); g.fillText(title, sx + tw, 272); g.restore();
  g.font = `600 15px ${MONO}`; g.fillStyle = '#245A86'; g.fillText('128 kbps  44 kHz', 1582, 304);
  g.fillStyle = '#0B3A66'; g.beginPath(); g.roundRect(1582, 318, 92, 24, 12); g.fill(); g.fillStyle = '#BFF4FF'; g.font = `800 13px ${WIDE}`; g.fontStretch = 'expanded'; g.fillText('STEREO', 1591, 335);
  // LCD play state glyph + flash on landing
  ico(g, d > 0 ? 'note' : 'play', 1700, 330, 1, '#0B3A66');
  if (d > 0 && d < 0.3) { g.fillStyle = `rgba(255,255,255,${0.6 * (1 - d / 0.3)})`; g.fillRect(1292, 232, 476, 130); }
  g.restore();
  // equaliser: 14 gel capsules
  const boost = d > 0 ? Math.exp(-d * 3.5) : 0;
  for (let i = 0; i < 14; i++) {
    const base = 0.35 + 0.3 * (0.5 + 0.5 * noise1(t * 3.2 + i * 0.7, 30)) + 0.2 * Math.abs(Math.sin(t * Math.PI * 2 + i * 0.5)) * (i < 5 ? 1 : 0.5);
    const hh = clamp(base + boost * (0.7 - Math.abs(i - 6.5) * 0.05), 0.08, 1) * 96, x = 1306 + i * 32.5;
    const col = i < 5 ? GEL.aqua : i < 10 ? GEL.lime : GEL.tang;
    gel(g, x, 492 - hh, 24, hh, col, { r: 9, shadow: false });
    const pk = clamp(base + boost * 0.8 + 0.08, 0, 1.04) * 96; g.fillStyle = 'rgba(255,255,255,0.9)'; g.fillRect(x + 3, 486 - pk, 18, 3);
  }
  // seek slider
  const pr = d > 0 ? d / 179 : (137 + t - 33.9) / 307;
  g.fillStyle = 'rgba(11,58,102,0.25)'; g.beginPath(); g.roundRect(1300, 528, 460, 12, 6); g.fill();
  gel(g, 1300, 528, 460 * pr + 12, 12, GEL.aqua, { shadow: false });
  g.save(); g.shadowColor = 'rgba(10,60,120,0.4)'; g.shadowBlur = 8; g.shadowOffsetY = 3; g.fillStyle = chromeGrad(g, 520, 548); g.beginPath(); g.arc(1300 + 460 * pr + 6, 534, 13, 0, Math.PI * 2); g.fill(); g.restore();
  T(g, d > 0 ? `0:${String(Math.floor(d)).padStart(2, '0')}` : '2:17', 1300, 566, 15, { font: MONO, color: MID });
  T(g, TRACKS[trk][2], 1760, 566, 15, { font: MONO, color: MID, align: 'right' });
  // buddies: Kelo is typing (animated dots)
  const n = Math.floor(t * 4) % 4; T(g, 'is typing' + '.'.repeat(n), 1408, 715, 17, { italic: 1, w: 450, color: MID });
}

// ---------------- world ----------------
function bubbleField(g, t, n, seed, pf, c, o) {
  for (let i = 0; i < n; i++) {
    const sp = lerp(o.v0, o.v1, rand(i, seed)), r = lerp(o.r0, o.r1, rand(i, seed + 1));
    const span = H + r * 2 + 200, y = H + r - ((rand(i, seed + 2) * span + (t - 33.9) * sp) % span);
    const x = rand(i, seed + 3) * (W + 200) - 100 + noise1(t * 0.6 + i, seed + 4) * 30;
    if (o.skip && o.skip(x, y)) continue;
    g.globalAlpha = o.a ?? 1; g.drawImage(o.img, x - r, y - r, r * 2, r * 2);
  }
  g.globalAlpha = 1;
}
function world(g, t) {
  const c = cam(t), M = moovi(t), d = t - LAND;
  g.setTransform(1, 0, 0, 1, 0, 0);
  // sky (far plane)
  plane(g, c, 0.4); g.drawImage(S.sky, -240, -200 - (t - 33.9) * 6);
  plane(g, c, 0.55); bubbleField(g, t, 12, 5, 0.55, c, { v0: 30, v1: 60, r0: 40, r1: 120, img: S.bok, a: 0.8 });
  plane(g, c, 0.8); bubbleField(g, t, 9, 9, 0.8, c, { v0: 50, v1: 90, r0: 22, r1: 60, img: S.bub, a: 0.75 });
  // UI plane
  plane(g, c, 0.94); g.drawImage(S.ui, 0, 0); dynUI(g, t);
  sparkle(g, 312 + 40 * Math.sin(t * 1.3), 54, 16 * (0.5 + 0.5 * Math.sin(t * 7)), 0.9);
  // hero plane: chrome orbit ring (back), pedestal, buttons, Moovi, ring (front)
  plane(g, c, 1);
  const RX = 318, RY = 58, RCY = 856, ringA = (a0, a1) => {
    g.save(); g.lineCap = 'round';
    g.lineWidth = 22; g.strokeStyle = '#123050'; g.beginPath(); g.ellipse(960, RCY, RX, RY, -0.04, a0, a1); g.stroke();
    g.lineWidth = 18; g.strokeStyle = chromeGrad(g, RCY - RY - 10, RCY + RY + 10); g.beginPath(); g.ellipse(960, RCY, RX, RY, -0.04, a0, a1); g.stroke();
    g.lineWidth = 2; g.strokeStyle = 'rgba(255,255,255,0.95)'; g.beginPath(); g.ellipse(960, RCY, RX, RY - 6, -0.04, a0, a1); g.stroke();
    g.restore();
  };
  ringA(Math.PI, Math.PI * 2);
  // prev / next gel balls
  // pedestal (squishes on the landing)
  const psq = d > 0 ? 1 - 0.2 * Math.exp(-d * 7) * Math.cos(d * 26) : 1 - 0.05 * smooth(inv(35.2, 35.46, t)) * (1 - smooth(inv(35.46, 35.56, t)));
  g.save(); g.translate(960, 810); g.scale(1 + (1 - psq) * 0.35, psq); g.drawImage(S.ped, -310, -70); g.restore();
  // glossy floor reflection of the pedestal (fading)
  g.save(); g.translate(960, 1010); g.scale(1, -0.55 * psq); g.globalAlpha = 0.22; g.drawImage(S.ped, -310, -70); g.restore();
  { const fr = g.createLinearGradient(0, 900, 0, 1080); fr.addColorStop(0, 'rgba(225,246,255,0)'); fr.addColorStop(1, 'rgba(225,246,255,0.75)'); g.fillStyle = fr; g.fillRect(560, 900, 800, 180); }
  gelBall(g, 626, 962, 36, GEL.lime); ico(g, 'prev', 626, 964, 0.95);
  gelBall(g, 1294, 962, 36, GEL.tang); ico(g, 'next', 1294, 964, 0.95);
  // ripples on the pedestal surface + the glow ring lights up
  if (d > 0 && d < 0.9) for (let i = 0; i < 3; i++) { const k = clamp((d - i * 0.09) / 0.7); if (k <= 0 || k >= 1) continue; g.strokeStyle = `rgba(255,255,255,${0.8 * (1 - k)})`; g.lineWidth = 3 * (1 - k) + 1; g.beginPath(); g.ellipse(960, 810, 40 + 220 * E.out(k), 8 + 42 * E.out(k), 0, 0, Math.PI * 2); g.stroke(); }
  // burst of bubbles from the pedestal on the landing
  if (d > 0) for (let i = 0; i < 18; i++) {
    const k = d - rand(i, 81) * 0.25; if (k <= 0) continue;
    const sd = rand(i, 82) < 0.5 ? -1 : 1, vx = sd * (300 + rand(i, 85) * 700), vy = 380 + rand(i, 83) * 520, r = 10 + rand(i, 84) * 30;
    const x = 960 + vx * k * Math.exp(-k * 0.8), y = 800 - vy * k + 160 * k * k;
    g.globalAlpha = clamp(1.6 - k * 1.2); g.drawImage(S.bub, x - r, y - r, r * 2, r * 2);
  }
  g.globalAlpha = 1;
  // Moovi's shadow on the pedestal
  const air = clamp(-M.h.y / 150);
  g.save(); g.translate(960, 806); g.scale(1, 0.22); const sh = g.createRadialGradient(0, 0, 0, 0, 0, 170 * (1 - 0.35 * air)); sh.addColorStop(0, `rgba(4,50,120,${0.5 * (1 - air * 0.6)})`); sh.addColorStop(1, 'rgba(4,50,120,0)'); g.fillStyle = sh; g.fillRect(-200, -200, 400, 400); g.restore();
  // Moovi (gel candy)
  const cw = 760, ch = 920, ccx = 380, ccy = 540;
  const cv = mooviGL({ t, w: cw, h: ch, ppu: ANCHOR.s, cx: ccx, cy: ccy, life: M.L, geom: M.g, shade: GEL_GLSL, scale: 0.6, key: 'y2k', bridge: 0.03 });
  g.drawImage(cv, 960 - ccx, 590 - ccy + M.h.y, cw, ch);
  // halo sparkles (on the front-most knob, twinkling on the beat)
  const fk = M.g.halo.spokes.reduce((a, b) => (b.front > a.front ? b : a));
  const tw = 0.5 + 0.5 * Math.sin(t * 9);
  sparkle(g, 960 + fk.x * ANCHOR.s + 10, 590 + fk.y * ANCHOR.s + M.h.y - 12, 26 * tw, 0.95);
  sparkle(g, 960 - 44 * ANCHOR.s * 0.5, 590 + (M.g.body.y - 40) * ANCHOR.s + M.h.y, 14 * (0.5 + 0.5 * Math.sin(t * 6 + 2)), 0.8);
  ringA(0, Math.PI);
  for (let i = 0; i < 3; i++) { const a = t * 1.4 + i * 2.1, x = 960 + Math.cos(a) * RX, y = RCY + Math.sin(a) * RY; if (Math.sin(a) > -0.2) sparkle(g, x, y - 4, 18 * (0.6 + 0.4 * Math.sin(t * 11 + i)), 0.9); }
  g.globalAlpha = 1;
  // front plane: sharp bubbles + big defocused ones at the edges (clear of the caption corner)
  plane(g, c, 1.25);
  bubbleField(g, t, 7, 21, 1.25, c, { v0: 90, v1: 150, r0: 18, r1: 46, img: S.bub, a: 0.95, skip: (x, y) => (x < 560 && y > 880) || (Math.abs(x - 960) < 230 && y > 140 && y < 820) });
  g.globalAlpha = 0.5; g.drawImage(S.bok, 1700 - (t - 33.9) * 12, 40 - (t - 33.9) * 30, 260, 260); g.drawImage(S.bok, -90, 300 - (t - 33.9) * 40, 200, 200); g.globalAlpha = 1;
  g.setTransform(1, 0, 0, 1, 0, 0);
  // grade: soft top light + a whisper of grain
  const tl = g.createRadialGradient(260, 60, 0, 260, 60, 900); tl.addColorStop(0, 'rgba(255,255,255,0.18)'); tl.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = tl; g.fillRect(0, 0, W, H);
  grain(g, t, 0.035, 12);
}

function render(ctx, t, api) {
  if (!S) return;
  if (t < TX) { world(ctx, t); return; }
  // BUBBLE FOAM -> vaporui
  world(ctx, t);
  const [B, bg] = layer('y2k-b'); bg.clearRect(0, 0, W, H); api.renderScene('vaporui', bg, t);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (t >= T1 - 0.03) { ctx.drawImage(B, 0, 0); return; }
  const k = inv(TX, T1 - 0.03, t), fy = lerp(H + 240, 150, bez(0.2, 0.15, 0.7, 0.95)(k)), rimA = 1 - smooth(inv(T1 - 0.12, T1 - 0.03, t));
  // the foam region: everything below the front + a row of bubbles along it
  const region = new Path2D(); region.rect(0, fy, W, H - fy + 2);
  const front = [];
  for (let i = 0; i < 15; i++) { const x = (i / 14) * W + (rand(i, 91) - 0.5) * 90, r = 95 + rand(i, 92) * 85, y = fy - r * 0.35 + (rand(i, 93) - 0.5) * 70; front.push([x, y, r]); region.moveTo(x + r, y); region.arc(x, y, r, 0, Math.PI * 2); }
  ctx.save(); ctx.clip(region); ctx.drawImage(B, 0, 0); ctx.restore();
  // lone bubbles ahead of the front: lenses holding the next style (magnified)
  const lone = [];
  for (let i = 0; i < 11; i++) {
    const st = rand(i, 94) * 0.35, kk = clamp((k - st) / (1 - st)); if (kk <= 0) continue;
    const fromPed = i < 5, r = (fromPed ? 16 : 22) + rand(i, 95) * 38 * (0.6 + kk);
    const x0 = fromPed ? 960 + (rand(i, 96) - 0.5) * 480 : rand(i, 96) * W, y0 = fromPed ? 800 : H + r;
    const y = y0 - kk * (y0 + 300) * (0.9 + rand(i, 97) * 0.5), x = x0 + noise1(t * 2 + i, 98) * 40;
    if (y < fy - r * 0.2 && y > -r) lone.push([x, y, r]);
  }
  for (const [x, y, r] of lone) {
    ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.clip();
    const m = 1.22; ctx.translate(x, y); ctx.scale(m, m); ctx.translate(-x, -y);
    ctx.drawImage(B, x - r, y - r, r * 2, r * 2, x - r, y - r, r * 2, r * 2); ctx.restore();
    ctx.globalAlpha = rimA; ctx.drawImage(S.bub, x - r * 1.04, y - r * 1.04, r * 2.08, r * 2.08); ctx.globalAlpha = 1;
  }
  // rims along the front (upper arcs only) + glints
  ctx.save(); ctx.globalAlpha = rimA; ctx.lineCap = 'round';
  for (const [x, y, r] of front) {
    ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, r - 1.5, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();
    ctx.strokeStyle = 'rgba(120,230,255,0.6)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, r - 6, Math.PI * 1.15, Math.PI * 1.55); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,150,230,0.5)'; ctx.beginPath(); ctx.arc(x, y, r - 6, Math.PI * 1.55, Math.PI * 1.85); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.beginPath(); ctx.ellipse(x - r * 0.42, y - r * 0.55, r * 0.16, r * 0.07, -0.6, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

export default { t0: T0, t1: T1, setup, render };
