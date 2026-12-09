// 13 / 100 Vaporwave UI, t 37.5 -> 40.5 (out to 14 cyberhud in [39.9, 40.5)). Canvas 2D + moovigl (marble shader).
// A dream desktop at 4 a.m. on a worn tape: pastel bevelled windows (a PLAZA 96 media player, a 3-D viewer's
// properties panel, a loading dialog), hand-drawn desktop icons, and a wallpaper that is a whole world: a violet sky,
// a sun cut by horizontal slots, wireframe mountains, palms, a broken marble column and a scrolling neon grid floor.
// Moovi is the statue in the viewer: polished pink-veined marble with onyx eyes and an iridescent chrome halo wheel,
// standing on a marble plinth with a gold name plate, lit pink from the left, cyan from the right, the sun behind.
//
// Five ideas, hero: 1 a pastel desktop with windows. 2 a sunset grid with Moovi floating. 3 a marble bust in a
//  window. 4 (BUILT) a live 3-D viewer on a dream desktop whose wallpaper is a real world, Moovi the marble statue on
//  his plinth, the viewer's properties panel driving him. 5 the desktop is a VHS tape of a mall at night.
// Moovi's action: 1 waves. 2 spins on a turntable. 3 the marble cracks. 4 (BUILT) a pixel cursor drags the ROTATE
//  slider: he turns on his plinth and the light slides over the marble; on release the slider springs home, he springs
//  back front-on and waves in slow motion. 5 he steps out of the window.
// Transition out: 1 crossfade. 2 the sun sets into night. 3 a window maximises. 4 a CRT power-off. 5 (BUILT) VHS
//  TRACKING: the tape jumps to the next recording: a tracking band (white noise, chroma rainbow, head-switch skew)
//  rolls down the frame; above it the cyber city, below it the dream desktop, smeared by the band.
import { W, H, TL, NEXT, ANCHOR, clamp, lerp, inv, smooth, E, bez, kf, spring, rand, rnd, rng, noise1, grain, layer, mooviGeom, mooviLife, haloAngle, logScale, FONT } from '../core.js';
import { mooviGL } from '../moovigl.js';
import { C, sp, bevel, text, ghost, windowFrame, button, checkbox, sliderTrack, sliderKnob, icons, bakeMountains, bakePalm, bakeColumn, bakePlinth } from './vaporui/ui.js';

const T0 = TL.vaporui[0], T1 = TL.vaporui[1], TX = T1 - 0.6;   // 37.5, 40.5, 39.9
const NX = NEXT.vaporui;                                        // cyberhud
const HOR = 640;
const PRESS = 37.92, RELEASE = 38.95, WAVE0 = 39.22, WAVE1 = 39.86;
let S = null;

const MARBLE = `
float h31(vec3 p){ p = fract(p*0.3183099 + .1); p *= 17.0; return fract(p.x*p.y*p.z*(p.x + p.y + p.z)); }
float vn(vec3 x){ vec3 i = floor(x), f = fract(x); f = f*f*(3. - 2.*f);
  return mix(mix(mix(h31(i), h31(i + vec3(1,0,0)), f.x), mix(h31(i + vec3(0,1,0)), h31(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(h31(i + vec3(0,0,1)), h31(i + vec3(1,0,1)), f.x), mix(h31(i + vec3(0,1,1)), h31(i + vec3(1,1,1)), f.x), f.y), f.z); }
float fb(vec3 p){ float s = 0., a = .5; for (int i = 0; i < 4; i++){ s += a*vn(p); p *= 2.03; a *= .5; } return s; }
vec3 sky(vec3 r){ // the pastel world reflected in the polish: violet above, the sun's pink-gold at the horizon, grid below
  float y = r.y;
  vec3 c = mix(vec3(.95,.45,.70), vec3(.34,.18,.55), smoothstep(.0, .7, y));
  c = mix(c, vec3(1.,.85,.45), exp(-abs(y - .05)*14.)*smoothstep(.2, -.6, r.z)*.9);
  c = mix(c, vec3(.16,.06,.26), smoothstep(-.02, -.3, y));
  return c;
}
vec4 shade(vec3 p, vec3 n, vec3 rd, float thick, float id, vec3 eyeCol, vec3 jelly){
  vec3 v = -rd, q = uRot*p, nq = uRot*n;
  bool halo = q.y > 1.13 + uA.x;
  // marble: soft cloudy base + thin wandering veins that wrap the 3-D form (object space, so they turn with him)
  float f = fb(q*2.4 + vec3(3.1, 1.7, .4));
  float w = q.x*1.3 + q.y*1.9 + q.z*.7 + f*2.6;
  float m1 = smoothstep(.35, .62, vn(q*1.2 + 4.)), m2 = smoothstep(.5, .7, vn(q*1.7 + 11.));
  float veinA = pow(1. - abs(sin(w*1.8)), 9.)*m1;                         // a few long soft veins
  float veinB = pow(1. - abs(sin((q.x*-1.6 + q.y*.8 - q.z*.6 + f*3.)*3.4)), 28.)*m2*.7; // thin branches
  float halo1 = pow(1. - abs(sin(w*1.8)), 3.)*m1*.25;                     // the soft bleed round a vein
  vec3 base = mix(vec3(.94,.91,.93), vec3(1.,.99,.995), smoothstep(.3, .75, f));
  base = mix(base, vec3(.80,.74,.80), halo1);
  base = mix(base, vec3(.56,.44,.55), clamp(veinA*.8 + veinB, 0., 1.));
  vec3 Lk = normalize(vec3(-.75, .45, .55)), Lr = normalize(vec3(.95, .15, .05)), Lb = normalize(vec3(.1, .55, -.85));
  float dk = max(dot(n, Lk), 0.), wr = clamp((dot(n, Lk) + .35)/1.35, 0., 1.);
  float fres = pow(1. - clamp(dot(n, v), 0., 1.), 3.);
  vec3 col = base*(vec3(.58,.52,.70)*.78 + vec3(1.,.86,.93)*wr*.62);              // violet ambient + pink key wrap
  col += base*vec3(.25,.9,1.)*pow(clamp(dot(n, Lr), 0., 1.), 1.6)*.55;
  col += vec3(.35,.95,1.)*pow(fres, 1.4)*smoothstep(-.1, .6, n.x)*.75 + vec3(1.,.42,.78)*pow(fres, 1.4)*smoothstep(-.1, .6, -n.x)*.6; // vaporwave rim pair              // cyan fill from the right
  col += vec3(1.,.72,.45)*pow(clamp(dot(n, Lb) + .2, 0., 1.), 2.)*fres*1.4;         // the sun behind: warm rim
  col += base*vec3(.10,.06,.12)*exp(-thick*.8);                                     // a breath of translucency
  vec3 r = reflect(rd, n);
  col = mix(col, sky(r), .10 + .35*fres);                                           // clear polish
  vec3 hk = normalize(Lk + v), hr = normalize(Lr + v);
  col += vec3(1.,.9,.96)*(pow(max(dot(n, hk), 0.), 90.)*.9 + pow(max(dot(n, hk), 0.), 16.)*.08) + vec3(.6,1.,1.)*pow(max(dot(n, hr), 0.), 60.)*.5;
  if (halo){ // iridescent chrome: a pastel spectrum by the reflected direction, hard studio speculars
    vec3 ir = .72 + .28*cos(6.2831*(r.y*.9 + r.x*.35 + fres*.6 + vec3(.0, .33, .67)));
    col = mix(sky(r), ir, .55)*1.05 + vec3(1.)*pow(max(dot(n, hk), 0.), 40.)*1.2;
    col = mix(col, vec3(.35,.15,.5), .25*smoothstep(.0, -.8, r.y));
  }
  if (id == 1.) col = eyeCol*.78 + vec3(.9,.8,1.)*(pow(max(dot(n, hk), 0.), 70.)*1.2) + sky(r)*.12*fres; // onyx inlay
  return vec4(col, 1.);
}`;

