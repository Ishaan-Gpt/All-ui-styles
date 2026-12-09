// 14 / 100 Cyberpunk HUD, t 40.5 -> 43.5 (out to 15 fui in [42.9, 43.5)). Canvas 2D + moovigl (hologram shader).
// The camera is a worn visor on a rooftop in the rain. Beyond the wet parapet a megacity stands in smog at three
// distances (far towers in haze, mid towers with window grids and vertical neon signs, near flanking blocks with
// balconies, pipes, AC units and edge neon), traffic lights drift, a holo globe ad turns; puddles mirror it all.
// Over it, a dense two-ink HUD: compass tape, visor brackets and an altitude ruler, a status block, a typing SCAN
// FEED with a sparkline, a TARGET card, a minimap with a radar sweep, a comm line. Moovi is the hologram a hex puck
// projects in front of us: cyan additive light, scanlines, contour slices, a fresnel rim, ink-dark eyes, a magenta
// halo wheel, a chroma ghost and glitch tears.
//
// Five ideas, hero: 1 a HUD over a skyline. 2 a visor POV down a street. 3 Moovi as a holo ad on a tower. 4 a holo
//  projected from a street puck, scanned by a drone. 5 (BUILT) the camera IS a worn visor on a rooftop in the rain, a
//  dense two-ink HUD over a deep city, Moovi the hologram a puck projects in front of us.
// Moovi's action: 1 waves. 2 glitches in. 3 points at the HUD. 4 hacks the HUD. 5 (BUILT) the visor hunts him: the
//  brackets snap and lock on the beat (41.0), a scan line runs over him while his halo ticks fast, the ID resolves
//  FRIENDLY, and he waves at us; the hologram tears on the beats.
// Transition out: 1 glitch cut (cliche). 2 a scan-line wipe. 3 brackets expand to the frame. 4 the visor powers down.
//  5 (BUILT) RAIN ON THE LENS: drops land on the visor glass, each bead a lens showing the next style (magnified a
//  little, dark meniscus rim, specular); they swell, merge and run until the glass is one sheet showing the next frame.
import { W, H, TL, NEXT, ANCHOR, clamp, lerp, inv, smooth, E, bez, spring, rand, rnd, noise1, grain, layer, mooviLife, haloAngle, logScale, FONT } from '../core.js';
import { mooviGL } from '../moovigl.js';
import { CY, MG, YL, BX, BY, PARA, FLOOR, bakeSky, bakeFar, bakeMid, bakeNear, bakeRoof, bakeReflection } from './cyberhud/city.js';
import { drawHUD, brackets, txt } from './cyberhud/hud.js';

const T0 = TL.cyberhud[0], T1 = TL.cyberhud[1], TX = T1 - 0.6;   // 40.5, 43.5, 42.9
const NX = NEXT.cyberhud;                                         // fui
const LOCK = 41.0, RESOLVE = 41.6, WAVE0 = 41.75, WAVE1 = 42.55;
const GLITCH = [40.98, 41.5, 41.77, 42.02, 42.27, 42.52];
const FEET = 806;
let S = null;

const HOLO = `
vec4 shade(vec3 p, vec3 n, vec3 rd, float thick, float id, vec3 eyeCol, vec3 jelly){
  vec3 v = -rd, q = uRot*p;
  float fres = pow(1. - clamp(dot(n, v), 0., 1.), 2.);
  bool halo = q.y > 1.13;
  vec3 base = halo ? vec3(1., .28, .82) : vec3(.28, .90, 1.);
  float scan = .58 + .42*sin(gl_FragCoord.y*2.1 + uTime*24.);
  float sl = abs(fract(q.y*6.5 - uTime*.8) - .5);
  float slab = smoothstep(.43, .49, sl);                                   // contour slices travelling up
  float band = smoothstep(.96, 1., fract(q.y*.9 - uTime*.55))*1.2;          // a bright band rising through him
  float a = .24 + .70*fres + .30*slab*(1. - fres) + .25*band;
  vec3 col = base*(.45 + 1.1*fres) + vec3(.85,1.,1.)*pow(fres, 5.)*.9 + base*(slab*.7 + band);
  col += vec3(.9,1.,1.)*pow(max(dot(reflect(-normalize(vec3(-.5,.6,.6)), n), v), 0.), 40.)*.6;
  col *= scan; a *= .72 + .28*scan;
  if (id == 1.){                                                            // the eyes: dense ink-blue, with the glints lit
    float gl = smoothstep(.8, .95, eyeCol.r);
    col = mix(vec3(.02,.06,.16) + base*fres*.5, vec3(.85,1.,1.), gl); a = .96;
  }
  return vec4(col, clamp(a, 0., 1.));
}`;

