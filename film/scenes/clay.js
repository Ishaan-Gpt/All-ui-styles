// 07 / 100 Claymorphism, t 19.5 -> 22.5 (out to 08 liquidglass in [21.9, 22.5)). Canvas 2D + moovigl (clay shader).
// A toy-box habit app built of inflated pastel clay: every card, pill and icon carries the full claymorphism shadow
// stack (coloured outer shadow, contact shadow, inset light top-left, inset shade bottom-right, gloss, matte grain).
// Moovi is ice-blue modelling clay (the real 3D SDF jelly with a matte clay material), standing on a "bounce pad".
//
// Five ideas, hero: 1 a clay dashboard grid. 2 Moovi presses a clay button. 3 cards orbit Moovi. 4 a toy-box habit
//  app, Moovi on a cushion card. 5 (BUILT) 4 + the landing shock: his squish dents the pad and the whole UI answers
//  in a staggered spring wave by distance (streak rolls 12 -> 13, a toggle flips, the equaliser jumps, +1 pops).
// Moovi's action: 1 waves. 2 walks on. 3 rolls in as a ball. 4 hops. 5 (BUILT) crouch, hop, land on the 21.0 beat in a
//  big squash about his feet, then pokes the coral "Squish!" pill.
// Transition out: 1 crossfade (banned). 2 card flip. 3 the pill inflates into a full-frame bubble (dropped: elevation
//  owns container transforms). 4 a clear glaze pours down (dropped: liquidmetal owns liquid sheets). 5 (BUILT) THROUGH
//  THE DONUT: the soft peach clay donut floating in the foreground all shot is flicked at the lens by the poke; its
//  hole lines up on Moovi and rushes at the camera, the liquid-glass world inside it, until the hole is the frame.
import { W, H, TL, NEXT, ANCHOR, clamp, lerp, inv, smooth, E, bez, kf, spring, rand, noise1, grain, layer, mooviLife, haloAngle, logScale } from '../core.js';
import { mooviGL } from '../moovigl.js';
import { clayNoise, PAL, INK, clay, clayRect, clayBall, clayIcon, text, F, bake, blurred, rgba, mixHex, pill } from './clay/lib.js';

const T0 = TL.clay[0], T1 = TL.clay[1], TX = T1 - 0.6;          // 19.5, 22.5, 21.9
const CROUCH = 20.2, TAKE = 20.5, LAND = 21.0, POKE = 21.9, FLIGHT = 21.94;     // the donut flight starts
const NX = NEXT.clay;                                              // liquidglass
let S = null;

// ---------------- clay material for the 3D Moovi ----------------
const CLAY_GLSL = `
float h31(vec3 p){ p = fract(p*0.3183099 + .1); p *= 17.0; return fract(p.x*p.y*p.z*(p.x + p.y + p.z)); }
float vn(vec3 x){ vec3 i = floor(x), f = fract(x); f = f*f*(3. - 2.*f);
  return mix(mix(mix(h31(i), h31(i + vec3(1,0,0)), f.x), mix(h31(i + vec3(0,1,0)), h31(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(h31(i + vec3(0,0,1)), h31(i + vec3(1,0,1)), f.x), mix(h31(i + vec3(0,1,1)), h31(i + vec3(1,1,1)), f.x), f.y), f.z); }
vec4 shade(vec3 p, vec3 n, vec3 rd, float thick, float id, vec3 eyeCol, vec3 jelly){
  vec3 v = -rd;
  vec3 q = p*7.;
  vec3 n2 = normalize(n + .07*(vec3(vn(q), vn(q + 7.1), vn(q + 13.7)) - .5));
  vec3 L = normalize(vec3(-.62, .72, .62));
  float wrap = clamp((dot(n2, L) + .5)/1.5, 0., 1.);
  vec3 lit = vec3(.975, .988, 1.), base = vec3(.76, .875, .975), shd = vec3(.56, .61, .90);
  vec3 col = mix(shd, base, smoothstep(.05, .58, wrap));
  col = mix(col, lit, smoothstep(.6, 1., wrap));
  float fres = 1. - clamp(dot(n, v), 0., 1.);
  col *= 1. - .22*pow(fres, 2.2)*(.6 - .4*n.y);                       // soft occlusion toward the limb
  col += vec3(.10, .07, .12)*clamp(-n.y, 0., 1.)*.8;                  // lavender bounce from the pad
  col += vec3(.75, .85, 1.)*.32*pow(fres, 3.)*clamp(dot(n, normalize(vec3(-.8, .35, -.1))), 0., 1.); // back-left rim
  vec3 hv = normalize(L + v); float nh = max(dot(n2, hv), 0.);
  col += .13*pow(nh, 14.) + .08*pow(nh, 70.);                         // broad clay sheen
  col *= .985 + .03*vn(p*24.);                                         // matte grain
  if (id == 1.) { col = eyeCol*.92 + .55*pow(max(dot(n, hv), 0.), 90.); }  // glossy ink bead eyes
  return vec4(col, 1.);
}`;