// ---------------- setup ----------------
async function setup() {
  // sky: violet -> magenta -> peach at the horizon, stars, soft cloud bands (bake covers the camera's margins)
  const sky = new OffscreenCanvas(2200, 760), sg = sky.getContext('2d');
  let gr = sg.createLinearGradient(0, 0, 0, 760);
  gr.addColorStop(0, '#1C0D3E'); gr.addColorStop(0.35, '#3D1868'); gr.addColorStop(0.62, '#8E2F8A'); gr.addColorStop(0.82, '#E0568E'); gr.addColorStop(0.92, '#FF8E86'); gr.addColorStop(1, '#FFB48A');
  sg.fillStyle = gr; sg.fillRect(0, 0, 2200, 760);
  const R = rng(13);
  for (let i = 0; i < 260; i++) { const x = R() * 2200, y = R() * 430, s = R(); sg.fillStyle = `rgba(255,${220 + 35 * s | 0},255,${0.25 + 0.6 * s * (1 - y / 500)})`; sg.fillRect(x, y, s > 0.9 ? 2.5 : 1.5, s > 0.9 ? 2.5 : 1.5); }
  for (let i = 0; i < 7; i++) { // thin cloud streaks lit from below
    const y = 360 + i * 46 + R() * 20, x = R() * 2000, w = 300 + R() * 700;
    const cg = sg.createLinearGradient(x, 0, x + w, 0); cg.addColorStop(0, 'rgba(255,170,210,0)'); cg.addColorStop(0.5, `rgba(255,${150 + i * 10},${200 - i * 6},${0.16 + 0.04 * i})`); cg.addColorStop(1, 'rgba(255,170,210,0)');
    sg.fillStyle = cg; sg.fillRect(x, y, w, 3 + R() * 5);
  }
  const mtnL = bakeMountains(820, 230, 5, '#FF5FD0'), mtnR = bakeMountains(900, 260, 9, '#59E8FF');
  const palms = [bakePalm(640, 3, 0.18), bakePalm(320, 7, -0.25, '#FFB0E0'), bakePalm(660, 11, -0.2, '#9CF6FF'), bakePalm(290, 17, 0.3, '#FFB0E0')];
  const column = bakeColumn(96, 400, 21), plinth = bakePlinth(500, 150, 31);
  // checker texture for the floating cube
  const chk = new OffscreenCanvas(128, 128), cg = chk.getContext('2d');
  for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { cg.fillStyle = (i + j) % 2 ? '#FF7FD0' : '#FFF4FB'; cg.fillRect(i * 32, j * 32, 32, 32); }
  cg.strokeStyle = '#7A2A8A'; cg.lineWidth = 4; cg.strokeRect(2, 2, 124, 124);
  // scanlines + noise strips (VHS)
  const scan = new OffscreenCanvas(4, 4), scg = scan.getContext('2d'); scg.fillStyle = 'rgba(20,0,40,0.22)'; scg.fillRect(0, 0, 4, 1); scg.fillStyle = 'rgba(255,255,255,0.03)'; scg.fillRect(0, 2, 4, 1);
  const nz = new OffscreenCanvas(1024, 64), ng = nz.getContext('2d'), im = ng.createImageData(1024, 64), RR = rng(77);
  for (let i = 0; i < im.data.length; i += 4) { const v = RR(), on = v > 0.55 ? 255 : v * 120; im.data[i] = on; im.data[i + 1] = on * (0.85 + 0.15 * RR()); im.data[i + 2] = on; im.data[i + 3] = 255; }
  ng.putImageData(im, 0, 0);
  // windows: static chrome baked, live content per frame
  const wins = bakeWindows();
  S = { sky, mtnL, mtnR, palms, column, plinth, chk, scan, nz, wins };
  // first-use costs (shader compile, layer alloc) paid here
  const [, wg] = layer('vp-warm'); render(wg, T0 + 0.5, null); render(wg, TX - 0.2, null);
}

