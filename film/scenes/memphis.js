// 19 / 100 Memphis, t 55.5 -> 58.5 (valid from 54.9: 18 bevel90s composites us there). Canvas 2D + moovigl (terrazzo).
// A Memphis showroom that is also a shop app: a lemon "Bacterio" wall, a black-and-white grid panel, a mint arch
// sunburst, a checker skirting and a terrazzo floor; laminate slabs with hard ink shadows carry the UI (a nav bar, the
// Plaza Lamp product card, a Now Playing card) and a mirror ball throws flecks over everything (Italo-disco).
// Moovi is a Memphis object: a polished terrazzo body (pastel and ink chips cut by the light), glossy mint hands,
// ink feet, a halo wheel of lemon spokes, coral knobs and a black-and-white striped ring, a cartoon ink contour, and a
// hatched Memphis shadow on the wall.
//
// Five ideas, hero: 1 pastel shapes floating on pink. 2 a Memphis poster with type. 3 a pattern-library UI kit.
//  4 (BUILT) a Memphis showroom that is a live shop app: laminate UI slabs in a room of patterns, a disco light.
//  5 the whole app as a Memphis bookcase (Moovi on a shelf).
// Moovi's action: 1 waves. 2 bounces. 3 turns into confetti. 4 (BUILT) presses the oversized play puck on the
//  Now Playing card (confetti bursts, the EQ wakes, the disco flecks start), then dances on the beats (sway, turn,
//  squash) while the shop ticks (colour chips, Add to bag, cart 2 -> 3, toast). 5 (BUILT, the button) ...and waves.
// Transition out -> bauhausui [57.9, 58.5): 1 confetti covers the frame. 2 a pattern wipe. 3 the laminate peels.
//  4 the squiggle unkinks into a ruler. 5 (BUILT) SQUIGGLE LASSO: a fat ink squiggle (with its pastel offset echo)
//  is drawn as a loop round Moovi; the pen's sweep opens the next style inside the loop, then the loop is pulled
//  outward and its wiggle calms into a perfect compass circle (Memphis -> Bauhaus) that leaves the frame on T.
import { W, H, TL, NEXT, ANCHOR, clamp, lerp, inv, smooth, E, kf, spring, rand, noise1, grain, vignette, layer, mooviGeom, mooviLife, mooviPath, haloPath, haloRing, logScale } from '../core.js';
import { mooviGL } from '../moovigl.js';
import { C, T, squiggle, tri, slab, patterns, pat, icon, WALL, bakeWall, NAV, bakeNav, CARD, CA, CB, bakeCardA, bakeCardB, shapeSprite, spotSprite } from './memphis/kit.js';

const T0 = TL.memphis[0], T1 = TL.memphis[1], TX = T1 - 0.6;   // 55.5, 58.5, 57.9
const NX = NEXT.memphis;                                       // bauhausui
const PRESS = 56.0, ADD = 57.0, WAVE0 = 57.3, WAVE1 = 57.82;
let S = null;