// ---------------- motion ----------------
const air = (t) => t > TAKE && t < LAND ? (t - TAKE) / (LAND - TAKE) : -1;
function moovi(t) {
  // returns screen offset (px, mid plane), squash about the feet, pose weights and halo
  let y = 0, sy = 1;
  const cr = smooth(inv(CROUCH, TAKE - 0.04, t));
  if (t < TAKE) sy = 1 - 0.15 * cr;
  const u = air(t);
  if (u >= 0) { y = -215 * 4 * u * (1 - u); sy = lerp(0.85, 1.13, E.out(inv(0, 0.18, u))); sy = lerp(sy, 1.0, smooth(inv(0.2, 0.55, u))); sy *= 1 + 0.07 * smooth(inv(0.75, 1, u)); }
  const d = t - LAND;
  if (d >= 0) sy = 1 - 0.27 * Math.exp(-d * 5.2) * Math.cos(d * 2 * Math.PI * 2.4);
  { const q = t - (POKE - 0.05); if (q > 0) sy *= 1 - 0.13 * Math.sin(Math.PI * clamp(q / 0.16)) - 0.04 * Math.exp(-q * 6) * Math.sin(q * 30) * (q > 0.16 ? 1 : 0); }  // the poke squashes him
  const poke = smooth(inv(21.42, POKE - 0.04, t)) * (1 - smooth(inv(21.98, 22.22, t)));
  const cheer = smooth(inv(TAKE - 0.05, TAKE + 0.12, t)) * (1 - smooth(inv(LAND - 0.06, LAND + 0.2, t)));
  const wave = smooth(inv(21.1, 21.25, t)) * (1 - smooth(inv(21.35, 21.5, t)));
  let halo = haloAngle(t, 1);
  for (const s of [20.58, 20.72, 20.86, 21.06]) halo += (Math.PI / 4) * E.outBack(inv(s, s + 0.13, t));
  return { y, sx: 1 / Math.sqrt(sy), sy, pose: { cheer, point: poke, wave: wave * 0.8 }, halo };
}
// camera on the mid plane: screen = A + (p - A - off) * z
function cam(t) {
  let z, oy;
  if (t < T0) { z = 1; oy = 0; }   // exactly ANCHOR while the previous style composites us
  else {
    const up = bez(0.3, 0.1, 0.3, 1)(inv(T0, 20.8, t)), home = E.inOut(inv(20.95, 21.8, t));
    z = logScale(1, 1.085, up); z = logScale(z, 1, home) * (1 + 0.006 * smooth(inv(21.8, T1, t)));
    oy = lerp(0, -135, up); oy = lerp(oy, 0, home);
  }
  const bump = t > LAND ? Math.exp(-(t - LAND) * 7) * Math.sin((t - LAND) * 40) : 0;
  return { z: z * (1 + 0.008 * bump), ox: 0, oy: oy + 7 * bump };
}
const A = { x: ANCHOR.x, y: ANCHOR.y };
const toScr = (c, x, y, depth = 1) => { const z = 1 + (c.z - 1) * depth; return [A.x + (x - A.x - c.ox * depth) * z, A.y + (y - A.y - c.oy * depth) * z, z]; };
// spring wave out from the landing point (cards answer by distance)
function shock(t, x, y, amp = 1) {
  const d = Math.hypot(x - 960, y - 800), dt = t - LAND - d / 2600;
  if (dt <= 0) return 0;
  return amp * Math.exp(-dt * 5.5) * Math.sin(dt * 2 * Math.PI * 2.6);
}