const WA = { x: 112, y: 150, w: 480, h: 334 }, WB = { x: 1392, y: 150, w: 420, h: 478 }, WC = { x: 1372, y: 690, w: 440, h: 180 };
function bakeWindows() {
  const out = {};
  // A: PLAZA 96 media player
  {
    const c = new OffscreenCanvas(WA.w + 80, WA.h + 80), g = c.getContext('2d'); g.translate(40, 30);
    const r = windowFrame(g, 0, 0, WA.w, WA.h, sp('PLAZA 96'), { icon: icons.disc, menu: ['File', 'Edit', 'View', 'Mood', 'Help'], status: ['Playing', 'Track 3 / 9', 'Side B'] });
    // LCD well
    bevel(g, r.x + 8, r.y + 8, r.w - 16, 150, false, C.lcd);
    const lg = g.createLinearGradient(0, r.y + 8, 0, r.y + 158); lg.addColorStop(0, 'rgba(120,255,230,0.06)'); lg.addColorStop(1, 'rgba(255,80,200,0.08)'); g.fillStyle = lg; g.fillRect(r.x + 10, r.y + 10, r.w - 20, 146);
    g.fillStyle = 'rgba(127,255,224,0.06)'; for (let yy = r.y + 10; yy < r.y + 156; yy += 3) g.fillRect(r.x + 10, yy, r.w - 20, 1);
    text(g, '128 kbps   44 kHz   stereo', r.x + 160, r.y + 80, `500 12px ${FONT.mono}`, 'rgba(127,255,224,0.6)');
    // seek track
    sliderTrack(g, r.x + 12, r.y + 180, r.w - 24, 0);
    // transport buttons
    const bx = r.x + 10, by = r.y + 200;
    const glyph = [(x, y) => { g.fillRect(x - 9, y - 7, 3, 14); g.beginPath(); g.moveTo(x + 7, y - 7); g.lineTo(x - 5, y); g.lineTo(x + 7, y + 7); g.fill(); },
      (x, y) => { g.beginPath(); g.moveTo(x - 6, y - 8); g.lineTo(x + 8, y); g.lineTo(x - 6, y + 8); g.fill(); },
      (x, y) => { g.fillRect(x - 6, y - 7, 4, 14); g.fillRect(x + 2, y - 7, 4, 14); },
      (x, y) => { g.fillRect(x - 6, y - 6, 12, 12); },
      (x, y) => { g.fillRect(x + 6, y - 7, 3, 14); g.beginPath(); g.moveTo(x - 7, y - 7); g.lineTo(x + 5, y); g.lineTo(x - 7, y + 7); g.fill(); }];
    glyph.forEach((f, i) => { const x = bx + i * 48; button(g, x, by, 42, 32, '', i === 1); g.fillStyle = i === 1 ? C.vio : C.ink; f(x + 21 + (i === 1 ? 1 : 0), by + 16 + (i === 1 ? 1 : 0)); });
    text(g, 'VOL', r.x + 262, by + 21, `700 12px ${FONT.sans}`, C.dk);
    sliderTrack(g, r.x + 296, by + 15, 100, 4);
    button(g, r.x + r.w - 64, by, 26, 32, 'EQ'); button(g, r.x + r.w - 34, by, 26, 32, 'PL', true);
    out.A = { c, r, ox: 40, oy: 30 };
  }
  // B: the 3-D viewer's properties panel
  {
    const c = new OffscreenCanvas(WB.w + 80, WB.h + 80), g = c.getContext('2d'); g.translate(40, 30);
    const r = windowFrame(g, 0, 0, WB.w, WB.h, 'moovi.obj  —  Properties', { icon: icons.bust, status: ['1 object', '24 fps', 'Plaza 3D'] });
    // tabs
    const tabs = ['Object', 'Light', 'Render']; let tx = r.x + 8;
    g.fillStyle = C.hi; g.fillRect(r.x + 4, r.y + 40, r.w - 8, 1);
    tabs.forEach((s, i) => { g.font = `600 15px ${FONT.sans}`; const w = g.measureText(s).width + 30; const up = i === 0;
      bevel(g, tx, r.y + (up ? 8 : 12), w, up ? 34 : 29, true); if (up) { g.fillStyle = C.face; g.fillRect(tx + 1, r.y + 40, w - 2, 3); }
      text(g, s, tx + 15, r.y + (up ? 31 : 33), `${up ? 700 : 500} 15px ${FONT.sans}`, C.ink); tx += w + 2; });
    // group box: Material
    const gx = r.x + 14, gy = r.y + 58, gw = r.w - 28;
    const group = (y, h, label) => { g.strokeStyle = C.lo; g.lineWidth = 1; g.strokeRect(gx + 0.5, y + 0.5, gw, h); g.strokeStyle = C.hi; g.strokeRect(gx + 1.5, y + 1.5, gw, h);
      g.font = `700 13px ${FONT.sans}`; const lw = g.measureText(label).width; g.fillStyle = C.face; g.fillRect(gx + 10, y - 6, lw + 10, 14); text(g, label, gx + 15, y + 5, `700 13px ${FONT.sans}`, C.vio, 'left', 1.2); };
    group(gy, 150, 'MATERIAL');
    text(g, 'Surface', gx + 16, gy + 36, `500 15px ${FONT.sans}`, C.ink);
    bevel(g, gx + 110, gy + 18, 200, 28, false, '#FFFFFF'); text(g, 'MARBLE', gx + 120, gy + 38, `700 15px ${FONT.sans}`, C.ink, 'left', 2);
    bevel(g, gx + 290, gy + 20, 20, 24, true); g.fillStyle = C.ink; g.beginPath(); g.moveTo(gx + 294, gy + 29); g.lineTo(gx + 306, gy + 29); g.lineTo(gx + 300, gy + 36); g.fill();
    // swatch
    const sw = g.createRadialGradient(gx + 340, gy + 26, 2, gx + 346, gy + 32, 22); sw.addColorStop(0, '#FFFFFF'); sw.addColorStop(0.6, '#EADDE6'); sw.addColorStop(1, '#B58FAE');
    g.fillStyle = sw; g.beginPath(); g.arc(gx + 350, gy + 32, 18, 0, 7); g.fill(); g.strokeStyle = C.dk; g.lineWidth = 1; g.stroke();
    text(g, 'Polish', gx + 16, gy + 84, `500 15px ${FONT.sans}`, C.ink); sliderTrack(g, gx + 110, gy + 79, 190, 10); sliderKnob(g, gx + 110 + 190 * 0.98, gy + 80);
    text(g, '98 %', gx + 314, gy + 85, `600 14px ${FONT.mono}`, C.dk);
    text(g, 'Veins', gx + 16, gy + 128, `500 15px ${FONT.sans}`, C.ink); sliderTrack(g, gx + 110, gy + 123, 190, 10); sliderKnob(g, gx + 110 + 190 * 0.4, gy + 124);
    text(g, '40 %', gx + 314, gy + 129, `600 14px ${FONT.mono}`, C.dk);
    group(gy + 172, 74, 'TRANSFORM');
    text(g, 'Rotate', gx + 16, gy + 216, `500 15px ${FONT.sans}`, C.ink); sliderTrack(g, gx + 110, gy + 211, 190, 12);
    group(gy + 268, 70, 'SCENE');
    checkbox(g, gx + 16, gy + 286, true, 'Pastel light'); checkbox(g, gx + 186, gy + 286, true, 'Slow motion');
    checkbox(g, gx + 16, gy + 314, false, 'Wireframe'); checkbox(g, gx + 186, gy + 314, true, 'Sunset');
    button(g, r.x + r.w - 214, r.y + r.h - 40, 98, 30, 'Render', false, true); button(g, r.x + r.w - 108, r.y + r.h - 40, 98, 30, 'Reset');
    out.B = { c, r, ox: 40, oy: 30, rot: { x: gx + 110, y: gy + 211, w: 190 }, gx, gy };
  }
  // C: dream.exe loading dialog
  {
    const c = new OffscreenCanvas(WC.w + 80, WC.h + 80), g = c.getContext('2d'); g.translate(40, 30);
    const r = windowFrame(g, 0, 0, WC.w, WC.h, 'dream.exe', { icon: icons.sun, active: false });
    icons.sun(g, r.x + 14, r.y + 16, 52);
    text(g, 'Loading memories...', r.x + 84, r.y + 34, `600 17px ${FONT.sans}`, C.ink);
    text(g, 'Kelo Mall, food court, 1996', r.x + 84, r.y + 56, `italic 500 14px ${FONT.sans}`, C.dk);
    bevel(g, r.x + 84, r.y + 70, r.w - 100, 24, false, '#FFFFFF');
    button(g, r.x + r.w - 196, r.y + r.h - 40, 88, 30, 'Wait', false, true); button(g, r.x + r.w - 100, r.y + r.h - 40, 88, 30, 'Drift');
    out.C = { c, r, ox: 40, oy: 30 };
  }
  return out;
}