const TERRAZZO = `
vec3 h33(vec3 p){ p = fract(p*vec3(.1031,.1030,.0973)); p += dot(p, p.yxz + 33.33); return fract((p.xxy + p.yxx)*p.zyx); }
vec4 chips(vec3 q, float sz){
  vec3 c = floor(q), f = fract(q); float best = 9.; vec3 bh = vec3(0.);
  for (int z = -1; z <= 1; z++) for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++){
    vec3 o = vec3(float(x), float(y), float(z)), h = h33(c + o + 17.);
    vec3 r = o + .15 + h*.7 - f;
    float a = h.z*6.2831; vec2 rr = mat2(cos(a), -sin(a), sin(a), cos(a))*r.xy;
    float d = (abs(rr.x)*1.15 + abs(rr.y)*.8 + abs(r.z)*.9)/(sz*(.55 + .9*h.x));
    if (d < best){ best = d; bh = h; }
  }
  return vec4(best, bh);
}
vec3 chipCol(float k){
  if (k < .20) return vec3(1., .56, .74);
  if (k < .36) return vec3(.38, .83, .73);
  if (k < .50) return vec3(1., .85, .25);
  if (k < .62) return vec3(.42, .74, .95);
  if (k < .72) return vec3(1., .40, .32);
  if (k < .87) return vec3(.09, .08, .10);
  return vec3(.66, .58, 1.);
}
vec4 shade(vec3 p, vec3 n, vec3 rd, float thick, float id, vec3 eyeCol, vec3 jelly){
  vec3 v = -rd, q = uRot*p, nq = uRot*n;
  vec3 hp = haloSpace(q);
  float dh = haloWheel(hp, .4, .074, uHaloA);
  vec3 col = vec3(.995, .968, .925); float gloss = .55;
  if (id > .5){ col = eyeCol*1.05; gloss = 1.3; }
  else if (dh < .035){
    float rho = length(hp.xz);
    if (rho > .55) col = vec3(1., .40, .32);
    else if (rho < .16) col = vec3(.38, .83, .73);
    else if (abs(rho - .4) < .085){ float a = atan(hp.z, hp.x) - uHaloA; col = mix(vec3(.08), vec3(.99), step(.5, fract(a/6.2831853*16.))); }
    else col = vec3(1., .85, .25);
    gloss = 1.1;
  } else if (min(length(q - uHandL), length(q - uHandR)) < .21){ col = vec3(.38, .83, .73); gloss = 1.1; }
  else if (q.y < -.66 && min(length(q - vec3(-.36, -.86, .42)), length(q - vec3(.40, -.85, .36))) < .23){ col = vec3(.10, .09, .12); gloss = 1.3; }
  else {
    vec3 bq = bodySpace(q);
    vec4 a = chips(bq*4.4 + vec3(1.3, .2, 0.), .34);
    vec4 b = chips(bq*12. + 5., .2);
    if (b.x < 1.) col = mix(col, b.y < .55 ? vec3(.13, .12, .15) : vec3(.70, .66, .74), .85);
    if (a.x < 1.) col = chipCol(a.z);
    col *= .97 + .03*h33(floor(bq*60.)).x;
  }
  vec3 L = normalize(vec3(-.55, .72, .62));
  float wrap = clamp((dot(n, L) + .45)/1.45, 0., 1.);
  vec3 lit = col*(.56 + .52*wrap);
  lit += col*vec3(.30, .10, .22)*clamp(-n.y*.6 + .1, 0., 1.)*.5;          // pink floor bounce
  lit += col*vec3(.10, .25, .22)*clamp(n.x*.7, 0., 1.)*.35;               // mint arch bounce from the right
  vec3 r = reflect(-L, n); float rv = max(dot(r, v), 0.);
  lit += vec3(1., .98, .95)*(pow(rv, 80.)*.9 + pow(rv, 14.)*.10)*gloss;
  float rv2 = max(dot(reflect(-normalize(vec3(.8, .25, .5)), n), v), 0.);
  lit += vec3(1., .80, .90)*pow(rv2, 40.)*.35*gloss;                       // the disco kicker
  float fr = pow(1. - clamp(dot(n, v), 0., 1.), 3.);
  lit += vec3(1., .82, .92)*fr*.18;
  float ol = smoothstep(.30, .19, dot(n, v));
  lit = mix(lit, vec3(.086, .078, .10), ol);
  return vec4(lit, 1.);
}`;