// ---------------- setup: bake every static piece ----------------
async function setup() {
  const S2 = {};
  // the room: a lilac-cream wall lit by one big soft key from the top-left
  { const c = new OffscreenCanvas(W, H), g = c.getContext('2d');
    const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#F5EFF9'); gr.addColorStop(1, '#E6DDF0'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    const k = g.createRadialGradient(300, 60, 40, 300, 60, 1300); k.addColorStop(0, 'rgba(255,253,246,0.95)'); k.addColorStop(0.5, 'rgba(255,250,244,0.35)'); k.addColorStop(1, 'rgba(255,250,244,0)');
    g.fillStyle = k; g.fillRect(0, 0, W, H);
    const b = g.createRadialGradient(1700, 1000, 50, 1700, 1000, 900); b.addColorStop(0, 'rgba(190,170,225,0.35)'); b.addColorStop(1, 'rgba(190,170,225,0)'); g.fillStyle = b; g.fillRect(0, 0, W, H);
    S2.wall = c; }
  // far plane: the app's dashboard, a big clay panel deeper in the room (blurred, lower contrast)
  { const fw = 1760, fh = 1060, s = bake(fw, fh, 90, (g) => {
      clayRect(g, 0, 0, fw, fh, 90, PAL.milk, { s: 1.6 });
      // sidebar
      clayRect(g, 40, 40, 150, fh - 80, 70, ['#EFE8FB', '#B9AED6'], { s: 0.8 });
      ['home', 'chart', 'chat', 'heart', 'gear'].forEach((n, i) => { if (i === 1) clayRect(g, 62, 90 + i * 150, 106, 106, 40, PAL.lav, { s: 0.6 });
        clayIcon(g, n, 85, 113 + i * 150, 60, i === 1 ? ['#FFFFFF', '#9A85DE'] : PAL.lav); });
      // the weekly chart card behind Moovi's head
      clayRect(g, 560, 60, 640, 420, 64, ['#F7F2FF', '#B9AED6'], { s: 1.0 });
      text(g, 'Weekly bounce', 610, 140, F.disp(800, 44), INK);
      text(g, '+18% vs last week', 610, 186, F.sans(600, 26), rgba(INK, 0.55));
      const hs = [120, 170, 140, 210, 180, 240, 150];
      hs.forEach((h, i) => clayRect(g, 618 + i * 80, 440 - h, 50, h, 25, i === 5 ? PAL.coral : PAL.lav, { s: 0.5 }));
      clayRect(g, 250, 60, 270, 420, 60, PAL.sky, { s: 0.9 });
      text(g, '7', 290, 260, F.disp(800, 150), INK); text(g, 'levels', 300, 320, F.sans(600, 30), rgba(INK, 0.6));
      clayRect(g, 1240, 60, 470, 200, 60, PAL.butter, { s: 0.9 });
      text(g, 'Next: Moon hop', 1290, 150, F.disp(800, 40), INK); text(g, 'in 2 days', 1290, 200, F.sans(600, 26), rgba(INK, 0.6));
      clayRect(g, 1240, 300, 470, 180, 60, PAL.rose, { s: 0.9 });
      for (let i = 0; i < 3; i++) clayBall(g, 1310 + i * 70, 390, 34, [PAL.mint, PAL.peach, PAL.sky][i], { s: 0.4 });
      text(g, '3 pals', 1530, 400, F.disp(800, 40), INK);
      clayRect(g, 250, 540, 1460, 460, 70, ['#F2ECFC', '#B9AED6'], { s: 1.0 });
      for (let i = 0; i < 4; i++) { clayRect(g, 300 + i * 350, 600, 310, 340, 54, [PAL.mint, PAL.peach, PAL.sky, PAL.lav][i], { s: 0.7 });
        clayIcon(g, ['star', 'note', 'heart', 'spark'][i], 340 + i * 350, 640, 90, ['#FFFFFF', [PAL.mint, PAL.peach, PAL.sky, PAL.lav][i][1]]);
        text(g, ['Hop', 'Hum', 'Hug', 'Glow'][i], 340 + i * 350, 860, F.disp(800, 48), INK); }
    });
    S2.far = { ...s, c: blurred(s.c, 13), x: 80, y: 30 }; }
  // mid cards
  const cards = [];
  const card = (id, x, y, w, h, r, C, content, o = {}) => { const s = bake(w, h, 80, (g) => { clayRect(g, 0, 0, w, h, r, C, { s: o.s ?? 1.1 }); content && content(g); }); cards.push({ id, x, y, w, h, s, ph: rand(cards.length, 3) * 6 }); };
  card('streak', 130, 118, 430, 382, 56, PAL.mint, (g) => {
    clayIcon(g, 'flame', 40, 38, 74, PAL.coral);
    text(g, 'Bounce streak', 132, 70, F.sans(700, 28), INK); text(g, 'Best: 21 days', 132, 104, F.sans(500, 22), rgba(INK, 0.55));
    text(g, 'days', 44, 262, F.sans(600, 26), rgba(INK, 0.6));
    // ring track (pressed in)
    const p = new Path2D(); p.arc(316, 220, 72, 0, Math.PI * 2); p.arc(316, 220, 46, 0, Math.PI * 2, true);
    clay(g, p, [244, 148, 144, 144], { col: '#AEE0CB', dark: '#5FA88C', out: false, inset: 1, gloss: false, s: 0.6 });
    ['M', 'T', 'W', 'T', 'F', 'S', 'S'].forEach((d, i) => text(g, d, 58 + i * 52, 358, F.sans(700, 18), rgba(INK, 0.5), { align: 'center' }));
  });
  card('toggles', 160, 548, 400, 200, 48, PAL.butter, (g) => {
    clayIcon(g, 'spark', 30, 34, 46, PAL.lav); text(g, 'Squish mode', 92, 66, F.sans(700, 26), INK);
    clayIcon(g, 'heart', 30, 118, 46, PAL.rose); text(g, 'Soft landing', 92, 150, F.sans(700, 26), INK);
    for (const yy of [38, 122]) { const p = pill(276, yy, 98, 46); clay(g, p, [276, yy, 98, 46], { col: '#F2D687', dark: '#C59A3A', out: false, inset: 1, gloss: false, s: 0.5 }); }
  });
  card('header', 1262, 104, 540, 108, 54, PAL.milk, (g) => {
    clayBall(g, 56, 54, 36, PAL.ice, { s: 0.5 }); text(g, 'MO', 56, 63, F.disp(800, 24), INK, { align: 'center' });
    text(g, 'Hi, Moovi', 112, 50, F.disp(800, 32), INK); text(g, 'Ready to bounce?', 112, 82, F.sans(500, 22), rgba(INK, 0.55));
  });
  card('jumps', 1262, 246, 252, 78, 39, PAL.sky, (g) => { clayIcon(g, 'chart', 22, 18, 42, ['#FFFFFF', '#7FAEDB']); text(g, 'Jumps', 78, 34, F.sans(600, 18), rgba(INK, 0.6)); }, { s: 0.7 });
  card('joy', 1534, 246, 268, 78, 39, PAL.rose, (g) => { clayIcon(g, 'heart', 22, 18, 42, ['#FFFFFF', '#DB7FA0']); text(g, 'Joy', 78, 34, F.sans(600, 18), rgba(INK, 0.6)); text(g, '99%', 78, 62, F.disp(800, 28), INK); }, { s: 0.7 });
  card('music', 1352, 648, 450, 256, 52, PAL.peach, (g) => {
    const art = pill(30, 30, 130, 130, 34); clay(g, art, [30, 30, 130, 130], { col: '#C9B6FF', dark: '#7F66D6', s: 0.6 });
    const ag = g.createRadialGradient(70, 70, 4, 95, 95, 90); ag.addColorStop(0, 'rgba(255,190,214,0.9)'); ag.addColorStop(1, 'rgba(255,190,214,0)'); g.save(); g.clip(art); g.fillStyle = ag; g.fillRect(30, 30, 130, 130); g.restore();
    clayIcon(g, 'note', 62, 60, 66, ['#FFFFFF', '#7F66D6']);
    text(g, 'Plum Rain', 186, 66, F.disp(800, 34), INK); text(g, 'Kelo & Nimo', 186, 100, F.sans(500, 22), rgba(INK, 0.6));
    const tr = pill(30, 196, 300, 16); clay(g, tr, [30, 196, 300, 16], { col: '#F2B9A2', dark: '#C77A5C', out: false, inset: 1, gloss: false, s: 0.3 });
    text(g, '1:12', 30, 240, F.sans(600, 18), rgba(INK, 0.5)); text(g, '3:05', 330, 240, F.sans(600, 18), rgba(INK, 0.5), { align: 'right' });
  });
  card('pad', 598, 748, 724, 150, 75, PAL.lav, (g) => {
    text(g, 'BOUNCE PAD', 52, 124, F.sans(800, 18), rgba(INK, 0.5), { ls: 3 }); text(g, 'Lvl 7', 672, 124, F.disp(800, 22), rgba(INK, 0.7), { align: 'right' });
  }, { s: 1.3 });
  S2.cards = cards; S2.byId = Object.fromEntries(cards.map(c => [c.id, c]));
  // foreground: out-of-focus clay blobs
  const fg = [];
  const blob = (draw, x, y, w, h, b, k) => { const s = bake(w, h, 60, draw); fg.push({ c: blurred(s.c, b), M: 60, x, y, w, h, k }); };
  blob((g) => { const p = new Path2D(); p.arc(120, 120, 118, 0, Math.PI * 2); p.arc(120, 120, 48, 0, Math.PI * 2, true); clay(g, p, [2, 2, 236, 236], { col: PAL.peach[0], dark: PAL.peach[1], s: 1.4 }); }, -60, -40, 240, 240, 16, 0);
  blob((g) => clayBall(g, 110, 110, 108, PAL.sky, { s: 1.4 }), 1790, 905, 220, 220, 14, 1);
  blob((g) => clayIcon(g, 'star', 0, 0, 180, PAL.butter), 1810, 330, 180, 180, 10, 2);
  blob((g) => clayBall(g, 50, 50, 46, PAL.mint, { s: 0.8 }), 640, 40, 100, 100, 8, 3);
  S2.fg = fg;
  // sprites for small dynamic pieces
  S2.knob = bake(40, 40, 30, (g) => clayBall(g, 20, 20, 19, PAL.milk, { s: 0.5 }));
  S2.bead = Object.fromEntries(Object.entries(PAL).map(([k, C]) => [k, bake(28, 28, 22, (g) => clayBall(g, 14, 14, 13, C, { s: 0.4 }))]));
  S2.sticker = bake(150, 74, 50, (g) => { clayRect(g, 0, 0, 150, 74, 37, PAL.butter, { s: 0.8 }); clayIcon(g, 'star', 16, 12, 48, PAL.coral); text(g, '+1', 80, 50, F.disp(800, 36), INK); });
  S2.cta = [0, 1].map(pr => bake(290, 96, 70, (g) => { clayRect(g, 0, 0, 290, 96, 48, PAL.coral, { s: 1, inset: pr * 0.85 });
    text(g, 'Squish!', 36, 62, F.disp(800, 38), '#FFFFFF', {}); clayBall(g, 242, 48, 32, PAL.milk, { s: 0.45, dot: false }); clayIcon(g, 'arrow', 222, 29, 40, PAL.coral, { dot: false }); }));
  S2.vig = (() => { const c = new OffscreenCanvas(W, H), g = c.getContext('2d'), r = g.createRadialGradient(W / 2, H * 0.5, H * 0.4, W / 2, H / 2, H * 1.05); r.addColorStop(0, 'rgba(80,60,120,0)'); r.addColorStop(1, 'rgba(80,60,120,0.16)'); g.fillStyle = r; g.fillRect(0, 0, W, H); return c; })();
  S2.noise = clayNoise();
  S = S2;
  { const [, wg] = layer('clay-warm'); renderClay(wg, T0); renderClay(wg, LAND); } // compile + first-use costs paid here
}