// ---------------- motion ----------------
const camU = (t) => bez(0.42, 0, 0.32, 1)(inv(T0, TX, t));
function cam(t) {
  const u = camU(t), env = Math.sin(Math.PI * u);
  return { z: logScale(1, 1.085, env), px: 28 * Math.sin(2 * Math.PI * u), py: -14 * env, r: 0.009 * Math.sin(2 * Math.PI * u) };
}
// plane matrix: depth d (1 = Moovi's plane) scales the push and the drift (parallax)
const plane = (c, d) => new DOMMatrix().translate(ANCHOR.x, ANCHOR.y).rotate(c.r * d * 57.2958).scale(1 + (c.z - 1) * d).translate(-ANCHOR.x + c.px * d, -ANCHOR.y + c.py * d);

function rotVal(t) { // the ROTATE slider value in degrees (cursor drag, then a spring home on release)
  const drag = bez(0.45, 0, 0.3, 1)(inv(PRESS + 0.05, RELEASE - 0.06, t)) * -38;
  if (t < RELEASE) return drag;
  return -38 * (1 - spring(t - RELEASE, 1.25, 0.42)) * (1 - smooth(inv(39.55, TX - 0.02, t)));
}
function cursorPos(t, kb) {
  const start = [1330, 930], end = [1650, 960];
  if (t < PRESS) { const k = bez(0.3, 0, 0.2, 1)(inv(T0 - 0.05, PRESS - 0.06, t)); return [lerp(start[0], kb[0], k) + 30 * Math.sin(k * Math.PI) , lerp(start[1], kb[1], k)]; }
  if (t < RELEASE + 0.1) return kb;
  const k = bez(0.4, 0, 0.2, 1)(inv(RELEASE + 0.1, 39.7, t)); return [lerp(kb[0], end[0], k), lerp(kb[1], end[1], k) + 40 * Math.sin(k * Math.PI)];
}