export async function setup() {
  if (S) return;
  const P = patterns();
  S = { P, wall: bakeWall(P), nav: bakeNav(P), ca: bakeCardA(P), cb: bakeCardB(P), spot: spotSprite(),
    fg: [ // foreground, out of focus (pf 1.5)
      { s: shapeSprite('zig', 230, C.lemon, 9), x: 70, y: 210, r: -0.4, sp: 0.05 },
      { s: shapeSprite('half', 210, C.coral, 9), x: 1846, y: 96, r: 0.5, sp: -0.06 },
      { s: shapeSprite('ring', 170, C.mint, 8), x: 1890, y: 640, r: 0, sp: 0.1 },
      { s: shapeSprite('tri', 220, C.lilac, 9), x: 1716, y: 1020, r: 0.25, sp: 0.08 },
      { s: shapeSprite('squig', 280, C.pink, 9), x: 1110, y: 1062, r: -0.1, sp: 0.03 },
    ],
    mid: [ // sharp confetti round Moovi (pf 1.03)
      ['tri', 694, 196, 46, C.lemon], ['dot', 1246, 168, 30, C.coral], ['squig', 1236, 870, 74, C.grape], ['ring', 672, 872, 48, C.pink],
      ['dot', 842, 126, 26, C.lilac], ['cyl', 1242, 410, 48, C.sky], ['grid', 662, 610, 36, C.ink], ['tri', 1112, 132, 30, C.mint],
      ['dot', 728, 400, 22, C.sky], ['half', 1262, 760, 50, C.lemon],
    ].map(([k, x, y, s, c], i) => ({ s: shapeSprite(k, s, c), x, y, i })),
    burst: ['tri', 'dot', 'squig', 'tri', 'ring', 'dot', 'zig', 'tri', 'dot', 'squig'].map((k, i) => shapeSprite(k, 26 + (i % 3) * 6, [C.coral, C.lemon, C.mint, C.pink, C.sky, C.lilac][i % 6])),
  };
  // warm the shader
  mooviGL({ t: T0, w: 64, h: 64, ppu: 0.3, cx: 32, cy: 40, shade: TERRAZZO, scale: 0.5, key: 'mph' });
}

// ---------------- camera: a slow push and truck toward the player, back on ANCHOR by TX ----------------
function cam(t) {
  if (t <= T0) return { z: 1, ox: 0, oy: 0, r: 0 };
  const z = Math.exp(kf(t, [[T0, 0], [56.15, 0.035, E.out], [57.15, 0.075, E.inOut], [TX - 0.04, 0, E.inOut]]));
  const ox = kf(t, [[T0, 0], [56.15, 26, E.out], [57.15, -34, E.inOut], [TX - 0.04, 0, E.inOut]]);
  const oy = kf(t, [[T0, 0], [56.6, -12, E.inOut], [TX - 0.04, 0, E.inOut]]);
  const r = kf(t, [[T0, 0], [56.3, 0.006, E.inOut], [57.2, -0.008, E.inOut], [TX - 0.04, 0, E.inOut]]);
  return { z, ox, oy, r };
}
function plane(g, c, pf) {
  const s = Math.pow(c.z, pf);
  g.setTransform(1, 0, 0, 1, 0, 0); g.translate(960, 590); g.rotate(c.r * pf); g.scale(s, s); g.translate(-960 - c.ox * pf, -590 - c.oy * pf);
}

// ---------------- Moovi ----------------
function puckWorld() { // the play puck (card B local 64, 300) in world px
  const cx = CB.x + CARD.w / 2, cy = CB.y + CARD.h / 2, lx = 64 - CARD.w / 2, ly = 300 - CARD.h / 2;
  return { x: cx + lx * Math.cos(CB.rot) - ly * Math.sin(CB.rot), y: cy + lx * Math.sin(CB.rot) + ly * Math.cos(CB.rot) };
}
const danceEnv = (t) => smooth(inv(56.25, 56.55, t)) * (1 - smooth(inv(57.55, 57.85, t)));
function mState(t) {
  const L = mooviLife(t, 19), e = danceEnv(t), q = ((t - 56) / 0.5 % 1 + 1) % 1, side = Math.sin(Math.PI * (t - 56));
  L.lift -= 7 * e * Math.sin(Math.PI * q);
  L.squash *= 1 - 0.075 * e * Math.exp(-q * 9) + 0.035 * e * Math.sin(Math.PI * q);
  const pw = smooth(inv(55.72, 55.98, t)) * (1 - smooth(inv(56.22, 56.5, t)));
  const ww = smooth(inv(WAVE0, WAVE0 + 0.16, t)) * (1 - smooth(inv(WAVE1 - 0.18, WAVE1, t)));
  const g = mooviGeom(t, { life: L, pose: { wave: ww } });
  if (pw > 0) {
    const P = puckWorld(), tx = (P.x - 54 - 11 - 960) / ANCHOR.s, ty = (P.y - 590) / ANCHOR.s;
    const press = Math.exp(-Math.max(0, t - PRESS) * 9) * smooth(inv(PRESS - 0.06, PRESS, t)) * 4; // follow-through push
    g.hands[1].x = lerp(g.hands[1].x, tx + press, pw); g.hands[1].y = lerp(g.hands[1].y, ty, pw);
  }
  const turn = 0.24 * e * side, dx = 16 * e * side;
  return { L, g, turn, dx, pw };
}