// ---------------- setup ----------------
async function setup() {
  const sky = bakeSky(), far = bakeFar(); sky.getContext('2d').drawImage(far, 0, 0);       // sky + far towers share a plane
  const mid = bakeMid(), near = bakeNear(), roof = bakeRoof();
  const refl = bakeReflection([sky, mid]);
  S = { sky, mid, near, roof, refl };
  const [, wg] = layer('ch-warm'); render(wg, T0 + 0.3, null); render(wg, LOCK + 0.8, null);
}

// ---------------- camera ----------------
function cam(t) {
  const u = bez(0.4, 0, 0.35, 1)(inv(T0, TX, t)), env = Math.sin(Math.PI * u);
  return {
    z: logScale(1, 1.1, env), px: -50 * Math.sin(2 * Math.PI * u) + 6 * env * noise1(t * 0.9, 81), py: -18 * env + 4 * env * noise1(t * 1.1, 82),
    r: 0.008 * Math.sin(2 * Math.PI * u) + 0.002 * env * noise1(t * 0.7, 83),
  };
}
const plane = (c, d) => new DOMMatrix().translate(ANCHOR.x, ANCHOR.y).rotate(c.r * d * 57.2958).scale(1 + (c.z - 1) * d).translate(-ANCHOR.x + c.px * d, -ANCHOR.y + c.py * d);
const glitchAt = (t) => { for (const g of GLITCH) if (t >= g && t < g + 0.07) return 1 - (t - g) / 0.07; return 0; };

function state(t) {
  const lockK = t < LOCK ? 0 : clamp(spring(t - LOCK, 3.4, 0.5), 0, 1.2);
  const resolved = clamp((t - RESOLVE) / 0.3);
  const wave = smooth(inv(WAVE0, WAVE0 + 0.2, t)) * (1 - smooth(inv(WAVE1 - 0.22, WAVE1, t)));
  let halo = haloAngle(t, 1);
  for (const s of [41.08, 41.2, 41.32, 41.44]) halo += (Math.PI / 4) * E.outBack(inv(s, s + 0.1, t));
  return { lockK: Math.min(1, lockK), locked: t >= LOCK ? 1 : 0, scanning: t >= LOCK && t < RESOLVE + 0.05, resolved, wave, halo, LOCK };
}