// ---------------- drawing ----------------
function drawSun(ctx, t) {
  const cx = 960, cy = 470, R = 250;
  // glow behind
  const gl = ctx.createRadialGradient(cx, cy, R * 0.6, cx, cy, R * 2.1); gl.addColorStop(0, 'rgba(255,120,170,0.55)'); gl.addColorStop(0.45, 'rgba(255,80,160,0.16)'); gl.addColorStop(1, 'rgba(255,80,160,0)');
  ctx.fillStyle = gl; ctx.fillRect(cx - R * 2.2, cy - R * 2.2, R * 4.4, R * 4.4);
  const [sc, sg] = layer('vp-sun', 2 * R + 4, 2 * R + 4); sg.clearRect(0, 0, 2 * R + 4, 2 * R + 4);
  const g = sg.createLinearGradient(0, 2, 0, 2 * R + 2); g.addColorStop(0, '#FFF3A0'); g.addColorStop(0.35, '#FFD56B'); g.addColorStop(0.62, '#FF8A7A'); g.addColorStop(1, '#FF3D9E');
  sg.fillStyle = g; sg.beginPath(); sg.arc(R + 2, R + 2, R, 0, 7); sg.fill();
  // the slots: thin at the middle, thicker toward the bottom, sliding down slowly
  sg.globalCompositeOperation = 'destination-out';
  const ph = (t * 0.55) % 1;
  for (let i = -1; i < 10; i++) { const k = (i + ph) / 9; if (k < 0) continue; const y = R * 0.95 + k * R * 1.05, th = 2 + 22 * k * k; sg.fillRect(0, y, 2 * R + 4, th); }
  sg.globalCompositeOperation = 'source-over';
  ctx.save(); ctx.beginPath(); ctx.rect(0, -400, W, HOR + 400); ctx.clip(); ctx.drawImage(sc, cx - R - 2, cy - R - 2); ctx.restore();
}
function drawFloor(ctx, t, M) {
  ctx.setTransform(M);
  const x0 = -400, x1 = W + 400, y1 = H + 260;
  let g = ctx.createLinearGradient(0, HOR, 0, y1); g.addColorStop(0, '#B0408E'); g.addColorStop(0.06, '#5A1A6E'); g.addColorStop(0.4, '#26093E'); g.addColorStop(1, '#12041F');
  ctx.fillStyle = g; ctx.fillRect(x0, HOR, x1 - x0, y1 - HOR);
  // the sun's reflection: a soft vertical streak with shimmering dashes
  g = ctx.createLinearGradient(760, 0, 1160, 0); g.addColorStop(0, 'rgba(255,110,170,0)'); g.addColorStop(0.5, 'rgba(255,140,170,0.35)'); g.addColorStop(1, 'rgba(255,110,170,0)');
  ctx.fillStyle = g; ctx.fillRect(700, HOR, 520, 300);
  const K = 440;
  ctx.lineCap = 'butt';
  // vertical lines (converge to the vanishing point)
  for (let i = -26; i <= 26; i++) {
    const X = i * 0.36, xb = 960 + X * K / 0.32;
    const a = 0.55 + 0.45 * (1 - Math.abs(i) / 26);
    ctx.strokeStyle = `rgba(255,80,210,${0.16 * a})`; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(960 + X * K / 40, HOR + K / 40); ctx.lineTo(xb, HOR + K / 0.32); ctx.stroke();
    ctx.strokeStyle = `rgba(255,140,235,${0.85 * a})`; ctx.lineWidth = 1.8; ctx.stroke();
  }
  // horizontal lines scrolling toward the camera (one cell per beat)
  const dz = 0.55, off = ((t / 0.5) % 1) * dz;
  for (let j = 0; j < 60; j++) {
    const Z = 0.35 + j * dz - off; if (Z < 0.3) continue;
    const y = HOR + K / Z; if (y > y1) continue;
    const a = clamp(1.2 - Z / 14) * clamp((Z - 0.3) * 6);
    ctx.strokeStyle = `rgba(80,232,255,${0.18 * a})`; ctx.lineWidth = 2 + 10 / Z; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke();
    ctx.strokeStyle = `rgba(160,245,255,${0.9 * a})`; ctx.lineWidth = 0.8 + 2.2 / Z; ctx.stroke();
  }
  // horizon haze (light pooling where the grid meets the sky)
  g = ctx.createLinearGradient(0, HOR - 60, 0, HOR + 70); g.addColorStop(0, 'rgba(255,150,200,0)'); g.addColorStop(0.45, 'rgba(255,170,210,0.55)'); g.addColorStop(1, 'rgba(255,150,200,0)');
  ctx.fillStyle = g; ctx.fillRect(x0, HOR - 60, x1 - x0, 130);
}
function drawCube(ctx, t, x, y, s) {
  const a = t * 0.55 + 0.4, b = t * 0.8 + 1.1, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b);
  const P = (vx, vy, vz) => { const x1 = vx * ca - vz * sa, z1 = vx * sa + vz * ca, y1 = vy * cb - z1 * sb, z2 = vy * sb + z1 * cb; return [x + x1 * s, y + y1 * s, z2]; };
  const V = []; for (const vx of [-1, 1]) for (const vy of [-1, 1]) for (const vz of [-1, 1]) V.push(P(vx, vy, vz));
  const F = [[0, 1, 3, 2], [4, 6, 7, 5], [0, 4, 5, 1], [2, 3, 7, 6], [0, 2, 6, 4], [1, 5, 7, 3]];
  const fs = F.map(f => ({ f, z: f.reduce((s, i) => s + V[i][2], 0) })).sort((p, q) => q.z - p.z);
  // glow
  const gl = ctx.createRadialGradient(x, y, s * 0.4, x, y, s * 2.6); gl.addColorStop(0, 'rgba(255,120,220,0.35)'); gl.addColorStop(1, 'rgba(255,120,220,0)'); ctx.fillStyle = gl; ctx.fillRect(x - s * 3, y - s * 3, s * 6, s * 6);
  for (const { f } of fs.slice(3)) {
    const [p0, p1, , p3] = [V[f[0]], V[f[1]], V[f[2]], V[f[3]]];
    // affine map of the checker onto the face (orthographic -> exact)
    ctx.save(); ctx.transform((p1[0] - p0[0]) / 128, (p1[1] - p0[1]) / 128, (p3[0] - p0[0]) / 128, (p3[1] - p0[1]) / 128, p0[0], p0[1]);
    ctx.drawImage(S.chk, 0, 0); ctx.restore();
    // facet light: faces pointing up-left brighter
    const nx = (p1[1] - p0[1]) * (p3[2] - p0[2]) - (p1[2] - p0[2]) * (p3[1] - p0[1]);
    ctx.beginPath(); f.forEach((i, k) => k ? ctx.lineTo(V[i][0], V[i][1]) : ctx.moveTo(V[i][0], V[i][1])); ctx.closePath();
    ctx.fillStyle = `rgba(60,10,90,${clamp(0.12 + nx / (s * s * 8), 0, 0.4)})`; ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 1.2; ctx.stroke();
  }
}
const ICO = (() => { const p = (1 + Math.sqrt(5)) / 2, v = [[-1, p, 0], [1, p, 0], [-1, -p, 0], [1, -p, 0], [0, -1, p], [0, 1, p], [0, -1, -p], [0, 1, -p], [p, 0, -1], [p, 0, 1], [-p, 0, -1], [-p, 0, 1]];
  const e = []; for (let i = 0; i < 12; i++) for (let j = i + 1; j < 12; j++) { const d = Math.hypot(v[i][0] - v[j][0], v[i][1] - v[j][1], v[i][2] - v[j][2]); if (Math.abs(d - 2) < 0.01) e.push([i, j]); } return { v, e }; })();