function drawMoovi(ctx, t, c) {
  const m = mState(t), z = c.z;
  // hatched Memphis shadow on the wall + a soft contact on the floor (plane 0.9, behind him)
  plane(ctx, c, 0.9);
  ctx.save(); ctx.beginPath(); ctx.rect(-400, -400, 2800, WALL.floorY - 2 + 400); ctx.clip();
  ctx.translate(960 + m.dx + 40, 590 + 26); ctx.scale(ANCHOR.s, ANCHOR.s);
  const sil = mooviPath(m.g), hp = haloPath(m.g);
  ctx.fillStyle = 'rgba(70,30,90,0.16)'; ctx.fill(sil); ctx.fill(hp); ctx.lineWidth = m.g.halo.T * 2; ctx.strokeStyle = 'rgba(70,30,90,0.16)'; ctx.stroke(haloRing(m.g));
  const hpat = ctx.createPattern(S.P.hatch, 'repeat'); hpat.setTransform(new DOMMatrix().scale(1 / ANCHOR.s));
  ctx.fillStyle = hpat; ctx.globalAlpha = 0.3; ctx.fill(sil); ctx.fill(hp);
  ctx.restore();
  plane(ctx, c, 1);
  // a Memphis rug under him: lilac, white dots, a squiggled ink border with a coral echo
  ctx.save(); ctx.translate(960, 832); ctx.scale(1, 0.15);
  const rug = new Path2D(); for (let i = 0; i <= 120; i++) { const a = i / 120 * Math.PI * 2, r = 430 + 9 * Math.sin(a * 18); i ? rug.lineTo(Math.cos(a) * r, Math.sin(a) * r) : rug.moveTo(r, 0); } rug.closePath();
  ctx.translate(14, 60); ctx.fillStyle = C.ink; ctx.fill(rug); ctx.translate(-14, -60);
  ctx.fillStyle = C.lilac; ctx.fill(rug); ctx.save(); ctx.clip(rug); ctx.fillStyle = C.lemon; ctx.beginPath(); ctx.ellipse(0, 0, 300, 300, 0, 0, 7); ctx.fill();
  ctx.fillStyle = C.coral; ctx.beginPath(); ctx.ellipse(0, 0, 170, 170, 0, 0, 7); ctx.fill(); ctx.restore();
  ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.setTransform(ctx.getTransform().scale(1, 1)); ctx.stroke(rug);
  ctx.restore();
  const cg = ctx.createRadialGradient(960 + m.dx, 800, 4, 960 + m.dx, 800, 200);
  cg.addColorStop(0, 'rgba(60,20,70,0.34)'); cg.addColorStop(1, 'rgba(60,20,70,0)');
  ctx.save(); ctx.translate(0, 800); ctx.scale(1, 0.16); ctx.translate(0, -800); ctx.fillStyle = cg; ctx.fillRect(700, 600, 520, 400); ctx.restore();
  // the terrazzo body (moovigl), rendered at screen resolution
  const w = 920, h = 1000, cx = 460, cy = 600;
  const cv = mooviGL({ t, w: w * z, h: h * z, ppu: ANCHOR.s * z, cx: cx * z, cy: cy * z, geom: m.g, life: m.L, turn: m.turn, shade: TERRAZZO, scale: 0.6, key: 'mph', bridge: 0.03 });
  ctx.drawImage(cv, 960 + m.dx - cx, 590 - cy, w, h);
}