// ---------------- world ----------------
function traffic(ctx, t, n, seed, y0, y1, sp, sz) {
  for (let i = 0; i < n; i++) {
    const dir = rand(i, seed) < 0.5 ? 1 : -1, v = sp * (0.6 + 0.8 * rand(i, seed + 1)), y = lerp(y0, y1, rand(i, seed + 2));
    const x = ((rand(i, seed + 3) * 2600 + dir * v * t) % 2600 + 2600) % 2600 - 340;
    const g = ctx.createLinearGradient(x - dir * sz * 9, 0, x, 0); g.addColorStop(0, 'rgba(255,60,90,0)'); g.addColorStop(1, dir > 0 ? 'rgba(255,90,110,0.9)' : 'rgba(255,240,220,0.95)');
    ctx.fillStyle = g; ctx.fillRect(Math.min(x, x - dir * sz * 9), y - sz * 0.35, sz * 9, sz * 0.7);
    ctx.fillStyle = dir > 0 ? '#FF7088' : '#FFFFFF'; ctx.beginPath(); ctx.arc(x, y, sz * 0.55, 0, 7); ctx.fill();
  }
}
function globe(ctx, t, x, y, r) {
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineWidth = 1.4;
  const fl = 0.75 + 0.25 * Math.sin(t * 31) * Math.sin(t * 7);
  for (let i = 0; i < 9; i++) { const a = t * 0.8 + i * Math.PI / 9, rx = Math.abs(Math.cos(a)) * r; ctx.strokeStyle = `rgba(255,70,200,${0.5 * fl})`; ctx.beginPath(); ctx.ellipse(x, y, rx, r, 0, 0, 7); ctx.stroke(); }
  for (let j = -3; j <= 3; j++) { const yy = y + j * r / 4, rr = r * Math.sqrt(1 - (j / 4) ** 2); ctx.strokeStyle = `rgba(255,70,200,${0.4 * fl})`; ctx.beginPath(); ctx.ellipse(x, yy, rr, rr * 0.18, 0, 0, 7); ctx.stroke(); }
  const g = ctx.createRadialGradient(x, y, 0, x, y, r * 1.6); g.addColorStop(0, `rgba(255,60,190,${0.25 * fl})`); g.addColorStop(1, 'rgba(255,60,190,0)'); ctx.fillStyle = g; ctx.fillRect(x - r * 2, y - r * 2, r * 4, r * 4);
  ctx.font = `800 26px ${FONT.wide}`; ctx.letterSpacing = '8px'; ctx.textAlign = 'center'; ctx.fillStyle = `rgba(255,150,225,${0.9 * fl})`; ctx.font = `800 18px ${FONT.wide}`; ctx.fillText('TOVEL AIR', x, y - r - 16); ctx.letterSpacing = '0px';
  // projector beam from the rooftop below
  const bg = ctx.createLinearGradient(0, y + r, 0, y + r + 260); bg.addColorStop(0, `rgba(255,60,190,${0.12 * fl})`); bg.addColorStop(1, 'rgba(255,60,190,0)');
  ctx.fillStyle = bg; ctx.beginPath(); ctx.moveTo(x - r, y + r * 0.6); ctx.lineTo(x + r, y + r * 0.6); ctx.lineTo(x + 8, y + r + 260); ctx.lineTo(x - 8, y + r + 260); ctx.fill();
  ctx.restore();
}
function haze(ctx, y, h, col, al) {
  const g = ctx.createLinearGradient(0, y - h, 0, y + h); g.addColorStop(0, `rgba(${col},0)`); g.addColorStop(0.5, `rgba(${col},${al})`); g.addColorStop(1, `rgba(${col},0)`);
  ctx.fillStyle = g; ctx.fillRect(-300, y - h, W + 600, 2 * h);
}
function puck(ctx, t) {
  const x = 960, y = FEET + 8, rx = 96, ry = 21;
  // floor light pool
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const pg = ctx.createRadialGradient(x, y, 10, x, y, 330); pg.addColorStop(0, 'rgba(60,230,255,0.35)'); pg.addColorStop(1, 'rgba(60,230,255,0)');
  ctx.translate(x, y); ctx.scale(1, 0.24); ctx.translate(-x, -y); ctx.fillStyle = pg; ctx.fillRect(x - 340, y - 340, 680, 680); ctx.restore();
  // hex body: side face + top
  const hex = (yy, sx, sy) => { ctx.beginPath(); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + Math.PI / 6; const px = x + Math.cos(a) * sx, py = yy + Math.sin(a) * sy; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.closePath(); };
  hex(y + 12, rx, ry); ctx.fillStyle = '#0B0C18'; ctx.fill();
  ctx.fillStyle = '#121428'; ctx.fillRect(x - rx * 0.87, y, rx * 1.74, 12);
  hex(y, rx, ry); const tg = ctx.createLinearGradient(x - rx, 0, x + rx, 0); tg.addColorStop(0, '#2A2C44'); tg.addColorStop(0.5, '#3A3E5C'); tg.addColorStop(1, '#1A1C30'); ctx.fillStyle = tg; ctx.fill();
  ctx.strokeStyle = 'rgba(160,170,220,0.5)'; ctx.lineWidth = 1.2; ctx.stroke();
  // emitter lens + status lights
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const lg = ctx.createRadialGradient(x, y, 2, x, y, 60); lg.addColorStop(0, 'rgba(220,255,255,1)'); lg.addColorStop(0.3, 'rgba(60,230,255,0.8)'); lg.addColorStop(1, 'rgba(60,230,255,0)');
  ctx.translate(x, y); ctx.scale(1, ry / rx); ctx.translate(-x, -y); ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(x, y, 60, 0, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(80,240,255,0.9)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, 72, 0, 7); ctx.stroke();
  ctx.restore();
  for (let i = 0; i < 6; i++) { const on = (Math.floor(t * 8) + i) % 6 < 2; ctx.fillStyle = on ? CY : 'rgba(63,244,255,0.25)'; ctx.fillRect(x - 44 + i * 16, y + 4 + 2, 9, 3); }
  // the projection cone
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const cg = ctx.createLinearGradient(0, y, 0, 330); cg.addColorStop(0, 'rgba(60,230,255,0.22)'); cg.addColorStop(0.6, 'rgba(60,230,255,0.06)'); cg.addColorStop(1, 'rgba(60,230,255,0)');
  ctx.fillStyle = cg; ctx.beginPath(); ctx.moveTo(x - 50, y); ctx.lineTo(x + 50, y); ctx.lineTo(x + 300, 330); ctx.lineTo(x - 300, 330); ctx.closePath(); ctx.fill();
  for (let i = 0; i < 9; i++) { const u = (i + 0.5) / 9 - 0.5, fl = 0.5 + 0.5 * Math.sin(t * 9 + i * 2.1); ctx.strokeStyle = `rgba(120,240,255,${0.05 + 0.06 * fl})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x + u * 90, y); ctx.lineTo(x + u * 580, 330); ctx.stroke(); }
  ctx.restore();
}
function rain(ctx, t, n, seed, len, wd, al, sp) {
  ctx.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const v = sp * (0.8 + 0.4 * rand(i, seed)), x0 = rand(i, seed + 1) * 2400 - 240, y = ((rand(i, seed + 2) * 1400 + t * v) % 1400) - 200, x = x0 + y * 0.12;
    const dx = (x - 960) / 520, near = Math.exp(-dx * dx), a = al * (0.45 + 0.55 * rand(i, seed + 3));
    ctx.strokeStyle = near > 0.4 ? `rgba(150,240,255,${a * (0.8 + 0.6 * near)})` : `rgba(230,170,255,${a})`; ctx.lineWidth = wd;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + len * 0.12, y + len); ctx.stroke();
  }
}
function splashes(ctx, t) {
  for (let i = 0; i < 26; i++) {
    const per = 0.35 + rand(i, 31) * 0.4, ph = ((t + rand(i, 32) * per) % per) / per, cyc = Math.floor((t + rand(i, 32) * per) / per);
    const x = rnd(i * 13 + cyc, 33, 120, 1800), y = rnd(i * 17 + cyc, 34, FLOOR + 30, 1060), s = 0.4 + (y - FLOOR) / 400;
    ctx.strokeStyle = `rgba(190,220,255,${0.45 * (1 - ph)})`; ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.ellipse(x, y, (3 + 30 * ph) * s, (1 + 6 * ph) * s, 0, 0, 7); ctx.stroke();
    if (ph < 0.25) { ctx.fillStyle = `rgba(220,240,255,${0.6 * (1 - ph * 4)})`; for (let k = -2; k <= 2; k++) ctx.fillRect(x + k * 5 * s, y - 10 * s * (ph * 4) * (1 - Math.abs(k) * 0.3), 2, 2); }
  }
}

// ---------------- Moovi the hologram ----------------
function holo(ctx, t, c, st, M) {
  const z = c.z, L = mooviLife(t, 14), w = 640, h = 900, cx = 320, cy = 500;
  const cv = mooviGL({ t, w: w * z, h: h * z, ppu: ANCHOR.s * z, cx: cx * z, cy: cy * z, life: L, pose: { wave: st.wave }, halo: st.halo, shade: HOLO, scale: 0.6, key: 'ch', bridge: 0.03 });
  const gw = cv.width, gh = cv.height;
  // tint (magenta ghost) and glow layers from his own light
  const [tc, tg] = layer('ch-tint', gw, gh); tg.clearRect(0, 0, gw, gh); tg.drawImage(cv, 0, 0); tg.globalCompositeOperation = 'source-in'; tg.fillStyle = '#FF2E9A'; tg.fillRect(0, 0, gw, gh); tg.globalCompositeOperation = 'source-over';
  const qw = Math.round(gw / 4), qh = Math.round(gh / 4), [gc, gg] = layer('ch-glow', qw, qh); gg.clearRect(0, 0, qw, qh); gg.filter = 'blur(5px)'; gg.drawImage(cv, 0, 0, qw, qh); gg.filter = 'none';
  const flick = 0.9 + 0.1 * Math.sin(t * 47) * Math.sin(t * 13.3);
  const gA = glitchAt(t), X = ANCHOR.x - cx, Y = ANCHOR.y - cy;
  ctx.setTransform(M);
  // reflection in the wet floor (flipped about his feet, rippled)
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.28;
  for (let yy = 0; yy < 180; yy += 6) {
    const dx = 5 * Math.sin(yy * 0.13 + t * 6), sy = (FEET - Y) / h * gh - (yy + 6) / h * gh * 1.4;
    if (sy < 0) break;
    ctx.drawImage(cv, 0, sy, gw, 6 / h * gh * 1.4, X + dx, FEET + yy, w, 6);
  }
  ctx.restore();
  // body: slices (offset on glitch frames), the ghost, the glow
  ctx.save(); ctx.globalAlpha = flick;
  if (gA > 0) {
    const n = 14; for (let i = 0; i < n; i++) { const off = (rand(i, Math.floor(t * 30)) - 0.5) * 70 * gA * (rand(i, 7) < 0.5 ? 1 : 0.2); ctx.drawImage(cv, 0, i * gh / n, gw, gh / n, X + off, Y + i * h / n, w, h / n); }
  } else ctx.drawImage(cv, X, Y, w, h);
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = 0.2 + 0.45 * gA; ctx.drawImage(tc, X + 5 + 18 * gA, Y, w, h);
  ctx.globalAlpha = 0.95 * flick; ctx.drawImage(gc, X - 20, Y - 20, w + 40, h + 40);
  ctx.restore();
}

// ---------------- frame ----------------
function render(ctx, t, api) {
  if (!S) return;
  const c = cam(t), st = state(t);
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  // far: sky + far towers, blinking aviation lights, far traffic
  ctx.setTransform(plane(c, 0.2)); ctx.drawImage(S.sky, BX, BY);
  for (let i = 0; i < 12; i++) { const on = Math.sin(t * 3 + i * 1.7) > 0.6; if (!on) continue; ctx.fillStyle = 'rgba(255,60,60,0.9)'; ctx.fillRect(rnd(i, 61, 0, 1920), rnd(i, 62, 160, 520), 3, 3); }
  traffic(ctx, t, 10, 21, 300, 520, 90, 3);
  haze(ctx, 600, 160, '190,60,150', 0.28);
  // mid: towers + signs, traffic lane, the holo globe ad
  ctx.setTransform(plane(c, 0.42)); ctx.drawImage(S.mid, BX, BY);
  traffic(ctx, t, 7, 23, 380, 560, 180, 5);
  globe(ctx, t, 1222, 214, 54);
  haze(ctx, 690, 90, '120,40,140', 0.4);
  // near flanking blocks
  ctx.setTransform(plane(c, 0.7)); ctx.drawImage(S.near, BX, BY);
  // rooftop (hero plane): parapet + wet floor, puddle reflections, the puck, then Moovi
  const M1 = plane(c, 1); ctx.setTransform(M1); ctx.drawImage(S.roof.c, BX, BY);
  {
    const [rc, rg] = layer('ch-refl', 1120, 210);
    rg.clearRect(0, 0, 1120, 210); rg.globalCompositeOperation = 'source-over';
    rg.drawImage(S.refl, 0, 0, 1120, 210, 0, 0, 1120, 210);
    rg.globalCompositeOperation = 'destination-in'; rg.drawImage(S.roof.mask, 0, 0, 1120, S.roof.mask.height * 2);
    rg.globalCompositeOperation = 'source-over';
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.85; ctx.drawImage(rc, BX, FLOOR, 2240, 420); ctx.restore();
    // neon spill on the parapet coping
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; const sg = ctx.createLinearGradient(0, 0, W, 0); sg.addColorStop(0, 'rgba(255,46,154,0.35)'); sg.addColorStop(0.5, 'rgba(63,244,255,0.15)'); sg.addColorStop(1, 'rgba(255,46,154,0.3)');
    ctx.fillStyle = sg; ctx.fillRect(BX, PARA, 2240, 4); ctx.restore();
  }
  ctx.setTransform(plane(c, 0.85)); rain(ctx, t, 140, 41, 46, 1.2, 0.32, 1900);
  ctx.setTransform(M1); puck(ctx, t); splashes(ctx, t);
  holo(ctx, t, c, st, M1);
  // near rain (in front of Moovi), bigger, softer
  ctx.setTransform(plane(c, 1.3)); rain(ctx, t, 34, 47, 120, 2.6, 0.22, 2600);
  // grade: smog vignette, a cool lift
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const vg = ctx.createRadialGradient(W / 2, H * 0.5, H * 0.35, W / 2, H / 2, H * 1.0); vg.addColorStop(0, 'rgba(6,2,16,0)'); vg.addColorStop(1, 'rgba(6,2,16,0.6)'); ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
  // HUD: own layer, lagging the camera a little (worn visor), torn on glitch frames
  const [hc, hg] = layer('ch-hud'); hg.clearRect(0, 0, W, H);
  const c2 = cam(t - 0.1), lagx = (c.px - c2.px) * 0.9, lagy = (c.py - c2.py) * 0.9;
  hg.setTransform(1, 0, 0, 1, lagx, lagy);
  const head = 312 + c.px * 0.16 + 3 * Math.sin(t * 0.45), alt = 41.2 + 0.4 * noise1(t * 0.6, 84) + 0.6 * Math.sin(t * 0.5);
  drawHUD(hg, t, st, head, alt);
  hg.setTransform(1, 0, 0, 1, 0, 0);
  { const p0 = M1.transformPoint(new DOMPoint(708, 150)), p1 = M1.transformPoint(new DOMPoint(1212, 812)); brackets(hg, t, [p0.x, p0.y, p1.x, p1.y], st);
    if (st.scanning) { // the scan line over his body
      const k = ((t - LOCK) / 0.6) % 1, y = lerp(p0.y, p1.y, E.inOut(k));
      const sg = hg.createLinearGradient(0, y - 60, 0, y); sg.addColorStop(0, 'rgba(63,244,255,0)'); sg.addColorStop(1, 'rgba(63,244,255,0.22)'); hg.fillStyle = sg; hg.fillRect(p0.x, y - 60, p1.x - p0.x, 60);
      hg.fillStyle = CY; hg.fillRect(p0.x - 20, y, p1.x - p0.x + 40, 2); txt(hg, `Y ${Math.round(y)}`, p1.x + 26, y + 4, 11, CY, { w: 700, ls: 2 });
    } }
  const gA = glitchAt(t);
  ctx.save();
  if (gA > 0) {
    const n = 10; for (let i = 0; i < n; i++) { const y0 = i * H / n, off = (rand(i, Math.floor(t * 30) + 5) - 0.5) * 40 * gA * (rand(i, 9) < 0.45 ? 1 : 0); ctx.drawImage(hc, 0, y0, W, H / n, off, y0, W, H / n); }
    ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.5 * gA; ctx.drawImage(hc, -7, 0); ctx.globalAlpha = 1;
  } else {
    ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.18; ctx.drawImage(hc, 2, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.drawImage(hc, 0, 0);
  }
  ctx.restore();
  // calm caption corner (deepen it a touch) + grain
  const cc = ctx.createRadialGradient(240, 1010, 10, 240, 1010, 420); cc.addColorStop(0, 'rgba(4,2,12,0.5)'); cc.addColorStop(1, 'rgba(4,2,12,0)'); ctx.fillStyle = cc; ctx.fillRect(0, 700, 700, 380);
  grain(ctx, t, 0.08, 14);
  ctx.restore();
  if (api && t >= TX) lens(ctx, t, api);
}

// ---------------- transition: rain on the lens ----------------
const DROPS = (() => {
  const d = []; let i = 0;
  for (let gy = 0; gy < 4; gy++) for (let gx = 0; gx < 6; gx++, i++) {
    d.push({ x: (gx + 0.5) * 320 + (rand(i, 101) - 0.5) * 200, y: (gy + 0.5) * 270 + (rand(i, 102) - 0.5) * 160, t: rand(i, 103) * 0.32, r0: 14 + rand(i, 104) * 26, run: rand(i, 105) });
  }
  d.sort((a, b) => a.t - b.t);
  return d;
})();
function lens(ctx, t, api) {
  const k = inv(TX, T1, t);
  const [nc, ng] = layer('ch-next'); ng.clearRect(0, 0, W, H); api.renderScene(NX, ng, t);
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  const live = [];
  for (const d of DROPS) {
    const a = (k - d.t) / (1 - d.t); if (a <= 0) continue;
    const g = E.inOut(clamp(a)) ** 1.7, r = lerp(d.r0, 560, g) * (0.85 + 0.15 * spring(a * 0.6, 3, 0.4));
    const y = d.y + (d.run > 0.5 ? 140 * g * g : 30 * g), rx = r, ry = r * (1.06 + 0.12 * (1 - g));
    live.push({ x: d.x, y, rx, ry, g });
  }
  // contents: each bead a lens, slightly magnified about its centre (converges to 1:1 as they merge)
  for (const d of live) {
    const m = 1 + 0.22 * (1 - d.g) ** 2;
    ctx.save(); ctx.beginPath(); ctx.ellipse(d.x, d.y, d.rx, d.ry, 0, 0, 7); ctx.clip();
    ctx.translate(d.x, d.y); ctx.scale(m, m); ctx.translate(-d.x, -d.y); ctx.drawImage(nc, 0, 0); ctx.restore();
  }
  // meniscus rims, speculars and caustics (fade as the beads merge into one sheet)
  const rimA = 1 - smooth(inv(0.62, 0.95, k));
  if (rimA > 0) for (const d of live) {
    const al = rimA * (1 - d.g) ** 1.5;
    ctx.save(); ctx.translate(d.x, d.y);
    ctx.strokeStyle = `rgba(4,8,20,${0.55 * al})`; ctx.lineWidth = 3 + 4 * (1 - d.g); ctx.beginPath(); ctx.ellipse(0, 0, d.rx - 2, d.ry - 2, 0, 0, 7); ctx.stroke();
    ctx.strokeStyle = `rgba(255,255,255,${0.75 * al})`; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.ellipse(0, 0, d.rx * 0.86, d.ry * 0.86, 0, 3.6, 4.6); ctx.stroke();
    ctx.fillStyle = `rgba(255,255,255,${0.85 * al})`; ctx.beginPath(); ctx.ellipse(-d.rx * 0.42, -d.ry * 0.5, Math.max(2, d.rx * 0.07), Math.max(1.5, d.ry * 0.04), -0.6, 0, 7); ctx.fill();
    ctx.strokeStyle = `rgba(110,240,255,${0.5 * al})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(0, 0, d.rx * 0.8, d.ry * 0.8, 0, 0.3, 1.5); ctx.stroke();
    ctx.restore();
  }
  // small fresh droplets still landing on the remaining visor (tiny beads, mostly before the merge)
  const da = 1 - smooth(inv(0.45, 0.8, k));
  if (da > 0) for (let i = 0; i < 60; i++) {
    const tt = rand(i, 111) * 0.8; if (k < tt) continue; ctx.globalAlpha = da;
    const x = rand(i, 112) * W, y = rand(i, 113) * H, r = 3 + rand(i, 114) * 6;
    ctx.fillStyle = 'rgba(10,20,40,0.35)'; ctx.beginPath(); ctx.ellipse(x, y + 1, r, r * 1.1, 0, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(200,250,255,0.7)'; ctx.beginPath(); ctx.arc(x - r * 0.3, y - r * 0.35, r * 0.3, 0, 7); ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.restore();
}

export default { t0: T0, t1: T1, setup, render };