function drawIco(ctx, t, x, y, s) {
  const a = t * 0.7, b = t * 0.45 + 0.5, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b);
  const P = ICO.v.map(([vx, vy, vz]) => { const x1 = vx * ca - vz * sa, z1 = vx * sa + vz * ca, y1 = vy * cb - z1 * sb, z2 = vy * sb + z1 * cb; return [x + x1 * s / 1.9, y + y1 * s / 1.9, z2]; });
  ctx.lineCap = 'round';
  for (const pass of [0, 1]) for (const [i, j] of ICO.e) {
    const z = (P[i][2] + P[j][2]) / 2, k = clamp(0.35 + 0.35 * z / 1.9 + 0.3);
    ctx.strokeStyle = pass ? `rgba(200,250,255,${0.95 * k})` : `rgba(80,230,255,${0.22 * k})`; ctx.lineWidth = pass ? 1.6 : 7;
    ctx.beginPath(); ctx.moveTo(P[i][0], P[i][1]); ctx.lineTo(P[j][0], P[j][1]); ctx.stroke();
  }
  ctx.fillStyle = '#FFFFFF'; for (const q of P) if (q[2] > 0) { ctx.beginPath(); ctx.arc(q[0], q[1], 2.6, 0, 7); ctx.fill(); }
}
function drawCursor(ctx, x, y, down) {
  // a pixel-art arrow on a 1 px grid (scale 3), white with an ink edge
  const A = ['X', 'XX', 'XoX', 'XooX', 'XoooX', 'XooooX', 'XoooooX', 'XooooooX', 'XoooooooX', 'XooooooooX', 'XoooooXXXX', 'XooXooX', 'XoX XooX', 'XX  XooX', 'X    XooX', '     XooX', '      XX'];
  const s = 3; ctx.save(); ctx.translate(Math.round(x), Math.round(y)); if (down) ctx.scale(0.92, 0.92);
  ctx.fillStyle = 'rgba(40,0,60,0.35)'; A.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] !== ' ') ctx.fillRect(i * s + 5, j * s + 6, s, s); });
  A.forEach((row, j) => { for (let i = 0; i < row.length; i++) { if (row[i] === ' ') continue; ctx.fillStyle = row[i] === 'X' ? '#2B1638' : '#FFFFFF'; ctx.fillRect(i * s, j * s, s, s); } });
  ctx.restore();
}
function drawWindowA(ctx, t) {
  const A = S.wins.A, r = A.r; ctx.drawImage(A.c, WA.x - A.ox, WA.y - A.oy);
  ctx.save(); ctx.translate(WA.x, WA.y);
  const lx = r.x + 8, ly = r.y + 8, lw = r.w - 16;
  // time (mint LCD with glow) ticking, marquee, visualiser
  const secs = 217 + (t - T0), mm = Math.floor(secs / 60), ss = Math.floor(secs % 60);
  ctx.save(); ctx.shadowColor = 'rgba(127,255,224,0.8)'; ctx.shadowBlur = 12;
  text(ctx, `${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}`, lx + 18, ly + 56, `700 40px ${FONT.mono}`, C.lcdOn);
  ctx.restore();
  ctx.save(); ctx.beginPath(); ctx.rect(lx + 172, ly + 20, lw - 186, 30); ctx.clip();
  const mq = 'KELO MALL  ·  DREAM 64  ·  SIDE B  ·  ', mx = -((t * 70) % 520);
  for (let k = 0; k < 3; k++) ghost(ctx, mq, lx + 174 + mx + k * 520, ly + 42, `700 18px ${FONT.wide}`, '#FFE9FA', 'left', 2, 1.5);
  ctx.restore();
  const n = 30, bw = (lw - 40) / n, base = ly + 140, beat = Math.exp(-((t % 0.5) / 0.12));
  for (let i = 0; i < n; i++) {
    const h = 10 + 40 * Math.abs(noise1(t * 4.2 + i * 0.63, 4)) * (0.6 + 0.4 * Math.sin(i * 0.35 + 1)) + 22 * beat * Math.exp(-i / 9);
    const bx = lx + 20 + i * bw, g = ctx.createLinearGradient(0, base - 70, 0, base); g.addColorStop(0, '#FF6FCF'); g.addColorStop(1, '#5FF0FF');
    ctx.fillStyle = g; for (let y = base - 3; y > base - h; y -= 5) ctx.fillRect(bx, y, bw - 3, 3);
    const peak = 10 + 46 * Math.abs(noise1((t - 0.25) * 4.2 + i * 0.63, 4)) + 22 * beat;
    ctx.fillStyle = '#FFFFFF'; ctx.fillRect(bx, base - Math.max(h, peak) - 6, bw - 3, 2);
  }
  // seek knob + progress fill
  const p = (secs % 300) / 300, sx = r.x + 12 + p * (r.w - 24);
  const pg = ctx.createLinearGradient(r.x + 12, 0, sx, 0); pg.addColorStop(0, '#FF7FD0'); pg.addColorStop(1, '#7FE6FF'); ctx.fillStyle = pg; ctx.fillRect(r.x + 14, r.y + 179, sx - r.x - 14, 3);
  sliderKnob(ctx, sx, r.y + 180);
  sliderKnob(ctx, r.x + 296 + 72, r.y + 215);
  ctx.restore();
}
function drawWindowB(ctx, t, val) {
  const B = S.wins.B, r = B.r; ctx.drawImage(B.c, WB.x - B.ox, WB.y - B.oy);
  ctx.save(); ctx.translate(WB.x, WB.y);
  const { x, y, w } = B.rot, k = (val + 90) / 180, kx = x + k * w;
  const fill = ctx.createLinearGradient(x + w / 2, 0, kx, 0); fill.addColorStop(0, '#7FE6FF'); fill.addColorStop(1, '#FF7FD0');
  ctx.fillStyle = fill; ctx.fillRect(Math.min(kx, x + w / 2), y - 1, Math.abs(kx - x - w / 2), 3);
  sliderKnob(ctx, kx, y + 1);
  bevel(ctx, B.gx + 308, y - 13, 52, 26, false, '#FFFFFF');
  text(ctx, `${Math.round(val)}°`, B.gx + 354, y + 6, `700 15px ${FONT.mono}`, Math.abs(val) > 0.5 ? C.vio : C.ink, 'right');
  // live "rendering" indicator in the status bar
  const blink = Math.floor(t * 4) % 2;
  ctx.fillStyle = blink ? '#FF5FB8' : '#C8A0D0'; ctx.beginPath(); ctx.arc(r.x + r.w - 16, r.y + r.h + 18, 5, 0, 7); ctx.fill();
  ctx.restore();
  return [WB.x + kx, WB.y + y + 1];
}
function drawWindowC(ctx, t) {
  const Cw = S.wins.C, r = Cw.r; ctx.drawImage(Cw.c, WC.x - Cw.ox, WC.y - Cw.oy);
  ctx.save(); ctx.translate(WC.x, WC.y);
  const bx = r.x + 86, by = r.y + 72, bw = r.w - 104, n = 22, p = clamp(0.62 + (t - T0) * 0.11, 0, 0.98), on = Math.floor(n * p);
  for (let i = 0; i < on; i++) { const g = ctx.createLinearGradient(0, by, 0, by + 20); g.addColorStop(0, i % 2 ? '#FF9FDC' : '#FF7FD0'); g.addColorStop(1, '#C26BE0'); ctx.fillStyle = g; ctx.fillRect(bx + 2 + i * (bw - 4) / n, by + 3, (bw - 4) / n - 3, 18); }
  text(ctx, `${Math.round(p * 100)} %`, r.x + r.w - 16, r.y + 34, `700 15px ${FONT.mono}`, C.vio, 'right');
  ctx.restore();
}
function drawIcons(ctx, t) {
  const list = [['floppy', 'moovi.flp', 500], ['disc', 'waves', 612], ['folder', 'palms', 724]];
  for (const [k, label, y] of list) {
    const sel = k === 'disc';
    icons[k](ctx, 104, y, 64);
    ctx.font = `600 14px ${FONT.sans}`; const w = ctx.measureText(label).width + 12;
    if (sel) { ctx.fillStyle = 'rgba(184,107,224,0.85)'; ctx.fillRect(136 - w / 2, y + 70, w, 20); ctx.setLineDash([1, 2]); ctx.strokeStyle = '#fff'; ctx.strokeRect(136.5 - w / 2, y + 70.5, w - 1, 19); ctx.setLineDash([]); }
    ctx.save(); ctx.shadowColor = 'rgba(40,0,60,0.9)'; ctx.shadowOffsetX = 1; ctx.shadowOffsetY = 1; text(ctx, label, 136, y + 85, `600 14px ${FONT.sans}`, '#FFFFFF', 'center'); ctx.restore();
  }
}
function mooviState(t) {
  const val = rotVal(t), wave = smooth(inv(WAVE0, WAVE0 + 0.22, t)) * (1 - smooth(inv(WAVE1 - 0.25, WAVE1, t)));
  let halo = haloAngle(t, 1);
  return { val, turn: val * Math.PI / 180, pose: { wave }, halo };
}
function drawMoovi(ctx, t, c, M) {
  const st = mooviState(t), z = 1 + (c.z - 1), L = mooviLife(t, 13);
  const w = 640, h = 900, cx = 320, cy = 500;
  const cv = mooviGL({ t, w: w * z, h: h * z, ppu: ANCHOR.s * z, cx: cx * z, cy: cy * z, life: L, pose: st.pose, halo: st.halo, turn: st.turn, shade: MARBLE, scale: 0.62, key: 'vp', params: [0, 0, 0, 0] });
  ctx.setTransform(M);
  // contact shadow on the plinth top + a polished reflection of his feet
  const sh = ctx.createRadialGradient(ANCHOR.x, 806, 4, ANCHOR.x, 806, 150); sh.addColorStop(0, 'rgba(50,10,70,0.55)'); sh.addColorStop(1, 'rgba(50,10,70,0)');
  ctx.save(); ctx.translate(0, 806); ctx.scale(1, 0.16); ctx.translate(0, -806); ctx.fillStyle = sh; ctx.fillRect(ANCHOR.x - 160, 806 - 160, 320, 320); ctx.restore();
  ctx.save(); ctx.beginPath(); ctx.rect(720, 803, 500, 22); ctx.clip(); ctx.globalAlpha = 0.28;
  ctx.translate(0, 803 * 2); ctx.scale(1, -1); ctx.drawImage(cv, ANCHOR.x - cx, ANCHOR.y - cy, w, h); ctx.restore();
  ctx.drawImage(cv, ANCHOR.x - cx, ANCHOR.y - cy, w, h);
  return st;
}