// ---------------- dynamic UI ----------------
const playing = (t) => t >= PRESS;
function eqH(i, t) {
  if (!playing(t)) return 5 + 3 * Math.abs(noise1(i * 1.7, 4));
  const q = ((t - 56) / 0.5 % 1 + 1) % 1, kick = Math.exp(-q * 6), on = smooth(inv(PRESS, PRESS + 0.2, t));
  return 5 + on * (14 + 46 * Math.abs(noise1(t * 5 + i * 1.3, 9)) * (0.5 + 0.5 * kick) + (i % 4 === 0 ? 18 * kick : 0));
}
function cardTransform(ctx, c, k, pf) {
  plane(ctx, c, pf); ctx.translate(k.x + CARD.w / 2, k.y + CARD.h / 2); ctx.rotate(k.rot); ctx.translate(-CARD.w / 2, -CARD.h / 2);
}
function cardB(ctx, t, c) {
  cardTransform(ctx, c, CB, 0.93);
  ctx.drawImage(S.cb, 0, 0);
  // EQ bars over the art's bottom-right
  for (let i = 0; i < 12; i++) { const h = eqH(i, t), x = 246 + i * 15, col = [C.lemon, C.mint, C.pink, '#fff'][i % 4];
    ctx.fillStyle = C.ink; ctx.fillRect(x - 1.5, 312 - h - 1.5, 13, h + 3); ctx.fillStyle = col; ctx.fillRect(x, 312 - h, 10, h); }
  // progress: a squiggle track, the played part coral
  const pr = 0.36 + Math.max(0, t - PRESS) * 0.012, px = 30 + 410 * pr;
  const ph = playing(t) ? (t - PRESS) * 5 : 0;
  ctx.save(); ctx.beginPath(); ctx.rect(px, 420, 440, 60); ctx.clip(); squiggle(ctx, 30, 452, 410, 5, 7, 4, '#CFC6D6', ph); ctx.restore();
  ctx.save(); ctx.beginPath(); ctx.rect(20, 420, px - 20, 60); ctx.clip(); squiggle(ctx, 30, 452, 410, 5, 7, 8, C.ink, ph); squiggle(ctx, 30, 452, 410, 5, 7, 4.5, C.coral, ph); ctx.restore();
  const ky = 452 + Math.sin(pr * 7 * Math.PI * 2 + ph) * 5;
  ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(px, ky, 12, 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(px, ky, 5, 0, 7); ctx.fill();
  const el = 84 + Math.max(0, t - PRESS) | 0;
  T(ctx, `${(el / 60) | 0}:${String(el % 60).padStart(2, '0')}`, 30, 492, 15, 600, C.ink, { font: '"JetBrains Mono"' });
  T(ctx, `-${((232 - el) / 60) | 0}:${String((232 - el) % 60).padStart(2, '0')}`, 440, 492, 15, 600, C.grey, { font: '"JetBrains Mono"', align: 'right' });
  // heart likes on the 57.5 beat
  const hk = spring(t - 57.5, 3, 0.4);
  ctx.save(); ctx.translate(262 + 14, 506 + 14); const hs = 1 + 0.25 * Math.sin(Math.PI * clamp((t - 57.5) / 0.25)); ctx.scale(hs, hs);
  icon.heart(ctx, -14, -14, 28, C.ink, t >= 57.5 ? C.coral : null); ctx.restore(); void hk;
  // the play puck: an oversized Memphis object (ink cylinder, lemon face), pressed on the beat
  const pd = PRESS - t, press = clamp(1 - Math.abs(pd) / 0.07) * 0.8 + (t > PRESS ? Math.exp(-(t - PRESS) * 14) * 0.4 : 0);
  const sink = 7 * clamp(press), sc = 1 - 0.06 * clamp(press) + 0.04 * Math.sin(clamp((t - PRESS) / 0.35) * Math.PI) * (t > PRESS ? 1 : 0);
  ctx.save(); ctx.translate(64, 300);
  ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(9, 11, 56, 0, 7); ctx.fill();
  ctx.translate(sink, sink); ctx.scale(sc, sc);
  ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(0, 0, 56, 0, 7); ctx.fill();
  ctx.fillStyle = C.lemon; ctx.beginPath(); ctx.arc(0, 0, 47, 0, 7); ctx.fill();
  ctx.save(); ctx.beginPath(); ctx.arc(0, 0, 47, 0, 7); ctx.clip(); ctx.fillStyle = pat(ctx, S.P.dots); ctx.globalAlpha = 0.18; ctx.fillRect(-50, -50, 100, 100); ctx.restore();
  ctx.fillStyle = C.ink;
  if (!playing(t)) { tri(ctx, 4, 0, 22, Math.PI / 2); ctx.fill(); }
  else { ctx.beginPath(); ctx.roundRect(-14, -18, 10, 36, 3); ctx.roundRect(4, -18, 10, 36, 3); ctx.fill(); }
  ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.beginPath(); ctx.ellipse(-22, -24, 10, 5, -0.7, 0, 7); ctx.fill();
  ctx.restore();
  // confetti burst from the puck
  const bt = t - PRESS;
  if (bt > 0 && bt < 0.9) {
    for (let i = 0; i < S.burst.length; i++) {
      const a = -Math.PI * 0.95 + i / (S.burst.length - 1) * Math.PI * 1.3 + (rand(i, 3) - 0.5) * 0.3, v = 520 + 340 * rand(i, 4);
      const x = 64 + Math.cos(a) * v * bt * (1 - bt * 0.5), y = 300 + Math.sin(a) * v * bt * (1 - bt * 0.5) + 700 * bt * bt;
      const sp = S.burst[i], s = sp.width * (bt < 0.08 ? bt / 0.08 : 1) * (1 - smooth(inv(0.65, 0.9, bt)));
      if (s < 1) continue;
      ctx.save(); ctx.translate(x, y); ctx.rotate(bt * (6 + 8 * rand(i, 5)) * (i % 2 ? 1 : -1)); ctx.drawImage(sp, -s / 2, -s / 2, s, s); ctx.restore();
    }
  }
}
const CHIPS = [[C.pink, 'Blush'], [C.mint, 'Mint'], [C.lemon, 'Lemon'], [C.ink, 'Ink']];
function cardA(ctx, t, c) {
  cardTransform(ctx, c, CA, 0.93);
  ctx.drawImage(S.ca, 0, 0);
  // NEW starburst badge, turning
  ctx.save(); ctx.translate(392, 66); ctx.rotate(t * 0.5);
  ctx.beginPath(); for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12, r = i % 2 ? 34 : 44; i ? ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r) : ctx.moveTo(r, 0); } ctx.closePath();
  ctx.fillStyle = C.ink; ctx.save(); ctx.translate(4, 5); ctx.fill(); ctx.restore(); ctx.fillStyle = C.lemon; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = C.ink; ctx.stroke();
  ctx.rotate(-t * 0.5 - 0.2); T(ctx, 'NEW', 0, 7, 20, 900, C.ink, { font: '"Archivo"', align: 'center', ls: 1 }); ctx.restore();
  // colour chips: the selection hops one chip per beat (ink is chosen when Add to bag lands)
  const sel = t >= ADD ? 0 : ((Math.floor((t - 54) / 0.5) % 4) + 4) % 4, hopK = E.outBack(clamp(((t - 54) % 0.5) / 0.22));
  CHIPS.forEach(([col], i) => { const x = 302 + i * 34, y = 400;
    ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, 11, 0, 7); ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = C.ink; ctx.stroke(); });
  const prev = t >= ADD ? 0 : (sel + 3) % 4, sx = lerp(302 + prev * 34, 302 + sel * 34, t >= ADD ? 1 : hopK);
  ctx.lineWidth = 3; ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.arc(sx, 400, 17, 0, 7); ctx.stroke();
  ctx.fillStyle = C.cream; ctx.fillRect(340, 446, 120, 22); T(ctx, CHIPS[sel][1], 342, 460, 17, 700, C.ink);
  // qty
  const qty = t >= 56.75 ? 2 : 1, qk = spring(t - 56.75, 3.2, 0.45);
  ctx.save(); ctx.translate(96, 532); if (t >= 56.75) ctx.scale(0.7 + 0.3 * qk, 0.7 + 0.3 * qk); T(ctx, String(qty), 0, 0, 24, 800, C.ink, { font: '"Bricolage Grotesque"', align: 'center', base: 'alphabetic' }); ctx.restore();
  // Add to bag: pressed on the 57.0 beat, then "Added"
  const pk = clamp(1 - Math.abs(t - ADD) / 0.07) * 0.9 + (t > ADD ? Math.exp(-(t - ADD) * 12) * 0.3 : 0), dd = 6 * clamp(pk);
  ctx.fillStyle = C.coral; ctx.beginPath(); ctx.roundRect(186, 504, 250, 50, 25); ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = C.ink; ctx.stroke();
  ctx.fillStyle = C.ink; ctx.beginPath(); ctx.roundRect(180 + dd, 498 + dd, 250, 50, 25); ctx.fill();
  if (t < ADD + 0.06) { icon.bag(ctx, 236 + dd, 510 + dd, 26, C.lemon); T(ctx, 'Add to bag', 272 + dd, 531 + dd, 20, 800, C.lemon); }
  else { const k = E.outBack(clamp((t - ADD - 0.06) / 0.25)); ctx.save(); ctx.translate(305, 523); ctx.scale(k, k); icon.check(ctx, -70, -14, 28, C.mint); T(ctx, 'Added', -32, 8, 20, 800, C.mint); ctx.restore(); }
}
function navBar(ctx, t, c) {
  plane(ctx, c, 0.93); ctx.drawImage(S.nav, NAV.x, NAV.y);
  // active pill
  const x = NAV.x + 552, y = NAV.y + 22;
  ctx.fillStyle = C.ink; ctx.beginPath(); ctx.roundRect(x, y, 98, 40, 20); ctx.fill();
  T(ctx, 'Disco', x + 49, y + 28, 21, 700, '#fff', { align: 'center' });
  const qn = ((t - 56) / 0.5 % 1 + 1) % 1, eq = playing(t) ? 1 : 0;
  for (let i = 0; i < 3; i++) { const hh = 4 + eq * 8 * Math.abs(Math.sin((t * 7 + i * 1.9))) * (0.6 + 0.4 * Math.exp(-qn * 5)); ctx.fillStyle = C.coral; ctx.fillRect(x - 24 + i * 6, y + 30 - hh, 4, hh); }
  // cart badge 2 -> 3
  const n = t >= ADD + 0.12 ? 3 : 2, bk = t >= ADD + 0.12 ? spring(t - ADD - 0.12, 3, 0.35) : 1;
  ctx.save(); ctx.translate(NAV.x + 1500, NAV.y + 26); ctx.scale(0.6 + 0.4 * bk, 0.6 + 0.4 * bk);
  ctx.fillStyle = C.coral; ctx.beginPath(); ctx.arc(0, 0, 13, 0, 7); ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = C.ink; ctx.stroke();
  T(ctx, String(n), 0, 5.5, 15, 800, C.ink, { align: 'center' }); ctx.restore();
  // toast
  const tk = E.outBack(clamp((t - ADD - 0.1) / 0.3)) * (1 - E.in(clamp((t - 57.75) / 0.22)));
  if (tk > 0.01) {
    ctx.save(); ctx.translate(NAV.x + 1250, NAV.y + 96 + 18 * tk); ctx.globalAlpha = clamp(tk * 1.5);
    slab(ctx, 0, 0, 330, 58, 29, '#fff', { shadow: 7, border: 3 });
    ctx.fillStyle = C.mint; ctx.beginPath(); ctx.arc(30, 29, 17, 0, 7); ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = C.ink; ctx.stroke(); icon.check(ctx, 18, 17, 24, C.ink);
    T(ctx, 'Plaza Lamp added', 58, 27, 17, 800, C.ink); T(ctx, '3 in bag  ·  free delivery', 58, 46, 14, 500, C.grey);
    ctx.restore();
  }
}