// ---------------- render ----------------
function drawSprite(ctx, sp, x, y, c, depth = 1, sc = 1, ax = 0.5, ay = 0.5, rot = 0) {
  const [sx, sy, z] = toScr(c, x, y, depth), k = z * sc;
  ctx.save(); ctx.translate(sx + sp.w * ax * z, sy + sp.h * ay * z); ctx.rotate(rot); ctx.scale(k, k); ctx.translate(-sp.w * ax, -sp.h * ay);
  ctx.drawImage(sp.c, -sp.M, -sp.M); ctx.restore();
}
function cardXf(ctx, cd, c, t, extra = 1) {
  const bob = Math.sin((t - T0) * 1.9 + cd.ph) * 3.5, sh = shock(t, cd.x + cd.w / 2, cd.y + cd.h / 2) * extra;
  const [sx, sy, z] = toScr(c, cd.x, cd.y + bob - 10 * sh, 1);
  const k = 1 + 0.045 * sh;
  ctx.translate(sx + cd.w / 2 * z, sy + cd.h / 2 * z); ctx.scale(z * k, z * (1 - 0.6 * 0.045 * sh)); ctx.translate(-cd.w / 2, -cd.h / 2);
}
function renderClay(ctx, t) {
  const c = cam(t), m = moovi(t);
  ctx.drawImage(S.wall, 0, 0);
  // far dashboard
  { const sp = S.far, [sx, sy, z] = toScr(c, sp.x, sp.y + noise1(t * 0.4, 3) * 4, 0.45); ctx.save(); ctx.translate(sx, sy); ctx.scale(z * 0.92, z * 0.92); ctx.globalAlpha = 0.82; ctx.drawImage(sp.c, -sp.M, -sp.M); ctx.restore(); }
  // haze between far and mid: lifts the far plane (aerial perspective in a pastel room)
  ctx.fillStyle = 'rgba(244,238,250,0.28)'; ctx.fillRect(0, 0, W, H);
  // mid cards
  for (const cd of S.cards) {
    if (cd.id === 'pad') continue;
    ctx.save(); cardXf(ctx, cd, c, t); ctx.drawImage(cd.s.c, -cd.s.M, -cd.s.M); dynamic(ctx, cd.id, t); ctx.restore();
  }
  drawCTA(ctx, t, c);
  // the pad, Moovi's coloured clay shadow, Moovi
  const pad = S.byId.pad, dent = t > LAND ? Math.exp(-(t - LAND) * 4.5) * Math.cos((t - LAND) * 2 * Math.PI * 2.4) : 0, crouchD = smooth(inv(CROUCH, TAKE, t)) * (t < TAKE ? 1 : 0);
  const press = Math.max(0, 0.9 * dent + 0.35 * crouchD);
  ctx.save(); { const [sx, sy, z] = toScr(c, pad.x, pad.y, 1); ctx.translate(sx + pad.w / 2 * z, sy + pad.h * z); ctx.scale(z * (1 + 0.025 * press), z * (1 - 0.07 * press)); ctx.translate(-pad.w / 2, -pad.h); }
  ctx.drawImage(pad.s.c, -pad.s.M, -pad.s.M);
  // the dent: shade pooling where his feet press in, light on the raised rim
  { const lift = clamp(-m.y / 235), a = (0.28 + 0.5 * press) * (1 - lift);
    const g = ctx.createRadialGradient(362, 52, 10, 362, 52, 260); g.addColorStop(0, `rgba(110,88,190,${a})`); g.addColorStop(0.55, `rgba(110,88,190,${a * 0.35})`); g.addColorStop(1, 'rgba(110,88,190,0)');
    ctx.save(); ctx.scale(1, 0.32); ctx.fillStyle = g; ctx.fillRect(60, 0, 600, 400); ctx.restore();
    const lv = 7 + (t > LAND + 0.15 ? 0 : 0); const prog = lerp(0.58, 0.72, E.outBack(inv(LAND + 0.1, LAND + 0.6, t)));
    const tr = pill(200, 112, 320 * 1, 14); clay(ctx, tr, [200, 112, 320, 14], { col: '#C6B6F2', dark: '#8E78D6', out: false, inset: 1, gloss: false, s: 0.3, grain: false });
    ctx.fillStyle = PAL.coral[0]; ctx.beginPath(); ctx.roundRect(202, 114, 316 * prog, 10, 5); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.fillRect(208, 115.5, 316 * prog - 14, 2.5); void lv; }
  ctx.restore();
  confetti(ctx, t, c);
  drawMoovi(ctx, t, c, m);
  // sticker pop
  if (t > LAND + 0.05) { const k = spring(t - LAND - 0.05, 2.4, 0.45), out = smooth(inv(21.75, 21.95, t)); if (out < 1) drawSprite(ctx, S.sticker, 1150, 300 - 30 * k, c, 1, Math.max(0.01, k * (1 - out)), 0.5, 0.5, -0.12 + 0.1 * (1 - k)); }
  // foreground blobs (deeper parallax, slow drift)
  for (const b of S.fg) {
    if (b.k === 0 && t >= FLIGHT) continue;   // the donut is flying (transition)
    const dx = noise1(t * 0.35, 20 + b.k) * 30, dy = noise1(t * 0.3, 30 + b.k) * 24;
    const [sx, sy, z] = toScr(c, b.x + dx, b.y + dy, 1.8);
    ctx.save(); ctx.translate(sx, sy); ctx.scale(z, z); ctx.drawImage(b.c, -b.M, -b.M); ctx.restore();
  }
  { const k = ctx.createRadialGradient(260, 40, 60, 260, 40, 1500); k.addColorStop(0, 'rgba(255,248,232,0.34)'); k.addColorStop(0.55, 'rgba(255,248,236,0.08)'); k.addColorStop(1, 'rgba(255,248,236,0)');
    ctx.save(); ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = k; ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = 0.5; ctx.fillRect(0, 0, W, H); ctx.restore(); }
  ctx.drawImage(S.vig, 0, 0);
  grain(ctx, t, 0.018, 71);
}
function dynamic(g, id, t) {
  if (id === 'streak') {
    // number roll 12 -> 13 on landing
    const r = E.outBack(inv(LAND + 0.12, LAND + 0.45, t));
    g.save(); g.beginPath(); g.rect(30, 140, 200, 100); g.clip();
    text(g, '12', 40, 228 - r * 96, F.disp(800, 96), INK); text(g, '13', 40, 324 - r * 96, F.disp(800, 96), INK); g.restore();
    // progress ring (clay tube filling)
    const p = lerp(0.62, 0.7, E.outBack(inv(LAND + 0.15, LAND + 0.6, t)));
    g.save(); g.lineCap = 'round'; g.lineWidth = 22; g.strokeStyle = PAL.coral[1]; g.globalAlpha = 0.35; g.beginPath(); g.arc(319, 225, 59, -Math.PI / 2, -Math.PI / 2 + p * Math.PI * 2); g.stroke();
    g.globalAlpha = 1; g.strokeStyle = PAL.coral[0]; g.beginPath(); g.arc(316, 220, 59, -Math.PI / 2, -Math.PI / 2 + p * Math.PI * 2); g.stroke();
    g.lineWidth = 6; g.strokeStyle = 'rgba(255,255,255,0.55)'; g.beginPath(); g.arc(313, 216, 62, -Math.PI / 2 + 0.15, -Math.PI / 2 + p * Math.PI * 2 - 0.15); g.stroke(); g.restore();
    text(g, Math.round(p * 100) + '%', 316, 230, F.disp(800, 30), INK, { align: 'center' });
    // week chips: filled clay beads, today's pops in
    for (let i = 0; i < 7; i++) { const on = i < 3 || (i === 3 && t > LAND + 0.25); const k = i === 3 ? spring(t - LAND - 0.25, 2.6, 0.4) : 1;
      if (i === 3 && t < LAND + 0.25) { const p2 = new Path2D(); p2.arc(58 + i * 52, 312, 17, 0, Math.PI * 2); clay(g, p2, [41 + i * 52, 295, 34, 34], { col: '#AEE0CB', dark: '#5FA88C', out: false, inset: 1, gloss: false, s: 0.3, grain: false }); }
      if (on) { const sp = S.bead[i === 3 ? 'coral' : 'mint']; g.save(); g.translate(58 + i * 52, 312); g.scale(1.25 * k, 1.25 * k); g.drawImage(sp.c, -14 - sp.M, -14 - sp.M); g.restore(); }
      else if (i > 3) { const p2 = new Path2D(); p2.arc(58 + i * 52, 312, 17, 0, Math.PI * 2); clay(g, p2, [41 + i * 52, 295, 34, 34], { col: '#AEE0CB', dark: '#5FA88C', out: false, inset: 1, gloss: false, s: 0.3, grain: false }); } }
  } else if (id === 'toggles') {
    const k1 = 1, k2 = spring(t - LAND - 0.18, 2.2, 0.5);
    [[38, k1, PAL.mint], [122, k2, PAL.coral]].forEach(([yy, k, C]) => {
      g.save(); g.globalAlpha = clamp(k); g.fillStyle = C[0]; g.beginPath(); g.roundRect(281, yy + 5, 88 * clamp(k, 0, 1.1), 36, 18); g.fill(); g.restore();
      const sp = S.knob; g.save(); g.translate(300 + 52 * k, yy + 23); g.scale(1.05, 1.05); g.drawImage(sp.c, -20 - sp.M, -20 - sp.M); g.restore(); });
  } else if (id === 'header') {
    // bell with a coral badge that wiggles on the beat
    const w = Math.sin((t - 19.5) * 14) * Math.exp(-((t - 20.0) % 1 + 1) % 1 * 4) * 0.18;
    g.save(); g.translate(474, 28); g.rotate(w); g.translate(-26, 0); clayIcon(g, 'bell', 0, 0, 52, PAL.butter); g.restore();
    const n = t > LAND + 0.3 ? 4 : 3, bk = t > LAND + 0.3 ? spring(t - LAND - 0.3, 3, 0.4) : 1;
    g.save(); g.translate(506, 30); g.scale(bk, bk); clayBall(g, 0, 0, 15, PAL.coral, { s: 0.3, dot: false, grain: false }); text(g, String(n), 0, 6, F.sans(800, 17), '#FFFFFF', { align: 'center' }); g.restore();
  } else if (id === 'jumps') {
    const v = 248 + (t > LAND ? 1 : 0), r = E.outBack(inv(LAND + 0.05, LAND + 0.35, t));
    g.save(); g.beginPath(); g.rect(76, 42, 150, 29); g.clip();
    text(g, '248', 78, 66 - r * 34, F.disp(800, 28), INK); text(g, '249', 78, 100 - r * 34, F.disp(800, 28), INK); g.restore(); void v;
  } else if (id === 'music') {
    // equaliser of clay beads on the beat + progress knob
    const beat = (t - T0) / 0.5, bk = Math.exp(-((beat % 1 + 1) % 1) * 3.5), lk = t > LAND ? Math.exp(-(t - LAND) * 3) : 0;
    for (let i = 0; i < 5; i++) { const h = 14 + 34 * clamp(0.35 + 0.45 * bk * (0.6 + 0.4 * Math.sin(i * 1.7 + beat * 2.1)) + 0.6 * lk * rand(i, 9));
      g.fillStyle = PAL.coral[0]; g.beginPath(); g.roundRect(188 + i * 22, 172 - h, 14, h, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,0.55)'; g.fillRect(191 + i * 22, 176 - h, 3, h - 10); }
    const pr = 0.37 + 0.02 * (t - T0); g.fillStyle = PAL.coral[0]; g.beginPath(); g.roundRect(33, 199, 294 * pr, 10, 5); g.fill();
    const sp = S.knob; g.save(); g.translate(33 + 294 * pr, 204); g.drawImage(sp.c, -20 - sp.M, -20 - sp.M); g.restore();
    // play button
    clayBall(g, 384, 136, 36, PAL.coral, { s: 0.45, grain: false }); clayIcon(g, 'play', 369, 120, 33, ['#FFFFFF', PAL.coral[1]], { dot: false, grain: false });
  }
}
function drawCTA(ctx, t, c) {
  const pr = smooth(inv(POKE - 0.06, POKE + 0.02, t)) * (1 - smooth(inv(22.02, 22.14, t))), sh = shock(t, 1427, 548, 1) + (t > 22.02 ? 0.6 * Math.exp(-(t - 22.02) * 9) * Math.sin((t - 22.02) * 40) : 0);
  const sc = 1 - 0.05 * pr + 0.03 * sh;
  const [sx, sy, z] = toScr(c, 1282, 500 + Math.sin((t - T0) * 1.9 + 2) * 3.5, 1);
  ctx.save(); ctx.translate(sx + 145 * z, sy + 48 * z); ctx.scale(z * sc, z * sc); ctx.translate(-145, -48);
  const a = S.cta[0], b = S.cta[1];
  ctx.drawImage(a.c, -a.M, -a.M); if (pr > 0) { ctx.globalAlpha = pr; ctx.drawImage(b.c, -b.M, -b.M); }
  ctx.restore();
}
function confetti(ctx, t, c) {
  const d = t - LAND; if (d < 0 || d > 0.9) return;
  const names = ['coral', 'mint', 'butter', 'sky', 'rose', 'lav'];
  for (let i = 0; i < 14; i++) {
    const side = i % 2 ? 1 : -1, a = side > 0 ? rnd2(i, 1, -1.35, -0.35) : rnd2(i, 1, -2.8, -1.8), v = rnd2(i, 2, 700, 1300), x0 = 960 + side * rnd2(i, 3, 230, 330), y0 = 800;
    const x = x0 + Math.cos(a) * v * d, y = y0 + Math.sin(a) * v * d + 0.5 * 2600 * d * d;
    const sp = S.bead[names[i % 6]], k = (1 - smooth(inv(0.6, 0.9, d))) * rnd2(i, 4, 0.7, 1.3) * spring(d, 4, 0.5);
    const [sx, sy, z] = toScr(c, x, y, 1); if (k <= 0.01) continue;
    ctx.save(); ctx.translate(sx, sy); ctx.scale(z * k, z * k); ctx.drawImage(sp.c, -14 - sp.M, -14 - sp.M); ctx.restore();
  }
}
const rnd2 = (i, s, a, b) => lerp(a, b, rand(i, s + 40));
function drawMoovi(ctx, t, c, m) {
  const L = mooviLife(t, 7), [ax, ay, z] = toScr(c, A.x, A.y + m.y, 1), ppu = ANCHOR.s * z;
  const w = 720 * z, h = 840 * z, cx = w / 2, cy = 520 * z;
  const cv = mooviGL({ t, w, h, ppu, cx, cy, life: L, pose: m.pose, halo: m.halo, shade: CLAY_GLSL, scale: 0.9, key: 'clay', bridge: 0.03 });
  const footY = ay + 62 * ppu;
  // coloured clay shadow (the claymorphism outer shadow, from his own silhouette) + contact shadow on the pad
  const lift = clamp(-m.y / 235);
  const [sc, sg] = layer('clay-msh', 180, 210); sg.clearRect(0, 0, 180, 210); sg.filter = 'blur(4px)'; sg.drawImage(cv, 0, 0, 180, 210); sg.filter = 'none'; sg.globalCompositeOperation = 'source-in'; sg.fillStyle = '#7E68C8'; sg.fillRect(0, 0, 180, 210);
  ctx.save(); ctx.globalAlpha = 0.46 * (1 - 0.6 * lift); ctx.translate(ax, footY); ctx.scale(m.sx, m.sy); ctx.translate(-ax, -footY);
  ctx.imageSmoothingQuality = 'high'; ctx.drawImage(sc, ax - cx + 20 * z, ay - cy + 30 * z, w, h); ctx.restore();
  { const r = 190 * z * (1 - 0.35 * lift), g = ctx.createRadialGradient(ax, footY - 4, 0, ax, footY - 4, r); g.addColorStop(0, `rgba(70,50,140,${0.62 * (1 - lift * 0.8)})`); g.addColorStop(0.5, `rgba(70,50,140,${0.22 * (1 - lift * 0.8)})`); g.addColorStop(1, 'rgba(70,50,140,0)');
    ctx.save(); ctx.translate(0, footY - 4); ctx.scale(1, 0.2); ctx.translate(0, -(footY - 4)); ctx.fillStyle = g; ctx.fillRect(ax - r, footY - 4 - r, 2 * r, 2 * r); ctx.restore(); }
  ctx.save(); ctx.translate(ax, footY); ctx.scale(m.sx, m.sy); ctx.translate(-ax, -footY);
  ctx.drawImage(cv, ax - cx, ay - cy, w, h); ctx.restore();
}

// ---------------- transition: through the hole of the clay donut ----------------
// The out-of-focus peach clay donut that floats in the top-left corner all shot long is flicked toward the lens by the
// poke: it swings in front of Moovi, its hole lined up on him, and rushes at the camera; through the hole is the
// liquid-glass world, the soft clay ring sweeps out past every edge, and the hole is the whole frame on 22.5.
const DONUT = { x: 60, y: 80, R: 118, r: 48 };
function donutAt(t) {
  const c0 = cam(FLIGHT), dx = noise1(FLIGHT * 0.35, 20) * 30, dy = noise1(FLIGHT * 0.3, 30) * 24;
  const [sx, sy, z] = toScr(c0, DONUT.x + dx, DONUT.y + dy, 1.8);
  const k = clamp((t - FLIGHT) / (T1 - 0.07 - FLIGHT));                                // the ring is gone by T-0.07
  const grow = Math.exp(lerp(0, Math.log(1250 / (DONUT.r * z)), bez(0.4, 0, 0.75, 1)(k)));  // log-even rush at the lens
  const m = E.inOut(clamp(k * 1.6));
  // the ring thins as it nears (perspective on a torus seen through its hole), so it never fills the frame
  const th = lerp(DONUT.R / DONUT.r - 1, 0.42, smooth(k));
  return { k, x: lerp(sx, 960, m), y: lerp(sy, 575, m), ri: DONUT.r * z * grow, ro: DONUT.r * z * grow * (1 + th) };
}
function donut(ctx, t, api) {
  const d = donutAt(t);
  if (d.k >= 1) { api.renderScene(NX, ctx, t); return; }
  const [lc, lg] = layer('clay-next'); api.renderScene(NX, lg, t);
  ctx.save(); ctx.beginPath(); ctx.arc(d.x, d.y, d.ri + 2, 0, Math.PI * 2); ctx.clip(); ctx.drawImage(lc, 0, 0); ctx.restore();
  const tube = d.ro - d.ri, ring = new Path2D(); ring.arc(d.x, d.y, d.ro, 0, Math.PI * 2); ring.arc(d.x, d.y, d.ri, 0, Math.PI * 2, true);
  // its coloured clay shadow on the world behind (bottom-right, like every clay object here), then the torus
  ctx.save(); ctx.shadowColor = 'rgba(190,100,80,0.45)'; ctx.shadowBlur = 34; ctx.shadowOffsetX = 0.1 * tube; ctx.shadowOffsetY = 0.15 * tube; ctx.fillStyle = '#F3B49C'; ctx.fill(ring); ctx.restore();
  // sharp clay torus: tube shading across its section + the top-left key + gloss + matte grain
  const rad = ctx.createRadialGradient(d.x, d.y, d.ri, d.x, d.y, d.ro);
  rad.addColorStop(0, '#B96A52'); rad.addColorStop(0.12, '#E9A086'); rad.addColorStop(0.45, '#FFDCCB'); rad.addColorStop(0.8, '#F3AF95'); rad.addColorStop(1, '#C4775E');
  ctx.fillStyle = rad; ctx.fill(ring);
  const lin = ctx.createLinearGradient(d.x - d.ro, d.y - d.ro, d.x + d.ro, d.y + d.ro);
  lin.addColorStop(0, 'rgba(255,250,240,0.5)'); lin.addColorStop(0.45, 'rgba(255,255,255,0)'); lin.addColorStop(0.55, 'rgba(140,55,45,0)'); lin.addColorStop(1, 'rgba(140,55,45,0.4)');
  ctx.fillStyle = lin; ctx.fill(ring);
  ctx.save(); ctx.clip(ring);
  const hr = d.ri + tube * 0.45, hx = d.x - hr * 0.68, hy = d.y - hr * 0.68, hg = ctx.createRadialGradient(hx, hy, 0, hx, hy, tube * 0.6);
  hg.addColorStop(0, 'rgba(255,255,255,0.8)'); hg.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = hg; ctx.fillRect(hx - tube, hy - tube, 2 * tube, 2 * tube);
  const p = ctx.createPattern(S.noise, 'repeat'); p.setTransform(new DOMMatrix().translate(d.x, d.y).scale(Math.max(1, tube / 160)));
  ctx.globalCompositeOperation = 'overlay'; ctx.globalAlpha = 0.18; ctx.fillStyle = p; ctx.fill(ring);
  ctx.restore();
  // crisp rims: a light line where the hole's lip catches the key, a darker outer edge
  ctx.save(); ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(255,236,226,0.85)'; ctx.beginPath(); ctx.arc(d.x, d.y, d.ri + 1.5, Math.PI * 0.05, Math.PI * 1.05); ctx.stroke();
  ctx.strokeStyle = 'rgba(150,70,55,0.5)'; ctx.beginPath(); ctx.arc(d.x, d.y, d.ro - 1, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
}

function render(ctx, t, api) {
  if (!S) return;
  renderClay(ctx, t);
  if (t >= FLIGHT && t < T1) donut(ctx, t, api);
}
export default { t0: T0, t1: T1, setup, render };