function render(ctx, t, api) {
  if (!S) return;
  const c = cam(t);
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  // 1) sky, sun, mountains (far planes)
  ctx.setTransform(plane(c, 0.18)); ctx.drawImage(S.sky, -140, -120);
  ctx.setTransform(plane(c, 0.24)); drawSun(ctx, t);
  ctx.setTransform(plane(c, 0.32)); ctx.drawImage(S.mtnL, -120, HOR - 228); ctx.drawImage(S.mtnR, 1180, HOR - 258);
  // 2) the grid floor
  drawFloor(ctx, t, plane(c, 0.55));
  // 3) palms + column (mid planes)
  const palm = (p, x, y, d) => { ctx.setTransform(plane(c, d)); ctx.drawImage(p.c, x - p.ax, y - p.ay); };
  palm(S.palms[1], 600, HOR + 54, 0.45); palm(S.palms[3], 1395, HOR + 50, 0.45);
  ctx.setTransform(plane(c, 0.72));
  { // column with a glow pool on the floor
    const gl = ctx.createRadialGradient(1300, 772, 4, 1300, 772, 110); gl.addColorStop(0, 'rgba(30,5,50,0.6)'); gl.addColorStop(1, 'rgba(30,5,50,0)');
    ctx.save(); ctx.translate(0, 772); ctx.scale(1, 0.2); ctx.translate(0, -772); ctx.fillStyle = gl; ctx.fillRect(1180, 660, 240, 240); ctx.restore();
    ctx.drawImage(S.column, 1252, 376);
  }
  palm(S.palms[0], 330, 820, 0.82); palm(S.palms[2], 1610, 830, 0.82);
  // 4) floating wireframe solid above the column (mid-front)
  ctx.setTransform(plane(c, 0.9)); drawIco(ctx, t, 1300, 282 + 8 * Math.sin(t * 1.6), 64);
  // 5) plinth + Moovi (hero plane)
  const M1 = plane(c, 1); ctx.setTransform(M1); ctx.drawImage(S.plinth, 710, 790);
  const st = drawMoovi(ctx, t, c, M1);
  // 6) the desktop: icons + windows (front planes)
  ctx.setTransform(plane(c, 1.04)); drawIcons(ctx, t);
  ctx.setTransform(plane(c, 1.07)); drawWindowA(ctx, t); drawWindowC(ctx, t);
  const kb = drawWindowB(ctx, t, st.val);
  // 7) front props + cursor
  ctx.setTransform(plane(c, 1.4)); drawCube(ctx, t, 610, 560 + 10 * Math.sin(t * 1.3 + 1), 40);
  ctx.setTransform(plane(c, 1.07)); const cp = cursorPos(t, kb); drawCursor(ctx, cp[0] - 4, cp[1] - 2, t > PRESS && t < RELEASE);
  // 8) finish: pastel bloom, VHS scanlines, tracking line, OSD, grade, grain
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const [bc, bg] = layer('vp-bloom', 480, 270); bg.clearRect(0, 0, 480, 270); bg.filter = 'blur(7px)'; bg.drawImage(ctx.canvas, 0, 0, 480, 270); bg.filter = 'none';
  ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = 0.32; ctx.drawImage(bc, 0, 0, W, H); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  const pat = ctx.createPattern(S.scan, 'repeat'); ctx.fillStyle = pat; ctx.fillRect(0, 0, W, H);
  const ty = 150 + ((t * 0.21 + 0.3) % 1) * 760, tn = Math.floor(t * 24);
  ctx.globalAlpha = 0.16; ctx.globalCompositeOperation = 'screen';
  ctx.drawImage(S.nz, (rand(tn, 5) * 400) | 0, (rand(tn, 6) * 56) | 0, 900, 4, 0, ty, W, 5); ctx.globalAlpha = 0.07; ctx.drawImage(S.nz, 0, (rand(tn, 7) * 50) | 0, 1024, 12, 0, ty + 6, W, 14);
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  // head-switching noise at the very bottom (right of the caption corner)
  ctx.globalAlpha = 0.22; ctx.drawImage(S.nz, (rand(tn, 8) * 100) | 0, 0, 1024, 6, 560, H - 7, W - 560, 7); ctx.globalAlpha = 1;
  // OSD (VCR font, white with a hard shadow, slight chroma)
  const osd = (s, x, y, al = 'left') => { ctx.save(); ctx.shadowColor = 'rgba(30,0,50,0.85)'; ctx.shadowOffsetX = 3; ctx.shadowOffsetY = 3; ghost(ctx, s, x, y, `800 34px ${FONT.mono}`, '#FFFFFF', al, 3, 1.6); ctx.restore(); };
  if (Math.floor(t * 1.6) % 2 === 0 || t < T0) { ctx.fillStyle = '#fff'; }
  osd('PLAY', 74, 76); ctx.save(); ctx.fillStyle = '#FFFFFF'; ctx.shadowColor = 'rgba(30,0,50,0.85)'; ctx.shadowOffsetX = 3; ctx.shadowOffsetY = 3; ctx.beginPath(); ctx.moveTo(190, 50); ctx.lineTo(214, 64); ctx.lineTo(190, 78); ctx.fill(); ctx.restore();
  const vs = 4 * 3600 + 37 * 60 + 12 + (t - T0);
  osd(`SP  ${Math.floor(vs / 3600)}:${String(Math.floor(vs / 60) % 60).padStart(2, '0')}:${String(Math.floor(vs) % 60).padStart(2, '0')}`, W - 74, 76, 'right');
  osd('DEC. 09 1996', W - 74, H - 44, 'right');
  const vg = ctx.createRadialGradient(W / 2, H / 2, H * 0.38, W / 2, H / 2, H * 1.0); vg.addColorStop(0, 'rgba(30,0,50,0)'); vg.addColorStop(1, 'rgba(30,0,50,0.5)');
  ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
  // calm the caption corner: a soft violet pool over the grid there
  const cc = ctx.createRadialGradient(240, 1010, 10, 240, 1010, 420); cc.addColorStop(0, 'rgba(22,6,40,0.55)'); cc.addColorStop(1, 'rgba(22,6,40,0)'); ctx.fillStyle = cc; ctx.fillRect(0, 700, 700, 380);
  grain(ctx, t, 0.07, 13);
  ctx.restore();
  if (api && t >= TX) tracking(ctx, t, api);
}