// ---------------- world ----------------
function flecks(ctx, t, c) {
  // mirror-ball flecks sweep the wall and the slabs once the music plays
  const on = 0.35 + 0.65 * smooth(inv(PRESS, PRESS + 0.3, t));
  plane(ctx, c, 0.75);
  ctx.save(); ctx.globalCompositeOperation = 'soft-light';
  for (let i = 0; i < 30; i++) {
    const sp = 70 + 60 * rand(i, 2), x = ((rand(i, 1) * 2300 + t * sp) % 2300) - 200, y = 60 + rand(i, 3) * 700 + Math.sin(t * 0.8 + i) * 20;
    const s = (36 + 50 * rand(i, 4)), a = on * (0.55 + 0.45 * Math.sin(t * 6 + i * 2.1));
    ctx.globalAlpha = clamp(a); ctx.drawImage(S.spot, x - s, y - s * 0.6, s * 2, s * 1.2);
  }
  ctx.restore();
}
function midConfetti(ctx, t, c) {
  plane(ctx, c, 1.03);
  for (const m of S.mid) {
    const q = ((t - 56 - m.i * 0.05) / 0.5 % 1 + 1) % 1, hop = playing(t) ? Math.sin(Math.PI * q) ** 2 * 10 : 2 * Math.sin(t * 2 + m.i);
    const r = (rand(m.i, 8) - 0.5) * 1.2 + t * 0.35 * (m.i % 2 ? 1 : -1), s = m.s.width;
    ctx.save(); ctx.translate(m.x, m.y - hop); ctx.rotate(r); ctx.drawImage(m.s, -s / 2, -s / 2); ctx.restore();
  }
}
function foreground(ctx, t, c) {
  plane(ctx, c, 1.5);
  for (const f of S.fg) { const s = f.s.width; ctx.save(); ctx.translate(f.x + noise1(t * 0.5, f.x) * 8, f.y + noise1(t * 0.4, f.y) * 6); ctx.rotate(f.r + t * f.sp); ctx.drawImage(f.s, -s / 2, -s / 2); ctx.restore(); }
}
export function renderWorld(ctx, t) {
  const c = cam(t);
  ctx.save();
  ctx.fillStyle = C.bone; ctx.fillRect(0, 0, W, H);
  plane(ctx, c, 0.55); ctx.drawImage(S.wall, WALL.ox, WALL.oy);
  flecks(ctx, t, c);
  navBar(ctx, t, c);
  cardA(ctx, t, c);
  cardB(ctx, t, c);
  drawMoovi(ctx, t, c);
  midConfetti(ctx, t, c);
  foreground(ctx, t, c);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  vignette(ctx, 0.22, '70,30,90');
  grain(ctx, t, 0.05, 19);
  ctx.restore();
}