// ---------------- transition: VHS tracking jump into the next recording ----------------
function tracking(ctx, t, api) {
  const k = inv(TX, T1, t), yb = lerp(-150, H + 190, bez(0.55, 0, 0.6, 1)(k));
  const [oc, og] = layer('vp-old'); og.clearRect(0, 0, W, H); og.drawImage(ctx.canvas, 0, 0);
  const [nc, ngx] = layer('vp-next'); ngx.clearRect(0, 0, W, H); api.renderScene(NX, ngx, t);
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  const tn = Math.floor(t * 30), BH = 46;
  // the new recording above the band (skewed just above it), the old one below (smeared just below it)
  if (yb - BH > 0) {
    const top = clamp(yb - BH - 140, 0, H);
    if (top > 0) ctx.drawImage(nc, 0, 0, W, top, 0, 0, W, top);
    for (let y = top; y < Math.min(H, yb - BH); y += 4) { const d = (yb - BH - y) / 140, dx = (1 - d) ** 2 * 60 * noise1(y * 0.05 + tn, 31); ctx.drawImage(nc, 0, y, W, 4, dx, y, W, 4); }
  }
  for (let y = Math.max(0, Math.floor(yb + BH)); y < Math.min(H, yb + BH + 170); y += 4) {
    const d = (y - yb - BH) / 170, dx = (1 - d) ** 2 * -90 * (0.6 + 0.4 * noise1(y * 0.04 + tn, 33)), sy = Math.max(0, y - (1 - d) ** 3 * 26);
    ctx.drawImage(oc, 0, sy, W, 4, dx, y, W, 4);
  }
  // the band: white noise, a chroma rainbow fringe, torn edges
  if (yb + BH > 0 && yb - BH < H) {
    ctx.drawImage(nc, 0, Math.max(0, yb - BH), W, BH, 24, Math.max(0, yb - BH), W, BH);
    ctx.drawImage(oc, 0, Math.max(0, yb), W, BH, -36, Math.max(0, yb), W, BH);
    ctx.globalCompositeOperation = 'screen';
    for (let i = 0; i < 6; i++) { ctx.globalAlpha = 0.55 + 0.4 * rand(i + tn, 3); ctx.drawImage(S.nz, (rand(i + tn, 9) * 120) | 0, (rand(i + tn, 10) * 50) | 0, 1024, 10, -40 + rand(i, tn) * 40, yb - BH + i * (2 * BH / 6), W + 80, 2 * BH / 6 + 1); }
    ctx.globalAlpha = 1;
    const rb = ctx.createLinearGradient(0, yb - BH, 0, yb + BH);
    rb.addColorStop(0, 'rgba(255,60,180,0)'); rb.addColorStop(0.3, 'rgba(255,60,180,0.55)'); rb.addColorStop(0.5, 'rgba(255,255,255,0.35)'); rb.addColorStop(0.7, 'rgba(60,230,255,0.55)'); rb.addColorStop(1, 'rgba(60,230,255,0)');
    ctx.fillStyle = rb; ctx.fillRect(0, yb - BH, W, 2 * BH);
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = 'rgba(255,255,255,0.85)'; for (let i = 0; i < 26; i++) { const x = rand(i, tn + 1) * W, w = 30 + rand(i, tn + 2) * 260; ctx.fillRect(x, yb - BH + rand(i, tn + 3) * 2 * BH, w, 2); }
  }
  // OSD: TRACKING meter while the tape seeks (gone before the cut)
  const oa = 1 - smooth(inv(0.62, 0.82, k));
  if (oa > 0) {
    ctx.globalAlpha = oa; ctx.save(); ctx.shadowColor = 'rgba(30,0,50,0.85)'; ctx.shadowOffsetX = 3; ctx.shadowOffsetY = 3;
    text(ctx, 'TRACKING', 760, 150, `800 34px ${FONT.mono}`, '#FFFFFF', 'left', 3);
    const n = 16, on = Math.floor(n * (0.3 + 0.7 * k)); for (let i = 0; i < n; i++) { ctx.fillStyle = i < on ? '#FFFFFF' : 'rgba(255,255,255,0.3)'; ctx.fillRect(760 + i * 25, 168, 18, 16); }
    ctx.restore(); ctx.globalAlpha = 1;
  }
  ctx.restore();
}

export default { t0: T0, t1: T1, setup, render };