// ---------------- transition: SQUIGGLE LASSO ----------------
const LC = { x: 960, y: 498 };
function loopPts(t, f) {
  const g1 = inv(TX + 0.2, T1 - 0.03, t), R = logScale(470, 1320, E.in(g1) * 0.55 + E.inOut(g1) * 0.45), amp = 26 * (1 - smooth(clamp(g1 * 1.3)));
  const a0 = -Math.PI / 2 + 0.55, n = Math.max(8, Math.ceil(220 * f)), pts = [];
  for (let i = 0; i <= n; i++) { const a = a0 + (i / n) * f * Math.PI * 2, r = R + amp * Math.sin(a * 14 + t * 9); pts.push([LC.x + Math.cos(a) * r, LC.y + Math.sin(a) * r * 0.98]); }
  return { pts, R, amp };
}
function render(ctx, t, api) {
  if (!S) return;
  if (t < TX) { renderWorld(ctx, t); return; }
  const f = E.inOut(clamp((t - TX) / 0.24));
  const [B, bg] = layer('mph-next'); bg.clearRect(0, 0, W, H); api.renderScene(NX, bg, t);
  renderWorld(ctx, t);
  const { pts, R } = loopPts(t, Math.max(0.002, f));
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  // inside: the next style (the swept sector while drawing, the whole loop after)
  ctx.beginPath(); if (f < 1) ctx.moveTo(LC.x, LC.y); pts.forEach(([x, y], i) => (i || f < 1) ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath();
  ctx.save(); ctx.clip(); ctx.drawImage(B, 0, 0); ctx.restore();
  // the line: pastel echo, ink squiggle, pen ball
  const lw = lerp(16, 22, clamp((R - 470) / 800));
  const stroke = (dx, dy, w, col) => { ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x + dx, y + dy) : ctx.moveTo(x + dx, y + dy)); if (f >= 1) ctx.closePath(); ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = col; ctx.stroke(); };
  stroke(9, 9, lw, C.pink); stroke(0, 0, lw, C.ink);
  if (f < 1) {
    const [ex, ey] = pts[pts.length - 1];
    ctx.lineWidth = 4; ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.moveTo(LC.x, LC.y); ctx.lineTo(ex, ey); ctx.setLineDash([10, 10]); ctx.globalAlpha = 0.5; ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1;
    ctx.fillStyle = C.lemon; ctx.beginPath(); ctx.arc(ex, ey, 20, 0, 7); ctx.fill(); ctx.lineWidth = 5; ctx.stroke();
  }
  ctx.restore();
}

export default { t0: T0, t1: T1, setup, render };
